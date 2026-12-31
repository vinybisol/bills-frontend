[![CI](https://github.com/vinybisol/bills-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/vinybisol/bills-frontend/actions/workflows/ci.yml)

# Orçamento Pessoal — Frontend

Aplicação Angular mobile-first para orçamento pessoal, com autenticação Firebase e
API .NET. As regras do repositório estão em [`CLAUDE.md`](./CLAUDE.md).

## Arquitetura e navegação

- Componentes standalone com carregamento sob demanda; estado reativo com signals.
- Firebase Auth gerencia a sessão. O interceptor adiciona o ID token às requisições
  quando há usuário autenticado; a API valida o token e aplica as regras de negócio.
- Tema claro, escuro ou conforme o sistema, com tokens em `src/styles.scss`.
- Área autenticada com cabeçalho e barra de navegação inferior.
- Testes unitários com Vitest pelo Angular CLI.

| Área | Rotas |
|---|---|
| Pública | `/`, `/login`, `/register`, `/forgot-password` |
| Compartilhada, sem autenticação obrigatória | `/shared/receivables/:token` |
| Autenticada | `/dashboard`, `/dashboard/year`, `/entries`, `/receivables`, `/receivables/history` |
| Mais | `/settings`, `/settings/categories`, `/settings/people`, `/settings/incomes`, `/settings/bills`, `/settings/bills/history`, `/settings/receivables/shared` |

O código de autenticação, tema e API fica em `src/app/core`; as telas ficam em
`src/app/features`, o layout autenticado em `src/app/shell` e utilitários
compartilhados em `src/app/shared`. Veja [`docs/estrutura.md`](./docs/estrutura.md)
para detalhes de telas e serviços.

## Setup local

O CI usa **Node 22.24.0**. O projeto declara `npm@11.13.0` em `package.json`.

```bash
npm ci
cp src/environments/environment.development.example.ts src/environments/environment.development.ts
```

Edite `src/environments/environment.development.ts` com a URL base da API e a
configuração do Firebase Web App (`apiKey`, `authDomain`, `projectId`, `appId`).
Esse arquivo é ignorado pelo Git e é usado pelo servidor local e pelos testes.
Habilite o provedor de e-mail/senha no Firebase Authentication para usar o login.

```bash
npm start
```

Acesse `http://localhost:4200`. O arquivo versionado `environment.ts` contém
valores vazios; um build de produção local com esses valores exibe uma mensagem
de erro e não inicia o aplicativo. Não versione credenciais privadas.

## Comandos

| Comando | Resultado |
|---|---|
| `npm start` | Servidor local com configuração de desenvolvimento |
| `npm run build` | Build de produção em `dist/bills-frontend/browser` |
| `npx ng test --watch=false` | Executa os testes unitários uma vez |
| `npm test -- --watch` | Executa os testes em modo de observação |
| `node --test .github/scripts/*.test.mjs` | Testa os scripts de validação de release |

## CI e configuração de entrega

O CI executa instalação, testes dos scripts de release, build e testes unitários.
O fluxo e as instruções operacionais estão em
[`docs/fluxo-git.md`](./docs/fluxo-git.md).

Para gerar `environment.ts` antes do build de release, o GitHub Actions usa as variáveis
`FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_PROJECT_ID`,
`FIREBASE_APP_ID` e `API_BASE_URL`. O deploy usa a variável `FIREBASE_PROJECT_ID`
e o secret `FIREBASE_SERVICE_ACCOUNT`. A configuração de cliente Firebase e a URL
da API ficam visíveis no aplicativo distribuído; não inclua credenciais privadas nelas.

Na inicialização, o aplicativo verifica os campos obrigatórios do Firebase e a URL
HTTP/HTTPS da API. Se estiverem ausentes ou inválidos, exibe uma mensagem sem
valores e não inicia o Angular. O build e os testes do candidato não validam a
configuração efetiva: valores ausentes ou inválidos podem passar pelo build, e uma
execução verde não garante que o aplicativo iniciará.
A configuração é incorporada ao bundle; para alterá-la, é necessário gerar outro
candidato. O deploy publica o artefato do candidato sem reconstruí-lo.

Para verificar o candidato antes do deploy, baixe o artefato dessa execução no
GitHub Actions, extraia-o e sirva a pasta extraída localmente por HTTP, por exemplo
com `python -m http.server 8080`. Abra `http://localhost:8080/` e confirme que a
aplicação inicia sem a mensagem de configuração inválida. A configuração aponta
para os serviços reais: evite ações que alterem dados. Verificar login ou API
localmente pode exigir domínio autorizado no Firebase e CORS na API; essa
verificação não substitui um preview no Hosting nem garante conectividade em produção.
