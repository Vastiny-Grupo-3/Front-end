import { BadgeDollarSign, Package, ShoppingCart, User } from "lucide-react";
import Button from "../Button/Button.jsx";
import { formatarMoeda } from "../../utils/formatadores.js";
import "./CartSummary.css";

/**
 * Faixa de resumo do carrinho (Catálogo): carrinho atual, cliente, valor total,
 * quantidade de produtos e "Alterar carrinho".
 * `tipoCliente` é "Pessoa física" ou "Empresa / auto elétrica" quando há cliente.
 * Sem cliente fica vazio: o preço do catálogo é o de pessoa física.
 */
export default function CartSummary({
  nome,
  cliente,
  tipoCliente,
  valorTotal,
  quantidadeProdutos,
  aoAlterar,
  carregando = false,
}) {
  if (carregando) {
    return (
      <div className="resumo-carrinho" aria-busy="true">
        {[1, 2, 3, 4].map((item) => (
          <span key={item} className="esqueleto resumo-carrinho__esqueleto" />
        ))}
      </div>
    );
  }

  return (
    <section className="resumo-carrinho" aria-label="Resumo do carrinho">
      <dl className="resumo-carrinho__dados">
        <div className="resumo-carrinho__item">
          <span className="resumo-carrinho__icone" aria-hidden="true">
            <ShoppingCart />
          </span>
          <div>
            <dt>Carrinho Atual</dt>
            <dd>{nome}</dd>
          </div>
        </div>
        <div className="resumo-carrinho__item">
          <span className="resumo-carrinho__icone" aria-hidden="true">
            <User />
          </span>
          <div>
            <dt>Cliente</dt>
            <dd>
              {cliente}
              {tipoCliente && <span className="resumo-carrinho__tipo">{tipoCliente}</span>}
            </dd>
          </div>
        </div>
        <div className="resumo-carrinho__item resumo-carrinho__item--total">
          <span className="resumo-carrinho__icone" aria-hidden="true">
            <BadgeDollarSign />
          </span>
          <div>
            <dt>Valor Total</dt>
            <dd>{formatarMoeda(valorTotal)}</dd>
          </div>
        </div>
        <div className="resumo-carrinho__item">
          <span className="resumo-carrinho__icone" aria-hidden="true">
            <Package />
          </span>
          <div>
            <dt>Quantidade de Produtos</dt>
            <dd>{quantidadeProdutos}</dd>
          </div>
        </div>
      </dl>
      <Button variante="secundario" onClick={aoAlterar}>
        Alterar carrinho
      </Button>
    </section>
  );
}
