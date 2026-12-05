import Modal from "../Modal/Modal.jsx";
import Button from "../Button/Button.jsx";
import SelectField from "../SelectField/SelectField.jsx";
import CartSelector from "../CartSelector/CartSelectorView.jsx";
import CartItemsTable from "../CartItemsTable/CartItemsTableView.jsx";
import CartTotals from "../CartTotals/CartTotals.jsx";
import { useCartModalViewModel } from "./CartModalViewModel.js";
import "./CartModal.css";

/**
 * TL02 Modal do Carrinho (grande). "X" e Esc voltam à tela que o abriu;
 * "Ir para Carrinho" abre a tela inteira (TL03).
 */
export default function CartModalView() {
  const vm = useCartModalViewModel();

  return (
    <Modal
      aberto={vm.aberto}
      aoFechar={vm.fechar}
      titulo={vm.titulo}
      tituloOculto
      tamanho="grande"
      mostrarFechar
    >
      <div className="modal-carrinho__acoes">
        <CartSelector rotulo="Trocar Carrinho" />
        <SelectField
          className="modal-carrinho__cliente"
          rotulo="Cliente"
          value={vm.clienteId}
          onChange={(evento) => vm.mudarCliente(evento.target.value)}
          opcoes={vm.opcoesCliente}
        />
      </div>
      <CartItemsTable />
      <div className="modal-carrinho__rodape">
        <CartTotals resumo={vm.resumo} />
        <Button onClick={vm.irParaCarrinho}>Ir para Carrinho</Button>
      </div>
    </Modal>
  );
}
