package br.conde.transparente.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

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
import br.conde.transparente.repository.ResumoAnualRepository;

@ExtendWith(MockitoExtension.class)
class AnoServiceTest {

    @Mock
    private ResumoAnualRepository resumoAnualRepository;

    @InjectMocks
    private AnoService anoService;

    @Nested
    @DisplayName("resolverAno(ano)")
    class ResolverAno {

        @Test
        @DisplayName("sem ano: devolve o ano mais recente do banco")
        void deveDevolverAnoMaisRecenteQuandoAnoNaoInformado() {
            // given
            when(resumoAnualRepository.findFirstByOrderByAnoDesc())
                    .thenReturn(Optional.of(ResumoAnualFixture.umResumoDoAno(2026)));

            // when
            Integer resultado = anoService.resolverAno(null);

            // then
            assertThat(resultado).isEqualTo(2026);
            verify(resumoAnualRepository, never()).existsById(anyInt());
        }

        @Test
        @DisplayName("sem ano e com banco vazio: lança RecursoNaoEncontradoException")
        void deveLancarExcecaoQuandoNaoHaNenhumDado() {
            // given
            when(resumoAnualRepository.findFirstByOrderByAnoDesc()).thenReturn(Optional.empty());

            // when + then
            assertThatThrownBy(() -> anoService.resolverAno(null))
                    .isInstanceOf(RecursoNaoEncontradoException.class)
                    .hasMessage("Não há dados disponíveis");
        }

        @Test
        @DisplayName("com ano existente: devolve o próprio ano")
        void deveDevolverOProprioAnoQuandoEleExiste() {
            // given
            when(resumoAnualRepository.existsById(2025)).thenReturn(true);

            // when
            Integer resultado = anoService.resolverAno(2025);

            // then
            assertThat(resultado).isEqualTo(2025);
            verify(resumoAnualRepository, never()).findFirstByOrderByAnoDesc();
        }

        @Test
        @DisplayName("com ano inexistente: lança RecursoNaoEncontradoException")
        void deveLancarExcecaoQuandoAnoNaoExiste() {
            // given
            when(resumoAnualRepository.existsById(1990)).thenReturn(false);

            // when + then
            assertThatThrownBy(() -> anoService.resolverAno(1990))
                    .isInstanceOf(RecursoNaoEncontradoException.class)
                    .hasMessage("Não há dados para o ano 1990");
        }
    }
}
