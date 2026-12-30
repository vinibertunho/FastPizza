import { FormaPagamento, StatusPedido, TipoEntrega } from "@prisma/client";
import prisma from "../database/prisma";
import AppError from "../errors/AppError";
import type { z } from "zod";
import { atualizarStatusSchema, pedidoSchema } from "../schemas/pedidoSchema";
import Endereco from "../models/Endereco";
import ItemPedido from "../models/ItemPedido";
import { permitidoNoCardapioOnline } from "../utils/cardapioOnline";
import { adicionaisDisponiveis } from "./adicionalSchemaService";
import { estimarEntrega } from "./previsaoEntregaService";
import { dataHojeEmSaoPaulo, intervaloDoDiaEmSaoPaulo } from "../utils/dataLocal";

type PedidoInput = z.infer<typeof pedidoSchema>;
type StatusInput = z.infer<typeof atualizarStatusSchema>["status"];
const includePedido = {
  itens: {
    include: {
      variante: { include: { produto: true } },
      borda: true,
      bordaSecundaria: true,
      sabores: { orderBy: { ordem: "asc" as const }, include: { variante: { include: { produto: true } } } },
    },
  },
} as const;
export async function incluirPedidoCompleto() {
  return { itens: { include: { ...includePedido.itens.include,
    ...((await adicionaisDisponiveis()) ? { adicionais: true as const } : {}),
  } } } as const;
}

function taxaEntrega(): number {
  const valor = process.env.DELIVERY_FEE_CENTS;
  if (valor === undefined || valor.trim() === "") throw new AppError(503, "DELIVERY_FEE_NOT_CONFIGURED", "O valor de entrega ainda não foi configurado pela pizzaria.");
  const taxa = Number(valor);
  if (!Number.isSafeInteger(taxa) || taxa < 0) throw new AppError(500, "INVALID_DELIVERY_CONFIGURATION", "A configuração de entrega está inválida.");
  return taxa;
}

class PedidoService {
  criar(usuarioId: number, dados: PedidoInput) {
    return this.processar(usuarioId, dados, false);
  }

  cotar(usuarioId: number, dados: PedidoInput) {
    return this.processar(usuarioId, dados, true);
  }

  private async processar(usuarioId: number, dados: PedidoInput, apenasCotacao: boolean) {
    const modoTeste = dados.modoTeste === true || dados.pagamento === FormaPagamento.TESTE_SEM_PAGAMENTO;
    if (
      !apenasCotacao && modoTeste &&
      process.env.ALLOW_UNPAID_TEST_ORDERS !== "true"
    ) {
      throw new AppError(403, "TEST_ORDERS_DISABLED", "Pedidos de teste sem pagamento estão desativados.");
    }
    const cliente = await prisma.cliente.findUnique({ where: { usuarioId } });
    if (!cliente) throw new AppError(409, "CUSTOMER_PROFILE_REQUIRED", "O cadastro precisa estar vinculado a um perfil de cliente para realizar pedidos.");
    const fee = dados.tipoEntrega === "DELIVERY" ? taxaEntrega() : 0;
    let previsao: Awaited<ReturnType<typeof estimarEntrega>> | null = null;
    if (!apenasCotacao && !modoTeste && dados.tipoEntrega === "DELIVERY") {
      const destino = dados.enderecoId === undefined ? {
        endereco: dados.endereco ?? null, numero: dados.numero ?? null, bairro: dados.bairro ?? null,
        cidade: dados.cidade ?? null, uf: dados.uf ?? null, cep: dados.cep ?? null,
      } : await prisma.endereco.findFirst({ where: { id: dados.enderecoId, clienteId: cliente.id } }).then(endereco =>
        endereco && ({ endereco: endereco.logradouro, numero: endereco.numero, bairro: endereco.bairro, cidade: endereco.cidade, uf: endereco.uf, cep: endereco.cep }));
      if (destino) previsao = await estimarEntrega(destino);
    }
    return prisma.$transaction(async (tx) => {
      const configuracao = apenasCotacao ? null : await tx.configuracaoPedidos.findUnique({ where: { id: 1 } });
      if (!apenasCotacao && configuracao?.lojaAberta === false) {
        throw new AppError(409, "STORE_CLOSED", "A pizzaria está fechada para novos pedidos no momento. Tente novamente mais tarde.");
      }
      const enderecoSalvo = dados.enderecoId === undefined
        ? null
        : await tx.endereco.findFirst({ where: { id: dados.enderecoId, clienteId: cliente.id } });
      if (dados.enderecoId !== undefined && !enderecoSalvo) {
        throw new AppError(404, "ADDRESS_NOT_FOUND", "O endereço solicitado não foi encontrado para este cliente.");
      }
      const enderecoSnapshot = enderecoSalvo
        ? Endereco.carregar(enderecoSalvo).paraSnapshotDePedido()
        : {
            enderecoId: null,
            cep: dados.cep?.replace(/\D/g, "") ?? null,
            endereco: dados.endereco ?? null,
            numero: dados.numero ?? null,
            complemento: dados.complemento ?? null,
            bairro: dados.bairro ?? null,
            cidade: dados.cidade ?? null,
            uf: dados.uf ?? null,
          };
      const variantIds = [...new Set(dados.itens.flatMap((item) => item.saboresVarianteIds ?? (item.varianteId === undefined ? [] : [item.varianteId])))];
      const variants = await tx.variante.findMany({
        where: { id: { in: variantIds }, produto: { disponivel: true } },
        include: { produto: { include: { categoria: true } } },
      });
      const variantById = new Map(variants.filter(v => permitidoNoCardapioOnline(v.produto)).map(v => [v.id, v]));
      const borderIds = [...new Set(dados.itens.flatMap((item) => [item.bordaId, item.bordaSecundariaId].filter((id): id is number => id !== undefined)))];
      const borders = await tx.borda.findMany({ where: { id: { in: borderIds }, disponivel: true } });
      const borderById = new Map(borders.map((border) => [border.id, border]));
      const additionalIds = [...new Set(dados.itens.flatMap(item => item.adicionais?.map(a => a.adicionalId) ?? []))];
      const adicionais = additionalIds.length ? await tx.adicional.findMany({
        where: { id: { in: additionalIds }, disponivel: true },
      }) : [];
      const additionalById = new Map(adicionais.map(a => [a.id, a]));

      let subtotal = 0;
      const itens = dados.itens.map((item) => {
        const variantesSelecionadas = item.saboresVarianteIds
          ? item.saboresVarianteIds.map((id) => variantById.get(id))
          : [item.varianteId === undefined ? undefined : variantById.get(item.varianteId)];
        if (variantesSelecionadas.some((variante) => !variante)) {
          throw new AppError(400, "INVALID_VARIANT", "Uma das opções de produto não existe ou está indisponível.");
        }
        const variantesValidas = variantesSelecionadas as NonNullable<(typeof variantesSelecionadas)[number]>[];
        const temMultiplosSabores = item.saboresVarianteIds !== undefined;
        if (temMultiplosSabores) ItemPedido.validarSabores(variantesValidas);
        const varianteBase = variantesValidas[0]!;
        const border = item.bordaId ? borderById.get(item.bordaId) : undefined;
        if (item.bordaId && !border) throw new AppError(400, "INVALID_BORDER", "Uma das bordas não existe ou está indisponível.");
        const borderSecondary = item.bordaSecundariaId ? borderById.get(item.bordaSecundariaId) : undefined;
        if (item.bordaSecundariaId && !borderSecondary) throw new AppError(400, "INVALID_BORDER", "Uma das bordas não existe ou está indisponível.");
        if (borderSecondary && !varianteBase.produto.categoria.nome.toLocaleUpperCase("pt-BR").startsWith("PIZZA")) {
          throw new AppError(400, "INVALID_BORDER", "Borda mista está disponível apenas para pizzas.");
        }
        if (item.adicionais?.length && !varianteBase.produto.categoria.nome.toLocaleUpperCase("pt-BR").startsWith("PIZZA")) {
          throw new AppError(400, "INVALID_ADDITION", "Adicionais estão disponíveis apenas para pizzas.");
        }
        const adicionaisLinha = (item.adicionais ?? []).map(selecao => {
          const adicional = additionalById.get(selecao.adicionalId);
          if (!adicional) throw new AppError(400, "INVALID_ADDITION", "Um adicional não existe ou está indisponível.");
          return { adicionalId: adicional.id, nome: adicional.nome, cobertura: selecao.cobertura,
            preco: selecao.cobertura === "MEIA" ? adicional.precoMeia : adicional.precoInteira };
        });
        const precoUnitario = temMultiplosSabores
          ? ItemPedido.calcularPrecoMedioSabores(variantesValidas.map((variante) => variante.preco))
          : varianteBase.preco;
        const precoBorda = border && borderSecondary ? Math.round((border.preco + borderSecondary.preco) / 2) : border?.preco ?? 0;
        const linhaComanda = new ItemPedido(item.quantidade, precoUnitario, precoBorda);
        const itemSubtotal = linhaComanda.subtotal + adicionaisLinha.reduce((total, a) => total + a.preco, 0) * item.quantidade;
        subtotal += itemSubtotal;
        return {
          varianteId: varianteBase.id,
          bordaId: border?.id ?? null,
          bordaSecundariaId: borderSecondary?.id ?? null,
          quantidade: item.quantidade,
          precoUnitario,
          precoBorda,
          subtotal: itemSubtotal,
          observacao: item.observacao ?? null,
          ...(adicionaisLinha.length ? { adicionais: { create: adicionaisLinha } } : {}),
          ...(temMultiplosSabores ? { sabores: { create: variantesValidas.map((variante, ordem) => ({ varianteId: variante.id, ordem: ordem + 1 })) } } : {}),
        };
      });
      if (!Number.isSafeInteger(subtotal + fee)) throw new AppError(400, "ORDER_TOTAL_INVALID", "O total do pedido excede o limite permitido.");
      if (dados.trocoPara !== undefined && dados.trocoPara < subtotal + fee) {
        throw new AppError(400, "INVALID_CHANGE_AMOUNT", "O valor em dinheiro deve ser igual ou maior que o total do pedido.");
      }
      if (apenasCotacao) return { subtotal, taxaEntrega: fee, total: subtotal + fee };

      const confirmarAutomaticamente = configuracao?.aceitarAutomatico === true;

      return tx.pedido.create({
        data: {
          clienteId: cliente.id,
          ...enderecoSnapshot,
          tipoEntrega: dados.tipoEntrega as TipoEntrega,
          pagamento: dados.pagamento as FormaPagamento,
          modoTeste,
          ...(previsao ? { previsaoEntregaEm: previsao.entregaEm, previsaoEntregaMinutos: previsao.minutos } : {}),
          ...(confirmarAutomaticamente ? {
            status: StatusPedido.CONFIRMADO,
            impressaoAutomatica: { create: {} },
          } : {}),
          trocoPara: dados.trocoPara ?? null,
          observacao: dados.observacao ?? null,
          subtotal,
          taxaEntrega: fee,
          total: subtotal + fee,
          itens: { create: itens },
        },
        include: additionalIds.length ? { itens: { include: { ...includePedido.itens.include, adicionais: true } } } : includePedido,
      });
    });
  }

  async listarDoCliente(usuarioId: number) {
    return prisma.pedido.findMany({ where: { cliente: { usuarioId } }, include: await incluirPedidoCompleto(), orderBy: { criadoEm: "desc" } });
  }

  async cancelarDoCliente(usuarioId: number, id: number, motivo: string) {
    const alterado = await prisma.pedido.updateMany({
      where: { id, cliente: { usuarioId }, status: StatusPedido.PENDENTE, fechamentoCaixaId: null },
      data: { status: StatusPedido.CANCELADO, motivoCancelamento: motivo },
    });
    if (!alterado.count) {
      const existe = await prisma.pedido.findFirst({ where: { id, cliente: { usuarioId } }, select: { id: true } });
      if (!existe) throw new AppError(404, "ORDER_NOT_FOUND", "Pedido não encontrado.");
      throw new AppError(409, "ORDER_CANNOT_CANCEL", "O pedido já foi confirmado ou não pode mais ser cancelado pelo site. Fale com a pizzaria.");
    }
    return { id, status: StatusPedido.CANCELADO, motivoCancelamento: motivo };
  }

  async listarTodos(dia = dataHojeEmSaoPaulo()) {
    const periodo = intervaloDoDiaEmSaoPaulo(dia);
    return prisma.pedido.findMany({
      where: { criadoEm: { gte: periodo.inicio, lt: periodo.fim } },
      include: { ...await incluirPedidoCompleto(), cliente: { select: { id: true, nome: true, telefone: true } } },
      orderBy: { criadoEm: "desc" },
    });
  }

  async atualizarStatus(id: number, status: StatusInput, perfil: string) {
    const pedido = await prisma.pedido.findUnique({ where: { id } });
    if (!pedido) throw new AppError(404, "ORDER_NOT_FOUND", "O pedido solicitado não foi encontrado.");
    const fluxo: Record<StatusPedido, StatusPedido[]> = {
      PENDENTE: [StatusPedido.CONFIRMADO, StatusPedido.CANCELADO],
      CONFIRMADO: [StatusPedido.EM_PREPARACAO, StatusPedido.CANCELADO],
      EM_PREPARACAO: [StatusPedido.PRONTO],
      PRONTO: pedido.tipoEntrega === "DELIVERY" ? [StatusPedido.SAIU_PARA_ENTREGA] : [StatusPedido.ENTREGUE],
      SAIU_PARA_ENTREGA: [StatusPedido.ENTREGUE],
      ENTREGUE: [],
      CANCELADO: [],
    };
    const autorizados: Record<StatusInput, string[]> = {
      CONFIRMADO: ["SUPER_ADMIN", "GERENTE", "ATENDENTE"],
      CANCELADO: ["SUPER_ADMIN", "GERENTE", "ATENDENTE"],
      EM_PREPARACAO: ["SUPER_ADMIN", "GERENTE", "COZINHA"],
      PRONTO: ["SUPER_ADMIN", "GERENTE", "COZINHA"],
      SAIU_PARA_ENTREGA: ["SUPER_ADMIN", "GERENTE", "ATENDENTE"],
      ENTREGUE: ["SUPER_ADMIN", "GERENTE", "ATENDENTE"],
    };
    if (!autorizados[status].includes(perfil)) throw new AppError(403, "FORBIDDEN", "Seu perfil não pode realizar essa atualização.");
    if (status === "CANCELADO" && pedido.fechamentoCaixaId !== null)
      throw new AppError(409, "CASH_ALREADY_CLOSED", "Este pedido já consta em um fechamento de caixa.");
    if (!fluxo[pedido.status].includes(status as StatusPedido)) throw new AppError(409, "INVALID_ORDER_TRANSITION", "Essa mudança de status não é permitida para o pedido.");
    const atualizado = await prisma.pedido.updateMany({
      where: { id, status: pedido.status, ...(status === "CANCELADO" ? { fechamentoCaixaId: null } : {}) },
      data: { status: status as StatusPedido },
    });
    if (atualizado.count === 0) {
      throw new AppError(409, "INVALID_ORDER_TRANSITION", "O pedido mudou de status; atualize os dados e tente novamente.");
    }
    return prisma.pedido.findUniqueOrThrow({ where: { id }, include: await incluirPedidoCompleto() });
  }
}
export default new PedidoService();
