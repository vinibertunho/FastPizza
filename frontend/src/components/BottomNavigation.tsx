import { NavLink } from "../lib/navigation";
import { useStore } from "../context/StoreContext";
import Icon from "./Icon";

export default function BottomNavigation() {
  const { cartCount } = useStore();
  const links = [{to:"/cardapio", icon:"book" as const, label:"Cardápio"}, {to:"/carrinho", icon:"bag" as const, label:cartCount ? `Carrinho (${cartCount})` : "Carrinho"}, {to:"/pedidos", icon:"receipt" as const, label:"Pedidos"}, {to:"/conta", icon:"user" as const, label:"Conta"}];
  return <nav className="bottom-nav" aria-label="Navegação principal">{links.map(({to, icon, label}) => <NavLink end={to === "/"} key={to} to={to}><Icon name={icon} /><small>{label}</small></NavLink>)}</nav>;
}
