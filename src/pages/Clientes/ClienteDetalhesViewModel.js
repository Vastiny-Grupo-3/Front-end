import { useNavigate } from "react-router-dom";
import { rotuloDoTipoCliente } from "../../utils/estoque.js";

/** ViewModel do modal TL05 "Detalhes": rótulo do tipo e ida ao histórico de compras do cliente. */
export function useClienteDetalhesViewModel({ cliente, aoFechar }) {
  const navegar = useNavigate();

  function irParaHistorico() {
    const clienteId = cliente?.id;
    aoFechar();
    navegar("/historico/clientes", { state: { clienteId } });
  }

  return {
    rotuloTipo: cliente ? rotuloDoTipoCliente(cliente.tipo) : "",
    irParaHistorico,
  };
}
