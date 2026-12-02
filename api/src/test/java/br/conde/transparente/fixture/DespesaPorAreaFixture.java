package br.conde.transparente.fixture;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.beans.BeanUtils;
import org.springframework.test.util.ReflectionTestUtils;

import br.conde.transparente.model.DespesaPorAreaEntity;

/**
 * Fábrica de objetos de teste para a view despesa_por_area
 * (mesmo padrão da ReceitaPorOrigemFixture).
 */
public final class DespesaPorAreaFixture {

    // Classe utilitária: ninguém precisa criar uma instância dela.
    private DespesaPorAreaFixture() {
    }

    /**
     * Cria uma linha da view: o gasto de uma área num ano.
     */
    public static DespesaPorAreaEntity umaArea(Integer ano, Integer codFuncao, String area,
            String valor, String percentual) {
        // BeanUtils consegue chamar o construtor protected da entidade.
        DespesaPorAreaEntity despesa = BeanUtils.instantiateClass(DespesaPorAreaEntity.class);

        // ReflectionTestUtils escreve direto no campo privado, sem precisar de setter.
        ReflectionTestUtils.setField(despesa, "id", ano + "-" + codFuncao);
        ReflectionTestUtils.setField(despesa, "ano", ano);
        ReflectionTestUtils.setField(despesa, "bimestre", 6);
        ReflectionTestUtils.setField(despesa, "codFuncao", codFuncao);
        ReflectionTestUtils.setField(despesa, "area", area);
        ReflectionTestUtils.setField(despesa, "valor", new BigDecimal(valor));
        ReflectionTestUtils.setField(despesa, "percentual", new BigDecimal(percentual));

        return despesa;
    }

    /**
     * As 3 maiores áreas, com os valores reais de 2025 (somam 107.948.765,98).
     */
    public static List<DespesaPorAreaEntity> areasDoAno(Integer ano) {
        return List.of(
                umaArea(ano, 12, "Educação", "62063803.92", "43.50"),
                umaArea(ano, 10, "Saúde", "24167894.78", "16.94"),
                umaArea(ano, 4, "Administração", "21717067.28", "15.22"));
    }
}
