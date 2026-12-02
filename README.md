# Conde Transparente

As contas públicas da Prefeitura de **Conde-BA** explicadas de um jeito simples e visual: quanto entrou, quanto saiu, de onde veio cada real e quanto vai para o pagamento de pessoal.

- **Site no ar:** https://condetransparente.netlify.app
- **Endereço direto da VPS:** https://189-24-38-121.sslip.io
- **Criado por:** Cainã Henrique · cxxpdev@gmail.com

## Como funciona

```
Tesouro Nacional (SICONFI)          IBGE
        │  coletor (Python, toda segunda)   │  dados do município (fixos no site)
        ▼                                   ▼
   PostgreSQL 18  ──►  API Spring Boot  ──►  Site React  ──►  visitante
   (tabela bruta       (views + DTOs,        (gráficos,
    + views SQL)        Java 21)              animações)
```

1. **Coletor** (`coletor/`): baixa os relatórios oficiais (RREO e RGF) que a prefeitura envia ao Tesouro e grava como vieram, sem tratar.
2. **Banco** (migrações em `api/src/main/resources/db/migration`): as **views** SQL filtram, somam e dão nome aos dados brutos.
3. **API** (`api/`): lê as views e entrega JSON em `/api/...`.
4. **Site** (`site/`): mostra os dados com gráficos, animações, modo noite e a página "Conheça Conde".

## Rotas da API

Todas aceitam `?ano=` (sem ele, usam o ano mais recente). Ano inexistente → `404`; ano inválido → `400`.

| Rota | O que devolve | View |
|---|---|---|
| `GET /api/anos` | Anos com dados | `resumo_anual` |
| `GET /api/resumo` | Receita, despesa, saldo e gasto com pessoal do ano | `resumo_anual` |
| `GET /api/receitas` | As 5 origens da receita | `receita_por_origem` |
| `GET /api/despesas-por-area` | As áreas de despesa, da maior para a menor | `despesa_por_area` |
| `GET /api/despesas-por-area/{codFuncao}/subareas` | No que uma área gastou | `despesa_por_subarea` |
| `GET /api/fluxo` | Nós e ligações do Sankey (origens → prefeitura → áreas) | — (usa receitas e despesas) |
| `GET /api/pessoal` | Gasto com pessoal x limites da LRF. Sem `?ano=`, a série inteira | `pessoal_lrf` |

Regras de negócio e testes de cada rota: [`docs/BACKLOG.md`](docs/BACKLOG.md).

## Pastas

| Pasta | O que tem | Quem cuida |
|---|---|---|
| `api/` | API Spring Boot 4 / Java 21 / Flyway | Cainã |
| `coletor/` | Script Python que busca os dados no SICONFI | Claude |
| `site/` | Site React + Vite + TypeScript + ECharts | Claude |
| `deploy/` | Docker Compose, Caddy e scripts de publicação | Claude |
| `docs/` | Backlog da API e guia de produção | — |

## Rodar no seu computador

Precisa de PostgreSQL ligado, Java 21, Maven e Node 20+.

```powershell
.\iniciar-site.ps1
```

Sobe a API (porta 8080) e o site (porta 5173) em duas janelas e abre o navegador. Detalhes de cada parte: [`site/README.md`](site/README.md).

## Produção e publicação

Tudo sobre a VPS, a Netlify, como publicar atualizações e como resolver problemas está em **[`docs/DEPLOY.md`](docs/DEPLOY.md)**.

## Fontes dos dados

- **Finanças:** Tesouro Nacional — SICONFI. RREO Anexo 1 (receitas), RREO Anexo 2 (despesas por área) e RGF Anexo 1 (gasto com pessoal), declarados pela Prefeitura de Conde-BA.
- **Município:** IBGE — Estimativas de População 2026, Censo Demográfico 2022 e PIB dos Municípios 2023.

Os nomes e números do site precisam corresponder aos relatórios oficiais, e cada um cita a sua fonte.
