/*
 * Regras da imagem do produto, iguais às do back-end: JPG, PNG ou WebP, até 2 MB
 * (docs/planejamento-back-end.md). O envio ao servidor fica em services/imagens.js.
 */

export const TIPOS_IMAGEM = ["image/jpeg", "image/png", "image/webp"];
export const TAMANHO_MAXIMO_IMAGEM = 2 * 1024 * 1024;

export const MENSAGENS_IMAGEM = {
  tipo: "Escolha uma imagem JPG, PNG ou WebP.",
  tamanho: "A imagem deve ter no máximo 2 MB.",
  envio: "Não conseguimos enviar a imagem. Verifique sua conexão e tente novamente.",
};

/** Mensagem de erro do arquivo escolhido, ou null se ele pode ser usado. */
export function validarImagem(arquivo) {
  if (!TIPOS_IMAGEM.includes(arquivo.type)) return MENSAGENS_IMAGEM.tipo;
  if (arquivo.size > TAMANHO_MAXIMO_IMAGEM) return MENSAGENS_IMAGEM.tamanho;
  return null;
}
