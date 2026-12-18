// A API verifica a estrutura sem executar DDL ou acessar o histórico do Prisma.
require('dotenv').config({ quiet: true });
const { PrismaClient } = require('@prisma/client');

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('Banco não configurado.');
  const url = new URL(process.env.DATABASE_URL);
  if (!/\.neon\.tech$/i.test(url.hostname)) {
    throw new Error('A verificação requer um banco Neon.');
  }
  const prisma = new PrismaClient();
  try {
    const [result] = await prisma.$queryRaw`
      SELECT current_database()::text AS banco,
        EXISTS (
          SELECT 1 FROM pg_constraint c
          JOIN pg_attribute a ON a.attrelid = c.conrelid
            AND a.attname = 'bordaSecundariaId' AND NOT a.attisdropped
            AND a.atttypid = 'integer'::regtype AND NOT a.attnotnull
          JOIN pg_attribute b ON b.attrelid = c.confrelid
            AND b.attname = 'id' AND NOT b.attisdropped
          WHERE c.conrelid = '"ItemPedido"'::regclass
            AND c.confrelid = '"Borda"'::regclass
            AND c.conname = 'ItemPedido_bordaSecundariaId_fkey'
            AND c.contype = 'f' AND c.conkey = ARRAY[a.attnum]
            AND c.confkey = ARRAY[b.attnum] AND c.confdeltype = 'r'
            AND c.confupdtype = 'c' AND c.convalidated
        ) AS pronta
    `;
    if (result.banco !== decodeURIComponent(url.pathname.slice(1)) || !result.pronta) {
      throw new Error('Estrutura da borda mista pendente.');
    }
    console.log('Neon: estrutura da borda mista verificada.');
  } finally {
    await prisma.$disconnect();
  }
}
main().catch(() => {
  console.error('Não foi possível verificar a estrutura da borda mista.');
  process.exitCode = 1;
});
