package br.conde.transparente.dto;

import java.math.BigDecimal;

public record OrigemReceitaResponse(
    String origem,
    BigDecimal valor,
    BigDecimal percentual
) {}