# Azure Repos Git - Tasks

Extensão para Azure Pipelines com oito tasks **exclusivas do Azure Repos Git no Azure DevOps Services**, em pipelines YAML e Classic Releases. Implementação independente, com licença MIT e executor Node.js 24.

As operações são executadas remotamente pela REST API do Azure DevOps 7.1, usando a identidade OAuth do job. Não é uma extensão Git CLI genérica: não instala Git, não clona repositórios e não oferece suporte a GitHub, GitLab, Bitbucket, TFVC, servidores Git próprios ou Azure DevOps Server.

Os nomes de exibição explicitam esse escopo, sem alterar GUIDs, identificadores YAML ou parâmetros. Consulte as [releases do GitHub](https://github.com/pitinga/azure-pipelines-tasks-git/releases) e a [listagem no Marketplace](https://marketplace.visualstudio.com/items?itemName=pitinga.azure-pipelines-tasks-git) para distinguir as versões disponibilizadas em cada canal.

| Nome de exibição | Task YAML | Propósito | Inputs principais |
| --- | --- | --- | --- |
| Azure Repos Git Tag | `GitTag@1` | Criação de tags leves e idempotentes | `tagName`, `searchRegex`, `artifactAliases`, `dryRun` |
| Azure Repos Git Branch | `GitBranch@1` | Criação de branches nos commits da release | `branchName`, `artifactAliases`, `dryRun` |
| Azure Repos Git Compare | `GitCompare@1` | Diff de arquivos/ref entre versões | `baseVersion`, `targetVersion`, `format`, `outputFile` |
| Azure Repos Git Changelog | `GitChangelog@1` | Changelog por Conventional Commits | `baseVersion`, `targetVersion`, `outputFile` |
| Azure Repos Git Verify | `GitVerify@1` | Validação SHA de tag ou branch | `refName`, `refType`, `expectedSha` |
| Azure Repos Git Commit Status | `GitCommitStatus@1` | Status no commit Azure Repos | `statusName`, `state`, `statusGenre`, `targetUrl` |
| Azure Repos Git Pull Request | `GitPullRequest@1` | PR automático sem duplicar existente | `sourceBranch`, `targetBranch`, `title`, `draft`, `reviewers` |
| Azure Repos Git Merge | `GitMerge@1` | Conclusão explícita de PR ativo | `sourceBranch`, `targetBranch`, `mergeStrategy`, `confirmMerge` |

## Requisitos

- Azure DevOps Services (cloud) e repositórios **Azure Repos Git**. As operações são restritas à coleção e ao projeto Azure DevOps utilizados pela task.
- Agent **>= 4.265.1** com executor **Node24**. Build local Node.js **>= 24**.
- `System.AccessToken` com permissões Git do Build Service para cada operação.
- Em Classic Release, habilitar **Allow scripts to access the OAuth token** no Agent Job. A task usa o endereço de coleção oficial para Git/Build e o endpoint de Releases para identificar os artefatos; nenhuma URL precisa ser informada manualmente.
- Em YAML, as tasks tentam obter o token OAuth do job automaticamente. Se o agente não expuser a credencial interna, mapeie `env: SYSTEM_ACCESSTOKEN: $(System.AccessToken)`. Nunca coloque PAT no YAML.

## Exemplo 1 — Classic Release: substituir Tag Artifacts

Coloque `GitTag@1` no ambiente da release. Sem `repositoryId`, a task usa a API de Releases para consultar artefatos `Build`, encontra os repositórios TfsGit e os commits publicados. Aplica `tagName` ou usa `Release.ReleaseName` (espaços viram hífens).

- `artifactAliases`: lista de aliases; deixe vazio para todos os artefatos Build de Azure Repos Git.
- `searchRegex`, `regexFlags`, `replacePattern`: transformação regex sobre o nome da release.
- `dryRun: true`: consultar e validar sem criar tags.
- `GitBranch@1` também descobre artefatos; nome padrão: `release/Release-Name`.
- **Múltiplas versões do mesmo repositório na mesma release:** a task falha por segurança. Informe um alias específico.

## Exemplo 2 — YAML: tag e verificação

```yaml
steps:
- task: GitTag@1
  displayName: 'Azure Repos Git | Create release tag'
  inputs:
    tagName: 'v1.2.3'
    dryRun: false

- task: GitVerify@1
  displayName: 'Azure Repos Git | Verify approved commit'
  inputs:
    refName: 'v1.2.3'
    expectedSha: '$(Build.SourceVersion)'
```

Para simular antes da execução real, altere temporariamente `dryRun: true`. `GitVerify` exige uma tag já existente.

## Exemplo 3 — GitCompare e GitChangelog

```yaml
- task: GitCompare@1
  inputs:
    baseVersion: 'tag:v1.2.2'
    targetVersion: 'tag:v1.2.3'
    format: 'markdown'
    outputFile: '$(Build.ArtifactStagingDirectory)/compare.md'
- task: GitChangelog@1
  inputs:
    baseVersion: 'tag:v1.2.2'
    targetVersion: 'tag:v1.2.3'
    outputFile: '$(Build.ArtifactStagingDirectory)/CHANGELOG.md'
- task: PublishPipelineArtifact@1
  condition: always()
  inputs:
    targetPath: '$(Build.ArtifactStagingDirectory)'
    artifact: 'git-reports'
```

O token interno costuma dispensar `env: SYSTEM_ACCESSTOKEN` nas tasks Azure Repos Git; quando indisponível, mapeie essa variável explicitamente como descrito nos requisitos.

Versões precisam de sintaxe explícita: `tag:NOME`, `branch:NOME`, `refs/tags/NOME`, `refs/heads/NOME` ou SHA completo.

## Exemplo 4 — Pull Request e Merge

```yaml
- task: GitPullRequest@1
  inputs:
    sourceBranch: 'release/1.2.3'
    targetBranch: 'main'
    title: 'Release 1.2.3'
    draft: true
    dryRun: true

# Em um job de aprovação separado, depois de aprovar o PR:
- task: GitMerge@1
  inputs:
    sourceBranch: 'release/1.2.3'
    targetBranch: 'main'
    mergeStrategy: 'noFastForward'
    confirmMerge: true
    dryRun: true  # Altere para false apenas após aprovar o PR
```

**GitMerge requer exatamente um PR ativo** para origem e destino. No exemplo acima, `dryRun: true` simula o merge. Para concluir um PR autorizado, defina `confirmMerge: true` e `dryRun: false`. Não realiza merge Git local, não ignora políticas e não exclui a branch de origem. Uma requisição de conclusão pode ser processada de forma assíncrona; verifique o status final do PR no Azure DevOps.

## Autenticação, segurança e limitações

- Nenhuma credencial é impressa. As APIs usam somente Bearer do token do job, não um PAT fixo.
- Permissões: Read/Contribute, Create tag, Create branch, Contribute to pull requests, conforme a operação. Permissões do Build Service variam por projeto.
- `repositoryId` e `commitSha` são **opcionais, mas devem ser preenchidos juntos** para seleção manual. Isso evita repos/SHAs implícitos incorretos.
- Em Classic Release, `GitCompare`, `GitVerify`, `GitChangelog` e operações de PR/merge exigem uma seleção sem ambiguidades. Use `artifactAliases` para selecionar um artefato de build por vez.
- **Apenas artefatos de tipo Build com repository.type=TfsGit** são descobertos automaticamente na Release. Artefatos de outros provedores ou projetos não são suportados pela descoberta automática.
- GitTag cria **lightweight tags**, não annotated/signed tags.
- O changelog usa o indicador `aheadCount` de `diffs/commits` e consulta o histórico do destino separadamente por `GET /commits`, evitando a comparação com filtro que retornava lista vazia no Azure Repos. Limita a `maxCommits`; agrupa `feat:` e `fix:` e coloca os demais em Other. Uma lista incompleta gera erro; a paginação completa ainda não é suportada.
- O compare limita resultados a `maxChanges` e inclui indicadores de truncamento.
- As tasks não executam checkout, merge local nem force-push; GitMerge usa a API de Pull Requests para respeitar branch policies. Um pipeline pode fazer checkout normalmente em etapas separadas.
- Todas as tasks continuam usando **@1**. Os nomes de exibição não alteram os identificadores YAML, GUIDs ou contratos existentes.
- A homologação abrangeu tag/branch, verificação de SHA, GitCompare, GitChangelog com múltiplos commits, commit status, PR idempotente, merge real entre branches de teste e identificação automática de Build em Classic Release.
- Para cada atualização do Marketplace, incremente a versão da extensão; para qualquer alteração de código da task, incremente também sua versão no `task.json`.

## Desenvolvimento e testes

```powershell
npm test
npm run build
npm run package:vsix
```

`npm test` usa Node Test Runner, sem dependências runtime. Build copia o código para 8 packages isolados e gera ícones PNG de 128px. O GitHub Actions verifica as oito tasks, os recursos do Marketplace e produz o VSIX como artifact.

### Publicação no Marketplace

O manifesto está preparado com `public: true`, mas essa alteração não torna a extensão automaticamente pública: é necessário fazer o upload autenticado do VSIX no Marketplace. Consulte [o guia de publicação](docs/PUBLICACAO.md).

### Links

- [API de atualização de refs](https://learn.microsoft.com/en-us/rest/api/azure/devops/git/refs/update-refs?view=azure-devops-rest-7.1)
- [API de Pull Requests](https://learn.microsoft.com/en-us/rest/api/azure/devops/git/pull-requests/create?view=azure-devops-rest-7.1)
- [Classic Release artifacts](https://learn.microsoft.com/en-us/azure/devops/pipelines/release/variables?view=azure-devops)
- [Reportar problemas](https://github.com/pitinga/azure-pipelines-tasks-git/issues)

MIT License; copyright do autor do repositório. Projeto independente da extensão histórica.

## Build, releases e publicação

- O CI verifica as tasks com Node.js 24 e valida o VSIX, inclusive a licença MIT.
- GitCompare e GitChangelog protegem arquivos de relatório existentes: `overwrite: true` permite substituir somente um arquivo regular independente. Links simbólicos e hard links são recusados; a publicação do relatório é atômica.
- As tasks exibem a versão da REST API, do Node.js e do agente Azure Pipelines em um banner padronizado. Não há caminho ou versão de Git CLI, pois nenhum executável Git é necessário.
- Após CI aprovado na `main`, o workflow [GitHub Release](.github/workflows/github-release.yml) valida o VSIX, publica uma release não preliminar com tag imutável e anexa o pacote. Reexecuções preservam releases existentes.
- A publicação no Marketplace é manual e independente da GitHub Release, por Trusted Publishing (OIDC), sem PAT permanente. O modo `publish-oidc` é o padrão; `oidc-probe` é diagnóstico somente leitura. O VSIX aprovado é reutilizado com verificação de SHA-256 e proveniência, sem rebuild.
- O histórico de versões está em [CHANGELOG.md](CHANGELOG.md). O procedimento está em [docs/PUBLICACAO.md](docs/PUBLICACAO.md).
