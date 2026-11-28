package br.conde.transparente.exception;

public record ErroResposta(int status, String erro, String mensagem, String caminho) {
}
