import { useStock } from "../../context/StockContext.jsx";

/** Model do Histórico: vendas, clientes, movimentações e cadastros (API ou mocks). */
export function useHistoricoModel() {
  const { vendas, clientes, entradas, saidas, cadastrosProdutos, cadastrosClientes, status, recarregar } = useStock();
  return { vendas, clientes, entradas, saidas, cadastrosProdutos, cadastrosClientes, status, recarregar };
}
