import { nomeCategoria } from "../../utils/estoque.js";
import { useCartItemsTableModel } from "./CartItemsTableModel.js";

const VAZIO = "Este carrinho está vazio. Adicione produtos pelo catálogo.";

/**
 * ViewModel dos itens do carrinho (TL02 e TL03): linhas com posição e categoria,
 * quantidade, desconto e remoção. `itens` permite mostrar só parte (pesquisa da TL03).
 */
export function useCartItemsTableViewModel({ itens }) {
  const model = useCartItemsTableModel();
  const todos = model.itens;

  const linhas = (itens ?? todos).map((item) => ({
    ...item,
    id: item.produtoId,
    posicao: todos.indexOf(item) + 1,
    categoria: nomeCategoria({ categorias: model.categorias }, item.produto.categoriaId),
  }));

  return {
    linhas,
    mensagemVazio: VAZIO,
    alterarQuantidade: (linha, quantidade) => model.alterarQuantidade(linha.produtoId, quantidade),
    alterarDesconto: (linha, desconto) => model.alterarDesconto(linha.produtoId, desconto),
    remover: (linha) => model.removerProduto(linha.produtoId),
  };
}
