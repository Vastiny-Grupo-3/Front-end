import { useState } from "react";
import { useCatalogoModel } from "./CatalogoModel.js";

/** ViewModel do Catálogo (TL01): pesquisa e ações de cada card sobre o carrinho atual. */
export function useCatalogoViewModel() {
  const model = useCatalogoModel();
  const [pesquisa, setPesquisa] = useState("");
  const { carrinhoAtual } = model;

  function quantidadeNoCarrinho(produtoId) {
    return carrinhoAtual.itens.find((item) => item.produtoId === produtoId)?.quantidade ?? 0;
  }

  function propsDoCard(produto) {
    return {
      noCarrinho: model.estaNoCarrinho(produto.id),
      quantidadeNoCarrinho: quantidadeNoCarrinho(produto.id),
      aoAdicionar: () => model.adicionarProduto(produto.id),
      aoRemover: () => model.removerProduto(produto.id),
      aoAlterarQuantidade: (quantidade) => model.alterarQuantidade(produto.id, quantidade),
    };
  }

  return {
    pesquisa,
    setPesquisa,
    nomeCarrinho: carrinhoAtual.nome,
    valorTotal: model.resumo.totalFinal,
    quantidadeProdutos: model.resumo.quantidadeProdutos,
    carregando: model.status === "carregando",
    abrirCarrinho: model.abrirModal,
    estaNoCarrinho: model.estaNoCarrinho,
    propsDoCard,
  };
}
