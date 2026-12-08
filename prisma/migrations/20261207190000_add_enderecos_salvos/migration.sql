CREATE TABLE "Endereco" (
    "id" SERIAL NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "apelido" TEXT,
    "cep" TEXT NOT NULL,
    "logradouro" TEXT NOT NULL,
    "numero" TEXT NOT NULL,
    "complemento" TEXT,
    "bairro" TEXT NOT NULL,
    "cidade" TEXT NOT NULL,
    "uf" TEXT NOT NULL,
    "principal" BOOLEAN NOT NULL DEFAULT false,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Endereco_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Endereco_clienteId_idx" ON "Endereco"("clienteId");

ALTER TABLE "Endereco"
    ADD CONSTRAINT "Endereco_clienteId_fkey"
    FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Pedido"
    ADD COLUMN "enderecoId" INTEGER,
    ADD COLUMN "cep" TEXT,
    ADD COLUMN "cidade" TEXT,
    ADD COLUMN "uf" TEXT;

CREATE INDEX "Pedido_enderecoId_idx" ON "Pedido"("enderecoId");

ALTER TABLE "Pedido"
    ADD CONSTRAINT "Pedido_enderecoId_fkey"
    FOREIGN KEY ("enderecoId") REFERENCES "Endereco"("id") ON DELETE SET NULL ON UPDATE CASCADE;
