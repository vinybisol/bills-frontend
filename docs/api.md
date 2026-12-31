# API consumida pelo Frontend

Todos os endpoints vivem sob o prefixo **`/api/v1`** (base URL centralizada em `src/app/core/api/api-base-url.ts`). Interceptor injeta `Authorization: Bearer <firebase-jwt>`. Confiar nos derivados/totais retornados; não recalcular no cliente.

## Infra
- `GET /api/v1/health` → liveness autenticada.

## Identidade
- `GET /api/v1/me` → {id, name, email}.

## Cadastros
- `/api/v1/categories`, `/api/v1/persons`, `/api/v1/incomes`, `/api/v1/bills` — GET / POST / PUT `/{id}` / DELETE `/{id}` (desativa).

## Projeção
- `POST /api/v1/projection/{year}` → {billEntriesCreated, incomeEntriesCreated, skipped}. Idempotente.

## Lançamentos
- `GET /api/v1/entries?year=&month=` → {bills[], incomes[], totals}. `totals.receivable` = a receber pendente; `totals.received` = já recebido no mês.
- `totals` também traz os três saldos: `saldoPrevistoOtimista` (todos pagam), `saldoPrevistoPiorCaso` (ninguém mais paga o pendente = otimista − `receivablePending`) e `saldoRealizado` (caixa: recebido − pago, valor cheio). `receivablePending`/`receivableReceived` são aliases de `receivable`/`received`; `paidFull` é o valor cheio (não a minha parte) das contas pagas. `saldoPrevisto` e `saldoReal` seguem existindo como aliases de `saldoPrevistoOtimista` e `saldoRealizado` respectivamente — não recalcular no cliente, usar os valores prontos.
- `POST /api/v1/entries/bill` {billId,year,month,plannedAmount} · `POST /api/v1/entries/income` {incomeId,...} · `DELETE` de ambos (409 se pago/recebido).
- `PATCH /api/v1/entries/bill/{id}` (409 se congelado) · `.../pay` {actualAmount?,paidDate?} · `.../unpay`.
- `PATCH /api/v1/entries/income/{id}` · `.../receive` · `.../unreceive`.

## Recálculo
- `POST /api/v1/bills/{billId}/recalculate` {fromYear,fromMonth,newAmount} → {updatedEntries, skippedPaid, newDefaultAmount}.

## Dashboards
- `GET /api/v1/dashboard/month?year=&month=` → {summary, byCategory}. `summary` traz os mesmos três saldos e os mesmos campos de receivable/paidFull descritos em Lançamentos.
- `GET /api/v1/dashboard/year?year=` → {months[12], byCategory, totals}.

## A receber
- `GET /api/v1/receivables/month?year=&month=` → {byPerson[], totalPendenteGeral}.
- `POST /api/v1/receivables/{entryId}/mark` {receivedDate?} · `/unmark` · `POST /api/v1/receivables/mark-batch` {entryIds,receivedDate?}.
- `GET /api/v1/receivables/history?personId=&status=&...` → {totals, items}.

## Links de acesso (Compartilhamento)
- `GET /api/v1/persons/access-links` → [{id, personName, expiresAt, revokeAt}] (204 quando vazio → tratado como lista vazia).
- `POST /api/v1/persons/access-links` {personId, expiresAt?} → {token}. `expiresAt` null = nunca expira. O `token` só vem nesta resposta. 400 expiração no passado; 404 pessoa inexistente/inativa; 409 pessoa já tem link.
- `PUT /api/v1/persons/access-links/{id}/revoke` → 204 (idempotente).
- `GET /api/v1/bills/shared` com o token no header `X-Share-Token` — **anônimo**. → 200 com o mesmo formato de "A receber" do mês corrente, restrito à pessoa do link. 400 token malformado/assinatura inválida; 403 link expirado ou revogado; 404 link inexistente. Consumido por `SharedReceivablesService` (o token nunca vai na URL/query string).

## Histórico de conta
- `GET /api/v1/bills/{billId}/history?...` → {header, summary, items(com variation)}.

## Erros a tratar na UI
- 401 → sessão/login. 409 → imutabilidade ("desfaça para editar") ou duplicado. 400 → validação. 404 → recurso inexistente.
- Cold start da API: primeira chamada pode falhar por timeout → botão "tentar novamente".
