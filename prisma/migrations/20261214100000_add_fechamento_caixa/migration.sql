CREATE TABLE "FechamentoCaixa" (
    "id" SERIAL NOT NULL,
    "fechadoPorId" INTEGER,
    "quantidadePedidos" INTEGER NOT NULL,
    "totalCentavos" INTEGER NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FechamentoCaixa_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "Pedido"
    ADD COLUMN "fechamentoCaixaId" INTEGER,
    ADD COLUMN "statusNoFechamento" "StatusPedido";

CREATE INDEX "Pedido_fechamentoCaixaId_idx" ON "Pedido"("fechamentoCaixaId");
CREATE INDEX "FechamentoCaixa_criadoEm_idx" ON "FechamentoCaixa"("criadoEm");

ALTER TABLE "FechamentoCaixa"
    ADD CONSTRAINT "FechamentoCaixa_fechadoPorId_fkey"
    FOREIGN KEY ("fechadoPorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Pedido"
    ADD CONSTRAINT "Pedido_fechamentoCaixaId_fkey"
    FOREIGN KEY ("fechamentoCaixaId") REFERENCES "FechamentoCaixa"("id") ON DELETE SET NULL ON UPDATE CASCADE;
