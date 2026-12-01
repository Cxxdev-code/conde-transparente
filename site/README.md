# Conde Transparente — site

Front-end público com as finanças do município de Conde-BA. React + TypeScript + Vite, gráficos com ECharts e rotas com react-router-dom. Os dados vêm da API Spring Boot (`../api`).

## Como rodar

Requer Node 20+ e a API rodando em `localhost:8080`.

```bash
cd site
npm install
npm run dev      # http://localhost:5173
```

Em desenvolvimento, o Vite repassa `/api/*` para `http://localhost:8080` (ver `server.proxy` em `vite.config.ts`). O front sempre chama a API com URLs relativas (`/api/...`), nunca com host fixo.

## Build e produção

```bash
npm run build    # gera site/dist (tsc estrito + vite build)
npm run lint     # oxlint
npm run preview  # serve o dist localmente
```

Em produção (VPS Hostinger), o nginx serve `site/dist` e faz proxy de `/api` para o Spring Boot no mesmo domínio. Como é uma SPA, o nginx precisa de `try_files $uri /index.html;` para as rotas do react-router.

## Estrutura

```
site/src/
  api/          tipos.ts (JSON da API) e cliente.ts (fetch + ErroApi + buscarAnos/Resumo/Receitas)
  hooks/        useApi (carregando/erro/dados) e useAnoSelecionado (ano em ?ano=)
  utils/        formatar.ts (moeda, moeda compacta, percentual em pt-BR)
  components/   Layout (cabeçalho, rodapé com a fonte), Grafico (wrapper ECharts), SeletorAno, ListaOrigens, Estado
  pages/        Inicio, Receitas, Sobre
  styles/       tokens.css (design tokens) e global.css (estilos que só usam os tokens)
```

## Onde mudar o visual

Todas as cores, fontes, espaçamentos e formas são variáveis CSS em **`src/styles/tokens.css`**. `global.css` só consome essas variáveis. As cores dos gráficos também estão lá (`--cor-grafico-*`); o `Grafico` recebe a `option` do ECharts, então cores específicas podem ser lidas dos tokens (ver `pages/Receitas.tsx`).

## Ano na URL

O ano selecionado fica em `?ano=2025` e é preservado ao navegar pelo menu, então os links são compartilháveis. Sem o parâmetro, usa-se o ano mais recente retornado por `/api/anos`.
