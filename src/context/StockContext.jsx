import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { dadosIniciais } from "../data/index.js";
import { useAuth } from "./AuthContext.jsx";
import { modoApi } from "../services/config.js";
import * as clientesApi from "../services/clientes.js";
import * as categoriasApi from "../services/categorias.js";
import * as produtosApi from "../services/produtos.js";
import * as vendasApi from "../services/vendas.js";
import { ErroApi } from "../services/http.js";
import * as estoque from "../utils/estoque.js";
import { hojeIso } from "../utils/formatadores.js";

/*
 * Dados da empresa (produtos, categorias, clientes e histórico), os mesmos
 * para todas as contas. Mock em memória: recarregar a página volta aos dados
 * iniciais de src/data/.
 *
 * No modo API (VITE_API_URL) tudo vem da API: clientes, categorias, produtos, vendas finalizadas,
 * entradas, saídas e os históricos de cadastro são carregados ao entrar. Cadastrar, editar e
 * excluir clientes, categorias e produtos, e as entradas e saídas, validam no site, chamam a API
 * e só então mudam a lista (ações assíncronas). A venda é finalizada pelo carrinho (CartContext),
 * que entrega a venda do servidor em `incluirVendaFinalizada`.
 *
 * Cada ação devolve o resultado da função pura: { erro?, erros?, registro? } (no modo API, numa Promise).
 */

const StockContext = createContext(null);

const dadosDoModo = modoApi
  ? {
      categorias: [],
      produtos: [],
      clientes: [],
      vendas: [],
      entradas: [],
      saidas: [],
      cadastrosProdutos: [],
      cadastrosClientes: [],
    }
  : dadosIniciais;

/** Erro de uma chamada de categoria → { erros } do formulário; falhas de rede e do servidor são lançadas. */
function resultadoDeErroDeCategoria(erro) {
  if (erro instanceof ErroApi && ["validacao", "conflito"].includes(erro.tipo)) {
    const erros = categoriasApi.errosDosCampos(erro);
    if (Object.keys(erros).length > 0) return { erros };
  }
  throw erro;
}

/** Erro de uma chamada de produto → { erro, erros } do formulário; falhas de rede e do servidor são lançadas. */
function resultadoDeErroDeProduto(erro) {
  if (erro instanceof ErroApi && ["validacao", "conflito"].includes(erro.tipo)) {
    const resultado = produtosApi.errosDoProduto(erro);
    return resultado.erro || resultado.erros ? resultado : { erro: estoque.MENSAGENS_ESTOQUE.produtoIncompleto };
  }
  throw erro;
}

/** Erro de entrada ou saída → { erros } por campo (quantidade, justificativa); o resto é lançado. */
function resultadoDeErroDeMovimento(erro) {
  if (erro instanceof ErroApi && ["validacao", "conflito"].includes(erro.tipo) && Object.keys(erro.erros).length > 0) {
    return { erros: erro.erros };
  }
  throw erro;
}

export function StockProvider({ children }) {
  const { usuario } = useAuth();
  const [dados, setDados] = useState(dadosDoModo);
  const dadosRef = useRef(dadosDoModo);
  const [statusClientes, setStatusClientes] = useState(modoApi ? "carregando" : "pronto");
  // Categorias e produtos: "carregando" | "pronto" | "erro". Com os mocks é sempre "pronto".
  const [status, setStatus] = useState(modoApi ? "carregando" : "pronto");

  // Aplica uma função pura sobre os dados mais recentes e guarda o resultado.
  const aplicar = useCallback((operacao) => {
    const resultado = operacao(dadosRef.current);
    if (resultado.dados !== dadosRef.current) {
      dadosRef.current = resultado.dados;
      setDados(resultado.dados);
    }
    const { dados: _ignorado, ...retorno } = resultado;
    return retorno;
  }, []);

  // Carrega os clientes da API, mantendo a descrição que a API ainda não devolve.
  const carregarClientes = useCallback(async () => {
    if (!modoApi) return;
    setStatusClientes("carregando");
    try {
      const lista = await clientesApi.listarClientes();
      const atuais = dadosRef.current.clientes;
      const clientes = lista.map((cliente) => ({
        ...cliente,
        descricao: cliente.descricao ?? atuais.find((atual) => atual.id === cliente.id)?.descricao ?? "",
        tipo: cliente.tipo ?? atuais.find((atual) => atual.id === cliente.id)?.tipo ?? "pessoa-fisica",
      }));
      dadosRef.current = { ...dadosRef.current, clientes };
      setDados(dadosRef.current);
      setStatusClientes("pronto");
    } catch {
      setStatusClientes("erro");
    }
  }, []);

  // Carrega categorias e produtos da API (a faixa e o estado dos produtos o site calcula).
  const carregarCadastros = useCallback(async () => {
    if (!modoApi) return;
    setStatus("carregando");
    try {
      const [categorias, produtos, vendas, entradas, saidas, cadastrosProdutos, cadastrosClientes] =
        await Promise.all([
          categoriasApi.listarCategorias(),
          produtosApi.listarProdutos(),
          vendasApi.listarVendas("FINALIZADA").then((lista) => lista.map(vendasApi.vendaDaApi)),
          produtosApi.listarMovimentacoes("ENTRADA"),
          produtosApi.listarMovimentacoes("SAIDA"),
          produtosApi.listarCadastros(),
          clientesApi.listarVersoes(),
        ]);
      dadosRef.current = {
        ...dadosRef.current,
        categorias,
        produtos,
        vendas,
        entradas,
        saidas,
        cadastrosProdutos,
        cadastrosClientes,
      };
      setDados(dadosRef.current);
      setStatus("pronto");
    } catch {
      setStatus("erro");
    }
  }, []);

  // Recarrega só uma lista do histórico depois de uma ação (o servidor gera id, data e antes/depois).
  const recarregarLista = useCallback(async (chave, buscar) => {
    try {
      const lista = await buscar();
      dadosRef.current = { ...dadosRef.current, [chave]: lista };
      setDados(dadosRef.current);
    } catch {
      // A ação já deu certo; a lista se acerta na próxima carga.
    }
  }, []);

  const idDaConta = usuario?.id ?? null;
  useEffect(() => {
    if (idDaConta == null) return;
    carregarClientes();
    carregarCadastros();
  }, [idDaConta, carregarClientes, carregarCadastros]);

  // Clientes pela API: validam no site, chamam a API e só então atualizam a lista.
  // Falhas de rede ou do servidor são lançadas (a tela mostra a mensagem de erro ao salvar).
  const acoesClientesApi = useMemo(
    () => ({
      cadastrarCliente: async (entrada) => {
        const erros = estoque.validarCliente(entrada);
        if (Object.keys(erros).length > 0) return { erros };
        const campos = estoque.camposCliente(entrada);
        const salvo = await clientesApi.criarCliente(campos);
        const cliente = {
          ...campos,
          ...salvo,
          descricao: salvo.descricao ?? campos.descricao,
          tipo: salvo.tipo ?? campos.tipo,
        };
        return aplicar((d) => estoque.incluirCliente(d, cliente, hojeIso()));
      },
      editarCliente: async (id, entrada) => {
        const erros = estoque.validarCliente(entrada);
        if (Object.keys(erros).length > 0) return { erros };
        await clientesApi.atualizarCliente(id, estoque.camposCliente(entrada));
        return aplicar((d) => estoque.editarCliente(d, id, entrada, hojeIso()));
      },
      excluirCliente: async (id) => {
        await clientesApi.excluirCliente(id);
        return aplicar((d) => estoque.excluirCliente(d, id));
      },
    }),
    [aplicar],
  );

  // Categorias pela API: validam no site (nome repetido e faixa), chamam a API e só então atualizam a lista.
  const acoesCategoriasApi = useMemo(
    () => ({
      criarCategoria: async (entrada) => {
        const montado = estoque.montarCategoria(dadosRef.current, entrada);
        if (montado.erros) return { erros: montado.erros };
        try {
          const salva = await categoriasApi.criarCategoria(montado);
          return aplicar((d) => ({ dados: { ...d, categorias: [...d.categorias, salva] }, registro: salva }));
        } catch (erro) {
          return resultadoDeErroDeCategoria(erro);
        }
      },
      editarCategoria: async (id, entrada) => {
        const montado = estoque.montarCategoria(dadosRef.current, entrada, id);
        if (montado.erros) return { erros: montado.erros };
        try {
          const salva = await categoriasApi.atualizarCategoria(id, montado);
          return aplicar((d) => ({
            dados: { ...d, categorias: d.categorias.map((categoria) => (categoria.id === id ? salva : categoria)) },
          }));
        } catch (erro) {
          return resultadoDeErroDeCategoria(erro);
        }
      },
      // Categoria com produtos (409): devolve a mensagem do servidor em `erro`.
      excluirCategoria: async (id) => {
        try {
          await categoriasApi.excluirCategoria(id);
        } catch (erro) {
          if (erro instanceof ErroApi && erro.tipo === "conflito") {
            return { erro: erro.erros.categoria ?? estoque.MENSAGENS_ESTOQUE.categoriaComProdutos(estoque.contarProdutosDaCategoria(dadosRef.current, id)) };
          }
          throw erro;
        }
        return aplicar((d) => ({ dados: { ...d, categorias: d.categorias.filter((categoria) => categoria.id !== id) } }));
      },
    }),
    [aplicar],
  );

  // Produtos e estoque pela API: validam no site com as mesmas regras do mock, chamam a API e só então
  // atualizam a lista; o histórico (cadastro, entradas, saídas) é recarregado do servidor.
  const acoesProdutosApi = useMemo(
    () => ({
      cadastrarProduto: async (entrada) => {
        const { campos, erro, erros } = estoque.montarProduto(entrada, true, dadosRef.current);
        if (erro || erros) return { erro, erros };
        try {
          const salvo = await produtosApi.criarProduto(campos, entrada.quantidade);
          const resultado = aplicar((d) => ({ dados: { ...d, produtos: [...d.produtos, salvo] }, registro: salvo }));
          recarregarLista("cadastrosProdutos", produtosApi.listarCadastros);
          return resultado;
        } catch (falha) {
          return resultadoDeErroDeProduto(falha);
        }
      },
      editarProduto: async (id, entrada) => {
        const { campos, erro, erros } = estoque.montarProduto(entrada, false, dadosRef.current, id);
        if (erro || erros) return { erro, erros };
        try {
          const salvo = await produtosApi.atualizarProduto(id, campos);
          return aplicar((d) => ({
            dados: { ...d, produtos: d.produtos.map((produto) => (produto.id === id ? salvo : produto)) },
          }));
        } catch (falha) {
          return resultadoDeErroDeProduto(falha);
        }
      },
      excluirProduto: async (id) => {
        await produtosApi.excluirProduto(id);
        return aplicar((d) => ({ dados: { ...d, produtos: d.produtos.filter((produto) => produto.id !== id) } }));
      },
      registrarEntrada: async (id, quantidade) => {
        const conferido = estoque.registrarEntrada(dadosRef.current, id, quantidade, hojeIso());
        if (conferido.erro) return { erro: conferido.erro };
        try {
          const salvo = await produtosApi.registrarEntrada(id, quantidade);
          aplicar((d) => ({ dados: { ...d, produtos: d.produtos.map((produto) => (produto.id === id ? salvo : produto)) } }));
          await recarregarLista("entradas", () => produtosApi.listarMovimentacoes("ENTRADA"));
          return {};
        } catch (falha) {
          return resultadoDeErroDeMovimento(falha);
        }
      },
      registrarSaida: async (id, quantidade, justificativa) => {
        const conferido = estoque.registrarSaida(dadosRef.current, id, quantidade, justificativa, hojeIso());
        if (conferido.erros) return { erros: conferido.erros };
        try {
          const salvo = await produtosApi.registrarSaida(id, quantidade, justificativa.trim());
          aplicar((d) => ({ dados: { ...d, produtos: d.produtos.map((produto) => (produto.id === id ? salvo : produto)) } }));
          await recarregarLista("saidas", () => produtosApi.listarMovimentacoes("SAIDA"));
          return {};
        } catch (falha) {
          return resultadoDeErroDeMovimento(falha);
        }
      },
      // Venda finalizada pelo servidor: entra no histórico e o estoque dos itens baixa aqui também.
      incluirVendaFinalizada: (venda) =>
        aplicar((d) => ({
          dados: {
            ...d,
            vendas: [...d.vendas, venda],
            produtos: d.produtos.map((produto) => {
              const vendido = venda.itens.find((item) => item.produtoId === produto.id);
              return vendido ? { ...produto, quantidade: produto.quantidade - vendido.quantidade } : produto;
            }),
          },
          registro: venda,
        })),
    }),
    [aplicar, recarregarLista],
  );

  const acoes = useMemo(
    () => ({
      cadastrarProduto: (entrada) => aplicar((d) => estoque.cadastrarProduto(d, entrada, hojeIso())),
      editarProduto: (id, entrada) => aplicar((d) => estoque.editarProduto(d, id, entrada)),
      excluirProduto: (id) => aplicar((d) => estoque.excluirProduto(d, id)),
      registrarEntrada: (id, quantidade) =>
        aplicar((d) => estoque.registrarEntrada(d, id, quantidade, hojeIso())),
      registrarSaida: (id, quantidade, justificativa) =>
        aplicar((d) => estoque.registrarSaida(d, id, quantidade, justificativa, hojeIso())),
      registrarVenda: (venda) => aplicar((d) => estoque.registrarVenda(d, venda)),
      cadastrarCliente: (entrada) => aplicar((d) => estoque.cadastrarCliente(d, entrada, hojeIso())),
      editarCliente: (id, entrada) => aplicar((d) => estoque.editarCliente(d, id, entrada, hojeIso())),
      excluirCliente: (id) => aplicar((d) => estoque.excluirCliente(d, id)),
      criarCategoria: (entrada) => aplicar((d) => estoque.criarCategoria(d, entrada)),
      editarCategoria: (id, entrada) => aplicar((d) => estoque.editarCategoria(d, id, entrada)),
      excluirCategoria: (id) => aplicar((d) => estoque.excluirCategoria(d, id)),
      ...(modoApi ? { ...acoesClientesApi, ...acoesCategoriasApi, ...acoesProdutosApi } : {}),
    }),
    [aplicar, acoesClientesApi, acoesCategoriasApi, acoesProdutosApi],
  );

  // Leitura dos dados mais recentes (útil para quem precisa calcular antes de agir).
  const lerDados = useCallback(() => dadosRef.current, []);

  // `status` e `recarregar` ("Tentar novamente") são da carga de categorias e produtos.
  const recarregar = carregarCadastros;

  // Os produtos chegam às telas com a faixa efetiva e o estado já calculados; por isso o
  // estado se atualiza sozinho após venda, entrada, saída ou edição de faixa.
  // `lerDados()` continua devolvendo os dados brutos (só o carrinho o usa).
  const produtos = useMemo(
    () => estoque.comEstoqueCalculado(dados.produtos, dados.categorias),
    [dados.produtos, dados.categorias],
  );

  // `statusClientes` e `recarregarClientes` são só da lista de clientes (vêm da API no modo API).
  const valor = useMemo(
    () => ({
      ...dados,
      produtos,
      ...acoes,
      lerDados,
      status,
      recarregar,
      statusClientes,
      recarregarClientes: carregarClientes,
    }),
    [dados, produtos, acoes, lerDados, status, recarregar, statusClientes, carregarClientes],
  );

  return <StockContext.Provider value={valor}>{children}</StockContext.Provider>;
}

export function useStock() {
  const contexto = useContext(StockContext);
  if (!contexto) throw new Error("useStock precisa estar dentro de StockProvider.");
  return contexto;
}
