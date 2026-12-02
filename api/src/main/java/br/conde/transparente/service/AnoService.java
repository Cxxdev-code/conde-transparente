package br.conde.transparente.service;

import org.springframework.stereotype.Service;

import br.conde.transparente.exception.RecursoNaoEncontradoException;
import br.conde.transparente.model.ResumoAnualEntity;
import br.conde.transparente.repository.ResumoAnualRepository;
import lombok.RequiredArgsConstructor;

/** Decide qual ano consultar. */
@Service
@RequiredArgsConstructor
public class AnoService {

    private final ResumoAnualRepository resumoAnualRepository;

    public Integer resolverAno(Integer ano) {

        if (ano == null) {
            return resumoAnualRepository.findFirstByOrderByAnoDesc()
                    .map(ResumoAnualEntity::getAno)
                    .orElseThrow(() -> new RecursoNaoEncontradoException(
                            "Não há dados disponíveis"));
        }

        if (!resumoAnualRepository.existsById(ano)) {
            throw new RecursoNaoEncontradoException("Não há dados para o ano " + ano);
        }

        return ano;
    }
}
