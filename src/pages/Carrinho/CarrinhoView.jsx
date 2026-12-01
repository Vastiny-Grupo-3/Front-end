import { AlertCircle } from "lucide-react";
import PageHeader from "../../components/PageHeader/PageHeaderView.jsx";
import CartSelector from "../../components/CartSelector/CartSelectorView.jsx";
import CartItemsTable from "../../components/CartItemsTable/CartItemsTableView.jsx";
import CartTotals from "../../components/CartTotals/CartTotals.jsx";
import SelectField from "../../components/SelectField/SelectField.jsx";
import Button from "../../components/Button/Button.jsx";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal.jsx";
import PurchaseCompleteModal from "../../components/PurchaseCompleteModal/PurchaseCompleteModal.jsx";
import RevisarPedidoView from "./RevisarPedidoView.jsx";
import { useCarrinhoViewModel } from "./CarrinhoViewModel.js";
import "./Carrinho.css";

/** TL03 Carrinho: revisar itens e valores e concluir ou excluir o carrinho. */
export default function CarrinhoView() {
  const vm = useCarrinhoViewModel();

  return (
    <>
      <PageHeader
        titulo="Carrinho"
        pesquisa={{
          rotulo: "Pesquisar no carrinho",
          placeholder: "",
          valor: vm.pesquisa,
          aoMudar: vm.setPesquisa,
        }}
        carrinho={{ ativo: true }}
      />

      <CartSelector rotulo="Trocar carrinho" />

      <section className="carrinho__itens" aria-labelledby="carrinho-titulo-lista">
        <h2 id="carrinho-titulo-lista" className="carrinho__titulo-lista">
          Carrinho ({vm.resumo.quantidadeItens})
        </h2>
        <CartItemsTable itens={vm.itensVisiveis} />
      </section>

      <div className="carrinho__fechamento">
        <SelectField
          className="carrinho__cliente"
          rotulo="Cliente"
          value={vm.clienteId}
          onChange={(evento) => vm.mudarCliente(evento.target.value)}
          opcoes={vm.opcoesCliente}
        />
        <CartTotals resumo={vm.resumo} />
      </div>

      {vm.erro && !vm.revisando && (
        <p className="carrinho__erro" role="alert">
          <AlertCircle className="carrinho__icone-erro" aria-hidden="true" focusable="false" />
          {vm.erro}
        </p>
      )}

      <div className="carrinho__acoes">
        <Button variante="destrutivo" onClick={vm.pedirExclusao}>
          Excluir Carrinho
        </Button>
        <Button variante="secundario" onClick={vm.irParaCatalogo}>
          Continuar comprando
        </Button>
        <Button className="carrinho__finalizar" onClick={vm.revisarPedido}>
          Revisar pedido
        </Button>
      </div>

      <RevisarPedidoView
        aberto={vm.revisando}
        cliente={vm.nomeCliente}
        itens={vm.itens}
        resumo={vm.resumo}
        erro={vm.revisando ? vm.erro : ""}
        aoVoltar={vm.voltarDaRevisao}
        aoFinalizar={vm.finalizar}
      />

      <ConfirmModal
        aberto={vm.confirmandoExclusao}
        aoCancelar={vm.cancelarExclusao}
        aoConfirmar={vm.confirmarExclusao}
        titulo={`Tem certeza que deseja excluir o carrinho '${vm.carrinhoAtual.nome}'? Todos os itens serão removidos.`}
        destrutivo
      />

      <PurchaseCompleteModal
        venda={vm.vendaFinalizada}
        aoVoltarAoCatalogo={vm.irParaCatalogo}
        aoVerNoHistorico={vm.irParaHistorico}
      />
    </>
  );
}
