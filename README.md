[![CI](https://github.com/vinybisol/bills-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/vinybisol/bills-frontend/actions/workflows/ci.yml)

# Orçamento Pessoal — Frontend

App web **mobile-first** de orçamento pessoal (Angular 22 + Firebase Auth, deploy no
Firebase Hosting). As regras de trabalho do repositório estão em [`CLAUDE.md`](./CLAUDE.md).

## Stack

- **Angular 22** — standalone, signals, zoneless, control flow novo (`@if`/`@for`).
- **Firebase Auth** (e-mail/senha) — login no front; o ID token vai no header
  `Authorization: Bearer <token>` e a API valida.
- **Vitest** — runner de testes unitários (padrão do Angular 22).
- **Firebase Hosting** — release por tag e deploy manual em produção; sem deploy de `develop`.

## Arquitetura

```
src/
  environments/
    environment.ts                 # base/prod (placeholders, SEM segredos — versionado)
    environment.types.ts           # interfaces compartilhadas
    environment.development.ts      # valores locais reais (git-ignored)
    environment.development.example.ts
  app/
    core/
      firebase/firebase.tokens.ts  # FIREBASE_AUTH (InjectionToken<Auth>) — mockável em testes
      auth/   auth.service.ts       # signIn/signOut, user signal, getIdToken, ready
              auth.guard.ts         # CanActivateFn → redireciona p/ /login
      api/    api.service.ts        # getHealth() tipado
              auth.interceptor.ts   # injeta o Bearer token em toda request
    features/
      login/                        # form reativo e-mail/senha
      home/                         # rota protegida; consome /health e mostra app_user.id
    app.config.ts                   # zoneless + router + httpClient(authInterceptor)
    app.routes.ts                   # '' → login | 'home' (authGuard)
```

**Cadeia de autenticação:** login (`AuthService.signIn`) → `authGuard` libera `/home` →
`HomeComponent` chama `ApiService.getHealth()` → `authInterceptor` anexa o ID token →
a API responde e exibimos `app_user.id`.

## Setup local

> Pré-requisito: **Node 22.22.3+** (ou outra versão compatível com Angular 22).

```bash
npm install
cp src/environments/environment.development.example.ts src/environments/environment.development.ts
# edite environment.development.ts com a config do seu Firebase Web App + a URL da API
npm start            # ng serve → http://localhost:4200
```

### Criar o projeto Firebase (uma vez)

1. No [Firebase Console](https://console.firebase.google.com/): crie um projeto e um
   **Web App**; copie a config (`apiKey`, `authDomain`, `projectId`, `appId`).
2. **Authentication → Sign-in method →** habilite **E-mail/senha**.
3. **Authentication → Users →** crie um usuário de teste.
4. Cole a config (+ `apiBaseUrl`) em `environment.development.ts`.

## Comandos

| Comando | O quê |
|---|---|
| `npm start` | dev server (`ng serve`) |
| `npm run build` | build de produção em `dist/bills-frontend/browser` |
| `npm test` | testes em modo watch |
| `npx ng test --watch=false` | rodar a suíte uma vez (igual ao CI) |

## CI/CD (GitHub Actions)

- **`.github/workflows/ci.yml`** — em todo push/PR: `npm ci` → build → testes.
- **`.github/workflows/release-candidate.yml`** — em tag `v*`: valida a release,
  roda testes e gera o build de produção, sem publicar.
- **`.github/workflows/deploy.yml`** — execução manual em `main`: valida o candidato
  e publica seu artefato no Firebase Hosting.

O procedimento, as verificações humanas e as limitações estão em
[`docs/fluxo-git.md`](./docs/fluxo-git.md).

### Secrets necessários no repositório (Settings → Secrets → Actions)

| Secret | Origem |
|---|---|
| `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_PROJECT_ID`, `FIREBASE_APP_ID` | config do Web App |
| `FIREBASE_SERVICE_ACCOUNT` | JSON de service account com permissão de deploy no Hosting |

Configure também a variável de Actions `API_BASE_URL` com a URL base da API.
O secret `FIREBASE_PROJECT_ID` seleciona o projeto do deploy, independentemente do
default em [`.firebaserc`](./.firebaserc).
