# Matriz de cobertura

Todos os lotes estão planejados. Reconhecimento não equivale a verificação de segurança.

| Lote | Arquivos principais | Verificações previstas | Estado |
| --- | --- | --- | --- |
| A1 | Rotas e serviço de usuários, middleware, JWT, rate limit, schema, modelo e sessões frontend | Login, sessão, perfis, cadastro e gestão | Revisão estática concluída, ver 01-auth.md |
| A2 | Rotas, serviços e modelos de endereços e pedidos | Isolamento por cliente, acesso por ID, autorização | Pendente |
| B1 | src/app.ts, rotas, middlewares, schemas, controllers e serviços | Entradas, CORS, limites, erros e exposição | Revisão estática concluída, ver 02-api.md |
| B2 | frontend/src, frontend/app, docs/swagger | Sessões, renderização, entradas e dados públicos | Revisão estática de superfície concluída, ver 02-api.md |
| C1 | prisma/, src/database, serviços e modelos | Dados pessoais, consultas, hashes e segredos | Revisão estática concluída, ver 03-data.md. Operação pendente |
| D1 | Manifestos, lockfiles, configs, Git e implantação disponível | Dependências, ambiente e infraestrutura | Revisão local concluída, advisories parciais e operação pendente, ver 04-infra.md |
| E1 | pedidoService, ItemPedido, catálogo e checkout | Preços, troco, estados e disponibilidade | Revisão estática concluída, ver 05-business.md |
| E2 | caixaService, adminService e ViaCEP | Concorrência, fechamento, integração e limites | Revisão estática concluída, ver 05-business.md |
| F1 | Todos os achados | Validação, impacto e falsos positivos | Pendente |
| R1 | Todos os relatórios | Consolidação e cobertura | Consolidado parcialmente em FINAL-REPORT.md |

Cada lote deve registrar os arquivos efetivamente revisados e subdivisões em progress.md. Use inventory.md para conferir a cobertura de arquivos.

R1 foi reavaliado documentalmente. A2 e F1 continuam pendentes. D1 mantém consulta de advisories parcial e verificação operacional pendente. A matriz representa cobertura temática e não atesta revisão individual de todo o inventário.
