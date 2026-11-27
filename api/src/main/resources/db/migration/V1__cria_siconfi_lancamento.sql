-- Tabela "bruta": guarda cada linha devolvida pela API do Tesouro (SICONFI)
-- exatamente como veio. O coletor Python grava aqui; o Java lê via views.

CREATE TABLE siconfi_lancamento (
    id            BIGSERIAL PRIMARY KEY,
    cod_ibge      INTEGER       NOT NULL,           -- 2908606 = Conde-BA
    relatorio     VARCHAR(10)   NOT NULL,           -- RREO, RGF ou DCA
    anexo         VARCHAR(60)   NOT NULL,           -- ex.: 'RREO-Anexo 01'
    exercicio     SMALLINT      NOT NULL,           -- ano
    periodo       SMALLINT,                         -- bimestre/quadrimestre (DCA = nulo)
    periodicidade CHAR(1),                          -- B, Q ou A
    poder         CHAR(1),                          -- RGF: E (Executivo) / L (Legislativo)
    rotulo        TEXT,
    cod_conta     VARCHAR(150),
    conta         TEXT          NOT NULL,
    coluna        TEXT          NOT NULL,
    valor         NUMERIC(18,2) NOT NULL,
    coletado_em   TIMESTAMPTZ   NOT NULL DEFAULT now(),

    -- Evita duplicar dados se o coletor rodar mais de uma vez.
    -- NULLS NOT DISTINCT: dois nulos contam como iguais (ex.: periodo da DCA).
    CONSTRAINT uq_siconfi_lancamento UNIQUE NULLS NOT DISTINCT
        (cod_ibge, relatorio, anexo, exercicio, periodo, poder, rotulo, cod_conta, conta, coluna)
);

-- Acelera as consultas mais comuns: "me dê o anexo X do ano Y".
CREATE INDEX ix_siconfi_lancamento_consulta
    ON siconfi_lancamento (cod_ibge, relatorio, anexo, exercicio, periodo);
