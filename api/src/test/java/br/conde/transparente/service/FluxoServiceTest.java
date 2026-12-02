package br.conde.transparente.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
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
import br.conde.transparente.dto.FluxoResponse;
import br.conde.transparente.dto.LigacaoResponse;
import br.conde.transparente.dto.NoResponse;
import br.conde.transparente.dto.OrigemReceitaResponse;
import br.conde.transparente.dto.ReceitasResponse;
import br.conde.transparente.exception.RecursoNaoEncontradoException;

/**
 * Teste de UNIDADE do FluxoService.
 *
 * Aqui os mocks são os OUTROS SERVICES (CT-10 e CT-11), e eles devolvem DTOs prontos.
 * Por isso não precisa de fixture de entidade: os DTOs são criados com "new".
 *
 * Estrutura de cada teste (padrão Given / When / Then):
 *   given -> prepara o cenário (o que os mocks vão responder)
 *   when  -> chama o método que está sendo testado
 *   then  -> confere o resultado e as interações
 */
@ExtendWith(MockitoExtension.class)
class FluxoServiceTest {

    @Mock
    private ReceitasOrigemService receitasOrigemService;

    @Mock
    private DespesaPorAreaService despesaPorAreaService;

    @InjectMocks
    private FluxoService fluxoService;

    // Receita de 100: União 70 + Tributos 30.
    private ReceitasResponse receitasDe100(Integer ano) {
        return new ReceitasResponse(ano, new BigDecimal("100"), List.of(
                new OrigemReceitaResponse("Transferências da União", new BigDecimal("70"), new BigDecimal("70")),
                new OrigemReceitaResponse("Impostos, taxas e contribuições de melhoria",
                        new BigDecimal("30"), new BigDecimal("30"))));
    }

    // Despesa com Educação e Saúde, somando o total informado.
    private DespesasPorAreaResponse despesas(Integer ano, String educacao, String saude) {
        BigDecimal e = new BigDecimal(educacao);
        BigDecimal s = new BigDecimal(saude);
        return new DespesasPorAreaResponse(ano, e.add(s), List.of(
                new AreaDespesaResponse(12, "Educação", e, BigDecimal.ZERO),
                new AreaDespesaResponse(10, "Saúde", s, BigDecimal.ZERO)));
    }

    private BigDecimal somaQueEntraNaPrefeitura(FluxoResponse fluxo) {
        return fluxo.ligacoes().stream().filter(l -> l.destino().equals("prefeitura"))
                .map(LigacaoResponse::valor).reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private BigDecimal somaQueSaiDaPrefeitura(FluxoResponse fluxo) {
        return fluxo.ligacoes().stream().filter(l -> l.origem().equals("prefeitura"))
                .map(LigacaoResponse::valor).reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    @Nested
    @DisplayName("montarFluxo(ano)")
    class MontarFluxo {

        @Test
        @DisplayName("monta as 3 colunas: origens → prefeitura → áreas (RN11)")
        void deveMontarAsTresColunas() {
            // given: receita 100 e despesa 100 (empate)
            when(receitasOrigemService.buscarReceitasPorOrigem(2025)).thenReturn(receitasDe100(2025));
            when(despesaPorAreaService.buscarDespesasPorArea(2025)).thenReturn(despesas(2025, "60", "40"));

            // when
            FluxoResponse fluxo = fluxoService.montarFluxo(2025);

            // then
            assertThat(fluxo.ano()).isEqualTo(2025);
            assertThat(fluxo.nos()).extracting(NoResponse::id)
                    .containsExactly("origem-1", "origem-2", "prefeitura", "area-12", "area-10");
            assertThat(fluxo.ligacoes()).contains(
                    new LigacaoResponse("origem-1", "prefeitura", new BigDecimal("70")),
                    new LigacaoResponse("prefeitura", "area-12", new BigDecimal("60")));
        }

        @Test
        @DisplayName("déficit: cria a origem 'deficit' com a diferença (RN12)")
        void deveCriarDeficitQuandoDespesaMaiorQueReceita() {
            // given: receita 100, despesa 130 → déficit de 30
            when(receitasOrigemService.buscarReceitasPorOrigem(2025)).thenReturn(receitasDe100(2025));
            when(despesaPorAreaService.buscarDespesasPorArea(2025)).thenReturn(despesas(2025, "80", "50"));

            // when
            FluxoResponse fluxo = fluxoService.montarFluxo(2025);

            // then
            assertThat(fluxo.saldo()).isEqualByComparingTo("-30");
            assertThat(fluxo.nos()).extracting(NoResponse::id).contains("deficit").doesNotContain("superavit");
            assertThat(fluxo.ligacoes()).contains(new LigacaoResponse("deficit", "prefeitura", new BigDecimal("30")));
            assertThat(somaQueEntraNaPrefeitura(fluxo)).isEqualByComparingTo(somaQueSaiDaPrefeitura(fluxo));
        }

        @Test
        @DisplayName("superávit: cria o destino 'superavit' com a diferença (RN12)")
        void deveCriarSuperavitQuandoReceitaMaiorQueDespesa() {
            // given: receita 100, despesa 90 → sobra de 10
            when(receitasOrigemService.buscarReceitasPorOrigem(2025)).thenReturn(receitasDe100(2025));
            when(despesaPorAreaService.buscarDespesasPorArea(2025)).thenReturn(despesas(2025, "50", "40"));

            // when
            FluxoResponse fluxo = fluxoService.montarFluxo(2025);

            // then
            assertThat(fluxo.saldo()).isEqualByComparingTo("10");
            assertThat(fluxo.nos()).extracting(NoResponse::id).contains("superavit").doesNotContain("deficit");
            assertThat(fluxo.ligacoes()).contains(new LigacaoResponse("prefeitura", "superavit", new BigDecimal("10")));
            assertThat(somaQueEntraNaPrefeitura(fluxo)).isEqualByComparingTo(somaQueSaiDaPrefeitura(fluxo));
        }

        @Test
        @DisplayName("empate: não cria nem déficit nem superávit (RN12)")
        void naoDeveCriarBalancoQuandoEmpata() {
            // given
            when(receitasOrigemService.buscarReceitasPorOrigem(2025)).thenReturn(receitasDe100(2025));
            when(despesaPorAreaService.buscarDespesasPorArea(2025)).thenReturn(despesas(2025, "60", "40"));

            // when
            FluxoResponse fluxo = fluxoService.montarFluxo(2025);

            // then
            assertThat(fluxo.saldo()).isEqualByComparingTo("0");
            assertThat(fluxo.nos()).extracting(NoResponse::id).doesNotContain("deficit", "superavit");
            assertThat(somaQueEntraNaPrefeitura(fluxo)).isEqualByComparingTo(somaQueSaiDaPrefeitura(fluxo));
        }

        @Test
        @DisplayName("valor zero: a área não vira nó nem ligação (RN13)")
        void deveIgnorarAreaComValorZero() {
            // given: Saúde com 0
            when(receitasOrigemService.buscarReceitasPorOrigem(2025)).thenReturn(receitasDe100(2025));
            when(despesaPorAreaService.buscarDespesasPorArea(2025)).thenReturn(despesas(2025, "100", "0"));

            // when
            FluxoResponse fluxo = fluxoService.montarFluxo(2025);

            // then
            assertThat(fluxo.nos()).extracting(NoResponse::id).doesNotContain("area-10");
            assertThat(fluxo.ligacoes()).noneMatch(l -> l.destino().equals("area-10"));
        }

        @Test
        @DisplayName("sem ano: as despesas usam o ano que veio das receitas")
        void deveUsarOMesmoAnoNasDuasPontas() {
            // given: o service de receitas resolve null para 2026
            when(receitasOrigemService.buscarReceitasPorOrigem(null)).thenReturn(receitasDe100(2026));
            when(despesaPorAreaService.buscarDespesasPorArea(2026)).thenReturn(despesas(2026, "60", "40"));

            // when
            FluxoResponse fluxo = fluxoService.montarFluxo(null);

            // then
            assertThat(fluxo.ano()).isEqualTo(2026);
            verify(despesaPorAreaService).buscarDespesasPorArea(2026);
        }

        @Test
        @DisplayName("ano inexistente: repassa a exceção e nem busca as despesas")
        void deveRepassarExcecao() {
            // given
            when(receitasOrigemService.buscarReceitasPorOrigem(1990))
                    .thenThrow(new RecursoNaoEncontradoException("Não há dados para o ano 1990"));

            // when + then
            assertThatThrownBy(() -> fluxoService.montarFluxo(1990))
                    .isInstanceOf(RecursoNaoEncontradoException.class);
            verify(despesaPorAreaService, never()).buscarDespesasPorArea(any());
        }
    }
}
