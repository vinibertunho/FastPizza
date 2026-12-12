import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "../lib/navigation";
import { loginAdmin, readAdminSession } from "../services/admin";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (readAdminSession()) return <Navigate to="/admin/painel" replace />;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      const session = await loginAdmin(String(data.get("email") || ""), String(data.get("senha") || ""));
      navigate(session.usuario.perfil === "ATENDENTE" ? "/admin/pedidos" : "/admin/painel", { replace: true });
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return <main className="admin-login-page" data-gsap="page">
    <section className="admin-login-card" aria-labelledby="admin-login-title">
      <Link className="admin-back-link" to="/">← Voltar para a loja</Link>
      <div className="admin-emblem" aria-hidden="true">FP</div>
      <p className="admin-eyebrow">FAST PIZZA · EQUIPE</p>
      <h1 id="admin-login-title">Acesso administrativo</h1>
      <p className="admin-muted">Entre com sua conta da equipe para gerenciar pedidos e o cardápio.</p>
      <form className="admin-login-form" onSubmit={submit}>
        <label>E-mail<input name="email" type="email" autoComplete="username" required /></label>
        <label>Senha<input name="senha" type="password" autoComplete="current-password" required /></label>
        {error && <p className="admin-form-error" role="alert">{error}</p>}
        <button className="primary-button admin-submit" disabled={busy}>{busy ? "Validando acesso…" : "Entrar no painel"}</button>
      </form>
      <p className="admin-login-footnote">O acesso é validado pela API conforme o perfil da conta.</p>
    </section>
  </main>;
}
