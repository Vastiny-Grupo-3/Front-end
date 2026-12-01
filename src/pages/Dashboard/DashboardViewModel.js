import { useMemo, useState } from "react";
import {
  ESTADOS_ESTOQUE,
  MAXIMO_PRODUTOS,
  MENSAGENS_DASHBOARD,
  calcularIndicadores,
  categoriasMaisVendidas,
  dashboardDaApi,
  diasNoPeriodo,
  gravidadeDoEstado,
  niveisDeEstoque,
  periodoPadrao,
  periodoPadraoApi,
  resumoEstoque,
  produtosMaisVendidos,
  textoDiasFiltrados,
} from "../../utils/dashboard.js";
import { nomeCategoria, textoFaixa } from "../../utils/estoque.js";
import { formatarData, hojeIso } from "../../utils/formatadores.js";
import { useDashboardApiModel, useDashboardModel } from "./DashboardModel.js";

const ERRO = "Não conseguimos carregar as informações. Verifique sua conexão e tente novamente.";
const VAZIO_TABELA = "Nenhum registro por aqui ainda.";
const VAZIO_FILTROS = "Nenhum produto encontrado com esses filtros. Tente remover algum deles.";

/** Vendas do modo API enquanto a resposta não chega: o estado "carregando" cobre a tela. */
const SEM_DADOS_DA_API = {
  indicadores: { vendas: 0, faturamento: 0, lucro: 0, precoMedio: null, produtosAtivos: 0 },
  barras: [],
  maisVendidos: [],
};

const ABAS = [
  { id: "vendas", rotulo: "Vendas", cor: "var(--cor-aba-vendas)" },
  { id: "estoque", rotulo: "Estoque", cor: "var(--cor-aba-cadastro-produtos)" },
];

const nomesDe = (categorias, ids) =>
  ids.length > 0 ? categorias.filter((c) => ids.includes(c.id)).map((c) => c.nome).join(", ") : "—";

/** ViewModel do Dashboard (TL12): filtros, indicadores, gráficos e tabelas de vendas e de estoque. */
export function useDashboardViewModel() {
  const { modoApi, vendas, produtos, categorias, status, recarregar } = useDashboardModel();
  const [periodo, setPeriodo] = useState(() =>
    modoApi ? periodoPadraoApi(hojeIso()) : periodoPadrao(vendas, hojeIso()),
  );
  // `null` = todas as categorias (no modo API a lista só chega depois da carga).
  const [selecaoCategorias, setCategoriaIds] = useState(null);
  const [selecaoEstoque, setCategoriaEstoqueIds] = useState(null);
  const [estadoEstoque, setEstadoEstoque] = useState(ESTADOS_ESTOQUE);
  const [aba, setAba] = useState("vendas");
  const [modal, setModal] = useState(null); // "periodo" | "categoria" | "estoque" | null

  const todasIds = categorias.map((categoria) => categoria.id);
  const categoriaIds = selecaoCategorias ?? todasIds;
  const categoriaEstoqueIds = selecaoEstoque ?? todasIds;
  const selecao = categoriaIds.join(",");

  // Vendas: dos dados de exemplo (cálculo local) ou da API. Estoque: sempre dos produtos e categorias.
  const api = useDashboardApiModel({
    ativo: modoApi && status === "pronto",
    periodo,
    categoriaIds,
    totalDeCategorias: categorias.length,
  });
  const dadosApi = useMemo(
    () => (api.resposta ? dashboardDaApi(api.resposta, { categorias, produtos, categoriaIds }) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [api.resposta, categorias, produtos, selecao],
  );
  const { indicadores, barras, maisVendidos } = modoApi
    ? (dadosApi ?? SEM_DADOS_DA_API)
    : {
        indicadores: calcularIndicadores({ vendas, produtos, ...periodo, categoriaIds }),
        barras: categoriasMaisVendidas({ vendas, categorias, ...periodo, categoriaIds: todasIds }),
        maisVendidos: produtosMaisVendidos({ vendas, ...periodo, categoriaIds }),
      };
  const vendasNoPeriodo = modoApi
    ? barras.length
    : calcularIndicadores({ vendas, produtos, ...periodo, categoriaIds: todasIds }).vendas;
  const statusVendas = modoApi && status === "pronto" ? api.status : status;
  const recarregarVendas = modoApi && status === "pronto" ? api.recarregar : recarregar;

  const nomeDaCategoria = (id) => nomeCategoria({ categorias }, id);
  const produtosEstoque = useMemo(
    () =>
      produtos
        .filter(
          (produto) =>
            categoriaEstoqueIds.includes(produto.categoriaId) && estadoEstoque.includes(produto.estado),
        )
        .map((produto) => ({
          ...produto,
          categoriaNome: nomeCategoria({ categorias }, produto.categoriaId),
          textoFaixa: produto.faixa ? textoFaixa(produto.faixa) : null,
          gravidade: gravidadeDoEstado(produto.estado),
        })),
    [produtos, categorias, categoriaEstoqueIds, estadoEstoque],
  );
  const estoque = useMemo(() => niveisDeEstoque(produtos), [produtos]);
  const estoqueResumo = useMemo(() => resumoEstoque(produtos), [produtos]);

  const carregando = statusVendas === "carregando";
  const comErro = statusVendas === "erro";
  const carregandoEstoque = status === "carregando";
  const comErroEstoque = status === "erro";
  const todasCategorias = categoriaIds.length === categorias.length;
  const todoEstoque = categoriaEstoqueIds.length === categorias.length;
  const todosEstados = estadoEstoque.length === ESTADOS_ESTOQUE.length;
  const estadoIndicador = carregando ? "carregando" : comErro ? "erro" : "padrao";

  function escolherCategoria(id) {
    setCategoriaIds(categoriaIds.length === 1 && categoriaIds[0] === id ? null : [id]);
  }

  function escolherEstado(estado) {
    setEstadoEstoque((atual) => (atual.length === 1 && atual[0] === estado ? [...ESTADOS_ESTOQUE] : [estado]));
  }

  return {
    abas: ABAS,
    aba,
    setAba,
    subtitulo: aba === "vendas" ? "Resumo do Negócio - Período Selecionado" : "Situação atual do estoque",
    mostrarAcao: aba === "vendas" || !todoEstoque || !todosEstados,
    textoPeriodo: `${textoDiasFiltrados(diasNoPeriodo(periodo.inicio, periodo.fim))}: ${formatarData(periodo.inicio)} a ${formatarData(periodo.fim)}`,
    todasCategorias,
    textoCategoriasVendas: nomesDe(categorias, categoriaIds),
    todoEstoque,
    textoCategoriasEstoque: nomesDe(categorias, categoriaEstoqueIds),
    todosEstados,
    textoEstados: ESTADOS_ESTOQUE.filter((estado) => estadoEstoque.includes(estado)).join(", ") || "—",

    // Vendas
    indicadores,
    estadoIndicador,
    estadoPrecoMedio: estadoIndicador === "padrao" && indicadores.precoMedio == null ? "vazio" : estadoIndicador,
    carregando,
    comErro,
    erro: ERRO,
    recarregarVendas,
    semVendas: indicadores.vendas === 0,
    semVendasNoPeriodo: vendasNoPeriodo === 0,
    mensagemSemVendas: MENSAGENS_DASHBOARD.semVendas,
    barras,
    categoriasSelecionadasGrafico: todasCategorias ? [] : categoriaIds,
    escolherCategoria,
    tituloProdutos: `Top ${MAXIMO_PRODUTOS} Produtos mais Vendidos`,
    maisVendidos: maisVendidos.map((linha, indice) => ({
      ...linha,
      posicao: indice + 1,
      categoriaNome: nomeDaCategoria(linha.categoriaId) || linha.categoria,
    })),
    mensagemVazioMaisVendidos: todasCategorias ? VAZIO_TABELA : VAZIO_FILTROS,

    // Estoque
    estoque,
    estoqueResumo,
    carregandoEstoque,
    estadoIndicadorEstoque: carregandoEstoque ? "carregando" : comErroEstoque ? "erro" : "padrao",
    estadosSelecionadosGrafico: todosEstados ? [] : estadoEstoque,
    escolherEstado,
    escolherTodosEstados: () => setEstadoEstoque([...ESTADOS_ESTOQUE]),
    produtosEstoque,
    estadoTabelaEstoque: carregandoEstoque || comErroEstoque ? status : "padrao",
    recarregarEstoque: recarregar,
    mensagemVazioEstoque: todoEstoque && todosEstados ? VAZIO_TABELA : VAZIO_FILTROS,

    // Filtros (modais)
    modal,
    abrirModal: setModal,
    fecharModal: () => setModal(null),
    periodo,
    setPeriodo,
    categorias,
    categoriaIds,
    setCategoriaIds,
    estados: ESTADOS_ESTOQUE,
    categoriaEstoqueIds,
    setCategoriaEstoqueIds,
    estadoEstoque,
    setEstadoEstoque,
  };
}
