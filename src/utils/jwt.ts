import { createHmac, timingSafeEqual } from "node:crypto";
import jwt from "jsonwebtoken";
import AppError from "../errors/AppError";

export type TokenUsuario = { id: number; perfil: string; sessao: string };

function obterSegredo(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32)
    throw new AppError(500, "JWT_NOT_CONFIGURED", "Configure uma chave JWT aleatória com pelo menos 32 caracteres.");
  return secret;
}

// O identificador muda quando a senha muda, sem expor o hash no JWT.
export function identificarSessao(senhaHash: string): string {
  return createHmac("sha256", obterSegredo()).update("fastpizza-session-v1:" + senhaHash).digest("hex");
}

export function sessaoValida(sessao: string, senhaHash: string): boolean {
  if (!/^[a-f0-9]{64}$/.test(sessao) || !senhaHash) return false;
  return timingSafeEqual(Buffer.from(sessao, "hex"), Buffer.from(identificarSessao(senhaHash), "hex"));
}

export function gerarToken(usuario: { id: number; perfil: string; senhaHash: string }): string {
  return jwt.sign({ perfil: usuario.perfil, sessao: identificarSessao(usuario.senhaHash) }, obterSegredo(), {
    subject: String(usuario.id), expiresIn: "30d", algorithm: "HS256",
  });
}

export function verificarToken(token: string): TokenUsuario {
  const secret = obterSegredo();
  try {
    const payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
    if (typeof payload === "string" || !payload.sub || typeof payload.perfil !== "string" ||
      typeof payload.sessao !== "string" || !/^[a-f0-9]{64}$/.test(payload.sessao)) throw new Error();
    const id = Number(payload.sub);
    if (!Number.isSafeInteger(id) || id <= 0) throw new Error();
    return { id, perfil: payload.perfil, sessao: payload.sessao };
  } catch {
    throw new AppError(401, "INVALID_TOKEN", "A sessão é inválida ou expirou.");
  }
}
