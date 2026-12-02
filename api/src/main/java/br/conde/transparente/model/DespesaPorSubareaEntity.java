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
@Table(name = "despesa_por_subarea")
@Immutable
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class DespesaPorSubareaEntity {

    @Id
    private String id;

    private Integer ano;

    private Integer bimestre;

    // A área "dona" desta subárea (12 = Educação, 10 = Saúde...).
    private Integer codFuncao;

    private String area;

    private String subarea;

    private BigDecimal valor;
}
