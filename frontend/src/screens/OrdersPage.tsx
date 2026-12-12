import { useEffect } from "react";
import { Link } from "../lib/navigation";
import { useStore } from "../context/StoreContext";
import { money } from "../types";

export default function OrdersPage() {
  const { user, orders, loadOrders, setError } = useStore();
  useEffect(() => { if (user) void loadOrders().catch((error: Error) => setError(error.message)); }, [user, loadOrders, setError]);
  return <section className="content-section orders-page"><p className="eyebrow red">ACOMPANHAMENTO</p><h1>Meus pedidos</h1>{user ? orders.length ? orders.map((order) => <article className="order-card" key={order.id}><div><strong>Pedido #{order.id}</strong><span className="status-pill">{order.status.replaceAll("_", " ")}</span></div><p>{order.tipoEntrega === "DELIVERY" ? "Entrega" : "Retirada"} · {new Date(order.criadoEm).toLocaleString("pt-BR")}</p><strong>{money(order.total)}</strong></article>) : <div className="empty-state">Você ainda não tem pedidos.</div> : <div className="empty-state"><p>Entre na sua conta para acompanhar seus pedidos.</p><Link className="primary-button" to="/conta">Entrar</Link></div>}</section>;
}
