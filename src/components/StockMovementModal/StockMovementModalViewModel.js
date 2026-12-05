import { useEffect, useState } from "react";
import { useStockMovementModalModel } from "./StockMovementModalModel.js";

const ERRO_SALVAR = "Não conseguimos salvar. Verifique sua conexão e tente novamente.";

const TEXTOS = {
  entrada: {
    titulo: "Adicionar Quantidade",
    passo: "Adicionar",
    subtitulo: "Esta quantidade entra no estoque.",
  },
  saida: {
    titulo: "Diminuir Quantidade",
    passo: "Diminuir",
    subtitulo: "Esta quantidade sai do estoque.",
  },
};

/**
 * ViewModel do TL13 "Adicionar Quantidade" (tipo "entrada") e TL14 "Diminuir Quantidade"
 * (tipo "saida", com justificativa obrigatória e limite do estoque).
 * `focarCampo("quantidade" | "justificativa")` leva o foco ao campo com erro.
 */
export function useStockMovementModalViewModel({ tipo, produto, aoFechar, focarCampo }) {
  const { registrarEntrada, registrarSaida } = useStockMovementModalModel();
  const [quantidade, setQuantidade] = useState(1);
  const [justificativa, setJustificativa] = useState("");
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState("");
  const [enviando, setEnviando] = useState(false);
  const saida = tipo === "saida";

  useEffect(() => {
    if (!produto) return;
    setQuantidade(1);
    setJustificativa("");
    setErros({});
    setErroGeral("");
  }, [produto]);

  const atual = produto?.quantidade ?? 0;
  const final = saida ? atual - quantidade : atual + quantidade;

  async function confirmar() {
    if (enviando) return;
    setEnviando(true);
    setErroGeral("");
    let resultado;
    try {
      resultado = await (saida
        ? registrarSaida(produto.id, quantidade, justificativa)
        : registrarEntrada(produto.id, quantidade));
    } catch {
      setEnviando(false);
      setErroGeral(ERRO_SALVAR);
      return;
    }
    setEnviando(false);
    const novosErros = resultado.erros ?? (resultado.erro ? { quantidade: resultado.erro } : null);
    if (novosErros) {
      setErros(novosErros);
      focarCampo(novosErros.quantidade ? "quantidade" : "justificativa");
      return;
    }
    aoFechar();
  }

  return {
    textos: TEXTOS[tipo],
    saida,
    atual,
    final,
    maximo: saida ? atual : Infinity,
    quantidade,
    mudarQuantidade: (valor) => {
      setQuantidade(valor);
      setErros((atuais) => ({ ...atuais, quantidade: undefined }));
    },
    justificativa,
    mudarJustificativa: (valor) => {
      setJustificativa(valor);
      setErros((atuais) => ({ ...atuais, justificativa: undefined }));
    },
    erros,
    erroGeral,
    enviando,
    confirmar,
  };
}
