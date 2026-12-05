import { useStock } from "../../context/StockContext.jsx";
import { useCart } from "../../context/CartContext.jsx";

/** Model do Catálogo: situação do estoque, clientes e carrinho atual, vindos da API ou dos mocks. */
export function useCatalogoModel() {
  const { status, clientes } = useStock();
  const { carrinhoAtual, resumo, estaNoCarrinho, adicionarProduto, removerProduto, alterarQuantidade, abrirModal } =
    useCart();
  return {
    status,
    clientes,
    carrinhoAtual,
    resumo,
    estaNoCarrinho,
    adicionarProduto,
    removerProduto,
    alterarQuantidade,
    abrirModal,
  };
}
