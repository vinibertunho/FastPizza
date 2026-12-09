import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import Icon from "./Icon";

export default function Header() {
  const { cartCount, user } = useStore();
  return <header className="topbar"><div className="topbar-inner"><Link className="icon-button menu-button" aria-label="Abrir cardápio" to="/cardapio"><Icon name="menu" /></Link><Link className="brand" to="/"><span className="brand-mark"><Icon name="pizza" /></span>Fast Pizza</Link><div className="header-actions"><Link className="account-link" to="/conta">{user ? user.nome.split(" ")[0] : "Entrar"}</Link><Link className="icon-button cart-button" aria-label="Abrir carrinho" to="/carrinho"><Icon name="bag" />{cartCount > 0 && <span className="cart-badge">{cartCount}</span>}</Link></div></div></header>;
}
