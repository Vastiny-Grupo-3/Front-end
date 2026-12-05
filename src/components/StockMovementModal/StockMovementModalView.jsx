import { useRef } from "react";
import { AlertCircle } from "lucide-react";
import Modal from "../Modal/Modal.jsx";
import Button from "../Button/Button.jsx";
import Stepper from "../Stepper/Stepper.jsx";
import TextArea from "../TextArea/TextArea.jsx";
import { formatarMoeda } from "../../utils/formatadores.js";
import { useStockMovementModalViewModel } from "./StockMovementModalViewModel.js";
import "./StockMovementModal.css";

/**
 * TL13 "Adicionar Quantidade" (tipo "entrada") e TL14 "Diminuir Quantidade"
 * (tipo "saida", com justificativa obrigatória e limite do estoque).
 * Cada confirmação gera o registro no Histórico (Entrada ou Saída).
 */
export default function StockMovementModalView({ tipo, produto, aoFechar }) {
  const justificativaRef = useRef(null);
  const vm = useStockMovementModalViewModel({
    tipo,
    produto,
    aoFechar,
    focarCampo: (campo) => {
      if (campo === "quantidade") document.getElementById("movimento-quantidade")?.querySelector("input")?.focus();
      else justificativaRef.current?.focus();
    },
  });

  return (
    <Modal
      aberto={Boolean(produto)}
      aoFechar={aoFechar}
      titulo={vm.textos.titulo}
      subtitulo={vm.textos.subtitulo}
      tom={tipo}
      erro={vm.erroGeral}
      rodape={
        <>
          <Button variante="secundario" onClick={aoFechar}>
            Cancelar
          </Button>
          <Button variante={vm.saida ? "saida" : "entrada"} onClick={vm.confirmar} carregando={vm.enviando}>
            Confirmar
          </Button>
        </>
      }
    >
      {produto && (
        <>
          <dl className="movimento__produto">
            <div>
              <dt className="sr-only">Código</dt>
              <dd>{produto.codigos?.join(", ")}</dd>
            </div>
            <div>
              <dt className="sr-only">Nome</dt>
              <dd>{produto.nome}</dd>
            </div>
            <div>
              <dt>Valor Compra</dt>
              <dd>{formatarMoeda(produto.valorCompra)}</dd>
            </div>
            <div>
              <dt>Venda (Pessoa Física)</dt>
              <dd>{formatarMoeda(produto.precoConsumidor)}</dd>
            </div>
            <div>
              <dt>Venda (Empresa)</dt>
              <dd>{formatarMoeda(produto.precoEmpresa)}</dd>
            </div>
          </dl>

          <dl className="movimento__quantidades" aria-live="polite">
            <div>
              <dt>Quantidade Atual:</dt>
              <dd>{vm.atual}</dd>
            </div>
            <div>
              <dt>Quantidade Final:</dt>
              <dd className={vm.saida ? "movimento__final movimento__final--saida" : "movimento__final movimento__final--entrada"}>
                {vm.final}
              </dd>
            </div>
          </dl>

          <div id="movimento-quantidade" className="movimento__passo">
            <Stepper
              rotulo={`${vm.textos.passo}:`}
              variante="unitario"
              valor={vm.quantidade}
              min={0}
              max={vm.maximo}
              aoMudar={vm.mudarQuantidade}
            />
            {vm.erros.quantidade && (
              <p className="campo__mensagem-erro" role="alert">
                <AlertCircle className="campo__icone-erro" aria-hidden="true" focusable="false" />
                {vm.erros.quantidade}
              </p>
            )}
          </div>

          {vm.saida && (
            <TextArea
              ref={justificativaRef}
              rotulo="Justificativa"
              obrigatorio
              rows={3}
              value={vm.justificativa}
              onChange={(evento) => vm.mudarJustificativa(evento.target.value)}
              erro={vm.erros.justificativa}
            />
          )}
        </>
      )}
    </Modal>
  );
}
