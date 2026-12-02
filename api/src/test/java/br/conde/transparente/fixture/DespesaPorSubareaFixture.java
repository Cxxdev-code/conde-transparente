package br.conde.transparente.fixture;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.beans.BeanUtils;
import org.springframework.test.util.ReflectionTestUtils;

import br.conde.transparente.model.DespesaPorSubareaEntity;

/**
 * Fábrica de objetos de teste para a view despesa_por_subarea.
 */
public final class DespesaPorSubareaFixture {

    private static int proximoId = 400;

    private DespesaPorSubareaFixture() {
    }

    /**
     * Cria uma linha da view: o gasto de uma subárea, dentro de uma área, num ano.
     */
    public static DespesaPorSubareaEntity umaSubarea(Integer ano, Integer codFuncao, String area,
            String subarea, String valor) {
        DespesaPorSubareaEntity despesa = BeanUtils.instantiateClass(DespesaPorSubareaEntity.class);

        ReflectionTestUtils.setField(despesa, "id", ano + "-" + proximoId++);
        ReflectionTestUtils.setField(despesa, "ano", ano);
        ReflectionTestUtils.setField(despesa, "bimestre", 6);
        ReflectionTestUtils.setField(despesa, "codFuncao", codFuncao);
        ReflectionTestUtils.setField(despesa, "area", area);
        ReflectionTestUtils.setField(despesa, "subarea", subarea);
        ReflectionTestUtils.setField(despesa, "valor", new BigDecimal(valor));

        return despesa;
    }

    /**
     * As 6 subáreas da Saúde, com os valores reais de 2025 (somam 24.167.894,78).
     */
    public static List<DespesaPorSubareaEntity> subareasDaSaude(Integer ano) {
        return List.of(
                umaSubarea(ano, 10, "Saúde", "Atenção Básica", "11839238.96"),
                umaSubarea(ano, 10, "Saúde", "Assistência Hospitalar e Ambulatorial", "6499443.97"),
                umaSubarea(ano, 10, "Saúde", "Administração Geral", "4912588.85"),
                umaSubarea(ano, 10, "Saúde", "Vigilância Epidemiológica", "507869.81"),
                umaSubarea(ano, 10, "Saúde", "Demais Subfunções", "384849.19"),
                umaSubarea(ano, 10, "Saúde", "Suporte Profilático e Terapêutico", "23904.00"));
    }
}
