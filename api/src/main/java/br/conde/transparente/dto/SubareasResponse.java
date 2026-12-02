package br.conde.transparente.dto;

import java.math.BigDecimal;
import java.util.List;

public record SubareasResponse(
    Integer ano,
    Integer codFuncao,
    String area,
    BigDecimal total,
    List<SubareaDespesaResponse> subareas
) {}
