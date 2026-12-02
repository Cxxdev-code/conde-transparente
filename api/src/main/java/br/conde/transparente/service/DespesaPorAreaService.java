package br.conde.transparente.service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import br.conde.transparente.dto.AreaDespesaResponse;
import br.conde.transparente.dto.DespesasPorAreaResponse;
import br.conde.transparente.exception.RecursoNaoEncontradoException;
import br.conde.transparente.model.DespesaPorAreaEntity;
import br.conde.transparente.repository.DespesaPorAreaRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DespesaPorAreaService {

    private final DespesaPorAreaRepository despesaPorAreaRepository;
    private final AnoService anoService;

    public DespesasPorAreaResponse buscarDespesasPorArea(Integer ano) {
        Integer anoConsultado = anoService.resolverAno(ano);

        List<DespesaPorAreaEntity> despesas = despesaPorAreaRepository.findByAnoOrderByValorDesc(anoConsultado);

        if (despesas.isEmpty()) {
            throw new RecursoNaoEncontradoException(
                    "Não há dados de despesas por área para o ano " + anoConsultado);
        }

        List<AreaDespesaResponse> areas = converterParaAreas(despesas);
        BigDecimal total = somarValores(despesas);

        return new DespesasPorAreaResponse(anoConsultado, total, areas);
    }

    private List<AreaDespesaResponse> converterParaAreas(List<DespesaPorAreaEntity> despesas) {
        List<AreaDespesaResponse> areas = new ArrayList<>();

        for (DespesaPorAreaEntity despesa : despesas) {
            AreaDespesaResponse area = new AreaDespesaResponse(
                    despesa.getCodFuncao(),
                    despesa.getArea(),
                    despesa.getValor(),
                    despesa.getPercentual());
            areas.add(area);
        }

        return areas;
    }

    private BigDecimal somarValores(List<DespesaPorAreaEntity> despesas) {
        BigDecimal total = BigDecimal.ZERO;

        for (DespesaPorAreaEntity despesa : despesas) {
            total = total.add(despesa.getValor());
        }

        return total;
    }
}
