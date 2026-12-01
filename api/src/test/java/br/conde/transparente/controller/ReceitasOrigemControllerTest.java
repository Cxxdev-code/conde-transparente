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

import br.conde.transparente.dto.OrigemReceitaResponse;
import br.conde.transparente.dto.ReceitasResponse;
import br.conde.transparente.exception.RecursoNaoEncontradoException;
import br.conde.transparente.service.ReceitasOrigemService;

/**
 * Teste da CAMADA WEB do ReceitasOrigemController.
 *
 * - @WebMvcTest sobe um Spring "fatiado": só controllers, @RestControllerAdvice
 *   e conversão JSON. Sem banco, sem JPA, sem Flyway.
 * - MockMvc simula requisições HTTP sem abrir uma porta de verdade.
 * - O service é um @MockitoBean: devolve um DTO pronto, montado no próprio teste.
 *
 * O que este teste garante: URL certa, parâmetro, status HTTP, formato do JSON
 * e que o TratamentoGlobalDeErros transforma exceções no formato padrão de erro.
 */
@WebMvcTest(ReceitasOrigemController.class) // Carrega só este controller (e os advices).
class ReceitasOrigemControllerTest {

    // Cliente HTTP falso, configurado pelo próprio @WebMvcTest.
    @Autowired
    private MockMvc mockMvc;

    // Substitui o service real no contexto do Spring.
    @MockitoBean
    private ReceitasOrigemService receitasOrigemService;

    // Resposta de exemplo: o controller não calcula nada, só repassa o que o service devolve.
    private ReceitasResponse umaResposta(Integer ano) {
        return new ReceitasResponse(ano, new BigDecimal("95840386.47"), List.of(
                new OrigemReceitaResponse("Transferências da União",
                        new BigDecimal("83605601.13"), new BigDecimal("87.23")),
                new OrigemReceitaResponse("Transferências do Estado",
                        new BigDecimal("12234785.34"), new BigDecimal("12.77"))));
    }

    @Nested
    @DisplayName("GET /api/receitas")
    class GetReceitas {

        @Test
        @DisplayName("com ano: 200 com ano, total e a lista de origens")
        void deveRetornar200ComReceitasDoAno() throws Exception {
            // given
            when(receitasOrigemService.buscarReceitasPorOrigem(2025)).thenReturn(umaResposta(2025));

            // when + then
            mockMvc.perform(get("/api/receitas").param("ano", "2025"))
                    .andExpect(status().isOk())
                    .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                    // "$.origens[0].origem" = campo origem do primeiro item da lista origens
                    .andExpect(jsonPath("$.ano").value(2025))
                    .andExpect(jsonPath("$.total").value(95840386.47))
                    .andExpect(jsonPath("$.origens", hasSize(2)))
                    .andExpect(jsonPath("$.origens[0].origem").value("Transferências da União"))
                    .andExpect(jsonPath("$.origens[0].valor").value(83605601.13))
                    .andExpect(jsonPath("$.origens[0].percentual").value(87.23));

            // Confere que o "2025" da URL chegou como Integer no service.
            verify(receitasOrigemService).buscarReceitasPorOrigem(2025);
        }

        @Test
        @DisplayName("sem ano: 200 e repassa null para o service decidir o mais recente")
        void deveRetornar200ERepassarAnoNuloQuandoNaoInformado() throws Exception {
            // given
            when(receitasOrigemService.buscarReceitasPorOrigem(null)).thenReturn(umaResposta(2026));

            // when + then
            mockMvc.perform(get("/api/receitas"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.ano").value(2026));

            // A regra "qual é o ano mais recente" é do service (R1.3), não do controller.
            verify(receitasOrigemService).buscarReceitasPorOrigem(null);
        }

        @Test
        @DisplayName("ano sem dados: 404 no formato padrão de erro")
        void deveRetornar404QuandoAnoNaoTemDados() throws Exception {
            // given: o service lança a exceção, como faria com o banco de verdade
            when(receitasOrigemService.buscarReceitasPorOrigem(1990))
                    .thenThrow(new RecursoNaoEncontradoException(
                            "Não há dados de receitas por origem para o ano 1990"));

            // when + then: o TratamentoGlobalDeErros monta o ErroResposta
            mockMvc.perform(get("/api/receitas").param("ano", "1990"))
                    .andExpect(status().isNotFound())
                    .andExpect(jsonPath("$.status").value(404))
                    .andExpect(jsonPath("$.erro").value("Não encontrado"))
                    .andExpect(jsonPath("$.mensagem").value("Não há dados de receitas por origem para o ano 1990"))
                    .andExpect(jsonPath("$.caminho").value("/api/receitas"));
        }

        @Test
        @DisplayName("ano não numérico: 400 no formato padrão de erro")
        void deveRetornar400QuandoAnoNaoEhNumero() throws Exception {
            // Não precisa configurar o mock: o Spring falha ao converter "abc"
            // para Integer ANTES de chamar o controller.
            mockMvc.perform(get("/api/receitas").param("ano", "abc"))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.status").value(400))
                    .andExpect(jsonPath("$.erro").value("Requisição inválida"))
                    .andExpect(jsonPath("$.mensagem").value("Parâmetro inválido: ano"))
                    .andExpect(jsonPath("$.caminho").value("/api/receitas"));
        }

        @Test
        @DisplayName("erro inesperado no service: 500 sem expor detalhes internos")
        void deveRetornar500QuandoOcorreErroInesperado() throws Exception {
            // given: simula uma falha qualquer (ex.: banco fora do ar)
            when(receitasOrigemService.buscarReceitasPorOrigem(null))
                    .thenThrow(new RuntimeException("conexão recusada"));

            // when + then: a mensagem interna NÃO pode vazar para quem chamou
            mockMvc.perform(get("/api/receitas"))
                    .andExpect(status().isInternalServerError())
                    .andExpect(jsonPath("$.status").value(500))
                    .andExpect(jsonPath("$.mensagem").value("Ocorreu um erro inesperado"));
        }
    }
}
