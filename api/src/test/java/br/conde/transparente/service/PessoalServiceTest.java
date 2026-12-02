package br.conde.transparente.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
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

import br.conde.transparente.dto.PessoalResponse;
import br.conde.transparente.exception.RecursoNaoEncontradoException;
import br.conde.transparente.fixture.PessoalLrfFixture;
import br.conde.transparente.model.PessoalLrfEntity;
import br.conde.transparente.repository.PessoalLrfRepository;

/**
 * Teste de UNIDADE do PessoalService.
 *
 * Atenção à RN14: sem ano, esta rota devolve a série INTEIRA (e não o ano mais recente).
 *
 * Estrutura de cada teste (padrão Given / When / Then):
 *   given -> prepara o cenário (o que os mocks vão responder)
 *   when  -> chama o método que está sendo testado
 *   then  -> confere o resultado e as interações
 */
@ExtendWith(MockitoExtension.class)
class PessoalServiceTest {

    @Mock
    private PessoalLrfRepository pessoalLrfRepository;

    @Mock
    private AnoService anoService;

    @InjectMocks
    private PessoalService pessoalService;

    @Nested
    @DisplayName("buscarPessoal(ano)")
    class BuscarPessoal {

        @Test
        @DisplayName("sem ano: devolve a série inteira e NÃO consulta o AnoService (RN14)")
        void deveDevolverSerieInteiraQuandoAnoNaoInformado() {
            // given
            List<PessoalLrfEntity> serie = List.of(
                    PessoalLrfFixture.umQuadrimestre(2023, 1, "59.40", "Acima do limite máximo"),
                    PessoalLrfFixture.umQuadrimestre(2024, 2, "46.75", "Dentro dos limites"));
            when(pessoalLrfRepository.findAllByOrderByAnoAscQuadrimestreAsc()).thenReturn(serie);

            // when
            List<PessoalResponse> resultado = pessoalService.buscarPessoal(null);

            // then
            assertThat(resultado).extracting(PessoalResponse::ano).containsExactly(2023, 2024);
            verify(anoService, never()).resolverAno(any());
            verify(pessoalLrfRepository, never()).findByAnoOrderByQuadrimestre(anyInt());
        }

        @Test
        @DisplayName("com ano: devolve só os quadrimestres daquele ano, na ordem")
        void deveDevolverQuadrimestresDoAno() {
            // given
            when(anoService.resolverAno(2025)).thenReturn(2025);
            when(pessoalLrfRepository.findByAnoOrderByQuadrimestre(2025))
                    .thenReturn(PessoalLrfFixture.quadrimestresDe2025());

            // when
            List<PessoalResponse> resultado = pessoalService.buscarPessoal(2025);

            // then
            assertThat(resultado).hasSize(3);
            assertThat(resultado).extracting(PessoalResponse::quadrimestre).containsExactly(1, 2, 3);
            verify(pessoalLrfRepository, never()).findAllByOrderByAnoAscQuadrimestreAsc();
        }

        @Test
        @DisplayName("conversão: copia todos os campos, menos o id")
        void deveConverterTodosOsCampos() {
            // given
            when(anoService.resolverAno(2025)).thenReturn(2025);
            when(pessoalLrfRepository.findByAnoOrderByQuadrimestre(2025)).thenReturn(List.of(
                    PessoalLrfFixture.umQuadrimestre(2025, 3, "55.12", "Acima do limite máximo")));

            // when
            PessoalResponse item = pessoalService.buscarPessoal(2025).get(0);

            // then
            assertThat(item.ano()).isEqualTo(2025);
            assertThat(item.quadrimestre()).isEqualTo(3);
            assertThat(item.rclAjustada()).isEqualByComparingTo("128442727.85");
            assertThat(item.despesaPessoal()).isEqualByComparingTo("70799867.87");
            assertThat(item.percentual()).isEqualByComparingTo("55.12");
            assertThat(item.limiteAlerta()).isEqualByComparingTo("48.60");
            assertThat(item.limitePrudencial()).isEqualByComparingTo("51.30");
            assertThat(item.limiteMaximo()).isEqualByComparingTo("54.00");
            assertThat(item.situacao()).isEqualTo("Acima do limite máximo");
        }

        @Test
        @DisplayName("ano inexistente: repassa a exceção do AnoService")
        void deveRepassarExcecaoDoAnoService() {
            // given
            when(anoService.resolverAno(1990))
                    .thenThrow(new RecursoNaoEncontradoException("Não há dados para o ano 1990"));

            // when + then
            assertThatThrownBy(() -> pessoalService.buscarPessoal(1990))
                    .isInstanceOf(RecursoNaoEncontradoException.class)
                    .hasMessage("Não há dados para o ano 1990");
        }

        @Test
        @DisplayName("ano existe, mas sem quadrimestre publicado: lança RecursoNaoEncontradoException")
        void deveLancarExcecaoQuandoAnoSemQuadrimestres() {
            // given
            when(anoService.resolverAno(2026)).thenReturn(2026);
            when(pessoalLrfRepository.findByAnoOrderByQuadrimestre(2026)).thenReturn(List.of());

            // when + then
            assertThatThrownBy(() -> pessoalService.buscarPessoal(2026))
                    .isInstanceOf(RecursoNaoEncontradoException.class)
                    .hasMessage("Não há dados de gasto com pessoal para o ano 2026");
        }
    }
}
