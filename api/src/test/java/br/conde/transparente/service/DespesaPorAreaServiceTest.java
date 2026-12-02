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

import br.conde.transparente.dto.AreaDespesaResponse;
import br.conde.transparente.dto.DespesasPorAreaResponse;
import br.conde.transparente.exception.RecursoNaoEncontradoException;
import br.conde.transparente.fixture.DespesaPorAreaFixture;
import br.conde.transparente.model.DespesaPorAreaEntity;
import br.conde.transparente.repository.DespesaPorAreaRepository;

/**
 * Teste de UNIDADE do DespesaPorAreaService.
 *
 * - O repository e o AnoService são mocks; as entidades são reais (fixture).
 * - A regra do ano é testada no AnoServiceTest: aqui só conferimos que ela é usada.
 *
 * Estrutura de cada teste (padrão Given / When / Then):
 *   given -> prepara o cenário (o que os mocks vão responder)
 *   when  -> chama o método que está sendo testado
 *   then  -> confere o resultado e as interações
 */
@ExtendWith(MockitoExtension.class)
class DespesaPorAreaServiceTest {

    // Dublê do repository da view despesa_por_area.
    @Mock
    private DespesaPorAreaRepository despesaPorAreaRepository;

    // Dublê do service que decide o ano.
    @Mock
    private AnoService anoService;

    // Objeto REAL do service, com os mocks acima injetados pelo construtor.
    @InjectMocks
    private DespesaPorAreaService despesaPorAreaService;

    @Nested
    @DisplayName("buscarDespesasPorArea(ano)")
    class BuscarDespesasPorArea {

        @Test
        @DisplayName("com ano existente: devolve ano e as áreas na ordem do repository")
        void deveMontarRespostaQuandoAnoExiste() {
            // given
            when(anoService.resolverAno(2025)).thenReturn(2025);
            when(despesaPorAreaRepository.findByAnoOrderByValorDesc(2025))
                    .thenReturn(DespesaPorAreaFixture.areasDoAno(2025));

            // when
            DespesasPorAreaResponse resultado = despesaPorAreaService.buscarDespesasPorArea(2025);

            // then
            assertThat(resultado.ano()).isEqualTo(2025);
            assertThat(resultado.areas())
                    .extracting(AreaDespesaResponse::area)
                    .containsExactly("Educação", "Saúde", "Administração");
        }

        @Test
        @DisplayName("total: é a soma dos valores das áreas (RN7)")
        void deveSomarOsValoresDasAreasNoTotal() {
            // given
            when(anoService.resolverAno(2025)).thenReturn(2025);
            when(despesaPorAreaRepository.findByAnoOrderByValorDesc(2025))
                    .thenReturn(DespesaPorAreaFixture.areasDoAno(2025));

            // when
            DespesasPorAreaResponse resultado = despesaPorAreaService.buscarDespesasPorArea(2025);

            // then: isEqualByComparingTo ignora a escala do BigDecimal
            assertThat(resultado.total()).isEqualByComparingTo("107948765.98");
        }

        @Test
        @DisplayName("conversão: cada entidade vira um item com codFuncao, área, valor e percentual")
        void deveConverterEntidadeEmAreaDespesaResponse() {
            // given
            DespesaPorAreaEntity saude = DespesaPorAreaFixture.umaArea(2025, 10, "Saúde", "24167894.78", "16.94");
            when(anoService.resolverAno(2025)).thenReturn(2025);
            when(despesaPorAreaRepository.findByAnoOrderByValorDesc(2025)).thenReturn(List.of(saude));

            // when
            AreaDespesaResponse item = despesaPorAreaService.buscarDespesasPorArea(2025).areas().get(0);

            // then
            assertThat(item.codFuncao()).isEqualTo(10);
            assertThat(item.area()).isEqualTo("Saúde");
            assertThat(item.valor()).isEqualByComparingTo("24167894.78");
            assertThat(item.percentual()).isEqualByComparingTo("16.94");
        }

        @Test
        @DisplayName("sem ano: usa o ano que o AnoService escolheu")
        void deveUsarAnoResolvidoQuandoAnoNaoInformado() {
            // given
            when(anoService.resolverAno(null)).thenReturn(2026);
            when(despesaPorAreaRepository.findByAnoOrderByValorDesc(2026))
                    .thenReturn(DespesaPorAreaFixture.areasDoAno(2026));

            // when
            DespesasPorAreaResponse resultado = despesaPorAreaService.buscarDespesasPorArea(null);

            // then
            assertThat(resultado.ano()).isEqualTo(2026);
        }

        @Test
        @DisplayName("ano inexistente: repassa a exceção do AnoService e não consulta a view")
        void deveRepassarExcecaoDoAnoService() {
            // given
            when(anoService.resolverAno(1990))
                    .thenThrow(new RecursoNaoEncontradoException("Não há dados para o ano 1990"));

            // when + then
            assertThatThrownBy(() -> despesaPorAreaService.buscarDespesasPorArea(1990))
                    .isInstanceOf(RecursoNaoEncontradoException.class)
                    .hasMessage("Não há dados para o ano 1990");
            verify(despesaPorAreaRepository, never()).findByAnoOrderByValorDesc(anyInt());
        }

        @Test
        @DisplayName("view vazia para o ano: lança RecursoNaoEncontradoException")
        void deveLancarExcecaoQuandoNaoHaDespesasParaOAno() {
            // given
            when(anoService.resolverAno(2025)).thenReturn(2025);
            when(despesaPorAreaRepository.findByAnoOrderByValorDesc(2025)).thenReturn(List.of());

            // when + then
            assertThatThrownBy(() -> despesaPorAreaService.buscarDespesasPorArea(2025))
                    .isInstanceOf(RecursoNaoEncontradoException.class)
                    .hasMessage("Não há dados de despesas por área para o ano 2025");
        }
    }
}
