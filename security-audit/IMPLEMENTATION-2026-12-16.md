# Correções de segurança

## Implementado

- AUTH-01 — JWT vinculado à senha atual por HMAC. A troca de senha invalida sessões anteriores. Tokens antigos sem identificador de sessão exigem novo login.
- AUTH-02 — Limites de login por origem e por conta, com contadores independentes e limite de memória. Sucesso não reinicia falhas concorrentes.
- API-01 e API-02 — Limites por origem para consulta de CEP e cadastro.
- API-03 — Logs de erros internos não incluem mensagem, stack ou consultas. JSON inválido e corpo excessivo recebem respostas 400 e 413.
- API-04 — Login usa comparação bcrypt também para contas inexistentes e inativas. O cadastro ainda informa duplicidade de e-mail e telefone para orientar o cliente.
- DATA-01 e DATA-02 — Seed de usuários exige senhas individuais por perfil em produção e não registra e-mails ou erros internos. Em desenvolvimento, SEED_PASSWORD permanece como alternativa.
- BUS-01 — Cancelamento de pedido incluído no caixa é bloqueado. Ajustes financeiros posteriores exigem procedimento definido pela pizzaria.
- DEP-01 — Next.js fixado em 16.5.2 no manifesto e lockfile, conforme [aviso do projeto](https://github.com/vercel/next.js/security/advisories/GHSA-v7pf-f7p7-pj9g).

## Pendências e operação

- BUS-02 — Idempotência persistente de pedidos ainda requer migração incremental e integração com o cliente.
- BUS-03 — Concorrência de alterações de catálogo exige definição de política comercial e validação específica.
- Limites são locais ao processo. Antes de escalar, adotar armazenamento compartilhado e configurar corretamente o proxy confiável.
- Contas existentes do seed não têm suas senhas alteradas. Rotacionar credenciais compartilhadas individualmente e usar segredos exclusivos no provisionamento.
- Configurar TLS, backups testados, privilégios mínimos do PostgreSQL e segredos no ambiente de hospedagem. Estas condições não foram verificadas em produção.
- A instalação local do Next encontrou arquivo bloqueado pelo servidor em execução. O lockfile foi atualizado separadamente. Reinstalar dependências após parar o servidor antes de publicar.
