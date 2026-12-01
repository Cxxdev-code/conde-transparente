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
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import br.conde.transparente.dto.OrigemReceitaResponse;
import br.conde.transparente.dto.ReceitasResponse;
import br.conde.transparente.exception.RecursoNaoEncontradoException;
import br.conde.transparente.service.ReceitasOrigemService;

/**
 * Teste da camada web da rota GET /api/receitas.
 * O service é mockado: aqui só importa URL, parâmetro, status e formato do JSON.
 */
@WebMvcTest(ReceitasOrigemController.class)
class ReceitasOrigemControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ReceitasOrigemService receitasOrigemService;

    @Test
    @DisplayName("com ano: 200 com ano, total e a lista de origens")
    void deveRetornar200ComReceitasDoAno() throws Exception {
        // given: uma resposta pronta (o service é mockado, então montamos o DTO direto)
        ReceitasResponse resposta = new ReceitasResponse(2025, new BigDecimal("95840386.47"), List.of(
                new OrigemReceitaResponse("Transferências da União", new BigDecimal("83605601.13"), new BigDecimal("87.23")),
                new OrigemReceitaResponse("Transferências do Estado", new BigDecimal("12234785.34"), new BigDecimal("12.77"))));
        when(receitasOrigemService.buscarReceitasPorOrigem(2025)).thenReturn(resposta);

        // when + then
        mockMvc.perform(get("/api/receitas").param("ano", "2025"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ano").value(2025))
                .andExpect(jsonPath("$.total").value(95840386.47))
                .andExpect(jsonPath("$.origens", hasSize(2)))
                .andExpect(jsonPath("$.origens[0].origem").value("Transferências da União"))
                .andExpect(jsonPath("$.origens[0].valor").value(83605601.13))
                .andExpect(jsonPath("$.origens[0].percentual").value(87.23));
    }

    @Test
    @DisplayName("sem ano: repassa null para o service decidir o mais recente")
    void deveRepassarAnoNuloQuandoNaoInformado() throws Exception {
        when(receitasOrigemService.buscarReceitasPorOrigem(null))
                .thenReturn(new ReceitasResponse(2026, BigDecimal.ZERO, List.of()));

        mockMvc.perform(get("/api/receitas"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ano").value(2026));

        // A regra "qual é o ano mais recente" é do service (R1.3), não do controller.
        verify(receitasOrigemService).buscarReceitasPorOrigem(null);
    }

    @Test
    @DisplayName("ano sem dados: 404 no formato padrão de erro")
    void deveRetornar404QuandoAnoNaoTemDados() throws Exception {
        when(receitasOrigemService.buscarReceitasPorOrigem(1990))
                .thenThrow(new RecursoNaoEncontradoException("Não há dados de receitas por origem para o ano 1990"));

        mockMvc.perform(get("/api/receitas").param("ano", "1990"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.mensagem").value("Não há dados de receitas por origem para o ano 1990"))
                .andExpect(jsonPath("$.caminho").value("/api/receitas"));
    }

    @Test
    @DisplayName("ano não numérico: 400 no formato padrão de erro")
    void deveRetornar400QuandoAnoNaoEhNumero() throws Exception {
        mockMvc.perform(get("/api/receitas").param("ano", "abc"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.mensagem").value("Parâmetro inválido: ano"));
    }
}
