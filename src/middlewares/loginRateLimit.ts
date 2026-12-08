import type { RequestHandler } from "express";

const intervalo = 15 * 60 * 1000;
const limite = 10;
const tentativas = new Map<string, { quantidade: number; expiraEm: number }>();

export const limitarTentativasLogin: RequestHandler = (req, res, next) => {
  const agora = Date.now();
  const chave = req.ip ?? req.socket.remoteAddress ?? "unknown";
  let registro = tentativas.get(chave);
  if (!registro || registro.expiraEm <= agora) {
    registro = { quantidade: 0, expiraEm: agora + intervalo };
    tentativas.set(chave, registro);
  }
  if (registro.quantidade >= limite) {
    return res
      .status(429)
      .json({
        success: false,
        statusCode: 429,
        code: "LOGIN_RATE_LIMIT",
        message:
          "Muitas tentativas de acesso. Aguarde alguns minutos e tente novamente.",
      });
  }
  registro.quantidade += 1;
  if (tentativas.size > 10000) {
    for (const [ip, valor] of tentativas)
      if (valor.expiraEm <= agora) tentativas.delete(ip);
  }
  return next();
};
