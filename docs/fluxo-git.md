# Fluxo Git, release e deploy

Este fluxo adapta `docs/fluxo-git.md` do backend ao Firebase Hosting.
Nao existe deploy de development: `develop` e apenas a branch de integracao.
As ADRs de imagens de container do backend nao exigem uso de containers no frontend.

## Sequencia

1. Atualize `develop`, crie `feature/<nome>` a partir dela e abra PR para
   `develop`. Use nome descritivo em kebab-case; exija revisao humana, build e
   testes verdes; prefira squash.
2. Para uma release, abra PR `develop` → `main`, revise o conteudo e aguarde o CI.
   Faca merge commit. Merge em `main` nao publica.
3. Crie uma tag **anotada** `vX.Y.Z` no commit de release de `main` e envie a tag.
   A tag inicia `Release candidate`, que valida a tag, executa testes e gera o
   build de producao como artefato por ate 30 dias. Essa etapa nao publica.
4. Uma pessoa revisa o commit, a tag e o resultado verde do candidato. No Actions,
   execute `Deploy to Firebase Hosting` a partir de `main`, informando a tag e o
   ID numerico da execucao bem-sucedida de `Release candidate`. O workflow verifica
   o candidato e publica exatamente seu artefato, sem reconstruir o app.
5. Apos deploy bem-sucedido, `Back-merge` abre PR `main` → `develop` se necessario.
   Revise, aguarde o CI e use merge commit. Para hotfix, parta de `main`, abra PR
   para `main`, crie uma nova tag PATCH e faca o mesmo back-merge.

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

- CI roda em push e PR, mas atualmente nao e exigido pelos rulesets de `main` e
  `develop`. A configuracao de checks obrigatorios sera tratada na issue #79.
  O candidato repete os testes antes do build de producao.
- Os rulesets exigem PR e bloqueiam exclusao e force-push nas duas branches;
  `main` aceita apenas merge commit e `develop` aceita squash ou merge commit.
  Nao ha numero minimo de aprovacoes humanas configurado; revisao humana e uma
  exigencia operacional ate a revisao dos controles.
- A publicacao e manual e restrita no workflow a `main`; nao ha aprovacao formal
  do GitHub Environment nem garantia tecnica de revisao por outra pessoa.
- Os rulesets `Release tags immutable` e `Release tags creation` protegem tags
  `v*` contra alteracao e exclusao e restringem sua criacao. Administradores
  ainda podem alterar as regras e os workflows.
- Nao ha canal de preview: o candidato valida build e testes, nao o comportamento
  real no Hosting nem a configuracao efetiva. Uma configuracao ausente ou invalida
  pode passar pelo build e sera verificada na inicializacao. Verifique o artefato
  localmente como descrito no README e revise antes da publicacao manual.
- O repositorio e publico. O build e seu artefato contem a configuracao de cliente
  Firebase e a URL da API; nao inclua neles credenciais privadas. Revise separadamente
  os acessos de escrita, Actions e Firebase.
- O projeto de destino vem da variavel `FIREBASE_PROJECT_ID`, que sobrescreve o
  default de `.firebaserc`; o responsavel confirmou que o deploy de `v0.0.3` foi
  para producao. As variaveis `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`,
  `FIREBASE_PROJECT_ID`, `FIREBASE_APP_ID` e `API_BASE_URL` precisam estar
  configuradas antes do candidato; o deploy tambem exige o secret
  `FIREBASE_SERVICE_ACCOUNT`. A configuracao e incorporada ao bundle: altera-la
  exige gerar outro candidato. Mantenha o projeto do deploy consistente com o do candidato.

## Back-merge automatico

O workflow abre o PR, mas nunca faz merge. Para que o PR dispare CI, instale um
GitHub App neste repositorio com permissoes **Contents: Read** e **Pull requests:
Read and write** e configure:

- variavel `BACKMERGE_APP_CLIENT_ID`: Client ID do App;
- secret `BACKMERGE_APP_PRIVATE_KEY`: chave privada do App.

O workflow precisa estar em `main` para ser iniciado apos o deploy. Para recuperar
um back-merge anterior ou uma falha, execute `Back-merge` manualmente em `main`;
se o App nao estiver configurado, abra o PR `main` → `develop` manualmente.
Um PR existente nao sera duplicado.

## Falhas e recuperacao

Uma falha de candidato nao publica; corrija em uma nova versao. O deploy pode
falhar depois de o Firebase receber a publicacao: confira a release ativa no
Firebase Hosting antes de decidir qualquer nova tentativa. Se a falha for
transitoria e o artefato ainda existir, reexecute o mesmo deploy depois da
verificacao. Se precisar alterar codigo ou configuracao versionada, crie nova
release PATCH. Para uma reversao operacional, avalie o rollback pelo historico
do Firebase Hosting e registre o ocorrido; valide compatibilidade com a API,
pois o rollback do frontend nao reverte o backend.
