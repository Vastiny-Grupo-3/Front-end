import { useStock } from "../../context/StockContext.jsx";
import { useCart } from "../../context/CartContext.jsx";

/** Model do Catálogo: situação do estoque e carrinho atual, vindos da API ou dos mocks. */
export function useCatalogoModel() {
  const { status } = useStock();
  const { carrinhoAtual, resumo, estaNoCarrinho, adicionarProduto, removerProduto, alterarQuantidade, abrirModal } =
    useCart();
  return { status, carrinhoAtual, resumo, estaNoCarrinho, adicionarProduto, removerProduto, alterarQuantidade, abrirModal };
}
