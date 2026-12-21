import { useEffect } from "react";
import { Link } from "../lib/navigation";
import { useStore } from "../context/StoreContext";
import { money } from "../types";

const statusLabels: Record<string, string> = {
  PENDENTE: "Pendente",
  CONFIRMADO: "Confirmado",
  EM_PREPARACAO: "Em preparo",
  PRONTO: "Pronto",
  SAIU_PARA_ENTREGA: "Saiu para entrega",
  ENTREGUE: "Entregue",
  CANCELADO: "Cancelado",
};

export default function OrdersPage() {
  const { user, orders, loadOrders, setError } = useStore();

  useEffect(() => {
    if (!user) return;
    let active = true;
    let loading = false;
    const refresh = async () => {
      if (!active || loading || document.visibilityState === "hidden") return;
      loading = true;
      try { await loadOrders(); }
      catch (error) { if (active) setError((error as Error).message); }
      finally { loading = false; }
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 10000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [user, loadOrders, setError]);

  return <section className="content-section orders-page">
    <p className="eyebrow red">ACOMPANHAMENTO</p><h1>Meus pedidos</h1>
    {user ? orders.length ? orders.map(order => {
      const status = order.status.toLowerCase();
      return <article className={`order-card customer-order-${status}`} key={order.id}>
        <div><strong>Pedido #{order.id}</strong><span className={`status-pill status-${status}`} aria-live="polite">{statusLabels[order.status] ?? order.status.replaceAll("_", " ")}</span></div>
        <p>{order.tipoEntrega === "DELIVERY" ? "Entrega" : "Retirada"} · {new Date(order.criadoEm).toLocaleString("pt-BR")}</p>
        <strong>{money(order.total)}</strong>
      </article>;
    }) : <div className="empty-state">Você ainda não tem pedidos.</div> : <div className="empty-state"><p>Entre na sua conta para acompanhar seus pedidos.</p><Link className="primary-button" to="/conta">Entrar</Link></div>}
  </section>;
}
