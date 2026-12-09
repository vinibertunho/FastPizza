import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";

export default function AccountPage() {
  const { user, login, register, logout, setError, setNotice } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const returnToCheckout = (location.state as { from?: string } | null)?.from === "/finalizar";
  const [registering, setRegistering] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const data = new FormData(event.currentTarget);
    try {
      if (registering) await register({ nome: String(data.get("nome") || ""), telefone: String(data.get("telefone") || ""), email: String(data.get("email") || ""), senha: String(data.get("senha") || "") });
      else await login(String(data.get("email") || ""), String(data.get("senha") || ""));
      navigate(returnToCheckout ? "/finalizar" : "/");
    } catch (error) { setError((error as Error).message); }
    finally { setBusy(false); }
  }
  if (user) return <section className="content-section account-page"><p className="eyebrow red">MINHA CONTA</p><h1>Olá, {user.nome.split(" ")[0]}</h1><p className="muted">{user.email}</p><div className="account-actions"><Link className="primary-button" to="/pedidos">Acompanhar pedidos</Link><button className="text-link" onClick={() => { logout(); setNotice("Você saiu da sua conta."); }}>Sair da conta</button></div></section>;
  return <section className="content-section account-page"><p className="eyebrow red">FAST PIZZA</p><h1>{registering ? "Criar conta" : "Bem-vindo de volta"}</h1><p className="muted">{returnToCheckout ? "Entre ou crie sua conta para salvar seus dados e continuar com o pedido." : registering ? "Cadastre-se para acompanhar seus pedidos." : "Entre para ver seus pedidos."}</p><form className="account-form" onSubmit={submit}>{registering && <><label>Nome<input name="nome" required minLength={2} autoComplete="name" /></label><label>Telefone<input name="telefone" required minLength={8} autoComplete="tel" /></label></>}<label>E-mail<input name="email" type="email" required autoComplete="email" /></label><label>Senha<input name="senha" type="password" required minLength={registering ? 8 : 1} autoComplete={registering ? "new-password" : "current-password"} /></label><button className="primary-button full-button" disabled={busy}>{busy ? "Aguarde…" : registering ? "Criar conta" : "Entrar"}</button></form><button className="text-link auth-toggle" onClick={() => { setRegistering(!registering); setError(""); }}>{registering ? "Já tem conta? Entre" : "Ainda não tem conta? Cadastre-se"}</button>{returnToCheckout && <Link className="text-link auth-toggle" to="/carrinho">Voltar ao carrinho</Link>}</section>;
}
