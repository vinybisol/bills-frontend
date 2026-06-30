# CLAUDE.md — Frontend (Orçamento Pessoal)

App web mobile-first do sistema de orçamento pessoal. Este arquivo define como os agentes devem trabalhar neste repositório. **Siga estas regras em toda tarefa.**

## Stack

- Angular (mobile-first)
- Autenticação: Firebase Auth (login no front; o token é enviado à API, que valida)
- Deploy: Firebase Hosting

## Agente e skills

- **Sempre** use as skills de `angular-expert` para tarefas de código deste repo.

## Testes (obrigatório)

- **Toda** tarefa que adiciona ou altera comportamento deve incluir **testes unitários** (componentes, serviços, lógica).
- **Nunca** abra um PR com testes falhando ou sem cobertura para o que foi implementado.
- Rode toda a suíte de testes **antes** de abrir qualquer PR. PR só é aberto com a suíte verde.

## Git flow

- Branches permanentes: `main` (produção) e `develop` (integração).
- **Todo trabalho** acontece em branch própria a partir de `develop`:
  - Padrão: `claude/feat/[nome-da-implementacao]` (kebab-case, descritivo).
- PRs são abertos **de** `claude/feat/...` **para** `develop`.
- `main` recebe merge apenas a partir de `develop` em releases (não direto de feature).

## Ciclo de trabalho por issue

1. Sempre use a branch 'develop' como base
2. Baixe ou atualize ela localmente
3. Selecione a issue atribuída (ou a próxima da fila de onboarding).
4. Crie a branch `claude/feat/[nome]` a partir de `develop`.
5. Implemente, com testes unitários **e** de integração.
6. Rode `dotnet test` — só prossiga se tudo passar.
7. Faça commit e push da branch.
8. Abra o PR para `develop`, referenciando a issue (`Closes #<n>`).
9. **Pare e aguarde a aprovação humana do PR.** Não faça merge sozinho.
10. Após o PR ser aprovado e mergeado, a issue é fechada.
11. Pegue a próxima issue e repita.

## Convenções

- **Todo o código deve ser escrito em inglês**: nomes de interfaces, types, variáveis, métodos, classes, arquivos e comentários de código. Textos exibidos ao usuário na UI permanecem em português.
- Mobile-first em todas as telas (o uso principal é no celular).
- Estado de autenticação gerenciado via Firebase; rotas protegidas por guard.
- Chamadas à API sempre com o token Firebase no header.
- Componentes pequenos e testáveis; lógica de dados em serviços.

## Contexto de domínio (resumo — ver escopo completo)

- Conceito central: cada item (conta/receita) tem um molde que projeta lançamentos mensais com previsto, real e status (pago/recebido).
- Navegação por mês (passado real, presente, futuro previsto).
- Dashboard: saldo do mês, previsto vs real, e painel "quanto cada pessoa me deve".
- Contas compartilhadas: ação em lote para marcar várias como recebidas.
