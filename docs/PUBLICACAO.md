# Publicação Git Tasks — Visual Studio Marketplace

Manifesto público preparado em `main` com `pitinga.azure-pipelines-tasks-git`. O campo `public: true` **não realiza upload ao Marketplace**.

## Publicação manual pelo portal (referência histórica de 1.0.0)

1. Abra [Marketplace Publishing Portal](https://marketplace.visualstudio.com/manage) com uma conta autorizada no publisher **pitinga**; confira elegibilidade para publicação pública.
2. Baixe o artefato `git-tasks-vsix` da execução aprovada da branch `main` em [GitHub Actions](https://github.com/pitinga/azure-pipelines-tasks-git/actions). Extraia o arquivo `pitinga.azure-pipelines-tasks-git-1.0.0.vsix`.
3. No portal, selecione o publisher `pitinga`, localize `azure-pipelines-tasks-git` e escolha **Update**. Não crie outra extensão, pois isso perderia a continuidade dos GUIDs.
4. Faça upload do VSIX, conclua as verificações do portal e aguarde o processamento de segurança da Microsoft.
5. Confirme a visibilidade pública da extensão, as oito tasks e a atualização na organização GrupoZaffari.

O fluxo de publicação automatizado atual utiliza exclusivamente Trusted Publishing (OIDC), descrito abaixo. Não compartilhe tokens no chat, repositório ou logs.

## Compatibilidade

- Extension ID: `azure-pipelines-tasks-git`; publisher: `pitinga`.
- Oito GUIDs de tasks inalterados e invocações `GitTag@1` a `GitMerge@1` mantidas.
- `GitChangelog@1`: versão interna 1.0.3; outras sete tasks: versão interna 1.0.1.
- Node24 e agent >= 4.265.1.

Para novas alterações, incremente `vss-extension.json` e, quando mudar código de task, a versão do respectivo `task.json`. A Microsoft recomenda considerar uma extensão privada de desenvolvimento separada para as próximas versões.

## Trusted Publishing (1.0.3)

Use o workflow manual `publish-marketplace.yml` na `main` com environment `marketplace-production`. Configure a policy Trusted Publishing no Marketplace para o repositório, arquivo de workflow e environment. O modo padrão `publish-oidc` publica a versão da GitHub Release já aprovada, validando hash, identidade das tasks e proveniência do CI, sem reconstruir o artefato. O modo `oidc-probe` permanece disponível para diagnóstico somente leitura. OIDC é o único método de autenticação do workflow; não requer PAT permanente nem secret de publicação. A publicação é sempre manual, recusa versões duplicadas e não altera tags ou GitHub Releases. O probe não comprova permissão de escrita.
