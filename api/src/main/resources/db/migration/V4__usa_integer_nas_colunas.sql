-- Troca SMALLINT por INTEGER nas colunas de ano/período/código.
-- Motivo: no Java usamos Integer, e o Hibernate (ddl-auto=validate) recusa
-- Integer numa coluna SMALLINT. O Postgres não deixa mudar o tipo de uma
-- coluna usada por views, então: apaga as views, altera, recria (igual à V3).

DROP VIEW IF EXISTS despesa_por_subarea, despesa_por_area, despesa_funcao_base,
                    receita_por_origem, resumo_anual, pessoal_lrf, ultimo_periodo;

ALTER TABLE siconfi_lancamento
    ALTER COLUMN exercicio TYPE INTEGER,
    ALTER COLUMN periodo   TYPE INTEGER;

ALTER TABLE funcao ALTER COLUMN codigo TYPE INTEGER;

-- ===== Views recriadas (mesmo conteúdo da V3) =====

-- Views: "traduzem" a tabela bruta do Tesouro para o formato que a API usa.
-- Os relatórios são acumulados ("até o bimestre"), então para cada ano
-- usamos o último período publicado: 6 = ano fechado; menor = ano em andamento.

-- ---------------------------------------------------------------------------
-- Auxiliar: último período publicado de cada relatório/anexo/ano
-- ---------------------------------------------------------------------------
CREATE VIEW ultimo_periodo AS
SELECT relatorio, anexo, exercicio, MAX(periodo) AS periodo
FROM siconfi_lancamento
WHERE periodo IS NOT NULL
GROUP BY relatorio, anexo, exercicio;


-- ---------------------------------------------------------------------------
-- Gasto com pessoal x limites da LRF (RGF Anexo 01, Poder Executivo)
-- Uma linha por ano e quadrimestre.
-- ---------------------------------------------------------------------------
CREATE VIEW pessoal_lrf AS
WITH base AS (
    SELECT
        exercicio AS ano,
        periodo   AS quadrimestre,
        MAX(valor) FILTER (WHERE cod_conta = 'ReceitaCorrenteLiquidaAjustada'         AND coluna = 'Valor')                  AS rcl_ajustada,
        MAX(valor) FILTER (WHERE cod_conta = 'DespesaComPessoalTotal'                 AND coluna = 'Valor')                  AS despesa_pessoal,
        MAX(valor) FILTER (WHERE cod_conta = 'DespesaComPessoalTotal'                 AND coluna = '% sobre a RCL Ajustada') AS percentual,
        MAX(valor) FILTER (WHERE cod_conta = 'LimiteDeAlertaDespesaComPessoalTotal'   AND coluna = '% sobre a RCL Ajustada') AS limite_alerta,
        MAX(valor) FILTER (WHERE cod_conta = 'LimitePrudencialDespesaComPessoalTotal' AND coluna = '% sobre a RCL Ajustada') AS limite_prudencial,
        MAX(valor) FILTER (WHERE cod_conta = 'LimiteMaximoDespesaComPessoalTotal'     AND coluna = '% sobre a RCL Ajustada') AS limite_maximo
    FROM siconfi_lancamento
    WHERE relatorio = 'RGF' AND anexo = 'RGF-Anexo 01' AND poder = 'E'
    GROUP BY exercicio, periodo
)
SELECT
    ano || '-' || quadrimestre AS id,
    base.*,
    CASE
        WHEN percentual > limite_maximo     THEN 'Acima do limite máximo'
        WHEN percentual > limite_prudencial THEN 'Acima do limite prudencial'
        WHEN percentual > limite_alerta     THEN 'Acima do limite de alerta'
        ELSE 'Dentro dos limites'
    END AS situacao
FROM base;


-- ---------------------------------------------------------------------------
-- Resumo do ano: recebeu, gastou, saldo e % com pessoal (os números do topo)
-- Despesa em 3 estágios: empenhada (reservada), liquidada (serviço entregue)
-- e paga (dinheiro saiu). O saldo usa a liquidada.
-- ---------------------------------------------------------------------------
CREATE VIEW resumo_anual AS
WITH rreo AS (
    SELECT
        l.exercicio AS ano,
        l.periodo   AS bimestre,
        SUM(l.valor) FILTER (WHERE l.cod_conta = 'ReceitasExcetoIntraOrcamentarias' AND l.coluna LIKE 'Até o Bimestre%')                     AS receita,
        SUM(l.valor) FILTER (WHERE l.cod_conta = 'DespesasExcetoIntraOrcamentarias' AND l.coluna LIKE 'DESPESAS EMPENHADAS ATÉ O BIMESTRE%') AS despesa_empenhada,
        SUM(l.valor) FILTER (WHERE l.cod_conta = 'DespesasExcetoIntraOrcamentarias' AND l.coluna LIKE 'DESPESAS LIQUIDADAS ATÉ O BIMESTRE%') AS despesa_liquidada,
        SUM(l.valor) FILTER (WHERE l.cod_conta = 'DespesasExcetoIntraOrcamentarias' AND l.coluna LIKE 'DESPESAS PAGAS ATÉ O BIMESTRE%')      AS despesa_paga
    FROM siconfi_lancamento l
    JOIN ultimo_periodo u USING (relatorio, anexo, exercicio, periodo)
    WHERE l.relatorio = 'RREO' AND l.anexo = 'RREO-Anexo 01'
    GROUP BY l.exercicio, l.periodo
),
pessoal AS (   -- último quadrimestre de cada ano
    SELECT DISTINCT ON (ano) ano, quadrimestre, percentual, situacao
    FROM pessoal_lrf
    ORDER BY ano, quadrimestre DESC
)
SELECT
    r.ano,
    r.bimestre,
    (r.bimestre = 6)                 AS ano_completo,
    r.receita,
    r.despesa_empenhada,
    r.despesa_liquidada,
    r.despesa_paga,
    r.receita - r.despesa_liquidada  AS saldo,
    p.quadrimestre                   AS pessoal_quadrimestre,
    p.percentual                     AS pessoal_percentual,
    p.situacao                       AS pessoal_situacao
FROM rreo r
LEFT JOIN pessoal p ON p.ano = r.ano;


-- ---------------------------------------------------------------------------
-- De onde vem o dinheiro (lado esquerdo do gráfico Sankey)
-- "Outras receitas" = total - as demais, para a soma sempre bater.
-- ---------------------------------------------------------------------------
CREATE VIEW receita_por_origem AS
WITH r AS (
    SELECT
        l.exercicio AS ano,
        l.periodo   AS bimestre,
        SUM(l.valor) FILTER (WHERE l.cod_conta IN ('TransferenciasCorrentesDaUniaoEDeSuasEntidades',
                                                   'TransferenciasDeCapitalDaUniaoEDeSuasEntidades'))  AS uniao,
        SUM(l.valor) FILTER (WHERE l.cod_conta IN ('TransferenciasCorrentesDosEstadosEDoDistritoFederalEDeSuasEntidades',
                                                   'TransferenciasDeCapitalDosEstadosEDoDistritoFederalEDeSuasEntidades')) AS estado,
        SUM(l.valor) FILTER (WHERE l.cod_conta = 'TransferenciasCorrentesDeOutrasInstituicoesPublicas') AS outras_publicas,
        SUM(l.valor) FILTER (WHERE l.cod_conta = 'ReceitaTributaria')                                AS tributos,
        SUM(l.valor) FILTER (WHERE l.cod_conta = 'ReceitasExcetoIntraOrcamentarias')                 AS total
    FROM siconfi_lancamento l
    JOIN ultimo_periodo u USING (relatorio, anexo, exercicio, periodo)
    WHERE l.relatorio = 'RREO' AND l.anexo = 'RREO-Anexo 01'
      AND l.coluna LIKE 'Até o Bimestre%'
    GROUP BY l.exercicio, l.periodo
)
SELECT
    r.ano || '-' || o.ordem AS id,
    r.ano,
    r.bimestre,
    o.ordem,
    o.origem,
    o.valor,
    ROUND(100 * o.valor / NULLIF(r.total, 0), 2) AS percentual
FROM r
CROSS JOIN LATERAL (VALUES
    (1, 'Transferências da União',                  COALESCE(r.uniao, 0)),
    (2, 'Transferências do Estado',                 COALESCE(r.estado, 0)),
    (3, 'FUNDEB e outras transferências públicas',  COALESCE(r.outras_publicas, 0)),
    (4, 'Impostos e taxas municipais',              COALESCE(r.tributos, 0)),
    (5, 'Outras receitas',                          r.total - COALESCE(r.uniao, 0) - COALESCE(r.estado, 0)
                                                            - COALESCE(r.outras_publicas, 0) - COALESCE(r.tributos, 0))
) AS o(ordem, origem, valor);


-- ---------------------------------------------------------------------------
-- Para onde vai o dinheiro (RREO Anexo 02, despesa liquidada)
-- Base: cada linha ganha a função "dona" dela, pela ordem na resposta da API.
-- ---------------------------------------------------------------------------
CREATE VIEW despesa_funcao_base AS
WITH linhas AS (
    SELECT l.exercicio AS ano, l.periodo AS bimestre, l.ordem, l.conta, l.valor, f.codigo AS cod_funcao
    FROM siconfi_lancamento l
    JOIN ultimo_periodo u USING (relatorio, anexo, exercicio, periodo)
    LEFT JOIN funcao f ON f.nome = l.conta
    WHERE l.relatorio = 'RREO' AND l.anexo = 'RREO-Anexo 02'
      AND l.coluna LIKE 'DESPESAS LIQUIDADAS ATÉ O BIMESTRE%'
),
limites AS (   -- só a seção "exceto intra-orçamentárias": do cabeçalho (I) até o próximo total/seção
    SELECT ano,
           MIN(ordem) FILTER (WHERE conta LIKE 'DESPESAS (EXCETO INTRA%')                                AS inicio,
           MIN(ordem) FILTER (WHERE conta LIKE 'DESPESAS (INTRA%' OR conta LIKE 'TOTAL%')                AS fim
    FROM linhas
    GROUP BY ano
)
SELECT
    l.*,
    MAX(CASE WHEN l.cod_funcao IS NOT NULL THEN l.ordem END)
        OVER (PARTITION BY l.ano ORDER BY l.ordem) AS ordem_funcao
FROM linhas l
JOIN limites x ON x.ano = l.ano
WHERE l.ordem > x.inicio AND l.ordem < COALESCE(x.fim, 2147483647);

-- Uma linha por área (função)
CREATE VIEW despesa_por_area AS
SELECT
    ano || '-' || cod_funcao AS id,
    ano,
    bimestre,
    cod_funcao,
    conta AS area,
    valor,
    ROUND(100 * valor / NULLIF(SUM(valor) OVER (PARTITION BY ano), 0), 2) AS percentual
FROM despesa_funcao_base
WHERE cod_funcao IS NOT NULL;

-- Uma linha por subárea (subfunção), com a área a que pertence
CREATE VIEW despesa_por_subarea AS
SELECT
    s.ano || '-' || s.ordem AS id,
    s.ano,
    s.bimestre,
    f.cod_funcao,
    f.conta AS area,
    REGEXP_REPLACE(s.conta, '^FU[0-9]+ - ', '') AS subarea,   -- "FU04 - Administração Geral" -> "Administração Geral"
    s.valor
FROM despesa_funcao_base s
JOIN despesa_funcao_base f ON f.ano = s.ano AND f.ordem = s.ordem_funcao
WHERE s.cod_funcao IS NULL;
