import { useCart } from "../../context/CartContext.jsx";

/** Model do seletor de carrinho: carrinhos abertos, troca e criação (API ou mocks). */
export function useCartSelectorModel() {
  const { carrinhos, carrinhoAtual, trocarCarrinho, criarCarrinho } = useCart();
  return { carrinhos, carrinhoAtual, trocarCarrinho, criarCarrinho };
}
