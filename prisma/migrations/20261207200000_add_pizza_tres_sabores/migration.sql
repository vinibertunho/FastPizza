CREATE TABLE "ItemPedidoSabor" (
    "id" SERIAL NOT NULL,
    "itemPedidoId" INTEGER NOT NULL,
    "varianteId" INTEGER NOT NULL,
    "ordem" INTEGER NOT NULL,
    CONSTRAINT "ItemPedidoSabor_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ItemPedidoSabor_itemPedidoId_ordem_key"
    ON "ItemPedidoSabor"("itemPedidoId", "ordem");

CREATE INDEX "ItemPedidoSabor_varianteId_idx"
    ON "ItemPedidoSabor"("varianteId");

ALTER TABLE "ItemPedidoSabor"
    ADD CONSTRAINT "ItemPedidoSabor_itemPedidoId_fkey"
    FOREIGN KEY ("itemPedidoId") REFERENCES "ItemPedido"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ItemPedidoSabor"
    ADD CONSTRAINT "ItemPedidoSabor_varianteId_fkey"
    FOREIGN KEY ("varianteId") REFERENCES "Variante"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
