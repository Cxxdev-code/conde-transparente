# Conde Transparente — site

Front-end público com as finanças do município de Conde-BA. Usa React + TypeScript + Vite, gráficos com ECharts e rotas com react-router-dom. Os dados financeiros vêm da API Spring Boot (`../api`), e os dados do município vêm do IBGE (`src/dados/conde.ts`).

No ar em **https://condetransparente.netlify.app**. A produção está explicada em [`../docs/DEPLOY.md`](../docs/DEPLOY.md).

## Como rodar

Requer Node 20+ e a API rodando em `localhost:8080`. O jeito mais fácil é usar o `..\iniciar-site.ps1`, que sobe os dois. Para rodar só o site:

```bash
cd site
npm install
npm run dev      # http://localhost:5173
```

Em desenvolvimento, o Vite repassa `/api/*` para `http://localhost:8080` (`server.proxy` em `vite.config.ts`). O site sempre chama a API por URL relativa (`/api/...`). Em produção, quem faz esse repasse é o Caddy (na VPS) ou o `public/_redirects` (na Netlify).

```bash
npm run build    # gera site/dist (tsc estrito + vite build)
npm run lint     # oxlint
npm run preview  # serve o dist localmente
```

## Páginas

| Rota | Conteúdo |
|---|---|
| `/` | Resumo do ano, origens da receita, o caminho do dinheiro (Sankey) e convite para Conheça Conde |
| `/receitas` | Gráfico de barras animado e detalhe por origem |
| `/despesas` | As áreas de despesa; tocar numa área abre no que ela gastou (subáreas) |
| `/pessoal` | Gasto com pessoal por quadrimestre x limites da LRF (gráfico de linha e cartões) |
| `/conde` | Bandeira, dados do IBGE, galeria de fotos, religião (Censo 2022), tradições e pratos |
| `/sobre` | De onde vêm os dados |

O ano escolhido fica em `?ano=2025` e é mantido ao navegar, então os links podem ser compartilhados. Sem o parâmetro, o site usa o ano mais recente de `/api/anos`. Ao trocar de página, a nova página começa do topo.

## Estrutura

```
src/
  api/          tipos.ts (JSON da API) e cliente.ts (fetch + ErroApi)
  dados/        conde.ts: IBGE, religião, tradições, fotos e pratos, cada um com fonte
  hooks/        useApi, useAnoSelecionado, useTema (dia/noite), useRolagem (--rolagem),
                useVisivel (aparece na tela), useMovimentoReduzido, useTelaEstreita (celular)
  components/   Layout (moldura: céu, coqueiros, praia), Grafico (ECharts), GraficoFluxo (Sankey),
                ListaBarras (barras animadas, clicáveis ou não), NumeroAnimado, Revelar,
                SeletorAno, ConhecaConde, FeETradicoes, Sabores...
    cenario/    desenhos SVG animados: Coqueiro, Sol, Ondas, Boi, Aves, Barcos, GuardaSol,
                Atmosfera (céu que muda com a rolagem) e Noite (lua, estrelas, tartarugas...)
  pages/        Inicio, Receitas, Despesas, Pessoal, Conde, Sobre
  utils/        formatar.ts (moeda e percentual), cores.ts (lê as cores do tema para os gráficos)
  styles/       tokens.css (cores e medidas), global.css, noite.css (modo noite)
public/
  fotos/        fotos da cidade e dos pratos
  _redirects    regras da Netlify
```

## Visual e animações

- **Cores e medidas:** todas estão em **`src/styles/tokens.css`**. O modo noite troca esses mesmos tokens em `noite.css` (`html[data-tema="noite"]`).
- **Cenário:** todo em SVG feito no código, sem imagens prontas. As animações dos desenhos usam SMIL (`<animate>`, `<animateTransform>`), que gira em torno de pontos exatos.
- **Rolagem:** `useRolagem` publica `--rolagem` (de 0 a 1). O CSS usa esse número para trocar a cor do céu e passar o avião, as aves, a chuva e o arco-íris.
- **Sankey:** no gráfico, as áreas com menos de 2% da despesa (4% no celular) são somadas em "Outras N áreas"; o tooltip lista quais são, e a página Despesas mostra todas. No celular o gráfico cabe na tela, não tem toque e os nomes e valores ficam numa legenda embaixo.
- **Celular:** os gráficos de fluxo e de pessoal não abrem balão ao tocar (a informação está nas listas e cartões logo abaixo). No computador, os balões ficam presos dentro do gráfico (`confine`).
- **Dados animados:**
  - `NumeroAnimado` conta até o valor exato, e o leitor de tela recebe só o valor final;
  - `Revelar` faz as seções surgirem ao rolar;
  - as barras crescem via CSS.
- **Dia e noite:** o botão fica no canto inferior esquerdo, e clicar no sol também troca, como easter egg escondido. A escolha fica salva no `localStorage`.
- **Acessibilidade:** com "reduzir movimento" ligado no sistema, o site mostra tudo parado e com os valores finais.
- **Celular:** abaixo de 1000 px os coqueiros e o tempo das laterais somem. No gráfico de Receitas, abaixo de 640 px, os nomes vão para cima das barras.

## Regras de conteúdo

O site publica números oficiais. Por isso:
- todo número tem fonte (SICONFI ou IBGE) e usa o dado mais recente publicado;
- os rótulos seguem os nomes dos relatórios oficiais;
- as fotos e os pratos ficam em `src/dados/conde.ts`, com a confirmação de local, nome e autoria marcada nos comentários.
