-- Troca os rótulos da view receita_por_origem pelos nomes oficiais do
-- RREO Anexo 01 (relatório que a Prefeitura envia ao Tesouro via SICONFI).
--
-- Motivo: o site publica esses nomes, então cada um precisa corresponder
-- a linhas do relatório oficial. O rótulo antigo "FUNDEB e outras
-- transferências públicas" afirmava algo que o Anexo 01 não detalha
-- (a linha oficial é só "Transferências de Outras Instituições Públicas").
--
-- O que NÃO muda: colunas, tipos, valores, ordem e ids. Só o texto da
-- coluna "origem". Por isso basta CREATE OR REPLACE VIEW.
--
-- Composição de cada origem (linhas do RREO Anexo 01, coluna "Até o Bimestre"):
--   1 União ........ Transferências da União e de suas Entidades (correntes + capital)
--   2 Estado ....... Transferências dos Estados e do DF e de suas Entidades (correntes + capital)
--   3 Outras públ. . Transferências de Outras Instituições Públicas
--   4 Tributos ..... Impostos, Taxas e Contribuições de Melhoria
--   5 Outras ....... total - (1 + 2 + 3 + 4): receita patrimonial (rendimentos
--                    de aplicações), transferências de instituições privadas,
--                    outras receitas correntes e demais receitas de capital

CREATE OR REPLACE VIEW receita_por_origem AS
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
    (1, 'Transferências da União',                            COALESCE(r.uniao, 0)),
    (2, 'Transferências do Estado',                           COALESCE(r.estado, 0)),
    (3, 'Transferências de outras instituições públicas',     COALESCE(r.outras_publicas, 0)),
    (4, 'Impostos, taxas e contribuições de melhoria',        COALESCE(r.tributos, 0)),
    (5, 'Outras receitas (rendimentos de aplicações e demais)', r.total - COALESCE(r.uniao, 0) - COALESCE(r.estado, 0)
                                                                     - COALESCE(r.outras_publicas, 0) - COALESCE(r.tributos, 0))
) AS o(ordem, origem, valor);
