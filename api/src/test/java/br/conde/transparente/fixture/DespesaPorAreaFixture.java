package br.conde.transparente.fixture;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.beans.BeanUtils;
import org.springframework.test.util.ReflectionTestUtils;

import br.conde.transparente.model.DespesaPorAreaEntity;

public final class DespesaPorAreaFixture {

    private DespesaPorAreaFixture() {
    }

    public static DespesaPorAreaEntity umaArea(Integer ano, Integer codFuncao, String area,
            String valor, String percentual) {
        DespesaPorAreaEntity despesa = BeanUtils.instantiateClass(DespesaPorAreaEntity.class);

        ReflectionTestUtils.setField(despesa, "id", ano + "-" + codFuncao);
        ReflectionTestUtils.setField(despesa, "ano", ano);
        ReflectionTestUtils.setField(despesa, "bimestre", 6);
        ReflectionTestUtils.setField(despesa, "codFuncao", codFuncao);
        ReflectionTestUtils.setField(despesa, "area", area);
        ReflectionTestUtils.setField(despesa, "valor", new BigDecimal(valor));
        ReflectionTestUtils.setField(despesa, "percentual", new BigDecimal(percentual));

        return despesa;
    }

    public static List<DespesaPorAreaEntity> areasDoAno(Integer ano) {
        return List.of(
                umaArea(ano, 12, "Educação", "62063803.92", "43.50"),
                umaArea(ano, 10, "Saúde", "24167894.78", "16.94"),
                umaArea(ano, 4, "Administração", "21717067.28", "15.22"));
    }
}
