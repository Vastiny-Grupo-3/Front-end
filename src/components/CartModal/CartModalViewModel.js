import { useNavigate } from "react-router-dom";
import { useCartModalModel } from "./CartModalModel.js";

/** ViewModel do TL02: fechar volta à tela que abriu; "Ir para Carrinho" abre a TL03. */
export function useCartModalViewModel() {
  const navegar = useNavigate();
  const model = useCartModalModel();

  function irParaCarrinho() {
    model.fecharModal();
    navegar("/carrinho");
  }

  return {
    aberto: model.modalAberto,
    fechar: model.fecharModal,
    titulo: model.carrinhoAtual.nome,
    resumo: model.resumo,
    irParaCarrinho,
  };
}
