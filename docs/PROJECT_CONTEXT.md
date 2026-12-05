# Project Context: Azure Repos Git - Tasks

## Purpose and boundaries

This independent MIT-licensed Azure Pipelines extension provides eight operations for Azure Repos Git in Azure DevOps Services, including YAML pipelines and Classic Releases. It is not a generic Git CLI, does not clone repositories, and does not support GitHub, GitLab, Bitbucket, TFVC or Azure DevOps Server. It uses Azure DevOps REST API 7.1 and the job OAuth identity. The public input reference is docs/TASK-INPUTS.md.

## Architecture and source map

- tasks/GitTag, GitBranch, GitCompare, GitChangelog, GitVerify, GitCommitStatus, GitPullRequest and GitMerge contain task.json manifests and thin index.js entry points.
- src/actions.js implements idempotent tag and branch creation, reference verification, comparison, Conventional Commit changelog generation, commit status, pull request creation and explicit merge. src/azure.js implements the AzureClient REST transport, collection discovery and address validation; src/releases.js discovers Classic Release artifacts and build targets.
- src/runtime.js handles input parsing, logging commands, variable output, safe file writing, ref name validation and release version transformation; src/runner.js dispatches operations and reports runtime versions.
- package.json, vss-extension.json, tests/core.test.js, tests/project.test.js, tests/report-safety.test.js and the publication/preflight tests define packaging and regression expectations. Review .github/workflows/validate-and-package.yml and .github/scripts/ for CI, release provenance and manual publication.

## Deliberate design decisions

- Node24, minimum agent 4.265.1. Existing eight YAML identifiers, GUIDs, extension identity and Major @1 are contractual. Keep operations exclusive to Azure Repos Git.
- Use the pipeline job OAuth token with least privilege, not permanent PATs. Discover collection/project/repository and release artifact metadata without assuming GitHub semantics. Protect the token and restrict network destinations. Preserve idempotency and safe behavior on conflicting refs or concurrent requests.
- Mutating operations must remain explicit and respect repository policies, branch protection, expected refs and requested parameters. Preserve safe output handling, report path protection and Azure logging command escaping.
- GitHub Release uses tested VSIX artifacts with SHA-256 and provenance; Marketplace Publishing is manual via OIDC and independent from releases. Authored documentation, tests and runtime messages are English.

## Review priorities

Examine REST URL construction and authorization, pagination, retry and error handling, concurrency/idempotency, tag/branch reference races, PR completion and conflict handling, Classic Release artifact selection, reference validation, report path safety, credential redaction, logging command injection, changelog grouping, compatibility, test quality, version governance and packaging. Distinguish intended policy restrictions from defects; do not recommend expanding to unsupported Git hosts as an incidental cleanup.

## How to interpret evidence

Read the current source, manifests, tests, README.md, AGENTS.md, CONTRIBUTING.md and workflow definitions. This file describes intended architecture, not proof of correctness. Verify actual versions and commands in their source files. Identify contradictions and disclose areas not inspected. Static inspection cannot establish live service behavior or successful test execution. The manual AI Project Review writes only docs/ai-reviews/latest.md; it is not a release or implementation gate.
