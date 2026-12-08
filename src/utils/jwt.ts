import jwt from "jsonwebtoken";
import AppError from "../errors/AppError";

export type TokenUsuario = { id: number; perfil: string };

export function gerarToken(usuario: TokenUsuario): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32)
    throw new AppError(
      500,
      "JWT_NOT_CONFIGURED",
      "Configure uma chave JWT aleatória com pelo menos 32 caracteres.",
    );
  return jwt.sign({ perfil: usuario.perfil }, secret, {
    subject: String(usuario.id),
    expiresIn: "8h",
  });
}

export function verificarToken(token: string): TokenUsuario {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32)
    throw new AppError(
      500,
      "JWT_NOT_CONFIGURED",
      "Configure uma chave JWT aleatória com pelo menos 32 caracteres.",
    );
  try {
    const payload = jwt.verify(token, secret);
    if (
      typeof payload === "string" ||
      !payload.sub ||
      typeof payload.perfil !== "string"
    )
      throw new Error();
    const id = Number(payload.sub);
    if (!Number.isSafeInteger(id) || id <= 0) throw new Error();
    return { id, perfil: payload.perfil };
  } catch {
    throw new AppError(401, "INVALID_TOKEN", "A sessão é inválida ou expirou.");
  }
}
