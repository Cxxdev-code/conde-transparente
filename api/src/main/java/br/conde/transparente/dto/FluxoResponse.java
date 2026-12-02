package br.conde.transparente.dto;

import java.math.BigDecimal;
import java.util.List;

public record FluxoResponse(
    Integer ano,
    BigDecimal receita,
    BigDecimal despesa,
    BigDecimal saldo,
    List<NoResponse> nos,
    List<LigacaoResponse> ligacoes
) {}
