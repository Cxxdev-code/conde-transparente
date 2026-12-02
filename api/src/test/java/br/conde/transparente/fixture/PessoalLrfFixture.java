package br.conde.transparente.fixture;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.beans.BeanUtils;
import org.springframework.test.util.ReflectionTestUtils;

import br.conde.transparente.model.PessoalLrfEntity;

/**
 * Fábrica de objetos de teste para a view pessoal_lrf.
 */
public final class PessoalLrfFixture {

    private PessoalLrfFixture() {
    }

    /**
     * Cria uma linha da view: o gasto com pessoal de um quadrimestre.
     * Os limites são os da LRF para o Executivo municipal (48,6 / 51,3 / 54).
     */
    public static PessoalLrfEntity umQuadrimestre(Integer ano, Integer quadrimestre, String percentual, String situacao) {
        PessoalLrfEntity pessoal = BeanUtils.instantiateClass(PessoalLrfEntity.class);

        ReflectionTestUtils.setField(pessoal, "id", ano + "-" + quadrimestre);
        ReflectionTestUtils.setField(pessoal, "ano", ano);
        ReflectionTestUtils.setField(pessoal, "quadrimestre", quadrimestre);
        ReflectionTestUtils.setField(pessoal, "rclAjustada", new BigDecimal("128442727.85"));
        ReflectionTestUtils.setField(pessoal, "despesaPessoal", new BigDecimal("70799867.87"));
        ReflectionTestUtils.setField(pessoal, "percentual", new BigDecimal(percentual));
        ReflectionTestUtils.setField(pessoal, "limiteAlerta", new BigDecimal("48.60"));
        ReflectionTestUtils.setField(pessoal, "limitePrudencial", new BigDecimal("51.30"));
        ReflectionTestUtils.setField(pessoal, "limiteMaximo", new BigDecimal("54.00"));
        ReflectionTestUtils.setField(pessoal, "situacao", situacao);

        return pessoal;
    }

    /** Os 3 quadrimestres de 2025, com os percentuais reais. */
    public static List<PessoalLrfEntity> quadrimestresDe2025() {
        return List.of(
                umQuadrimestre(2025, 1, "49.30", "Acima do limite de alerta"),
                umQuadrimestre(2025, 2, "52.85", "Acima do limite prudencial"),
                umQuadrimestre(2025, 3, "55.12", "Acima do limite máximo"));
    }
}
