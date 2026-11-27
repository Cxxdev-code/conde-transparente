-- 1) Posição de cada linha na resposta da API.
--    No RREO Anexo 02, funções (Saúde) e subfunções (Atenção Básica) vêm
--    misturadas; a subfunção pertence à função que aparece antes dela.
ALTER TABLE siconfi_lancamento ADD COLUMN ordem INTEGER;

-- 2) Tabela de referência: as funções oficiais de governo
--    (Portaria MOG nº 42/1999). Serve para separar função de subfunção.
CREATE TABLE funcao (
    codigo SMALLINT PRIMARY KEY,
    nome   TEXT NOT NULL UNIQUE
);

INSERT INTO funcao (codigo, nome) VALUES
    (1,  'Legislativa'),
    (2,  'Judiciária'),
    (3,  'Essencial à Justiça'),
    (4,  'Administração'),
    (5,  'Defesa Nacional'),
    (6,  'Segurança Pública'),
    (7,  'Relações Exteriores'),
    (8,  'Assistência Social'),
    (9,  'Previdência Social'),
    (10, 'Saúde'),
    (11, 'Trabalho'),
    (12, 'Educação'),
    (13, 'Cultura'),
    (14, 'Direitos da Cidadania'),
    (15, 'Urbanismo'),
    (16, 'Habitação'),
    (17, 'Saneamento'),
    (18, 'Gestão Ambiental'),
    (19, 'Ciência e Tecnologia'),
    (20, 'Agricultura'),
    (21, 'Organização Agrária'),
    (22, 'Indústria'),
    (23, 'Comércio e Serviços'),
    (24, 'Comunicações'),
    (25, 'Energia'),
    (26, 'Transporte'),
    (27, 'Desporto e Lazer'),
    (28, 'Encargos Especiais'),
    (99, 'Reserva de Contingência');
