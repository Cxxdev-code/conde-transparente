package br.conde.transparente.service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import br.conde.transparente.dto.AreaDespesaResponse;
import br.conde.transparente.dto.DespesasPorAreaResponse;
import br.conde.transparente.dto.FluxoResponse;
import br.conde.transparente.dto.LigacaoResponse;
import br.conde.transparente.dto.NoResponse;
import br.conde.transparente.dto.OrigemReceitaResponse;
import br.conde.transparente.dto.ReceitasResponse;
import lombok.RequiredArgsConstructor;

/** Monta os dados do gráfico Sankey. */
@Service
@RequiredArgsConstructor
public class FluxoService {

    static final String PREFEITURA = "prefeitura";
    static final String DEFICIT = "deficit";
    static final String SUPERAVIT = "superavit";

    private final ReceitasOrigemService receitasOrigemService;
    private final DespesaPorAreaService despesaPorAreaService;

    public FluxoResponse montarFluxo(Integer ano) {
        ReceitasResponse receitas = receitasOrigemService.buscarReceitasPorOrigem(ano);
        DespesasPorAreaResponse despesas = despesaPorAreaService.buscarDespesasPorArea(receitas.ano());

        BigDecimal saldo = receitas.total().subtract(despesas.total());

        List<NoResponse> nos = new ArrayList<>();
        List<LigacaoResponse> ligacoes = new ArrayList<>();

        adicionarOrigens(receitas, nos, ligacoes);
        nos.add(new NoResponse(PREFEITURA, "Prefeitura de Conde"));
        adicionarAreas(despesas, nos, ligacoes);
        adicionarBalanco(saldo, nos, ligacoes);

        return new FluxoResponse(receitas.ano(), receitas.total(), despesas.total(), saldo, nos, ligacoes);
    }

    private void adicionarOrigens(ReceitasResponse receitas, List<NoResponse> nos, List<LigacaoResponse> ligacoes) {
        int posicao = 1;
        for (OrigemReceitaResponse origem : receitas.origens()) {
            String id = "origem-" + posicao++;
            if (temValor(origem.valor())) {
                nos.add(new NoResponse(id, origem.origem()));
                ligacoes.add(new LigacaoResponse(id, PREFEITURA, origem.valor()));
            }
        }
    }

    private void adicionarAreas(DespesasPorAreaResponse despesas, List<NoResponse> nos, List<LigacaoResponse> ligacoes) {
        for (AreaDespesaResponse area : despesas.areas()) {
            String id = "area-" + area.codFuncao();
            if (temValor(area.valor())) {
                nos.add(new NoResponse(id, area.area()));
                ligacoes.add(new LigacaoResponse(PREFEITURA, id, area.valor()));
            }
        }
    }

    /** No Sankey, o que entra na prefeitura tem que ser igual ao que sai (RN12). */
    private void adicionarBalanco(BigDecimal saldo, List<NoResponse> nos, List<LigacaoResponse> ligacoes) {
        if (saldo.signum() < 0) {
            nos.add(new NoResponse(DEFICIT, "Gasto acima da receita"));
            ligacoes.add(new LigacaoResponse(DEFICIT, PREFEITURA, saldo.negate()));
        } else if (saldo.signum() > 0) {
            nos.add(new NoResponse(SUPERAVIT, "Sobra do ano"));
            ligacoes.add(new LigacaoResponse(PREFEITURA, SUPERAVIT, saldo));
        }
    }

    private boolean temValor(BigDecimal valor) {
        return valor != null && valor.signum() > 0;
    }
}
