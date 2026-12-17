ALTER TABLE "ItemPedido" ADD COLUMN "bordaSecundariaId" INTEGER;
ALTER TABLE "ItemPedido" ADD CONSTRAINT "ItemPedido_bordaSecundariaId_fkey" FOREIGN KEY ("bordaSecundariaId") REFERENCES "Borda"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
