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
- **R1.5** Pacotes: `controller`, `service`, `repository`, `model` (e `dto`, `exception`, `config` quando surgirem).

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
- [ ] Dica: dá para resolver com `@Query("select r.ano from ResumoAnualEntity r order by r.ano")`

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
- [x] `mvn test` passa
- [x] Os testes não dependem do banco real (o service e o repository são *mockados*)

---

## 🏃 Sprint 2 — Gráfico de fluxo do dinheiro

**Objetivo da sprint:** entregar ao front-end tudo o que ele precisa para desenhar o gráfico **Sankey**:

```
 DE ONDE VEM                      PARA ONDE VAI
 Transferências da União ──┐   ┌── Educação ──┬── Ensino Fundamental
 Transferências do Estado ─┼─► Prefeitura ─┼── Saúde ─────┼── Atenção Básica
 Impostos municipais ──────┘   └── ...       └── ...
```

Também entrega o histórico de gasto com pessoal e libera o acesso do navegador (CORS).

### 📌 Regras da sprint (valem para CT-10 a CT-14)

- **RN4: ano opcional, igual ao `/api/resumo`.**
  - Sem `?ano=`, a rota usa o ano mais recente.
  - Com um ano que não existe, devolve `404`.
  - Com `?ano=abc`, devolve `400`, e isso o `TratamentoGlobalDeErros` já resolve.
- **R6.1: a resposta é um DTO, não a entidade.**
  - As entidades da Sprint 2 repetem `id`, `ano` e `bimestre` em cada linha. Isso é formato de banco, não de API.
  - Crie *records* no pacote `dto`, com o sufixo `Response`. Exemplos: `ReceitasResponse` e `OrigemReceitaResponse`.
  - A conversão de entidade para DTO fica **no service**.
- **R6.2: entidades seguem o padrão da Sprint 1.**
  - Use `@Entity`, `@Immutable`, `@Getter` e `@NoArgsConstructor(access = PROTECTED)`.
  - Cada view tem uma coluna `id` (texto, por exemplo `"2025-12"`): ela vira o `@Id String id`.
- **R6.3: testes fazem parte da tarefa.**
  - Cada CT vem com teste do service (Mockito) e do controller (`@WebMvcTest`), no padrão da CT-09.
  - Uma tarefa só fica pronta com `mvn test` verde.

### 🧱 Cada view = uma entidade NOVA (leia antes de começar)

**A `ResumoAnualEntity` não serve para a Sprint 2.** Ela mapeia só a view `resumo_anual`, que tem os totais do ano, e não tem origem, área nem pessoal.

Cada rota da Sprint 2 lê uma **view diferente**, e cada view precisa da **sua própria entidade** e do **seu próprio repository**, do mesmo jeito que você fez na CT-02 e na CT-03:

| CT | View no banco | Entidade nova | Repository novo |
|---|---|---|---|
| CT-10 | `receita_por_origem` | `ReceitaPorOrigemEntity` | `ReceitaPorOrigemRepository` |
| CT-11 | `despesa_por_area` | `DespesaPorAreaEntity` | `DespesaPorAreaRepository` |
| CT-12 | `despesa_por_subarea` | `DespesaPorSubareaEntity` | `DespesaPorSubareaRepository` |
| CT-13 | — (reaproveita CT-10 e CT-11) | — | — |
| CT-14 | `pessoal_lrf` | `PessoalLrfEntity` | `PessoalLrfRepository` |

**De onde vêm essas views?**
- Elas **já existem no banco**. Foram criadas pelo Flyway na migração `V4__usa_integer_nas_colunas.sql`, em `api/src/main/resources/db/migration`.
- A `receita_por_origem` foi **recriada** na `V5__rotulos_oficiais_receita_por_origem.sql`, com os nomes oficiais do RREO. Para ver a versão atual dela, abra a V5.
- Abra esse arquivo para ver o SQL de cada uma.
- Você também pode consultar no pgAdmin, por exemplo: `SELECT * FROM receita_por_origem WHERE ano = 2025;`

**Como mapear (igual à CT-02):**
- `@Table(name = "nome_da_view")`.
- Cada coluna vira um campo, e o nome em `snake_case` vira `camelCase`: `cod_funcao` → `codFuncao`. O Spring faz essa conversão sozinho.
- Tipos: `text` → `String`, `integer` → `Integer`, `numeric` → `BigDecimal`.
- A coluna `id` vira `@Id private String id;`.

**Uma linha da view = um objeto da entidade.** A view `receita_por_origem` tem **5 linhas por ano**, uma por origem. Então o repository devolve uma `List` com 5 entidades, e o service junta essas 5 num DTO.

> 💡 **Dica de arquitetura (CT-10):** a regra "ano nulo → mais recente; ano inexistente → 404" vai ser usada em 5 rotas. Em vez de copiar, extraia um `AnoService` com `Integer resolverAno(Integer ano)`. Ele usa o `ResumoAnualRepository` (`findFirstByOrderByAnoDesc` e `existsById`). Os outros services recebem o `AnoService` pelo construtor.

### 🧭 Receita de toda rota (vale para CT-11, CT-12 e CT-14)

Toda rota desta sprint é feita **com os mesmos 6 passos**, na mesma ordem do CT-10. Use o CT-10 como modelo: abra os arquivos dele lado a lado.

| # | Camada | Pacote | O que é | Modelo no CT-10 |
|---|---|---|---|---|
| 1 | Entidade | `model` | Espelho da view: uma linha da view = um objeto | `ReceitaPorOrigemEntity` |
| 2 | Repository | `repository` | Interface que busca as linhas no banco. Você só **declara** o método; o Spring escreve o SQL pelo nome | `ReceitaPorOrigemRepository` |
| 3 | DTOs | `dto` | `record`s com o formato exato do JSON de resposta | `OrigemReceitaResponse`, `ReceitasResponse` |
| 4 | Service | `service` | A regra: resolve o ano, busca, trata "vazio", converte entidade → DTO e soma | `ReceitasOrigemService` |
| 5 | Controller | `controller` | Só recebe a requisição, chama o service e devolve `200` | `ReceitasOrigemController` |
| 6 | Testes | `fixture`, `service`, `controller` (em `src/test`) | Fixture que cria entidades + teste do service (Mockito) + teste do controller (`@WebMvcTest`) | `ReceitaPorOrigemFixture`, `ReceitasOrigemServiceTest`, `ReceitasOrigemControllerTest` |

**Caminho dos dados (igual em todas):**
```
GET /api/... → Controller → Service → AnoService.resolverAno(ano)
                                    → Repository.findBy...(ano) → List<Entidade>
                                    → converte cada entidade em DTO, soma o total
                         ← DTO de resposta ← JSON
```

**Quem conhece quem:**
- Controller conhece **só** o seu service.
- Service conhece o seu repository e o `AnoService`. Nunca o controller.
- Repository não conhece ninguém.
- O `ano` sempre passa pelo `AnoService` (é ele que dá 404 para ano inexistente). Não copie essa regra.

Ao terminar cada CT: `mvn test` verde, e teste no navegador ou no Swagger com o ano 2025, sem ano, com 1990 e com `abc`.

---

### CT-10 · Rota `GET /api/receitas?ano=` (de onde vem o dinheiro)
**Tipo:** feat · **Tamanho:** M · **View:** `receita_por_origem`

**Contexto:** é o lado esquerdo do Sankey. As origens são sempre 5, na ordem da coluna `ordem`.

> 🟨 **Situação:** a rota está no ar e testada (itens 2 a 5 prontos). **Falta o item 1:** hoje o `ReceitasOrigemService` descobre o ano chamando o `ResumoAnualService`, e não existe `AnoService`. Ao extrair o `AnoService`, o `definirAno` do `ReceitasOrigemService` vira `anoService.resolverAno(ano)` e os testes de "ano nulo" e "ano inexistente" passam para um `AnoServiceTest`.

**O que fazer:**
1. ⬜ `AnoService` (veja a dica acima). Depois, refatore o `ResumoAnualService` e o `ReceitasOrigemService` para usá-lo também.
2. **Entidade nova** `ReceitaPorOrigemEntity`, mapeando a view `receita_por_origem`:

   | Coluna na view | Tipo no banco | Campo na entidade |
   |---|---|---|
   | `id` | text | `@Id String id` (ex.: `"2025-1"`) |
   | `ano` | integer | `Integer ano` |
   | `bimestre` | integer | `Integer bimestre` |
   | `ordem` | integer | `Integer ordem` (1 a 5) |
   | `origem` | text | `String origem` (ex.: `"Transferências da União"`) |
   | `valor` | numeric | `BigDecimal valor` |
   | `percentual` | numeric | `BigDecimal percentual` |

   Como ficam os dados de 2025 (5 linhas = 5 entidades):

   | id | ano | ordem | origem | valor | percentual |
   |---|---|---|---|---|---|
   | 2025-1 | 2025 | 1 | Transferências da União | 83605601.13 | 60.74 |
   | 2025-2 | 2025 | 2 | Transferências do Estado | 12234785.34 | 8.89 |
   | 2025-3 | 2025 | 3 | Transferências de outras instituições públicas | 28714516.40 | 20.86 |
   | 2025-4 | 2025 | 4 | Impostos, taxas e contribuições de melhoria | 11113955.24 | 8.07 |
   | 2025-5 | 2025 | 5 | Outras receitas (rendimentos de aplicações e demais) | 1978666.54 | 1.44 |

3. **Repository novo** `ReceitaPorOrigemRepository`, com `List<ReceitaPorOrigemEntity> findByAnoOrderByOrdem(Integer ano)`.
4. **DTOs** no pacote `dto`:
   - `OrigemReceitaResponse(String origem, BigDecimal valor, BigDecimal percentual)`: **um item** da lista.
   - `ReceitasResponse(Integer ano, BigDecimal total, List<OrigemReceitaResponse> origens)`: a **resposta inteira**.
   - ⚠️ O campo `origens` **não existe na entidade**. Ele existe só no DTO. Quem monta essa lista é o service, convertendo cada uma das 5 entidades num `OrigemReceitaResponse`.
5. Service, controller e testes.

**Caminho dos dados:**
```
view (5 linhas) → repository (List com 5 entidades) → service (converte e soma) → ReceitasResponse → JSON
```

**Resposta esperada** (`GET /api/receitas?ano=2025`):
```json
{
  "ano": 2025,
  "total": 137647524.65,
  "origens": [
    { "origem": "Transferências da União",                              "valor": 83605601.13, "percentual": 60.74 },
    { "origem": "Transferências do Estado",                             "valor": 12234785.34, "percentual": 8.89 },
    { "origem": "Transferências de outras instituições públicas",       "valor": 28714516.40, "percentual": 20.86 },
    { "origem": "Impostos, taxas e contribuições de melhoria",          "valor": 11113955.24, "percentual": 8.07 },
    { "origem": "Outras receitas (rendimentos de aplicações e demais)", "valor": 1978666.54,  "percentual": 1.44 }
  ]
}
```

**De onde vem o texto de `origem`:** a própria view escreve o nome de cada grupo, usando os nomes oficiais das linhas do RREO Anexo 01 (migração `V5`). O site deve citar a fonte: *"RREO Anexo 1, declarado pela Prefeitura ao Tesouro Nacional (SICONFI)"*.

**De onde vem o `id` (`"2025-1"`):** é `ano` + `"-"` + `ordem` (1 a 5, o número da origem). **Não** é mês nem bimestre. A view calcula esse texto a cada consulta: ele não fica gravado em lugar nenhum.

**Regras de negócio:**
- **RN5** O `total` é a soma das origens, calculada no service com `BigDecimal`. Ele deve bater com a `receita` do `/api/resumo` do mesmo ano.

**Critérios de aceite:**
- [x] `GET /api/receitas?ano=2025` → `200` com o JSON acima
- [x] `GET /api/receitas` → `200` com o ano 2026
- [x] `GET /api/receitas?ano=1990` → `404` · `?ano=abc` → `400`
- [x] As origens vêm na ordem 1 a 5 (dica: `findByAnoOrderByOrdem(Integer ano)`)
- [ ] O `/api/resumo` continua funcionando depois da refatoração para o `AnoService` (os testes da CT-09 continuam verdes)

> 💡 **Somar `BigDecimal` com stream:** `lista.stream().map(Entidade::getValor).reduce(BigDecimal.ZERO, BigDecimal::add)`

---

### CT-11 · Rota `GET /api/despesas-por-area?ano=` (para onde vai o dinheiro)
**Tipo:** feat · **Tamanho:** M · **View:** `despesa_por_area`

**Contexto:** é o lado direito do Sankey. São 14 áreas (funções de governo), da maior para a menor.

**📁 Arquivos desta tarefa (nesta ordem):**

| # | Arquivo | O que vai dentro |
|---|---|---|
| 1 | `model/DespesaPorAreaEntity.java` | ✅ Já feito. Campos da tabela abaixo, com `@Entity`, `@Table(name = "despesa_por_area")`, `@Immutable` (do Hibernate), `@Getter` e `@NoArgsConstructor(access = PROTECTED)` |
| 2 | `repository/DespesaPorAreaRepository.java` | `interface ... extends JpaRepository<DespesaPorAreaEntity, String>` com **um** método: `List<DespesaPorAreaEntity> findByAnoOrderByValorDesc(Integer ano)` |
| 3 | `dto/AreaDespesaResponse.java` | `record AreaDespesaResponse(Integer codFuncao, String area, BigDecimal valor, BigDecimal percentual)`: **um item** da lista |
| 4 | `dto/DespesasPorAreaResponse.java` | `record DespesasPorAreaResponse(Integer ano, BigDecimal total, List<AreaDespesaResponse> areas)`: **a resposta inteira** |
| 5 | `service/DespesaPorAreaService.java` | Recebe pelo construtor o `DespesaPorAreaRepository` e o `AnoService`. Método público `DespesasPorAreaResponse buscarDespesasPorArea(Integer ano)` (passo a passo abaixo) |
| 6 | `controller/DespesaPorAreaController.java` | `@RestController` + `@RequestMapping("/api")`. Método com `@GetMapping("/despesas-por-area")` e `@RequestParam(required = false) Integer ano`, que devolve `ResponseEntity.ok(service.buscarDespesasPorArea(ano))` |
| 7 | `src/test/.../fixture/DespesaPorAreaFixture.java` | `umaArea(ano, codFuncao, area, valor, percentual)` e `areasDoAno(ano)` (pode ser com 3 áreas: Educação, Saúde, Administração) |
| 8 | `src/test/.../service/DespesaPorAreaServiceTest.java` | Mocka o repository e o `AnoService` |
| 9 | `src/test/.../controller/DespesaPorAreaControllerTest.java` | `@WebMvcTest(DespesaPorAreaController.class)` + `@MockitoBean DespesaPorAreaService` |

**Passo a passo do service (`buscarDespesasPorArea`):**
1. `Integer anoConsultado = anoService.resolverAno(ano);`
2. `List<DespesaPorAreaEntity> areas = repository.findByAnoOrderByValorDesc(anoConsultado);`
3. Se a lista vier vazia → `throw new RecursoNaoEncontradoException("Não há dados de despesas por área para o ano " + anoConsultado)`.
4. Converta cada entidade num `AreaDespesaResponse` (método privado `converterParaAreas`, igual ao `converterParaOrigens`).
5. Some os valores com `BigDecimal` (método privado `somarValores`).
6. `return new DespesasPorAreaResponse(anoConsultado, total, listaConvertida);`

**Testes mínimos:**

| Classe | Cenário | Espera |
|---|---|---|
| Service | ano 2025 com 3 áreas | ano 2025, 3 itens na ordem que o repository entregou |
| Service | total | soma dos valores (RN7) |
| Service | conversão | `codFuncao`, `area`, `valor` e `percentual` copiados certinho |
| Service | `AnoService` lança 404 | repassa a exceção e **não** chama o repository |
| Service | lista vazia | `RecursoNaoEncontradoException` com a mensagem do passo 3 |
| Controller | `?ano=2025` | `200` com `$.ano`, `$.total`, `$.areas[0].area` |
| Controller | sem ano | `200` e o service recebe `null` |
| Controller | service lança 404 | `404` no formato padrão |
| Controller | `?ano=abc` | `400` |

**Entidade nova** `DespesaPorAreaEntity` (view `despesa_por_area`, **uma linha por área**, 14 por ano):

| Coluna na view | Tipo | Campo na entidade |
|---|---|---|
| `id` | text | `@Id String id` (ex.: `"2025-12"`) |
| `ano` | integer | `Integer ano` |
| `bimestre` | integer | `Integer bimestre` |
| `cod_funcao` | integer | `Integer codFuncao` (12 = Educação, 10 = Saúde...) |
| `area` | text | `String area` |
| `valor` | numeric | `BigDecimal valor` |
| `percentual` | numeric | `BigDecimal percentual` |

**DTOs:** `AreaDespesaResponse(Integer codFuncao, String area, BigDecimal valor, BigDecimal percentual)` e `DespesasPorAreaResponse(Integer ano, BigDecimal total, List<AreaDespesaResponse> areas)`.

**Resposta esperada** (`GET /api/despesas-por-area?ano=2025`, resumida):
```json
{
  "ano": 2025,
  "total": 142685168.25,
  "areas": [
    { "codFuncao": 12, "area": "Educação",      "valor": 62063803.92, "percentual": 43.50 },
    { "codFuncao": 10, "area": "Saúde",         "valor": 24167894.78, "percentual": 16.94 },
    { "codFuncao": 4,  "area": "Administração", "valor": 21717067.28, "percentual": 15.22 }
  ]
}
```

**Regras de negócio:**
- **RN6** O valor é a despesa **liquidada** (serviço entregue), o mesmo critério do `saldo` no resumo.
- **RN7** O `total` deve bater com a `despesaLiquidada` do `/api/resumo` do mesmo ano.

**Critérios de aceite:**
- [ ] `GET /api/despesas-por-area?ano=2025` → `200`, com 14 áreas e Educação primeiro
- [ ] Ordenado por `valor` decrescente (dica: `findByAnoOrderByValorDesc`)
- [ ] Sem ano → 2026 · `?ano=1990` → `404` · `?ano=abc` → `400`
- [ ] Os percentuais somam 100,00

---

### CT-12 · Rota `GET /api/despesas-por-area/{codFuncao}/subareas?ano=` (detalhe ao clicar)
**Tipo:** feat · **Tamanho:** M · **View:** `despesa_por_subarea`

**Contexto:** quando o usuário clica em "Saúde" no gráfico, o site mostra no que a saúde gastou.

**📁 Arquivos desta tarefa (nesta ordem):**

| # | Arquivo | O que vai dentro |
|---|---|---|
| 1 | `model/DespesaPorSubareaEntity.java` | Campos da tabela abaixo, `@Table(name = "despesa_por_subarea")`, mesmas anotações do CT-11 |
| 2 | `repository/DespesaPorSubareaRepository.java` | `extends JpaRepository<DespesaPorSubareaEntity, String>` com `List<DespesaPorSubareaEntity> findByAnoAndCodFuncaoOrderByValorDesc(Integer ano, Integer codFuncao)` |
| 3 | `dto/SubareaDespesaResponse.java` | `record SubareaDespesaResponse(String subarea, BigDecimal valor, BigDecimal percentual)` |
| 4 | `dto/SubareasResponse.java` | `record SubareasResponse(Integer ano, Integer codFuncao, String area, BigDecimal total, List<SubareaDespesaResponse> subareas)` |
| 5 | `service/DespesaPorSubareaService.java` | Recebe o `DespesaPorSubareaRepository` e o `AnoService`. Método `SubareasResponse buscarSubareas(Integer codFuncao, Integer ano)` |
| 6 | **Não crie controller novo.** Acrescente um 2º método no `DespesaPorAreaController` (a URL começa com `/despesas-por-area`, então é o mesmo recurso) | `@GetMapping("/despesas-por-area/{codFuncao}/subareas")` com `@PathVariable Integer codFuncao` e `@RequestParam(required = false) Integer ano`. O controller passa a receber os **dois** services |
| 7 | `fixture/DespesaPorSubareaFixture.java` | `umaSubarea(...)` e `subareasDaSaude(ano)` |
| 8 | `service/DespesaPorSubareaServiceTest.java` | Mocka o repository e o `AnoService` |
| 9 | `controller/DespesaPorAreaControllerTest.java` | Acrescente um `@Nested` novo para a rota de subáreas e um `@MockitoBean` para o novo service |

**Passo a passo do service (`buscarSubareas`):**
1. `anoService.resolverAno(ano)`.
2. `repository.findByAnoAndCodFuncaoOrderByValorDesc(anoConsultado, codFuncao)`.
3. Lista vazia → `RecursoNaoEncontradoException("Não há despesas da área " + codFuncao + " em " + anoConsultado)` (RN10).
4. Some os valores → `total` da área.
5. Converta cada entidade, **calculando** o percentual: `valor × 100 ÷ total` com 2 casas (RN8; veja a dica no fim).
6. O nome da área (`"Saúde"`) é igual em todas as linhas: pegue da primeira (`subareas.get(0).getArea()`).
7. `return new SubareasResponse(anoConsultado, codFuncao, area, total, lista);`

**Testes mínimos:** os mesmos do CT-11, mais: percentual calculado (ex.: 25 de 100 → `25.00`), área inexistente → 404 com a mensagem da RN10, e `/despesas-por-area/abc/subareas` → `400`.

**Entidade nova** `DespesaPorSubareaEntity` (view `despesa_por_subarea`, **uma linha por subárea**):

| Coluna na view | Tipo | Campo na entidade |
|---|---|---|
| `id` | text | `@Id String id` |
| `ano` | integer | `Integer ano` |
| `bimestre` | integer | `Integer bimestre` |
| `cod_funcao` | integer | `Integer codFuncao` (a área "dona" da subárea) |
| `area` | text | `String area` |
| `subarea` | text | `String subarea` |
| `valor` | numeric | `BigDecimal valor` |

⚠️ Esta view **não tem** a coluna `percentual`. O DTO tem, e o service calcula (RN8).

**Repository:** `findByAnoAndCodFuncaoOrderByValorDesc(Integer ano, Integer codFuncao)`.

**DTOs:** `SubareaDespesaResponse(String subarea, BigDecimal valor, BigDecimal percentual)` e `SubareasResponse(Integer ano, Integer codFuncao, String area, BigDecimal total, List<SubareaDespesaResponse> subareas)`.

**Resposta esperada** (`GET /api/despesas-por-area/10/subareas?ano=2025`):
```json
{
  "ano": 2025,
  "codFuncao": 10,
  "area": "Saúde",
  "total": 24167894.78,
  "subareas": [
    { "subarea": "Atenção Básica",                        "valor": 11839238.96, "percentual": 48.99 },
    { "subarea": "Assistência Hospitalar e Ambulatorial", "valor": 6499443.97,  "percentual": 26.89 },
    { "subarea": "Administração Geral",                   "valor": 4912588.85,  "percentual": 20.33 },
    { "subarea": "Vigilância Epidemiológica",             "valor": 507869.81,   "percentual": 2.10 },
    { "subarea": "Demais Subfunções",                     "valor": 384849.19,   "percentual": 1.59 },
    { "subarea": "Suporte Profilático e Terapêutico",     "valor": 23904.00,    "percentual": 0.10 }
  ]
}
```

**Regras de negócio:**
- **RN8** O `percentual` é em relação ao total **da área**, não da prefeitura. A view não traz esse percentual: calcule no service.
- **RN9** O `codFuncao` vai no **caminho** (`@PathVariable`) porque identifica um recurso. O `ano` continua sendo filtro (`@RequestParam`). Isso segue a R3.3.
- **RN10** Área que não existe naquele ano → `404` com a mensagem `"Não há despesas da área 99 em 2025"`.

**Critérios de aceite:**
- [ ] `GET /api/despesas-por-area/10/subareas?ano=2025` → `200` com o JSON acima
- [ ] `GET /api/despesas-por-area/99/subareas?ano=2025` → `404` no formato padrão
- [ ] `GET /api/despesas-por-area/abc/subareas` → `400`
- [ ] A soma das subáreas é igual ao valor da área no CT-11 (24.167.894,78 para Saúde em 2025)

> 💡 **Percentual com `BigDecimal`:** `valor.multiply(CEM).divide(total, 2, RoundingMode.HALF_UP)`. Sem o `RoundingMode`, a divisão de uma dízima lança `ArithmeticException`. Guarde o `CEM` como constante (R2.2).

---

### CT-13 · Rota `GET /api/fluxo?ano=` (dados prontos para o Sankey)
**Tipo:** feat · **Tamanho:** G · **Pacotes:** `dto`, `service`, `controller`

**Contexto:** bibliotecas de gráfico Sankey (D3, ECharts, Google Charts) esperam **nós** e **ligações**. Esta rota entrega os dados nesse formato, para o front-end só desenhar.

**📁 Arquivos desta tarefa (nesta ordem):**

Esta é diferente: **não tem entidade nem repository**. Ela monta a resposta usando o que o CT-10 e o CT-11 já entregam.

| # | Arquivo | O que vai dentro |
|---|---|---|
| 1 | `dto/NoResponse.java` | `record NoResponse(String id, String nome)` |
| 2 | `dto/LigacaoResponse.java` | `record LigacaoResponse(String origem, String destino, BigDecimal valor)` |
| 3 | `dto/FluxoResponse.java` | `record FluxoResponse(Integer ano, BigDecimal receita, BigDecimal despesa, BigDecimal saldo, List<NoResponse> nos, List<LigacaoResponse> ligacoes)` |
| 4 | `service/FluxoService.java` | Recebe o `ReceitasOrigemService` e o `DespesaPorAreaService` (os services, **não** os repositories). Método `FluxoResponse montarFluxo(Integer ano)` |
| 5 | `controller/FluxoController.java` | `@GetMapping("/fluxo")` com `@RequestParam(required = false) Integer ano` |
| 6 | `service/FluxoServiceTest.java` | Mocka os dois services e devolve DTOs prontos (`new ReceitasResponse(...)`, `new DespesasPorAreaResponse(...)`). Não precisa de fixture de entidade |
| 7 | `controller/FluxoControllerTest.java` | `@WebMvcTest(FluxoController.class)` |

**Passo a passo do service (`montarFluxo`):**
1. `ReceitasResponse receitas = receitasOrigemService.buscarReceitasPorOrigem(ano);`
2. `DespesasPorAreaResponse despesas = despesaPorAreaService.buscarDespesasPorArea(receitas.ano());` (use o ano que já foi resolvido).
3. `saldo = receitas.total() - despesas.total()`.
4. Nós: um `origem-N` para cada origem (N = posição 1 a 5), o nó `prefeitura` e um `area-COD` para cada área.
5. Ligações: cada origem → `prefeitura`; `prefeitura` → cada área.
6. Balanço (RN12): saldo negativo → nó e ligação `deficit` → `prefeitura`; saldo positivo → nó e ligação `prefeitura` → `superavit`; zero → nada.
7. Pule ligações com valor zero (RN13).

Dica: quebre em métodos privados (`montarNos`, `montarLigacoes`, `adicionarBalanco`). Fica mais fácil de ler e de testar.

**Resposta esperada** (`GET /api/fluxo?ano=2025`, resumida):
```json
{
  "ano": 2025,
  "receita": 137647524.65,
  "despesa": 142685168.25,
  "saldo": -5037643.60,
  "nos": [
    { "id": "origem-1",   "nome": "Transferências da União" },
    { "id": "deficit",    "nome": "Gasto acima da receita" },
    { "id": "prefeitura", "nome": "Prefeitura de Conde" },
    { "id": "area-12",    "nome": "Educação" }
  ],
  "ligacoes": [
    { "origem": "origem-1",   "destino": "prefeitura", "valor": 83605601.13 },
    { "origem": "deficit",    "destino": "prefeitura", "valor": 5037643.60 },
    { "origem": "prefeitura", "destino": "area-12",    "valor": 62063803.92 }
  ]
}
```

**Regras de negócio:**
- **RN11** O fluxo tem 3 colunas: **origens → "prefeitura" → áreas**.
- **RN12 (balanço):** num Sankey, o que entra no nó do meio precisa ser igual ao que sai.
  - Se a despesa for **maior** que a receita, crie a origem `deficit` ("Gasto acima da receita") com a diferença.
  - Se a receita for **maior**, crie o destino `superavit` ("Sobra do ano") com a diferença.
  - Se forem iguais, não crie nenhum dos dois.
- **RN13** Ligações com valor zero não entram.

**Critérios de aceite:**
- [ ] O `FluxoService` **reaproveita** os services do CT-10 e do CT-11, sem acessar repository direto. Um service chamando outro é permitido; o controller chamando repository, não (R1.2).
- [ ] Em 2025 (déficit), aparece a origem `deficit` com 5.037.643,60
- [ ] Teste de unidade cobrindo os 3 casos da RN12: déficit, superávit e empate
- [ ] Soma das ligações que **entram** em `prefeitura` = soma das que **saem**

---

### CT-14 · Rota `GET /api/pessoal?ano=` (gasto com pessoal x limites da LRF)
**Tipo:** feat · **Tamanho:** M · **View:** `pessoal_lrf`

**Contexto:** a Lei de Responsabilidade Fiscal limita o gasto com pessoal do Executivo municipal a **54%** da Receita Corrente Líquida. Também existem os limites de alerta (48,6%) e prudencial (51,3%). O site mostra um gráfico de linha com o histórico por quadrimestre.

**📁 Arquivos desta tarefa (nesta ordem):**

| # | Arquivo | O que vai dentro |
|---|---|---|
| 1 | `model/PessoalLrfEntity.java` | Campos da tabela abaixo, `@Table(name = "pessoal_lrf")`, mesmas anotações do CT-11 |
| 2 | `repository/PessoalLrfRepository.java` | `extends JpaRepository<PessoalLrfEntity, String>` com **dois** métodos: `findAllByOrderByAnoAscQuadrimestreAsc()` e `findByAnoOrderByQuadrimestre(Integer ano)` |
| 3 | `dto/PessoalResponse.java` | `record` com os campos da entidade, **menos o `id`** |
| 4 | `service/PessoalService.java` | Recebe o `PessoalLrfRepository` e o `AnoService`. Método `List<PessoalResponse> buscarPessoal(Integer ano)` |
| 5 | `controller/PessoalController.java` | `@GetMapping("/pessoal")`, devolve `ResponseEntity<List<PessoalResponse>>` |
| 6 | `fixture/PessoalLrfFixture.java` + `service/PessoalServiceTest.java` + `controller/PessoalControllerTest.java` | Mesmo padrão dos anteriores |

**Passo a passo do service (`buscarPessoal`):** atenção, aqui a regra do ano é **diferente** (RN14).
1. Se `ano == null` → `findAllByOrderByAnoAscQuadrimestreAsc()` (série inteira). **Não** chame o `AnoService` nesse caso.
2. Se `ano != null` → `anoService.resolverAno(ano)` (para dar 404 em ano inexistente) e depois `findByAnoOrderByQuadrimestre(ano)`.
3. Converta cada entidade em `PessoalResponse` e devolva a lista.

**Entidade nova** `PessoalLrfEntity` (view `pessoal_lrf`, **uma linha por quadrimestre**: 3 por ano fechado):

| Coluna na view | Tipo | Campo na entidade |
|---|---|---|
| `id` | text | `@Id String id` (ex.: `"2025-3"`) |
| `ano` | integer | `Integer ano` |
| `quadrimestre` | integer | `Integer quadrimestre` (1, 2 ou 3) |
| `rcl_ajustada` | numeric | `BigDecimal rclAjustada` |
| `despesa_pessoal` | numeric | `BigDecimal despesaPessoal` |
| `percentual` | numeric | `BigDecimal percentual` |
| `limite_alerta` | numeric | `BigDecimal limiteAlerta` |
| `limite_prudencial` | numeric | `BigDecimal limitePrudencial` |
| `limite_maximo` | numeric | `BigDecimal limiteMaximo` |
| `situacao` | text | `String situacao` |

**DTO:** `PessoalResponse` com os mesmos campos, **sem o `id`**. A rota devolve `List<PessoalResponse>`.

**Resposta esperada** (`GET /api/pessoal`, resumida):
```json
[
  { "ano": 2023, "quadrimestre": 1, "rclAjustada": 94423786.44, "despesaPessoal": 56090958.98,
    "percentual": 59.40, "limiteAlerta": 48.60, "limitePrudencial": 51.30, "limiteMaximo": 54.00,
    "situacao": "Acima do limite máximo" },
  { "ano": 2024, "quadrimestre": 2, "...": "...", "percentual": 46.75, "situacao": "Dentro dos limites" }
]
```

**Regras de negócio:**
- **RN14** Esta rota é uma **série histórica**:
  - Sem `ano`, devolve **todos** os quadrimestres (11 hoje), e não só o ano mais recente. É uma exceção à RN4, documentada aqui.
  - Com `?ano=2025`, devolve só os 3 quadrimestres de 2025.
  - Ano inexistente → `404`.
- **RN15** Ordenado por ano e quadrimestre, do mais antigo para o mais novo.

**Critérios de aceite:**
- [ ] `GET /api/pessoal` → `200`, com 11 itens e 2023-1 primeiro
- [ ] `GET /api/pessoal?ano=2025` → 3 itens · `?ano=1990` → `404`
- [ ] Dinheiro e percentuais em `BigDecimal` (R2.3)
- [ ] Dica: `findAllByOrderByAnoAscQuadrimestreAsc()` e `findByAnoOrderByQuadrimestre(Integer ano)`

---

### CT-15 · Configurar CORS para o front-end
**Tipo:** chore · **Tamanho:** P · **Pacote:** `config`

> 🚫 **Cancelada: não é mais necessária.** O site chama a API pelo **mesmo endereço** dele (`/api/...`): na Netlify, o `_redirects` repassa para a VPS; na VPS, o Caddy repassa para a API; e no `npm run dev`, o proxy do Vite faz o mesmo. Como o navegador nunca chama outra origem, o CORS não entra em jogo. A descrição abaixo fica só como estudo.

**Contexto:** o front-end vai rodar em outro endereço (por exemplo `http://localhost:5173`, no Vite). Por segurança, o navegador bloqueia chamadas para outra origem, a não ser que a API autorize. Essa autorização é o **CORS**.

**O que fazer:**
1. Uma classe `CorsConfig implements WebMvcConfigurer` com `addCorsMappings`.
2. A origem permitida vem de uma propriedade, não fica no código. Peça ao Claude a propriedade `app.cors.origens-permitidas` no `application.properties` e no `.env`.

**Critérios de aceite:**
- [ ] Libera só `/api/**`, só o método `GET` e só a origem configurada (nada de `*`)
- [ ] `curl -H "Origin: http://localhost:5173" -I http://localhost:8080/api/anos` → resposta com `Access-Control-Allow-Origin: http://localhost:5173`
- [ ] Com `Origin: http://site-malicioso.com` → **sem** esse cabeçalho
- [ ] Teste com `MockMvc` cobrindo os dois casos acima

---

## 📋 Quadro

| ID | Tarefa | Status |
|---|---|---|
| CT-01 | Repositório Git | ✅ Pronto |
| CT-02 | Entidade `ResumoAnual` | ✅ Pronto |
| CT-03 | `ResumoAnualRepository` | ✅ Pronto |
| CT-04 | `ResumoService` | ✅ Pronto |
| CT-05 | `GET /api/resumo?ano=` | ✅ Pronto |
| CT-06 | Ano opcional | ✅ Pronto |
| CT-07 | `GET /api/anos` | ✅ Pronto |
| CT-08 | Tratamento global de erros | ✅ Pronto |
| CT-09 | Testes | ✅ Pronto |
| CT-10 | `GET /api/receitas` | 🟨 Em andamento (falta o `AnoService`) |
| CT-11 | `GET /api/despesas-por-area` | ⬜ A fazer |
| CT-12 | `GET /api/despesas-por-area/{codFuncao}/subareas` | ⬜ A fazer |
| CT-13 | `GET /api/fluxo` (Sankey) | ⬜ A fazer |
| CT-14 | `GET /api/pessoal` | ⬜ A fazer |
| CT-15 | CORS | 🚫 Cancelada (proxy no mesmo endereço) |

Legenda: ⬜ A fazer · 🟨 Em andamento · 🟦 Em revisão · ✅ Pronto · 🚫 Cancelada
