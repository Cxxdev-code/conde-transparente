package br.conde.transparente.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import br.conde.transparente.dto.OrigemReceitaResponse;
import br.conde.transparente.dto.ReceitasResponse;
import br.conde.transparente.exception.RecursoNaoEncontradoException;
import br.conde.transparente.fixture.ReceitaPorOrigemFixture;
import br.conde.transparente.model.ReceitaPorOrigemEntity;
import br.conde.transparente.repository.ReceitaPorOrigemRepository;

/**
 * Teste de UNIDADE do ReceitasOrigemService.
 *
 * - Não sobe o Spring e não usa banco: roda em milissegundos.
 * - O repository e o AnoService são mocks: nós decidimos o que eles respondem.
 * - As entidades são REAIS, criadas pela ReceitaPorOrigemFixture.
 *
 * Estrutura de cada teste (padrão Given / When / Then):
 *   given -> prepara o cenário (o que os mocks vão responder)
 *   when  -> chama o método que está sendo testado
 *   then  -> confere o resultado e as interações
 */
@ExtendWith(MockitoExtension.class) // Liga o Mockito no JUnit 5: ele cria os @Mock e o @InjectMocks.
class ReceitasOrigemServiceTest {

    // Dublê do repository da view receita_por_origem.
    @Mock
    private ReceitaPorOrigemRepository receitaPorOrigemRepository;

    // Dublê do service que decide o ano (a regra dele é testada no AnoServiceTest).
    @Mock
    private AnoService anoService;

    // Objeto REAL do service, com os dois mocks acima injetados pelo construtor.
    @InjectMocks
    private ReceitasOrigemService receitasOrigemService;

    @Nested
    @DisplayName("buscarReceitasPorOrigem(ano)")
    class BuscarReceitasPorOrigem {

        @Test
        @DisplayName("com ano existente: devolve ano, total e as 5 origens na ordem")
        void deveMontarRespostaQuandoAnoExiste() {
            // given
            List<ReceitaPorOrigemEntity> origens2025 = ReceitaPorOrigemFixture.origensDoAno(2025);
            when(anoService.resolverAno(2025)).thenReturn(2025);
            when(receitaPorOrigemRepository.findByAnoOrderByOrdem(2025)).thenReturn(origens2025);

            // when
            ReceitasResponse resultado = receitasOrigemService.buscarReceitasPorOrigem(2025);

            // then
            assertThat(resultado.ano()).isEqualTo(2025);
            assertThat(resultado.origens())
                    .extracting(OrigemReceitaResponse::origem)
                    .containsExactly(
                            "Transferências da União",
                            "Transferências do Estado",
                            "Transferências de outras instituições públicas",
                            "Impostos, taxas e contribuições de melhoria",
                            "Outras receitas (rendimentos de aplicações e demais)");
        }

        @Test
        @DisplayName("total: é a soma dos valores das origens (RN5)")
        void deveSomarOsValoresDasOrigensNoTotal() {
            // given
            when(anoService.resolverAno(2025)).thenReturn(2025);
            when(receitaPorOrigemRepository.findByAnoOrderByOrdem(2025))
                    .thenReturn(ReceitaPorOrigemFixture.origensDoAno(2025));

            // when
            ReceitasResponse resultado = receitasOrigemService.buscarReceitasPorOrigem(2025);

            // then: isEqualByComparingTo ignora a escala do BigDecimal (137647524.65 == 137647524.650)
            assertThat(resultado.total()).isEqualByComparingTo("137647524.65");
        }

        @Test
        @DisplayName("conversão: cada entidade vira um item com origem, valor e percentual")
        void deveConverterEntidadeEmOrigemReceitaResponse() {
            // given
            ReceitaPorOrigemEntity uniao = ReceitaPorOrigemFixture.umaOrigem(
                    2025, 1, "Transferências da União", "83605601.13", "60.74");
            when(anoService.resolverAno(2025)).thenReturn(2025);
            when(receitaPorOrigemRepository.findByAnoOrderByOrdem(2025)).thenReturn(List.of(uniao));

            // when
            OrigemReceitaResponse item = receitasOrigemService.buscarReceitasPorOrigem(2025).origens().get(0);

            // then
            assertThat(item.origem()).isEqualTo("Transferências da União");
            assertThat(item.valor()).isEqualByComparingTo("83605601.13");
            assertThat(item.percentual()).isEqualByComparingTo("60.74");
        }

        @Test
        @DisplayName("sem ano: usa o ano que o AnoService escolheu")
        void deveUsarAnoResolvidoQuandoAnoNaoInformado() {
            // given: o AnoService decide que o ano mais recente é 2026
            when(anoService.resolverAno(null)).thenReturn(2026);
            when(receitaPorOrigemRepository.findByAnoOrderByOrdem(2026))
                    .thenReturn(ReceitaPorOrigemFixture.origensDoAno(2026));

            // when
            ReceitasResponse resultado = receitasOrigemService.buscarReceitasPorOrigem(null);

            // then
            assertThat(resultado.ano()).isEqualTo(2026);
            verify(receitaPorOrigemRepository).findByAnoOrderByOrdem(2026);
        }

        @Test
        @DisplayName("ano inexistente: repassa a exceção do AnoService e não consulta a view")
        void deveRepassarExcecaoDoAnoService() {
            // given
            when(anoService.resolverAno(1990))
                    .thenThrow(new RecursoNaoEncontradoException("Não há dados para o ano 1990"));

            // when + then (a exceção acontece durante a chamada, então os dois andam juntos)
            assertThatThrownBy(() -> receitasOrigemService.buscarReceitasPorOrigem(1990))
                    .isInstanceOf(RecursoNaoEncontradoException.class)
                    .hasMessage("Não há dados para o ano 1990");
            verify(receitaPorOrigemRepository, never()).findByAnoOrderByOrdem(anyInt());
        }

        @Test
        @DisplayName("ano existe no resumo, mas a view de receitas está vazia: lança RecursoNaoEncontradoException")
        void deveLancarExcecaoQuandoNaoHaReceitasParaOAno() {
            // given
            when(anoService.resolverAno(2025)).thenReturn(2025);
            when(receitaPorOrigemRepository.findByAnoOrderByOrdem(2025)).thenReturn(List.of());

            // when + then
            assertThatThrownBy(() -> receitasOrigemService.buscarReceitasPorOrigem(2025))
                    .isInstanceOf(RecursoNaoEncontradoException.class)
                    .hasMessage("Não há dados de receitas por origem para o ano 2025");
        }
    }
}
