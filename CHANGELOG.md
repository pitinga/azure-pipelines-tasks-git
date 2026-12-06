# Changelog

## 1.0.9

- Reconcile uncertain pull request creation without retrying POST, validate exact reviewer GUIDs and honor Azure Repos diff completeness metadata.

- Resolve changelog references to immutable commits before requesting differences and history.
- Re-read conditional ref creation failures to recognize a concurrent same-commit result.
- Remove hard-coded exceptions that permitted deletion of unmerged PR branches.

## 1.0.8

- Add the direct Marketplace link to the companion Flyway OSS extension. Documentation-only update.

## 1.0.7

- Add the publisher extension catalog and links to independent companion tools. Documentation-only extension update; task versions and behavior are unchanged.

## 1.0.6
- Standardize all eight task manifests, diagnostics, reports, documentation and examples in US English.
- Add complete task input references and automated language/documentation checks.
- Preserve public task identifiers, GUIDs, majors, inputs, defaults and output keys.

## 1.0.5 — Azure Repos Git identity
- Public name: **Azure Repos Git - Tasks**; all eight task display names and descriptions identify the Azure Repos Git scope.
- Clarify Azure DevOps Services / Azure Repos Git exclusivity in README, Marketplace overview and publication guide.
- Preserve publisher, extension ID, GUIDs, YAML names, parameters and majors.

## 1.0.4 — Logs and security
- Standardize REST API, Node.js and agent version banners; unify author metadata.
- Update TFX glob, minimatch and path-scurry dependencies.
- Independent GitHub Releases and Trusted Publishing OIDC.

## 1.0.3
- Dynamic banners for all tasks.
- Atomic report publication with explicit overwrite opt-in.
- Cross-platform Node 24 CI.

## 1.0.2 — Extension display name
- Rename the public listing to Git - Tasks for Azure Pipelines.
- Preserve publisher, extension ID, GUIDs, names and internal task versions.
- No behavior changes; package prepared for controlled publication.

## 1.0.1 — License preparation
- Include full MIT license in VSIX and register Marketplace license asset.
- Add license integrity checks to build and publication workflows.
- Preserve task versions and identities; not published to Marketplace at that stage.

## 1.0.0 — First public publication preparation
- Mark extension public and update release version; preserve extension identity and task GUIDs.
- Update Marketplace documentation and YAML examples for automatic authentication and boolean values.
- Validate YAML and Classic Release functions on Linux / Node24.

## 0.1.3 — Classic Release / Azure DevOps URLs
- Normalize official collection and Release service URLs to Git/Build and Release endpoints.
- Prefer SYSTEM_TEAMFOUNDATIONCOLLECTIONURI for Classic Release, retaining alternate system variable support.
- Strict official HTTPS host validation.
- Correct OAuth task metadata; increment task patches to refresh agent cache.
- Add modern/legacy URL, fallback and invalid URL tests.

## 0.1.2 — Independent changelog history query
- Calculate aheadCount with diffs/commits; fetch target commits via GET /commits without compareVersion.
- Limit changelog to ahead count and maxCommits; mark truncation.
- Reject incomplete history and mismatched target SHA.
- Test consecutive commits, Markdown, limits and invalid history.

## 0.1.1 — Superseded changelog fix
- Protect against empty commitsbatch results; Azure Repos testing revealed the query could still return no commits for a child commit.

## 0.1.0
- Eight Azure Pipelines Git tasks, Node24, independent IDs and private extension.
