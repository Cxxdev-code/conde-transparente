package br.conde.transparente.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import br.conde.transparente.dto.AreaDespesaResponse;
import br.conde.transparente.dto.DespesasPorAreaResponse;
import br.conde.transparente.exception.RecursoNaoEncontradoException;
import br.conde.transparente.service.DespesaPorAreaService;

/**
 * Teste da CAMADA WEB do DespesaPorAreaController (mesmo padrão do ReceitasOrigemControllerTest).
 * O service é um @MockitoBean: devolve um DTO pronto, montado no próprio teste.
 */
@WebMvcTest(DespesaPorAreaController.class)
class DespesaPorAreaControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private DespesaPorAreaService despesaPorAreaService;

    // Resposta de exemplo: o controller não calcula nada, só repassa o que o service devolve.
    private DespesasPorAreaResponse umaResposta(Integer ano) {
        return new DespesasPorAreaResponse(ano, new BigDecimal("86231698.70"), List.of(
                new AreaDespesaResponse(12, "Educação", new BigDecimal("62063803.92"), new BigDecimal("71.97")),
                new AreaDespesaResponse(10, "Saúde", new BigDecimal("24167894.78"), new BigDecimal("28.03"))));
    }

    @Nested
    @DisplayName("GET /api/despesas-por-area")
    class GetDespesasPorArea {

        @Test
        @DisplayName("com ano: 200 com ano, total e a lista de áreas")
        void deveRetornar200ComDespesasDoAno() throws Exception {
            // given
            when(despesaPorAreaService.buscarDespesasPorArea(2025)).thenReturn(umaResposta(2025));

            // when + then
            mockMvc.perform(get("/api/despesas-por-area").param("ano", "2025"))
                    .andExpect(status().isOk())
                    .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                    .andExpect(jsonPath("$.ano").value(2025))
                    .andExpect(jsonPath("$.total").value(86231698.70))
                    .andExpect(jsonPath("$.areas", hasSize(2)))
                    .andExpect(jsonPath("$.areas[0].codFuncao").value(12))
                    .andExpect(jsonPath("$.areas[0].area").value("Educação"))
                    .andExpect(jsonPath("$.areas[0].valor").value(62063803.92))
                    .andExpect(jsonPath("$.areas[0].percentual").value(71.97));

            verify(despesaPorAreaService).buscarDespesasPorArea(2025);
        }

        @Test
        @DisplayName("sem ano: 200 e repassa null para o service decidir o mais recente")
        void deveRetornar200ERepassarAnoNuloQuandoNaoInformado() throws Exception {
            // given
            when(despesaPorAreaService.buscarDespesasPorArea(null)).thenReturn(umaResposta(2026));

            // when + then
            mockMvc.perform(get("/api/despesas-por-area"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.ano").value(2026));

            verify(despesaPorAreaService).buscarDespesasPorArea(null);
        }

        @Test
        @DisplayName("ano sem dados: 404 no formato padrão de erro")
        void deveRetornar404QuandoAnoNaoTemDados() throws Exception {
            // given
            when(despesaPorAreaService.buscarDespesasPorArea(1990))
                    .thenThrow(new RecursoNaoEncontradoException("Não há dados para o ano 1990"));

            // when + then
            mockMvc.perform(get("/api/despesas-por-area").param("ano", "1990"))
                    .andExpect(status().isNotFound())
                    .andExpect(jsonPath("$.status").value(404))
                    .andExpect(jsonPath("$.mensagem").value("Não há dados para o ano 1990"))
                    .andExpect(jsonPath("$.caminho").value("/api/despesas-por-area"));
        }

        @Test
        @DisplayName("ano não numérico: 400 no formato padrão de erro")
        void deveRetornar400QuandoAnoNaoEhNumero() throws Exception {
            mockMvc.perform(get("/api/despesas-por-area").param("ano", "abc"))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.status").value(400))
                    .andExpect(jsonPath("$.mensagem").value("Parâmetro inválido: ano"));
        }
    }
}
