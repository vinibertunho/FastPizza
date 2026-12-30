import { FormaPagamento, StatusPedido } from "@prisma/client";
import prisma from "../database/prisma";
import AppError from "../errors/AppError";
import { dataHojeEmSaoPaulo, intervaloDoDiaEmSaoPaulo, intervaloDoMesEmSaoPaulo } from "../utils/dataLocal";

class AdminService {
  async dashboard() {
    const hoje = dataHojeEmSaoPaulo();
    const intervaloHoje = intervaloDoDiaEmSaoPaulo(hoje);
    const intervaloMes = intervaloDoMesEmSaoPaulo();
    const filtroVendasConcluidas = {
      status: StatusPedido.ENTREGUE,
      modoTeste: false,
      pagamento: { not: FormaPagamento.TESTE_SEM_PAGAMENTO },
    } as const;
    const [produtos, pedidosPendentes, usuariosAtivos, vendas, vendasHoje, vendasMes] =
      await Promise.all([
        prisma.produto.count({ where: { disponivel: true } }),
        prisma.pedido.count({
          where: {
            status: {
              in: [
                StatusPedido.PENDENTE,
                StatusPedido.CONFIRMADO,
                StatusPedido.EM_PREPARACAO,
                StatusPedido.PRONTO,
                StatusPedido.SAIU_PARA_ENTREGA,
              ],
            },
          },
        }),
        prisma.usuario.count({ where: { ativo: true } }),
        prisma.pedido.aggregate({
          where: filtroVendasConcluidas,
          _sum: { total: true },
          _count: { _all: true },
        }),
        prisma.pedido.aggregate({
          where: { ...filtroVendasConcluidas, atualizadoEm: { gte: intervaloHoje.inicio, lt: intervaloHoje.fim } },
          _sum: { total: true },
          _count: { _all: true },
        }),
        prisma.pedido.aggregate({
          where: { ...filtroVendasConcluidas, atualizadoEm: { gte: intervaloMes.inicio, lt: intervaloMes.fim } },
          _sum: { total: true },
          _count: { _all: true },
        }),
      ]);
    return {
      produtosDisponiveis: produtos,
      pedidosEmAberto: pedidosPendentes,
      usuariosAtivos,
      vendasConcluidas: {
        quantidade: vendas._count._all,
        totalCentavos: vendas._sum.total ?? 0,
      },
      vendasHoje: {
        quantidade: vendasHoje._count._all,
        totalCentavos: vendasHoje._sum.total ?? 0,
      },
      vendasMes: {
        quantidade: vendasMes._count._all,
        totalCentavos: vendasMes._sum.total ?? 0,
      },
    };
  }

  async rodizio() {
    const configuracao = await prisma.rodizio.findFirst({
      where: { disponivel: true },
      orderBy: { id: "asc" },
    });
    if (!configuracao)
      throw new AppError(
        404,
        "RODIZIO_NOT_AVAILABLE",
        "As informações do rodízio não estão disponíveis.",
      );
    return configuracao;
  }
}
export default new AdminService();
