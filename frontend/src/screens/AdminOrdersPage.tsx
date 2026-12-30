import { useCallback, useEffect, useRef, useState } from "react";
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
  motivoCancelamento?: string | null;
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

function businessToday() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" })
    .formatToParts(new Date());
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function shiftDay(day: string, amount: number) {
  const date = new Date(`${day}T12:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

function dayLabel(day: string) {
  return new Date(`${day}T12:00:00.000Z`).toLocaleDateString("pt-BR", {
    timeZone: "UTC", weekday: "long", day: "2-digit", month: "long", year: "numeric",
  });
}

export default function AdminOrdersPage() {
  const session = readAdminSession();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [selectedDay, setSelectedDay] = useState(businessToday);
  const [printOrder, setPrintOrder] = useState<AdminOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [automatico, setAutomatico] = useState<boolean | null>(null);
  const [savingMode, setSavingMode] = useState(false);
  const printInProgress = useRef(false);
  const reserving = useRef(false);
  const automaticReservation = useRef<{ pedidoId: number; reservaToken: string } | null>(null);

  const loadOrders = useCallback(async (silent = false) => {
    if (!session) return;
    if (!silent) setLoading(true);
    setError("");
    try {
      setOrders(await adminRequest<AdminOrder[]>(`/pedidos?dia=${encodeURIComponent(selectedDay)}`, session.token));
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [session?.token, selectedDay]);

  useEffect(() => { void loadOrders(); }, [loadOrders]);

  useEffect(() => {
    if (!session?.token) return;
    let active = true;
    void adminRequest<{ aceitarAutomatico: boolean }>("/pedidos/configuracao-atendimento", session.token)
      .then(result => { if (active) setAutomatico(result.aceitarAutomatico); })
      .catch((cause: Error) => { if (active) setError(cause.message); });
    return () => { active = false; };
  }, [session?.token]);

  useEffect(() => {
    if (!session?.token) return;
    const token = session.token;
    let active = true;
    async function checkQueue() {
      if (!active || document.visibilityState !== "visible" || printInProgress.current || reserving.current) return;
      reserving.current = true;
      try {
        const job = await adminRequest<{ pedido: AdminOrder; reservaToken: string } | null>("/pedidos/impressao/reservar", token, { method: "POST" });
        if (!active) return;
        if (job) {
          printInProgress.current = true;
          automaticReservation.current = { pedidoId: job.pedido.id, reservaToken: job.reservaToken };
          const today = businessToday();
          if (selectedDay !== today) setSelectedDay(today);
          else void loadOrders(true);
          setPrintOrder(job.pedido);
          setNotice(`Pedido #${job.pedido.id} aceito automaticamente. Abrindo a comanda.`);
        }
      } catch (cause) {
        if (active) setError((cause as Error).message);
      } finally { reserving.current = false; }
    }
    void checkQueue();
    const timer = window.setInterval(() => void checkQueue(), 15000);
    const onVisible = () => { if (document.visibilityState === "visible") void checkQueue(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { active = false; window.clearInterval(timer); document.removeEventListener("visibilitychange", onVisible); };
  }, [session?.token, loadOrders, selectedDay]);

  useEffect(() => {
    if (!printOrder) return;
    const timer = window.setTimeout(() => {
      try { window.print(); } catch { printInProgress.current = false; setPrintOrder(null); setError("Não foi possível abrir a impressão. Use Imprimir comanda para tentar novamente."); }
    }, 180);
    const afterPrint = () => {
      const reservation = automaticReservation.current;
      automaticReservation.current = null;
      printInProgress.current = false;
      setPrintOrder(null);
      if (reservation && session?.token) {
        void adminRequest("/pedidos/impressao/concluir", session.token, { method: "POST", body: JSON.stringify(reservation) })
          .catch((cause: Error) => setError(`Não foi possível registrar a impressão: ${cause.message}`));
      }
    };
    window.addEventListener("afterprint", afterPrint, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("afterprint", afterPrint);
    };
  }, [printOrder, session?.token]);

  if (!session) return <Navigate to="/admin" replace />;

  function signOut() {
    logoutAdmin();
    window.location.assign("/admin");
  }

  async function changeMode(value: boolean) {
    setSavingMode(true); setError(""); setNotice("");
    try {
      const result = await adminRequest<{ aceitarAutomatico: boolean }>("/pedidos/configuracao-atendimento", session!.token, {
        method: "PATCH", body: JSON.stringify({ aceitarAutomatico: value }),
      });
      setAutomatico(result.aceitarAutomatico);
      setNotice(result.aceitarAutomatico ? "Aceite automático ativado para novos pedidos." : "Aceite manual ativado para novos pedidos.");
    } catch (cause) { setError((cause as Error).message); }
    finally { setSavingMode(false); }
  }

  function printManually(order: AdminOrder) {
    if (printInProgress.current || reserving.current) {
      setNotice("A impressão está ocupada. Use Imprimir comanda novamente após concluir a impressão atual.");
      return false;
    }
    printInProgress.current = true;
    automaticReservation.current = null;
    setPrintOrder(order);
    return true;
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
      if (printManually(confirmed)) setNotice(`Pedido #${order.id} confirmado. Abrindo a comanda para impressão.`);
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

      <section className="order-acceptance-settings" aria-label="Modo de aceitação de pedidos">
        <div><strong>Aceitação de pedidos</strong><p>Escolha como os novos pedidos serão confirmados.</p></div>
        <div className="order-acceptance-options" role="group" aria-label="Modo de aceitação">
          <button type="button" aria-pressed={automatico === false} disabled={automatico === null || savingMode} onClick={() => void changeMode(false)}>Manual</button>
          <button type="button" aria-pressed={automatico === true} disabled={automatico === null || savingMode} onClick={() => void changeMode(true)}>Automático</button>
        </div>
        <small>Na opção automática, a comanda abre para impressão nesta tela enquanto ela estiver aberta e visível. A impressão depende da configuração do navegador e da impressora.</small>
      </section>

      <section className="admin-order-day-filter" aria-label="Histórico diário de pedidos">
        <div className="admin-order-day-tabs" role="group" aria-label="Dias rápidos">
          <button type="button" aria-pressed={selectedDay === businessToday()} onClick={() => setSelectedDay(businessToday())}>Hoje</button>
          <button type="button" aria-pressed={selectedDay === shiftDay(businessToday(), -1)} onClick={() => setSelectedDay(shiftDay(businessToday(), -1))}>Ontem</button>
        </div>
        <label className="admin-order-date-label">Escolher dia
          <input type="date" value={selectedDay} max={businessToday()} onChange={(event) => event.currentTarget.value && setSelectedDay(event.currentTarget.value)} />
        </label>
        <div className="admin-order-day-summary" aria-live="polite">
          <strong>{selectedDay === businessToday() ? "Hoje" : dayLabel(selectedDay)}</strong>
          <span>{loading ? "Carregando pedidos…" : `${orders.length} ${orders.length === 1 ? "pedido" : "pedidos"}`}</span>
        </div>
      </section>

      {error && <div className="admin-alert" role="alert"><div><strong>Não foi possível carregar ou atualizar os pedidos</strong><span>{error}</span></div><button onClick={() => void loadOrders()}>Tentar novamente</button></div>}
      {notice && <p className="flavor-success" role="status">{notice}</p>}

      {loading ? <div className="flavor-empty">Carregando pedidos…</div> : orders.length === 0 ? <div className="flavor-empty">Nenhum pedido em {selectedDay === businessToday() ? "hoje" : dayLabel(selectedDay)}.</div> : <div className="admin-order-list">
        {orders.map((order) => <article className={`admin-order-card order-state-${order.status.toLowerCase()}`} data-gsap="reveal" key={order.id}>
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
          {order.motivoCancelamento && <p className="admin-order-detail"><strong>Motivo do cancelamento:</strong> {order.motivoCancelamento}</p>}
          <div className="admin-order-meta"><span>{order.tipoEntrega === "DELIVERY" ? `Delivery · ${addressText(order)}` : "Retirada"}</span><span>Pagamento: {paymentLabels[order.pagamento] ?? order.pagamento}</span><span>Total: <strong>{money(order.total)}</strong></span></div>
          {order.modoTeste && <strong className="admin-order-customization">PEDIDO DE TESTE · NÃO COBRADO</strong>}
          {order.pagamento === "DINHEIRO" && <p className="admin-order-detail">{order.trocoPara != null ? `Troco para ${money(order.trocoPara)} · Troco: ${money(order.trocoPara - order.total)}` : "Não precisa de troco"}</p>}
          <div className="admin-order-actions">
            <button className="admin-refresh" onClick={() => printManually(order)}>Imprimir comanda</button>
            {order.status === "PENDENTE" && <button className="admin-manage-link" disabled={busyId !== null} onClick={() => void confirmAndPrint(order)}>{busyId === order.id ? "Confirmando…" : "Aceitar e imprimir"}</button>}
          </div>
        </article>)}
      </div>}
      <aside className="flavor-admin-note"><strong>Comanda interna</strong><p>Adicionais selecionados no cardápio já estão incluídos no total. Solicitações escritas nas observações dependem de confirmação.</p></aside>
      <footer className="admin-dashboard-footer"><span>Fast Pizza · Comandas de pedidos</span><Link to={session.usuario.perfil === "ATENDENTE" ? "/admin/pedidos" : "/admin/painel"}>Voltar ao painel</Link></footer>
    </section>

    {printOrder && <article className="receipt-print" aria-hidden="true">
      <header><strong>FAST PIZZA</strong><span>COMANDA · #{printOrder.id}</span></header>
      <p className="receipt-date">{new Date(printOrder.criadoEm).toLocaleString("pt-BR")}</p>
      <section className="receipt-customer-block">
        <strong className="receipt-customer-name">{printOrder.cliente.nome.toLocaleUpperCase("pt-BR")}</strong>
        <span>{printOrder.tipoEntrega === "DELIVERY" ? "ENTREGA" : "RETIRADA NO BALCÃO"}</span>
        {printOrder.tipoEntrega === "DELIVERY" && <span>{addressText(printOrder)}</span>}
        <span>{printOrder.cliente.telefone}</span>
      </section>
      <hr />
      {printOrder.itens.map((item, index) => <section className="receipt-item" key={`${printOrder.id}-receipt-${index}`}>
        <strong className="receipt-item-title">{item.quantidade} × {item.sabores.length > 1 ? `PIZZA · ${item.variante.nome}` : `${item.variante.produto.nome} · ${item.variante.nome}`}</strong>
        {item.sabores.length > 1 && <div className="receipt-flavors">{item.sabores.map((flavor, i) => <span key={i}>{i + 1}/{item.sabores.length} · {flavor.variante.produto.nome}</span>)}</div>}
        {item.borda && <span><b>Borda</b> · {item.borda.nome}{item.bordaSecundaria && ` / ${item.bordaSecundaria.nome}`}</span>}
        {item.adicionais?.map((extra, i) => <strong className="receipt-customization" key={i}>ADICIONAL · {extra.nome.toLocaleUpperCase("pt-BR")} ({extra.cobertura === "MEIA" ? "MEIA" : "INTEIRA"})</strong>)}
        {item.observacao && <strong className="receipt-customization">OBS. · {customizationText(item.observacao)}{/\b(adicional|extra)\b/i.test(item.observacao) ? " (VALOR A CONFIRMAR)" : ""}</strong>}
      </section>)}
      <hr />
      {printOrder.observacao && <p className="receipt-customization">OBS. DO PEDIDO · {customizationText(printOrder.observacao)}</p>}
      <section className="receipt-payment">
        <span>Pagamento · {paymentLabels[printOrder.pagamento] ?? printOrder.pagamento}</span>
        {printOrder.pagamento === "DINHEIRO" && <span>{printOrder.trocoPara != null ? `Troco para ${money(printOrder.trocoPara)} · Troco ${money(printOrder.trocoPara - printOrder.total)}` : "Sem troco"}</span>}
        <strong>TOTAL {money(printOrder.total)}</strong>
      </section>
      {printOrder.modoTeste && <p><strong>PEDIDO DE TESTE · NÃO COBRADO</strong></p>}
    </article>}
  </main>;
}
