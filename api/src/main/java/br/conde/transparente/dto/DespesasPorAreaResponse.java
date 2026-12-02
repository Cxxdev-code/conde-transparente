package br.conde.transparente.dto;

import java.math.BigDecimal;
import java.util.List;

public record DespesasPorAreaResponse(
    Integer ano,
    BigDecimal total,
    List<AreaDespesaResponse> areas
) {}
