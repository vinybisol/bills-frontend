# API consumida pelo Frontend

Base URL no `environment`. Interceptor injeta `Authorization: Bearer <firebase-jwt>`. Confiar nos derivados/totais retornados; não recalcular no cliente.

## Identidade
- `GET /me` → {id, name, email}.

## Cadastros (**sem prefixo `/api`**)
- `/categories`, `/persons`, `/incomes`, `/bills` — GET / POST / PUT `/{id}` / DELETE `/{id}` (desativa).

## Projeção
- `POST /api/projection/{year}` → {billEntriesCreated, incomeEntriesCreated, skipped}. Idempotente.

## Lançamentos
- `GET /api/entries?year=&month=` → {bills[], incomes[], totals}. `totals.receivable` = a receber pendente; `totals.received` = já recebido no mês.
- `POST /api/entries/bill` {billId,year,month,plannedAmount} · `POST /api/entries/income` {incomeId,...} · `DELETE` de ambos (409 se pago/recebido).
- `PATCH /api/entries/bill/{id}` (409 se congelado) · `.../pay` {actualAmount?,paidDate?} · `.../unpay`.
- `PATCH /api/entries/income/{id}` · `.../receive` · `.../unreceive`.

## Recálculo
- `POST /api/bills/{billId}/recalculate` {fromYear,fromMonth,newAmount} → {updatedEntries, skippedPaid, newDefaultAmount}.

## Dashboards
- `GET /api/dashboard/month?year=&month=` → {summary, byCategory}.
- `GET /api/dashboard/year?year=` → {months[12], byCategory, totals}.

## A receber
- `GET /api/receivables/month?year=&month=` → {byPerson[], totalPendenteGeral}.
- `POST /api/receivables/{entryId}/mark` {receivedDate?} · `/unmark` · `POST /api/receivables/mark-batch` {entryIds,receivedDate?}.
- `GET /api/receivables/history?personId=&status=&...` → {totals, items}.

## Histórico de conta
- `GET /api/bills/{billId}/history?...` → {header, summary, items(com variation)}.

## Erros a tratar na UI
- 401 → sessão/login. 409 → imutabilidade ("desfaça para editar") ou duplicado. 400 → validação. 404 → recurso inexistente.
- Cold start Azure F1: primeira chamada pode falhar por timeout → botão "tentar novamente".
