import prisma from "../database/prisma";

type Destino = { endereco: string | null; numero: string | null; bairro: string | null; cidade: string | null; uf: string | null; cep: string | null };

// Valores de demonstração, ajustáveis pela pizzaria antes do uso operacional.
function minutos(nome: string, padrao: number) {
  const valor = Number(process.env[nome] ?? padrao);
  return Number.isSafeInteger(valor) && valor >= 0 && valor <= 240 ? valor : padrao;
}

export function calcularPrevisao(preparo: number, ida: number, fila: number, emRota: number, intervalo: number, entregadores: number) {
  return preparo + ida + fila * intervalo + Math.ceil(emRota / Math.max(1, entregadores)) * ida * 2;
}

async function tempoDeRota(destino: Destino): Promise<number | null> {
  const chave = process.env.GOOGLE_ROUTES_API_KEY;
  if (!chave || !destino.endereco || !destino.cidade || !destino.uf) return null;
  const address = [destino.endereco, destino.numero, destino.bairro, destino.cidade, destino.uf, destino.cep, "Brasil"].filter(Boolean).join(", ");
  try {
    const resposta = await fetch("https://routes.googleapis.com/directions/v2:computeRoutes", {
      method: "POST", signal: AbortSignal.timeout(3500),
      headers: { "Content-Type": "application/json", "X-Goog-Api-Key": chave, "X-Goog-FieldMask": "routes.duration" },
      body: JSON.stringify({
        origin: { address: process.env.PIZZERIA_ENDERECO || "Av. Tiradentes, 36, Vila Angeli, Valinhos, SP, Brasil" },
        destination: { address }, travelMode: "DRIVE", routingPreference: "TRAFFIC_AWARE",
      }),
    });
    if (!resposta.ok) return null;
    const body = await resposta.json() as { routes?: { duration?: string }[] };
    const segundos = Number(body.routes?.[0]?.duration?.replace(/s$/, ""));
    return Number.isFinite(segundos) && segundos > 0 ? Math.ceil(segundos / 60) : null;
  } catch { return null; }
}

export async function estimarEntrega(destino: Destino) {
  const [rota, fila, emRota] = await Promise.all([
    tempoDeRota(destino),
    prisma.pedido.count({ where: { status: { in: ["PENDENTE", "CONFIRMADO", "EM_PREPARACAO"] }, modoTeste: false } }),
    prisma.pedido.count({ where: { status: { in: ["PRONTO", "SAIU_PARA_ENTREGA"] }, tipoEntrega: "DELIVERY", modoTeste: false } }),
  ]);
  const ida = rota ?? minutos("DELIVERY_ESTIMATE_TRAVEL_MINUTES", 15);
  const total = calcularPrevisao(minutos("DELIVERY_ESTIMATE_PREP_MINUTES", 25), ida, fila, emRota,
    minutos("DELIVERY_ESTIMATE_QUEUE_MINUTES", 5), Math.max(1, minutos("DELIVERY_ESTIMATE_COURIERS", 1)));
  return { minutos: total, entregaEm: new Date(Date.now() + total * 60000) };
}
