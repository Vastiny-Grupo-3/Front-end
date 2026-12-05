import { useRef } from "react";
import Modal from "../Modal/Modal.jsx";
import Button from "../Button/Button.jsx";
import TextField from "../TextField/TextField.jsx";
import { useFilterModalViewModel } from "./FilterModalViewModel.js";
import "./FilterModal.css";

function Secao({ titulo, children }) {
  return (
    <fieldset className="filtros__secao">
      <legend className="filtros__legenda">
        <h3 className="filtros__titulo-secao">{titulo}</h3>
      </legend>
      <div className="filtros__opcoes">{children}</div>
    </fieldset>
  );
}

function Opcao({ tipo, nome, valor, marcado, aoMudar, rotulo }) {
  return (
    <label className="filtros__opcao">
      <input type={tipo} name={nome} value={valor} checked={marcado} onChange={aoMudar} />
      <span>{rotulo}</span>
    </label>
  );
}

/**
 * TL17 Modal de Filtros. Os filtros só valem ao clicar em "Aplicar filtros";
 * "Limpar filtros" volta ao padrão; "X" e Esc fecham sem aplicar.
 *
 * mostrarCarrinho: seção "Carrinho" (só no Catálogo)
 * mostrarReposicao: opção "Precisam de reposição" (Entrada e Saída)
 */
export default function FilterModalView({
  aberto,
  aoFechar,
  filtros,
  aoAplicar,
  categorias,
  mostrarCarrinho = false,
  mostrarReposicao = false,
}) {
  const minimoRef = useRef(null);
  const quantidadeMinimaRef = useRef(null);
  const vm = useFilterModalViewModel({
    aberto,
    aoFechar,
    filtros,
    aoAplicar,
    mostrarReposicao,
    focarCampo: (campo) => (campo === "preco" ? minimoRef : quantidadeMinimaRef).current?.focus(),
  });

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      titulo="Filtros"
      tamanho="medio"
      mostrarFechar
      rodape={
        <>
          <Button variante="secundario" onClick={vm.limpar}>
            Limpar filtros
          </Button>
          <Button onClick={vm.aplicar}>Aplicar filtros</Button>
        </>
      }
    >
      <div className="filtros">
        <Secao titulo="Categoria">
          {categorias.map((categoria) => (
            <Opcao
              key={categoria.id}
              tipo="checkbox"
              nome="categoria"
              valor={categoria.id}
              marcado={vm.rascunho.categorias.includes(categoria.id)}
              aoMudar={() => vm.alternarCategoria(categoria.id)}
              rotulo={categoria.nome}
            />
          ))}
        </Secao>

        <Secao titulo="Preço">
          <div className="filtros__precos">
            <TextField
              ref={minimoRef}
              rotulo="Mínimo"
              inputMode="decimal"
              autoComplete="off"
              placeholder="R$ 0,00"
              value={vm.textoMinimo}
              onChange={vm.mudarMinimo}
              erro={vm.erros.preco}
            />
            <TextField
              rotulo="Máximo"
              inputMode="decimal"
              autoComplete="off"
              placeholder="R$ 0,00"
              value={vm.textoMaximo}
              onChange={vm.mudarMaximo}
            />
          </div>
        </Secao>

        <Secao titulo="Estoque">
          {vm.opcoesEstoque.map((opcao) => (
            <Opcao
              key={opcao.valor}
              tipo="radio"
              nome="estoque"
              valor={opcao.valor}
              marcado={vm.rascunho.estoque === opcao.valor}
              aoMudar={() => vm.escolher("estoque", opcao.valor)}
              rotulo={opcao.rotulo}
            />
          ))}
          {vm.rascunho.estoque !== "sem" && (
            <div className="filtros__precos filtros__quantidades">
              <TextField
                ref={quantidadeMinimaRef}
                rotulo="Quantidade mínima"
                inputMode="numeric"
                autoComplete="off"
                placeholder="0"
                value={vm.textoQuantidadeMinima}
                onChange={vm.mudarQuantidadeMinima}
                erro={vm.erros.quantidade}
              />
              <TextField
                rotulo="Quantidade máxima"
                inputMode="numeric"
                autoComplete="off"
                placeholder="0"
                value={vm.textoQuantidadeMaxima}
                onChange={vm.mudarQuantidadeMaxima}
              />
            </div>
          )}
        </Secao>

        {mostrarCarrinho && (
          <Secao titulo="Carrinho">
            {vm.opcoesCarrinho.map((opcao) => (
              <Opcao
                key={opcao.valor}
                tipo="radio"
                nome="carrinho"
                valor={opcao.valor}
                marcado={vm.rascunho.carrinho === opcao.valor}
                aoMudar={() => vm.escolher("carrinho", opcao.valor)}
                rotulo={opcao.rotulo}
              />
            ))}
          </Secao>
        )}

        <Secao titulo="Ordenar por">
          {vm.opcoesOrdem.map((opcao) => (
            <Opcao
              key={opcao.valor}
              tipo="radio"
              nome="ordem"
              valor={opcao.valor}
              marcado={vm.rascunho.ordem === opcao.valor}
              aoMudar={() => vm.escolher("ordem", opcao.valor)}
              rotulo={opcao.rotulo}
            />
          ))}
        </Secao>
      </div>
    </Modal>
  );
}
