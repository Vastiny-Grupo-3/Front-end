import PageHeader from "../../components/PageHeader/PageHeaderView.jsx";
import CartSummary from "../../components/CartSummary/CartSummary.jsx";
import ProductBrowser from "../../components/ProductBrowser/ProductBrowserView.jsx";
import { useCatalogoViewModel } from "./CatalogoViewModel.js";

/** TL01 Catálogo: produtos disponíveis para adicionar ao carrinho. */
export default function CatalogoView() {
  const vm = useCatalogoViewModel();

  return (
    <>
      <PageHeader
        titulo="Catálogo"
        pesquisa={{
          rotulo: "Pesquisar produtos",
          placeholder: "Pesquisar produtos",
          valor: vm.pesquisa,
          aoMudar: vm.setPesquisa,
        }}
        carrinho={{}}
      />

      <CartSummary
        nome={vm.nomeCarrinho}
        cliente={vm.nomeCliente}
        tipoCliente={vm.tipoCliente}
        valorTotal={vm.valorTotal}
        quantidadeProdutos={vm.quantidadeProdutos}
        aoAlterar={vm.abrirCarrinho}
        carregando={vm.carregando}
      />

      <ProductBrowser
        pesquisa={vm.pesquisa}
        variante="catalogo"
        precoEmpresa={vm.precoEmpresa}
        rotuloPreco={vm.rotuloPreco}
        mostrarCarrinho
        estaNoCarrinho={vm.estaNoCarrinho}
        propsDoCard={vm.propsDoCard}
      />
    </>
  );
}
