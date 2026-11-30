package br.conde.transparente.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import br.conde.transparente.exception.RecursoNaoEncontradoException;
import br.conde.transparente.fixture.ResumoAnualFixture;
import br.conde.transparente.service.ResumoAnualService;

/**
 * Teste da CAMADA WEB do ResumoAnualController.
 *
 * - @WebMvcTest sobe um Spring "fatiado": só controllers, @RestControllerAdvice,
 *   conversão JSON e validação. Sem banco, sem JPA, sem Flyway.
 * - MockMvc simula requisições HTTP sem abrir uma porta de verdade.
 * - O service é um @MockitoBean: um mock do Mockito registrado no contexto do Spring.
 *
 * O que este teste garante: URL certa, parâmetros, status HTTP, formato do JSON
 * e que o TratamentoGlobalDeErros transforma exceções no formato padrão de erro.
 */
@WebMvcTest(ResumoAnualController.class) // Carrega só este controller (e os advices).
class ResumoAnualControllerTest {

    // Cliente HTTP falso, configurado pelo próprio @WebMvcTest.
    @Autowired
    private MockMvc mockMvc;

    // Substitui o service real no contexto do Spring. (Antigo @MockBean, removido no Boot 4.)
    @MockitoBean
    private ResumoAnualService resumoAnualService;

    @Nested
    @DisplayName("GET /api/resumo")
    class GetResumo {

        @Test
        @DisplayName("sem ano: 200 com o resumo mais recente")
        void deveRetornar200ComResumoMaisRecente() throws Exception {
            // given
            when(resumoAnualService.buscarResumoAnual(null))
                    .thenReturn(ResumoAnualFixture.umResumoDoAno(2026));

            // when + then
            mockMvc.perform(get("/api/resumo"))
                    .andExpect(status().isOk())
                    .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                    // jsonPath lê o JSON da resposta: "$" é a raiz, "$.ano" é o campo ano.
                    .andExpect(jsonPath("$.ano").value(2026))
                    .andExpect(jsonPath("$.anoCompleto").value(true))
                    .andExpect(jsonPath("$.receita").value(1000000.00))
                    .andExpect(jsonPath("$.pessoalSituacao").value("REGULAR"));
        }

        @Test
        @DisplayName("com ano: 200 e repassa o ano para o service")
        void deveRetornar200ComResumoDoAnoPedido() throws Exception {
            // given
            when(resumoAnualService.buscarResumoAnual(2025))
                    .thenReturn(ResumoAnualFixture.umResumoDoAno(2025));

            // when + then
            mockMvc.perform(get("/api/resumo").param("ano", "2025"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.ano").value(2025));

            // Confere que o "2025" da URL chegou como Integer no service.
            verify(resumoAnualService).buscarResumoAnual(2025);
        }

        @Test
        @DisplayName("ano inexistente: 404 no formato padrão de erro")
        void deveRetornar404QuandoAnoNaoExiste() throws Exception {
            // given: o service lança a exceção, como faria com o banco de verdade
            when(resumoAnualService.buscarResumoAnual(1990))
                    .thenThrow(new RecursoNaoEncontradoException("Não há dados para o ano 1990"));

            // when + then: o TratamentoGlobalDeErros monta o ErroResposta
            mockMvc.perform(get("/api/resumo").param("ano", "1990"))
                    .andExpect(status().isNotFound())
                    .andExpect(jsonPath("$.status").value(404))
                    .andExpect(jsonPath("$.erro").value("Não encontrado"))
                    .andExpect(jsonPath("$.mensagem").value("Não há dados para o ano 1990"))
                    .andExpect(jsonPath("$.caminho").value("/api/resumo"));
        }

        @Test
        @DisplayName("ano não numérico: 400 no formato padrão de erro")
        void deveRetornar400QuandoAnoNaoEhNumero() throws Exception {
            // Aqui nem precisa configurar o mock: o Spring falha ao converter "abc"
            // para Integer ANTES de chamar o controller.
            mockMvc.perform(get("/api/resumo").param("ano", "abc"))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.status").value(400))
                    .andExpect(jsonPath("$.erro").value("Requisição inválida"))
                    .andExpect(jsonPath("$.mensagem").value("Parâmetro inválido: ano"))
                    .andExpect(jsonPath("$.caminho").value("/api/resumo"));
        }

        @Test
        @DisplayName("erro inesperado no service: 500 sem expor detalhes internos")
        void deveRetornar500QuandoOcorreErroInesperado() throws Exception {
            // given: simula uma falha qualquer (ex.: banco fora do ar)
            when(resumoAnualService.buscarResumoAnual(null))
                    .thenThrow(new RuntimeException("conexão recusada"));

            // when + then: a mensagem interna NÃO pode vazar para quem chamou
            mockMvc.perform(get("/api/resumo"))
                    .andExpect(status().isInternalServerError())
                    .andExpect(jsonPath("$.status").value(500))
                    .andExpect(jsonPath("$.erro").value("Erro interno do servidor"))
                    .andExpect(jsonPath("$.mensagem").value("Ocorreu um erro inesperado"));
        }

        @Test
        @DisplayName("método POST: 405 no formato padrão de erro")
        void deveRetornar405QuandoMetodoNaoPermitido() throws Exception {
            mockMvc.perform(post("/api/resumo"))
                    .andExpect(status().isMethodNotAllowed())
                    .andExpect(jsonPath("$.status").value(405))
                    .andExpect(jsonPath("$.erro").value("Método não permitido"))
                    .andExpect(jsonPath("$.mensagem").value("O método POST não é aceito nesta rota"));
        }
    }

    @Nested
    @DisplayName("GET /api/anos")
    class GetAnos {

        @Test
        @DisplayName("200 com a lista de anos")
        void deveRetornar200ComListaDeAnos() throws Exception {
            // given
            when(resumoAnualService.buscarAnosDisponiveis()).thenReturn(List.of(2023, 2024, 2025, 2026));

            // when + then
            mockMvc.perform(get("/api/anos"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$", hasSize(4)))
                    .andExpect(jsonPath("$[0]").value(2023))
                    .andExpect(jsonPath("$[3]").value(2026));
        }

        @Test
        @DisplayName("sem dados: 200 com lista vazia")
        void deveRetornar200ComListaVazia() throws Exception {
            // given
            when(resumoAnualService.buscarAnosDisponiveis()).thenReturn(List.of());

            // when + then
            mockMvc.perform(get("/api/anos"))
                    .andExpect(status().isOk())
                    .andExpect(content().json("[]"));
        }
    }

    @Test
    @DisplayName("rota inexistente: 404 no formato padrão de erro")
    void deveRetornar404QuandoRotaNaoExiste() throws Exception {
        mockMvc.perform(get("/api/nao-existe"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.erro").value("Não encontrado"))
                .andExpect(jsonPath("$.mensagem").value("Rota não encontrada"))
                .andExpect(jsonPath("$.caminho").value("/api/nao-existe"));
    }
}
