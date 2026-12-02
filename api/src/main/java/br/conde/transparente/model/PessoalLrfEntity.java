package br.conde.transparente.model;

import java.math.BigDecimal;

import org.hibernate.annotations.Immutable;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** Gasto com pessoal x limites da LRF: uma linha por ano e quadrimestre. */
@Entity
@Table(name = "pessoal_lrf")
@Immutable
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PessoalLrfEntity {

    @Id
    private String id;

    private Integer ano;

    private Integer quadrimestre;

    private BigDecimal rclAjustada;

    private BigDecimal despesaPessoal;

    private BigDecimal percentual;

    private BigDecimal limiteAlerta;

    private BigDecimal limitePrudencial;

    private BigDecimal limiteMaximo;

    private String situacao;
}
