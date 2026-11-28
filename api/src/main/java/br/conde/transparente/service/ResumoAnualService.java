package br.conde.transparente.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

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
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                            "Nenhum resumo anual encontrado"));
        } else {
            return resumoAnualRepository.findById(ano)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                            "Resumo anual não encontrado para o ano: " + ano));
        }

    }

}
