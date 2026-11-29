import { api } from "./http.js";
import { formatarId } from "../utils/formatadores.js";

/*
 * Vendas e carrinhos pela API (docs/contrato-api.md). O carrinho é uma venda ABERTA; finalizar gera
 * o número e baixa o estoque no servidor. Toda rota devolve a venda inteira, com os totais já
 * calculados; aqui ela vira o carrinho (`carrinhoDaApi`) ou a venda do histórico (`vendaDaApi`) do site.
 */

const tipoPreco = (tipo) => (tipo === "EMPRESA" ? "empresa" : "pessoa-fisica");

/** Venda ABERTA → carrinho do site: { id, nome, clienteId, itens: [{ produtoId, quantidade, desconto, ... }] }. */
export function carrinhoDaApi(venda) {
  return {
    id: venda.id,
    nome: `Carrinho ${formatarId(venda.id)}`,
    clienteId: venda.clienteId ?? null,
    itens: (venda.itens ?? []).map((item) => ({
      produtoId: item.produtoId,
      quantidade: item.quantidade,
      desconto: Number(item.desconto ?? 0),
      tipoPreco: tipoPreco(item.tipoPreco),
      precoUnitario: Number(item.precoUnitario),
      custoUnitario: Number(item.custoUnitario),
    })),
  };
}

/** Venda FINALIZADA → venda do histórico do site (mesmo formato de `montarVenda`). */
export function vendaDaApi(venda) {
  return {
    id: venda.id,
    numero: venda.numero,
    data: String(venda.data ?? venda.dataCriacao ?? "").slice(0, 10),
    clienteId: venda.clienteId ?? null,
    clienteNome: venda.clienteNome ?? null,
    itens: (venda.itens ?? []).map((item) => ({
      produtoId: item.produtoId,
      codigo: item.codigo,
      nome: item.nome,
      imagem: item.imagem ?? "",
      categoriaId: item.categoriaId,
      categoria: item.categoria ?? "",
      quantidade: item.quantidade,
      tipoPreco: tipoPreco(item.tipoPreco),
      precoUnitario: Number(item.precoUnitario),
      custoUnitario: Number(item.custoUnitario),
      lucroUnitario: Number(item.lucroUnitario),
      desconto: Number(item.desconto),
      valorLinha: Number(item.valorLinha),
      total: Number(item.total),
      lucro: Number(item.lucro),
    })),
    subtotal: Number(venda.subtotal),
    descontos: Number(venda.descontos),
    valor: Number(venda.valor),
    lucro: Number(venda.lucro),
    quantidadeProdutos: venda.quantidadeProdutos,
  };
}

export async function listarVendas(status) {
  const { data: lista } = await api.get("/vendas", { params: { status } });
  return Array.isArray(lista) ? lista : [];
}

export async function criarVenda(clienteId = null) {
  const { data } = await api.post("/vendas", { clienteId });
  return data;
}

export async function trocarCliente(id, clienteId) {
  const { data } = await api.put(`/vendas/${id}`, { clienteId: clienteId ?? null });
  return data;
}

export async function excluirVenda(id) {
  await api.delete(`/vendas/${id}`);
}

export async function adicionarItem(id, produtoId) {
  const { data } = await api.post(`/vendas/${id}/itens`, { produtoId });
  return data;
}

/** `alteracao`: { quantidade } e/ou { desconto }. */
export async function alterarItem(id, produtoId, alteracao) {
  const { data } = await api.put(`/vendas/${id}/itens/${produtoId}`, alteracao);
  return data;
}

export async function removerItem(id, produtoId) {
  const { data } = await api.delete(`/vendas/${id}/itens/${produtoId}`);
  return data;
}

export async function finalizarVenda(id) {
  const { data } = await api.post(`/vendas/${id}/finalizar`);
  return data;
}
