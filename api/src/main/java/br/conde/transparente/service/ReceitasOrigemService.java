package br.conde.transparente.service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import br.conde.transparente.dto.OrigemReceitaResponse;
import br.conde.transparente.dto.ReceitasResponse;
import br.conde.transparente.exception.RecursoNaoEncontradoException;
import br.conde.transparente.model.ReceitaPorOrigemEntity;
import br.conde.transparente.repository.ReceitaPorOrigemRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ReceitasOrigemService {

    private final ReceitaPorOrigemRepository receitaPorOrigemRepository;
    private final ResumoAnualService resumoAnualService;

    public ReceitasResponse buscarReceitasPorOrigem(Integer ano) {
        Integer anoConsultado = definirAno(ano);

        List<ReceitaPorOrigemEntity> receitas = receitaPorOrigemRepository.findByAnoOrderByOrdem(anoConsultado);

        if (receitas.isEmpty()) {
            throw new RecursoNaoEncontradoException(
                    "Não há dados de receitas por origem para o ano " + anoConsultado);
        }

        List<OrigemReceitaResponse> origens = converterParaOrigens(receitas);
        BigDecimal total = somarValores(receitas);

        return new ReceitasResponse(anoConsultado, total, origens);
    }


    private Integer definirAno(Integer ano) {
        if (ano == null) {
            return resumoAnualService.buscarResumoAnual(null).getAno();
        } else {
            return ano;
        }
    }


    private List<OrigemReceitaResponse> converterParaOrigens(List<ReceitaPorOrigemEntity> receitas) {
        List<OrigemReceitaResponse> origens = new ArrayList<>();

        for (ReceitaPorOrigemEntity receita : receitas) {
            OrigemReceitaResponse origem = new OrigemReceitaResponse(
                    receita.getOrigem(),
                    receita.getValor(),
                    receita.getPercentual());
            origens.add(origem);
        }

        return origens;
    }

    private BigDecimal somarValores(List<ReceitaPorOrigemEntity> receitas) {
        BigDecimal total = BigDecimal.ZERO;

        for (ReceitaPorOrigemEntity receita : receitas) {
            total = total.add(receita.getValor());
        }

        return total;
    }
}
