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

import br.conde.transparente.dto.ResumoResponse;
import br.conde.transparente.exception.RecursoNaoEncontradoException;
import br.conde.transparente.fixture.ResumoAnualFixture;
import br.conde.transparente.model.ResumoAnualEntity;
import br.conde.transparente.repository.ResumoAnualRepository;

@ExtendWith(MockitoExtension.class)
class ResumoAnualServiceTest {

    @Mock
    private ResumoAnualRepository resumoAnualRepository;

    @Mock
    private AnoService anoService;

    @InjectMocks
    private ResumoAnualService resumoAnualService;

    @Nested
    @DisplayName("buscarResumoAnual(ano)")
    class BuscarResumoAnual {

        @Test
        @DisplayName("com ano existente: devolve o resumo daquele ano")
        void deveDevolverResumoQuandoAnoExiste() {
            // given
            ResumoAnualEntity resumo2025 = ResumoAnualFixture.umResumoDoAno(2025);
            when(anoService.resolverAno(2025)).thenReturn(2025);
            when(resumoAnualRepository.findById(2025)).thenReturn(Optional.of(resumo2025));

            // when
            ResumoResponse resultado = resumoAnualService.buscarResumoAnual(2025);

            // then
            assertThat(resultado.ano()).isEqualTo(2025);
        }

        @Test
        @DisplayName("conversão: copia todos os campos da entidade para o DTO")
        void deveConverterEntidadeEmResumoResponse() {
            // given
            when(anoService.resolverAno(2025)).thenReturn(2025);
            when(resumoAnualRepository.findById(2025)).thenReturn(Optional.of(ResumoAnualFixture.umResumoDoAno(2025)));

            // when
            ResumoResponse resultado = resumoAnualService.buscarResumoAnual(2025);

            // then
            assertThat(resultado).isEqualTo(ResumoAnualFixture.umResumoResponseDoAno(2025));
        }

        @Test
        @DisplayName("sem ano: busca o resumo do ano que o AnoService escolheu")
        void deveUsarOAnoResolvidoQuandoAnoNaoInformado() {
            // given
            when(anoService.resolverAno(null)).thenReturn(2026);
            when(resumoAnualRepository.findById(2026))
                    .thenReturn(Optional.of(ResumoAnualFixture.umResumoDoAno(2026)));

            // when
            ResumoResponse resultado = resumoAnualService.buscarResumoAnual(null);

            // then
            assertThat(resultado.ano()).isEqualTo(2026);
            verify(resumoAnualRepository).findById(2026);
        }

        @Test
        @DisplayName("ano inexistente: repassa a exceção do AnoService e não consulta o banco")
        void deveRepassarExcecaoDoAnoService() {
            // given
            when(anoService.resolverAno(1990))
                    .thenThrow(new RecursoNaoEncontradoException("Não há dados para o ano 1990"));

            // when + then
            assertThatThrownBy(() -> resumoAnualService.buscarResumoAnual(1990))
                    .isInstanceOf(RecursoNaoEncontradoException.class)
                    .hasMessage("Não há dados para o ano 1990");
            verify(resumoAnualRepository, never()).findById(anyInt());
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
