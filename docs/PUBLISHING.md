# Publishing — Azure Repos Git - Tasks

The extension is exclusive to Azure Repos Git in Azure DevOps Services. Publisher pitinga and ID azure-pipelines-tasks-git remain permanent.

1. Merge approved changes into main with appropriate extension/task version increments.
2. Confirm successful CI and the [GitHub Release](https://github.com/pitinga/azure-pipelines-tasks-git/releases) with VSIX.
3. Open [Publish to Marketplace](https://github.com/pitinga/azure-pipelines-tasks-git/actions/workflows/publish-marketplace.yml), select main and the default publish-oidc mode.
4. Confirm publication and the [Marketplace listing](https://marketplace.visualstudio.com/items?itemName=pitinga.azure-pipelines-tasks-git).

The workflow uses Trusted Publishing OIDC restricted to marketplace-production. The Marketplace policy must match repository, workflow and environment. Download and validate the approved release VSIX SHA-256, identity and CI provenance without rebuilding. No permanent PAT or publication secret is required. oidc-probe is read-only and does not prove write permissions. Duplicate versions are rejected. Publication is manual and does not modify tags or GitHub Releases.

Preserve all eight task IDs and GUIDs, major @1, Node24 and agent >= 4.265.1. Increase vss-extension.json and package.json versions for shipped changes, and task.json versions for task code or metadata changes. public: true does not upload the extension or prove Marketplace availability. Never share credentials in logs or source control.
