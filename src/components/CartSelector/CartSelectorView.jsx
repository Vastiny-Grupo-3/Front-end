import { Plus } from "lucide-react";
import SelectField from "../SelectField/SelectField.jsx";
import Button from "../Button/Button.jsx";
import { useCartSelectorViewModel } from "./CartSelectorViewModel.js";
import "./CartSelector.css";

/**
 * Seletor de carrinho: lista para trocar o carrinho atual e "+" para criar um novo.
 * `rotulo` segue a copy de cada tela ("Trocar Carrinho" no TL02, "Trocar carrinho" no TL03).
 */
export default function CartSelectorView({ rotulo }) {
  const vm = useCartSelectorViewModel();
  return (
    <div className="seletor-carrinho">
      <SelectField
        className="seletor-carrinho__lista"
        rotulo={rotulo}
        value={vm.valor}
        onChange={(evento) => vm.trocar(evento.target.value)}
        opcoes={vm.opcoes}
      />
      <Button variante="icone" icone={Plus} aria-label="Novo carrinho" onClick={vm.criar} />
    </div>
  );
}
