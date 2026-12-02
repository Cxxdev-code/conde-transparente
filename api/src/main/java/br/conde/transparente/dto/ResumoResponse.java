package br.conde.transparente.dto;

import java.math.BigDecimal;

public record ResumoResponse(
    Integer ano,
    Integer bimestre,
    Integer pessoalQuadrimestre,
    Boolean anoCompleto,
    BigDecimal receita,
    BigDecimal despesaEmpenhada,
    BigDecimal despesaLiquidada,
    BigDecimal despesaPaga,
    BigDecimal saldo,
    BigDecimal pessoalPercentual,
    String pessoalSituacao
) {}
