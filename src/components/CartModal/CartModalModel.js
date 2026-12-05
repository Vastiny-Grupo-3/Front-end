import { useCart } from "../../context/CartContext.jsx";
import { useStock } from "../../context/StockContext.jsx";

/** Model do modal do carrinho: carrinho atual, cliente e abertura do modal (estado compartilhado). */
export function useCartModalModel() {
  const { clientes } = useStock();
  const { modalAberto, fecharModal, carrinhoAtual, resumo, definirCliente } = useCart();
  return { modalAberto, fecharModal, carrinhoAtual, resumo, clientes, definirCliente };
}
