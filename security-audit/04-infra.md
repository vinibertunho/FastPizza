# D1 — Dependências e infraestrutura

Revisão em 16/12/2026. Análise local de manifestos, lockfiles, configurações e histórico disponível. Consulta pública de advisories por nome e versão. Nenhum scanner de aplicação, instalação ou alteração de dependências.

## Evidências

- package.json e package-lock.json fixam a árvore do backend. frontend/package.json e frontend/package-lock.json definem a árvore Next.js. Versões resolvidas relevantes incluem Express 5.3.0, Prisma 6.19.3, jsonwebtoken 9.0.3, Next.js 16.5.1 e React 19.3.1.
- src/server.ts:3-5 usa PORT e escuta sem endereço de interface explícito. A exposição efetiva depende da rede e do proxy.
- src/app.ts:13-35 usa CORS_ORIGIN e permite origens locais adicionais fora de production. Configure NODE_ENV=production e origens HTTPS explícitas na hospedagem.
- frontend/next.config.ts habilita modo estrito e define raiz do Turbopack. Os scripts de desenvolvimento e produção estão nos dois manifestos. Scripts do frontend de desenvolvimento escutam em 0.0.0.0.
- frontend/src/services/api.ts:1 usa localhost como fallback. Configure NEXT_PUBLIC_API_URL na compilação publicada. README.md:31 documenta as flags de pedidos de teste. Mantenha ALLOW_UNPAID_TEST_ORDERS e NEXT_PUBLIC_ALLOW_UNPAID_TEST_ORDERS desativadas em produção.
- .gitignore exclui .env, frontend/.env.local, dist e .next. A busca por nomes de arquivos de ambiente e chaves no histórico Git disponível não retornou entradas. Isso não cobre segredos inseridos em arquivos com outros nomes.
- Não foram encontrados arquivos versionados de Docker, workflows ou configuração específica de Vercel, proxy ou infraestrutura como código na busca local. Permissões reais de deploy, firewall, TLS e identidade do serviço dependem da hospedagem.

## Advisory Next.js

DEP-01, severidade moderada no pacote, alcançabilidade não demonstrada no aplicativo. O lockfile do frontend resolve next 16.5.1. O advisory oficial GHSA-v7pf-f7p7-pj9g afeta essa versão e informa correção em 16.5.2. Exige href de Link influenciado por entrada do atacante. Os destinos revisados em frontend/src/lib/navigation.tsx e seus usos atuais são constantes ou derivados de IDs numéricos. Não foi identificado caminho direto de entrada livre até href. Atualizar para versão corrigida compatível e revisar novos links dinâmicos.

Fonte [advisory oficial do Next.js](https://github.com/vercel/next.js/security/advisories/GHSA-v7pf-f7p7-pj9g).

## Outras consultas

- O [histórico oficial do Express](https://github.com/expressjs/express/blob/master/History.md) informa correções em 5.3.0 para qs, proxy-addr e body-parser. O lockfile resolve qs 6.17.1, proxy-addr 2.0.8 e body-parser 2.4.0. Verificar dependências efetivamente empacotadas antes de fechar advisories transitivos.
- O [advisory React](https://github.com/react/react/security/advisories/GHSA-xqc2-xf4c-x3h3) lista versões afetadas de pacotes react-server-dom até 19.3.0 e correção em 19.3.1. React e React DOM resolvem 19.3.1. O runtime RSC também pode vir empacotado no Next, portanto a versão de React isolada não comprova a versão interna.
- A consulta em lote ao OSV falhou por erro de rede. A pesquisa pública foi parcial e não estabelece ausência de vulnerabilidades na árvore completa. Repetir consulta por versões exatas quando a conexão estiver disponível.

## Pendências operacionais

Confirmar versões e suporte do Node e PostgreSQL implantados, acesso de rede ao banco, privilégios mínimos, HTTPS e cabeçalhos no proxy, limites de requisições, gestão de segredos e permissões de CI. Conferir que o frontend publicado não aponta para localhost. Confirmar backups e recuperação com a equipe de hospedagem. Nenhuma infraestrutura externa foi acessada.
