package br.conde.transparente.fixture;

import java.math.BigDecimal;

import org.springframework.beans.BeanUtils;
import org.springframework.test.util.ReflectionTestUtils;

import br.conde.transparente.model.ResumoAnualEntity;

/**
 * Fábrica de objetos de teste (padrão "Test Fixture" / "Object Mother").
 *
 * Por que existe:
 * - A entidade ResumoAnualEntity não tem setters nem construtor público
 *   (ela é só leitura, mapeada numa view). Então não dá para fazer
 *   "new ResumoAnualEntity()" e preencher os campos num teste.
 * - Em vez de repetir esse trabalho em cada teste, tudo fica aqui,
 *   num lugar só. Se a entidade ganhar um campo novo, só este arquivo muda.
 */
public final class ResumoAnualFixture {

    // Classe utilitária: ninguém precisa criar uma instância dela.
    private ResumoAnualFixture() {
    }

    /**
     * Cria um resumo com valores realistas para o ano informado.
     */
    public static ResumoAnualEntity umResumoDoAno(Integer ano) {
        // BeanUtils consegue chamar o construtor protected da entidade.
        ResumoAnualEntity resumo = BeanUtils.instantiateClass(ResumoAnualEntity.class);

        // ReflectionTestUtils escreve direto no campo privado, sem precisar de setter.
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
}
