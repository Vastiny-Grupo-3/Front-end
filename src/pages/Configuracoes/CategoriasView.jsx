import { useRef } from "react";
import { AlertTriangle, Pencil, Trash2 } from "lucide-react";
import Button from "../../components/Button/Button.jsx";
import DataTable from "../../components/DataTable/DataTable.jsx";
import Modal from "../../components/Modal/Modal.jsx";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal.jsx";
import TextField from "../../components/TextField/TextField.jsx";
import SectionCard from "./SectionCardView.jsx";
import { useCategoriaFormViewModel, useCategoriasViewModel } from "./CategoriasViewModel.js";

/** "Nova categoria" / "Editar categoria", com os mínimos de Bom, Médio, Ruim e Crítico. */
function CategoriaFormView({ aberto, categoria, aoFechar }) {
  const nomeRef = useRef(null);
  const vm = useCategoriaFormViewModel({
    aberto,
    categoria,
    aoFechar,
    focarCampo: (campo) =>
      campo === "nome" ? nomeRef.current?.focus() : document.getElementById(`categoria-${campo}`)?.focus(),
  });

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      titulo={vm.titulo}
      tamanho="medio"
      erro={vm.erroGeral}
      rodape={
        <>
          <Button variante="secundario" onClick={aoFechar}>
            Cancelar
          </Button>
          <Button type="submit" form="formulario-categoria" carregando={vm.enviando}>
            Salvar
          </Button>
        </>
      }
    >
      <form id="formulario-categoria" className="secao__formulario" onSubmit={vm.salvar} noValidate>
        <TextField
          ref={nomeRef}
          id="categoria-nome"
          rotulo="Nome da categoria"
          obrigatorio
          autoComplete="off"
          value={vm.nome}
          onChange={(evento) => vm.mudarNome(evento.target.value)}
          erro={vm.erros.nome}
        />
        <div className="secao__duas-colunas">
          {vm.camposFaixa.map(([chave, rotulo]) => (
            <TextField
              key={chave}
              id={`categoria-${chave}`}
              rotulo={rotulo}
              type="number"
              inputMode="numeric"
              min="0"
              step="1"
              obrigatorio
              value={vm.criterios[chave]}
              onChange={(evento) => vm.alterarCriterio(chave, evento.target.value)}
              erro={vm.erros[chave]}
            />
          ))}
        </div>
        <p className="secao__subtitulo">
          Produtos que usam a faixa da categoria são atualizados; produtos com faixa própria não mudam.
        </p>
      </form>
    </Modal>
  );
}

/** TL15 — cartão "Categorias de produtos" (RF42). */
export default function CategoriasView() {
  const vm = useCategoriasViewModel();
  const listaRef = useRef(null);

  const colunas = [
    {
      chave: "nome",
      titulo: "Categoria",
      renderizar: (linha) => <span id={`categoria-${linha.id}`}>{linha.nome}</span>,
    },
    { chave: "criterios", titulo: "Estoque mínimo", renderizar: (linha) => linha.textoCriterios },
    { chave: "associados", titulo: "Produtos associados", renderizar: (linha) => linha.associados },
    {
      chave: "acoes",
      titulo: "Ações",
      renderizar: (linha) => (
        <div className="secao__acoes-linha">
          <Button
            variante="icone"
            className="botao--leve"
            icone={Pencil}
            aria-label="Editar"
            aria-describedby={`categoria-${linha.id}`}
            onClick={() => vm.abrirEdicao(linha)}
          />
          <Button
            variante="icone"
            icone={Trash2}
            className="secao__excluir botao--leve"
            aria-label="Excluir"
            aria-describedby={`categoria-${linha.id}`}
            onClick={() => vm.pedirExclusao(linha)}
          />
        </div>
      ),
    },
  ];

  return (
    <SectionCard
      id="secao-categorias"
      titulo="Categorias de produtos"
      subtitulo="Cadastre e mantenha as categorias usadas no catálogo."
      acao={
        <Button variante="secundario" onClick={vm.abrirNova}>
          + Nova categoria
        </Button>
      }
    >
      <div ref={listaRef} tabIndex={-1} className="secao__lista">
        <DataTable legenda="Categorias de produtos" colunas={colunas} linhas={vm.linhas} />
      </div>

      <CategoriaFormView
        aberto={vm.modal?.tipo === "nova" || vm.modal?.tipo === "editar"}
        categoria={vm.modal?.tipo === "editar" ? vm.modal.categoria : null}
        aoFechar={vm.fechar}
      />

      <ConfirmModal
        aberto={vm.modal?.tipo === "excluir"}
        aoCancelar={vm.fechar}
        aoConfirmar={vm.confirmarExclusao}
        titulo={`Tem certeza que deseja excluir a categoria '${vm.modal?.categoria?.nome ?? ""}'?`}
        destrutivo
        confirmarDesabilitado={vm.associados > 0}
        carregando={vm.excluindo}
        erro={vm.erroExclusao}
        focoAoFechar={listaRef}
      >
        {vm.avisoAssociados && (
          <p className="secao__aviso" role="alert">
            <AlertTriangle className="secao__icone-erro" aria-hidden="true" focusable="false" />
            {vm.avisoAssociados}
          </p>
        )}
      </ConfirmModal>
    </SectionCard>
  );
}
