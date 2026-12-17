# B1 e B2 — API e frontend

Revisão estática local em 16/12/2026. Sem testes em produção, scanners ou alterações na aplicação. Achados abaixo têm evidência de código, sem reprodução dinâmica.

## API-01 — Consumo ilimitado da consulta ViaCEP

Severidade média, confiança alta. Entrada GET /api/enderecos/cep/:cep. A rota exige CLIENTE (src/routes/enderecoRoutes.ts:7-10), valida o formato em src/controllers/enderecoController.ts:14-16 e chama o serviço ViaCEP. Cada consulta válida gera fetch externo em src/services/viacepService.ts:18-21. Há timeout de cinco segundos e destino fixo, sem limite de frequência ou cache neste fluxo. Um cliente autenticado pode repetir consultas e consumir conexões e a cota do provedor. Cadastro público permite obter uma conta. Recomenda-se limitar por usuário e origem, aplicar cache de CEP e limitar concorrência.

## API-02 — Cadastro público sem limite de frequência

Severidade média, confiança alta. POST /api/usuarios/cadastro chega ao hash bcrypt de custo 12 em src/services/usuarioService.ts:30-32 após validação no controller. A rota src/routes/usuarioRoutes.ts:7-8 aplica limite apenas ao login. Entradas válidas e repetidas podem consumir CPU mesmo quando a inserção falha por duplicidade. Recomenda-se limitar cadastro e concorrência de hashes por origem e aplicar controles na borda.

## API-03 — Possível registro de corpo de requisição inválido

Severidade média, confiança média. JSON malformado é processado em src/app.ts:38-39. Erros não reconhecidos seguem para console.error com objeto completo em src/middlewares/errorMiddleware.ts:88. Erros do parser podem conter o corpo recebido, inclusive senha. O impacto depende do conteúdo do erro e da coleta de logs. Confirmar em ambiente isolado com dados sintéticos. Recomenda-se tratar erros do parser e registrar apenas campos permitidos.

## API-04 — Enumeração de contas no cadastro

Severidade baixa, confiança alta. Cadastro público usa a criação em src/services/usuarioService.ts:30-40. A resposta de duplicidade distingue e-mail e telefone em src/middlewares/errorMiddleware.ts:30-54. Um visitante pode descobrir se um dado já está cadastrado. Recomenda-se avaliar resposta genérica e limites de cadastro conforme a experiência desejada.

## Riscos condicionais e controles

- Swagger carrega JavaScript de unpkg sem integridade fixada em docs/swagger/index.html:7,16. Um comprometimento do recurso externo pode executar script na origem da documentação. Fixar e hospedar os arquivos ou usar integridade verificável. Nenhum comprometimento observado.
- CORS em src/app.ts permite origens configuradas e portas locais em desenvolvimento. A API usa Bearer explícito, sem cookie de autenticação identificado. CSRF por cookie não foi demonstrado. CORS não substitui autorização. Validar CORS_ORIGIN na implantação.
- Consultas Prisma usam filtros e operações estruturadas em serviços. Não foram identificadas consultas SQL brutas com entradas interpoladas nos arquivos revisados.
- Componentes React exibem texto por interpolação. Não foi identificado uso de dangerouslySetInnerHTML nos componentes revisados. Tokens em localStorage ficam acessíveis a scripts da mesma origem, conforme A1.
- ViaCEP usa base fixa e CEP validado, com timeout. Não foi identificado destino arbitrário fornecido pelo usuário. Redirecionamentos externos da biblioteca fetch seguem o padrão da plataforma, uma hipótese operacional a avaliar.
- Navegação do frontend usa destinos internos definidos no código. O parâmetro from em AccountPage.tsx é comparado a um destino fixo. Não foi identificado redirecionamento aberto nesse fluxo.
- Schemas estritos e mapeamento explícito limitam atribuição de campos. A criação de produto e catálogo exige perfil administrativo. Valores de imagem são validados como URL; não foi identificado uso desses valores em fetch no backend.
- Não há middleware global de cabeçalhos de segurança em src/app.ts. Avaliar cabeçalhos na borda e CSP no frontend com a configuração de hospedagem.

## Cobertura

B1 abrange src/app.ts, rotas, controllers, schemas, middlewares, serviços e modelos relacionados às entradas HTTP. B2 abrange frontend/app, frontend/src e docs/swagger, com foco nos pontos de entrada, renderização, sessão e navegação. A revisão de dependências, implantação real e regras de negócio aprofundadas permanece nos lotes D1 e E1/E2. Sem validação dinâmica dos achados.

