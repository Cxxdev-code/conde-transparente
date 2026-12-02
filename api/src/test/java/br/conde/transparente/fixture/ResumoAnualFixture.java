package br.conde.transparente.fixture;

import java.math.BigDecimal;

import org.springframework.beans.BeanUtils;
import org.springframework.test.util.ReflectionTestUtils;

import br.conde.transparente.dto.ResumoResponse;
import br.conde.transparente.model.ResumoAnualEntity;

public final class ResumoAnualFixture {

    private ResumoAnualFixture() {
    }

    public static ResumoAnualEntity umResumoDoAno(Integer ano) {
        ResumoAnualEntity resumo = BeanUtils.instantiateClass(ResumoAnualEntity.class);

        ReflectionTestUtils.setField(resumo, "ano", ano);
        ReflectionTestUtils.setField(resumo, "bimestre", 6);
        ReflectionTestUtils.setField(resumo, "pessoalQuadrimestre", 3);
        ReflectionTestUtils.setField(resumo, "anoCompleto", true);
        ReflectionTestUtils.setField(resumo, "receita", new BigDecimal("1000000.00"));
        ReflectionTestUtils.setField(resumo, "despesaEmpenhada", new BigDecimal("900000.00"));
        ReflectionTestUtils.setField(resumo, "despesaLiquidada", new BigDecimal("850000.00"));
        ReflectionTestUtils.setField(resumo, "despesaPaga", new BigDecimal("800000.00"));
        ReflectionTestUtils.setField(resumo, "saldo", new BigDecimal("100000.00"));
        ReflectionTestUtils.setField(resumo, "pessoalPercentual", new BigDecimal("48.50"));
        ReflectionTestUtils.setField(resumo, "pessoalSituacao", "REGULAR");

        return resumo;
    }

    /** O mesmo resumo já no formato de resposta da API. */
    public static ResumoResponse umResumoResponseDoAno(Integer ano) {
        return new ResumoResponse(ano, 6, 3, true,
                new BigDecimal("1000000.00"), new BigDecimal("900000.00"), new BigDecimal("850000.00"),
                new BigDecimal("800000.00"), new BigDecimal("100000.00"), new BigDecimal("48.50"), "REGULAR");
    }
}
