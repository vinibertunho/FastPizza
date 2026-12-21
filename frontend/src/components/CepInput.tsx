"use client";

import { useEffect, useRef } from "react";
import { formatCepInput } from "../lib/cep";

export default function CepInput({ value, onChange, status }: {
  value: string;
  onChange: (value: string) => void;
  status: "idle" | "loading" | "success" | "error";
}) {
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<number | null>(null);
  const lastValue = useRef(value);

  function sync() {
    if (!input.current) return;
    const formatted = formatCepInput(input.current.value);
    if (formatted !== lastValue.current) {
      lastValue.current = formatted;
      onChange(formatted);
    }
  }
  function stopChecking() {
    if (timer.current !== null) window.clearInterval(timer.current);
    timer.current = null;
  }
  useEffect(() => () => stopChecking(), []);

  return <label>CEP
    <input ref={input} className="checkout-cep-input" name="cep" inputMode="numeric"
      autoComplete="section-entrega shipping postal-code" defaultValue={value} required
      placeholder="00000-000" aria-describedby="checkout-cep-hint"
      onInput={sync} onChange={sync} onAnimationStart={sync}
      onFocus={() => { sync(); stopChecking(); timer.current = window.setInterval(sync, 300); }}
      onBlur={() => { sync(); stopChecking(); if (input.current) input.current.value = formatCepInput(input.current.value); }} />
    <small className={`checkout-cep-hint ${status}`} id="checkout-cep-hint" aria-live="polite">
      {status === "loading" ? "Consultando CEP…" : status === "success" ? "Endereço preenchido. Confira os dados." : status === "error" ? "Não foi possível consultar. Confira o CEP ou preencha o endereço manualmente." : ""}
    </small>
  </label>;
}
