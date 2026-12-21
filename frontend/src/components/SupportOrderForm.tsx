"use client";

import { useEffect, useState } from "react";
import { useStore } from "../context/StoreContext";
import { request } from "../services/api";
import type { Order } from "../types";
import { Link } from "../lib/navigation";

export default function SupportOrderForm({ whatsappUrl, onBack }: { whatsappUrl: string; onBack: () => void }) {
  const { user } = useStore();
  const [number, setNumber] = useState("");
  const [orders, setOrders] = useState<Pick<Order, "id" | "status">[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    setLoading(true);
    request<Order[]>("/pedidos/meus", { signal: controller.signal })
      .then(data => { if (!controller.signal.aborted) setOrders(data.map(({ id, status }) => ({ id, status }))); })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [user]);

  const valid = /^[1-9]\d{0,9}$/.test(number);
  const matches = number ? orders.filter(order => String(order.id).startsWith(number)) : orders.slice(0, 5);
  const link = new URL(whatsappUrl);
  if (valid) link.searchParams.set("text", `Olá! Preciso de ajuda com o pedido #${number} na Fast Pizza. Meu problema é: `);

  return <div className="support-order-form">
    <button type="button" className="support-back" onClick={onBack}>← Voltar aos assuntos</button>
    <h3>Ajuda com um pedido</h3>
    <label htmlFor="support-order-number">Número do pedido</label>
    <input id="support-order-number" inputMode="numeric" autoComplete="off" placeholder="Digite o número" value={number}
      onChange={event => setNumber(event.target.value.replace(/\D/g, "").slice(0, 10))} />
    {user && loading && <small role="status">Buscando seus pedidos…</small>}
    {user && failed && <small>Não foi possível carregar seus pedidos. Você pode digitar o número.</small>}
    {user && !loading && !failed && matches.length > 0 && <div className="support-order-results">
      <small>{number ? "Seus pedidos encontrados" : "Seus pedidos recentes"}</small>
      {matches.slice(0, 5).map(order => <button type="button" key={order.id} onClick={() => setNumber(String(order.id))}>
        <strong>#{order.id}</strong><span>{order.status.replaceAll("_", " ")}</span>
      </button>)}
    </div>}
    {user && number && !loading && !failed && matches.length === 0 && <small>Nenhum pedido seu encontrado com esse número. Confira o número ou fale com a equipe.</small>}
    {!user && <small>Encontre o número em <Link to="/pedidos">Meus pedidos</Link> após entrar na sua conta.</small>}
    <a className="support-send" href={valid ? link.toString() : undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!valid} tabIndex={valid ? 0 : -1}>Conversar no WhatsApp →</a>
    <small>O número será incluído na mensagem para a equipe.</small>
  </div>;
}
