import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "../lib/navigation";
import { adminRequest, logoutAdmin, readAdminSession } from "../services/admin";
import type { Product } from "../types";

export default function AdminFlavorsPage() {
  const session = readAdminSession();
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadProducts = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    setError("");
    try {
      setProducts(await adminRequest<Product[]>("/produtos/gerenciamento", session.token));
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setLoading(false);
    }
  }, [session?.token]);

  useEffect(() => { void loadProducts(); }, [loadProducts]);

  const flavors = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("pt-BR");
    return products.filter((product) => {
      const isPizza = product.categoria?.nome.toLocaleUpperCase("pt-BR").includes("PIZZA");
      return isPizza && (!term || product.nome.toLocaleLowerCase("pt-BR").includes(term));
    });
  }, [products, query]);

  if (!session) return <Navigate to="/admin" replace />;
  if (session.usuario.perfil === "ATENDENTE") return <Navigate to="/admin/pedidos" replace />;

  async function toggleAvailability(product: Product) {
    const token = session?.token;
    if (!token) return;
    setUpdatingId(product.id);
    setError("");
    setNotice("");
    try {
      const updated = await adminRequest<Product>(`/produtos/${product.id}/disponibilidade`, token, {
        method: "PATCH",
        body: JSON.stringify({ disponivel: !product.disponivel }),
      });
      setProducts((current) => current.map((item) => item.id === updated.id ? updated : item));
      setNotice(updated.disponivel ? `${updated.nome} voltou ao cardápio.` : `${updated.nome} ficou indisponível no cardápio.`);
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setUpdatingId(null);
    }
  }

  function signOut() {
    logoutAdmin();
    window.location.assign("/admin");
  }

  return <main className="admin-dashboard-page" data-gsap="page">
    <header className="admin-topbar">
      <Link className="admin-brand" to="/admin/painel"><span>FP</span><span>Fast Pizza<small>Administração</small></span></Link>
      <div className="admin-topbar-actions"><Link className="admin-store-link" to="/admin/painel">Visão geral</Link><Link className="admin-store-link" to="/admin/pedidos">Pedidos</Link><Link className="admin-store-link" to="/">Abrir loja</Link><div className="admin-user-chip"><span className="admin-avatar">{session.usuario.nome.slice(0, 1).toUpperCase()}</span><span><strong>{session.usuario.nome}</strong><small>{session.usuario.perfil === "SUPER_ADMIN" ? "Administradora" : "Gerente"}</small></span></div><button className="admin-logout" onClick={signOut}>Sair</button></div>
    </header>

    <section className="admin-dashboard-content admin-flavors-content">
      <div className="admin-heading-row"><div><p className="admin-eyebrow">CARDÁPIO · PIZZAS</p><h1>Disponibilidade dos sabores</h1><p className="admin-muted">Pause um sabor quando faltar ingrediente. Os outros sabores continuam disponíveis.</p></div><button className="admin-refresh" onClick={() => void loadProducts()} disabled={loading}>{loading ? "Atualizando…" : "Atualizar lista"}</button></div>

      <div className="flavor-controls"><label htmlFor="admin-flavor-search">Buscar sabor</label><input id="admin-flavor-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Digite o nome da pizza" /><span>{loading ? "Carregando sabores…" : `${flavors.length} ${flavors.length === 1 ? "sabor" : "sabores"}`}</span></div>

      {error && <div className="admin-alert" role="alert"><div><strong>Não foi possível concluir a ação</strong><span>{error}</span></div><button onClick={() => void loadProducts()}>Tentar novamente</button></div>}
      {notice && <p className="flavor-success" role="status">{notice}</p>}

      {loading ? <div className="flavor-empty">Carregando os produtos do cardápio…</div> : flavors.length ? <div className="flavor-admin-list">{flavors.map((product) => <article className={`flavor-admin-card${product.disponivel ? "" : " unavailable"}`} key={product.id}>
        <div className="flavor-admin-info"><span className={`flavor-status-dot${product.disponivel ? "" : " off"}`} /><div><h2>{product.nome}</h2><p>{product.categoria.nome.replaceAll("_", " ")} · {product.variantes.map((variant) => variant.nome).join(" · ")}</p><span className={`flavor-status-label${product.disponivel ? "" : " off"}`}>{product.disponivel ? "Disponível no cardápio" : "Indisponível no momento"}</span></div></div>
        <button className={`flavor-toggle${product.disponivel ? " is-on" : ""}`} type="button" role="switch" aria-checked={product.disponivel} aria-label={`${product.disponivel ? "Indisponibilizar" : "Reativar"} ${product.nome}`} disabled={updatingId !== null} onClick={() => void toggleAvailability(product)}><span /></button>
      </article>)}</div> : <div className="flavor-empty">{query ? "Nenhum sabor encontrado com essa busca." : "Não há sabores de pizza cadastrados."}</div>}

      <aside className="flavor-admin-note"><strong>Como funciona</strong><p>Ao pausar um sabor, ele deixa de aparecer no cardápio e não poderá ser incluído em novos pedidos, em nenhum tamanho. Você pode reativá-lo por aqui quando o ingrediente voltar.</p></aside>
      <footer className="admin-dashboard-footer"><span>Fast Pizza · Disponibilidade do cardápio</span><Link to="/admin/painel">Voltar ao painel</Link></footer>
    </section>
  </main>;
}
