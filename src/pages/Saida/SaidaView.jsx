import { PackageMinus } from "lucide-react";
import PageHeader from "../../components/PageHeader/PageHeaderView.jsx";
import ProductBrowser from "../../components/ProductBrowser/ProductBrowserView.jsx";
import StockMovementModal from "../../components/StockMovementModal/StockMovementModalView.jsx";
import { useSaidaViewModel } from "./SaidaViewModel.js";

/** TL14 Saída: dar baixa no estoque com justificativa (motivos que não são venda). */
export default function SaidaView() {
  const vm = useSaidaViewModel();

  return (
    <>
      <PageHeader
        titulo="Saída"
        subtitulo="Retira produtos do estoque."
        tom="saida"
        icone={PackageMinus}
        pesquisa={{
          rotulo: "Pesquisar produtos",
          placeholder: "Pesquisar produtos",
          valor: vm.pesquisa,
          aoMudar: vm.setPesquisa,
        }}
      />

      <ProductBrowser pesquisa={vm.pesquisa} variante="saida" mostrarReposicao propsDoCard={vm.propsDoCard} />

      <StockMovementModal tipo="saida" produto={vm.produto} aoFechar={vm.fechar} />
    </>
  );
}
