import { limitarRequisicoes } from "./rateLimit";
import { createHash } from "node:crypto";
import type { RequestHandler } from "express";

const intervalo = 15 * 60 * 1000;
const porOrigem = limitarRequisicoes(20, intervalo, "LOGIN_RATE_LIMIT");
const contas = new Map<string, { falhas: number; pendentes: number; expiraEm: number }>();
let ultimaLimpeza = 0;

const porConta: RequestHandler = (req, res, next) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!email || email.length > 254) return next();
  const chave = createHash("sha256").update(email).digest("hex");
  const agora = Date.now();
  if (agora - ultimaLimpeza >= intervalo) {
    for (const [id, registro] of contas) if (registro.expiraEm <= agora) contas.delete(id);
    ultimaLimpeza = agora;
  }
  let registro = contas.get(chave);
  if (!registro || registro.expiraEm <= agora) {
    if (!registro && contas.size >= 10000)
      return res.status(429).json({ success: false, statusCode: 429, code: "LOGIN_RATE_LIMIT", message: "Tente novamente mais tarde." });
    registro = { falhas: 0, pendentes: 0, expiraEm: agora + intervalo };
    contas.set(chave, registro);
  }
  if (registro.falhas + registro.pendentes >= 10) {
    res.setHeader("Retry-After", String(Math.max(1, Math.ceil((registro.expiraEm - agora) / 1000))));
    return res.status(429).json({ success: false, statusCode: 429, code: "LOGIN_RATE_LIMIT", message: "Muitas tentativas. Aguarde alguns minutos." });
  }
  registro.pendentes++;
  let encerrado = false;
  const finalizar = () => {
    if (encerrado) return;
    encerrado = true;
    if (contas.get(chave) !== registro) return;
    registro!.pendentes--;
    if (res.statusCode === 401 || !res.writableFinished) registro!.falhas++;
    // Sucesso não apaga falhas de outras tentativas concorrentes.
    if (registro!.pendentes === 0 && registro!.falhas === 0) contas.delete(chave);
  };
  res.once("finish", finalizar);
  res.once("close", finalizar);
  return next();
};

export const limitarTentativasLogin: RequestHandler = (req, res, next) =>
  porOrigem(req, res, (erro?: unknown) => erro ? next(erro) : porConta(req, res, next));
