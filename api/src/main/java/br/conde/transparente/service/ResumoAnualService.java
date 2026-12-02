package br.conde.transparente.service;

import java.util.List;

import org.springframework.stereotype.Service;

import br.conde.transparente.dto.ResumoResponse;
import br.conde.transparente.exception.RecursoNaoEncontradoException;
import br.conde.transparente.model.ResumoAnualEntity;
import br.conde.transparente.repository.ResumoAnualRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ResumoAnualService {

    private final ResumoAnualRepository resumoAnualRepository;
    private final AnoService anoService;

    public ResumoResponse buscarResumoAnual(Integer ano) {
        Integer anoConsultado = anoService.resolverAno(ano);

        ResumoAnualEntity resumo = resumoAnualRepository.findById(anoConsultado)
                .orElseThrow(() -> new RecursoNaoEncontradoException(
                        "Não há dados para o ano " + anoConsultado));

        return converterParaResposta(resumo);
    }

    public List<Integer> buscarAnosDisponiveis() {
        return resumoAnualRepository.findAllAnos();
    }

    private ResumoResponse converterParaResposta(ResumoAnualEntity resumo) {
        return new ResumoResponse(
                resumo.getAno(),
                resumo.getBimestre(),
                resumo.getPessoalQuadrimestre(),
                resumo.getAnoCompleto(),
                resumo.getReceita(),
                resumo.getDespesaEmpenhada(),
                resumo.getDespesaLiquidada(),
                resumo.getDespesaPaga(),
                resumo.getSaldo(),
                resumo.getPessoalPercentual(),
                resumo.getPessoalSituacao());
    }

}
