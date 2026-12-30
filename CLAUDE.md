# CLAUDE.md — Frontend (Orçamento Pessoal)

App web mobile-first do sistema de orçamento pessoal. Este arquivo define como os agentes devem trabalhar neste repositório. **Siga estas regras em toda tarefa.**

## Stack

- Angular (mobile-first), standalone components com lazy loading
- Autenticação: Firebase Auth (login no front; o token é enviado à API, que valida)
- Testes: Vitest, via `ng test`
- Deploy: Firebase Hosting

## Agente e skills

- **Sempre** use as skills de `angular-expert` para tarefas de código deste repo.

## Testes (obrigatório)

- **Toda** tarefa que adiciona ou altera comportamento deve incluir **testes unitários** (componentes, serviços, lógica).
- **Nunca** abra um PR com testes falhando ou sem cobertura para o que foi implementado.
- Rode toda a suíte (`ng test`) **antes** de abrir qualquer PR. PR só é aberto com a suíte verde.

## Git flow

- Branches permanentes: `main` (produção) e `develop` (integração).
- **Todo trabalho** acontece em branch própria a partir de `develop`:
  - Padrão: `claude/feat/[nome-da-implementacao]` (kebab-case, descritivo).
- PRs são abertos **de** `claude/feat/...` **para** `develop`.
- `main` recebe merge de `develop` em releases ou de `hotfix/*` em correções urgentes.
- O fluxo de release, hotfix e deploy está em [`docs/fluxo-git.md`](./docs/fluxo-git.md).
  `develop` não publica; produção exige candidato aprovado e execução manual.

## Ciclo de trabalho por issue

1. Sempre use a branch `develop` como base.
2. Baixe ou atualize ela localmente.
3. Selecione a issue atribuída (ou a próxima da fila de onboarding).
4. Crie a branch `claude/feat/[nome]` a partir de `develop`.
5. Implemente, com testes unitários.
6. Rode `ng test` — só prossiga se tudo passar.
7. Faça commit e push da branch.
8. Abra o PR para `develop`, referenciando a issue (`Closes #<n>`).
9. **Pare e aguarde a aprovação humana do PR.** Não faça merge sozinho.
10. Após o PR ser aprovado e mergeado, a issue é fechada.
11. Pegue a próxima issue e repita.

## Convenções

- **Todo o código deve ser escrito em inglês**: nomes de interfaces, types, variáveis, métodos, classes, arquivos e comentários de código. Textos exibidos ao usuário na UI permanecem em português.
- Mobile-first em todas as telas (o uso principal é no celular).
- Suporte a tema claro/escuro: cores **somente** via tokens `var(--color-*)` de `src/styles.scss` (nada de hex fixo em componentes). Ver `docs/estrutura.md#tema-claroescuro`.
- Estado de autenticação gerenciado via Firebase; rotas protegidas por guard.
- Chamadas à API sempre com o token Firebase no header (interceptor).
- Componentes pequenos e testáveis; lógica de dados em serviços (um service por área, base URL no `environment`).

## Invariantes de front (NUNCA violar)

- **As regras de negócio são impostas pela API.** O front confia nos derivados que ela devolve (`effective`, `myShare`, `receivable`, totais) — não recalcular no cliente.
- Toda chamada à API leva o token Firebase (interceptor). Rotas autenticadas protegidas por guard.
- `paid` (eu paguei) ≠ `received` (a pessoa me pagou). A tela de "a receber" mexe só em `received`.
- Lançamento pago/recebido é read-only na UI; para editar, desfazer primeiro. Tratar 409 como "desfaça para editar".
- Mobile-first sempre: navegação por **tab bar inferior**; sem tabelas largas.
- Gráficos simples (lib leve ou SVG); um gráfico por tela basta, sem over-engineering.

## Estrutura de navegação

- Público (sem tab bar): landing (`/`), `/login`, `/register`, `/forgot-password`.
- Autenticado (tab bar + header): Dashboard, Lançamentos, A receber, e **Mais** (`/settings`, agrupa os 4 CRUDs, Compartilhamento + logout).

## Contexto de domínio (resumo)

- Conceito central: cada item (conta/receita) tem um molde que projeta lançamentos mensais com previsto, real e status (pago/recebido).
- Navegação por mês (passado real, presente, futuro previsto).
- Dashboard: saldo do mês, previsto vs real, e painel "quanto cada pessoa me deve".
- Contas compartilhadas: ação em lote para marcar várias como recebidas.

## Documentação (ler sob demanda)

- `docs/estrutura.md` — telas, rotas, serviços, navegação.
- `docs/api.md` — endpoints consumidos e formatos.
- `docs/dominio.md` — conceitos do domínio (resumo; fonte completa é o backend).
