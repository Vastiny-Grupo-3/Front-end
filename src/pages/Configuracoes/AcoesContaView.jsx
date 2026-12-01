import { useRef } from "react";
import Button from "../../components/Button/Button.jsx";
import Modal from "../../components/Modal/Modal.jsx";
import PasswordField from "../../components/PasswordField/PasswordField.jsx";
import SectionCard from "./SectionCardView.jsx";
import { useAcoesContaViewModel, useExcluirContaViewModel } from "./AcoesContaViewModel.js";

/** TL20 — "Excluir conta": confirmação com a senha atual (RF44). */
function ExcluirContaView({ aberto, aoFechar }) {
  const senhaRef = useRef(null);
  const vm = useExcluirContaViewModel({ aberto, focarSenha: () => senhaRef.current?.focus() });

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      titulo="Excluir conta"
      tamanho="pequeno"
      rodape={
        <>
          <Button variante="secundario" onClick={aoFechar}>
            Cancelar
          </Button>
          <Button variante="destrutivo" type="submit" form="formulario-excluir-conta" carregando={vm.excluindo}>
            Excluir conta
          </Button>
        </>
      }
    >
      <form id="formulario-excluir-conta" className="secao__formulario" onSubmit={vm.excluir} noValidate>
        <p className="secao__texto">
          Tem certeza que deseja excluir sua conta? Você perderá o acesso. Esta ação não pode ser
          desfeita.
        </p>
        <PasswordField
          ref={senhaRef}
          rotulo="Senha atual"
          obrigatorio
          autoComplete="current-password"
          value={vm.senha}
          onChange={(evento) => vm.mudarSenha(evento.target.value)}
          erro={vm.erro}
        />
      </form>
    </Modal>
  );
}

/** TL15 — cartão "Ações da conta": "Sair da conta" e "Excluir conta". */
export default function AcoesContaView() {
  const vm = useAcoesContaViewModel();

  return (
    <SectionCard
      id="secao-acoes-conta"
      titulo="Ações da conta"
      subtitulo="Sair encerra sua sessão. Excluir conta remove seu acesso."
      perigo
      acao={
        <div className="secao__botoes">
          <Button variante="secundario" onClick={vm.sairDaConta}>
            Sair da conta
          </Button>
          <Button variante="destrutivo" onClick={vm.abrirExclusao}>
            Excluir conta
          </Button>
        </div>
      }
    >
      <ExcluirContaView aberto={vm.excluindo} aoFechar={vm.fecharExclusao} />
    </SectionCard>
  );
}
