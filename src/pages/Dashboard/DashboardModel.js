import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useStock } from "../../context/StockContext.jsx";
import { modoApi } from "../../services/config.js";
import { buscarDashboard } from "../../services/dashboard.js";

/** Model do Dashboard: vendas, produtos e categorias (API ou mocks) e o modo em uso. */
export function useDashboardModel() {
  const { vendas, produtos, categorias, status, recarregar } = useStock();
  return { modoApi, vendas, produtos, categorias, status, recarregar };
}

/*
 * Vendas do Dashboard no modo API (`GET /dashboard`). Busca ao abrir e a cada mudança de período ou
 * de categorias; uma resposta antiga nunca substitui a de um filtro mais novo (a chamada anterior é
 * cancelada). `ativo` só liga depois que as categorias e os produtos foram carregados.
 * Devolve { status: "carregando" | "pronto" | "erro", resposta, recarregar }, com a resposta crua da API.
 */
export function useDashboardApiModel({ ativo, periodo, categoriaIds, totalDeCategorias }) {
  const [estado, setEstado] = useState({ status: "carregando", resposta: null });
  const [tentativa, setTentativa] = useState(0);
  const selecao = categoriaIds.join(",");

  useEffect(() => {
    if (!ativo) return undefined;
    const controle = new AbortController();
    setEstado((atual) => ({ ...atual, status: "carregando" }));
    buscarDashboard(
      { inicio: periodo.inicio, fim: periodo.fim, categoriaIds, totalDeCategorias },
      { signal: controle.signal },
    )
      .then((resposta) => setEstado({ status: "pronto", resposta }))
      .catch((erro) => {
        if (axios.isCancel(erro)) return;
        setEstado((atual) => ({ ...atual, status: "erro" }));
      });
    return () => controle.abort();
    // `categoriaIds` entra pela chave `selecao`: a lista é recriada a cada renderização.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ativo, periodo.inicio, periodo.fim, selecao, totalDeCategorias, tentativa]);

  const recarregar = useCallback(() => setTentativa((numero) => numero + 1), []);
  return { status: estado.status, resposta: estado.resposta, recarregar };
}
