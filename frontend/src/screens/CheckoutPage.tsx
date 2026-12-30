import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "../lib/navigation";
import { useStore } from "../context/StoreContext";
import Icon from "../components/Icon";
import { request } from "../services/api";
import { money, type Address, type CartItem } from "../types";
import { formatCepInput } from "../lib/cep";
import CepInput from "../components/CepInput";

type AddressForm = Omit<Address, "id" | "principal" | "cep"> & { cep: string };
type CepResult = Pick<Address, "logradouro" | "bairro" | "cidade" | "uf"> & { cep: string };

const emptyAddress: AddressForm = {
  apelido: "",
  cep: "",
  logradouro: "",
  numero: "",
  complemento: "",
  bairro: "",
  cidade: "",
  uf: "",
};

function formatAddress(address: Address) {
  return [address.logradouro, address.numero, address.complemento, address.bairro, `${address.cidade}/${address.uf}`, formatCepInput(address.cep ?? "")]
    .filter(Boolean)
    .join(" · ");
}

function orderItems(cart: CartItem[]) {
  return cart.map((item) => {
    const selection = item.flavorIds?.length ? { saboresVarianteIds: item.flavorIds }
      : item.variantId ? { varianteId: item.variantId } : null;
    if (!selection) throw new Error("Volte ao cardápio e selecione o tamanho do item.");
    return { ...selection, ...(item.borderId ? { bordaId: item.borderId } : {}), ...(item.secondaryBorderId ? { bordaSecundariaId: item.secondaryBorderId } : {}), ...(item.additions?.length ? { adicionais: item.additions } : {}), quantidade: item.quantity,
      ...(item.note.trim() ? { observacao: item.note.trim() } : {}) };
  });
}

function parseReais(value: string): number | null {
  const match = /^(\d{1,8})(?:[,.](\d{1,2}))?$/.exec(value.trim());
  if (!match) return null;
  const cents = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  return cents > 0 && cents <= 2147483647 ? cents : null;
}

export default function CheckoutPage() {
  const { user, cart, clearCart, loadOrders } = useStore();
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [address, setAddress] = useState<AddressForm>(emptyAddress);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [cepLookupStatus, setCepLookupStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [semCep, setSemCep] = useState(false);
  const [cepAttempt, setCepAttempt] = useState(0);
  const [savingAddress, setSavingAddress] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [lojaFechada, setLojaFechada] = useState(false);
  const [payment, setPayment] = useState<"CREDITO" | "DEBITO" | "DINHEIRO" | "VALE_REFEICAO">("DINHEIRO");
  const [needsChange, setNeedsChange] = useState(false);
  const [cashAmount, setCashAmount] = useState("");
  const [quote, setQuote] = useState<{ subtotal: number; taxaEntrega: number; total: number } | null>(null);
  const [error, setError] = useState("");
  const normalizedCep = semCep ? "" : address.cep.replace(/\D/g, "");

  useEffect(() => {
    let active = true;
    const checkStore = async () => {
      try {
        const status = await request<{ lojaAberta: boolean }>("/pedidos/status-loja");
        if (active) setLojaFechada(!status.lojaAberta);
      } catch {
        // A API também valida a disponibilidade antes de gravar o pedido.
      }
    };
    void checkStore();
    const interval = window.setInterval(() => void checkStore(), 60_000);
    return () => { active = false; window.clearInterval(interval); };
  }, []);

  useEffect(() => {
    let active = true;
    request<Address[]>("/enderecos")
      .then((savedAddresses) => {
        if (!active) return;
        setAddresses(savedAddresses);
        setSelectedAddressId(savedAddresses.find((item) => item.principal)?.id ?? savedAddresses[0]?.id ?? null);
        setShowAddressForm(savedAddresses.length === 0);
      })
      .catch((cause: Error) => { if (active) { setError(cause.message); setShowAddressForm(true); } })
      .finally(() => { if (active) setLoadingAddresses(false); });
    return () => { active = false; };
  }, []);

  const selectedAddress = addresses.find((item) => item.id === selectedAddressId) ?? null;

  useEffect(() => {
    if (step !== 2 || !selectedAddress || !cart.length) return;
    let active = true;
    setQuote(null);
    try {
      void request<{ subtotal: number; taxaEntrega: number; total: number }>("/pedidos/cotacao", {
        method: "POST", body: JSON.stringify({ enderecoId: selectedAddress.id, tipoEntrega: "DELIVERY", pagamento: "DINHEIRO", itens: orderItems(cart) }),
      }).then((result) => { if (active) setQuote(result); })
        .catch((cause: Error) => { if (active) setError(cause.message); });
    } catch (cause) { setError((cause as Error).message); }
    return () => { active = false; };
  }, [step, selectedAddress, cart]);

  useEffect(() => {
    const cep = normalizedCep;
    if (cep.length !== 8) {
      setCepLookupStatus("idle");
      return;
    }

    let active = true;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setCepLookupStatus("loading");
      setError("");
      void request<CepResult>(`/enderecos/cep/${cep}`, { signal: controller.signal })
        .then((result) => {
          if (!active) return;
          setAddress((current) => ({
            ...current,
            cep: formatCepInput(result.cep),
            logradouro: result.logradouro || current.logradouro,
            bairro: result.bairro || current.bairro,
            cidade: result.cidade || current.cidade,
            uf: result.uf || current.uf,
          }));
          setCepLookupStatus("success");
        })
        .catch(() => {
          if (!active) return;
          setCepLookupStatus("error");
        });
    }, 350);

    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [normalizedCep, cepAttempt]);

  async function saveAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const cep = String(form.get("cep") ?? "").replace(/\D/g, "");
    const field = (name: string) => String(form.get(name) ?? "").trim();
    if (!semCep && cep.length !== 8) { setError("Informe um CEP com 8 dígitos ou marque que não sabe o CEP."); return; }
    setSavingAddress(true);
    setError("");
    try {
      const saved = await request<Address>("/enderecos", {
        method: "POST",
        body: JSON.stringify({
          cep: semCep ? null : cep,
          logradouro: field("logradouro"),
          numero: field("numero"),
          bairro: field("bairro"),
          cidade: field("cidade"),
          uf: field("uf").toUpperCase(),
          ...(field("apelido") ? { apelido: field("apelido") } : {}),
          ...(field("complemento") ? { complemento: field("complemento") } : {}),
        }),
      });
      setAddresses((current) => [...current, saved]);
      setSelectedAddressId(saved.id);
      setShowAddressForm(false);
      setAddress(emptyAddress);
      setSemCep(false);
      setStep(2);
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setSavingAddress(false);
    }
  }

  async function submitOrder() {
    if (lojaFechada) {
      setError("A pizzaria está fechada para novos pedidos no momento. Tente novamente mais tarde.");
      return;
    }
    if (!selectedAddress) {
      setError("Selecione ou cadastre um endereço antes de enviar o pedido.");
      return;
    }
    if (!cart.length) {
      setError("Seu carrinho está vazio.");
      return;
    }
    const changeAmount = payment === "DINHEIRO" && needsChange ? parseReais(cashAmount) : null;
    if (!quote || (payment === "DINHEIRO" && needsChange && (changeAmount === null || changeAmount < quote.total))) {
      setError("Informe um valor em dinheiro igual ou maior que o total do pedido.");
      return;
    }

    setSubmittingOrder(true);
    setError("");
    try {
      await request("/pedidos", {
        method: "POST",
        body: JSON.stringify({
          enderecoId: selectedAddress.id,
          tipoEntrega: "DELIVERY",
          pagamento: payment,
          ...(changeAmount !== null ? { trocoPara: changeAmount } : {}),
          itens: orderItems(cart),
        }),
      });
      clearCart();
      await loadOrders();
      navigate("/pedidos");
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setSubmittingOrder(false);
    }
  }

  return <section className="content-section checkout-page">
    <p className="eyebrow red">FINALIZAÇÃO</p>
    <h1>Endereço e pagamento</h1>
    <div className="checkout-account"><span><Icon name="user" /></span><div><small>Pedido associado à sua conta</small><strong>{user?.nome}</strong><p>{user?.email}</p></div></div>

    <ol className="checkout-progress" aria-label="Etapas da finalização">
      <li className={step === 1 ? "active" : "done"}><span>1</span><div><strong>Endereço</strong><small>Onde receber o pedido</small></div></li>
      <li className={step === 2 ? "active" : ""}><span>2</span><div><strong>Pagamento</strong><small>Forma de pagamento</small></div></li>
    </ol>

    {error && <p className="checkout-error" role="alert">{error}</p>}
    {lojaFechada && <div className="checkout-error store-closed-notice" role="status"><strong>A pizzaria está fechada agora.</strong><span>Você pode explorar o cardápio e voltar para finalizar seu pedido quando a loja abrir.</span></div>}

    {step === 1 ? <section className="checkout-step-card">
      <div className="checkout-step-heading"><div><p className="admin-eyebrow">ETAPA 1 DE 2</p><h2>Escolha o endereço de entrega</h2><p>Selecione um endereço salvo ou cadastre um novo.</p></div></div>
      {loadingAddresses ? <div className="checkout-loading">Carregando seus endereços…</div> : <>
        {addresses.length > 0 && <div className="saved-address-list">{addresses.map((item) => <label className={`saved-address-option${selectedAddressId === item.id ? " selected" : ""}`} key={item.id}>
          <input type="radio" name="savedAddress" checked={selectedAddressId === item.id} onChange={() => setSelectedAddressId(item.id)} />
          <span><strong>{item.apelido || (item.principal ? "Endereço principal" : "Endereço salvo")}</strong><small>{formatAddress(item)}</small></span>
          {item.principal && <em>Principal</em>}
        </label>)}</div>}

        {!showAddressForm && <div className="checkout-address-actions">
          <button className="text-link" type="button" onClick={() => { setShowAddressForm(true); setError(""); }}>+ Cadastrar outro endereço</button>
          <button className="primary-button" type="button" disabled={!selectedAddress} onClick={() => { setError(""); setStep(2); }}>Continuar para pagamento <span>→</span></button>
        </div>}

        {showAddressForm && <form className="checkout-address-form" onSubmit={saveAddress}>
          <div className="checkout-form-title"><h3>{addresses.length ? "Novo endereço" : "Cadastre seu endereço"}</h3>{addresses.length > 0 && <button className="text-link" type="button" onClick={() => { setShowAddressForm(false); setAddress(emptyAddress); setError(""); }}>Cancelar</button>}</div>
          <label>Apelido (opcional)<input name="apelido" value={address.apelido ?? ""} maxLength={60} placeholder="Casa, trabalho…" onChange={(event) => setAddress({ ...address, apelido: event.target.value })} /></label>
          <label className="checkout-no-cep"><input type="checkbox" checked={semCep} onChange={event => { setSemCep(event.target.checked); setAddress(current => ({ ...current, cep: "" })); }} /> Não sei meu CEP</label>
          {!semCep && <><CepInput value={address.cep} status={cepLookupStatus} onChange={cep => setAddress(current => ({ ...current, cep }))} />
            {cepLookupStatus === "error" && <button className="text-link" type="button" onClick={() => setCepAttempt(attempt => attempt + 1)}>Tentar consultar novamente</button>}</>}
          {semCep && <small className="checkout-cep-hint">Preencha o endereço abaixo para a entrega.</small>}
          <label>Rua / Avenida<input name="logradouro" value={address.logradouro} autoComplete="section-entrega shipping address-line1" required maxLength={200} onChange={(event) => setAddress({ ...address, logradouro: event.target.value })} /></label>
          <div className="checkout-fields-row"><label>Número<input name="numero" value={address.numero} required maxLength={30} autoComplete="off" onChange={(event) => setAddress({ ...address, numero: event.target.value })} /></label><label>Complemento (opcional)<input name="complemento" value={address.complemento ?? ""} maxLength={120} autoComplete="section-entrega shipping address-line2" onChange={(event) => setAddress({ ...address, complemento: event.target.value })} /></label></div>
          <label>Bairro<input name="bairro" value={address.bairro} required maxLength={120} autoComplete="section-entrega shipping address-level3" onChange={(event) => setAddress({ ...address, bairro: event.target.value })} /></label>
          <div className="checkout-fields-row"><label>Cidade<input name="cidade" value={address.cidade} required maxLength={120} autoComplete="section-entrega shipping address-level2" onChange={(event) => setAddress({ ...address, cidade: event.target.value })} /></label><label>UF<input name="uf" value={address.uf} required maxLength={2} autoComplete="section-entrega shipping address-level1" onChange={(event) => setAddress({ ...address, uf: event.target.value.toUpperCase() })} /></label></div>
          <button className="primary-button full-button" type="submit" disabled={savingAddress}>{savingAddress ? "Salvando endereço…" : "Salvar e continuar para pagamento"} <span>→</span></button>
        </form>}
      </>}
    </section> : <section className="checkout-step-card">
      <div className="checkout-step-heading"><div><p className="admin-eyebrow">ETAPA 2 DE 2</p><h2>Pagamento</h2><p>O endereço de entrega foi selecionado.</p></div></div>
      {selectedAddress && <div className="checkout-selected-address"><span>ENTREGA EM</span><strong>{selectedAddress.apelido || selectedAddress.logradouro}</strong><p>{formatAddress(selectedAddress)}</p></div>}
      <>
        <fieldset className="checkout-payment-options"><legend>Como deseja pagar?</legend>
          {([ ["DINHEIRO", "Dinheiro na entrega"], ["CREDITO", "Cartão de crédito na entrega"], ["DEBITO", "Cartão de débito na entrega"], ["VALE_REFEICAO", "Vale-refeição na entrega"] ] as const).map(([value, label]) =>
            <label className={`saved-address-option${payment === value ? " selected" : ""}`} key={value}>
              <input type="radio" name="payment" checked={payment === value} onChange={() => { setPayment(value); setError(""); }} /><strong>{label}</strong>
            </label>)}
        </fieldset>
        {payment === "DINHEIRO" && <div className="checkout-change">
          <fieldset className="checkout-change-choice"><legend>Precisa de troco?</legend>
            <div>{([true, false] as const).map((option) => <label className={needsChange === option ? "selected" : ""} key={String(option)}>
              <input type="radio" name="precisaTroco" checked={needsChange === option} onChange={() => { setNeedsChange(option); if (!option) setCashAmount(""); }} />
              {option ? "Sim" : "Não"}
            </label>)}</div>
          </fieldset>
          {needsChange && <><label className="checkout-cash-input">Vai pagar com quanto? (R$)<input inputMode="decimal" value={cashAmount} placeholder="Ex.: 100,00" onChange={(event) => setCashAmount(event.target.value)} /></label>
            {quote && parseReais(cashAmount) !== null && <p role="status">{parseReais(cashAmount)! < quote.total ? "O valor precisa ser igual ou maior que o total." : `Troco: ${money(parseReais(cashAmount)! - quote.total)}`}</p>}</>}
        </div>}
        {quote && <p className="checkout-quote">Subtotal: {money(quote.subtotal)} · Entrega: {money(quote.taxaEntrega)} · <strong>Total: {money(quote.total)}</strong></p>}
        <div className="payment-pending"><div><strong>Pagamento na entrega</strong><p>O pagamento será feito com a equipe na entrega.{payment === "VALE_REFEICAO" ? " As bandeiras de vale-refeição ainda serão confirmadas pela pizzaria." : ""}</p></div></div>
        <div className="checkout-payment-actions"><button className="text-link" type="button" onClick={() => setStep(1)}>← Voltar ao endereço</button><button className="primary-button" type="button" onClick={() => void submitOrder()} disabled={lojaFechada || submittingOrder || !quote || (payment === "DINHEIRO" && needsChange && (parseReais(cashAmount) === null || parseReais(cashAmount)! < quote.total))}>{lojaFechada ? "Loja fechada" : submittingOrder ? "Enviando pedido…" : "Confirmar pedido"} {!lojaFechada && <span>→</span>}</button></div>
      </>
    </section>}
  </section>;
}
