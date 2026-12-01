package br.conde.transparente.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

import org.hibernate.annotations.Immutable;


@Entity
@Table(name = "receita_por_origem")
@Immutable
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ReceitaPorOrigemEntity {
    @Id
    private String id;

    private Integer ano;

    private Integer bimestre;

    private Integer ordem;

    private String origem;

    private BigDecimal valor;

    private BigDecimal percentual;
}
