package br.conde.transparente.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import br.conde.transparente.dto.PessoalResponse;
import br.conde.transparente.exception.RecursoNaoEncontradoException;
import br.conde.transparente.model.PessoalLrfEntity;
import br.conde.transparente.repository.PessoalLrfRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PessoalService {

    private final PessoalLrfRepository pessoalLrfRepository;
    private final AnoService anoService;

    /** Esta rota é uma SÉRIE HISTÓRICA (RN14). */
    public List<PessoalResponse> buscarPessoal(Integer ano) {
        List<PessoalLrfEntity> quadrimestres;

        if (ano == null) {
            quadrimestres = pessoalLrfRepository.findAllByOrderByAnoAscQuadrimestreAsc();
        } else {
            Integer anoConsultado = anoService.resolverAno(ano);
            quadrimestres = pessoalLrfRepository.findByAnoOrderByQuadrimestre(anoConsultado);

            if (quadrimestres.isEmpty()) {
                throw new RecursoNaoEncontradoException(
                        "Não há dados de gasto com pessoal para o ano " + anoConsultado);
            }
        }

        return converterParaResposta(quadrimestres);
    }

    private List<PessoalResponse> converterParaResposta(List<PessoalLrfEntity> quadrimestres) {
        List<PessoalResponse> resposta = new ArrayList<>();

        for (PessoalLrfEntity q : quadrimestres) {
            resposta.add(new PessoalResponse(
                    q.getAno(),
                    q.getQuadrimestre(),
                    q.getRclAjustada(),
                    q.getDespesaPessoal(),
                    q.getPercentual(),
                    q.getLimiteAlerta(),
                    q.getLimitePrudencial(),
                    q.getLimiteMaximo(),
                    q.getSituacao()));
        }

        return resposta;
    }
}
