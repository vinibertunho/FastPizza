import { useEffect, useState } from "react";
import { Link, NavLink } from "../lib/navigation";
import { useStore } from "../context/StoreContext";
import Icon from "./Icon";

export default function Header() {
  const { cartCount, user } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setMenuOpen(false); };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  const menuItems = [
    { to: "/", label: "Início", icon: "home" as const },
    { to: "/cardapio", label: "Cardápio", icon: "book" as const },
    { to: "/carrinho", label: cartCount ? `Carrinho (${cartCount})` : "Carrinho", icon: "bag" as const },
    { to: "/pedidos", label: "Meus pedidos", icon: "receipt" as const },
    { to: "/rodizio", label: "Rodízio", icon: "pizza" as const },
    { to: "/conta", label: user ? "Minha conta" : "Entrar ou criar conta", icon: "user" as const },
  ];

  return <>
    <header className="topbar">
      <div className="topbar-inner">
        <button className="icon-button menu-button" type="button" aria-label={menuOpen ? "Fechar menu" : "Abrir menu"} aria-expanded={menuOpen} aria-controls="site-menu" onClick={() => setMenuOpen((open) => !open)}><Icon name={menuOpen ? "close" : "menu"} /></button>
        <Link className="brand" to="/" onClick={() => setMenuOpen(false)}><span className="brand-mark"><Icon name="pizza" /></span>Fast Pizza</Link>
        <div className="header-actions"><Link className="account-link" to="/conta">{user ? user.nome.split(" ")[0] : "Entrar"}</Link><Link className="icon-button cart-button" aria-label="Abrir carrinho" to="/carrinho"><Icon name="bag" />{cartCount > 0 && <span className="cart-badge">{cartCount}</span>}</Link></div>
      </div>
    </header>
    {menuOpen && <div className="mobile-menu-layer">
      <button className="menu-backdrop" type="button" aria-label="Fechar menu" onClick={() => setMenuOpen(false)} />
      <nav className="menu-drawer" id="site-menu" aria-label="Menu do site">
        <div className="menu-drawer-heading"><div><small>FAST PIZZA</small><strong>Como podemos ajudar?</strong></div><button className="icon-button" type="button" aria-label="Fechar menu" onClick={() => setMenuOpen(false)}><Icon name="close" /></button></div>
        <div className="menu-drawer-links">{menuItems.map(({ to, label, icon }) => <NavLink key={to} to={to} end={to === "/"} onClick={() => setMenuOpen(false)} className={({ isActive }) => `menu-drawer-link${isActive ? " active" : ""}`}><Icon name={icon} /><span>{label}</span><Icon className="menu-link-arrow" name="arrow" /></NavLink>)}</div>
        <p className="menu-drawer-note">Escolha uma opção para continuar.</p>
      </nav>
    </div>}
  </>;
}
