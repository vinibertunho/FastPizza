import { useEffect, useState, type FormEvent } from "react";
import { Link } from "../lib/navigation";
import { useStore } from "../context/StoreContext";
import { money } from "../types";
import { request } from "../services/api";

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
  const [cancelId, setCancelId] = useState<number | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function cancelOrder(event: FormEvent<HTMLFormElement>, id: number) {
    event.preventDefault();
    if (reason.trim().length < 3) return;
    setBusy(true);
    setMessage("");
    try {
      await request(`/pedidos/${id}/cancelar`, { method: "PATCH", body: JSON.stringify({ motivo: reason.trim() }) });
      setCancelId(null); setReason(""); setMessage("Pedido cancelado.");
      await loadOrders();
    } catch (error) { setMessage((error as Error).message); }
    finally { setBusy(false); }
  }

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
    {message && <p role="status">{message}</p>}
    {user ? orders.length ? orders.map(order => {
      const status = order.status.toLowerCase();
      return <article className={`order-card customer-order-${status}`} key={order.id}>
        <div><strong>Pedido #{order.id}</strong><span className={`status-pill status-${status}`} aria-live="polite">{statusLabels[order.status] ?? order.status.replaceAll("_", " ")}</span></div>
        <p>{order.tipoEntrega === "DELIVERY" ? "Entrega" : "Retirada"} · {new Date(order.criadoEm).toLocaleString("pt-BR")}</p>
        <strong>{money(order.total)}</strong>
        {order.previsaoEntregaEm && <p>Entrega estimada: {new Date(order.previsaoEntregaEm).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })} · previsão aproximada</p>}
        {order.motivoCancelamento && <p>Motivo do cancelamento: {order.motivoCancelamento}</p>}
        {order.status === "PENDENTE" && (cancelId === order.id
          ? <form className="customer-cancel-form" onSubmit={event => void cancelOrder(event, order.id)}>
              <label>Por que deseja cancelar?<textarea required minLength={3} maxLength={300} value={reason} onChange={event => setReason(event.target.value)} /></label>
              <button className="admin-refresh" disabled={busy || reason.trim().length < 3}>Confirmar cancelamento</button>
              <button type="button" className="text-link" onClick={() => { setCancelId(null); setReason(""); }}>Voltar</button>
            </form>
          : <button type="button" className="text-link" onClick={() => { setCancelId(order.id); setReason(""); setMessage(""); }}>Cancelar pedido</button>)}
      </article>;
    }) : <div className="empty-state">Você ainda não tem pedidos.</div> : <div className="empty-state"><p>Entre na sua conta para acompanhar seus pedidos.</p><Link className="primary-button" to="/conta">Entrar</Link></div>}
  </section>;
}
