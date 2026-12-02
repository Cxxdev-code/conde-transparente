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

/**
 * Monta os dados do gráfico Sankey: origens → prefeitura → áreas (RN11).
 *
 * Não acessa repository: reaproveita o que o CT-10 (receitas) e o CT-11 (despesas)
 * já calculam. Um service chamando outro é permitido (R1.2).
 */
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
        // Usa o ano já resolvido, para as duas pontas falarem do mesmo ano.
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

    // Coluna da esquerda: cada origem de receita entra na prefeitura.
    private void adicionarOrigens(ReceitasResponse receitas, List<NoResponse> nos, List<LigacaoResponse> ligacoes) {
        int posicao = 1;
        for (OrigemReceitaResponse origem : receitas.origens()) {
            String id = "origem-" + posicao++;
            if (temValor(origem.valor())) { // RN13: ligação com valor zero não entra
                nos.add(new NoResponse(id, origem.origem()));
                ligacoes.add(new LigacaoResponse(id, PREFEITURA, origem.valor()));
            }
        }
    }

    // Coluna da direita: a prefeitura paga cada área.
    private void adicionarAreas(DespesasPorAreaResponse despesas, List<NoResponse> nos, List<LigacaoResponse> ligacoes) {
        for (AreaDespesaResponse area : despesas.areas()) {
            String id = "area-" + area.codFuncao();
            if (temValor(area.valor())) {
                nos.add(new NoResponse(id, area.area()));
                ligacoes.add(new LigacaoResponse(PREFEITURA, id, area.valor()));
            }
        }
    }

    /*
     * RN12: no Sankey, o que entra na prefeitura tem que ser igual ao que sai.
     * - gastou mais do que arrecadou → entra um nó "deficit" com a diferença;
     * - arrecadou mais do que gastou → sai um nó "superavit" com a diferença;
     * - empate → nenhum dos dois.
     */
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
