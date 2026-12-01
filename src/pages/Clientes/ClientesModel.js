import { useStock } from "../../context/StockContext.jsx";

/** Model da pasta Clientes: lista, vendas e gravação de clientes (API ou mocks). */
export function useClientesModel() {
  const {
    clientes,
    cadastrosClientes,
    vendas,
    statusClientes,
    recarregarClientes,
    cadastrarCliente,
    editarCliente,
    excluirCliente,
  } = useStock();
  return {
    clientes,
    cadastrosClientes,
    vendas,
    statusClientes,
    recarregarClientes,
    cadastrarCliente,
    editarCliente,
    excluirCliente,
  };
}
