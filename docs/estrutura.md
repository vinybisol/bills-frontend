# Estrutura do Frontend

App Angular mobile-first. Auth via Firebase; API .NET consome o token.

## Layouts
- **Público** (sem tab bar): landing, login, criar conta, reset de senha e a página compartilhada `/shared/receivables/:token` (sem guard; abre logado ou não).
- **Autenticado** (tab bar inferior + header com nome do usuário): todo o resto. Guard redireciona para login sem sessão.

## Navegação (tab bar inferior)
- **Dashboard** — resumo do mês; acesso à visão de ano.
- **Lançamentos** — tela mensal (navegação ‹/›, gerar ano, pago/recebido, avulso, recalcular).
- **A receber** — painel por pessoa + lote; acesso ao histórico por pessoa.
- **Mais** — Categorias, Pessoas, Receitas, Contas (CRUDs), Compartilhamento (links de acesso), seletor de Tema (Claro/Escuro/Sistema) + Logout.

## Rotas (reais, em `src/app/app.routes.ts`)
```
público:        /  (landing), /login, /register, /forgot-password
autenticado:    /dashboard, /dashboard/year
                /entries
                /receivables, /receivables/history
                /settings (menu Mais)
                /settings/categories, /settings/people, /settings/incomes, /settings/bills
                /settings/bills/history
                /settings/receivables/shared (Compartilhamento)
```
Todas lazy-loaded (standalone components). Área pública com `guestGuard`; autenticada com `authGuard` dentro do `AuthShellComponent`.

## Telas por etapa (referência)
- **1** Login: landing, login, criar conta, reset. Consome `GET /me`.
- **2** CRUDs: categorias, pessoas, receitas, contas (UX de split: 100%/50%/0%, exige pessoa se <100%).
- **3** Lançamentos: mês+navegação; gerar ano; marcar pago/recebido+valor real (imutabilidade); avulso; recalcular.
- **4** Dashboards mês/ano (gráfico simples, por categoria); A receber painel/lote; histórico por pessoa.
- **5** Histórico de conta (evolução, variação, gráfico) — acessível da lista de contas.
- **6** Compartilhamento (`SharedLinkComponent`): gera link de acesso somente leitura para uma pessoa ver o que deve (expiração opcional), lista os links (com `personName` vindo da API) e revoga com confirmação. O link completo (`<origem>/shared/receivables/<token>`) só é exibido uma vez, logo após a criação (botão Copiar).
- Página compartilhada (`SharedReceivablesComponent`, `/shared/receivables/:token`): somente leitura, mostra as pendências do mês corrente da pessoa do link (totais vindos da API). Mensagens específicas para link inválido (400/404) e expirado/revogado (403); "Tentar novamente" só em falhas inesperadas.

## Serviços (padrão)
- Um service por área (`EntriesService`, `DashboardService`, `ReceivablesService`, `BillHistoryService`, `SharedLinkService`, CRUDs...).
- Todos usam o interceptor de auth (token no header). Base URL no `environment`.

## Princípios de UI
- Confiar nos derivados/totais da API; não recalcular.
- Estados loading/erro/vazio em toda tela.
- Pago/recebido = read-only; editar exige desfazer (tratar 409).
- Mobile-first: cards empilhados, toque confortável, gráficos responsivos.

## Tema (claro/escuro)
- `ThemeService` (`src/app/core/theme/theme.service.ts`) guarda a preferência (`light` | `dark` | `system`) no `localStorage` (chave `theme-preference`; padrão `system`, que segue o `prefers-color-scheme` do SO e reage a mudanças).
- O tema aplicado vira o atributo `data-theme="light|dark"` no `<html>` e atualiza a `meta[name="theme-color"]`. Um script inline no `index.html` aplica o tema salvo antes do Angular subir (evita “flash” claro); o service é instanciado via `provideAppInitializer`.
- Cores são **tokens CSS** em `src/styles.scss` (`:root` = claro, `:root[data-theme='dark']` = escuro): `--color-bg`, `--color-surface`, `--color-surface-alt`, `--color-text`, `--color-muted`, `--color-border`, `--color-primary`, `--color-primary-contrast` (texto sobre qualquer fundo de destaque), `--color-danger|warning|success|info|accent` com variantes `-soft`/`-hover`, `--color-skeleton*`, `--color-overlay`, `--color-card-shadow` e `--color-balance-negative`.
- **Regra:** componentes não usam cores fixas (hex/rgb) — sempre `var(--color-*)`. Nova cor = novo token nos dois temas.
- O seletor fica na tela **Mais** (`/settings`).
