package br.conde.transparente.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import br.conde.transparente.dto.FluxoResponse;
import br.conde.transparente.dto.LigacaoResponse;
import br.conde.transparente.dto.NoResponse;
import br.conde.transparente.exception.RecursoNaoEncontradoException;
import br.conde.transparente.service.FluxoService;

/**
 * Teste da CAMADA WEB do FluxoController.
 */
@WebMvcTest(FluxoController.class)
class FluxoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private FluxoService fluxoService;

    private FluxoResponse umaResposta(Integer ano) {
        return new FluxoResponse(ano, new BigDecimal("100"), new BigDecimal("130"), new BigDecimal("-30"),
                List.of(new NoResponse("origem-1", "Transferências da União"),
                        new NoResponse("deficit", "Gasto acima da receita"),
                        new NoResponse("prefeitura", "Prefeitura de Conde"),
                        new NoResponse("area-12", "Educação")),
                List.of(new LigacaoResponse("origem-1", "prefeitura", new BigDecimal("100")),
                        new LigacaoResponse("deficit", "prefeitura", new BigDecimal("30")),
                        new LigacaoResponse("prefeitura", "area-12", new BigDecimal("130"))));
    }

    @Nested
    @DisplayName("GET /api/fluxo")
    class GetFluxo {

        @Test
        @DisplayName("com ano: 200 com totais, nós e ligações")
        void deveRetornar200ComFluxo() throws Exception {
            // given
            when(fluxoService.montarFluxo(2025)).thenReturn(umaResposta(2025));

            // when + then
            mockMvc.perform(get("/api/fluxo").param("ano", "2025"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.ano").value(2025))
                    .andExpect(jsonPath("$.saldo").value(-30))
                    .andExpect(jsonPath("$.nos", hasSize(4)))
                    .andExpect(jsonPath("$.nos[1].id").value("deficit"))
                    .andExpect(jsonPath("$.ligacoes[1].origem").value("deficit"))
                    .andExpect(jsonPath("$.ligacoes[1].destino").value("prefeitura"))
                    .andExpect(jsonPath("$.ligacoes[1].valor").value(30));
        }

        @Test
        @DisplayName("sem ano: repassa null para o service")
        void deveRepassarAnoNulo() throws Exception {
            // given
            when(fluxoService.montarFluxo(null)).thenReturn(umaResposta(2026));

            // when + then
            mockMvc.perform(get("/api/fluxo"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.ano").value(2026));
            verify(fluxoService).montarFluxo(null);
        }

        @Test
        @DisplayName("ano sem dados: 404 no formato padrão")
        void deveRetornar404() throws Exception {
            // given
            when(fluxoService.montarFluxo(1990))
                    .thenThrow(new RecursoNaoEncontradoException("Não há dados para o ano 1990"));

            // when + then
            mockMvc.perform(get("/api/fluxo").param("ano", "1990"))
                    .andExpect(status().isNotFound())
                    .andExpect(jsonPath("$.caminho").value("/api/fluxo"));
        }

        @Test
        @DisplayName("ano não numérico: 400")
        void deveRetornar400() throws Exception {
            mockMvc.perform(get("/api/fluxo").param("ano", "abc"))
                    .andExpect(status().isBadRequest());
        }
    }
}
