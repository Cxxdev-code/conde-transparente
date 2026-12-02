package br.conde.transparente.dto;

/** Um nó do Sankey: uma origem de receita, a prefeitura ou uma área de despesa. */
public record NoResponse(
    String id,
    String nome
) {}
