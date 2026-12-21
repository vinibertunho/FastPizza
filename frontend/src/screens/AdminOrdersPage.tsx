import { useCallback, useEffect, useState } from "react";
import { Link, Navigate } from "../lib/navigation";
import { adminRequest, logoutAdmin, readAdminSession } from "../services/admin";
import { money } from "../types";

type Flavor = { ordem: number; variante: { nome: string; produto: { nome: string } } };
type OrderItem = {
  quantidade: number;
  precoUnitario: number;
  precoBorda: number;
  subtotal: number;
  observacao: string | null;
  variante: { nome: string; produto: { nome: string } };
  borda: { nome: string } | null;
  bordaSecundaria?: { nome: string } | null;
  adicionais?: { nome: string; cobertura: string; preco: number }[];
  sabores: Flavor[];
};
type AdminOrder = {
  id: number;
  status: string;
  tipoEntrega: string;
  pagamento: string;
  modoTeste: boolean;
  trocoPara: number | null;
  subtotal: number;
  taxaEntrega: number;
  total: number;
  observacao: string | null;
  criadoEm: string;
  endereco: string | null;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  cidade: string | null;
  uf: string | null;
  cep: string | null;
  cliente: { nome: string; telefone: string };
  itens: OrderItem[];
};

const statusLabels: Record<string, string> = {
  PENDENTE: "Aguardando confirmação",
  CONFIRMADO: "Confirmado",
  EM_PREPARACAO: "Em preparação",
  PRONTO: "Pronto",
  SAIU_PARA_ENTREGA: "Saiu para entrega",
  ENTREGUE: "Entregue",
  CANCELADO: "Cancelado",
};

const paymentLabels: Record<string, string> = {
  PIX: "Pix",
  CREDITO: "Cartão na entrega (crédito)",
  DEBITO: "Cartão na entrega (débito)",
  DINHEIRO: "Dinheiro na entrega",
  VALE_REFEICAO: "Vale-refeição na entrega",
  TESTE_SEM_PAGAMENTO: "NÃO PAGO · TESTE",
};

function customizationText(text: string) {
  return text.toLocaleUpperCase("pt-BR");
}

function addressText(order: AdminOrder) {
  return [order.endereco, order.numero, order.complemento, order.bairro, order.cidade, order.uf, order.cep]
    .filter(Boolean)
    .join(", ");
}

export default function AdminOrdersPage() {
  const session = readAdminSession();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [printOrder, setPrintOrder] = useState<AdminOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadOrders = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    setError("");
    try {
      setOrders(await adminRequest<AdminOrder[]>("/pedidos", session.token));
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setLoading(false);
    }
  }, [session?.token]);

  useEffect(() => { void loadOrders(); }, [loadOrders]);

  useEffect(() => {
    if (!printOrder) return;
    const timer = window.setTimeout(() => window.print(), 180);
    const afterPrint = () => setPrintOrder(null);
    window.addEventListener("afterprint", afterPrint, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("afterprint", afterPrint);
    };
  }, [printOrder]);

  if (!session) return <Navigate to="/admin" replace />;

  function signOut() {
    logoutAdmin();
    window.location.assign("/admin");
  }

  async function confirmAndPrint(order: AdminOrder) {
    setBusyId(order.id);
    setError("");
    setNotice("");
    try {
      const updated = await adminRequest<AdminOrder>(`/pedidos/${order.id}/status`, session!.token, {
        method: "PATCH",
        body: JSON.stringify({ status: "CONFIRMADO" }),
      });
      const confirmed = { ...order, ...updated, cliente: order.cliente };
      setOrders((current) => current.map((item) => item.id === order.id ? confirmed : item));
      setPrintOrder(confirmed);
      setNotice(`Pedido #${order.id} confirmado. Abrindo a comanda para impressão.`);
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  return <main className="admin-dashboard-page admin-orders-page" data-gsap="page">
    <header className="admin-topbar">
      <Link className="admin-brand" to="/admin/pedidos"><span>FP</span><span>Fast Pizza<small>Pedidos</small></span></Link>
      <div className="admin-topbar-actions">
        {session.usuario.perfil !== "ATENDENTE" && <Link className="admin-store-link" to="/admin/painel">Visão geral</Link>}
        <Link className="admin-store-link" to="/admin/caixa">Fechar caixa</Link>
        <Link className="admin-store-link" to="/">Abrir loja</Link>
        <div className="admin-user-chip"><span className="admin-avatar">{session.usuario.nome.slice(0, 1).toUpperCase()}</span><span><strong>{session.usuario.nome}</strong><small>{session.usuario.perfil === "SUPER_ADMIN" ? "Administradora" : session.usuario.perfil === "ATENDENTE" ? "Atendimento" : "Gerente"}</small></span></div>
        <button className="admin-logout" onClick={signOut}>Sair</button>
      </div>
    </header>

    <section className="admin-dashboard-content">
      <div className="admin-heading-row">
        <div><p className="admin-eyebrow">ATENDIMENTO</p><h1>Pedidos</h1><p className="admin-muted">Confira o pedido e confirme para abrir a comanda pronta para impressão.</p></div>
        <div className="cash-close-actions"><Link className="admin-manage-link" to="/admin/caixa">Fechar caixa</Link><button className="admin-refresh" onClick={() => void loadOrders()} disabled={loading}>{loading ? "Atualizando…" : "Atualizar pedidos"}</button></div>
      </div>

      {error && <div className="admin-alert" role="alert"><div><strong>Não foi possível carregar ou atualizar os pedidos</strong><span>{error}</span></div><button onClick={() => void loadOrders()}>Tentar novamente</button></div>}
      {notice && <p className="flavor-success" role="status">{notice}</p>}

      {loading ? <div className="flavor-empty">Carregando pedidos…</div> : orders.length === 0 ? <div className="flavor-empty">Nenhum pedido recebido ainda.</div> : <div className="admin-order-list">
        {orders.map((order) => <article className="admin-order-card" data-gsap="reveal" key={order.id}>
          <div className="admin-order-heading"><div><p className="admin-eyebrow">PEDIDO #{order.id}</p><h2>{order.cliente.nome}</h2><small>{new Date(order.criadoEm).toLocaleString("pt-BR")}</small></div><span className={`admin-order-status ${order.status.toLocaleLowerCase()}`}>{statusLabels[order.status] ?? order.status}</span></div>
          <div className="admin-order-lines">{order.itens.map((item, index) => {
            const title = item.sabores.length > 1
              ? item.sabores.map(({ variante }) => variante.produto.nome).join(" / ")
              : item.variante.produto.nome;
            return <div className="admin-order-line" key={`${order.id}-${index}`}>
              <strong>{item.quantidade} × {title} <small>({item.variante.nome})</small></strong>
              <span>{money(item.subtotal)} {item.borda && <small>(inclui borda)</small>}</span>
              {item.borda && <small className="admin-order-detail">Borda: {item.borda.nome}{item.bordaSecundaria && ` / ${item.bordaSecundaria.nome}`} · +{money(item.precoBorda)} por pizza · já incluída no valor do item</small>}
              {item.adicionais?.map((extra, i) => <strong className="admin-order-customization" key={i}>ADICIONAL: {extra.nome} · {extra.cobertura === "MEIA" ? "Meia" : "Inteira"} · +{money(extra.preco)} por pizza</strong>)}
              {item.observacao && <strong className="admin-order-customization">PERSONALIZAÇÃO: {customizationText(item.observacao)}{/\b(adicional|extra)\b/i.test(item.observacao) ? " · ADICIONAL: VALOR A CONFIRMAR (NÃO INCLUSO NO TOTAL)" : ""}</strong>}
            </div>;
          })}</div>
          {order.observacao && <p className="admin-order-detail"><strong>OBSERVAÇÃO DO PEDIDO:</strong> {customizationText(order.observacao)}</p>}
          <div className="admin-order-meta"><span>{order.tipoEntrega === "DELIVERY" ? `Delivery · ${addressText(order)}` : "Retirada"}</span><span>Pagamento: {paymentLabels[order.pagamento] ?? order.pagamento}</span><span>Total: <strong>{money(order.total)}</strong></span></div>
          {order.modoTeste && <strong className="admin-order-customization">PEDIDO DE TESTE · NÃO COBRADO</strong>}
          {order.pagamento === "DINHEIRO" && <p className="admin-order-detail">{order.trocoPara != null ? `Troco para ${money(order.trocoPara)} · Troco: ${money(order.trocoPara - order.total)}` : "Não precisa de troco"}</p>}
          <div className="admin-order-actions">
            <button className="admin-refresh" onClick={() => setPrintOrder(order)}>Imprimir comanda</button>
            {order.status === "PENDENTE" && <button className="admin-manage-link" disabled={busyId !== null} onClick={() => void confirmAndPrint(order)}>{busyId === order.id ? "Confirmando…" : "Aceitar e imprimir"}</button>}
          </div>
        </article>)}
      </div>}
      <aside className="flavor-admin-note"><strong>Comanda interna</strong><p>Adicionais selecionados no cardápio já estão incluídos no total. Solicitações escritas nas observações dependem de confirmação.</p></aside>
      <footer className="admin-dashboard-footer"><span>Fast Pizza · Comandas de pedidos</span><Link to={session.usuario.perfil === "ATENDENTE" ? "/admin/pedidos" : "/admin/painel"}>Voltar ao painel</Link></footer>
    </section>

    {printOrder && <article className="receipt-print" aria-hidden="true">
      <header><strong>FAST PIZZA</strong><span>COMANDA INTERNA · PEDIDO #{printOrder.id}</span></header>
      <p className="receipt-date">{new Date(printOrder.criadoEm).toLocaleString("pt-BR")}</p>
      <section className="receipt-customer-block">
        <strong className="receipt-customer-name">{printOrder.cliente.nome.toLocaleUpperCase("pt-BR")}</strong>
        <span>TELEFONE: {printOrder.cliente.telefone}</span>
        <strong>{printOrder.tipoEntrega === "DELIVERY" ? "ENDEREÇO DE ENTREGA" : "RETIRADA NO BALCÃO"}</strong>
        {printOrder.tipoEntrega === "DELIVERY" && <span>{addressText(printOrder)}</span>}
      </section>
      <hr />
      {printOrder.itens.map((item, index) => <section className="receipt-item" key={`${printOrder.id}-receipt-${index}`}>
        <strong>{item.quantidade} × {item.sabores.length > 1 ? "PIZZA DE " : ""}{item.variante.produto.nome.toLocaleUpperCase("pt-BR")} ({item.variante.nome})</strong>
        {item.sabores.length > 1 && <span>SABORES: {item.sabores.map((flavor) => flavor.variante.produto.nome.toLocaleUpperCase("pt-BR")).join(" / ")}</span>}
        {item.borda && <span>BORDA: {item.borda.nome.toLocaleUpperCase("pt-BR")}{item.bordaSecundaria && ` / ${item.bordaSecundaria.nome.toLocaleUpperCase("pt-BR")}`} · +{money(item.precoBorda)} POR PIZZA · INCLUÍDA NO TOTAL DO ITEM</span>}
        {item.adicionais?.map((extra, i) => <strong className="receipt-customization" key={i}>ADICIONAL: {extra.nome.toLocaleUpperCase("pt-BR")} · {extra.cobertura === "MEIA" ? "MEIA" : "INTEIRA"} · +{money(extra.preco)} POR PIZZA</strong>)}
        <span>VALOR DO ITEM (PIZZA{item.borda ? " + BORDA" : ""}): {money(item.subtotal)}</span>
        {item.observacao && <strong className="receipt-customization">ALTERAÇÕES: {customizationText(item.observacao)}{/\b(adicional|extra)\b/i.test(item.observacao) ? " · ADICIONAL: VALOR A CONFIRMAR (NÃO INCLUSO NO TOTAL)" : ""}</strong>}
      </section>)}
      <hr />
      {printOrder.observacao && <p><strong>OBSERVAÇÃO DO PEDIDO:</strong> {customizationText(printOrder.observacao)}</p>}
      <p>Subtotal: {money(printOrder.subtotal)}<br />Entrega: {money(printOrder.taxaEntrega)}<br /><strong>TOTAL: {money(printOrder.total)}</strong></p>
      <p>Pagamento: {paymentLabels[printOrder.pagamento] ?? printOrder.pagamento}</p>
      {printOrder.modoTeste && <p><strong>PEDIDO DE TESTE · NÃO COBRADO</strong></p>}
      {printOrder.pagamento === "DINHEIRO" && <p><strong>{printOrder.trocoPara != null ? `TROCO PARA ${money(printOrder.trocoPara)} · TROCO: ${money(printOrder.trocoPara - printOrder.total)}` : "NÃO PRECISA DE TROCO"}</strong></p>}
      <hr />
      <footer>Documento interno para produção e atendimento. Não é documento fiscal.</footer>
    </article>}
  </main>;
}
