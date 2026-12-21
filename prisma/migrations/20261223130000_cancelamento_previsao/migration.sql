ALTER TABLE "Pedido"
  ADD COLUMN "motivoCancelamento" TEXT,
  ADD COLUMN "previsaoEntregaEm" TIMESTAMP(3),
  ADD COLUMN "previsaoEntregaMinutos" INTEGER;
