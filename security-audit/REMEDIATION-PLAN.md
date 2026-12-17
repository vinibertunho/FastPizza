# Plano de remediação — FastPizza

Plano proposto. Validar condições e decisões comerciais antes de implementar.

## P0 — Crítico e imediato

Nenhum achado crítico explorável foi confirmado nos registros disponíveis. Reavaliar após F1 e verificação operacional.

## P1 — Alta prioridade

1. Revogar sessões após troca de senha (AUTH-01). Depende de estratégia de versão de sessão. Verificar rejeição de token anterior.
2. Reforçar limites de login (AUTH-02). Depende da topologia de proxy e instâncias. Verificar contadores independentes por alvo e origem.
3. Restringir cadastro e consulta de CEP (API-01 e API-02). Definir limites e cache. Verificar respostas sob carga local controlada.
4. Evitar credenciais compartilhadas de seed (DATA-01). Depende do processo de provisionamento. Verificar contas individuais e rotação.

## P2 — Correções de gravidade moderada

5. Definir ajuste de caixa após cancelamento (BUS-01). Depende de regra aprovada pela pizzaria. Verificar reconciliação e histórico.
6. Implementar idempotência de pedidos (BUS-02). Depende de chave persistida e migração incremental. Verificar reenvio do mesmo pedido.
7. Atualizar Next.js para versão corrigida compatível (DEP-01). Confirmar advisories e compatibilidade. Revisar links e verificar build.
8. Redigir logs de erros e validar API-03. Verificar com dados sintéticos que senhas não aparecem nos logs.

## P3 — Melhorias e validação

9. Reduzir enumeração e dados pessoais em logs (API-04 e DATA-02). Verificar respostas e saídas com dados sintéticos.
10. Avaliar concorrência de catálogo (BUS-03) e controles de hospedagem. Depende da política de preço e disponibilidade. Verificar cenários concorrentes locais, privilégios, TLS e restauração de backup em ambiente autorizado.

Concluir A2 e F1, repetir consulta completa de advisories e verificar cobertura do inventário antes de fechar o plano. Registrar evidências de cada correção quando autorizada.

## Conferência de rastreabilidade

Os IDs AUTH-01, AUTH-02, API-01 a API-04, DATA-01, DATA-02, DEP-01 e BUS-01 a BUS-03 constam nas ações 1 a 10. API-03 e BUS-03 permanecem hipóteses. DEP-01 exige confirmação de alcançabilidade. A prioridade expressa a ordem proposta de trabalho e não equivale à severidade de cada achado.

## Verificações operacionais

Responsáveis pela hospedagem devem fornecer evidências autorizadas de privilégios e rede do banco, TLS, backups e restauração, acesso aos logs, gestão de segredos, flags de teste, CORS e permissões de deploy. Registrar somente resultados sanitizados.
