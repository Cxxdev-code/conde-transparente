package br.conde.transparente.dto;

import java.math.BigDecimal;

/** Uma ligação do Sankey: dinheiro que sai de um nó (origem) e chega em outro (destino). */
public record LigacaoResponse(
    String origem,
    String destino,
    BigDecimal valor
) {}
