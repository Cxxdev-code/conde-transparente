package br.conde.transparente.dto;

import java.math.BigDecimal;

public record AreaDespesaResponse(
    Integer codFuncao,
    String area,
    BigDecimal valor,
    BigDecimal percentual
) {}
