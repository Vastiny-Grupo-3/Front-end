import { useRef } from "react";
import { Eye, Pencil, Trash2 } from "lucide-react";
import PageHeader from "../../components/PageHeader/PageHeaderView.jsx";
import Button from "../../components/Button/Button.jsx";
import DataTable from "../../components/DataTable/DataTable.jsx";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal.jsx";
import ClienteFormView from "./ClienteFormView.jsx";
import ClienteDetalhesView from "./ClienteDetalhesView.jsx";
import { formatarData, formatarId } from "../../utils/formatadores.js";
import { rotuloDoTipoCliente } from "../../utils/estoque.js";
import { useClientesViewModel } from "./ClientesViewModel.js";
import "./Clientes.css";

/** TL04 Clientes: lista com Detalhes, Editar e Excluir (modais da TL05). */
export default function ClientesView() {
  const vm = useClientesViewModel();
  // Depois de excluir, o botão que abriu o modal some: o foco vai para a lista.
  const listaRef = useRef(null);

  const colunas = [
    {
      chave: "id",
      titulo: "Id Cliente",
      ordenavel: true,
      primeiraDirecao: "asc",
      largura: "12%",
      renderizar: (linha) => formatarId(linha.id),
    },
    {
      chave: "nome",
      titulo: "Nome",
      ordenavel: true,
      primeiraDirecao: "asc",
      largura: "22%",
      renderizar: (linha) => <span id={`cliente-${linha.id}`}>{linha.nome}</span>,
    },
    {
      chave: "tipo",
      titulo: "Tipo de cliente",
      ordenavel: true,
      primeiraDirecao: "asc",
      largura: "18%",
      valorOrdenacao: (linha) => rotuloDoTipoCliente(linha.tipo),
      renderizar: (linha) => rotuloDoTipoCliente(linha.tipo),
    },
    { chave: "telefone", titulo: "Telefone", ordenavel: true, largura: "16%" },
    {
      chave: "dataCadastro",
      titulo: "Dt. Cadastro",
      ordenavel: true,
      primeiraDirecao: "desc",
      largura: "12%",
      valorOrdenacao: (linha) => linha.dataCadastro ?? "",
      renderizar: (linha) => (linha.dataCadastro ? formatarData(linha.dataCadastro) : "—"),
    },
    {
      chave: "compras",
      titulo: "Qtd. Compras",
      ordenavel: true,
      primeiraDirecao: "desc",
      largura: "8%",
      renderizar: (linha) => linha.compras,
    },
    {
      chave: "acoes",
      titulo: "Ações",
      largura: "12%",
      renderizar: (linha) => (
        <div className="clientes__acoes">
          <Button
            variante="icone"
            className="botao--leve"
            icone={Eye}
            aria-label="Detalhes"
            aria-describedby={`cliente-${linha.id}`}
            onClick={() => vm.abrirDetalhes(linha)}
          />
          <Button
            variante="icone"
            className="botao--leve"
            icone={Pencil}
            aria-label="Editar"
            aria-describedby={`cliente-${linha.id}`}
            onClick={() => vm.abrirEdicao(linha)}
          />
          <Button
            variante="icone"
            icone={Trash2}
            className="clientes__excluir botao--leve"
            aria-label="Excluir"
            aria-describedby={`cliente-${linha.id}`}
            onClick={() => vm.pedirExclusao(linha)}
          />
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        titulo="Todos os clientes"
        pesquisa={{
          rotulo: "Pesquisar clientes",
          placeholder: "Pesquisar clientes",
          valor: vm.pesquisa,
          aoMudar: vm.setPesquisa,
        }}
        acao={
          <Button className="clientes__cadastrar" onClick={vm.abrirCadastro}>
            Cadastrar Novo Cliente
          </Button>
        }
      />

      <div ref={listaRef} tabIndex={-1} className="clientes__lista">
        <DataTable
          legenda="Todos os clientes"
          colunas={colunas}
          linhas={vm.linhas}
          estado={vm.estadoTabela}
          aoTentarNovamente={vm.recarregar}
          mensagemVazio={vm.mensagemVazio}
          ordemInicial={{ chave: "nome", direcao: "asc" }}
        />
      </div>

      <ClienteFormView
        aberto={vm.modal?.tipo === "cadastrar" || vm.modal?.tipo === "editar"}
        cliente={vm.modal?.tipo === "editar" ? vm.modal.cliente : null}
        aoFechar={vm.fechar}
      />

      <ClienteDetalhesView
        cliente={vm.modal?.tipo === "detalhes" ? vm.modal.cliente : null}
        aoFechar={vm.fechar}
      />

      <ConfirmModal
        aberto={vm.modal?.tipo === "excluir"}
        aoCancelar={vm.fechar}
        aoConfirmar={vm.confirmarExclusao}
        focoAoFechar={listaRef}
        titulo={`Tem certeza que deseja excluir o cliente '${vm.modal?.cliente?.nome ?? ""}'?`}
        destrutivo
        carregando={vm.excluindo}
        erro={vm.erroExclusao}
      />
    </>
  );
}
