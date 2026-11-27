# Conde Transparente — Backlog da API

> Quadro de tarefas da API Spring Boot. Cada tarefa é um "ticket", como num time de desenvolvimento.
> Pegue **uma por vez**, na ordem, e só passe para a próxima quando ela cumprir a **Definição de Pronto**.

**Responsável pela API:** você · **Revisor (code review):** Claude · **Banco, coletor e migrações:** Claude (peça quando precisar)

---

## 📏 Regras do time

### 1. Arquitetura em camadas
```
controller → service → repository → banco
```
- **R1.1** O controller só recebe a requisição, chama o service e devolve a resposta. **Sem regra de negócio no controller.**
- **R1.2** O controller **nunca** chama o repository direto.
- **R1.3** Regras ("ano não existe", "ano padrão é o mais recente") ficam **no service**.
- **R1.4** O repository só acessa dados. Nada de lógica.
- **R1.5** Pacotes: `controller`, `service`, `repository`, `model` (e `dto`, `exception` quando surgirem).

### 2. Código
- **R2.1** Nomes do domínio em **português** (`ResumoAnual`, `receita`, `buscarPorAno`). Sufixos técnicos em inglês (`Controller`, `Service`, `Repository`).
- **R2.2** Classes em `PascalCase`, métodos e variáveis em `camelCase`, constantes em `MAIUSCULAS_COM_UNDERLINE`.
- **R2.3** Dinheiro e percentual são **sempre `BigDecimal`**. Nunca `double` ou `float`.
- **R2.4** Injeção de dependência **pelo construtor**, com campo `private final`. Não use `@Autowired` em campo.
- **R2.5** Entidades que mapeiam views levam **`@Immutable`**. A API é **somente leitura**: nenhuma rota grava no banco.
- **R2.6** Nada de `System.out.println`, código comentado ou imports sem uso no commit.
- **R2.7** Métodos pequenos, com um propósito cada. Se precisar de um comentário para explicar *o que* o código faz, renomeie o método.

### 3. Rotas REST
- **R3.1** Todas as rotas começam com `/api`.
- **R3.2** Use substantivos no plural ou nome do recurso, em minúsculas e com hífen: `/api/receitas`, `/api/despesas-por-area`. Não use verbos (`/api/buscarReceita` ❌).
- **R3.3** Filtros vão em query param: `?ano=2025`.
- **R3.4** Status HTTP corretos:
  | Situação | Status |
  |---|---|
  | Encontrou | `200 OK` |
  | Ano não existe | `404 Not Found` |
  | Parâmetro inválido (ex.: `?ano=abc`) | `400 Bad Request` |
- **R3.5** O JSON usa `camelCase` (`anoCompleto`), que é o padrão do Jackson. Não mude.

### 4. Banco de dados
- **R4.1** A estrutura do banco só muda via **Flyway** (`db/migration`). Nunca crie ou altere tabela "na mão" pelo pgAdmin.
- **R4.2** **Nunca edite uma migração já aplicada.** Correção = migração nova (`V5__...`).
- **R4.3** Precisa de view, coluna ou dado novo? Abra um pedido para o Claude, dizendo o que a rota precisa receber.

### 5. Git
- **R5.1** Um branch por tarefa: `feature/CT-02-entidade-resumo`.
- **R5.2** Mensagem de commit no padrão *Conventional Commits*, em português:
  - `feat: adiciona rota GET /api/resumo`
  - `fix: retorna 404 quando o ano não existe`
  - `test: adiciona testes do ResumoService`
  - `refactor:`, `docs:`, `chore:` para os outros casos
- **R5.3** Commits pequenos e frequentes. Ao terminar a tarefa, faça o merge na `main`.
- **R5.4** **Nunca** commite o `.env`. Ele está no `.gitignore`, mas confira com `git status` antes de cada commit.

### ✅ Definição de Pronto (vale para TODA tarefa)
- [ ] Compila sem erros nem avisos novos (`mvn clean package`)
- [ ] A aplicação sobe (`mvn spring-boot:run`)
- [ ] Testado manualmente: navegador ou `curl`, com o caso de sucesso **e** o de erro
- [ ] Segue todas as regras acima
- [ ] Passou por code review: cole o código para o Claude e corrija o que ele apontar
- [ ] Commit feito no branch da tarefa e merge na `main`

---

## 🏃 Sprint 1 — Resumo anual (os números do topo do site)

### CT-01 · Configurar o repositório Git
**Tipo:** chore · **Tamanho:** P

**Contexto:** todo projeto profissional começa versionado. O `.gitignore` já existe.

**O que fazer:**
1. `git init` na raiz `conde-transparente/`
2. Conferir com `git status` que o `.env` **não** aparece
3. Primeiro commit com tudo que já existe: `chore: estrutura inicial do projeto`
4. (Opcional) Criar o repositório no GitHub e fazer o `push`

**Critérios de aceite:**
- [ ] `git log` mostra o commit inicial
- [ ] `git ls-files` não lista o `.env`

---

### CT-02 · Entidade `ResumoAnual`
**Tipo:** feat · **Tamanho:** P · **Pacote:** `model`

**Contexto:** a view `resumo_anual` já existe no banco. Ela tem uma linha por ano.

**O que fazer:** mapear a view como entidade JPA.

| Coluna | Tipo Java |
|---|---|
| `ano` (**@Id**) | `Integer` |
| `bimestre`, `pessoal_quadrimestre` | `Integer` |
| `ano_completo` | `Boolean` |
| `receita`, `despesa_empenhada`, `despesa_liquidada`, `despesa_paga`, `saldo`, `pessoal_percentual` | `BigDecimal` |
| `pessoal_situacao` | `String` |

**Critérios de aceite:**
- [ ] `@Entity`, `@Immutable` e `@Table(name = "resumo_anual")`
- [ ] Construtor sem argumentos (exigido pelo JPA) e getters
- [ ] **Sem setters** (é somente leitura, regra R2.5)
- [ ] A aplicação sobe. Se um tipo estiver errado, o `ddl-auto=validate` derruba na inicialização.

---

### CT-03 · Repositório `ResumoAnualRepository`
**Tipo:** feat · **Tamanho:** P · **Pacote:** `repository`

**O que fazer:** interface que estende `JpaRepository<ResumoAnual, Integer>`.

**Critérios de aceite:**
- [ ] Nenhum método escrito à mão por enquanto (`findById` e `findAll` já vêm prontos)
- [ ] A aplicação sobe

---

### CT-04 · Service `ResumoService`
**Tipo:** feat · **Tamanho:** M · **Pacote:** `service`

**O que fazer:** método `buscarPorAno(Integer ano)` que devolve o `ResumoAnual`.

**Regras de negócio:**
- **RN1** Se o ano existe → devolve o resumo.
- **RN2** Se o ano não existe → lança exceção que resulte em **404**, com uma mensagem clara (ex.: `"Não há dados para o ano 1990"`).

**Critérios de aceite:**
- [ ] `@Service`, repositório injetado pelo construtor (R2.4)
- [ ] Usa o `Optional` do `findById` sem `.get()` direto (dica: `.orElseThrow(...)`)

---

### CT-05 · Rota `GET /api/resumo?ano={ano}`
**Tipo:** feat · **Tamanho:** P · **Pacote:** `controller`

**O que fazer:** `ResumoController` com a rota.

**Critérios de aceite:**
- [ ] `GET /api/resumo?ano=2025` → `200` com `"receita": 137647524.65` e `"saldo": -5037643.60`
- [ ] `GET /api/resumo?ano=1990` → `404`
- [ ] `GET /api/resumo?ano=abc` → `400`
- [ ] O controller tem **uma linha** de lógica: chamar o service (R1.1)

---

### CT-06 · Ano opcional: padrão = ano mais recente
**Tipo:** feat · **Tamanho:** P

**Contexto:** quem abre o site pela primeira vez não escolheu ano. A página deve mostrar o mais recente.

**Regras de negócio:**
- **RN3** `GET /api/resumo` (sem `ano`) devolve o ano mais recente disponível (hoje, 2026).

**Critérios de aceite:**
- [ ] `@RequestParam(required = false)`
- [ ] A decisão "qual é o mais recente" fica **no service** (R1.3), não no controller
- [ ] No repositório, um *query method* derivado do nome (dica: `findFirstByOrderBy...Desc`)

---

### CT-07 · Rota `GET /api/anos`
**Tipo:** feat · **Tamanho:** P

**Contexto:** o site precisa saber quais anos existem para montar os botões `[2023] [2024] [2025] [2026]`.

**Critérios de aceite:**
- [ ] Devolve uma lista em ordem crescente: `[2023, 2024, 2025, 2026]`
- [ ] Reutiliza a view `resumo_anual` (não precisa de entidade nova)
- [ ] Dica: dá para resolver com `@Query("select r.ano from ResumoAnual r order by r.ano")`

---

### CT-08 · Tratamento global de erros
**Tipo:** refactor · **Tamanho:** M · **Pacote:** `exception`

**Contexto:** cada erro hoje volta num formato diferente. Num time, a API devolve **sempre o mesmo formato de erro**, e o front-end agradece.

**O que fazer:**
1. Criar uma exceção própria `RecursoNaoEncontradoException`
2. Usar essa exceção no service no lugar da `ResponseStatusException`
3. Criar uma classe com `@RestControllerAdvice` que transforma as exceções em JSON padrão

**Formato do erro:**
```json
{ "status": 404, "erro": "Não encontrado", "mensagem": "Não há dados para o ano 1990", "caminho": "/api/resumo" }
```

**Critérios de aceite:**
- [ ] O 404 (ano inexistente) e o 400 (`?ano=abc`) usam esse formato
- [ ] Dica: para o corpo do erro, um `record` Java é perfeito

---

### CT-09 · Testes automatizados
**Tipo:** test · **Tamanho:** G

**O que fazer:**
1. **Teste de unidade do `ResumoService`** com Mockito (simula o repository):
   - ano existe → devolve o resumo
   - ano não existe → lança `RecursoNaoEncontradoException`
   - sem ano → busca o mais recente
2. **Teste do controller** com `@WebMvcTest` + `MockMvc`:
   - `200` com o JSON certo
   - `404` e `400` no formato padrão de erro

**Critérios de aceite:**
- [ ] `mvn test` passa
- [ ] Os testes não dependem do banco real (o service e o repository são *mockados*)

---

## 🗂️ Sprint 2 — Gráfico de fluxo (prévia; detalhamos depois)

| ID | Tarefa | View |
|---|---|---|
| CT-10 | `GET /api/receitas?ano=` — de onde vem o dinheiro | `receita_por_origem` |
| CT-11 | `GET /api/despesas-por-area?ano=` — para onde vai | `despesa_por_area` |
| CT-12 | `GET /api/despesas-por-area/{codFuncao}/subareas?ano=` — detalhe ao clicar | `despesa_por_subarea` |
| CT-13 | `GET /api/fluxo?ano=` — junta tudo num **DTO** para o Sankey | várias |
| CT-14 | `GET /api/pessoal` — histórico do gasto com pessoal x limites da LRF | `pessoal_lrf` |
| CT-15 | Configurar CORS para o front-end | — |

---

## 📋 Quadro

| ID | Tarefa | Status |
|---|---|---|
| CT-01 | Repositório Git | ✅ Pronto |
| CT-02 | Entidade `ResumoAnual` | ✅ Pronto |
| CT-03 | `ResumoAnualRepository` | 🟦 Em revisão |
| CT-04 | `ResumoService` | 🟦 Em revisão |
| CT-05 | `GET /api/resumo?ano=` | ⬜ A fazer |
| CT-06 | Ano opcional | ⬜ A fazer |
| CT-07 | `GET /api/anos` | ⬜ A fazer |
| CT-08 | Tratamento global de erros | ⬜ A fazer |
| CT-09 | Testes | ⬜ A fazer |

Legenda: ⬜ A fazer · 🟨 Em andamento · 🟦 Em revisão · ✅ Pronto
