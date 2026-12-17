import { FormaPagamento, Prisma, StatusPedido } from "@prisma/client";
import prisma from "../database/prisma";
import AppError from "../errors/AppError";

const statusIncluidos = [StatusPedido.CONFIRMADO, StatusPedido.ENTREGUE];
const includePedido = {
  cliente: { select: { nome: true, telefone: true } },
  itens: {
    include: {
      variante: { include: { produto: true } },
      borda: true,
      bordaSecundaria: true,
      sabores: { orderBy: { ordem: "asc" as const }, include: { variante: { include: { produto: true } } } },
    },
  },
} as const;

class CaixaService {
  async listarPendentes() {
    const pedidos = await prisma.pedido.findMany({
      where: { fechamentoCaixaId: null, modoTeste: false, status: { in: statusIncluidos }, pagamento: { not: FormaPagamento.TESTE_SEM_PAGAMENTO } },
      include: includePedido,
      orderBy: { criadoEm: "asc" },
    });
    return {
      quantidadePedidos: pedidos.length,
      totalCentavos: pedidos.reduce((total, pedido) => total + pedido.total, 0),
      pedidos: pedidos.map((pedido) => ({ ...pedido, statusNoFechamento: pedido.status })),
    };
  }

  listarFechamentos() {
    return prisma.fechamentoCaixa.findMany({
      take: 30,
      orderBy: { criadoEm: "desc" },
      include: {
        fechadoPor: { select: { nome: true } },
        _count: { select: { pedidos: true } },
      },
    });
  }

  async buscarFechamento(id: number) {
    const fechamento = await prisma.fechamentoCaixa.findUnique({
      where: { id },
      include: {
        fechadoPor: { select: { nome: true } },
        pedidos: {
          include: includePedido,
          orderBy: { criadoEm: "asc" },
        },
      },
    });
    if (!fechamento) throw new AppError(404, "CASH_CLOSE_NOT_FOUND", "O fechamento solicitado não foi encontrado.");
    return fechamento;
  }

  async fechar(usuarioId: number) {
    try {
      const fechamento = await prisma.$transaction(async (tx) => {
        const pedidos = await tx.pedido.findMany({
          where: { fechamentoCaixaId: null, modoTeste: false, status: { in: statusIncluidos }, pagamento: { not: FormaPagamento.TESTE_SEM_PAGAMENTO } },
          select: { id: true, status: true, total: true },
          orderBy: { criadoEm: "asc" },
        });
        if (pedidos.length === 0) {
          throw new AppError(409, "NO_ORDERS_TO_CLOSE", "Não há pedidos confirmados ou entregues aguardando fechamento.");
        }
        const registro = await tx.fechamentoCaixa.create({
          data: {
            fechadoPorId: usuarioId,
            quantidadePedidos: pedidos.length,
            totalCentavos: pedidos.reduce((total, pedido) => total + pedido.total, 0),
          },
          select: { id: true },
        });

        for (const status of statusIncluidos) {
          const ids = pedidos.filter((pedido) => pedido.status === status).map((pedido) => pedido.id);
          if (ids.length === 0) continue;
          const atualizados = await tx.pedido.updateMany({
            where: { id: { in: ids }, fechamentoCaixaId: null, status },
            data: { fechamentoCaixaId: registro.id, statusNoFechamento: status },
          });
          if (atualizados.count !== ids.length) {
            throw new AppError(409, "CASH_CLOSE_CONFLICT", "Alguns pedidos mudaram durante o fechamento. Atualize a página e tente novamente.");
          }
        }
        return registro;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
      return this.buscarFechamento(fechamento.id);
    } catch (error) {
      if (error instanceof AppError) throw error;
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034") {
        throw new AppError(409, "CASH_CLOSE_CONFLICT", "Outro fechamento foi registrado ao mesmo tempo. Atualize a página e tente novamente.");
      }
      throw error;
    }
  }
}

export default new CaixaService();
