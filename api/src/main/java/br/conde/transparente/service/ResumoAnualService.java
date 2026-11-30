package br.conde.transparente.service;

import java.util.List;

import org.springframework.stereotype.Service;

import br.conde.transparente.exception.RecursoNaoEncontradoException;
import br.conde.transparente.model.ResumoAnualEntity;
import br.conde.transparente.repository.ResumoAnualRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ResumoAnualService {

    private final ResumoAnualRepository resumoAnualRepository;

    public ResumoAnualEntity buscarResumoAnual(Integer ano) {

        if (ano == null) {
            return resumoAnualRepository.findFirstByOrderByAnoDesc()
                    .orElseThrow(() -> new RecursoNaoEncontradoException(
                            "Não há dados de resumo anual disponíveis"));
        } else {
            return resumoAnualRepository.findById(ano)
                    .orElseThrow(() -> new RecursoNaoEncontradoException(
                            "Não há dados para o ano " + ano));
        }

    }

    public List<Integer> buscarAnosDisponiveis() {
        return resumoAnualRepository.findAllAnos();
    }

}
