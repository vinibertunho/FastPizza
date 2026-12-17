# A1 — Autenticação e autorização

Revisão estática em 16/12/2026. Sem testes dinâmicos ou acesso à produção.

## Achados

### AUTH-01 — Sessões permanecem válidas após troca de senha

Severidade média, confiança alta na análise estática. Um token previamente emitido continua aceito após a troca de senha se o usuário permanece ativo. O login emite JWT com validade de 8 horas (src/utils/jwt.ts:14-16). O middleware valida assinatura e consulta apenas perfil e estado ativo (src/middlewares/authMiddleware.ts:13-24). A atualização da senha grava o hash sem alterar um identificador de sessão (src/services/usuarioService.ts:151-157,179-185). O logout remove apenas o token local (frontend/src/context/StoreContext.tsx:83-85 e frontend/src/services/admin.ts:46-49).

Pré-condição: posse de um token válido anterior à troca. Impacto: acesso à conta até expiração ou desativação; o perfil atual ainda é consultado no banco. Recomenda-se versão de sessão ou data de revogação verificada no middleware e atualizada ao trocar senha. Verificar posteriormente que o token antigo recebe 401.

### AUTH-02 — Limite de login pode ser reiniciado por login válido

Severidade média, confiança alta no comportamento estático. O contador é por IP e um login bem-sucedido zera falhas (src/middlewares/loginRateLimit.ts:12-18,30-43). Um agente com conta própria pode intercalar logins válidos com tentativas contra outra conta a partir do mesmo IP, reduzindo a proteção contra tentativas de senha. O mapa também é local ao processo (linhas 5-8).

Recomenda-se combinar limites por conta e origem, manter contadores independentes por alvo e usar armazenamento compartilhado quando houver múltiplas instâncias. Verificar que autenticar outra conta não reinicia o limite do alvo.

## Controles rastreados

| Entrada | Operação e controle |
| --- | --- |
| POST /usuarios/cadastro | src/routes/usuarioRoutes.ts:7 e src/schemas/usuarioSchema.ts:7-17 levam a src/services/usuarioService.ts:30-40, que fixa CLIENTE e usa bcrypt. |
| POST /usuarios/login | Rota linha 8, schema linhas 18-26, serviço linhas 45-65 e src/models/Usuario.ts:41-42 verificam senha e estado ativo. |
| GET /usuarios/me | Rota linha 9, middleware consulta usuário ativo; controller src/controllers/usuarioController.ts:40-46 usa o ID autenticado. |
| Gestão de usuários | Rota linhas 10-14 exige SUPER_ADMIN. Serviço src/services/usuarioService.ts:120-150 protege acesso próprio e último administrador ativo. |
| Endereços | src/routes/enderecoRoutes.ts exige CLIENTE. Controller usa req.usuario.id. src/services/enderecoService.ts:17-32,60-64,88-93 filtra pelo cliente antes de ler ou alterar. |
| Pedidos | src/routes/pedidoRoutes.ts:5-10 separa cliente e equipe. src/services/pedidoService.ts:46-54 valida endereço do cliente e 135-140 separa pedidos próprios da lista da equipe. Linhas 155-167 verificam perfil e transição. |
| Painel e caixa | src/routes/adminRoutes.ts:5 permite SUPER_ADMIN e GERENTE. src/routes/caixaRoutes.ts:6-10 permite também ATENDENTE. Controllers encaminham ao serviço correspondente. |
| Sessão no navegador | frontend/src/services/api.ts:4-12 envia Bearer. StoreContext.tsx:67-74 e services/admin.ts:27-38 persistem tokens em localStorage. Scripts executados na mesma origem podem lê-los. É uma exposição condicionada à execução de script malicioso, sem XSS demonstrado neste lote. |

Não foi identificado caminho direto de CLIENTE para operações administrativas nos controles revisados. COZINHA pode listar pedidos e alterar apenas estados autorizados pelo serviço. A interface administrativa não inclui COZINHA na lista de perfis de login (frontend/src/services/admin.ts:6), embora a API tenha permissões de cozinha.

## Limites

Revisão de código local. A2 permanece pendente para aprofundar os fluxos de isolamento de pedidos e endereços. Configuração de proxy, TLS e gestão operacional de segredos não foram verificadas.
