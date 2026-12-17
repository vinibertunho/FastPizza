# E1 e E2 — Regras de negócio

Revisão estática local em 16/12/2026. Nenhum pedido, fechamento ou teste destrutivo executado.

## Regras observadas

- src/schemas/pedidoSchema.ts:3-19,25-46 limita itens, quantidades, combinações e campos. O cliente não fornece o total.
- src/services/pedidoService.ts:21-26 lê a entrega em centavos da configuração. Linhas 69-108 consultam variantes e bordas disponíveis no banco, calculam preços e guardam os valores do item. src/models/ItemPedido.ts:17-37,46 exige tamanhos iguais, limita broto a dois sabores e usa a média arredondada mais a borda por unidade.
- src/services/pedidoService.ts:110-128 recalcula total no servidor e valida troco. A cotação usa o mesmo cálculo sem gravar pedido. O valor enviado para troco precisa cobrir o total.
- Linhas 39-45 condicionam pedidos de teste à configuração. src/services/caixaService.ts:20,61 exclui modo de teste e pagamento legado de teste. src/services/adminService.ts:25 também exclui esses pedidos das vendas concluídas.
- src/services/pedidoService.ts:146-167 define transições, perfis e atualização condicionada ao status anterior. As rotas restringem gestão de catálogo a SUPER_ADMIN e GERENTE, painel aos mesmos perfis e caixa também a ATENDENTE.
- src/services/caixaService.ts:59-89 seleciona pedidos CONFIRMADO e ENTREGUE ainda sem fechamento, cria registro e vincula pedidos em transação serializável. Confere quantidade atualizada e trata conflito P2034.
- Pagamento registra a forma escolhida. Nenhuma integração de cobrança Pix ou conciliação foi identificada no serviço de pedidos. ViaCEP é uma consulta de endereço, com destino fixo e timeout.

## Achados

### BUS-01 — Cancelamento após fechamento pode divergir do relatório

Severidade média, evidência estática. O caixa inclui CONFIRMADO (src/services/caixaService.ts:5,61) e vincula o pedido ao fechamento (80-82). O serviço permite CONFIRMADO para CANCELADO (src/services/pedidoService.ts:147-148,156-164) sem consultar fechamentoCaixaId. Um operador autorizado pode cancelar um pedido já incluído. O fechamento mantém o total e o status registrado anteriormente. Definir com a pizzaria o procedimento de estorno ou ajuste e registrar a alteração de forma auditável.

### BUS-02 — Criação de pedido sem idempotência

Severidade média, evidência estática. POST /pedidos chama criação direta (src/routes/pedidoRoutes.ts:6 e src/services/pedidoService.ts:116-131). Cada solicitação válida pode criar um pedido independente. Reenvios após falha de rede podem duplicar comandas. Recomenda-se uma chave de idempotência vinculada ao cliente e ao conteúdo da solicitação.

### BUS-03 — Disponibilidade e preço podem mudar durante criação

Severidade baixa, hipótese condicionada à concorrência. A transação lê disponibilidade e preços (src/services/pedidoService.ts:49,69-75) e cria o pedido depois (116). Não há isolamento serializável ou bloqueio explícito nesse fluxo. Uma alteração administrativa simultânea pode tornar a leitura anterior ao estado no momento da gravação. Definir a política comercial para mudanças simultâneas e avaliar controle de versão ou isolamento adequado.

## Limites

Não houve reprodução dinâmica. A validade comercial do fechamento de confirmados, ajustes posteriores, cobrança e política de preços durante alterações exige decisão da pizzaria. O cálculo verifica inteiros seguros em JavaScript, enquanto colunas Int do PostgreSQL têm limite menor. Recomenda-se validar os limites de armazenamento antes de gravar.
