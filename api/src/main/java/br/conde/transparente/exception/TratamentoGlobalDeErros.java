package br.conde.transparente.exception;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.web.ErrorResponse;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice
public class TratamentoGlobalDeErros {

    private static final Logger logger = LoggerFactory.getLogger(TratamentoGlobalDeErros.class);

    @ExceptionHandler(RecursoNaoEncontradoException.class)
    public ResponseEntity<ErroResposta> tratarRecursoNaoEncontrado(
            RecursoNaoEncontradoException exception, HttpServletRequest request) {
        return responder(HttpStatus.NOT_FOUND, "Não encontrado", exception.getMessage(), request);
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ErroResposta> tratarParametroInvalido(
            MethodArgumentTypeMismatchException exception, HttpServletRequest request) {
        return responder(HttpStatus.BAD_REQUEST, "Requisição inválida",
                "Parâmetro inválido: " + exception.getName(), request);
    }

    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ErroResposta> tratarRotaNaoEncontrada(
            NoResourceFoundException exception, HttpServletRequest request) {
        return responder(HttpStatus.NOT_FOUND, "Não encontrado", "Rota não encontrada", request);
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ErroResposta> tratarMetodoNaoPermitido(
            HttpRequestMethodNotSupportedException exception, HttpServletRequest request) {
        return responder(HttpStatus.METHOD_NOT_ALLOWED, "Método não permitido",
                "O método " + exception.getMethod() + " não é aceito nesta rota", request);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErroResposta> tratarErroInesperado(
            Exception exception, HttpServletRequest request) {
        if (ehErroDeQuemChamou(exception)) {
            HttpStatusCode status = ((ErrorResponse) exception).getStatusCode();
            return responder(status, "Requisição inválida", "Não foi possível atender à requisição", request);
        }
        logger.error("Erro não tratado durante o processamento da requisição", exception);
        return responder(HttpStatus.INTERNAL_SERVER_ERROR, "Erro interno do servidor",
                "Ocorreu um erro inesperado", request);
    }

    private boolean ehErroDeQuemChamou(Exception exception) {
        return exception instanceof ErrorResponse erroDoSpring
                && erroDoSpring.getStatusCode().is4xxClientError();
    }

    private ResponseEntity<ErroResposta> responder(
            HttpStatusCode status, String erro, String mensagem, HttpServletRequest request) {
        ErroResposta corpo = new ErroResposta(status.value(), erro, mensagem, request.getRequestURI());
        return ResponseEntity.status(status).body(corpo);
    }
}
