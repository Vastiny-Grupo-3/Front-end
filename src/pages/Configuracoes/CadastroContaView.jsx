import { useRef } from "react";
import Modal from "../../components/Modal/Modal.jsx";
import Button from "../../components/Button/Button.jsx";
import TextField from "../../components/TextField/TextField.jsx";
import PasswordField from "../../components/PasswordField/PasswordField.jsx";
import { useCadastroContaViewModel } from "./CadastroContaViewModel.js";

const ID_FORMULARIO = "formulario-nova-conta";

/** TL16 — "Cadastrar nova conta". */
export default function CadastroContaView({ aberto, aoFechar }) {
  const refs = { nome: useRef(null), email: useRef(null), senha: useRef(null), confirmacao: useRef(null) };
  const vm = useCadastroContaViewModel({ aberto, aoFechar, focarCampo: (campo) => refs[campo]?.current?.focus() });

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      titulo="Cadastrar nova conta"
      subtitulo="Preencha os campos abaixo para cadastrar um novo usuário."
      erro={vm.erroGeral}
      tamanho="largo"
      mostrarFechar
      rodapeADireita
      rodape={
        <>
          <Button variante="secundario" onClick={aoFechar}>
            Cancelar
          </Button>
          <Button type="submit" form={ID_FORMULARIO} className="nova-conta__cadastrar" carregando={vm.enviando}>
            Cadastrar conta
          </Button>
        </>
      }
    >
      <form id={ID_FORMULARIO} className="nova-conta" onSubmit={vm.cadastrar} noValidate>
        <div className="secao__duas-colunas">
          <TextField
            ref={refs.nome}
            rotulo="Nome de usuário"
            obrigatorio
            autoComplete="off"
            placeholder="Digite o nome completo"
            value={vm.valores.nome}
            onChange={vm.mudar("nome")}
            erro={vm.erros.nome}
          />
          <TextField
            ref={refs.email}
            rotulo="E-mail da conta"
            type="email"
            obrigatorio
            autoComplete="off"
            placeholder="exemplo@email.com"
            value={vm.valores.email}
            onChange={vm.mudar("email")}
            erro={vm.erros.email}
          />
          <PasswordField
            ref={refs.senha}
            rotulo="Senha"
            obrigatorio
            autoComplete="new-password"
            placeholder="Crie uma senha"
            ajuda="A senha deve atender aos requisitos de segurança definidos pelo sistema."
            value={vm.valores.senha}
            onChange={vm.mudar("senha")}
            erro={vm.erros.senha}
          />
          <PasswordField
            ref={refs.confirmacao}
            rotulo="Confirmar senha"
            obrigatorio
            autoComplete="new-password"
            placeholder="Digite novamente a senha"
            value={vm.valores.confirmacao}
            onChange={vm.mudar("confirmacao")}
            erro={vm.erros.confirmacao}
          />
        </div>
        <div className="nova-conta__acesso">
          <h3 className="nova-conta__titulo-acesso">Acesso</h3>
          <p className="nova-conta__texto">A nova conta poderá acessar as funcionalidades do sistema.</p>
        </div>
      </form>
    </Modal>
  );
}
