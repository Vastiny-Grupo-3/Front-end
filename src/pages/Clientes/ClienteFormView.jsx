import { useRef } from "react";
import Modal from "../../components/Modal/Modal.jsx";
import Button from "../../components/Button/Button.jsx";
import TextField from "../../components/TextField/TextField.jsx";
import TextArea from "../../components/TextArea/TextArea.jsx";
import SelectField from "../../components/SelectField/SelectField.jsx";
import { useClienteFormViewModel } from "./ClienteFormViewModel.js";

const ID_FORMULARIO = "formulario-cliente";

/** TL05 — "Cadastrar Novo Cliente" (sem `cliente`) ou "Editar dados do cliente". */
export default function ClienteFormView({ aberto, cliente, aoFechar }) {
  const nomeRef = useRef(null);
  const telefoneRef = useRef(null);
  const vm = useClienteFormViewModel({
    aberto,
    cliente,
    aoFechar,
    focarCampo: (campo) => (campo === "nome" ? nomeRef : telefoneRef).current?.focus(),
  });

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      titulo={vm.titulo}
      erro={vm.erroGeral}
      rodape={
        <>
          <Button variante="secundario" onClick={aoFechar}>
            Cancelar
          </Button>
          <Button type="submit" form={ID_FORMULARIO} carregando={vm.enviando}>
            Confirmar
          </Button>
        </>
      }
    >
      <form id={ID_FORMULARIO} className="cliente-formulario" onSubmit={vm.confirmar} noValidate>
        <TextField
          ref={nomeRef}
          rotulo="Nome"
          obrigatorio
          autoComplete="off"
          value={vm.valores.nome}
          onChange={vm.mudar("nome")}
          erro={vm.erros.nome}
        />
        <TextField
          ref={telefoneRef}
          rotulo="Telefone"
          type="tel"
          obrigatorio
          autoComplete="off"
          value={vm.valores.telefone}
          onChange={vm.mudar("telefone")}
          erro={vm.erros.telefone}
        />
        <SelectField
          rotulo="Tipo de cliente"
          obrigatorio
          value={vm.valores.tipo}
          onChange={vm.mudar("tipo")}
          opcoes={vm.opcoesTipo}
        />
        <TextArea rotulo="Descrição" value={vm.valores.descricao} onChange={vm.mudar("descricao")} />
      </form>
    </Modal>
  );
}
