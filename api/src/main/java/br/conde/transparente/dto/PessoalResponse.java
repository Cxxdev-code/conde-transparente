package br.conde.transparente.dto;

import java.math.BigDecimal;

public record PessoalResponse(
    Integer ano,
    Integer quadrimestre,
    BigDecimal rclAjustada,
    BigDecimal despesaPessoal,
    BigDecimal percentual,
    BigDecimal limiteAlerta,
    BigDecimal limitePrudencial,
    BigDecimal limiteMaximo,
    String situacao
) {}
