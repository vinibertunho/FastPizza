# Registro de achados

| ID | Achado | Severidade | Estado |
| --- | --- | --- | --- |
| AUTH-01 | Sessões permanecem válidas após troca de senha | Média | Evidência estática |
| AUTH-02 | Limite de login pode ser reiniciado por login válido | Média | Evidência estática |

Detalhes, pré-condições e recomendações em 01-auth.md. Sem validação dinâmica.

| API-01 | Consultas ViaCEP sem limite de frequência | Média | Evidência estática |
| API-02 | Cadastro público sem limite de frequência | Média | Evidência estática |
| API-03 | Possível registro de corpo inválido | Média | Suspeita a validar |
| API-04 | Enumeração por resposta de cadastro | Baixa | Evidência estática |

Detalhes em 02-api.md.

| DATA-01 | Senha compartilhada no seed de usuários | Média, condicionada | Evidência estática |
| DATA-02 | Dados pessoais na saída do seed | Baixa | Evidência estática |

Detalhes em 03-data.md.

| DEP-01 | Next.js 16.5.1 afetado por advisory de prefetch | Moderada no pacote | Caminho explorável não identificado |

Detalhes e limites da consulta em 04-infra.md.

| BUS-01 | Cancelamento após fechamento | Média | Evidência estática |
| BUS-02 | Pedidos sem idempotência | Média | Evidência estática |
| BUS-03 | Mudança concorrente de disponibilidade e preço | Baixa | Hipótese condicionada |

Detalhes em 05-business.md.

Nas etapas seguintes, registre identificador, arquivo e linha, evidência, pré-condições, impacto, severidade, confiança e correção sugerida.
