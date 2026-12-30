const FUSO_HORARIO = "America/Sao_Paulo";

const formatador = new Intl.DateTimeFormat("en-CA", {
  timeZone: FUSO_HORARIO,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function partesDaData(data: Date) {
  return Object.fromEntries(formatador.formatToParts(data).map(({ type, value }) => [type, value]));
}

export function dataHojeEmSaoPaulo(agora = new Date()): string {
  const partes = partesDaData(agora);
  return `${partes.year}-${partes.month}-${partes.day}`;
}

export function dataIsoValida(valor: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);
  if (!match) return false;
  const ano = Number(match[1]);
  const mes = Number(match[2]);
  const dia = Number(match[3]);
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  return data.toISOString().slice(0, 10) === valor;
}

function meiaNoiteUtcDoDiaLocal(valor: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);
  if (!match) throw new Error("Data inválida.");
  const ano = Number(match[1]);
  const mes = Number(match[2]);
  const dia = Number(match[3]);
  const meiaNoiteUtc = Date.UTC(ano, mes - 1, dia);
  // Usa meio-dia UTC para descobrir o deslocamento do fuso nesse dia, longe da troca de horário.
  const instanteReferencia = new Date(Date.UTC(ano, mes - 1, dia, 12));
  const local = partesDaData(instanteReferencia);
  const representacaoLocalUtc = Date.UTC(
    Number(local.year), Number(local.month) - 1, Number(local.day),
    Number(local.hour), Number(local.minute), Number(local.second),
  );
  const deslocamento = representacaoLocalUtc - instanteReferencia.getTime();
  return new Date(meiaNoiteUtc - deslocamento);
}

export function intervaloDoDiaEmSaoPaulo(valor: string) {
  if (!dataIsoValida(valor)) throw new Error("Data inválida.");
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor)!;
  const ano = Number(match[1]);
  const mes = Number(match[2]);
  const dia = Number(match[3]);
  const proximoDia = new Date(Date.UTC(ano, mes - 1, dia + 1)).toISOString().slice(0, 10);
  return {
    inicio: meiaNoiteUtcDoDiaLocal(valor),
    fim: meiaNoiteUtcDoDiaLocal(proximoDia),
  };
}

export function intervaloDoMesEmSaoPaulo(agora = new Date()) {
  const partes = partesDaData(agora);
  const ano = Number(partes.year);
  const mes = Number(partes.month);
  const inicio = `${partes.year}-${partes.month}-01`;
  const proximoMes = mes === 12
    ? `${ano + 1}-01-01`
    : `${partes.year}-${String(mes + 1).padStart(2, "0")}-01`;
  return {
    inicio: meiaNoiteUtcDoDiaLocal(inicio),
    fim: meiaNoiteUtcDoDiaLocal(proximoMes),
  };
}
