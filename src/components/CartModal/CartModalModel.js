import { useCart } from "../../context/CartContext.jsx";

/** Model do modal do carrinho: carrinho atual e abertura do modal (estado compartilhado). */
export function useCartModalModel() {
  const { modalAberto, fecharModal, carrinhoAtual, resumo } = useCart();
  return { modalAberto, fecharModal, carrinhoAtual, resumo };
}
