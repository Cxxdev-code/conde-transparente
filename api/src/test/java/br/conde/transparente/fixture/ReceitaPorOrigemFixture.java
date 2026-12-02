package br.conde.transparente.fixture;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.beans.BeanUtils;
import org.springframework.test.util.ReflectionTestUtils;

import br.conde.transparente.model.ReceitaPorOrigemEntity;

public final class ReceitaPorOrigemFixture {

    private ReceitaPorOrigemFixture() {
    }

    public static ReceitaPorOrigemEntity umaOrigem(Integer ano, Integer ordem, String origem,
            String valor, String percentual) {
        ReceitaPorOrigemEntity receita = BeanUtils.instantiateClass(ReceitaPorOrigemEntity.class);

        ReflectionTestUtils.setField(receita, "id", ano + "-" + ordem);
        ReflectionTestUtils.setField(receita, "ano", ano);
        ReflectionTestUtils.setField(receita, "bimestre", 6);
        ReflectionTestUtils.setField(receita, "ordem", ordem);
        ReflectionTestUtils.setField(receita, "origem", origem);
        ReflectionTestUtils.setField(receita, "valor", new BigDecimal(valor));
        ReflectionTestUtils.setField(receita, "percentual", new BigDecimal(percentual));

        return receita;
    }

    public static List<ReceitaPorOrigemEntity> origensDoAno(Integer ano) {
        return List.of(
                umaOrigem(ano, 1, "Transferências da União", "83605601.13", "60.74"),
                umaOrigem(ano, 2, "Transferências do Estado", "12234785.34", "8.89"),
                umaOrigem(ano, 3, "Transferências de outras instituições públicas", "28714516.40", "20.86"),
                umaOrigem(ano, 4, "Impostos, taxas e contribuições de melhoria", "11113955.24", "8.07"),
                umaOrigem(ano, 5, "Outras receitas (rendimentos de aplicações e demais)", "1978666.54", "1.44"));
    }
}
