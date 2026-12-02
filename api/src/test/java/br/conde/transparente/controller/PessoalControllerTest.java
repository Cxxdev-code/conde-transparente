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

import br.conde.transparente.dto.PessoalResponse;
import br.conde.transparente.exception.RecursoNaoEncontradoException;
import br.conde.transparente.service.PessoalService;

/**
 * Teste da CAMADA WEB do PessoalController. A resposta é uma LISTA (JSON começa com "[").
 */
@WebMvcTest(PessoalController.class)
class PessoalControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private PessoalService pessoalService;

    private PessoalResponse umQuadrimestre(Integer ano, Integer q, String percentual, String situacao) {
        return new PessoalResponse(ano, q, new BigDecimal("128442727.85"), new BigDecimal("70799867.87"),
                new BigDecimal(percentual), new BigDecimal("48.60"), new BigDecimal("51.30"),
                new BigDecimal("54.00"), situacao);
    }

    @Nested
    @DisplayName("GET /api/pessoal")
    class GetPessoal {

        @Test
        @DisplayName("sem ano: 200 com a série inteira")
        void deveRetornar200ComSerie() throws Exception {
            // given
            when(pessoalService.buscarPessoal(null)).thenReturn(List.of(
                    umQuadrimestre(2023, 1, "59.40", "Acima do limite máximo"),
                    umQuadrimestre(2025, 3, "55.12", "Acima do limite máximo")));

            // when + then: "$[0]" = primeiro item da lista
            mockMvc.perform(get("/api/pessoal"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$", hasSize(2)))
                    .andExpect(jsonPath("$[0].ano").value(2023))
                    .andExpect(jsonPath("$[0].quadrimestre").value(1))
                    .andExpect(jsonPath("$[0].percentual").value(59.40))
                    .andExpect(jsonPath("$[0].limiteMaximo").value(54.00))
                    .andExpect(jsonPath("$[0].situacao").value("Acima do limite máximo"))
                    // O id da view não vai para o JSON.
                    .andExpect(jsonPath("$[0].id").doesNotExist());
            verify(pessoalService).buscarPessoal(null);
        }

        @Test
        @DisplayName("com ano: repassa o ano para o service")
        void deveRepassarOAno() throws Exception {
            // given
            when(pessoalService.buscarPessoal(2025)).thenReturn(List.of(
                    umQuadrimestre(2025, 1, "49.30", "Acima do limite de alerta")));

            // when + then
            mockMvc.perform(get("/api/pessoal").param("ano", "2025"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$", hasSize(1)));
            verify(pessoalService).buscarPessoal(2025);
        }

        @Test
        @DisplayName("ano sem dados: 404 no formato padrão")
        void deveRetornar404() throws Exception {
            // given
            when(pessoalService.buscarPessoal(1990))
                    .thenThrow(new RecursoNaoEncontradoException("Não há dados para o ano 1990"));

            // when + then
            mockMvc.perform(get("/api/pessoal").param("ano", "1990"))
                    .andExpect(status().isNotFound())
                    .andExpect(jsonPath("$.caminho").value("/api/pessoal"));
        }

        @Test
        @DisplayName("ano não numérico: 400")
        void deveRetornar400() throws Exception {
            mockMvc.perform(get("/api/pessoal").param("ano", "abc"))
                    .andExpect(status().isBadRequest());
        }
    }
}
