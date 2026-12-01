import { Outlet } from "react-router-dom";
import PageHeader from "../../components/PageHeader/PageHeaderView.jsx";
import Tabs from "../../components/Tabs/Tabs.jsx";
import { useHistoricoViewModel } from "./HistoricoViewModel.js";

/** TL06–TL11 Histórico: cabeçalho com pesquisa, abas (sub-rotas) e a tabela da aba ativa. */
export default function HistoricoView() {
  const vm = useHistoricoViewModel();

  return (
    <>
      <PageHeader
        titulo="Histórico"
        pesquisa={{
          rotulo: "Pesquisar no histórico",
          placeholder: "Pesquisar no histórico",
          valor: vm.pesquisa,
          aoMudar: vm.setPesquisa,
        }}
        carrinho={{}}
      />
      <Tabs rotulo="Histórico" abas={vm.abas} abaAtiva={vm.abaAtiva} aoMudar={vm.mudarAba}>
        <Outlet context={vm.contextoDaAba} />
      </Tabs>
    </>
  );
}
