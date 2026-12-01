import { useStock } from "../../context/StockContext.jsx";
import { useCart } from "../../context/CartContext.jsx";

/** Model do Carrinho: clientes e carrinho atual (gravação e finalização na API ou nos mocks). */
export function useCarrinhoModel() {
  const { clientes } = useStock();
  const { carrinhoAtual, itens, resumo, definirCliente, excluirCarrinho, finalizarCompra } = useCart();
  return { clientes, carrinhoAtual, itens, resumo, definirCliente, excluirCarrinho, finalizarCompra };
}
