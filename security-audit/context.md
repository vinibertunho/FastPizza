# Contexto do FastPizza

Reconhecimento estático em 16/12/2026. Nenhum teste ou scanner executado.

## Arquitetura

- Backend Node.js, TypeScript e Express 5 em src/. Rotas encaminham a controllers, serviços e Prisma Client para PostgreSQL. Zod valida entradas e middleware trata erros.
- Frontend Next.js, React e TypeScript em frontend/app e frontend/src. CSS, Tailwind, GSAP e Lenis. O navegador chama a API por NEXT_PUBLIC_API_URL.
- Prisma mantém schema, migrações e seeds em prisma/. Scripts npm separados para backend e frontend. Swagger em docs/swagger e coleções Postman em postman/.
- JWT Bearer emitido no login, validado no middleware. O middleware consulta o usuário ativo e seu perfil no banco. Sessões de cliente e administração usam localStorage no navegador.
- ViaCEP recebe consultas de CEP pelo backend. Pagamentos registram a forma escolhida e modo de teste; não foi identificada integração de cobrança Pix nesta estrutura.
- Configuração por ambiente inclui conexão PostgreSQL, JWT, CORS, porta e taxa de entrega. Valores de segredos não foram registrados. Implantação, TLS, backups e permissões reais da hospedagem exigem evidências operacionais.

## Fronteiras de confiança

1. Navegador para API via HTTP ou HTTPS, com entradas e token fornecidos pelo cliente.
2. API para PostgreSQL via Prisma, com dados pessoais, pedidos e credenciais com hash.
3. API para ViaCEP via HTTPS, enviando CEP.
4. Administradores e atendentes acessam operações privilegiadas sujeitas a perfil e regras de estado.
5. Arquivos e variáveis de implantação são administrados fora do navegador.

## Perfis e operações

CLIENTE cadastra conta, gerencia endereços, consulta e cria pedidos. SUPER_ADMIN e GERENTE acessam gestão de catálogo e dashboard. SUPER_ADMIN gerencia usuários administrativos. ATENDENTE atua em pedidos e caixa. COZINHA participa do fluxo de status conforme serviço.

Operações críticas incluem autenticação, alteração de perfis, preços em centavos, bordas e sabores, cálculo de entrega e troco, disponibilidade, transições de pedidos e fechamento de caixa.

## Superfície HTTP

Prefixo /api salvo indicação. A autorização efetiva por operação consta nos arquivos de rotas e serviços.

| Grupo | Operações |
| --- | --- |
| /usuarios | POST cadastro e login, GET me, GET lista e :id, POST administradores, PATCH e DELETE :id |
| /produtos | GET lista, categoria/:categoriaId, :id e gerenciamento; POST, PUT e DELETE; PATCH :id/disponibilidade |
| /categorias e /bordas | GET, POST, PUT e DELETE |
| /enderecos | GET cep/:cep, lista e :id, POST, PATCH e DELETE |
| /pedidos | POST criação e cotacao, GET meus e lista administrativa, PATCH :id/status |
| /caixa | GET pendentes e fechamentos, POST fechamentos, GET fechamentos/:id |
| /admin e /rodizio | GET dashboard e GET rodizio respectivamente |
| / e /api/docs | Saúde e documentação estática |

Consulte src/routes para métodos e permissões exatos e src/services para regras adicionais.
