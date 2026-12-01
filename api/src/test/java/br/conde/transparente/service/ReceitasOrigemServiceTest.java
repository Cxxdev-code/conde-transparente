package br.conde.transparente.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import br.conde.transparente.dto.OrigemReceitaResponse;
import br.conde.transparente.exception.RecursoNaoEncontradoException;
import br.conde.transparente.model.ReceitaPorOrigemEntity;
import br.conde.transparente.model.ResumoAnualEntity;
import br.conde.transparente.repository.ReceitaPorOrigemRepository;

@ExtendWith(MockitoExtension.class)
class ReceitasOrigemServiceTest {

    @Mock
    private ReceitaPorOrigemRepository receitaPorOrigemRepository;

    @Mock
    private ResumoAnualService resumoAnualService;

    @InjectMocks
    private ReceitasOrigemService receitasOrigemService;

    @Test
    void deveMontarRespostaComTotalEOrigensNaOrdemDoRepository() {
        ReceitaPorOrigemEntity uniao = receita("Transferências da União", "10.25", "70.00");
        ReceitaPorOrigemEntity estado = receita("Transferências do Estado", "4.40", "30.00");
        when(receitaPorOrigemRepository.findByAnoOrderByOrdem(2025))
                .thenReturn(List.of(uniao, estado));

        var resposta = receitasOrigemService.buscarReceitasPorOrigem(2025);

        assertThat(resposta.ano()).isEqualTo(2025);
        assertThat(resposta.total()).isEqualByComparingTo("14.65");
        assertThat(resposta.origens())
                .extracting(OrigemReceitaResponse::origem)
                .containsExactly("Transferências da União", "Transferências do Estado");
        assertThat(resposta.origens().get(0).valor()).isEqualByComparingTo("10.25");
        assertThat(resposta.origens().get(0).percentual()).isEqualByComparingTo("70.00");
    }

    @Test
    void deveUsarAnoMaisRecenteQuandoAnoNaoInformado() {
        ResumoAnualEntity resumo = mock(ResumoAnualEntity.class);
        when(resumoAnualService.buscarResumoAnual(null)).thenReturn(resumo);
        when(resumo.getAno()).thenReturn(2026);
        ReceitaPorOrigemEntity uniao = receita("Transferências da União", "1.00", "100.00");
        when(receitaPorOrigemRepository.findByAnoOrderByOrdem(2026))
                .thenReturn(List.of(uniao));

        var resposta = receitasOrigemService.buscarReceitasPorOrigem(null);

        assertThat(resposta.ano()).isEqualTo(2026);
        verify(receitaPorOrigemRepository).findByAnoOrderByOrdem(2026);
    }

    @Test
    void deveLancarExcecaoQuandoNaoHaReceitasParaOAno() {
        when(receitaPorOrigemRepository.findByAnoOrderByOrdem(1990)).thenReturn(List.of());

        assertThatThrownBy(() -> receitasOrigemService.buscarReceitasPorOrigem(1990))
                .isInstanceOf(RecursoNaoEncontradoException.class)
                .hasMessage("Não há dados de receitas por origem para o ano 1990");
    }

    private ReceitaPorOrigemEntity receita(String origem, String valor, String percentual) {
        ReceitaPorOrigemEntity receita = mock(ReceitaPorOrigemEntity.class);
        when(receita.getOrigem()).thenReturn(origem);
        when(receita.getValor()).thenReturn(new BigDecimal(valor));
        when(receita.getPercentual()).thenReturn(new BigDecimal(percentual));
        return receita;
    }
}
