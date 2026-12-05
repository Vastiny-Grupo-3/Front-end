import { useMemo, useState } from "react";
import {
  FILTROS_PADRAO,
  MENSAGENS_FILTROS,
  filtrarProdutos,
  listarFiltrosAtivos,
  temFiltrosAtivos,
} from "../../utils/filtros.js";
import { nomeCategoria } from "../../utils/estoque.js";
import { useProductBrowserModel } from "./ProductBrowserModel.js";

const ERRO_CARREGAR = "Não conseguimos carregar os produtos. Verifique sua conexão e tente novamente.";

/**
 * ViewModel da grade de produtos (Catálogo, Entrada e Saída): pesquisa e filtros (TL17)
 * aplicados aos produtos, etiquetas dos filtros ativos e mensagens de vazio e erro.
 */
export function useProductBrowserViewModel({ pesquisa, estaNoCarrinho, precoEmpresa = false }) {
  const { produtos, categorias, status, recarregar } = useProductBrowserModel();
  const [filtros, setFiltros] = useState(FILTROS_PADRAO);
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);

  const visiveis = useMemo(() => {
    // No catálogo, o preço exibido (e o filtro de preço) segue o cliente do carrinho.
    const lista = precoEmpresa
      ? produtos.map((produto) => ({ ...produto, precoConsumidor: produto.precoEmpresa }))
      : produtos;
    return filtrarProdutos(lista, { pesquisa, filtros, estaNoCarrinho }).map((produto) => ({
      ...produto,
      categoria: nomeCategoria({ categorias }, produto.categoriaId),
    }));
  }, [produtos, categorias, pesquisa, filtros, estaNoCarrinho, precoEmpresa]);

  return {
    status,
    recarregar,
    erroCarregar: ERRO_CARREGAR,
    categorias,
    visiveis,
    mensagemVazio: temFiltrosAtivos(filtros)
      ? MENSAGENS_FILTROS.semResultadoFiltros
      : MENSAGENS_FILTROS.semResultadoPesquisa,
    filtros,
    aplicarFiltros: setFiltros,
    etiquetas: listarFiltrosAtivos(filtros, categorias),
    filtrosAbertos,
    abrirFiltros: () => setFiltrosAbertos(true),
    fecharFiltros: () => setFiltrosAbertos(false),
  };
}
