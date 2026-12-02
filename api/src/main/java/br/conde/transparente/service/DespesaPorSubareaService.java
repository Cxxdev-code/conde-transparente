package br.conde.transparente.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import br.conde.transparente.dto.SubareaDespesaResponse;
import br.conde.transparente.dto.SubareasResponse;
import br.conde.transparente.exception.RecursoNaoEncontradoException;
import br.conde.transparente.model.DespesaPorSubareaEntity;
import br.conde.transparente.repository.DespesaPorSubareaRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DespesaPorSubareaService {

    private static final BigDecimal CEM = new BigDecimal("100");

    private final DespesaPorSubareaRepository despesaPorSubareaRepository;
    private final AnoService anoService;

    public SubareasResponse buscarSubareas(Integer codFuncao, Integer ano) {
        Integer anoConsultado = anoService.resolverAno(ano);

        List<DespesaPorSubareaEntity> subareas =
                despesaPorSubareaRepository.findByAnoAndCodFuncaoOrderByValorDesc(anoConsultado, codFuncao);

        // RN10: área que não existe naquele ano.
        if (subareas.isEmpty()) {
            throw new RecursoNaoEncontradoException(
                    "Não há despesas da área " + codFuncao + " em " + anoConsultado);
        }

        BigDecimal total = somarValores(subareas);
        // O nome da área é igual em todas as linhas: basta pegar da primeira.
        String area = subareas.get(0).getArea();

        return new SubareasResponse(anoConsultado, codFuncao, area, total, converterParaSubareas(subareas, total));
    }

    private List<SubareaDespesaResponse> converterParaSubareas(List<DespesaPorSubareaEntity> subareas, BigDecimal total) {
        List<SubareaDespesaResponse> resposta = new ArrayList<>();

        for (DespesaPorSubareaEntity subarea : subareas) {
            resposta.add(new SubareaDespesaResponse(
                    subarea.getSubarea(),
                    subarea.getValor(),
                    calcularPercentual(subarea.getValor(), total)));
        }

        return resposta;
    }

    // RN8: percentual em relação ao total DA ÁREA, com 2 casas.
    private BigDecimal calcularPercentual(BigDecimal valor, BigDecimal total) {
        if (total.signum() == 0) {
            return BigDecimal.ZERO;
        }
        return valor.multiply(CEM).divide(total, 2, RoundingMode.HALF_UP);
    }

    private BigDecimal somarValores(List<DespesaPorSubareaEntity> subareas) {
        BigDecimal total = BigDecimal.ZERO;

        for (DespesaPorSubareaEntity subarea : subareas) {
            total = total.add(subarea.getValor());
        }

        return total;
    }
}
