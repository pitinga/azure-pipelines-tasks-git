# Azure Repos Git - Tasks

Independent MIT-licensed Azure Pipelines extension with eight tasks **exclusively for Azure Repos Git in Azure DevOps Services**, for YAML pipelines and Classic Releases. Node.js 24 task handler.

Operations use Azure DevOps REST API 7.1 and the job OAuth identity. This is not a generic Git CLI extension: it does not install Git or clone repositories and does not support GitHub, GitLab, Bitbucket, TFVC, self-hosted Git servers or Azure DevOps Server.

| Display name | YAML task | Purpose |
| --- | --- | --- |
| Azure Repos Git Tag | `GitTag@1` | Idempotent lightweight tag creation |
| Azure Repos Git Branch | `GitBranch@1` | Remote branch creation on release commits |
| Azure Repos Git Compare | `GitCompare@1` | File/reference comparison |
| Azure Repos Git Changelog | `GitChangelog@1` | Conventional Commit changelog |
| Azure Repos Git Verify | `GitVerify@1` | Tag or branch SHA verification |
| Azure Repos Git Commit Status | `GitCommitStatus@1` | Publish a commit status |
| Azure Repos Git Pull Request | `GitPullRequest@1` | Idempotent pull request creation |
| Azure Repos Git Merge | `GitMerge@1` | Explicit completion of an active PR |

**[Complete input reference: all eight tasks, types, defaults and accepted values](docs/TASK-INPUTS.md).** All YAML task identifiers, GUIDs, publisher and extension ID remain unchanged.

## Requirements

- Azure DevOps Services and Azure Repos Git repositories in the current collection and project.
- Agent >= 4.265.1 with Node24 task handler; local build requires Node.js >= 24.
- Job OAuth token with Git permissions for the requested operation. For Classic Release, enable **Allow scripts to access the OAuth token** on the Agent Job.
- Tasks discover the official collection and Release service endpoints; no manual URL is required.
- In YAML, tasks try to obtain the internal job token automatically. If unavailable, map `SYSTEM_ACCESSTOKEN: $(System.AccessToken)` under the task's env. Never put a PAT in YAML.

## Classic Release: replace Tag Artifacts

Add GitTag@1 to the release environment. Without repositoryId, it queries Build artifacts via the Release API, selects Azure Repos Git repositories and their published commits, and uses tagName or Release.ReleaseName (spaces become hyphens).

- artifactAliases: select aliases; empty selects all Azure Repos Git Build artifacts.
- searchRegex, regexFlags and replacePattern transform the release name.
- dryRun: true validates without creating tags.
- GitBranch@1 also discovers artifacts; its default branch name is release/Release-Name.
- Multiple commits for the same repository fail rather than choosing silently. Select an explicit alias.

## YAML: create and verify a tag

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

Set dryRun to true to simulate; GitVerify requires an existing reference.

## Compare and changelog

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

Map SYSTEM_ACCESSTOKEN explicitly if the internal OAuth token is unavailable. References require explicit syntax: tag:NAME, branch:NAME, refs/tags/NAME, refs/heads/NAME or a full SHA.

## Pull request and merge

```yaml
- task: GitPullRequest@1
  inputs:
    sourceBranch: 'release/1.2.3'
    targetBranch: 'main'
    title: 'Release 1.2.3'
    draft: true
    dryRun: true

# In a separate approved job after reviewing the PR:
- task: GitMerge@1
  inputs:
    sourceBranch: 'release/1.2.3'
    targetBranch: 'main'
    mergeStrategy: 'noFastForward'
    confirmMerge: true
    dryRun: true # Set false only after approval.
```

GitMerge requires exactly one active PR for the source and target. Set confirmMerge: true and dryRun: false only for authorized completion. The task uses the Pull Requests API, never performs a local merge, bypasses policies or deletes the source branch. Completion may be asynchronous; verify final status in Azure DevOps.

## Authentication, security and limitations

- No credentials are printed intentionally. API requests use only the job bearer token, not a fixed PAT.
- Grant only relevant Read/Contribute, Create tag, Create branch and Contribute to pull requests permissions to the Build Service identity.
- Manual repositoryId and commitSha are optional but must be supplied together.
- Classic Release compare, verify, changelog and PR operations require an unambiguous repository selection. Use artifactAliases to select a build artifact.
- Automatic discovery supports only Build artifacts with repository.type=TfsGit in the current project.
- Tags are lightweight, not annotated or signed.
- Changelog resolves branch and tag references to immutable commit SHAs, gets aheadCount from diffs/commits and fetches target history independently via GET /commits (the compareVersion filter returned empty results in tested Azure Repos cases). It limits output to maxCommits, groups feat: and fix: commits, puts others in Other and fails on incomplete or inconsistent history. Full pagination is not supported.
- Compare limits results to maxChanges and marks truncation.
- Compare and changelog protect existing reports: overwrite: true permits replacing only an independent regular file. Symbolic and hard links are refused. Report publication is atomic.
- Tasks do not perform checkout, local merge or force-push. Pipelines may perform checkout separately.
- All eight tasks retain major @1 and public identifiers.
- Prior validation covered tags/branches, SHA verification, compare, multi-commit changelog, status, idempotent PR, real test-branch merge and automatic Classic Release Build discovery.

## Pipeline variables

The task-generated variables retain their existing names:

| Task | Variable |
| --- | --- |
| GitTag | GitTagName |
| GitBranch | GitBranchName |
| GitVerify | GitVerifiedSha |
| GitCompare | GitCompareAheadCount |
| GitChangelog | GitChangelogCount |
| GitPullRequest | GitPullRequestId (when created and returned) |

These are job variables, not a new output contract. See the [input reference](docs/TASK-INPUTS.md) for each task.

## Development, releases and publication

```powershell
npm test
npm run build
npm run package:vsix
```

Node Test Runner requires no runtime dependencies. Build prepares eight isolated task packages and 128px PNG icons. CI validates Node 24, task identities, manifests, Marketplace assets, MIT license and VSIX integrity.

Tasks display REST API, Node.js and Azure Pipelines agent versions in a standardized banner. No Git executable is required.

Increase the extension version for changes to shipped content and task versions for task code or metadata changes. Following approved main CI, the [GitHub Release workflow](.github/workflows/github-release.yml) verifies the VSIX and creates a stable release with an immutable tag and package. Existing releases are preserved.

Marketplace publication is manual and independent of GitHub Releases using Trusted Publishing (OIDC), with no permanent PAT. publish-oidc is the default; oidc-probe is read-only diagnostic mode. The verified release VSIX is reused without rebuilding. The public manifest setting alone does not publish the extension.

[Publication guide](docs/PUBLISHING.md) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md)

## Links

- [GitHub Releases](https://github.com/pitinga/azure-pipelines-tasks-git/releases)
- [Marketplace listing](https://marketplace.visualstudio.com/items?itemName=pitinga.azure-pipelines-tasks-git)
- [REST API: Update refs](https://learn.microsoft.com/en-us/rest/api/azure/devops/git/refs/update-refs?view=azure-devops-rest-7.1)
- [REST API: Create pull request](https://learn.microsoft.com/en-us/rest/api/azure/devops/git/pull-requests/create?view=azure-devops-rest-7.1)
- [Classic Release variables](https://learn.microsoft.com/en-us/azure/devops/pipelines/release/variables?view=azure-devops)
- [Issue tracker](https://github.com/pitinga/azure-pipelines-tasks-git/issues)

MIT License; copyright of the repository author. Independently maintained, not affiliated with the historical extension.

## Explore more extensions by pitinga

Other independent tools for Azure Pipelines:

| Category | Extension | Purpose | Links |
| --- | --- | --- | --- |
| Security | Trivy - Installer & Scanner | Scan container images and other supported targets. | [Marketplace](https://marketplace.visualstudio.com/items?itemName=pitinga.azure-pipelines-tasks-trivy) · [GitHub](https://github.com/pitinga/azure-pipelines-tasks-trivy) |
| Security | Grype - Installer & Scanner | Vulnerability scanning and Syft for SBOM workflows. | [Marketplace](https://marketplace.visualstudio.com/items?itemName=pitinga.azure-pipelines-tasks-grype) · [GitHub](https://github.com/pitinga/azure-pipelines-tasks-grype) |
| Security | Vulnerability Reports & Quality Gates | Consolidated reports, deduplication and fix-aware quality gates. | [Marketplace](https://marketplace.visualstudio.com/items?itemName=pitinga.pitinga-vulnerability-report-tasks) · [GitHub](https://github.com/pitinga/azure-pipelines-tasks-vulnerability-reports) |
| Database | Database Migration Tasks for Flyway OSS | Install, execute and audit Flyway OSS migrations. | [Marketplace](https://marketplace.visualstudio.com/items?itemName=pitinga.pitinga-database-migration-tasks) · [GitHub](https://github.com/pitinga/azure-pipelines-tasks-flyway) |

Each extension can be installed and used independently.

[Complete extension catalog](https://github.com/pitinga/azure-pipelines-tasks-vulnerability-reports/blob/main/docs/EXTENSIONS.md) · [View all Marketplace extensions](https://marketplace.visualstudio.com/publishers/pitinga) · [GitHub projects](https://github.com/pitinga)

GitPullRequest reconciles an uncertain create response by reading the active PR for the exact source and target. It never retries the write, rejects ambiguous matches, and emits the confirmed PR ID for existing as well as newly created PRs. GitCompare uses the Azure Repos `allChangesIncluded` response field when available; if the service omits completeness metadata, a full page remains conservatively marked truncated.
