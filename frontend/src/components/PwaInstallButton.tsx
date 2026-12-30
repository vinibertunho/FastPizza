"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

export default function PwaInstallButton({ compact = false }: { compact?: boolean }) {
  const [ready, setReady] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const prompt = useRef<InstallPrompt | null>(null);

  useEffect(() => {
    const standalone = () => window.matchMedia("(display-mode: standalone)").matches
      || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setReady(true);
    setInstalled(standalone());
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      void navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
    }
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      prompt.current = event as InstallPrompt;
    };
    const onInstalled = () => { setInstalled(true); prompt.current = null; setHelpOpen(false); };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (!prompt.current) { setHelpOpen(true); return; }
    const current = prompt.current;
    prompt.current = null;
    try {
      await current.prompt();
      const choice = await current.userChoice;
      if (choice.outcome === "accepted") setInstalled(true);
    } catch {
      setHelpOpen(true);
    }
  }

  if (!ready || installed) return null;
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  return <>
    <button className={compact ? "pwa-install-button pwa-install-compact" : "pwa-install-button"} type="button" onClick={() => void install()} aria-label="Instalar Fast Pizza no dispositivo">
      <Icon name="download" />{compact ? <span>Instalar</span> : <span>Instalar aplicativo</span>}
    </button>
    {helpOpen && <div className="pwa-help-backdrop" onClick={() => setHelpOpen(false)}>
      <section className="pwa-help-dialog" role="dialog" aria-modal="true" aria-labelledby="pwa-help-title" onClick={event => event.stopPropagation()}>
        <button type="button" className="pwa-help-close" aria-label="Fechar instruções" onClick={() => setHelpOpen(false)}>×</button>
        <span className="pwa-help-icon"><Icon name="download" /></span>
        <h2 id="pwa-help-title">Instale o Fast Pizza</h2>
        {ios
          ? <p>No Safari, toque em <strong>Compartilhar</strong> e escolha <strong>Adicionar à Tela de Início</strong>.</p>
          : <p>No menu do navegador, escolha <strong>Instalar aplicativo</strong> ou <strong>Adicionar à tela inicial</strong>. No computador, procure <strong>Instalar Fast Pizza</strong> no menu ou na barra de endereço.</p>}
        <button className="primary-button" type="button" onClick={() => setHelpOpen(false)}>Entendi</button>
      </section>
    </div>}
  </>;
}
