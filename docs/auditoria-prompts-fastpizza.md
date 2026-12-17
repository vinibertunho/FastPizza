# Prompts de auditoria de segurança do FastPizza

Execute um prompt por vez no workspace FastPizza. Cada etapa usa os registros em `security-audit/`. Continue os lotes pendentes antes de avançar. Leia AGENTS.md e as instruções locais aplicáveis em cada execução. Nunca exponha segredos ou dados reais de clientes.

## 0 — Reconhecimento e planejamento

Atue como auditor de segurança do FastPizza. Nesta execução faça apenas o reconhecimento. Mapeie o backend Node.js, Express, TypeScript, Prisma e PostgreSQL, o frontend Next.js, autenticação JWT, integrações e infraestrutura existentes. Identifique rotas, perfis, operações críticas e fronteiras de confiança.

Inventarie todos os arquivos relevantes, incluindo manifestos e lockfiles. Ignore dependências instaladas e arquivos gerados. Crie `security-audit/context.md`, `inventory.md`, `coverage.md`, `progress.md` e `findings.md`. Divida a cobertura em lotes rastreáveis.

Não procure vulnerabilidades, execute testes ou instale ferramentas nesta etapa. Não altere a aplicação. Apresente o plano em português e pare.

## 1 — Autenticação e autorização

Leia os registros de security-audit. Analise login, cadastro, JWT, armazenamento de sessão no navegador, middleware, perfis CLIENTE, ATENDENTE, GERENTE, COZINHA e SUPER_ADMIN conforme existirem. Verifique acesso a usuários, endereços, pedidos, painel e caixa, incluindo isolamento entre clientes e escalada de privilégios.

Rastreie cada entrada até a operação protegida. Verifique os controles antes de classificar achados. Registre evidências, arquivos, linhas, impacto e correção em `01-auth.md`. Atualize cobertura, progresso e achados. Execute apenas o próximo lote pendente, sem alterar código ou acessar produção.

## 2 — APIs e frontend

Leia os registros de controle. Examine todas as rotas, schemas Zod, controllers, serviços e componentes que processam entradas externas. Verifique injeções, XSS, exposição de dados, mass assignment, CORS, CSRF quando aplicável, limites de requisições, erros, redirecionamentos e chamadas externas como ViaCEP.

Para cada achado, registre entrada, fluxo, controles, pré-condições e impacto. Separe suspeitas de falhas confirmadas. Registre em `02-api.md` e atualize os controles. Divida em lotes sem omitir arquivos. Não altere a aplicação nem teste produção.

## 3 — Dados e segredos

Revise schema Prisma, migrações, modelos, seed, consultas, respostas públicas e logs. Verifique proteção de senhas, JWT, dados de clientes, endereços, credenciais e acesso ao PostgreSQL. Avalie permissões, TLS e backups apenas com evidências disponíveis. Não exponha valores de segredos.

Registre evidências e limitações em `03-data.md`. Atualize os controles. Não altere dados, configurações ou código.

## 4 — Dependências e implantação

Examine manifestos, lockfiles, configurações Next.js e Express, variáveis de ambiente, arquivos de deploy, workflows e histórico Git disponível. Verifique advisories em fontes confiáveis e considere a alcançabilidade. Avalie configuração de produção, permissões e exposição de serviços.

Não envie código ou credenciais a serviços externos. Avalie o impacto antes de usar scanners. Não instale ferramentas nem altere dependências. Registre em `04-infra.md` e atualize os controles.

## 5 — Regras de negócio

Rastreie preços em centavos, bordas, pizzas de dois ou três sabores, limite da broto, taxa de entrega, troco, pedidos de teste, pagamentos e fechamento de caixa. Verifique cálculo no servidor, disponibilidade de sabores, transições de status, duplicidade e concorrência. Examine permissões administrativas e integrações realmente existentes.

Não invente regras comerciais. Registre pré-condições, impacto e evidências em `05-business.md`. Atualize os controles. Não altere código nem execute testes destrutivos.

## 6 — Validação dos achados

Leia todos os achados. Revise controles e alcançabilidade de cada hipótese. Quando viável, reproduza de forma mínima em ambiente local isolado com dados sintéticos, sem produção ou serviços de terceiros. Diferencie análise estática de confirmação em execução.

Classifique severidade e confiança, elimine duplicatas com justificativa e proponha teste de correção. Registre em `06-validation.md` e atualize os controles. Não modifique a aplicação.

## Final — Relatório

Leia todos os documentos de security-audit. Confira a cobertura e registre pendências antes de concluir. Gere `FINAL-REPORT.md` com resumo executivo, escopo, evidências, limitações, severidade, CWE e OWASP quando aplicáveis. Gere `REMEDIATION-PLAN.md` com prioridades P0 a P3, ações, dependências e verificação.

Atualize progress.md. Apresente as dez ações mais importantes disponíveis. Não declare segurança completa nem inicie correções.

## Reavaliação

Confira inventário, cobertura e evidências de todos os lotes. Resolva inconsistências nos relatórios, confirme que cada achado validado consta no plano e identifique verificações operacionais que exigem acesso autorizado. Atualize os relatórios e o progresso sem alterar a aplicação.
