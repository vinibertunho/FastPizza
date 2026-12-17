# Relatório consolidado de segurança — FastPizza

Data de consolidação 16/12/2026. Estado parcial, com evidência predominantemente estática.

## Resumo executivo

As revisões locais identificaram riscos de sessão, limitação de requisições, exposição de dados e consistência de pedidos e caixa. A prioridade é proteger credenciais, controlar abuso de recursos e preservar o histórico financeiro. Há um advisory do Next.js com versão afetada no lockfile e condição de exploração ainda não identificada no código revisado.

Não há evidência suficiente para declarar o sistema seguro ou encerrar toda a auditoria. A2, F1 e verificações operacionais seguem pendentes.

## Escopo e evidências

Backend Express e Prisma, frontend Next.js, schemas, serviços, migrações, seeds, configurações e histórico Git disponível. As referências de arquivos e linhas estão em 01-auth.md, 02-api.md, 03-data.md, 04-infra.md e 05-business.md. A revisão usou leitura de código, busca local e consulta parcial a fontes públicas de advisories. A consulta em lote ao OSV falhou.

| ID | Severidade | Evidência e referência |
| --- | --- | --- |
| AUTH-01 | Média | Token antigo permanece válido após troca de senha. 01-auth.md |
| AUTH-02 | Média | Login válido reinicia contador por IP. 01-auth.md |
| API-01 | Média | ViaCEP sem limite de frequência no fluxo. 02-api.md |
| API-02 | Média | Cadastro público sem limite de frequência. 02-api.md |
| API-03 | Média, suspeita | Erro do parser pode registrar corpo sensível. 02-api.md |
| API-04 | Baixa | Respostas revelam cadastro de e-mail ou telefone. 02-api.md |
| DATA-01 | Média, condicionada | Seed compartilha senha entre perfis. 03-data.md |
| DATA-02 | Baixa | Seed imprime dados pessoais. 03-data.md |
| DEP-01 | Moderada no pacote | Next.js afetado por advisory, caminho explorável não identificado. 04-infra.md |
| BUS-01 | Média | Cancelamento após fechamento pode divergir do relatório. 05-business.md |
| BUS-02 | Média | Reenvio pode duplicar pedidos. 05-business.md |
| BUS-03 | Baixa, hipótese | Preço ou disponibilidade podem mudar durante criação. 05-business.md |

## Classificação e referências

Severidades são estimativas contextuais dos relatórios. API-03 e BUS-03 exigem validação adicional. DATA-01 depende do uso do seed. DEP-01 depende das condições do advisory e não demonstra exploração no FastPizza.

Mapeamentos indicativos CWE e OWASP conforme aplicabilidade

- AUTH-01 e AUTH-02 — CWE-613 e CWE-307, OWASP A07 de 2021.
- API-01 e API-02 — CWE-400, OWASP API4 de 2023.
- API-03 e DATA-02 — CWE-532, OWASP A09 de 2021, com condições descritas nos relatórios.
- API-04 — CWE-204, OWASP A07 de 2021.
- DATA-01 — OWASP A07 de 2021 como referência a gestão de credenciais. CWE específico depende da configuração operacional.
- DEP-01 — CWE-79, OWASP A03 de 2021, condição de uso descrita no advisory.
- BUS-01 e BUS-02 — CWE-841 como referência de regras de fluxo, sujeito a validação. OWASP API6 de 2023 quando houver abuso do fluxo.
- BUS-03 — CWE-362, hipótese de concorrência.

Não foi atribuída pontuação CVSS própria. O advisory externo tem sua própria classificação.

## Cobertura e limitações

A1, B1, B2, C1, D1, E1 e E2 têm revisão estática registrada. A2 recebeu observações parciais em A1 e C1, mas falta revisão dedicada. F1 exige validar e deduplicar achados. R1 consolida os documentos disponíveis nesta execução.

Não houve reprodução dinâmica, acesso à produção ou verificação das permissões reais do banco, TLS, backups, firewall e identidades de implantação. A revisão de advisories foi parcial. O inventário ainda contém arquivos sem revisão individual registrada e precisa ser reconciliado antes do encerramento integral.

Na reavaliação documental, os 12 IDs do registro constam no plano. A evidência estática confirma comportamentos de código, com as condições indicadas em cada relatório. F1 permanece pendente de validação e A2 de revisão dedicada. A cobertura individual do inventário não foi comprovada.

Verificações com acesso autorizado incluem privilégios e exposição do PostgreSQL, TLS e firewall, políticas de logs, segredos e flags efetivas de produção, permissões de implantação e recuperação de backups. A consulta completa de advisories depende de acesso ao serviço de consulta.

Ver plano em REMEDIATION-PLAN.md. Nenhuma correção foi iniciada.
