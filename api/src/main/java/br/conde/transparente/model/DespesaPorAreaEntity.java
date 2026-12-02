package br.conde.transparente.model;

import java.math.BigDecimal;

import org.hibernate.annotations.Immutable;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "despesa_por_area")
@Immutable
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class DespesaPorAreaEntity {

    @Id
    private String id;

    private Integer ano;

    private Integer bimestre;

    private Integer codFuncao;

    private String area;

    private BigDecimal valor;

    private BigDecimal percentual;
}
