import { useEffect, useRef } from "react";
import { AlertCircle } from "lucide-react";
import Button from "../../components/Button/Button.jsx";
import TextField from "../../components/TextField/TextField.jsx";
import PasswordField from "../../components/PasswordField/PasswordField.jsx";
import { useLoginViewModel } from "./LoginViewModel.js";
import "./Login.css";

const AJUDA_SENHA = "A senha deve atender aos requisitos de segurança definidos pelo sistema.";

/** TL18 Login: cartão central com e-mail, senha e "Entrar". Sucesso leva ao Catálogo. */
export default function LoginView() {
  const refs = {
    email: useRef(null),
    senha: useRef(null),
    codigo: useRef(null),
    novaSenha: useRef(null),
  };
  const avisoRef = useRef(null);
  const vm = useLoginViewModel({ focarCampo: (campo) => refs[campo]?.current?.focus() });
  const { etapa, falhas, aviso } = vm;

  useEffect(() => {
    document.title = vm.tituloDaPagina;
  }, [vm.tituloDaPagina]);

  // Após uma tentativa sem sucesso (campos já reativados), o foco volta ao e-mail.
  useEffect(() => {
    if (falhas > 0) refs.email.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [falhas]);

  // Ao trocar de etapa, o foco vai para o primeiro campo dela (no login, só se não houver aviso).
  const primeiraEtapa = useRef(true);
  const avisoAtual = useRef(aviso);
  avisoAtual.current = aviso;
  useEffect(() => {
    if (primeiraEtapa.current) {
      primeiraEtapa.current = false;
      return;
    }
    if (etapa === "email") refs.email.current?.focus();
    else if (etapa === "codigo") refs.codigo.current?.focus();
    else if (etapa === "senha") refs.novaSenha.current?.focus();
    else if (!avisoAtual.current) refs.email.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [etapa]);

  useEffect(() => {
    if (aviso) avisoRef.current?.focus();
  }, [aviso]);

  return (
    <main id="conteudo-principal" tabIndex={-1} className="login">
      <div className="login__cartao">
        <div className="login__marca">
          {etapa === "entrar" ? (
            <h1 className="login__titulo">
              <img className="login__logo" src="/logo-dmc.png" alt="DMC Eletropeças" />
            </h1>
          ) : (
            <>
              <img className="login__logo" src="/logo-dmc.png" alt="" />
              <h1 className="login__titulo">Redefinir senha</h1>
            </>
          )}
          <p className="login__frase">{vm.frase}</p>
        </div>

        {etapa === "entrar" && (
          <form className="login__formulario" onSubmit={vm.enviar} noValidate>
            {aviso && (
              <p className="login__aviso" role="status" tabIndex={-1} ref={avisoRef}>
                {aviso}
              </p>
            )}
            <TextField
              ref={refs.email}
              rotulo="E-mail"
              obrigatorio
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="exemplo@email.com"
              value={vm.email}
              onChange={(evento) => vm.mudarEmail(evento.target.value)}
              erro={vm.erros.email}
              disabled={vm.entrando}
            />
            <PasswordField
              ref={refs.senha}
              rotulo="Senha"
              obrigatorio
              autoComplete="current-password"
              placeholder="Digite sua senha"
              value={vm.senha}
              onChange={(evento) => vm.mudarSenha(evento.target.value)}
              erro={vm.erros.senha}
              disabled={vm.entrando}
            />
            {vm.recuperacaoDisponivel && (
              <button type="button" className="login__esqueci" onClick={vm.abrirRecuperacao}>
                Esqueceu sua senha?
              </button>
            )}
            {vm.erroGeral && (
              <p className="login__erro" role="alert">
                <AlertCircle className="login__icone-erro" aria-hidden="true" focusable="false" />
                {vm.erroGeral}
              </p>
            )}
            <Button type="submit" className="login__entrar" carregando={vm.entrando}>
              Entrar
            </Button>
          </form>
        )}

        {etapa === "email" && (
          <form className="login__formulario" onSubmit={vm.continuarRecuperacao} noValidate>
            <TextField
              ref={refs.email}
              rotulo="E-mail"
              obrigatorio
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="exemplo@email.com"
              value={vm.email}
              onChange={(evento) => vm.mudarEmail(evento.target.value)}
              erro={vm.erros.email}
            />
            <Button type="submit" className="login__entrar">
              Continuar
            </Button>
            <button type="button" className="login__voltar" onClick={vm.voltarAoLogin}>
              Voltar ao login
            </button>
          </form>
        )}

        {etapa === "codigo" && (
          <form className="login__formulario" onSubmit={vm.confirmarCodigo} noValidate>
            <p className="login__simulacao">
              O envio de e-mail ainda não está disponível. O código enviado para {vm.email} é{" "}
              <strong className="login__codigo">{vm.codigoEnviado}</strong>.
            </p>
            {vm.avisoCodigo && (
              <p className="login__aviso" role="status">
                {vm.avisoCodigo}
              </p>
            )}
            <TextField
              ref={refs.codigo}
              rotulo="Código de confirmação"
              obrigatorio
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="000000"
              value={vm.codigo}
              onChange={(evento) => vm.mudarCodigo(evento.target.value)}
              erro={vm.erros.codigo}
            />
            <Button type="submit" className="login__entrar">
              Confirmar código
            </Button>
            <button type="button" className="login__voltar" onClick={vm.reenviarCodigo}>
              Reenviar código
            </button>
            <button type="button" className="login__voltar" onClick={vm.voltarAoEmail}>
              Voltar
            </button>
          </form>
        )}

        {etapa === "senha" && (
          <form className="login__formulario" onSubmit={vm.salvarNovaSenha} noValidate>
            <PasswordField
              ref={refs.novaSenha}
              rotulo="Nova senha"
              obrigatorio
              autoComplete="new-password"
              placeholder="Crie uma senha"
              ajuda={AJUDA_SENHA}
              value={vm.novaSenha}
              onChange={(evento) => vm.mudarNovaSenha(evento.target.value)}
              erro={vm.erros.senha}
            />
            <PasswordField
              rotulo="Confirmar senha"
              obrigatorio
              autoComplete="new-password"
              placeholder="Digite novamente a senha"
              value={vm.confirmacao}
              onChange={(evento) => vm.mudarConfirmacao(evento.target.value)}
              erro={vm.erros.confirmacao}
            />
            <Button type="submit" className="login__entrar">
              Salvar nova senha
            </Button>
            <button type="button" className="login__voltar" onClick={vm.voltarAoCodigo}>
              Voltar
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
