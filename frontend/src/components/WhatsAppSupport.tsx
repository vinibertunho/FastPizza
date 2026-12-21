"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import SupportOrderForm from "./SupportOrderForm";

type Topic = { id: string; label: string; url: string };

function WhatsAppIcon() {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.82 9.82 0 0 0-8.5 14.74L2.2 21.8l5.2-1.36A9.82 9.82 0 1 0 12.04 2Zm0 17.9a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-3.08.8.82-3-.2-.31a8.08 8.08 0 1 1 6.89 3.82Zm4.44-6.05c-.24-.12-1.44-.71-1.67-.79-.22-.08-.38-.12-.55.12-.16.25-.63.79-.77.95-.14.16-.28.18-.52.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.22-1.45-1.36-1.69-.14-.24-.01-.37.11-.49.11-.11.25-.28.37-.42.12-.14.16-.24.24-.41.08-.16.04-.3-.02-.42-.06-.12-.55-1.32-.75-1.81-.2-.47-.4-.4-.55-.41h-.47c-.16 0-.43.06-.65.3-.22.25-.85.83-.85 2.03s.87 2.36.99 2.52c.12.16 1.71 2.61 4.14 3.66.58.25 1.03.4 1.39.51.58.18 1.1.15 1.51.09.46-.07 1.44-.59 1.64-1.16.2-.57.2-1.06.14-1.16-.06-.1-.22-.16-.47-.28Z" /></svg>;
}

export default function WhatsAppSupport() {
  const [open, setOpen] = useState(false);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [orderHelp, setOrderHelp] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    setStatus("loading");
    fetch("/api/atendimento", { signal: controller.signal, cache: "no-store" })
      .then(response => { if (!response.ok) throw new Error("Atendimento indisponível"); return response.json(); })
      .then((data: { configured: boolean; topics: Topic[] }) => {
        if (!data.configured || !Array.isArray(data.topics)) throw new Error("Atendimento indisponível");
        setTopics(data.topics); setStatus("ready");
      })
      .catch(() => { if (!controller.signal.aborted) setStatus("error"); });
    return () => controller.abort();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function keydown(event: KeyboardEvent) {
      if (event.key === "Escape") { setOpen(false); setOrderHelp(false); trigger.current?.focus(); }
    }
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !container.current?.contains(event.target)) { setOpen(false); setOrderHelp(false); }
    }
    document.addEventListener("keydown", keydown);
    document.addEventListener("pointerdown", outside);
    return () => { document.removeEventListener("keydown", keydown); document.removeEventListener("pointerdown", outside); };
  }, [open]);

  return <div className="whatsapp-support" ref={container}>
    {open && <section className="support-panel" id="whatsapp-support-panel" aria-label="Central de ajuda">
      <div className="support-panel-header"><span className="support-avatar"><WhatsAppIcon /></span><div><strong>Central de ajuda</strong><small>Fast Pizza · WhatsApp</small></div>
        <button type="button" className="support-close" aria-label="Fechar central de ajuda" onClick={() => { setOpen(false); setOrderHelp(false); trigger.current?.focus(); }}><Icon name="close" /></button>
      </div>
      <div className="support-panel-body">{orderHelp && status === "ready" && topics.find(topic => topic.id === "pedido")
        ? <SupportOrderForm whatsappUrl={topics.find(topic => topic.id === "pedido")!.url} onBack={() => setOrderHelp(false)} />
        : <><p>Olá! Como podemos ajudar?</p><small>Escolha um assunto para conversar com a equipe.</small>
        {status === "loading" && <p role="status">Carregando atendimento…</p>}
        {status === "error" && <p role="status">Atendimento indisponível no momento. Feche e abra para tentar novamente.</p>}
        {status === "ready" && <div className="support-topics">{topics.map(topic => topic.id === "pedido"
          ? <button type="button" key={topic.id} onClick={() => setOrderHelp(true)}>{topic.label}<Icon name="arrow" /></button>
          : <a key={topic.id} href={topic.url} target="_blank" rel="noopener noreferrer">{topic.label}<Icon name="arrow" /></a>)}</div>}</>}
      </div>
    </section>}
    <button ref={trigger} type="button" className="support-trigger" aria-expanded={open} aria-controls={open ? "whatsapp-support-panel" : undefined} onClick={() => { setOpen(!open); if (open) setOrderHelp(false); }}>
      {open ? <Icon name="close" /> : <WhatsAppIcon />}<span>{open ? "Fechar" : "Ajuda"}</span>
    </button>
  </div>;
}
