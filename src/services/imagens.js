import { modoApi } from "./config.js";
import { api } from "./http.js";

/*
 * Imagem do produto. No modo API o arquivo vai para o servidor (`POST /imagens`, multipart) e o
 * produto guarda só o endereço devolvido; no modo mock a imagem fica em memória (data URL).
 * As regras de tipo e tamanho ficam em utils/imagens.js.
 */

/** Envia o arquivo ao servidor e devolve o endereço relativo guardado no produto. */
export async function enviarImagem(arquivo) {
  const dados = new FormData();
  dados.append("arquivo", arquivo);
  const { data: resposta } = await api.post("/imagens", dados);
  if (typeof resposta?.url !== "string" || !resposta.url) throw new Error("Resposta sem o endereço da imagem.");
  return resposta.url;
}

/** Sem back-end a imagem fica em memória (data URL). */
function lerComoDataUrl(arquivo) {
  return new Promise((resolver, rejeitar) => {
    const leitor = new FileReader();
    leitor.onload = () => resolver(String(leitor.result));
    leitor.onerror = () => rejeitar(leitor.error);
    leitor.readAsDataURL(arquivo);
  });
}

/** Guarda a imagem no servidor (modo API) ou em memória (mock) e devolve o endereço para o produto. */
export function salvarImagem(arquivo) {
  return modoApi ? enviarImagem(arquivo) : lerComoDataUrl(arquivo);
}
