"""
Coletor de dados fiscais de Conde-BA.

Busca relatórios na API do Tesouro Nacional (SICONFI) e grava cada linha
na tabela `siconfi_lancamento` do PostgreSQL. Pode rodar quantas vezes
quiser: linhas que já existem são atualizadas, não duplicadas.

Uso (com o .venv ativado, dentro da pasta coletor/):
    python coletor.py                  # anos padrão (2023 até o ano atual)
    python coletor.py --anos 2025      # só um ano
    python coletor.py --anos 2024 2025 # vários anos
"""

import argparse
import os
import time
from datetime import date
from pathlib import Path

import psycopg
import requests
from dotenv import load_dotenv

# ---------------------------------------------------------------------------
# Configuração
# ---------------------------------------------------------------------------

API_BASE = "https://apidatalake.tesouro.gov.br/ords/siconfi/tt"
COD_IBGE = 2908606          # Conde-BA
ANO_INICIAL = 2023
PAUSA_ENTRE_CHAMADAS = 1.0  # segundos; evita sobrecarregar a API pública

# O que coletar. Cada item vira uma ou mais chamadas à API.
#   RREO: bimestral (períodos 1 a 6)
#   RGF : quadrimestral (períodos 1 a 3), só o Poder Executivo
#   DCA : anual (sem período)
RELATORIOS = [
    {"relatorio": "RREO", "anexo": "RREO-Anexo 01", "periodos": range(1, 7)},  # receitas e despesas
    {"relatorio": "RREO", "anexo": "RREO-Anexo 02", "periodos": range(1, 7)},  # despesa por função (área)
    {"relatorio": "RGF",  "anexo": "RGF-Anexo 01",  "periodos": range(1, 4)},  # despesa com pessoal x limites
    {"relatorio": "DCA",  "anexo": "DCA-Anexo I-E", "periodos": [None]},       # balanço anual por função
]


# ---------------------------------------------------------------------------
# 1. Buscar na API
# ---------------------------------------------------------------------------

def montar_requisicao(relatorio, anexo, ano, periodo):
    """Devolve (endpoint, parâmetros) para a chamada à API de cada relatório."""
    if relatorio == "RREO":
        return "rreo", {
            "an_exercicio": ano,
            "nr_periodo": periodo,
            "co_tipo_demonstrativo": "RREO",
            "no_anexo": anexo,
            "id_ente": COD_IBGE,
        }
    if relatorio == "RGF":
        return "rgf", {
            "an_exercicio": ano,
            "in_periodicidade": "Q",
            "nr_periodo": periodo,
            "co_tipo_demonstrativo": "RGF",
            "no_anexo": anexo,
            "co_esfera": "M",
            "co_poder": "E",
            "id_ente": COD_IBGE,
        }
    if relatorio == "DCA":
        return "dca", {"an_exercicio": ano, "no_anexo": anexo, "id_ente": COD_IBGE}
    raise ValueError(f"Relatório desconhecido: {relatorio}")


def buscar(endpoint, params, tentativas=3):
    """
    Chama a API e devolve a lista de itens.
    - Paginação: a API devolve até 5000 linhas por vez; se `hasMore` vier
      verdadeiro, pedimos a próxima página com `offset`.
    - Erros temporários (rede, 429, 5xx) são tentados de novo com espera.
    """
    url = f"{API_BASE}/{endpoint}"
    itens, offset = [], 0

    while True:
        for tentativa in range(1, tentativas + 1):
            try:
                resp = requests.get(url, params={**params, "offset": offset}, timeout=60)
                if resp.status_code == 429 or resp.status_code >= 500:
                    raise requests.HTTPError(f"HTTP {resp.status_code}")
                resp.raise_for_status()
                break
            except requests.RequestException as erro:
                if tentativa == tentativas:
                    raise
                espera = 5 * tentativa
                print(f"    ! {erro} - tentando de novo em {espera}s")
                time.sleep(espera)

        dados = resp.json()
        itens.extend(dados.get("items", []))
        if not dados.get("hasMore"):
            return itens
        offset += dados.get("limit", 5000)


# ---------------------------------------------------------------------------
# 2. Transformar: item da API -> linha da tabela
# ---------------------------------------------------------------------------

def para_linha(item, relatorio, ordem):
    """
    Converte um item do JSON no formato da tabela siconfi_lancamento.
    `ordem` é a posição do item na resposta da API. Ela importa porque,
    no RREO Anexo 02, a subfunção pertence à função que vem antes dela.
    """
    return {
        "ordem": ordem,
        "cod_ibge": item["cod_ibge"],
        "relatorio": relatorio,
        "anexo": item["anexo"],
        "exercicio": item["exercicio"],
        "periodo": item.get("periodo"),                      # DCA não tem
        "periodicidade": item.get("periodicidade") or ("A" if relatorio == "DCA" else None),
        "poder": item.get("co_poder"),                       # só o RGF tem
        "rotulo": item.get("rotulo"),
        "cod_conta": item.get("cod_conta"),
        "conta": item["conta"],
        "coluna": item["coluna"],
        "valor": item["valor"],
    }


# ---------------------------------------------------------------------------
# 3. Gravar no PostgreSQL
# ---------------------------------------------------------------------------

# "Upsert": insere; se a linha já existe (mesma chave única), atualiza o valor.
SQL_UPSERT = """
INSERT INTO siconfi_lancamento
    (cod_ibge, relatorio, anexo, exercicio, periodo, periodicidade, poder,
     rotulo, cod_conta, conta, coluna, valor, ordem)
VALUES
    (%(cod_ibge)s, %(relatorio)s, %(anexo)s, %(exercicio)s, %(periodo)s, %(periodicidade)s, %(poder)s,
     %(rotulo)s, %(cod_conta)s, %(conta)s, %(coluna)s, %(valor)s, %(ordem)s)
ON CONFLICT ON CONSTRAINT uq_siconfi_lancamento DO UPDATE SET
    valor         = EXCLUDED.valor,
    periodicidade = EXCLUDED.periodicidade,
    ordem         = EXCLUDED.ordem,
    coletado_em   = now()
"""


def conectar():
    """Lê o .env da raiz do projeto e abre a conexão com o banco."""
    load_dotenv(Path(__file__).resolve().parent.parent / ".env")
    return psycopg.connect(
        host=os.environ["DB_HOST"],
        port=os.environ["DB_PORT"],
        dbname=os.environ["DB_NAME"],
        user=os.environ["DB_USER"],
        password=os.environ["DB_PASSWORD"],
    )


def gravar(conn, linhas):
    """Grava as linhas numa transação: ou grava todas, ou nenhuma."""
    with conn.transaction():
        with conn.cursor() as cur:
            cur.executemany(SQL_UPSERT, linhas)


# ---------------------------------------------------------------------------
# Programa principal
# ---------------------------------------------------------------------------

def main():
    parser = argparse.ArgumentParser(description="Coleta dados do SICONFI para Conde-BA")
    parser.add_argument("--anos", type=int, nargs="+",
                        default=list(range(ANO_INICIAL, date.today().year + 1)))
    anos = parser.parse_args().anos

    total = 0
    with conectar() as conn:
        for ano in anos:
            for rel in RELATORIOS:
                for periodo in rel["periodos"]:
                    rotulo = f"{ano} {rel['anexo']}" + (f" período {periodo}" if periodo else "")
                    endpoint, params = montar_requisicao(rel["relatorio"], rel["anexo"], ano, periodo)

                    itens = buscar(endpoint, params)
                    time.sleep(PAUSA_ENTRE_CHAMADAS)

                    # Ignora linhas sem valor (a API às vezes manda nulo).
                    linhas = [para_linha(item, rel["relatorio"], ordem)
                              for ordem, item in enumerate(itens, start=1)
                              if item.get("valor") is not None]
                    if not linhas:
                        print(f"  - {rotulo}: sem dados (ainda não publicado?)")
                        continue

                    gravar(conn, linhas)
                    total += len(linhas)
                    print(f"  + {rotulo}: {len(linhas)} linhas")

    print(f"\nConcluído: {total} linhas gravadas/atualizadas.")


if __name__ == "__main__":
    main()
