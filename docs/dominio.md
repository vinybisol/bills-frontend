# Domínio (resumo para o Frontend)

Fonte completa: repo do backend (`docs/dominio.md`). Aqui, o essencial para construir telas.

## Ideia central
Cada despesa/receita tem um **molde** que gera **lançamentos mensais** (previsto, real, status). Orçamento por ano (jan–dez). Futuro=previsto, presente=edita real+marca pago/recebido, passado=congelado.

## Conceitos que afetam a UI
- **split_ratio** = fração que é minha: 100% (só minha), 50% (dividida), 0% (passa por mim). <100% exige escolher a pessoa. A API devolve `myShare` (meu custo) e `receivable` (o que a pessoa deve) — usar prontos.
- **Pago × Recebido:** `paid` = eu paguei a conta; `received` = a pessoa me pagou de volta. Independentes. A tela "A receber" mexe só em recebido.
- **Imutabilidade:** lançamento pago/recebido é read-only; para editar, desfazer antes (unpay/unreceive). API retorna 409 se tentar editar congelado.
- **Projeção / gerar ano:** cria os 12 meses; idempotente (rerodar não duplica).
- **Recálculo:** aplica novo valor do mês escolhido até dezembro, exceto meses já pagos.
- **A receber em lote:** quando a pessoa paga um valor único cobrindo várias contas, marcar várias de uma vez.

## Dois históricos (não confundir)
- **Por pessoa** (tela A receber): quanto uma pessoa deve/pagou ao longo do tempo, somando várias contas.
- **Por conta** (histórico de conta): evolução de um molde mês a mês, com variação.

## Fora de escopo
Saldo bancário acumulado, conciliação de extrato. Fase 2 (login da esposa com escopo restrito) ainda não implementada.
