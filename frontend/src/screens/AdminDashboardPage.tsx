import { useCallback, useEffect, useState } from "react";
import { Link, Navigate } from "../lib/navigation";
import { adminRequest, logoutAdmin, readAdminSession, type AdminDashboard } from "../services/admin";
import { money } from "../types";

const numberFormat = new Intl.NumberFormat("pt-BR");

export default function AdminDashboardPage() {
  const session = readAdminSession();
  const [summary, setSummary] = useState<AdminDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lojaAberta, setLojaAberta] = useState<boolean | null>(null);
  const [salvandoLoja, setSalvandoLoja] = useState(false);
  const [erroLoja, setErroLoja] = useState("");
  const [avisoLoja, setAvisoLoja] = useState("");

  const loadDashboard = useCallback(async (showLoading = true) => {
    if (!session) return;
    if (showLoading) setLoading(true);
    setError("");
    try {
      setSummary(await adminRequest<AdminDashboard>("/admin/dashboard", session.token));
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setLoading(false);
    }
  }, [session?.token]);

  const loadStoreStatus = useCallback(async () => {
    if (!session) return;
    try {
      const config = await adminRequest<{ lojaAberta: boolean }>("/pedidos/configuracao-atendimento", session.token);
      setLojaAberta(config.lojaAberta);
    } catch (cause) {
      setErroLoja((cause as Error).message);
    }
  }, [session?.token]);

  async function toggleStore() {
    if (lojaAberta === null) return;
    setSalvandoLoja(true);
    setErroLoja("");
    setAvisoLoja("");
    try {
      const config = await adminRequest<{ lojaAberta: boolean }>("/pedidos/configuracao-atendimento", session!.token, {
        method: "PATCH",
        body: JSON.stringify({ lojaAberta: !lojaAberta }),
      });
      setLojaAberta(config.lojaAberta);
      setAvisoLoja(config.lojaAberta ? "Loja aberta: clientes podem enviar pedidos." : "Loja fechada: novos pedidos estão bloqueados.");
    } catch (cause) {
      setErroLoja((cause as Error).message);
    } finally {
      setSalvandoLoja(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
    void loadStoreStatus();
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") {
        void loadDashboard(false);
        void loadStoreStatus();
      }
    };
    const interval = window.setInterval(refreshWhenVisible, 60_000);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [loadDashboard, loadStoreStatus]);

  if (!session) return <Navigate to="/admin" replace />;
  if (session.usuario.perfil === "ATENDENTE") return <Navigate to="/admin/pedidos" replace />;

  function signOut() {
    logoutAdmin();
    window.location.assign("/admin");
  }

  return <main className="admin-dashboard-page" data-gsap="page">
    <header className="admin-topbar">
      <Link className="admin-brand" to="/admin/painel"><span>FP</span><span>Fast Pizza<small>Administração</small></span></Link>
      <div className="admin-topbar-actions"><Link className="admin-store-link" to="/admin/pedidos">Pedidos</Link><Link className="admin-store-link" to="/">Abrir loja</Link><div className="admin-user-chip"><span className="admin-avatar">{session.usuario.nome.slice(0, 1).toUpperCase()}</span><span><strong>{session.usuario.nome}</strong><small>{session.usuario.perfil === "SUPER_ADMIN" ? "Administradora" : "Gerente"}</small></span></div><button className="admin-logout" onClick={signOut}>Sair</button></div>
    </header>

    <section className="admin-dashboard-content">
      <div className="admin-heading-row"><div><p className="admin-eyebrow">VISÃO GERAL</p><h1>Painel administrativo</h1><p className="admin-muted">Resumo atualizado diretamente do sistema Fast Pizza.</p></div><div className="admin-dashboard-actions"><Link className="admin-manage-link" to="/admin/pedidos">Ver pedidos</Link><Link className="admin-manage-link" to="/admin/caixa">Fechar caixa</Link><Link className="admin-manage-link" to="/admin/sabores">Gerenciar sabores</Link><button className="admin-refresh" onClick={() => void loadDashboard()} disabled={loading}>{loading ? "Atualizando…" : "Atualizar dados"}</button></div></div>

      {error && <div className="admin-alert" role="alert"><div><strong>Não foi possível carregar o painel</strong><span>{error}</span></div><button onClick={() => void loadDashboard()}>Tentar novamente</button></div>}

      <section className={`admin-store-control${lojaAberta ? " is-open" : " is-closed"}`} aria-live="polite">
        <div className="admin-store-control-copy">
          <span className="admin-store-status-dot" aria-hidden="true" />
          <div><p className="admin-eyebrow">LOJA ONLINE</p><h2>{lojaAberta === null ? "Consultando disponibilidade…" : lojaAberta ? "Recebendo pedidos" : "Loja fechada"}</h2><p>{lojaAberta === null ? "Carregando o status atual da loja." : lojaAberta ? "Os clientes podem finalizar pedidos pelo site." : "O cardápio continua visível, mas novos pedidos ficam bloqueados."}</p></div>
        </div>
        <button className="admin-store-toggle" type="button" onClick={() => void toggleStore()} disabled={salvandoLoja || lojaAberta === null}>
          {salvandoLoja ? "Salvando…" : lojaAberta ? "Fechar loja" : "Abrir loja para pedidos"}
        </button>
        {(erroLoja || avisoLoja) && <p className={erroLoja ? "admin-store-feedback error" : "admin-store-feedback"} role={erroLoja ? "alert" : "status"}>{erroLoja || avisoLoja}</p>}
      </section>

      <div className="admin-stats-grid" aria-live="polite">
        <article className="admin-stat-card"><span className="admin-stat-icon green">P</span><div><p>Produtos disponíveis</p><strong>{loading ? "—" : numberFormat.format(summary?.produtosDisponiveis ?? 0)}</strong><small>Itens ativos no cardápio</small></div></article>
        <article className="admin-stat-card"><span className="admin-stat-icon amber">↗</span><div><p>Pedidos em aberto</p><strong>{loading ? "—" : numberFormat.format(summary?.pedidosEmAberto ?? 0)}</strong><small>Aguardando conclusão</small></div></article>
        <article className="admin-stat-card"><span className="admin-stat-icon olive">U</span><div><p>Usuários ativos</p><strong>{loading ? "—" : numberFormat.format(summary?.usuariosAtivos ?? 0)}</strong><small>Contas habilitadas</small></div></article>
        <article className="admin-stat-card"><span className="admin-stat-icon brown">R$</span><div><p>Vendas concluídas hoje</p><strong>{loading ? "—" : money(summary?.vendasHoje.totalCentavos ?? 0)}</strong><small>{numberFormat.format(summary?.vendasHoje.quantidade ?? 0)} pedidos entregues · dia de Valinhos</small></div></article>
        <article className="admin-stat-card"><span className="admin-stat-icon green">M</span><div><p>Vendas concluídas no mês</p><strong>{loading ? "—" : money(summary?.vendasMes.totalCentavos ?? 0)}</strong><small>{numberFormat.format(summary?.vendasMes.quantidade ?? 0)} pedidos entregues neste mês</small></div></article>
        <article className="admin-stat-card"><span className="admin-stat-icon olive">Σ</span><div><p>Vendas concluídas desde o início</p><strong>{loading ? "—" : money(summary?.vendasConcluidas.totalCentavos ?? 0)}</strong><small>{numberFormat.format(summary?.vendasConcluidas.quantidade ?? 0)} pedidos entregues</small></div></article>
      </div>

      <section className="admin-welcome-card"><div className="admin-welcome-art" aria-hidden="true">✦</div><div><p className="admin-eyebrow">BEM-VINDO, {session.usuario.nome.split(" ")[0].toLocaleUpperCase("pt-BR")}</p><h2>O resumo da sua operação, em um só lugar.</h2><p>Os indicadores acima vêm dos produtos, pedidos e usuários registrados no banco. As operações continuam protegidas pelas permissões da sua conta.</p></div></section>
      <footer className="admin-dashboard-footer"><span>Fast Pizza · Painel administrativo</span><Link to="/">Voltar para a loja</Link></footer>
    </section>
  </main>;
}
