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

import br.conde.transparente.dto.SubareaDespesaResponse;
import br.conde.transparente.dto.SubareasResponse;
import br.conde.transparente.exception.RecursoNaoEncontradoException;
import br.conde.transparente.fixture.DespesaPorSubareaFixture;
import br.conde.transparente.repository.DespesaPorSubareaRepository;

/**
 * Teste de UNIDADE do DespesaPorSubareaService.
 *
 * Novidade em relação ao CT-11: o percentual NÃO vem da view, é calculado aqui (RN8).
 *
 * Estrutura de cada teste (padrão Given / When / Then):
 *   given -> prepara o cenário (o que os mocks vão responder)
 *   when  -> chama o método que está sendo testado
 *   then  -> confere o resultado e as interações
 */
@ExtendWith(MockitoExtension.class)
class DespesaPorSubareaServiceTest {

    @Mock
    private DespesaPorSubareaRepository despesaPorSubareaRepository;

    @Mock
    private AnoService anoService;

    @InjectMocks
    private DespesaPorSubareaService despesaPorSubareaService;

    @Nested
    @DisplayName("buscarSubareas(codFuncao, ano)")
    class BuscarSubareas {

        @Test
        @DisplayName("área existente: devolve ano, codFuncao, nome da área, total e subáreas na ordem")
        void deveMontarRespostaQuandoAreaExiste() {
            // given
            when(anoService.resolverAno(2025)).thenReturn(2025);
            when(despesaPorSubareaRepository.findByAnoAndCodFuncaoOrderByValorDesc(2025, 10))
                    .thenReturn(DespesaPorSubareaFixture.subareasDaSaude(2025));

            // when
            SubareasResponse resultado = despesaPorSubareaService.buscarSubareas(10, 2025);

            // then
            assertThat(resultado.ano()).isEqualTo(2025);
            assertThat(resultado.codFuncao()).isEqualTo(10);
            assertThat(resultado.area()).isEqualTo("Saúde");
            assertThat(resultado.total()).isEqualByComparingTo("24167894.78");
            assertThat(resultado.subareas()).extracting(SubareaDespesaResponse::subarea)
                    .startsWith("Atenção Básica", "Assistência Hospitalar e Ambulatorial");
        }

        @Test
        @DisplayName("percentual: calculado sobre o total da área, com 2 casas (RN8)")
        void deveCalcularPercentualSobreOTotalDaArea() {
            // given: 25 + 75 = 100 → 25,00% e 75,00%
            when(anoService.resolverAno(2025)).thenReturn(2025);
            when(despesaPorSubareaRepository.findByAnoAndCodFuncaoOrderByValorDesc(2025, 10)).thenReturn(List.of(
                    DespesaPorSubareaFixture.umaSubarea(2025, 10, "Saúde", "Atenção Básica", "75"),
                    DespesaPorSubareaFixture.umaSubarea(2025, 10, "Saúde", "Vigilância", "25")));

            // when
            List<SubareaDespesaResponse> subareas = despesaPorSubareaService.buscarSubareas(10, 2025).subareas();

            // then
            assertThat(subareas.get(0).percentual()).isEqualByComparingTo("75.00");
            assertThat(subareas.get(1).percentual()).isEqualByComparingTo("25.00");
        }

        @Test
        @DisplayName("percentual com dízima: arredonda para 2 casas sem lançar ArithmeticException")
        void deveArredondarDizima() {
            // given: 1 de 3 = 33,333...%
            when(anoService.resolverAno(2025)).thenReturn(2025);
            when(despesaPorSubareaRepository.findByAnoAndCodFuncaoOrderByValorDesc(2025, 10)).thenReturn(List.of(
                    DespesaPorSubareaFixture.umaSubarea(2025, 10, "Saúde", "A", "2"),
                    DespesaPorSubareaFixture.umaSubarea(2025, 10, "Saúde", "B", "1")));

            // when
            List<SubareaDespesaResponse> subareas = despesaPorSubareaService.buscarSubareas(10, 2025).subareas();

            // then
            assertThat(subareas.get(0).percentual()).isEqualByComparingTo("66.67");
            assertThat(subareas.get(1).percentual()).isEqualByComparingTo("33.33");
        }

        @Test
        @DisplayName("área sem dados no ano: lança RecursoNaoEncontradoException (RN10)")
        void deveLancarExcecaoQuandoAreaNaoExiste() {
            // given
            when(anoService.resolverAno(2025)).thenReturn(2025);
            when(despesaPorSubareaRepository.findByAnoAndCodFuncaoOrderByValorDesc(2025, 99)).thenReturn(List.of());

            // when + then
            assertThatThrownBy(() -> despesaPorSubareaService.buscarSubareas(99, 2025))
                    .isInstanceOf(RecursoNaoEncontradoException.class)
                    .hasMessage("Não há despesas da área 99 em 2025");
        }

        @Test
        @DisplayName("ano inexistente: repassa a exceção do AnoService e não consulta a view")
        void deveRepassarExcecaoDoAnoService() {
            // given
            when(anoService.resolverAno(1990))
                    .thenThrow(new RecursoNaoEncontradoException("Não há dados para o ano 1990"));

            // when + then
            assertThatThrownBy(() -> despesaPorSubareaService.buscarSubareas(10, 1990))
                    .isInstanceOf(RecursoNaoEncontradoException.class)
                    .hasMessage("Não há dados para o ano 1990");
            verify(despesaPorSubareaRepository, never()).findByAnoAndCodFuncaoOrderByValorDesc(anyInt(), anyInt());
        }
    }
}
