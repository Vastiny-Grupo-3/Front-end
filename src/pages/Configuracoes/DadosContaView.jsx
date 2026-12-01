import { useRef } from "react";
import { AlertCircle } from "lucide-react";
import Button from "../../components/Button/Button.jsx";
import TextField from "../../components/TextField/TextField.jsx";
import PasswordField from "../../components/PasswordField/PasswordField.jsx";
import SectionCard from "./SectionCardView.jsx";
import { useDadosContaViewModel } from "./DadosContaViewModel.js";

/** TL15 — cartão "Dados da conta" (RF41) com "Cadastrar nova conta" no cabeçalho. */
export default function DadosContaView({ aoCadastrarConta }) {
  const refs = { nome: useRef(null), email: useRef(null), senhaAtual: useRef(null), novaSenha: useRef(null) };
  const vm = useDadosContaViewModel({ focarCampo: (campo) => refs[campo]?.current?.focus() });

  return (
    <SectionCard
      id="secao-dados-conta"
      titulo="Dados da conta"
      subtitulo="Atualize suas informações pessoais e credenciais."
      acao={
        <Button variante="secundario" onClick={aoCadastrarConta}>
          Cadastrar nova conta
        </Button>
      }
    >
      <form className="secao__formulario" onSubmit={vm.salvar} noValidate>
        {vm.mensagemErro && (
          <p className="secao__erro" role="alert">
            <AlertCircle className="secao__icone-erro" aria-hidden="true" focusable="false" />
            {vm.mensagemErro}
          </p>
        )}
        <div className="secao__duas-colunas">
          <TextField
            ref={refs.nome}
            rotulo="Nome de usuário"
            obrigatorio
            autoComplete="name"
            value={vm.valores.nome}
            onChange={vm.mudar("nome")}
            erro={vm.erros.nome}
          />
          <TextField
            ref={refs.email}
            rotulo="E-mail da conta"
            obrigatorio
            type="email"
            autoComplete="email"
            value={vm.valores.email}
            onChange={vm.mudar("email")}
            erro={vm.erros.email}
          />
          <PasswordField
            ref={refs.senhaAtual}
            rotulo="Senha atual"
            autoComplete="current-password"
            value={vm.valores.senhaAtual}
            onChange={vm.mudar("senhaAtual")}
            erro={vm.erros.senhaAtual}
          />
          <PasswordField
            ref={refs.novaSenha}
            rotulo="Nova senha"
            autoComplete="new-password"
            placeholder="Digite a nova senha"
            value={vm.valores.novaSenha}
            onChange={vm.mudar("novaSenha")}
            erro={vm.erros.novaSenha}
          />
        </div>
        <div className="secao__rodape">
          <Button type="submit" carregando={vm.salvando}>
            Salvar alterações
          </Button>
        </div>
      </form>
    </SectionCard>
  );
}
