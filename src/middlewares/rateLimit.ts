import type { RequestHandler } from "express";

// Limite local por processo. Em múltiplas instâncias, use um armazenamento compartilhado.
export function limitarRequisicoes(limite: number, intervalo: number, codigo: string): RequestHandler {
  const registros = new Map<string, { quantidade: number; expiraEm: number }>();
  let ultimaLimpeza = 0;
  return (req, res, next) => {
    const agora = Date.now();
    if (agora - ultimaLimpeza >= intervalo) {
      for (const [chave, registro] of registros) if (registro.expiraEm <= agora) registros.delete(chave);
      ultimaLimpeza = agora;
    }
    const chave = req.ip ?? req.socket.remoteAddress ?? "unknown";
    let registro = registros.get(chave);
    if (!registro || registro.expiraEm <= agora) {
      // Limita a memória mesmo sob tráfego de muitos endereços.
      if (!registro && registros.size >= 10000) {
        return res.status(429).json({ success: false, statusCode: 429, code: codigo, message: "Muitas solicitações. Tente novamente mais tarde." });
      }
      registro = { quantidade: 0, expiraEm: agora + intervalo };
      registros.set(chave, registro);
    }
    if (registro.quantidade >= limite) {
      res.setHeader("Retry-After", String(Math.max(1, Math.ceil((registro.expiraEm - agora) / 1000))));
      return res.status(429).json({ success: false, statusCode: 429, code: codigo, message: "Muitas solicitações. Tente novamente mais tarde." });
    }
    registro.quantidade++;
    return next();
  };
}
