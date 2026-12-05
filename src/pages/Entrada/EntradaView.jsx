import { PackagePlus } from "lucide-react";
import PageHeader from "../../components/PageHeader/PageHeaderView.jsx";
import Button from "../../components/Button/Button.jsx";
import ProductBrowser from "../../components/ProductBrowser/ProductBrowserView.jsx";
import StockMovementModal from "../../components/StockMovementModal/StockMovementModalView.jsx";
import ProdutoFormView from "./ProdutoFormView.jsx";
import { useEntradaViewModel } from "./EntradaViewModel.js";
import "./Entrada.css";

/** TL13 Entrada: cadastrar produto, editar e adicionar quantidade ao estoque. */
export default function EntradaView() {
  const vm = useEntradaViewModel();

  return (
    <>
      <PageHeader
        titulo="Entrada"
        subtitulo="Adiciona produtos ao estoque."
        tom="entrada"
        icone={PackagePlus}
        pesquisa={{
          rotulo: "Pesquisar produtos",
          placeholder: "Pesquisar produtos",
          valor: vm.pesquisa,
          aoMudar: vm.setPesquisa,
        }}
        acao={
          <Button className="entrada__cadastrar" onClick={vm.abrirCadastro}>
            Cadastrar Novo Produto
          </Button>
        }
      />

      <ProductBrowser pesquisa={vm.pesquisa} variante="entrada" mostrarReposicao propsDoCard={vm.propsDoCard} />

      <ProdutoFormView aberto={vm.formularioAberto} produto={vm.produtoEmEdicao} aoFechar={vm.fechar} />
      <StockMovementModal tipo="entrada" produto={vm.produtoParaAdicionar} aoFechar={vm.fechar} />
    </>
  );
}
