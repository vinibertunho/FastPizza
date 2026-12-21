CREATE TABLE "ConfiguracaoPedidos" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "aceitarAutomatico" BOOLEAN NOT NULL DEFAULT false,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ConfiguracaoPedidos_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ImpressaoPedido" (
    "pedidoId" INTEGER NOT NULL,
    "reservaToken" TEXT,
    "reservaAte" TIMESTAMP(3),
    "concluidaEm" TIMESTAMP(3),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ImpressaoPedido_pkey" PRIMARY KEY ("pedidoId")
);

CREATE INDEX "ImpressaoPedido_concluidaEm_reservaAte_idx" ON "ImpressaoPedido"("concluidaEm", "reservaAte");
ALTER TABLE "ImpressaoPedido" ADD CONSTRAINT "ImpressaoPedido_pedidoId_fkey" FOREIGN KEY ("pedidoId") REFERENCES "Pedido"("id") ON DELETE CASCADE ON UPDATE CASCADE;
