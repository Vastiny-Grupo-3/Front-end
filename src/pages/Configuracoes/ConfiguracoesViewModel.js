import { useState } from "react";

/** ViewModel das Configurações (TL15): abre e fecha o cadastro de nova conta (TL16). */
export function useConfiguracoesViewModel() {
  const [cadastrandoConta, setCadastrandoConta] = useState(false);
  return {
    cadastrandoConta,
    abrirCadastroConta: () => setCadastrandoConta(true),
    fecharCadastroConta: () => setCadastrandoConta(false),
  };
}
