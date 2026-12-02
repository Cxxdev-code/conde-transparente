package br.conde.transparente.dto;

import java.math.BigDecimal;

public record SubareaDespesaResponse(
    String subarea,
    BigDecimal valor,
    BigDecimal percentual
) {}
