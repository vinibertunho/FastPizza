# Regras do projeto FastPizza

- Trabalhe sobre o backend existente; não recrie a aplicação nem comece o frontend sem pedido explícito.
- Preserve `prisma/seed.ts`, os produtos, códigos, ingredientes e preços do cardápio original. Não crie produtos ou valores fictícios.
- Valores monetários são inteiros em centavos. Não aceite totais calculados pelo cliente.
- Nunca rode `prisma migrate reset`, `db push --force-reset` ou apague dados sem autorização explícita.
- Use migrações incrementais e confirme o banco configurado antes de aplicá-las.
- Preserve códigos de cardápio repetidos ou nulos; IDs do banco são independentes do código.
- Organize funcionalidades em `routes`, `controllers`, `services`, `schemas`, `middlewares`, `errors` e `utils`.
- Valide entradas com Zod. Erros HTTP devem passar por `AppError`/middleware global e usar mensagens claras em português.
- Respostas públicas nunca incluem senha, hash, segredo, stack trace ou detalhes internos do banco.
- Cadastro público cria somente `CLIENTE`. Apenas `SUPER_ADMIN` gerencia contas administrativas.
- Proteja rotas administrativas por perfil e valide transições de status no servidor.
- Não invente regras comerciais para meio a meio, ingredientes adicionais, taxas de entrega, rodízio ou cobrança. Use configuração explícita ou deixe a funcionalidade pendente até a pizzaria definir a regra.
- Não inclua `.env`, credenciais ou dados reais de clientes no Git.
- Antes de encerrar mudanças, rode `npm run build` e `npm test` quando o ambiente permitir; documente dependências de banco/segredos que impeçam verificações.
