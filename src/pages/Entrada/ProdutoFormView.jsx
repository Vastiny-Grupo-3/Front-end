import { useId, useRef } from "react";
import Modal from "../../components/Modal/Modal.jsx";
import Button from "../../components/Button/Button.jsx";
import TextField from "../../components/TextField/TextField.jsx";
import SelectField from "../../components/SelectField/SelectField.jsx";
import { enderecoDaImagem, formatarMoeda } from "../../utils/formatadores.js";
import { useProdutoFormViewModel } from "./ProdutoFormViewModel.js";

const ID_FORMULARIO = "formulario-produto";

/** TL13 — "Novo Produto" (sem `produto`) ou "Editar Produto". */
export default function ProdutoFormView({ aberto, produto, aoFechar }) {
  const refs = {
    codigo: useRef(null),
    codigo2: useRef(null),
    codigo3: useRef(null),
    codigo4: useRef(null),
    nome: useRef(null),
    categoriaId: useRef(null),
    valorCompra: useRef(null),
    precoConsumidor: useRef(null),
    precoEmpresa: useRef(null),
    quantidade: useRef(null),
  };
  const idImagem = `imagem-${useId()}`;
  const idLucroConsumidor = `lucro-consumidor-${useId()}`;
  const idLucroEmpresa = `lucro-empresa-${useId()}`;
  const idNotaLucro = `nota-lucro-${useId()}`;

  function focarCampo(campo) {
    if (campo.startsWith("faixa:")) document.getElementById(`produto-faixa-${campo.slice(6)}`)?.focus();
    else refs[campo]?.current?.focus();
  }

  const vm = useProdutoFormViewModel({ aberto, produto, aoFechar, focarCampo });

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      titulo={vm.titulo}
      erro={vm.erro}
      rodape={
        <>
          <Button variante="secundario" onClick={aoFechar}>
            Cancelar
          </Button>
          <Button type="submit" form={ID_FORMULARIO} carregando={vm.ocupado}>
            {vm.textoConfirmar}
          </Button>
        </>
      }
    >
      <form id={ID_FORMULARIO} className="produto-formulario" onSubmit={vm.confirmar} noValidate>
        <div className="campo produto-formulario__imagem">
          <label htmlFor={idImagem} className="campo__rotulo">
            Imagem
          </label>
          <div className="produto-formulario__linha-imagem">
            {vm.valores.imagem ? (
              <img className="produto-formulario__previa" src={enderecoDaImagem(vm.valores.imagem)} alt="" />
            ) : (
              <span className="produto-formulario__previa" aria-hidden="true" />
            )}
            <input
              id={idImagem}
              type="file"
              accept={vm.tiposImagem}
              className="produto-formulario__arquivo"
              disabled={vm.enviandoImagem}
              aria-invalid={vm.erroImagem ? true : undefined}
              aria-describedby={vm.erroImagem ? `${idImagem}-erro` : undefined}
              onChange={vm.escolherImagem}
            />
          </div>
          {vm.enviandoImagem && (
            <p className="produto-formulario__aviso-imagem" role="status">
              Enviando imagem…
            </p>
          )}
          {vm.erroImagem && (
            <p id={`${idImagem}-erro`} className="produto-formulario__erro-imagem" role="alert">
              {vm.erroImagem}
            </p>
          )}
        </div>

        <div className="produto-formulario__duas-colunas">
          <TextField
            ref={refs.codigo}
            rotulo="Código"
            obrigatorio
            autoComplete="off"
            value={vm.valores.codigos[0]}
            onChange={vm.mudarCodigo(0)}
            erro={vm.errosCodigos[0] || undefined}
            aria-invalid={vm.invalido("codigo")}
          />
          <TextField
            ref={refs.codigo2}
            rotulo="Código 2"
            autoComplete="off"
            value={vm.valores.codigos[1]}
            onChange={vm.mudarCodigo(1)}
            erro={vm.errosCodigos[1] || undefined}
          />
          <TextField
            ref={refs.codigo3}
            rotulo="Código 3"
            autoComplete="off"
            value={vm.valores.codigos[2]}
            onChange={vm.mudarCodigo(2)}
            erro={vm.errosCodigos[2] || undefined}
          />
          <TextField
            ref={refs.codigo4}
            rotulo="Código 4"
            autoComplete="off"
            value={vm.valores.codigos[3]}
            onChange={vm.mudarCodigo(3)}
            erro={vm.errosCodigos[3] || undefined}
          />
        </div>
        <TextField
          ref={refs.nome}
          rotulo="Nome"
          obrigatorio
          autoComplete="off"
          value={vm.valores.nome}
          onChange={vm.mudar("nome")}
          aria-invalid={vm.invalido("nome")}
        />
        <SelectField
          ref={refs.categoriaId}
          rotulo="Categoria"
          obrigatorio
          value={vm.valores.categoriaId}
          onChange={vm.mudar("categoriaId")}
          aria-invalid={vm.invalido("categoriaId")}
          opcoes={vm.opcoesCategoria}
        />
        <div className="produto-formulario__duas-colunas">
          <TextField
            ref={refs.valorCompra}
            rotulo="Valor de Compra"
            obrigatorio
            inputMode="decimal"
            autoComplete="off"
            placeholder="R$ 0,00"
            value={vm.valores.valorCompra}
            onChange={vm.mudar("valorCompra", /[^\d.,]/g)}
            aria-invalid={vm.invalido("valorCompra")}
          />
          {!vm.editando && (
            <TextField
              ref={refs.quantidade}
              rotulo="Quantidade"
              obrigatorio
              inputMode="numeric"
              autoComplete="off"
              value={vm.valores.quantidade}
              onChange={vm.mudar("quantidade", /\D/g)}
              aria-invalid={vm.invalido("quantidade")}
            />
          )}
        </div>
        <div className="produto-formulario__duas-colunas">
          <TextField
            ref={refs.precoConsumidor}
            rotulo="Valor de Venda — Pessoa Física"
            obrigatorio
            inputMode="decimal"
            autoComplete="off"
            placeholder="R$ 0,00"
            value={vm.valores.precoConsumidor}
            onChange={vm.mudar("precoConsumidor", /[^\d.,]/g)}
            aria-invalid={vm.invalido("precoConsumidor")}
          />
          <TextField
            ref={refs.precoEmpresa}
            rotulo="Valor de Venda — Empresa"
            obrigatorio
            inputMode="decimal"
            autoComplete="off"
            placeholder="R$ 0,00"
            value={vm.valores.precoEmpresa}
            onChange={vm.mudar("precoEmpresa", /[^\d.,]/g)}
            aria-invalid={vm.invalido("precoEmpresa")}
          />
        </div>
        <div className="produto-formulario__lucros">
          <div className="produto-formulario__duas-colunas">
            <div className="campo">
              <span id={idLucroConsumidor} className="campo__rotulo">
                Lucro por unidade — Pessoa física
              </span>
              <output
                className="produto-formulario__lucro"
                aria-labelledby={idLucroConsumidor}
                aria-describedby={idNotaLucro}
              >
                {vm.lucroConsumidor != null ? formatarMoeda(vm.lucroConsumidor) : "—"}
              </output>
            </div>
            <div className="campo">
              <span id={idLucroEmpresa} className="campo__rotulo">
                Lucro por unidade — Empresa
              </span>
              <output
                className="produto-formulario__lucro"
                aria-labelledby={idLucroEmpresa}
                aria-describedby={idNotaLucro}
              >
                {vm.lucroEmpresa != null ? formatarMoeda(vm.lucroEmpresa) : "—"}
              </output>
            </div>
          </div>
          <p id={idNotaLucro} className="produto-formulario__nota-lucro">
            <span className="produto-formulario__asterisco" aria-hidden="true">
              *
            </span>
            Lucro por unidade é o valor de venda menos o valor de compra. Descontos dados na venda não entram nesse valor.
          </p>
        </div>

        <fieldset className="produto-formulario__faixa">
          <legend className="campo__rotulo">Faixa de estoque</legend>
          <label className="produto-formulario__opcao">
            <input
              type="radio"
              name="faixa-modo"
              checked={vm.faixaModo === "categoria"}
              onChange={() => vm.escolherModo("categoria")}
            />
            <span>Usar a faixa da categoria</span>
          </label>
          {vm.faixaModo === "categoria" && (
            <p className="produto-formulario__faixa-texto">{vm.textoFaixaDaCategoria}</p>
          )}
          <label className="produto-formulario__opcao">
            <input
              type="radio"
              name="faixa-modo"
              checked={vm.faixaModo === "propria"}
              onChange={() => vm.escolherModo("propria")}
            />
            <span>Definir faixa própria</span>
          </label>
          {vm.faixaModo === "propria" && (
            <div className="produto-formulario__duas-colunas">
              {vm.camposFaixa.map(([chave, rotulo]) => (
                <TextField
                  key={chave}
                  id={`produto-faixa-${chave}`}
                  rotulo={rotulo}
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1"
                  obrigatorio
                  value={vm.faixa[chave]}
                  onChange={(evento) => vm.mudarFaixa(chave, evento.target.value)}
                  erro={vm.errosFaixa[chave]}
                />
              ))}
            </div>
          )}
        </fieldset>
      </form>
    </Modal>
  );
}
