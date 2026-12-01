import { useCart } from "../../context/CartContext.jsx";

/** Model do cabeçalho: abertura do modal do carrinho (estado compartilhado). */
export function usePageHeaderModel() {
  const { abrirModal } = useCart();
  return { abrirModal };
}
