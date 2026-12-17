import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "../lib/navigation";
import { useStore } from "../context/StoreContext";
import Icon from "../components/Icon";
import { request } from "../services/api";
import { money, type Address, type CartItem } from "../types";

type AddressForm = Omit<Address, "id" | "principal">;
type CepResult = Pick<Address, "cep" | "logradouro" | "bairro" | "cidade" | "uf">;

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
  return [address.logradouro, address.numero, address.complemento, address.bairro, `${address.cidade}/${address.uf}`, address.cep]
    .filter(Boolean)
    .join(" · ");
}

function formatCepInput(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
}

function orderItems(cart: CartItem[]) {
  return cart.map((item) => {
    const selection = item.flavorIds?.length ? { saboresVarianteIds: item.flavorIds }
      : item.variantId ? { varianteId: item.variantId } : null;
    if (!selection) throw new Error("Volte ao cardápio e selecione o tamanho do item.");
    return { ...selection, ...(item.borderId ? { bordaId: item.borderId } : {}), ...(item.secondaryBorderId ? { bordaSecundariaId: item.secondaryBorderId } : {}), quantidade: item.quantity,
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
  const [savingAddress, setSavingAddress] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [payment, setPayment] = useState<"CREDITO" | "DINHEIRO" | "PIX">("CREDITO");
  const [needsChange, setNeedsChange] = useState(false);
  const [cashAmount, setCashAmount] = useState("");
  const [quote, setQuote] = useState<{ subtotal: number; taxaEntrega: number; total: number } | null>(null);
  const [error, setError] = useState("");
  const lastLookedUpCep = useRef("");
  const allowUnpaidTestOrders = process.env.NEXT_PUBLIC_ALLOW_UNPAID_TEST_ORDERS === "true";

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
    if (step !== 2 || !selectedAddress || !cart.length || !allowUnpaidTestOrders) return;
    let active = true;
    setQuote(null);
    try {
      void request<{ subtotal: number; taxaEntrega: number; total: number }>("/pedidos/cotacao", {
        method: "POST", body: JSON.stringify({ enderecoId: selectedAddress.id, tipoEntrega: "DELIVERY", pagamento: "DINHEIRO", itens: orderItems(cart) }),
      }).then((result) => { if (active) setQuote(result); })
        .catch((cause: Error) => { if (active) setError(cause.message); });
    } catch (cause) { setError((cause as Error).message); }
    return () => { active = false; };
  }, [step, selectedAddress, cart, allowUnpaidTestOrders]);

  useEffect(() => {
    const cep = address.cep.replace(/\D/g, "");
    if (cep.length !== 8) {
      lastLookedUpCep.current = "";
      setCepLookupStatus("idle");
      return;
    }
    if (lastLookedUpCep.current === cep) return;

    let active = true;
    const timer = window.setTimeout(() => {
      lastLookedUpCep.current = cep;
      setCepLookupStatus("loading");
      setError("");
      void request<CepResult>(`/enderecos/cep/${cep}`)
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
        .catch((cause: Error) => {
          if (!active) return;
          setError(cause.message);
          setCepLookupStatus("error");
        });
    }, 350);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [address.cep]);

  async function saveAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingAddress(true);
    setError("");
    try {
      const saved = await request<Address>("/enderecos", {
        method: "POST",
        body: JSON.stringify({
          cep: address.cep.replace(/\D/g, ""),
          logradouro: address.logradouro,
          numero: address.numero,
          bairro: address.bairro,
          cidade: address.cidade,
          uf: address.uf,
          ...(address.apelido?.trim() ? { apelido: address.apelido.trim() } : {}),
          ...(address.complemento?.trim() ? { complemento: address.complemento.trim() } : {}),
        }),
      });
      setAddresses((current) => [...current, saved]);
      setSelectedAddressId(saved.id);
      setShowAddressForm(false);
      setAddress(emptyAddress);
      setStep(2);
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setSavingAddress(false);
    }
  }

  async function submitTestOrder() {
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
          modoTeste: true,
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
          <label>Apelido (opcional)<input value={address.apelido ?? ""} maxLength={60} placeholder="Casa, trabalho…" onChange={(event) => setAddress({ ...address, apelido: event.target.value })} /></label>
          <label>CEP<input value={address.cep} inputMode="numeric" autoComplete="postal-code" maxLength={9} required placeholder="00000-000" aria-describedby="checkout-cep-hint" onChange={(event) => setAddress((current) => ({ ...current, cep: formatCepInput(event.target.value) }))} /><small className={`checkout-cep-hint ${cepLookupStatus}`} id="checkout-cep-hint" aria-live="polite">{cepLookupStatus === "loading" ? "Consultando CEP…" : cepLookupStatus === "error" ? "Não foi possível preencher automaticamente; complete o endereço manualmente." : ""}</small></label>
          <label>Rua / Avenida<input value={address.logradouro} autoComplete="address-line1" required maxLength={200} onChange={(event) => setAddress({ ...address, logradouro: event.target.value })} /></label>
          <div className="checkout-fields-row"><label>Número<input value={address.numero} required maxLength={30} autoComplete="address-line2" onChange={(event) => setAddress({ ...address, numero: event.target.value })} /></label><label>Complemento (opcional)<input value={address.complemento ?? ""} maxLength={120} onChange={(event) => setAddress({ ...address, complemento: event.target.value })} /></label></div>
          <label>Bairro<input value={address.bairro} required maxLength={120} onChange={(event) => setAddress({ ...address, bairro: event.target.value })} /></label>
          <div className="checkout-fields-row"><label>Cidade<input value={address.cidade} required maxLength={120} onChange={(event) => setAddress({ ...address, cidade: event.target.value })} /></label><label>UF<input value={address.uf} required maxLength={2} autoComplete="address-level1" onChange={(event) => setAddress({ ...address, uf: event.target.value.toUpperCase() })} /></label></div>
          <button className="primary-button full-button" type="submit" disabled={savingAddress}>{savingAddress ? "Salvando endereço…" : "Salvar e continuar para pagamento"} <span>→</span></button>
        </form>}
      </>}
    </section> : <section className="checkout-step-card">
      <div className="checkout-step-heading"><div><p className="admin-eyebrow">ETAPA 2 DE 2</p><h2>Pagamento</h2><p>O endereço de entrega foi selecionado.</p></div></div>
      {selectedAddress && <div className="checkout-selected-address"><span>ENTREGA EM</span><strong>{selectedAddress.apelido || selectedAddress.logradouro}</strong><p>{formatAddress(selectedAddress)}</p></div>}
      {allowUnpaidTestOrders ? <>
        <fieldset className="checkout-payment-options"><legend>Como deseja pagar?</legend>
          {([ ["CREDITO", "Cartão de crédito na entrega"], ["DINHEIRO", "Dinheiro na entrega"], ["PIX", "Pix antecipado"] ] as const).map(([value, label]) =>
            <label className={`saved-address-option${payment === value ? " selected" : ""}`} key={value}>
              <input type="radio" name="payment" checked={payment === value} onChange={() => { setPayment(value); setError(""); }} /><strong>{label}</strong>
            </label>)}
        </fieldset>
        {payment === "DINHEIRO" && <div className="checkout-change">
          <label className="change-toggle"><input type="checkbox" checked={needsChange} onChange={(event) => setNeedsChange(event.target.checked)} /> Precisa de troco?</label>
          {needsChange && <><label>Vai pagar com quanto? (R$)<input inputMode="decimal" value={cashAmount} placeholder="Ex.: 100,00" onChange={(event) => setCashAmount(event.target.value)} /></label>
            {quote && parseReais(cashAmount) !== null && <p role="status">{parseReais(cashAmount)! < quote.total ? "O valor precisa ser igual ou maior que o total." : `Troco: ${money(parseReais(cashAmount)! - quote.total)}`}</p>}</>}
        </div>}
        {quote && <p className="checkout-quote">Subtotal: {money(quote.subtotal)} · Entrega: {money(quote.taxaEntrega)} · <strong>Total: {money(quote.total)}</strong></p>}
        <div className="payment-pending checkout-test-order"><span aria-hidden="true">🧪</span><div><strong>Pedido de teste — sem pagamento</strong><p>Nenhuma cobrança será feita. O pedido ficará marcado como “NÃO PAGO · TESTE”, aparecerá nas comandas e ficará fora das vendas e do fechamento de caixa.</p></div></div>
        <div className="checkout-payment-actions"><button className="text-link" type="button" onClick={() => setStep(1)}>← Voltar ao endereço</button><button className="primary-button" type="button" onClick={() => void submitTestOrder()} disabled={submittingOrder || !quote || (payment === "DINHEIRO" && needsChange && (parseReais(cashAmount) === null || parseReais(cashAmount)! < quote.total))}>{submittingOrder ? "Enviando pedido…" : "Enviar pedido de teste"} <span>→</span></button></div>
      </> : <>
        <div className="payment-pending"><span aria-hidden="true">⏳</span><div><strong>Formas de pagamento em confirmação</strong><p>A pizzaria ainda está confirmando as opções e como será feita a cobrança. Nenhuma cobrança ou pedido será enviado nesta etapa.</p></div></div>
        <div className="checkout-payment-actions"><button className="text-link" type="button" onClick={() => setStep(1)}>← Voltar ao endereço</button><Link className="primary-button back-to-cart" to="/carrinho">Voltar ao carrinho</Link></div>
      </>}
    </section>}
  </section>;
}
