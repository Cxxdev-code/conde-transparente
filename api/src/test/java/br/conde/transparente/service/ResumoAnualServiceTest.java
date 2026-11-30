package br.conde.transparente.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import br.conde.transparente.exception.RecursoNaoEncontradoException;
import br.conde.transparente.fixture.ResumoAnualFixture;
import br.conde.transparente.model.ResumoAnualEntity;
import br.conde.transparente.repository.ResumoAnualRepository;

/**
 * Teste de UNIDADE do ResumoAnualService.
 *
 * - Não sobe o Spring e não usa banco: roda em milissegundos.
 * - O repository é um "mock" (dublê): nós decidimos o que ele responde.
 * - Assim testamos só a regra do service, isolada do resto.
 *
 * Estrutura de cada teste (padrão Given / When / Then, ou Arrange / Act / Assert):
 *   given -> prepara o cenário (o que o mock vai responder)
 *   when  -> chama o método que está sendo testado
 *   then  -> confere o resultado e as interações
 */
@ExtendWith(MockitoExtension.class) // Liga o Mockito no JUnit 5: ele cria os @Mock e o @InjectMocks.
class ResumoAnualServiceTest {

    // Dublê do repository. Sem configuração, ele devolve "vazio" (null, Optional.empty, lista vazia).
    @Mock
    private ResumoAnualRepository resumoAnualRepository;

    // Objeto REAL do service, com o mock acima injetado pelo construtor.
    @InjectMocks
    private ResumoAnualService resumoAnualService;

    // @Nested agrupa os testes por método: o relatório fica organizado como uma árvore.
    @Nested
    @DisplayName("buscarResumoAnual(ano)")
    class BuscarResumoAnual {

        @Test
        @DisplayName("com ano existente: devolve o resumo daquele ano")
        void deveDevolverResumoQuandoAnoExiste() {
            // given
            ResumoAnualEntity resumo2025 = ResumoAnualFixture.umResumoDoAno(2025);
            when(resumoAnualRepository.findById(2025)).thenReturn(Optional.of(resumo2025));

            // when
            ResumoAnualEntity resultado = resumoAnualService.buscarResumoAnual(2025);

            // then
            assertThat(resultado).isSameAs(resumo2025);
            assertThat(resultado.getAno()).isEqualTo(2025);
            verify(resumoAnualRepository).findById(2025);
            // Com ano informado, o service NÃO deve procurar o mais recente.
            verify(resumoAnualRepository, never()).findFirstByOrderByAnoDesc();
        }

        @Test
        @DisplayName("com ano inexistente: lança RecursoNaoEncontradoException")
        void deveLancarExcecaoQuandoAnoNaoExiste() {
            // given
            when(resumoAnualRepository.findById(1990)).thenReturn(Optional.empty());

            // when + then (a exceção acontece durante a chamada, então os dois andam juntos)
            assertThatThrownBy(() -> resumoAnualService.buscarResumoAnual(1990))
                    .isInstanceOf(RecursoNaoEncontradoException.class)
                    .hasMessage("Não há dados para o ano 1990");
        }

        @Test
        @DisplayName("sem ano: devolve o resumo do ano mais recente")
        void deveDevolverAnoMaisRecenteQuandoAnoNaoInformado() {
            // given
            ResumoAnualEntity resumo2026 = ResumoAnualFixture.umResumoDoAno(2026);
            when(resumoAnualRepository.findFirstByOrderByAnoDesc()).thenReturn(Optional.of(resumo2026));

            // when
            ResumoAnualEntity resultado = resumoAnualService.buscarResumoAnual(null);

            // then
            assertThat(resultado.getAno()).isEqualTo(2026);
            verify(resumoAnualRepository).findFirstByOrderByAnoDesc();
            // Sem ano, o service NÃO deve buscar por id. anyInt() = "com qualquer número".
            verify(resumoAnualRepository, never()).findById(anyInt());
        }

        @Test
        @DisplayName("sem ano e com banco vazio: lança RecursoNaoEncontradoException")
        void deveLancarExcecaoQuandoNaoHaNenhumDado() {
            // given
            when(resumoAnualRepository.findFirstByOrderByAnoDesc()).thenReturn(Optional.empty());

            // when + then
            assertThatThrownBy(() -> resumoAnualService.buscarResumoAnual(null))
                    .isInstanceOf(RecursoNaoEncontradoException.class)
                    .hasMessage("Não há dados de resumo anual disponíveis");
        }
    }

    @Nested
    @DisplayName("buscarAnosDisponiveis()")
    class BuscarAnosDisponiveis {

        @Test
        @DisplayName("devolve os anos na ordem que o repository entregou")
        void deveDevolverListaDeAnos() {
            // given
            when(resumoAnualRepository.findAllAnos()).thenReturn(List.of(2023, 2024, 2025, 2026));

            // when
            List<Integer> anos = resumoAnualService.buscarAnosDisponiveis();

            // then
            assertThat(anos).containsExactly(2023, 2024, 2025, 2026);
        }

        @Test
        @DisplayName("sem dados: devolve lista vazia (não é erro)")
        void deveDevolverListaVaziaQuandoNaoHaDados() {
            // given
            when(resumoAnualRepository.findAllAnos()).thenReturn(List.of());

            // when
            List<Integer> anos = resumoAnualService.buscarAnosDisponiveis();

            // then
            assertThat(anos).isEmpty();
        }
    }
}
