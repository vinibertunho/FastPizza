import prisma from "../database/prisma";

// A publicação da aplicação pode preceder a migração do banco.
// A consulta permite manter os pedidos existentes disponíveis nesse intervalo.
let verificadoEm = 0;
let disponivel = false;
export async function adicionaisDisponiveis(): Promise<boolean> {
  if (disponivel) return true;
  if (Date.now() - verificadoEm < 15000) return false;
  const [resultado] = await prisma.$queryRaw<{ pronto: boolean }[]>`
    SELECT to_regclass('"Adicional"') IS NOT NULL
      AND to_regclass('"ItemPedidoAdicional"') IS NOT NULL AS pronto
  `;
  disponivel = resultado?.pronto === true;
  verificadoEm = Date.now();
  return disponivel;
}
