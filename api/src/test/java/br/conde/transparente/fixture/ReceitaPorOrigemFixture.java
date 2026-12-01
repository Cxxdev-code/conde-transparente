package br.conde.transparente.fixture;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.beans.BeanUtils;
import org.springframework.test.util.ReflectionTestUtils;

import br.conde.transparente.model.ReceitaPorOrigemEntity;

/**
 * Fábrica de objetos de teste para a view receita_por_origem
 * (mesmo padrão da ResumoAnualFixture).
 *
 * Por que existe:
 * - A entidade não tem setters nem construtor público (é só leitura).
 * - Preferimos criar a entidade de verdade em vez de mockar com Mockito:
 *   mock serve para dependências (repository, service), não para objetos de dados.
 */
public final class ReceitaPorOrigemFixture {

    // Classe utilitária: ninguém precisa criar uma instância dela.
    private ReceitaPorOrigemFixture() {
    }

    /**
     * Cria uma linha da view: uma origem de receita de um ano.
     */
    public static ReceitaPorOrigemEntity umaOrigem(Integer ano, Integer ordem, String origem,
            String valor, String percentual) {
        // BeanUtils consegue chamar o construtor protected da entidade.
        ReceitaPorOrigemEntity receita = BeanUtils.instantiateClass(ReceitaPorOrigemEntity.class);

        // ReflectionTestUtils escreve direto no campo privado, sem precisar de setter.
        ReflectionTestUtils.setField(receita, "id", ano + "-" + ordem);
        ReflectionTestUtils.setField(receita, "ano", ano);
        ReflectionTestUtils.setField(receita, "bimestre", 6);
        ReflectionTestUtils.setField(receita, "ordem", ordem);
        ReflectionTestUtils.setField(receita, "origem", origem);
        ReflectionTestUtils.setField(receita, "valor", new BigDecimal(valor));
        ReflectionTestUtils.setField(receita, "percentual", new BigDecimal(percentual));

        return receita;
    }

    /**
     * As 5 origens de um ano, com os valores reais de 2025 (somam 137.647.524,65).
     */
    public static List<ReceitaPorOrigemEntity> origensDoAno(Integer ano) {
        return List.of(
                umaOrigem(ano, 1, "Transferências da União", "83605601.13", "60.74"),
                umaOrigem(ano, 2, "Transferências do Estado", "12234785.34", "8.89"),
                umaOrigem(ano, 3, "Transferências de outras instituições públicas", "28714516.40", "20.86"),
                umaOrigem(ano, 4, "Impostos, taxas e contribuições de melhoria", "11113955.24", "8.07"),
                umaOrigem(ano, 5, "Outras receitas (rendimentos de aplicações e demais)", "1978666.54", "1.44"));
    }
}
