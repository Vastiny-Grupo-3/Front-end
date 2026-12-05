import { api } from "./http.js";
import { MAXIMO_CODIGOS, MENSAGENS_ESTOQUE } from "../utils/estoque.js";

/*
 * Produtos, estoque e histórico de cadastro pela API (docs/contrato-api.md). A API chama de `descricao`
 * o que o site chama de `nome`. O estado e a faixa efetiva o site calcula (`comEstoqueCalculado`).
 */

function dosDados(produto) {
  return {
    id: produto.id,
    codigos: Array.isArray(produto.codigos)
      ? produto.codigos.filter((codigo) => typeof codigo === "string" && codigo.trim() !== "")
      : [],
    nome: produto.descricao ?? "",
    categoriaId: produto.categoriaId,
    imagem: produto.imagem ?? "",
    valorCompra: Number(produto.valorCompra ?? 0),
    precoEmpresa: Number(produto.precoEmpresa ?? 0),
    precoConsumidor: Number(produto.precoConsumidor ?? 0),
    quantidade: Number(produto.quantidade ?? 0),
    faixaPropria: produto.faixaPropria ?? null,
  };
}

/** Campos do produto (já validados no site) no corpo que a API espera. */
function paraApi(campos, quantidade) {
  return {
    descricao: campos.nome,
    codigos: campos.codigos,
    categoriaId: campos.categoriaId,
    imagem: campos.imagem || null,
    valorCompra: campos.valorCompra,
    precoEmpresa: campos.precoEmpresa,
    precoConsumidor: campos.precoConsumidor,
    quantidade,
    faixaPropria: campos.faixaPropria ?? null,
  };
}

export async function listarProdutos() {
  const { data: lista } = await api.get("/produtos");
  return Array.isArray(lista) ? lista.map(dosDados) : [];
}

export async function criarProduto(campos, quantidade) {
  const { data } = await api.post("/produtos", paraApi(campos, quantidade));
  return dosDados(data);
}

export async function atualizarProduto(id, campos) {
  const { data } = await api.put(`/produtos/${id}`, paraApi(campos, null));
  return dosDados(data);
}

export async function excluirProduto(id) {
  await api.delete(`/produtos/${id}`);
}

/** Entrada de estoque; devolve o produto com a quantidade nova. */
export async function registrarEntrada(id, quantidade) {
  const { data } = await api.post(`/produtos/${id}/entradas`, { quantidade });
  return dosDados(data);
}

/** Saída de estoque (com justificativa); devolve o produto com a quantidade nova. */
export async function registrarSaida(id, quantidade, justificativa) {
  const { data } = await api.post(`/produtos/${id}/saidas`, { quantidade, justificativa });
  return dosDados(data);
}

/** Aba "Cadastro de Produtos" do histórico. */
export async function listarCadastros() {
  const { data: lista } = await api.get("/produtos/cadastros");
  return (Array.isArray(lista) ? lista : []).map((registro) => ({
    id: registro.id,
    produtoId: registro.produtoId,
    nome: registro.nome ?? "",
    categoria: registro.categoria ?? "",
    quantidadeInicial: Number(registro.quantidadeInicial ?? 0),
    valor: Number(registro.valor ?? 0),
    lucro: Number(registro.lucro ?? 0),
    lucroEmpresa: registro.lucroEmpresa == null ? null : Number(registro.lucroEmpresa),
    data: registro.data,
  }));
}

/** Abas Entrada e Saída do histórico (`tipo`: "ENTRADA" ou "SAIDA"). */
export async function listarMovimentacoes(tipo) {
  const { data: lista } = await api.get("/movimentacoes", { params: { tipo } });
  return (Array.isArray(lista) ? lista : []).map((movimento) => ({
    id: movimento.id,
    produtoId: movimento.produtoId,
    nome: movimento.nome ?? "",
    categoria: movimento.categoria ?? "",
    quantidadeAntes: movimento.quantidadeAntes,
    quantidadeDepois: movimento.quantidadeDepois,
    quantidade: movimento.quantidade,
    ...(movimento.justificativa ? { justificativa: movimento.justificativa } : {}),
    data: movimento.data,
  }));
}

/**
 * Erros de campo da API no formato do formulário de produto: `codigos` vira uma mensagem por
 * posição; `faixaPropria.bom` vira `bom`; o resto vira o erro geral do formulário.
 */
export function errosDoProduto(erro) {
  const erros = {};
  let geral = "";
  Object.entries(erro.erros).forEach(([campo, mensagem]) => {
    if (campo === "codigos") {
      erros.codigos = Array.from({ length: MAXIMO_CODIGOS }, (_, posicao) => (posicao === 0 ? mensagem : ""));
    } else if (campo.startsWith("faixaPropria.")) {
      erros[campo.replace("faixaPropria.", "")] = mensagem;
    } else if (!geral) {
      geral = campo === "imagem" ? mensagem : MENSAGENS_ESTOQUE.produtoIncompleto;
    }
  });
  return { ...(Object.keys(erros).length > 0 ? { erros } : {}), ...(geral ? { erro: geral } : {}) };
}
