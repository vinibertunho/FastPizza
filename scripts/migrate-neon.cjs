// Confere o destino e executa somente a migração aprovada da borda mista.
require('dotenv').config({ quiet: true });
const { PrismaClient } = require('@prisma/client');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const targetMigration = '20261217120000_add_borda_mista';

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL não configurada.');
  const url = new URL(process.env.DATABASE_URL);
  if (!/\.neon\.tech$/i.test(url.hostname)) {
    if (process.env.NODE_ENV === 'production') throw new Error('O banco de produção precisa estar no Neon.');
    console.log('Banco local: migração automática ignorada.');
    return;
  }
  const prisma = new PrismaClient();
  try {
    const [identity] = await prisma.$queryRaw`SELECT current_database() AS name`;
    if (identity.name !== decodeURIComponent(url.pathname.slice(1))) throw new Error('Banco conectado diferente do configurado.');
    const rows = await prisma.$queryRaw`SELECT migration_name, finished_at, rolled_back_at FROM "_prisma_migrations"`;
    if (rows.some(row => !row.finished_at && !row.rolled_back_at)) throw new Error('Há migração incompleta; revisão necessária.');
    const applied = new Set(rows.filter(row => row.finished_at && !row.rolled_back_at).map(row => row.migration_name));
    const migrations = fs.readdirSync(path.join(__dirname, '../prisma/migrations'), { withFileTypes: true })
      .filter(entry => entry.isDirectory()).map(entry => entry.name);
    const pending = migrations.filter(name => !applied.has(name));
    if (pending.some(name => name !== targetMigration)) throw new Error('Há outras migrações pendentes; revisão necessária.');
    if (pending.length > 0) {
      console.log('Neon: banco e histórico conferidos; aplicando borda mista.');
      // O Prisma Migrate precisa da conexão direta do mesmo endpoint Neon.
      const directUrl = new URL(url);
      directUrl.hostname = directUrl.hostname.replace(/-pooler(?=\.)/i, '');
      directUrl.searchParams.delete('pgbouncer');
      execFileSync(process.execPath, [require.resolve('prisma/build/index.js'), 'migrate', 'deploy'], {
        stdio: 'inherit', env: { ...process.env, DATABASE_URL: directUrl.toString() },
      });
    }
    await prisma.$queryRaw`SELECT "bordaSecundariaId" FROM "ItemPedido" LIMIT 0`;
    console.log('Neon: coluna da borda mista verificada.');
  } finally { await prisma.$disconnect(); }
}
main().catch(error => { console.error('Falha na migração:', error.message); process.exitCode = 1; });
