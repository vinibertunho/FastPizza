import { randomUUID } from "node:crypto";
import prisma from "../database/prisma";
import AppError from "../errors/AppError";
import { incluirPedidoCompleto } from "./pedidoService";

const configuracaoId = 1;
const duracaoReservaMs = 10 * 60 * 1000;

class AtendimentoPedidosService {
  async consultarConfiguracao() {
    const config = await prisma.configuracaoPedidos.findUnique({ where: { id: configuracaoId } });
    return { aceitarAutomatico: config?.aceitarAutomatico ?? false, lojaAberta: config?.lojaAberta ?? true };
  }

  async alterarConfiguracao(atualizacao: { aceitarAutomatico?: boolean; lojaAberta?: boolean }) {
    const config = await prisma.configuracaoPedidos.upsert({
      where: { id: configuracaoId },
      create: {
        id: configuracaoId,
        aceitarAutomatico: atualizacao.aceitarAutomatico ?? false,
        lojaAberta: atualizacao.lojaAberta ?? true,
      },
      update: atualizacao,
    });
    return { aceitarAutomatico: config.aceitarAutomatico, lojaAberta: config.lojaAberta };
  }

  async reservarImpressao() {
    const agora = new Date();
    const disponivel = { concluidaEm: null, OR: [{ reservaAte: null }, { reservaAte: { lte: agora } }] };
    const fila = await prisma.impressaoPedido.findFirst({
      where: { ...disponivel, pedido: { status: { not: "CANCELADO" } } },
      orderBy: { criadoEm: "asc" },
      select: { pedidoId: true },
    });
    if (!fila) return null;
    const reservaToken = randomUUID();
    const reserva = await prisma.impressaoPedido.updateMany({
      where: { pedidoId: fila.pedidoId, ...disponivel },
      data: { reservaToken, reservaAte: new Date(agora.getTime() + duracaoReservaMs) },
    });
    if (!reserva.count) return null;
    const pedido = await prisma.pedido.findUniqueOrThrow({
      where: { id: fila.pedidoId },
      include: { ...await incluirPedidoCompleto(), cliente: { select: { nome: true, telefone: true } } },
    });
    return { pedido, reservaToken };
  }

  async concluirImpressao(pedidoId: number, reservaToken: string) {
    const resultado = await prisma.impressaoPedido.updateMany({
      where: { pedidoId, reservaToken, concluidaEm: null },
      data: { concluidaEm: new Date(), reservaToken: null, reservaAte: null },
    });
    if (!resultado.count) throw new AppError(409, "PRINT_RESERVATION_INVALID", "A reserva de impressão expirou ou já foi concluída.");
    return { concluida: true };
  }
}

export default new AtendimentoPedidosService();
