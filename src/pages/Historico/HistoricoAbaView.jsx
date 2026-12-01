import HistoryTable from "../../components/HistoryTable/HistoryTable.jsx";
import { useHistoricoAbaViewModel } from "./HistoricoAbaViewModel.js";

/** Conteúdo de uma aba do Histórico, filtrado pela pesquisa do cabeçalho. */
export default function HistoricoAbaView({ id }) {
  const vm = useHistoricoAbaViewModel({ id });

  return (
    <HistoryTable
      aba={vm.aba}
      linhas={vm.linhas}
      estado={vm.estado}
      aoTentarNovamente={vm.recarregar}
      linhaInicial={vm.linhaInicial}
    />
  );
}
