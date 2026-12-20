# FastPizza

Backend de gestão e delivery da pizzaria FastPizza, em Node.js, TypeScript, Express, Prisma e PostgreSQL. Os preços são armazenados em centavos. O seed existente preserva os dados do cardápio e os códigos originais.

## Requisitos

- Node.js 22 ou compatível com as dependências do projeto.
- PostgreSQL.
- Windows CMD ou PowerShell.

## Configuração local

```cmd
npm ci
```

Edite o `.env` que já existe na raiz do projeto com os dados locais do PostgreSQL e gere `JWT_SECRET` com pelo menos 32 caracteres aleatórios. Não versione `.env`.

```env
PORT=3001
DATABASE_URL="postgresql://USUARIO:SENHA@localhost:5432/fastpizza?schema=public"
JWT_SECRET="SUBSTITUA_POR_UMA_CHAVE_ALEATORIA_LONGA"
SEED_PASSWORD="SENHA_LOCAL_FORTE"
SEED_CLIENTE_TELEFONE="TELEFONE_DE_TESTE_LOCAL"
CORS_ORIGIN="http://localhost:5173,http://localhost:5174"
DELIVERY_FEE_CENTS=
```

`DELIVERY_FEE_CENTS` precisa ser definido pela pizzaria antes de aceitar pedidos delivery. A API não inventa uma taxa. Retirada não cobra taxa.

Para testar localmente o envio de pedidos sem cobrança, habilite `ALLOW_UNPAID_TEST_ORDERS=true` no `.env` da raiz e `NEXT_PUBLIC_ALLOW_UNPAID_TEST_ORDERS=true` em `frontend/.env.local`. Esse método é identificado como `NÃO PAGO · TESTE`, aparece nas comandas e fica fora dos totais de vendas e do fechamento de caixa. Não habilite essa opção em produção; ambos os valores locais ficam ignorados pelo Git.

## Banco de dados

Depois de conferir a `DATABASE_URL`, aplique somente as migrações incrementais:

```cmd
npx prisma validate
npx prisma generate
npx prisma migrate dev
```

Não use `prisma migrate reset` em um banco com dados. A migração de usuário adiciona a tabela `Usuario` e o vínculo opcional entre `Cliente` e `Usuario`. Confirme que o banco está apontando para o ambiente local antes de migrar.

## Seeds

O seed do cardápio segue sendo executado separadamente e usa upsert para atualizar produtos e preços que já estão no código:

```cmd
npx prisma db seed
```

O seed de usuários cria contas locais para `SUPER_ADMIN`, `GERENTE`, `ATENDENTE` e `CLIENTE`; não cria uma conta de cozinha. Exige um telefone de teste para vincular o cliente e não altera contas já existentes:

```cmd
npm run seed:usuarios
```

Troque a `SEED_PASSWORD` e remova/rote as contas de teste antes de publicar o sistema.

O perfil `COZINHA` continua disponível para cadastro administrativo; o seed apenas não cria mais `cozinha@fastpizza.com`. Se essa conta já foi criada em uma execução anterior, o seed não a apaga nem desativa automaticamente.

## Desenvolvimento e verificações

```cmd
npm run dev
npm run build
npm test
```

API local: `http://localhost:3001`. A variável `CORS_ORIGIN` aceita uma lista de origens separadas por vírgula; em desenvolvimento, permita a origem do frontend (normalmente `http://localhost:5173`). Depois de alterar essa variável, reinicie o backend.

O frontend fica em `frontend/` e usa Next.js App Router, Tailwind CSS, GSAP/ScrollTrigger e Lenis. Dentro da pasta `frontend/`, use `npm start` ou `npm run dev` para iniciar em `http://localhost:5173`, `npm run build` para criar a versão de produção e `npm run start:production` para servi-la localmente. Em produção, configure `NEXT_PUBLIC_API_URL` com a URL pública da API. As regras de movimento e scroll estão em `frontend/ANIMATION_RULES.md`.

A área administrativa abre em `/admin`; aceita contas `SUPER_ADMIN`, `GERENTE` e `ATENDENTE`. A rota `/admin/pedidos` permite consultar pedidos e confirmar para abrir a comanda de impressão; `/admin/sabores` permite pausar/reativar produtos de pizza para perfis autorizados.

## Testes no Postman

A coleção local está em `postman/FastPizza.postman_collection.json`. O ambiente `postman/FastPizza.local.postman_environment.json` é criado localmente para os testes e está ignorado pelo Git; ele guarda a senha de teste como segredo. Com a API em execução, a coleção pode ser importada no aplicativo Postman ou rodada pela CLI oficial:

```cmd
npm exec --yes --package=postman-cli -- postman collection run postman/FastPizza.postman_collection.json --environment postman/FastPizza.local.postman_environment.json --no-report-events
```

Essa coleção não cria produtos nem pedidos fictícios. Ela verifica a resposta de delivery sem taxa configurada (503) e usa os mesmos dados atuais ao testar atualizações de catálogo.

Para consultar e executar os CRUDs de gerenciamento, importe também `postman/FastPizza-CRUD.postman_collection.json` e selecione o mesmo ambiente local. Essa coleção documenta usuários, produtos, categorias e bordas, com permissões, corpos de exemplo, variáveis encadeadas e respostas esperadas. Ela envia alterações reais ao banco: use uma base de desenvolvimento e siga a ordem das pastas; produto, categoria e borda são removidos fisicamente, enquanto usuário é desativado.

A documentação Swagger/OpenAPI fica disponível em `/api/docs/`; o contrato JSON está em `/api/docs/openapi.json` e no arquivo `docs/swagger/openapi.json`. A interface carrega seus arquivos estáticos do Swagger UI via CDN, então precisa de internet no navegador. O contrato usa o mesmo host da API e pode ser importado em ferramentas compatíveis com OpenAPI.

O fluxo de endereços e a consulta ViaCEP estão em `postman/FastPizza-Enderecos.postman_collection.json`. A consulta pelo CEP é pública; salvar, consultar, alterar e apagar endereços exige token de CLIENTE. Use o ambiente local para a senha e o token.

## Rotas

O catálogo tem entidades de domínio em `src/models/Produto.ts` e `src/models/Usuario.ts`, escritas como classes TypeScript. `Produto` centraliza a ordenação numérica dos códigos do cardápio; `Usuario` concentra autenticação e proteção de acesso. `prisma/schema.prisma` continua definindo persistência e acesso ao PostgreSQL; os modelos de domínio e do Prisma têm papéis complementares.

| Método | Rota | Acesso |
|---|---|---|
| GET | `/` | Público, status da API |
| GET | `/api/produtos` | Público |
| GET | `/api/produtos/:id` | Público |
| GET | `/api/produtos/gerenciamento/:id` | SUPER_ADMIN, GERENTE; inclui produtos indisponíveis |
| GET | `/api/produtos/gerenciamento` | SUPER_ADMIN, GERENTE; inclui produtos indisponíveis |
| PATCH | `/api/produtos/:id/disponibilidade` | SUPER_ADMIN, GERENTE; pausa/reativa produtos de pizza |
| GET | `/api/produtos/categoria/:categoriaId` | Público |
| POST, PUT, DELETE | `/api/produtos` e `/api/produtos/:id` | SUPER_ADMIN, GERENTE |
| GET, POST, PUT, DELETE | `/api/categorias` | Leitura pública; escrita SUPER_ADMIN, GERENTE |
| GET, POST, PUT, DELETE | `/api/bordas` | Leitura pública; escrita SUPER_ADMIN, GERENTE |
| GET | `/api/adicionais` | Público; lista adicionais disponíveis e preços de meia e inteira em centavos |
| POST | `/api/usuarios/cadastro` | Público; sempre cria CLIENTE e seu perfil de cliente |
| POST | `/api/usuarios/login` | Público, com limite local de tentativas |
| GET | `/api/usuarios/me` | Autenticado |
| GET | `/api/usuarios` | SUPER_ADMIN |
| POST | `/api/usuarios/administradores` | SUPER_ADMIN |
| GET | `/api/usuarios/:id` | SUPER_ADMIN |
| PATCH | `/api/usuarios/:id` | SUPER_ADMIN |
| DELETE | `/api/usuarios/:id` | SUPER_ADMIN; desativa a conta para preservar histórico e vínculos |
| GET | `/api/enderecos/cep/:cep` | CLIENTE; consulta o ViaCEP |
| GET, POST | `/api/enderecos` | CLIENTE; lista e salva endereços próprios |
| GET, PATCH, DELETE | `/api/enderecos/:id` | CLIENTE; somente endereços próprios |
| POST | `/api/pedidos` | CLIENTE |
| GET | `/api/pedidos/meus` | CLIENTE |
| GET | `/api/pedidos` | Equipe administrativa |
| PATCH | `/api/pedidos/:id/status` | Equipe conforme perfil e transição |
| GET | `/api/admin/dashboard` | SUPER_ADMIN, GERENTE |
| GET | `/api/rodizio` | Público |

Na edição de usuário, `PATCH /api/usuarios/:id` aceita `nome`, `email`, `senha`, `perfil`, `ativo` e, para contas com perfil de cliente, `telefone`. A senha é armazenada com hash e nunca aparece nas respostas. A exclusão é lógica: `DELETE` define `ativo: false`, bloqueando o login e mantendo pedidos e histórico vinculados.

Rotas protegidas usam `Authorization: Bearer <token>`. As respostas seguem o envelope `{ success, statusCode, message, data }`; erros incluem `code` e não retornam hashes ou detalhes internos.

## Regras e limites atuais

- Pedidos calculam os valores no servidor a partir de variantes e bordas disponíveis no banco. O total enviado pelo cliente é ignorado. Cada linha aceita uma variante normal ou três sabores distintos de pizza do mesmo tamanho; nesse caso, cobra a média dos três preços arredondada ao centavo e soma a borda uma vez. A comanda devolve sabores, borda e observação da linha. Bebidas cadastradas no catálogo entram como outras linhas do mesmo pedido.
- Delivery exige `DELIVERY_FEE_CENTS`. Formas de pagamento são registradas; não há integração de cobrança.
- Endereços salvos aceitam múltiplos registros por cliente e usam o ViaCEP para autopreencher dados pelo CEP. O cliente informa número e complemento; o endereço escolhido é copiado para o pedido para preservar o histórico. Cálculo de taxas por região e regras de rodízio dependem de definições da pizzaria.
- Pizzas podem receber adicionais pagos por meia ou inteira. A migração `20261220120000_add_adicionais` cadastra os valores da tabela fornecida. O pedido envia apenas o ID e a cobertura; o servidor calcula o preço e registra o valor na comanda. Observações livres não geram cobrança.
- A limitação de login usa memória do processo. Em produção com mais de uma instância, deve ser movida para armazenamento compartilhado.
- `npm audit` aponta quatro alertas altos em dependências transitivas do Prisma 6.19.3; a correção automática exige migrar para Prisma 7, então não foi aplicada sem uma revisão de compatibilidade.
- Ainda não há interface React, relatórios administrativos completos ou deploy. A API já tem um endpoint inicial de resumo administrativo, sem painel visual.

## Progresso do projeto

- [x] CRUD completo de usuários
- [x] Cadastro e gerenciamento de endereços salvos
- [x] Itens de pedido com pizza de 1/3 sabores e dados da comanda
- [x] Documentação Swagger/OpenAPI com rotas e contratos de entrada em `/api/docs/`

## Segurança

Senhas são armazenadas com bcrypt, respostas de usuário usam seleção explícita sem hash, tokens JWT expiram em oito horas e o middleware consulta perfil/atividade atual do usuário. Restringir CORS, usar HTTPS, manter segredos fora do Git e revisar permissões do banco antes do deploy.
