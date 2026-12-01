import { useRef } from "react";
import Modal from "../../components/Modal/Modal.jsx";
import Button from "../../components/Button/Button.jsx";
import TextField from "../../components/TextField/TextField.jsx";
import { usePeriodoViewModel } from "./PeriodoViewModel.js";

/** Modal "Seleção do período" (aberto por "Filtro Temporal"). */
export default function PeriodoView({ aberto, periodo, aoConfirmar, aoFechar }) {
  const inicioRef = useRef(null);
  const vm = usePeriodoViewModel({
    aberto,
    periodo,
    aoConfirmar,
    aoFechar,
    focarInicio: () => inicioRef.current?.focus(),
  });

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      titulo={vm.titulo}
      tamanho="medio"
      rodape={
        <>
          <Button variante="secundario" onClick={aoFechar}>
            Cancelar
          </Button>
          <Button onClick={vm.confirmar}>Confirmar</Button>
        </>
      }
    >
      <div className="periodo__campos">
        <TextField
          ref={inicioRef}
          rotulo="Data Início"
          type="date"
          value={vm.inicio}
          onChange={(evento) => vm.mudarInicio(evento.target.value)}
          erro={vm.erro}
        />
        <TextField
          rotulo="Data Fim"
          type="date"
          value={vm.fim}
          onChange={(evento) => vm.mudarFim(evento.target.value)}
        />
      </div>
    </Modal>
  );
}
