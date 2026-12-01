# Vastiny — regras do projeto

Sistema web de controle de estoque e vendas para auto elétricas.

## Fonte da verdade

- Especificação de design: `docs/vastiny-design-spec-v2.md` (tokens, componentes, telas, fluxos, acessibilidade e decisões).
- Wireframes: `docs/wireframes/` (guia de layout; a especificação prevalece quando houver diferença).
- Plano de etapas e progresso: `docs/etapas.md`. Trabalhar uma etapa por vez e, ao concluir, marcá-la como concluída na tabela de progresso no mesmo commit da etapa.

## Escopo

- Este projeto cobre o sistema Vastiny; o site institucional é desenvolvido à parte.
- Todas as contas têm as mesmas permissões: podem acessar e executar as mesmas funcionalidades.
- Todas as contas compartilham os mesmos dados da empresa.
- Excluir uma conta remove apenas o acesso daquela conta. Os dados compartilhados de estoque, clientes e vendas são preservados.

## Stack

- React 19.2.7, JavaScript (sem TypeScript) e CSS puro.
- Dependências permitidas: `react-router-dom`, `lucide-react` e `axios`. Não adicionar outras sem perguntar.
- Gráficos do Dashboard: SVG/CSS próprios, sem biblioteca.
- Chamadas à API com `axios`, sempre pela instância `api` de `src/services/http.js` (ela envia o token e traduz as falhas em `ErroApi`); nenhum serviço chama `fetch` nem cria outra instância. O modo API liga com `VITE_API_URL`; sem ela o site usa os mocks. O token JWT fica no `sessionStorage` e vai em `Authorization: Bearer`.
- O back-end (repositório `Back-end`) é feito sem IA, por exigência da faculdade: não alterar esse repositório; o que ele precisa fica em `docs/contrato-api.md`.

## Comandos

- `npm run dev`: servidor de desenvolvimento (Vite).
- `npm run build`: build de produção. Rodar ao fim de cada etapa e corrigir erros antes do commit.

## Regras

- Todos os textos da interface em português do Brasil, exatamente como na especificação. Nunca usar lorem ipsum.
- Tokens da especificação viram variáveis CSS em `:root` (por exemplo, `--cor-primaria`, `--espaco-16`). Nunca usar valores soltos de cor, espaçamento ou raio nos componentes.
- Foco em desktop 1440×900, com adaptação responsiva básica.
- Acessibilidade WCAG 2.1 AA: HTML semântico, rótulo em todo campo, foco visível, navegação por teclado, alvos de toque de 44×44 px e modais com foco preso e fechamento por Esc.
- Dados: usar mocks em `src/data/` até existir backend. O `estado` do estoque é calculado (`comEstoqueCalculado`, em `src/utils/estoque.js`), nunca escrito nos dados: quantidade ≥ Bom é Bom; ≥ Médio é Médio; ≥ Ruim é Ruim; abaixo disso é Crítico. A faixa efetiva é a do produto (`faixaPropria`) ou, se for null, a da categoria (`criterios`).
- Produto: de 1 a 4 `codigos` (o primeiro é o principal; nenhum se repete) e três valores: `valorCompra`, `precoEmpresa` e `precoConsumidor`. Cliente tem `tipo` (`pessoa-fisica` ou `empresa`): empresa paga `precoEmpresa`; pessoa física e venda sem cliente pagam `precoConsumidor`. O item do carrinho grava preço, custo e tipo de preço ao entrar (mudar o preço do produto ou o cliente do carrinho não o muda; para atualizar, remover e adicionar de novo). A venda recebe `numero` sequencial ao ser finalizada. O guia do back-end está em `docs/planejamento-back-end.md`.
- Estrutura: `src/styles/`, `src/components/`, `src/pages/`, `src/data/`, `src/context/`, `src/services/`, `src/utils/`.
- Arquitetura MVVM (requisito da faculdade): cada pasta de tela em `src/pages/` (e cada componente de `src/components/` que lê dados) tem o seu conjunto:
  - `XxxModel.js` (hook `useXxxModel`): o único ponto da pasta que fala com o banco; lê e grava pelos contextos (`StockContext`, `CartContext`, `AuthContext`) ou por `src/services/`. Sem regra de tela. Um Model por pasta.
  - `XxxViewModel.js` (hook `useXxxViewModel`): estado da tela e regras de negócio (validações, filtros, cálculos, mensagens), usando as funções puras de `src/utils/`; pode usar `useNavigate` e `useToast`. Nunca importa contexto de dados nem serviço: isso passa pelo Model.
  - `XxxView.jsx`: só desenha; chama o ViewModel. Importa componentes, ícones, CSS e `utils/formatadores.js`; nada de contexto de dados, serviço ou regra. `ref` de foco fica na View.
  - Componentes que só desenham (`Button`, `Modal`, `DataTable`, gráficos...) continuam como um arquivo só. `src/services/`, `src/data/` e `src/context/` são o Model compartilhado; `src/utils/` guarda as regras puras usadas pelos ViewModels.
- Um commit por etapa, com mensagem em português no formato `feat: ...`.
- Em dúvida sobre a especificação, perguntar antes de inventar.

## Comportamento confirmado

- Os modais TL02 (Carrinho) e TL17 (Filtros) devem retornar à tela que os abriu quando forem fechados ou cancelados.
- Senhas: exigir preenchimento, mínimo de 8 caracteres e pelo menos uma letra e um número. A confirmação deve corresponder à senha. Não acrescentar outras regras de composição sem perguntar.
- Excluir conta remove a conta e, com ela, o acesso daquela conta; os dados da empresa ficam. Por isso os textos da TL15 ("Sair encerra sua sessão. Excluir conta remove seu acesso.") e da TL20 ("Tem certeza que deseja excluir sua conta? Você perderá o acesso. Esta ação não pode ser desfeita.") não dizem que os dados são removidos, diferente da especificação.
- O login confere as contas de `src/data/contas.js` (a conta de teste está nesse arquivo); qualquer e-mail ou senha fora delas mostra o erro de credenciais.
- As referências a RF01–RF39 não incluem todos os critérios completos. Usar as descrições de tela e regras presentes na especificação; não inventar comportamentos adicionais.
