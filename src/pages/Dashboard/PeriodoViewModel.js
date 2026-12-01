import { useEffect, useState } from "react";
import { diasNoPeriodo, textoDiasFiltrados, validarPeriodo } from "../../utils/dashboard.js";

/**
 * ViewModel do modal "Seleção do período" (aberto por "Filtro Temporal"). O cabeçalho mostra
 * "[n] dia(s) filtrado(s)"; Confirmar aplica, Cancelar e Esc descartam.
 */
export function usePeriodoViewModel({ aberto, periodo, aoConfirmar, aoFechar, focarInicio }) {
  const [inicio, setInicio] = useState(periodo.inicio);
  const [fim, setFim] = useState(periodo.fim);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (!aberto) return;
    setInicio(periodo.inicio);
    setFim(periodo.fim);
    setErro("");
  }, [aberto, periodo]);

  const valido = inicio && fim && !validarPeriodo(inicio, fim);

  function confirmar() {
    const mensagem = validarPeriodo(inicio, fim);
    if (mensagem || !inicio || !fim) {
      setErro(mensagem ?? "");
      focarInicio();
      return;
    }
    aoConfirmar({ inicio, fim });
    aoFechar();
  }

  return {
    titulo: valido ? textoDiasFiltrados(diasNoPeriodo(inicio, fim)) : "Seleção do período",
    inicio,
    fim,
    erro,
    mudarInicio: (valor) => {
      setInicio(valor);
      setErro("");
    },
    mudarFim: (valor) => {
      setFim(valor);
      setErro("");
    },
    confirmar,
  };
}
