import PageHeader from "../../components/PageHeader/PageHeaderView.jsx";
import DadosContaView from "./DadosContaView.jsx";
import CategoriasView from "./CategoriasView.jsx";
import AcessibilidadeView from "./AcessibilidadeView.jsx";
import AcoesContaView from "./AcoesContaView.jsx";
import CadastroContaView from "./CadastroContaView.jsx";
import { useConfiguracoesViewModel } from "./ConfiguracoesViewModel.js";
import "./Configuracoes.css";

/** TL15 Configurações: dados da conta, categorias e ações da conta. */
export default function ConfiguracoesView() {
  const vm = useConfiguracoesViewModel();

  return (
    <>
      <PageHeader
        titulo="Configurações"
        subtitulo="Gerencie seus dados de acesso e as categorias dos produtos."
      />
      <DadosContaView aoCadastrarConta={vm.abrirCadastroConta} />
      <CategoriasView />
      <AcessibilidadeView />
      <AcoesContaView />
      <CadastroContaView aberto={vm.cadastrandoConta} aoFechar={vm.fecharCadastroConta} />
    </>
  );
}
