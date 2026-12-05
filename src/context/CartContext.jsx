import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useStock } from "./StockContext.jsx";
import { useAuth } from "./AuthContext.jsx";
import { useToast } from "./ToastContext.jsx";
import * as carrinho from "../utils/carrinho.js";
import { proximoId } from "../utils/estoque.js";
import { arredondar, hojeIso } from "../utils/formatadores.js";
import { modoApi } from "../services/config.js";
import { ErroApi } from "../services/http.js";
import * as vendasApi from "../services/vendas.js";

/*
 * Vários carrinhos abertos ao mesmo tempo, com um carrinho atual.
 * Sempre existe pelo menos um carrinho: ao excluir ou finalizar o último,
 * um novo carrinho vazio é criado e passa a ser o atual. A numeração só
 * cresce (`ultimoNumero`), para nenhum nome de carrinho se repetir.
 *
 * No modo API cada carrinho é uma venda ABERTA no servidor (o nome vem do id da venda). A tela muda
 * na hora (mesmas funções puras do mock) e a alteração vai para a API numa fila, uma de cada vez,
 * para cliques rápidos não chegarem fora de ordem; a resposta do servidor substitui o carrinho.
 * Se a API recusar ou falhar, aparece um aviso e os carrinhos são recarregados do servidor.
 */

const CartContext = createContext(null);

const ERRO_SALVAR = "Não conseguimos salvar. Verifique sua conexão e tente novamente.";

function estadoInicial() {
  const primeiro = carrinho.criarCarrinho(1);
  return { carrinhos: [primeiro], atualId: primeiro.id, ultimoNumero: 1 };
}

/* Modo API, antes de os carrinhos chegarem do servidor: um carrinho vazio provisório (id 0). */
function estadoProvisorio() {
  const provisorio = carrinho.criarCarrinho(0);
  return { carrinhos: [provisorio], atualId: 0, ultimoNumero: 0 };
}

/* Acrescenta um carrinho vazio e o torna o atual. */
function comNovoCarrinho(estado, carrinhos = estado.carrinhos) {
  const novo = carrinho.criarCarrinho(estado.ultimoNumero + 1);
  return { carrinhos: [...carrinhos, novo], atualId: novo.id, ultimoNumero: novo.id };
}

/* Remove um carrinho e garante que reste um carrinho atual. */
function semCarrinho(estado, id) {
  const restantes = estado.carrinhos.filter((atual) => atual.id !== id);
  if (restantes.length === 0) return comNovoCarrinho(estado, []);
  const atualId = estado.atualId === id ? restantes[0].id : estado.atualId;
  return { ...estado, carrinhos: restantes, atualId };
}

/** Mensagem para o aviso: a do servidor (erro de campo) ou a de falha de conexão. */
function mensagemDoErro(erro) {
  if (erro instanceof ErroApi) {
    const primeira = Object.values(erro.erros)[0];
    if (primeira) return primeira;
  }
  return ERRO_SALVAR;
}

export function CartProvider({ children }) {
  const stock = useStock();
  const { produtos, lerDados, registrarVenda, incluirVendaFinalizada, recarregar } = stock;
  const { usuario } = useAuth();
  const { mostrarToast } = useToast();
  const [estado, setEstado] = useState(modoApi ? estadoProvisorio : estadoInicial);
  const estadoRef = useRef(estado);
  // Modal do carrinho (TL02): aberto pelo ícone do carrinho e por "Alterar carrinho".
  const [modalAberto, setModalAberto] = useState(false);
  const abrirModal = useCallback(() => setModalAberto(true), []);
  const fecharModal = useCallback(() => setModalAberto(false), []);

  const guardar = useCallback((novo) => {
    estadoRef.current = novo;
    setEstado(novo);
  }, []);

  const carrinhoDoEstado = useCallback(() => {
    const atual = estadoRef.current;
    return atual.carrinhos.find((item) => item.id === atual.atualId);
  }, []);

  // Aplica uma alteração ao carrinho atual. `operacao` devolve o carrinho novo ou { carrinho, erro }.
  const alterarAtual = useCallback(
    (operacao) => {
      const atual = estadoRef.current;
      const alvo = atual.carrinhos.find((item) => item.id === atual.atualId);
      const resultado = operacao(alvo);
      const { carrinho: novo, erro = null } = "itens" in resultado ? { carrinho: resultado } : resultado;
      if (novo !== alvo) {
        guardar({
          ...atual,
          carrinhos: atual.carrinhos.map((item) => (item.id === alvo.id ? novo : item)),
        });
      }
      return { erro };
    },
    [guardar],
  );

  const produtoPorId = useCallback(
    (id) => lerDados().produtos.find((produto) => produto.id === id),
    [lerDados],
  );

  // O cliente do carrinho define o preço do item que entra (empresa ou consumidor).
  const clienteDoCarrinho = useCallback(
    (alvo) => lerDados().clientes.find((cliente) => cliente.id === alvo.clienteId) ?? null,
    [lerDados],
  );

  // Troca o cliente e recalcula o preço dos itens que já estão no carrinho.
  const aplicarCliente = useCallback(
    (clienteId) => {
      const id = clienteId ?? null;
      const dados = lerDados();
      const cliente = id == null ? null : dados.clientes.find((item) => item.id === id) ?? null;
      return (atual) => carrinho.definirCliente(atual, id, { cliente, produtos: dados.produtos });
    },
    [lerDados],
  );

  /* ---------- Modo API: fila de chamadas e sincronização ---------- */

  const fila = useRef(Promise.resolve());
  const enfileirar = useCallback((tarefa) => {
    const promessa = fila.current.then(tarefa);
    fila.current = promessa.catch(() => {});
    return promessa;
  }, []);

  // Troca o carrinho pela versão do servidor (se ele ainda estiver na lista).
  const substituir = useCallback(
    (venda) => {
      const novo = vendasApi.carrinhoDaApi(venda);
      const atual = estadoRef.current;
      if (!atual.carrinhos.some((item) => item.id === novo.id)) return;
      guardar({ ...atual, carrinhos: atual.carrinhos.map((item) => (item.id === novo.id ? novo : item)) });
    },
    [guardar],
  );

  // Carrinhos abertos do servidor; sem nenhum, abre um.
  const carregarCarrinhos = useCallback(async () => {
    let abertas = await vendasApi.listarVendas("ABERTA");
    if (abertas.length === 0) abertas = [await vendasApi.criarVenda(null)];
    const carrinhos = abertas.map(vendasApi.carrinhoDaApi);
    const atual = estadoRef.current;
    const atualId = carrinhos.some((item) => item.id === atual.atualId) ? atual.atualId : carrinhos[0].id;
    guardar({ carrinhos, atualId, ultimoNumero: 0 });
  }, [guardar]);

  const falhou = useCallback(
    (erro) => {
      mostrarToast({ variante: "erro", mensagem: mensagemDoErro(erro) });
      enfileirar(carregarCarrinhos).catch(() => {});
    },
    [mostrarToast, enfileirar, carregarCarrinhos],
  );

  // Manda a alteração do carrinho `id` para a API, na fila; a resposta substitui o carrinho.
  const sincronizar = useCallback(
    (id, chamada) => {
      enfileirar(() => chamada(id)).then(substituir, falhou);
    },
    [enfileirar, substituir, falhou],
  );

  const idDaConta = usuario?.id ?? null;
  useEffect(() => {
    if (!modoApi) return;
    if (idDaConta == null) {
      guardar(estadoProvisorio());
      return;
    }
    enfileirar(carregarCarrinhos).catch(() =>
      mostrarToast({ variante: "erro", mensagem: ERRO_SALVAR }),
    );
  }, [idDaConta, guardar, enfileirar, carregarCarrinhos, mostrarToast]);

  const acoesApi = useMemo(
    () => ({
      adicionarProduto: (produtoId) => {
        const produto = produtoPorId(produtoId);
        const alvo = carrinhoDoEstado();
        if (!produto || alvo.id === 0 || produto.quantidade <= 0 || carrinho.encontrarItem(alvo, produtoId)) {
          return { erro: null };
        }
        const resultado = alterarAtual((atual) => carrinho.adicionarItem(atual, produto, clienteDoCarrinho(atual)));
        sincronizar(alvo.id, (id) => vendasApi.adicionarItem(id, produtoId));
        return resultado;
      },
      removerProduto: (produtoId) => {
        const alvo = carrinhoDoEstado();
        if (!carrinho.encontrarItem(alvo, produtoId)) return { erro: null };
        const resultado = alterarAtual((atual) => carrinho.removerItem(atual, produtoId));
        sincronizar(alvo.id, (id) => vendasApi.removerItem(id, produtoId));
        return resultado;
      },
      alterarQuantidade: (produtoId, quantidade) => {
        const produto = produtoPorId(produtoId);
        const alvo = carrinhoDoEstado();
        if (!produto || !carrinho.encontrarItem(alvo, produtoId)) return { erro: null };
        const resultado = alterarAtual((atual) => carrinho.alterarQuantidade(atual, produto, quantidade));
        if (resultado.erro) return resultado;
        const nova = carrinho.encontrarItem(carrinhoDoEstado(), produtoId).quantidade;
        sincronizar(alvo.id, (id) => vendasApi.alterarItem(id, produtoId, { quantidade: nova }));
        return resultado;
      },
      alterarDesconto: (produtoId, desconto) => {
        const produto = produtoPorId(produtoId);
        const alvo = carrinhoDoEstado();
        if (!produto || !carrinho.encontrarItem(alvo, produtoId)) return { erro: null };
        const resultado = alterarAtual((atual) => carrinho.alterarDesconto(atual, produto, desconto));
        if (resultado.erro) return resultado;
        sincronizar(alvo.id, (id) => vendasApi.alterarItem(id, produtoId, { desconto: arredondar(desconto) }));
        return resultado;
      },
      definirCliente: (clienteId) => {
        const alvo = carrinhoDoEstado();
        if (alvo.id === 0) return { erro: null };
        const resultado = alterarAtual(aplicarCliente(clienteId));
        sincronizar(alvo.id, (id) => vendasApi.trocarCliente(id, clienteId));
        return resultado;
      },

      criarCarrinho: () =>
        enfileirar(() => vendasApi.criarVenda(null))
          .then((venda) => {
            const novo = vendasApi.carrinhoDaApi(venda);
            const atual = estadoRef.current;
            const carrinhos = atual.carrinhos.filter((item) => item.id !== 0);
            guardar({ ...atual, carrinhos: [...carrinhos, novo], atualId: novo.id });
            return novo;
          })
          .catch(falhou),
      trocarCarrinho: (id) => {
        const atual = estadoRef.current;
        if (atual.carrinhos.some((item) => item.id === id)) guardar({ ...atual, atualId: id });
      },
      excluirCarrinho: (id) => {
        const atual = estadoRef.current;
        const restantes = atual.carrinhos.filter((item) => item.id !== id);
        guardar(
          restantes.length > 0
            ? { ...atual, carrinhos: restantes, atualId: atual.atualId === id ? restantes[0].id : atual.atualId }
            : estadoProvisorio(),
        );
        enfileirar(async () => {
          await vendasApi.excluirVenda(id);
          if (estadoRef.current.carrinhos.every((item) => item.id === 0)) {
            const novo = vendasApi.carrinhoDaApi(await vendasApi.criarVenda(null));
            guardar({ carrinhos: [novo], atualId: novo.id, ultimoNumero: 0 });
          }
        }).catch(falhou);
      },

      /**
       * Finaliza o carrinho atual no servidor (baixa o estoque e gera o número da venda), põe a venda
       * no Histórico e abre um carrinho novo. Retorna { venda } ou { erro }.
       */
      finalizarCompra: async () => {
        await fila.current; // espera as alterações do carrinho que ainda estão a caminho
        const alvo = carrinhoDoEstado();
        const erro = carrinho.validarFinalizacao(alvo, lerDados().produtos);
        if (erro || alvo.id === 0) return { erro: erro ?? carrinho.MENSAGENS_CARRINHO.erroFinalizar };

        let venda;
        try {
          venda = vendasApi.vendaDaApi(await enfileirar(() => vendasApi.finalizarVenda(alvo.id)));
        } catch (falha) {
          if (falha instanceof ErroApi && falha.tipo === "conflito") {
            recarregar();
            enfileirar(carregarCarrinhos).catch(() => {});
            return { erro: falha.erros.itens ?? carrinho.MENSAGENS_CARRINHO.erroFinalizar };
          }
          return { erro: carrinho.MENSAGENS_CARRINHO.erroFinalizar };
        }
        incluirVendaFinalizada(venda);

        // Após a compra, o atual passa a ser um novo carrinho vazio (TL19).
        const restantes = estadoRef.current.carrinhos.filter((item) => item.id !== alvo.id);
        guardar(restantes.length > 0 ? { ...estadoRef.current, carrinhos: restantes, atualId: restantes[0].id } : estadoProvisorio());
        try {
          const novo = vendasApi.carrinhoDaApi(await enfileirar(() => vendasApi.criarVenda(null)));
          const atual = estadoRef.current;
          const carrinhos = atual.carrinhos.filter((item) => item.id !== 0);
          guardar({ ...atual, carrinhos: [...carrinhos, novo], atualId: novo.id });
        } catch (falha) {
          falhou(falha);
        }
        return { venda };
      },
    }),
    [
      alterarAtual,
      aplicarCliente,
      carrinhoDoEstado,
      clienteDoCarrinho,
      produtoPorId,
      sincronizar,
      enfileirar,
      guardar,
      falhou,
      lerDados,
      recarregar,
      carregarCarrinhos,
      incluirVendaFinalizada,
    ],
  );

  const acoesMock = useMemo(
    () => ({
      adicionarProduto: (produtoId) => {
        const produto = produtoPorId(produtoId);
        return produto
          ? alterarAtual((atual) => carrinho.adicionarItem(atual, produto, clienteDoCarrinho(atual)))
          : { erro: null };
      },
      removerProduto: (produtoId) => alterarAtual((atual) => carrinho.removerItem(atual, produtoId)),
      alterarQuantidade: (produtoId, quantidade) =>
        alterarAtual((atual) => carrinho.alterarQuantidade(atual, produtoPorId(produtoId), quantidade)),
      alterarDesconto: (produtoId, desconto) =>
        alterarAtual((atual) => carrinho.alterarDesconto(atual, produtoPorId(produtoId), desconto)),
      definirCliente: (clienteId) => alterarAtual(aplicarCliente(clienteId)),

      criarCarrinho: () => {
        const novoEstado = comNovoCarrinho(estadoRef.current);
        guardar(novoEstado);
        return novoEstado.carrinhos.at(-1);
      },
      trocarCarrinho: (id) => {
        const atual = estadoRef.current;
        if (atual.carrinhos.some((item) => item.id === id)) guardar({ ...atual, atualId: id });
      },
      excluirCarrinho: (id) => guardar(semCarrinho(estadoRef.current, id)),

      /**
       * Finaliza o carrinho atual: registra a venda (cliente opcional), baixa o
       * estoque e cria o registro no Histórico. Retorna { venda } ou { erro }.
       */
      finalizarCompra: () => {
        const atual = estadoRef.current;
        const alvo = atual.carrinhos.find((item) => item.id === atual.atualId);
        const dados = lerDados();

        const erro = carrinho.validarFinalizacao(alvo, dados.produtos);
        if (erro) return { erro };

        const venda = carrinho.criarVenda(alvo, {
          produtos: dados.produtos,
          clientes: dados.clientes,
          categorias: dados.categorias,
          id: proximoId(dados.vendas),
          data: hojeIso(),
        });
        const resultado = registrarVenda(venda);
        if (resultado.erro) return { erro: carrinho.MENSAGENS_CARRINHO.erroFinalizar };

        // Após a compra, o atual passa a ser um novo carrinho vazio (TL19).
        const restantes = atual.carrinhos.filter((item) => item.id !== alvo.id);
        guardar(comNovoCarrinho(atual, restantes));
        return { venda: resultado.registro };
      },
    }),
    [alterarAtual, aplicarCliente, guardar, lerDados, produtoPorId, clienteDoCarrinho, registrarVenda],
  );

  const acoes = modoApi ? acoesApi : acoesMock;
  const carrinhoAtual = estado.carrinhos.find((item) => item.id === estado.atualId);

  const valor = useMemo(() => {
    const itens = carrinho.detalharItens(carrinhoAtual, produtos);
    return {
      carrinhos: estado.carrinhos,
      carrinhoAtual,
      itens,
      resumo: carrinho.calcularTotais(itens),
      estaNoCarrinho: (produtoId) => Boolean(carrinho.encontrarItem(carrinhoAtual, produtoId)),
      modalAberto,
      abrirModal,
      fecharModal,
      ...acoes,
    };
  }, [estado.carrinhos, carrinhoAtual, produtos, acoes, modalAberto, abrirModal, fecharModal]);

  return <CartContext.Provider value={valor}>{children}</CartContext.Provider>;
}

export function useCart() {
  const contexto = useContext(CartContext);
  if (!contexto) throw new Error("useCart precisa estar dentro de CartProvider.");
  return contexto;
}
