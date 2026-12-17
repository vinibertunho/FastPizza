# C1 — Dados, credenciais e PostgreSQL

Revisão estática local em 16/12/2026. Nenhum acesso ao banco, execução de seed ou teste operacional. Valores de credenciais não foram registrados.

## Evidências

- prisma/schema.prisma define usuários, clientes, endereços, pedidos, itens e fechamentos. DATABASE_URL vem do ambiente. Usuário e cliente têm vínculo opcional único. Endereços e pedidos armazenam dados pessoais, inclusive snapshots de entrega.
- As migrações em prisma/migrations criam tabelas, índices e relações. Exclusão de endereço desvincula o pedido, preservando o snapshot. Não foram identificadas políticas RLS ou concessões de privilégios nas migrações revisadas.
- src/services/usuarioService.ts:30-40,90-99,156-157 usa bcrypt com custo 12. src/models/Usuario.ts:16,41-42 mantém o hash em campo privado e compara a senha. O login retorna dados selecionados em src/models/Usuario.ts:56-62.
- src/utils/jwt.ts:7-16,21-29 exige segredo de pelo menos 32 caracteres e expiração de oito horas. src/middlewares/authMiddleware.ts:13-24 consulta estado e perfil atuais. A revogação após troca de senha permanece pendente conforme AUTH-01.
- src/services/usuarioService.ts:19-27 define seleção sem senha nas respostas de cadastro e gestão. Endpoints de gestão exigem SUPER_ADMIN. A consulta de login carrega o hash internamente e retorna a projeção do modelo.
- src/services/enderecoService.ts:17-32,60-64,88-93 vincula consultas e alterações ao cliente autenticado. src/services/pedidoService.ts:46-54,135-140 restringe endereço e histórico do cliente. Listas da equipe incluem dados de entrega conforme permissões das rotas.
- Consultas usam operações estruturadas do Prisma em src/services. Não foram identificadas consultas SQL brutas interpoladas nessa camada.
- src/database/prisma.ts cria o cliente sem configuração explícita de logs de consultas. src/middlewares/errorMiddleware.ts:88 registra erros completos. API-03 permanece suspeita de exposição de corpo em logs.
- prisma/seedUsuarios.ts:12-23 exige senha e telefone por ambiente e gera hash. Linhas 25-45 definem contas de demonstração e 63-65 registram e-mail de conta existente. O mesmo hash é usado nas contas novas. prisma/seed.ts registra contagens e erros. Execução de seeds deve ser restrita ao ambiente pretendido.

## Achados e recomendações

### DATA-01 — Uma senha de seed compartilhada entre perfis

Severidade média condicionada ao uso do seed de usuários em ambiente acessível. A entrada SEED_PASSWORD é transformada uma vez e reutilizada na criação de contas com diferentes privilégios (prisma/seedUsuarios.ts:12-23,69-79). Quem conhece a senha compartilhada e o identificador de uma conta administrativa criada pode autenticar-se nela. Contas existentes são preservadas. Recomenda-se credenciais individuais e provisionamento administrativo controlado, com troca de credenciais de demonstração antes da publicação.

### DATA-02 — Dados pessoais em saída do seed

Severidade baixa, evidência estática. O seed de usuários imprime o e-mail quando encontra conta existente (prisma/seedUsuarios.ts:63-65) e registra nomes nas criações (82-84). A exposição depende de quem acessa a saída do processo. Recomenda-se registrar contagens e identificadores não pessoais.

## Limitações operacionais

Não houve consulta ao PostgreSQL. O usuário efetivo, privilégios, propriedade das tabelas, RLS em execução, TLS em trânsito, criptografia em repouso, backups e restauração exigem evidências da hospedagem. O schema e a URL por ambiente não comprovam essas configurações. Verificar com acesso autorizado e sem publicar credenciais. A ausência de RLS nas migrações não demonstra a configuração atual do servidor.
