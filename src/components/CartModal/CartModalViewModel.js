import { useNavigate } from "react-router-dom";
import { rotuloDoTipoCliente } from "../../utils/estoque.js";
import { useCartModalModel } from "./CartModalModel.js";

/** ViewModel do TL02: fechar volta à tela que abriu; "Ir para Carrinho" abre a TL03. */
export function useCartModalViewModel() {
  const navegar = useNavigate();
  const model = useCartModalModel();
  const { carrinhoAtual, clientes } = model;

  function irParaCarrinho() {
    model.fecharModal();
    navegar("/carrinho");
  }

  function mudarCliente(valor) {
    model.definirCliente(valor ? Number(valor) : null);
  }

  return {
    aberto: model.modalAberto,
    fechar: model.fecharModal,
    titulo: carrinhoAtual.nome,
    resumo: model.resumo,
    irParaCarrinho,
    clienteId: carrinhoAtual.clienteId ?? "",
    opcoesCliente: [
      { valor: "", rotulo: "Sem cliente" },
      ...clientes.map((cliente) => ({
        valor: cliente.id,
        rotulo: `${cliente.nome} — ${rotuloDoTipoCliente(cliente.tipo)}`,
      })),
    ],
    mudarCliente,
  };
}
