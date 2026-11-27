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
@Table(name = "resumo_anual")
@Immutable 
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ResumoAnualEntity {
    
    @Id
    private Integer ano;

    private Integer bimestre;

    private Integer pessoalQuadrimestre;

    private Boolean anoCompleto;

    private BigDecimal receita;

    private BigDecimal despesaEmpenhada;

    private BigDecimal despesaLiquidada;

    private BigDecimal despesaPaga;

    private BigDecimal saldo;

    private BigDecimal pessoalPercentual;

    private String pessoalSituacao;

}
