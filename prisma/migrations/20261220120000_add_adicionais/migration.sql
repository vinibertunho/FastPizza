-- CreateEnum
CREATE TYPE "CoberturaAdicional" AS ENUM ('MEIA', 'INTEIRA');

-- CreateTable
CREATE TABLE "Adicional" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "precoMeia" INTEGER NOT NULL CHECK ("precoMeia" >= 0),
    "precoInteira" INTEGER NOT NULL CHECK ("precoInteira" >= 0),
    "disponivel" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "Adicional_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ItemPedidoAdicional" (
    "id" SERIAL NOT NULL,
    "itemPedidoId" INTEGER NOT NULL,
    "adicionalId" INTEGER NOT NULL,
    "nome" TEXT NOT NULL,
    "cobertura" "CoberturaAdicional" NOT NULL,
    "preco" INTEGER NOT NULL CHECK ("preco" >= 0),
    CONSTRAINT "ItemPedidoAdicional_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Adicional_nome_key" ON "Adicional"("nome");
CREATE UNIQUE INDEX "ItemPedidoAdicional_itemPedidoId_adicionalId_key" ON "ItemPedidoAdicional"("itemPedidoId", "adicionalId");
CREATE INDEX "ItemPedidoAdicional_adicionalId_idx" ON "ItemPedidoAdicional"("adicionalId");
ALTER TABLE "ItemPedidoAdicional" ADD CONSTRAINT "ItemPedidoAdicional_itemPedidoId_fkey"
  FOREIGN KEY ("itemPedidoId") REFERENCES "ItemPedido"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ItemPedidoAdicional" ADD CONSTRAINT "ItemPedidoAdicional_adicionalId_fkey"
  FOREIGN KEY ("adicionalId") REFERENCES "Adicional"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Valores em centavos conforme a tabela fornecida pela pizzaria.
INSERT INTO "Adicional" ("nome", "precoMeia", "precoInteira") VALUES
  ('Alho frito', 400, 600),
  ('Atum', 1200, 2400),
  ('Bacon', 600, 1200),
  ('Calabresa', 600, 1200),
  ('Catupiry', 1000, 2000),
  ('Cebola', 400, 800),
  ('Champignon', 1000, 2000),
  ('Cheddar', 1000, 2000),
  ('Cream cheese', 1000, 2000),
  ('Ervilha/Milho', 600, 1200),
  ('Gorgonzola', 800, 1500),
  ('Mussarela de búfala', 1400, 2200),
  ('Ovo', 400, 800),
  ('Parmesão', 800, 1500),
  ('Peperoni', 1000, 2000),
  ('Rúcula', 700, 1400),
  ('Shimeji', 1200, 2400),
  ('Tomate', 600, 1000);
