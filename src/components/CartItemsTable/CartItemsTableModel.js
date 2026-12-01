import { useStock } from "../../context/StockContext.jsx";
import { useCart } from "../../context/CartContext.jsx";

/** Model da tabela de itens: categorias e itens do carrinho atual, com a gravação das mudanças. */
export function useCartItemsTableModel() {
  const { categorias } = useStock();
  const { itens, alterarQuantidade, alterarDesconto, removerProduto } = useCart();
  return { categorias, itens, alterarQuantidade, alterarDesconto, removerProduto };
}
