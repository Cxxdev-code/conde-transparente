package br.conde.transparente.dto;

import java.math.BigDecimal;
import java.util.List;

public record ReceitasResponse(
    Integer ano,
    BigDecimal total,
    List<OrigemReceitaResponse> origens
) {}
