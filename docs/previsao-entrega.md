# Cancelamento e previsão de entrega

O cliente pode cancelar pedidos próprios enquanto estiverem pendentes e informar o motivo. Após a confirmação, deve falar com a pizzaria.

A previsão é aproximada e fica registrada na criação do pedido. Os valores iniciais são demonstrativos e precisam ser confirmados pela pizzaria.

| Variável de ambiente | Padrão |
| --- | --- |
| DELIVERY_ESTIMATE_PREP_MINUTES | 25 |
| DELIVERY_ESTIMATE_TRAVEL_MINUTES | 15 |
| DELIVERY_ESTIMATE_QUEUE_MINUTES | 5 por pedido em preparo ou aguardando |
| DELIVERY_ESTIMATE_COURIERS | 1 |

O cálculo soma preparo, ida, espera da fila e ciclos estimados de ida e volta para entregadores ocupados. A quantidade de pedidos prontos ou em entrega aproxima a ocupação dos entregadores. Não há rastreamento GPS ou escala real de entregadores.

Opcionalmente, configure GOOGLE_ROUTES_API_KEY no servidor para consultar a duração de trajeto na Google Routes API. A chave exige configuração no Google Cloud e pode gerar custos. A consulta envia o endereço de entrega ao Google. Sem chave ou em caso de falha, usa-se o tempo de viagem configurado. PIZZERIA_ENDERECO permite alterar a origem, cujo padrão é Av. Tiradentes, 36, Vila Angeli, Valinhos, SP.

Antes de publicar, aplique a migração incremental 20261223130000_cancelamento_previsao no banco correto.
