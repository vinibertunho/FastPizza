import { useCallback, useEffect, useState } from "react";
import { Link, Navigate } from "../lib/navigation";
import { adminRequest, logoutAdmin, readAdminSession } from "../services/admin";
import { money } from "../types";

type CashOrderItem = {
  quantidade: number;
  subtotal: number;
  precoBorda: number;
  observacao: string | null;
  variante: { nome: string; produto: { nome: string } };
  borda: { nome: string } | null;
  bordaSecundaria?: { nome: string } | null;
  adicionais?: { nome: string; cobertura: string; preco: number }[];
  sabores: { ordem: number; variante: { produto: { nome: string } } }[];
};
type CashOrder = {
  id: number;
  status: string;
  statusNoFechamento: string | null;
  tipoEntrega: string;
  pagamento: string;
  total: number;
  criadoEm: string;
  endereco: string | null;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  cidade: string | null;
  uf: string | null;
  cep: string | null;
  observacao: string | null;
  cliente: { nome: string; telefone: string };
  itens: CashOrderItem[];
};
type CashClose = {
  id: number;
  criadoEm: string;
  quantidadePedidos: number;
  totalCentavos: number;
  fechadoPor: { nome: string } | null;
  pedidos: CashOrder[];
};
type PendingCash = { quantidadePedidos: number; totalCentavos: number; pedidos: CashOrder[] };

const statusLabels: Record<string, string> = { CONFIRMADO: "Confirmado", ENTREGUE: "Entregue" };
const paymentLabels: Record<string, string> = { PIX: "Pix", CREDITO: "Cartão na entrega (crédito)", DEBITO: "Cartão na entrega (débito)", DINHEIRO: "Dinheiro", VALE_REFEICAO: "Vale-refeição na entrega", TESTE_SEM_PAGAMENTO: "NÃO PAGO · TESTE" };

function getOrderStatus(order: CashOrder) {
  return order.statusNoFechamento ?? order.status;
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("pt-BR");
}

function orderItemTitle(item: CashOrderItem) {
  if (item.sabores.length > 1) return item.sabores.map((sabor) => sabor.variante.produto.nome).join(" / ");
  return item.variante.produto.nome;
}

function addressText(order: CashOrder) {
  return [order.endereco, order.numero, order.complemento, order.bairro, order.cidade, order.uf, order.cep]
    .filter(Boolean)
    .join(", ");
}

export default function AdminCashClosePage() {
  const session = readAdminSession();
  const [pending, setPending] = useState<PendingCash | null>(null);
  const [history, setHistory] = useState<Omit<CashClose, "pedidos">[]>([]);
  const [printClose, setPrintClose] = useState<CashClose | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    setError("");
    try {
      const [nextPending, nextHistory] = await Promise.all([
        adminRequest<PendingCash>("/caixa/pendentes", session.token),
        adminRequest<Omit<CashClose, "pedidos">[]>("/caixa/fechamentos", session.token),
      ]);
      setPending(nextPending);
      setHistory(nextHistory);
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setLoading(false);
    }
  }, [session?.token]);

  useEffect(() => { void loadData(); }, [loadData]);

  useEffect(() => {
    if (!printClose) return;
    const timer = window.setTimeout(() => window.print(), 180);
    return () => window.clearTimeout(timer);
  }, [printClose]);

  if (!session) return <Navigate to="/admin" replace />;

  function signOut() {
    logoutAdmin();
    window.location.assign("/admin");
  }

  async function closeAndPrint() {
    if (!session) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await adminRequest<CashClose>("/caixa/fechamentos", session.token, { method: "POST", body: "{}" });
      setPrintClose(result);
      setNotice(`Fechamento #${result.id} registrado com ${result.quantidadePedidos} pedido(s).`);
      await loadData();
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function reprint(closeId: number) {
    if (!session) return;
    setBusy(true);
    setError("");
    try {
      setPrintClose(await adminRequest<CashClose>(`/caixa/fechamentos/${closeId}`, session.token));
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return <main className="admin-dashboard-page cash-close-page" data-gsap="page">
    <header className="admin-topbar">
      <Link className="admin-brand" to="/admin/pedidos"><span>FP</span><span>Fast Pizza<small>Fechamento de caixa</small></span></Link>
      <div className="admin-topbar-actions">
        {session.usuario.perfil !== "ATENDENTE" && <Link className="admin-store-link" to="/admin/painel">Visão geral</Link>}
        <Link className="admin-store-link" to="/admin/pedidos">Pedidos</Link>
        <Link className="admin-store-link" to="/">Abrir loja</Link>
        <div className="admin-user-chip"><span className="admin-avatar">{session.usuario.nome.slice(0, 1).toUpperCase()}</span><span><strong>{session.usuario.nome}</strong><small>{session.usuario.perfil === "ATENDENTE" ? "Atendimento" : session.usuario.perfil === "GERENTE" ? "Gerente" : "Administradora"}</small></span></div>
        <button className="admin-logout" onClick={signOut}>Sair</button>
      </div>
    </header>

    <section className="admin-dashboard-content">
      <div className="admin-heading-row">
        <div><p className="admin-eyebrow">ATENDIMENTO</p><h1>Fechamento de caixa</h1><p className="admin-muted">Confira os pedidos confirmados e entregues desde o último fechamento.</p></div>
        <div className="cash-close-actions"><Link className="admin-store-link" to="/admin/pedidos">Voltar aos pedidos</Link><button className="admin-refresh" onClick={() => void loadData()} disabled={loading || busy}>{loading ? "Atualizando…" : "Atualizar"}</button></div>
      </div>

      {error && <div className="admin-alert" role="alert"><div><strong>Não foi possível carregar o fechamento</strong><span>{error}</span></div><button onClick={() => void loadData()}>Tentar novamente</button></div>}
      {notice && <p className="flavor-success" role="status">{notice}</p>}

      <section className="cash-close-summary" aria-live="polite">
        <article className="admin-stat-card"><span className="admin-stat-icon green">#</span><div><p>Pedidos no próximo fechamento</p><strong>{loading ? "—" : pending?.quantidadePedidos ?? 0}</strong><small>Confirmados e entregues</small></div></article>
        <article className="admin-stat-card"><span className="admin-stat-icon brown">R$</span><div><p>Total registrado nos pedidos</p><strong>{loading ? "—" : money(pending?.totalCentavos ?? 0)}</strong><small>Valores dos pedidos, sem conciliação do pagamento</small></div></article>
      </section>

      <div className="admin-heading-row cash-close-subheading"><div><p className="admin-eyebrow">PEDIDOS INCLUÍDOS</p><h2>Próximo fechamento</h2></div><button className="admin-manage-link" onClick={() => void closeAndPrint()} disabled={loading || busy || !pending?.pedidos.length}>{busy ? "Preparando…" : "Fechar caixa e imprimir"}</button></div>
      {loading ? <div className="flavor-empty">Carregando pedidos…</div> : !pending?.pedidos.length ? <div className="flavor-empty">Não há pedidos confirmados ou entregues aguardando fechamento.</div> : <div className="admin-order-list">
        {pending.pedidos.map((order) => <article className="admin-order-card cash-order-card" key={order.id}>
          <div className="admin-order-heading"><div><p className="admin-eyebrow">PEDIDO #{order.id}</p><h3>{order.cliente.nome}</h3><small>{formatDate(order.criadoEm)} · {paymentLabels[order.pagamento] ?? order.pagamento}</small></div><span className={`admin-order-status ${getOrderStatus(order).toLocaleLowerCase()}`}>{statusLabels[getOrderStatus(order)] ?? getOrderStatus(order)}</span></div>
          <div className="admin-order-lines">{order.itens.map((item, index) => <div className="admin-order-line" key={`${order.id}-${index}`}><strong>{item.quantidade} × {orderItemTitle(item)} <small>({item.variante.nome})</small></strong><span>{money(item.subtotal)} {item.borda && <small>(inclui borda)</small>}</span>{item.borda && <small className="admin-order-detail">Borda: {item.borda.nome}{item.bordaSecundaria && ` / ${item.bordaSecundaria.nome}`} · +{money(item.precoBorda)} por pizza · já incluída no item</small>}{item.observacao && <strong className="admin-order-customization">PERSONALIZAÇÃO: {item.observacao.toLocaleUpperCase("pt-BR")}</strong>}</div>)}</div>
          <div className="admin-order-meta"><span>{order.tipoEntrega === "DELIVERY" ? "Delivery" : "Retirada"} · {statusLabels[getOrderStatus(order)] ?? getOrderStatus(order)}</span><span>Total do pedido: <strong>{money(order.total)}</strong></span></div>
        </article>)}
      </div>}

      <aside className="flavor-admin-note"><strong>Conferência dos valores</strong><p>O fechamento registra cada pedido uma única vez. Os valores impressos são os totais cadastrados e a forma de pagamento escolhida no pedido; o sistema ainda não confirma se o pagamento foi recebido.</p></aside>

      <section className="cash-close-history">
        <div className="admin-heading-row"><div><p className="admin-eyebrow">REGISTROS</p><h2>Fechamentos anteriores</h2></div></div>
        {history.length === 0 ? <div className="flavor-empty">Nenhum fechamento realizado ainda.</div> : <div className="cash-close-history-list">{history.map((close) => <article className="cash-close-history-row" key={close.id}><div><strong>Fechamento #{close.id}</strong><small>{formatDate(close.criadoEm)} · {close.fechadoPor?.nome ?? "Usuário removido"} · {close.quantidadePedidos} pedido(s)</small></div><strong>{money(close.totalCentavos)}</strong><button className="admin-refresh" disabled={busy} onClick={() => void reprint(close.id)}>Reimprimir</button></article>)}</div>}
      </section>
      <footer className="admin-dashboard-footer"><span>Fast Pizza · Fechamentos internos</span><Link to="/admin/pedidos">Voltar aos pedidos</Link></footer>
    </section>

    {printClose && <article className="cash-report-print" aria-hidden="true">
      <header><strong>FAST PIZZA</strong><span>FECHAMENTO DE CAIXA · #{printClose.id}</span><span>{formatDate(printClose.criadoEm)}</span></header>
      <p>Responsável: {printClose.fechadoPor?.nome ?? session.usuario.nome}</p><hr />
      {printClose.pedidos.length === 0 ? <p>Nenhum pedido confirmado ou entregue neste fechamento.</p> : printClose.pedidos.map((order) => <section className="cash-report-order" key={`print-${order.id}`}>
        <strong>PEDIDO #{order.id} · {statusLabels[getOrderStatus(order)] ?? getOrderStatus(order)}</strong>
        <span>{formatDate(order.criadoEm)}</span>
        <strong className="cash-report-customer">{order.cliente.nome.toLocaleUpperCase("pt-BR")}</strong>
        <span>TELEFONE: {order.cliente.telefone}</span>
        <strong>{order.tipoEntrega === "DELIVERY" ? "ENDEREÇO DE ENTREGA" : "RETIRADA NO BALCÃO"}</strong>
        {order.tipoEntrega === "DELIVERY" && <span>{addressText(order)}</span>}
        <hr />
        {order.itens.map((item, index) => <span key={`print-${order.id}-${index}`}><strong>{item.quantidade} × {orderItemTitle(item)} ({item.variante.nome})</strong> — {money(item.subtotal)}{item.sabores.length > 1 ? ` · SABORES: ${item.sabores.map((sabor) => sabor.variante.produto.nome.toLocaleUpperCase("pt-BR")).join(" / ")}` : ""}{item.borda ? ` · BORDA: ${item.borda.nome.toLocaleUpperCase("pt-BR")}${item.bordaSecundaria ? " / " + item.bordaSecundaria.nome.toLocaleUpperCase("pt-BR") : ""} +${money(item.precoBorda)} POR PIZZA (INCLUÍDA)` : ""}{item.adicionais?.map((extra, i) => <strong key={i}> · ADICIONAL: {extra.nome} {extra.cobertura === "MEIA" ? "MEIA" : "INTEIRA"} +{money(extra.preco)} POR PIZZA</strong>)}{item.observacao ? ` · ALTERAÇÕES: ${item.observacao.toLocaleUpperCase("pt-BR")}` : ""}</span>)}
        {order.observacao && <strong>OBSERVAÇÃO DO PEDIDO: {order.observacao.toLocaleUpperCase("pt-BR")}</strong>}
        <span>Forma selecionada: {paymentLabels[order.pagamento] ?? order.pagamento}</span><strong>Total do pedido: {money(order.total)}</strong><hr />
      </section>)}
      <p><strong>QUANTIDADE DE PEDIDOS: {printClose.quantidadePedidos}</strong><br /><strong>TOTAL REGISTRADO: {money(printClose.totalCentavos)}</strong></p>
      <footer>Relatório interno. A forma indicada é a selecionada no pedido; este documento não confirma recebimento nem substitui documento fiscal.</footer>
    </article>}
  </main>;
}
