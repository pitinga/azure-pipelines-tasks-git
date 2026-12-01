# Publicação — Azure Repos Git - Tasks

A extensão é exclusiva do Azure Repos Git no Azure DevOps Services. O publisher `pitinga` e o ID `azure-pipelines-tasks-git` são permanentes; a alteração do nome de exibição não exige criar outra extensão.

## Fluxo atual

1. Faça merge de alterações aprovadas na branch `main`, com versões da extensão e das tasks incrementadas quando necessário.
2. Confirme o CI aprovado e a [GitHub Release](https://github.com/pitinga/azure-pipelines-tasks-git/releases) com VSIX.
3. Abra [Publish to Marketplace](https://github.com/pitinga/azure-pipelines-tasks-git/actions/workflows/publish-marketplace.yml), selecione `main` e o modo padrão `publish-oidc`.
4. Confirme o resultado da publicação e a [listagem no Marketplace](https://marketplace.visualstudio.com/items?itemName=pitinga.azure-pipelines-tasks-git).

O workflow usa Trusted Publishing (OIDC), restrito ao environment `marketplace-production`. A policy do Marketplace deve corresponder ao repositório, workflow e environment. O VSIX aprovado é baixado da GitHub Release, com validação de SHA-256, identidade e proveniência do CI, sem rebuild. Não é necessário PAT permanente ou secret de publicação. O modo `oidc-probe` é diagnóstico somente leitura e não comprova permissão de escrita. Versões duplicadas são recusadas. A publicação é manual e não altera tags ou GitHub Releases.

## Compatibilidade

- IDs e GUIDs das oito tasks preservados. Todos os identificadores YAML continuam com major `@1`.
- Executor Node24, agente >= 4.265.1.
- Para alterar arquivos distribuídos, incremente `vss-extension.json` e `package.json`; para alterar código ou metadados de uma task, incremente sua versão interna em `task.json`.

O campo `public: true` no manifesto não realiza upload nem comprova que uma versão já está disponível no Marketplace. Não compartilhe credenciais em logs ou no repositório.
