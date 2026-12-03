# Complete task input reference

All defaults below are task defaults. Empty values preserve discovery behavior where documented. Inputs with a default can be omitted. The tasks use the job OAuth identity and Azure Repos Git REST APIs only.

## GitTag@1

Create lightweight Azure Repos Git tags on build or Classic Release artifact commits without overwriting existing references.

| Input | Type | Required | Task default | Description |
| --- | --- | --- | --- | --- |
| `repositoryId` | `string` | No | `''` | When provided, also specify commitSha. Otherwise use the build or Classic Release artifacts. |
| `commitSha` | `string` | No | `''` | 40-character Git SHA; use together with repositoryId. |
| `artifactAliases` | `multiLine` | No | `''` | Comma, semicolon or newline-separated aliases. Empty selects all Azure Repos Git Build artifacts; disambiguate multiple commits in the same repository. |
| `tagName` | `string` | No | `''` | Example: v1.2.3. Empty uses Release.ReleaseName or Build.BuildNumber. |
| `searchRegex` | `string` | No | `''` | Optional regular expression applied to the release/build name. |
| `regexFlags` | `string` | No | `g` | Flags for the regular expression. |
| `replacePattern` | `string` | No | `''` | Replacement pattern for the regular expression. |
| `dryRun` | `boolean` | No | `false` | Validate and simulate without making remote changes. |

## GitBranch@1

Create remote Azure Repos Git branches with release traceability.

| Input | Type | Required | Task default | Description |
| --- | --- | --- | --- | --- |
| `repositoryId` | `string` | No | `''` | When provided, also specify commitSha. Otherwise use the build or Classic Release artifacts. |
| `commitSha` | `string` | No | `''` | 40-character Git SHA; use together with repositoryId. |
| `artifactAliases` | `multiLine` | No | `''` | Comma, semicolon or newline-separated aliases. Empty selects all Azure Repos Git Build artifacts; disambiguate multiple commits in the same repository. |
| `branchName` | `string` | No | `''` | Remote branch to create. Empty uses release/NAME derived from release or build name. |
| `searchRegex` | `string` | No | `''` | Optional regular expression applied to the release/build name. |
| `regexFlags` | `string` | No | `g` | Flags for the regular expression. |
| `replacePattern` | `string` | No | `''` | Replacement pattern for the regular expression. |
| `dryRun` | `boolean` | No | `false` | Validate and simulate without making remote changes. |

## GitCompare@1

Compare Azure Repos Git commits, branches or tags and generate JSON or Markdown reports.

| Input | Type | Required | Task default | Description |
| --- | --- | --- | --- | --- |
| `repositoryId` | `string` | No | `''` | When provided, also specify commitSha. Otherwise use the build or Classic Release artifacts. |
| `commitSha` | `string` | No | `''` | 40-character Git SHA; use together with repositoryId. |
| `artifactAliases` | `multiLine` | No | `''` | Comma, semicolon or newline-separated aliases. Empty selects all Azure Repos Git Build artifacts; disambiguate multiple commits in the same repository. |
| `baseVersion` | `string` | Yes | `''` | Explicit base reference: tag:NAME, branch:NAME, refs/tags/NAME, refs/heads/NAME or full SHA. |
| `targetVersion` | `string` | No | `''` | Explicit target reference or the discovered build/release commit when empty. |
| `format` | `pickList` | No | `json` | Output format: json or markdown. Accepted: json, markdown. |
| `outputFile` | `string` | No | `''` | Optional report destination; if omitted, no report file is written. |
| `maxChanges` | `string` | No | `200` | Maximum file changes included in the compare report (1–1000). |
| `overwrite` | `boolean` | No | `false` | Existing files are protected by default. true permits replacing only an independent regular file; symbolic and hard links are refused. |

## GitChangelog@1

Generate release notes from Azure Repos Git commits between two references.

| Input | Type | Required | Task default | Description |
| --- | --- | --- | --- | --- |
| `repositoryId` | `string` | No | `''` | When provided, also specify commitSha. Otherwise use the build or Classic Release artifacts. |
| `commitSha` | `string` | No | `''` | 40-character Git SHA; use together with repositoryId. |
| `artifactAliases` | `multiLine` | No | `''` | Comma, semicolon or newline-separated aliases. Empty selects all Azure Repos Git Build artifacts; disambiguate multiple commits in the same repository. |
| `baseVersion` | `string` | Yes | `''` | Explicit base reference: tag:NAME, branch:NAME, refs/tags/NAME, refs/heads/NAME or full SHA. |
| `targetVersion` | `string` | No | `''` | Explicit target reference or the discovered build/release commit when empty. |
| `outputFile` | `string` | No | `''` | Optional report destination; if omitted, no report file is written. |
| `maxCommits` | `string` | No | `200` | Maximum commits included in the changelog (1–500). |
| `overwrite` | `boolean` | No | `false` | Existing files are protected by default. true permits replacing only an independent regular file; symbolic and hard links are refused. |

## GitVerify@1

Verify that an Azure Repos Git tag or branch points to the expected SHA.

| Input | Type | Required | Task default | Description |
| --- | --- | --- | --- | --- |
| `repositoryId` | `string` | No | `''` | When provided, also specify commitSha. Otherwise use the build or Classic Release artifacts. |
| `commitSha` | `string` | No | `''` | 40-character Git SHA; use together with repositoryId. |
| `artifactAliases` | `multiLine` | No | `''` | Comma, semicolon or newline-separated aliases. Empty selects all Azure Repos Git Build artifacts; disambiguate multiple commits in the same repository. |
| `refName` | `string` | Yes | `''` | Name of the tag or branch to verify. |
| `refType` | `pickList` | No | `tag` | Type of reference: tag or branch. Accepted: tag, branch. |
| `expectedSha` | `string` | No | `''` | Expected full Git SHA; defaults to the discovered build/release commit. |

## GitCommitStatus@1

Publish deployment or validation status on an Azure Repos Git commit.

| Input | Type | Required | Task default | Description |
| --- | --- | --- | --- | --- |
| `repositoryId` | `string` | No | `''` | When provided, also specify commitSha. Otherwise use the build or Classic Release artifacts. |
| `commitSha` | `string` | No | `''` | 40-character Git SHA; use together with repositoryId. |
| `artifactAliases` | `multiLine` | No | `''` | Comma, semicolon or newline-separated aliases. Empty selects all Azure Repos Git Build artifacts; disambiguate multiple commits in the same repository. |
| `statusName` | `string` | Yes | `''` | Name of the commit status context (up to 100 characters). |
| `state` | `pickList` | No | `succeeded` | Commit status state. Accepted: succeeded, failed, pending, error, notApplicable. |
| `statusGenre` | `string` | No | `deployment` | Commit status context category. |
| `description` | `string` | No | `Git Tasks for Azure Pipelines` | Description sent to the Azure DevOps API. |
| `targetUrl` | `string` | No | `''` | Optional HTTPS link for status information. |
| `dryRun` | `boolean` | No | `false` | Validate and simulate without making remote changes. |

## GitPullRequest@1

Create Azure Repos Git pull requests with draft and idempotency support.

| Input | Type | Required | Task default | Description |
| --- | --- | --- | --- | --- |
| `repositoryId` | `string` | No | `''` | When provided, also specify commitSha. Otherwise use the build or Classic Release artifacts. |
| `commitSha` | `string` | No | `''` | 40-character Git SHA; use together with repositoryId. |
| `artifactAliases` | `multiLine` | No | `''` | Comma, semicolon or newline-separated aliases. Empty selects all Azure Repos Git Build artifacts; disambiguate multiple commits in the same repository. |
| `sourceBranch` | `string` | Yes | `''` | Source branch name or full refs/heads reference. |
| `targetBranch` | `string` | Yes | `''` | Target branch name or full refs/heads reference. |
| `title` | `string` | Yes | `''` | Title for the new pull request. |
| `description` | `multiLine` | No | `''` | Description sent to the Azure DevOps API. |
| `reviewers` | `multiLine` | No | `''` | Comma, semicolon or newline-separated Azure DevOps reviewer GUIDs. |
| `draft` | `boolean` | No | `true` | Create the pull request as a draft. |
| `dryRun` | `boolean` | No | `false` | Validate and simulate without making remote changes. |

## GitMerge@1

Request Azure Repos Git pull request completion with branch policy and confirmation enforcement.

| Input | Type | Required | Task default | Description |
| --- | --- | --- | --- | --- |
| `repositoryId` | `string` | No | `''` | When provided, also specify commitSha. Otherwise use the build or Classic Release artifacts. |
| `commitSha` | `string` | No | `''` | 40-character Git SHA; use together with repositoryId. |
| `artifactAliases` | `multiLine` | No | `''` | Comma, semicolon or newline-separated aliases. Empty selects all Azure Repos Git Build artifacts; disambiguate multiple commits in the same repository. |
| `sourceBranch` | `string` | Yes | `''` | Source branch name or full refs/heads reference. |
| `targetBranch` | `string` | Yes | `''` | Target branch name or full refs/heads reference. |
| `mergeStrategy` | `pickList` | No | `noFastForward` | Azure Repos pull request completion strategy. Accepted: noFastForward, squash, rebase, rebaseMerge. |
| `confirmMerge` | `boolean` | No | `false` | Must be true for actual PR completion. Branch policies are never bypassed. |
| `dryRun` | `boolean` | No | `false` | Validate and simulate without making remote changes. |
