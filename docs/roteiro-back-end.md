# Roteiro do back-end: o que falta e em que ordem

> **Situação em 29/11/2026:** este roteiro foi concluído. As Partes A a F estão implementadas no back-end (branch `edu-back-final`) e o site já usa as rotas; o contrato atualizado está em `docs/contrato-api.md`.

Exercício guiado para terminar o back-end (Spring Boot, feito sem IA). Cada endpoint tem **entrada**, **saída**, **erros** e **regras**; o código é seu. Este roteiro detalha as Partes A, B e C. As Partes D, E e F estão só resumidas no fim e serão detalhadas no próximo pedido.

Complementa `docs/planejamento-back-end.md` (visão geral, SQL e consultas) e `docs/contrato-api.md` (o que o site já usa).

## Convenções (valem para tudo)

- Todas as rotas exigem token (`Authorization: Bearer`), **exceto** `POST /auth/login` e `GET /uploads/**`. Sem token: `401`.
- Erros no mesmo formato de hoje, sempre em português:

| Situação | Status | Corpo |
| --- | --- | --- |
| Campo inválido ou faltando | `400` | `{ "erros": { "campo": "mensagem" } }` |
| Registro não encontrado | `404` | `{ "erro": "Produto não encontrado." }` |
| Conflito (código repetido, estoque insuficiente) | `409` | `{ "erros": { "campo": "mensagem" } }` |

- Dinheiro em `BigDecimal` com 2 casas, nunca `double`. Datas em ISO (`2026-09-25` ou `2026-09-25T14:30:00`).
- O usuário logado vem de `authentication.getPrincipal()` (um `Integer`), **nunca** do corpo da requisição.
- Texto recebido: `trim()` antes de validar e de gravar.

## Mapa da jornada

| Parte | O que é | Tamanho | Fica pronto quando |
| --- | --- | --- | --- |
| **A** | Produtos: cadastrar, editar, excluir, faixa própria, histórico de cadastro | Médio | `POST/PUT/DELETE /produtos` e `GET /produtos/cadastros` passam nos testes |
| **B** | Imagens: enviar e exibir a foto do produto | Pequeno | `POST /imagens` grava e `GET /uploads/...` abre sem token |
| **C** | Estoque: entrada, saída e movimentações | Médio | duas saídas simultâneas nunca deixam o estoque negativo |
| **D** | Vendas e carrinho (a maior parte) | Grande | finalizar venda baixa o estoque e gera o número |
| **E** | Histórico e dashboard sobre as vendas novas | Médio | dashboard bate com o total das vendas |
| **F** | Fechamento: banco, Swagger, testes, README | Pequeno | roda do zero num banco vazio |

Depois das Partes A a C o site já consegue ligar Catálogo, Entrada e Saída. Depois da D, o Carrinho e as vendas.

---

# Parte A — Produtos

Hoje existe só `GET /produtos` e `GET /produtos/{id}`. Falta a escrita.

## A.1 O que mudar no modelo

**Entidade `Produto`** (já tem `descricao`, `foto`, `qtdEstoque`, `codigo1..4`, `categoria`, os 3 valores, `ativo`, `dataCadastro`). Acrescentar a **faixa própria**: quatro colunas `faixaBom`, `faixaMedio`, `faixaRuim`, `faixaCritico` (`Integer`, **nulas**). Regra: ou as quatro são nulas (o produto usa a faixa da categoria) ou as quatro têm valor. Não precisa de coluna `usaFaixaCategoria`: "tudo nulo" já quer dizer isso.

**Nova entidade `ProdutoCadastro`** (o que alimenta a aba "Cadastro de Produtos" do histórico), gravada uma vez quando o produto nasce e nunca mais alterada:

| Campo | Tipo | Conteúdo |
| --- | --- | --- |
| `id` | `Integer` | gerado |
| `produtoId` | `Integer` | id do produto, **sem chave estrangeira** (o histórico sobrevive à exclusão) |
| `nome` | `String` | a `descricao` do produto no momento |
| `categoria` | `String` | nome da categoria no momento |
| `quantidadeInicial` | `Integer` | quantidade informada no cadastro |
| `valor` | `BigDecimal` | `precoConsumidor` |
| `lucro` | `BigDecimal` | `precoConsumidor − valorCompra` |
| `data` | `LocalDate` | dia do cadastro |

Com `ProdutoCadastroRepository` (`findAllByOrderByIdAsc`).

**`ProdutoResponseDto`:** `faixaPropria` passa a vir preenchida (`{ bom, medio, ruim, critico }`) quando as quatro colunas existem, senão `null`. Ajuste no `ProdutoMapper`.

## A.2 `POST /produtos`: cadastrar

**Entrada**

```json
{
  "descricao": "Soquete Lâmpada H7",
  "codigos": ["SQ-001", "H7-UNIV"],
  "categoriaId": 2,
  "imagem": "/uploads/produtos/3f2a9c.png",
  "valorCompra": 6.50,
  "precoEmpresa": 10.10,
  "precoConsumidor": 12.50,
  "quantidade": 50,
  "faixaPropria": { "bom": 30, "medio": 20, "ruim": 10, "critico": 0 }
}
```

`imagem` e `faixaPropria` são opcionais (`null` ou ausentes). Todo o resto é obrigatório.

**Saída `201`:** o produto, no mesmo formato do `GET /produtos` (com `id` e `faixaPropria`).

**Validação (`400`, uma mensagem por campo)**

| Campo | Regra | Mensagem sugerida |
| --- | --- | --- |
| `descricao` | não vazia | "Informe o nome do produto." |
| `codigos` | de 1 a 4 itens, nenhum vazio | "Informe de 1 a 4 códigos." |
| `categoriaId` | obrigatório e a categoria tem de existir | "Escolha uma categoria." / "Categoria não encontrada." |
| `valorCompra`, `precoEmpresa`, `precoConsumidor` | obrigatórios, ≥ 0, no máximo 2 casas | "Informe um valor válido." |
| `quantidade` | obrigatória, inteiro ≥ 0 | "Informe a quantidade." |
| `imagem` | vazia, ou começa com `/uploads/produtos/` (nunca uma URL externa) | "Imagem inválida." |
| `faixaPropria` | se vier, os 4 níveis inteiros ≥ 0 e `bom ≥ medio ≥ ruim ≥ critico` | erro em `faixaPropria.bom`, `.medio`, `.ruim` (igual ao da categoria) |

**Conflito (`409`):** `{ "erros": { "codigos": "Este código já está em uso." } }` quando algum código:

- se repete dentro do próprio produto (sem diferenciar maiúsculas); ou
- já existe em **qualquer das 4 colunas** de outro produto **ativo** (sem diferenciar maiúsculas).

**Regras**

- Os códigos vão para `codigo1..4` na ordem recebida; as colunas que sobram ficam `null`. O primeiro é o principal.
- `ativo = true` e `dataCadastro` automática.
- Na **mesma transação**, grava o `ProdutoCadastro` (valores da tabela acima).
- O nome do produto **não** precisa ser único (o site não exige).

**Pistas**

- Conferir código repetido: uma consulta JPQL que compara `LOWER(p.codigo1)`, `...2`, `...3` e `...4` com o código, só entre `ativo = true` e `id <> :idDoProdutoEditado`. No cadastro, passe `-1` (ou use `0`) como id ignorado.
- Faixa própria: reaproveite o `CriteriosDto` da categoria e o mesmo método que confere a ordem dos níveis.

## A.3 `PUT /produtos/{id}`: editar

**Entrada:** a mesma do `POST`, **sem** `quantidade` (se vier, é ignorada: o estoque só muda por entrada, saída e venda).

**Saída `200`:** o produto atualizado.

**Erros:** os mesmos do `POST`, mais `404` se o produto não existir ou estiver inativo.

**Regras**

- Na conferência de código repetido, o próprio produto não conta.
- Mudar categoria, valores ou faixa própria **não** cria novo `ProdutoCadastro` e não mexe em vendas antigas (elas guardam o preço da época).
- Carregue o produto existente e mude campo a campo (como no `ClienteService.atualizar`); não crie um objeto novo, para não perder `dataCadastro` nem `qtdEstoque`.
- Mandar `faixaPropria: null` **remove** a faixa própria (volta a usar a da categoria): as quatro colunas ficam `null`.

## A.4 `DELETE /produtos/{id}`: excluir

**Entrada:** nenhuma. **Saída:** `204`. **Erro:** `404`.

**Regra (decisão do projeto):** se o produto **nunca** teve movimentação de estoque nem venda, apaga de verdade. Se já teve, **só desativa** (`ativo = false`), para o histórico continuar válido. De qualquer forma ele some do `GET /produtos` e os códigos dele ficam livres para reuso. Por enquanto, como ainda não há vendas, a conferência de "tem histórico" olha só `MovimentacaoEstoque` (na Parte D você acrescenta `ItemVenda`).

## A.5 `GET /produtos/cadastros`: histórico de cadastro

**Entrada:** nenhuma.

**Saída `200`** (ordem de cadastro):

```json
[
  { "id": 1, "produtoId": 9, "nome": "Soquete Lâmpada H7", "categoria": "Soquetes",
    "quantidadeInicial": 50, "valor": 12.50, "lucro": 6.00, "data": "2026-09-25" }
]
```

Cuidado com a rota: `/produtos/cadastros` não pode ser capturada por `/produtos/{id}` (a rota literal vence no Spring, mas teste).

## A.6 Dashboard acompanha a faixa própria

Quando existe faixa própria, o nível do produto (Bom, Médio, Ruim, Crítico) usa **ela** e não a da categoria. A consulta `estoqueResumo` do `ProdutoRepository` hoje só olha a categoria. Troque `c.nivelBom` por `COALESCE(p.faixaBom, c.nivelBom)` (e igual para `Medio`, `Ruim`) para a contagem do dashboard continuar batendo com o que o site calcula.

## A.7 Ordem de trabalho da Parte A

1. Colunas da faixa própria no `Produto` e ajuste do `ProdutoMapper` (`GET` já devolve a faixa).
2. `ProdutoCadastro` + repository.
3. `ProdutoRequestDto` (com `@Valid`, mensagens em português) e a regra dos códigos no `ProdutoService`.
4. `POST /produtos`, com o `ProdutoCadastro` na mesma transação (`@Transactional`).
5. `PUT /produtos/{id}`.
6. `DELETE /produtos/{id}`.
7. `GET /produtos/cadastros`.
8. `estoqueResumo` com `COALESCE`.
9. Testes no Postman (lista abaixo).

## A.8 Testes da Parte A

- Cadastro válido → `201`, aparece em `GET /produtos` e em `GET /produtos/cadastros` com `lucro` certo.
- Sem `descricao`, `codigos` vazio, 5 códigos, valor negativo, quantidade negativa, categoria inexistente → `400` no campo certo.
- Código repetido na 3ª coluna de outro produto → `409`; mesmo código com outra caixa (`sq-001`) → `409`; código repetido dentro do próprio produto → `409`.
- `PUT` mantendo os próprios códigos → `200` (não conflita consigo); `PUT` com quantidade no corpo → quantidade não muda.
- Produto com faixa própria: o `estado` calculado no site e a contagem do dashboard concordam.
- `DELETE` de produto sem histórico → some de verdade; com movimentação (depois da Parte C) → só `ativo = false`; o código volta a poder ser usado.
- Todas as rotas sem token → `401`.

---

# Parte B — Imagens

## B.1 `POST /imagens`: enviar a foto

**Entrada:** `multipart/form-data`, um campo chamado `arquivo`.

**Saída `201`:** `{ "url": "/uploads/produtos/3f2a9c1e-....png" }`.

**Erros (`400`):** `{ "erros": { "arquivo": "mensagem" } }`

| Situação | Mensagem |
| --- | --- |
| campo `arquivo` ausente ou vazio | "Envie uma imagem." |
| tipo que não é `image/jpeg`, `image/png` ou `image/webp` (ou extensão fora de `.jpg/.jpeg/.png/.webp`) | "Escolha uma imagem JPG, PNG ou WebP." |
| maior que 2 MB | "A imagem deve ter no máximo 2 MB." |

**Regras**

- Salva em uma pasta configurada pela variável de ambiente `UPLOADS_DIR` (padrão `./uploads`), dentro de `produtos/`, com nome `UUID + extensão`. **Nunca** use o nome enviado pelo usuário.
- Limite no `application.properties`: `spring.servlet.multipart.max-file-size=2MB` e `max-request-size=3MB`. Arquivo grande demais lança `MaxUploadSizeExceededException` **antes** do seu controller; trate no `TratadorDeExcecoes` e devolva o `400` acima.
- Coloque a pasta de uploads no `.gitignore`.

## B.2 `GET /uploads/**`: exibir a foto

**Entrada:** o caminho devolvido (`/uploads/produtos/<uuid>.png`). **Saída:** o arquivo, com o tipo certo.

**Regras**

- **Sem token.** A tag `<img>` do navegador não manda o cabeçalho `Authorization`. Libere `GET /uploads/**` com `permitAll` no `SecurityConfig`; o nome aleatório impede adivinhar.
- Configure com um `WebMvcConfigurer` (`addResourceHandlers`) apontando para `file:<UPLOADS_DIR>/`.
- Libere a origem do site em CORS se ainda não estiver.

## B.3 Ordem e testes

1. `UPLOADS_DIR` no `.env` e no `application.properties`; propriedades de tamanho.
2. Serviço de gravação (`ArmazenamentoImagem`, uma interface com uma implementação em disco: assim, depois, troca por nuvem sem mudar a rota).
3. `POST /imagens` e tratamento dos erros.
4. `GET /uploads/**` público.
5. Testes: PNG de 100 KB → `201` e a URL abre no navegador **sem token**; arquivo de 3 MB → `400`; um `.pdf` → `400`; sem o campo → `400`; criar produto com `imagem` apontando para a URL devolvida → `201`; com `https://exemplo.com/x.png` → `400`.

---

# Parte C — Estoque

## C.1 O que mudar no modelo

**`MovimentacaoEstoque`** (hoje com `tipoMovimentacao` em texto):

| Campo | Tipo | Observação |
| --- | --- | --- |
| `id` | `Integer` | gerado |
| `tipo` | enum `TipoMovimentacao` (`ENTRADA`, `SAIDA`) | `@Enumerated(EnumType.STRING)` |
| `quantidade` | `Integer` | > 0 |
| `quantidadeAntes`, `quantidadeDepois` | `Integer` | estoque antes e depois |
| `justificativa` | `String` | obrigatória na saída; `null` na entrada |
| `nomeProduto`, `categoriaNome` | `String` | nome e categoria **da época** |
| `dataHora` | `LocalDateTime` | agora |
| `produto` | `@ManyToOne` | obrigatório (produto com movimentação nunca é apagado de verdade) |
| `usuario` | `@ManyToOne` | **opcional** (`nullable`), para excluir conta não ser bloqueado |

Excluir uma conta (`DELETE /usuarios/me`) passa a precisar de um passo a mais no `UsuarioService`: antes de apagar o usuário, anular `usuario` nas movimentações dele com um `UPDATE ... SET m.usuario = null WHERE m.usuario.id = :id` (mesma técnica do `desvincularCliente`). Faça o mesmo com `Venda` na Parte D.

**`ProdutoRepository`:** um método de leitura **com trava** para o produto, `@Lock(LockModeType.PESSIMISTIC_WRITE)` em um `findById`, para duas saídas ao mesmo tempo não passarem do estoque.

## C.2 `POST /produtos/{id}/entradas`: dar entrada

**Entrada:** `{ "quantidade": 30 }`

**Saída `200`:** o produto já com o estoque novo (mesmo formato de `GET /produtos`).

**Erros**

- `400` `{ "erros": { "quantidade": "Informe uma quantidade maior que zero." } }` (ausente, zero, negativa ou não inteira).
- `404` produto inexistente ou inativo.

**Regras:** soma à quantidade e grava uma `MovimentacaoEstoque` `ENTRADA` com antes, depois, nome e categoria da época e o usuário logado. Tudo na mesma transação.

## C.3 `POST /produtos/{id}/saidas`: dar baixa

**Entrada:** `{ "quantidade": 3, "justificativa": "Peça com defeito de fábrica" }`

**Saída `200`:** o produto com o estoque novo.

**Erros**

- `400` `quantidade` (mesma mensagem da entrada) e/ou `justificativa` ("Informe uma justificativa.", em branco ou ausente). Se os dois estiverem errados, devolve os dois no mesmo corpo.
- `409` `{ "erros": { "quantidade": "A quantidade não pode ser maior que o estoque disponível." } }`.
- `404` produto inexistente ou inativo.

**Regras:** trava o produto, confere o estoque **depois** de travar, subtrai e grava a movimentação `SAIDA` com a justificativa. O estoque nunca fica negativo, nem com duas requisições ao mesmo tempo.

## C.4 `GET /movimentacoes`: histórico de entradas e saídas

**Entrada:** parâmetro opcional `tipo` (`ENTRADA` ou `SAIDA`). Sem `tipo`, devolve todas.

**Saída `200`** (mais recentes primeiro):

```json
[
  { "id": 12, "produtoId": 9, "nome": "Soquete Pingo T10", "categoria": "Soquetes",
    "quantidadeAntes": 26, "quantidadeDepois": 56, "quantidade": 30,
    "justificativa": null, "data": "2026-09-25" }
]
```

**Erro:** `400` se `tipo` não for `ENTRADA` nem `SAIDA` (o Spring devolve `MethodArgumentTypeMismatchException`; trate no `TratadorDeExcecoes` ou valide no controller).

## C.5 Ordem de trabalho da Parte C

1. Enum e novos campos da `MovimentacaoEstoque`; recriar o banco (ou apagar a tabela antiga) e ajustar o `data.sql`.
2. `ProdutoRepository` com a consulta travada.
3. `MovimentacaoEstoqueRepository` e `MovimentacaoMapper`.
4. `EstoqueService.registrarEntrada(produtoId, quantidade, usuarioId)` e `registrarSaida(...)`, ambos `@Transactional`.
5. As duas rotas (no `ProdutoController` ou em um `EstoqueController`; leia o usuário com `Authentication`).
6. `GET /movimentacoes`.
7. Anular o usuário nas movimentações ao excluir a conta.
8. Testes.

## C.6 Testes da Parte C

- Entrada de 30 em um produto com 26 → `quantidadeDepois = 56` e o `estado` muda se cruzar a faixa.
- Entrada com `0`, `-1` e sem corpo → `400`.
- Saída maior que o estoque → `409` e **nada** muda; saída sem justificativa → `400`.
- **Duas saídas ao mesmo tempo** (Runner do Postman com iterações ou dois scripts) em um produto com 5 unidades, cada uma pedindo 4 → só uma passa, a outra recebe `409`, estoque final 1.
- `GET /movimentacoes?tipo=SAIDA` só traz saídas; `tipo=XYZ` → `400`.
- Excluir a conta de quem fez movimentações → `204` e as movimentações continuam (com `usuario` nulo).

---

# Partes D, E e F (resumo; detalhe no próximo pedido)

## Parte D — Vendas e carrinho

Começa trocando o modelo (`Venda` com `status`, datas e `clienteNome`; `ItemVenda` com preço pelo tipo do cliente, desconto e dados da época; remover `Carrinho` e `ItemCarrinho`; nova `SequenciaVenda`) e termina em `POST /vendas/{id}/finalizar`. Rotas previstas:

| Rota | Para que serve |
| --- | --- |
| `POST /vendas` | abrir um carrinho (cliente opcional) |
| `GET /vendas?status=ABERTA` ou `FINALIZADA`, `GET /vendas/{id}` | listar e ler |
| `PUT /vendas/{id}` | trocar o cliente do carrinho |
| `POST /vendas/{id}/itens`, `PUT .../itens/{produtoId}`, `DELETE .../itens/{produtoId}` | adicionar, alterar quantidade e desconto, tirar item |
| `DELETE /vendas/{id}` | descartar carrinho aberto |
| `POST /vendas/{id}/finalizar` | baixar o estoque, gerar o número sequencial e fechar a venda |

Regras principais: preço escolhido pelo tipo do cliente **na hora de adicionar** o item; trocar o cliente não reprecifica; totais **calculados** (sem colunas); finalizar confere o estoque de todos os itens e baixa tudo numa transação. Os JSON e as fórmulas já estão em `docs/planejamento-back-end.md`, seção "Fase 4"; no próximo pedido eu os transformo neste mesmo formato.

## Parte E — Histórico e dashboard

Refazer as consultas do dashboard sobre as vendas novas (só `FINALIZADA`, período por `dataFinalizacao`, com desconto) e criar `GET /historico/clientes` (compras por cliente). `GET /clientes/versoes`, `GET /movimentacoes` e `GET /produtos/cadastros` já existem depois das Partes A a C. Detalhe: seção "Fase 5" do planejamento.

## Parte F — Fechamento

`schema.sql` e dados de exemplo para um banco vazio, `ddl-auto=validate`, Swagger com `bearer`, testes automatizados dos pontos críticos (login, estoque simultâneo, número da venda), CORS com o endereço real do site e o README do back. Detalhe: seção "Fase 6".

---

## Resumo do que você faz, na ordem

1. **Parte A**: produtos (escrita) → 2. **Parte B**: imagens → 3. **Parte C**: estoque → *(site liga Catálogo, Entrada e Saída)* → 4. **Parte D**: vendas → 5. **Parte E**: histórico e dashboard → 6. **Parte F**: fechamento.
