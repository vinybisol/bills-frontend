# Fluxo Git, release e deploy

Este fluxo adapta `docs/fluxo-git.md` do backend ao Firebase Hosting.
Nao existe deploy de development: `develop` e apenas a branch de integracao.
As ADRs de imagens de container do backend nao exigem uso de containers no frontend.

## Sequencia

1. Crie `claude/feat/<nome>` a partir de `develop` e abra PR para `develop`.
   Exija revisao humana, build e testes verdes; use merge commit.
2. Para uma release, abra PR `develop` → `main`, revise o conteudo e aguarde o CI.
   Faca merge commit. Merge em `main` nao publica.
3. Crie uma tag **anotada** `vX.Y.Z` no commit de release de `main` e envie a tag.
   A tag inicia `Release candidate`, que valida a tag, executa testes e gera o
   build de producao como artefato por ate 30 dias. Essa etapa nao publica.
4. Uma pessoa revisa o commit, a tag e o resultado verde do candidato. No Actions,
   execute `Deploy to Firebase Hosting` a partir de `main`, informando a tag e o
   ID numerico da execucao bem-sucedida de `Release candidate`. O workflow verifica
   o candidato e publica exatamente seu artefato, sem reconstruir o app.
5. Se `main` tiver commits ausentes de `develop`, abra PR `main` → `develop` e
   use merge commit. Para hotfix, parta de `main`, abra PR para `main`, crie uma
   nova tag PATCH e faca o mesmo back-merge.

Exemplo de tag, depois do merge do PR de release:

```bash
git fetch origin main --tags
git tag -a v1.2.3 origin/main -m "Release v1.2.3"
git push origin v1.2.3
```

O ID do candidato aparece no fim da URL da execucao do Actions, ou em
`gh run list --workflow release-candidate.yml`. Nao altere ou recrie tags. O
workflow aceita apenas tags anotadas `vX.Y.Z` que apontem para um commit alcancavel
por `main`; ele nao comprova a imutabilidade da tag. A publicacao verifica que o
candidato terminou com sucesso para a mesma tag e commit. Um artefato expirado
impede a publicacao; uma nova execucao do candidato exige nova avaliacao humana.

## Controles e limites

- CI roda em push e PR. O ruleset `Require CI` exige o check `build-and-test`
  do GitHub Actions e branch atualizada para merge em `main` e `develop`.
  O candidato repete os testes antes do build de producao.
- O ruleset `Branch Protection` exige PR, uma aprovacao e merge commit nas duas
  branches, sem bypass configurado; tambem bloqueia exclusao e force-push.
  Essa regra difere do squash de features no backend.
- A publicacao e manual e restrita no workflow a `main`; nao ha aprovacao formal
  do GitHub Environment nem garantia tecnica de revisao por outra pessoa.
- Nao ha ruleset de protecao de tags configurado. A imutabilidade e a autorizacao
  para cria-las dependem de controles operacionais e das permissoes do repositorio.
  Administradores podem alterar as regras e os workflows.
- Os workflows precisam estar em `main` antes da primeira tag do novo fluxo. Ate
  o merge da alteracao em `develop`, o workflow antigo continua publicando pushes
  nessa branch. Mesmo apos o merge em `develop`, o workflow antigo em `main`
  ainda permite deploy manual sem candidato ate a alteracao chegar em `main`;
  nao o execute durante a transicao.
- Nao ha canal de preview: o candidato valida build e testes, nao o comportamento
  real no Hosting. Revise cuidadosamente antes de executar a publicacao manual.
- O repositorio e publico. O build e seu artefato contem a configuracao de cliente
  Firebase e a URL da API; nao inclua neles credenciais privadas. Revise separadamente
  os acessos de escrita, Actions e Firebase.
- O projeto de destino vem do secret `FIREBASE_PROJECT_ID`, que sobrescreve o
  default de `.firebaserc`; confira-o no GitHub/Firebase sem divulgar seu valor.
  A variavel `API_BASE_URL` e os secrets Firebase precisam estar configurados
  antes do candidato; nao os altere entre o candidato e a publicacao.

## Falhas e recuperacao

Uma falha de candidato nao publica; corrija em uma nova versao. O deploy pode
falhar depois de o Firebase receber a publicacao: confira a release ativa no
Firebase Hosting antes de decidir qualquer nova tentativa. Se a falha for
transitoria e o artefato ainda existir, reexecute o mesmo deploy depois da
verificacao. Se precisar alterar codigo ou configuracao versionada, crie nova
release PATCH. Para uma reversao operacional, avalie o rollback pelo historico
do Firebase Hosting e registre o ocorrido; valide compatibilidade com a API,
pois o rollback do frontend nao reverte o backend.
