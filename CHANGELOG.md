# Histórico de versões

## 1.0.5 — Identidade Azure Repos Git

- Nome público: **Azure Repos Git - Tasks**; as oito tasks identificam explicitamente Azure Repos Git no nome de exibição e na descrição.
- README, descrição do Marketplace e guia de publicação revisados para esclarecer a exclusividade do Azure DevOps Services / Azure Repos Git, sem suporte a Git CLI genérico ou outros provedores.
- Publisher, extension ID, GUIDs, nomes YAML, parâmetros e majors preservados.

## 1.0.4 — Logs e segurança

- Banners padronizados com versões REST API, Node.js e agente; autor unificado.
- Atualização das dependências TFX glob, minimatch e path-scurry.
- Trusted Publishing OIDC e GitHub Releases independentes.

## 1.0.3

- Banner dinâmico em todas as tasks.
- Relatórios com publicação atômica e sobrescrita somente mediante opt-in.
- CI multiplataforma Node 24.

## 1.0.2 — Nome comercial da extensão

- Renomeia a apresentação para **Git - Tasks for Azure Pipelines** no Marketplace e na documentação.
- Preserva publisher, extension ID, GUIDs, nomes e versões internas das oito tasks.
- Sem alterações de comportamento; VSIX preparado para publicação no fluxo controlado.

## 1.0.1 — Preparação de correção de licenciamento

- Inclui a licença MIT integral no VSIX e registra o asset de licença no Marketplace.
- Adiciona validação de integridade da licença nos workflows de build e publicação.
- Preserva as versões e os identificadores das oito tasks. **Não publicado no Marketplace.**

## 1.0.0 — Preparação para a primeira publicação pública

- Manifesto da extensão marcado como público e versão de lançamento atualizada.
- Identidade `pitinga.azure-pipelines-tasks-git` e GUIDs das oito tasks preservados.
- Documentação do Marketplace e exemplos YAML atualizados para a autenticação automática e booleanos corretos.
- Funcionalidades homologadas em Azure Pipelines e Classic Releases, com agentes Linux / Node24.

## 0.1.3 — URLs de Classic Release / Azure DevOps

- Normaliza URLs oficiais de coleções Azure DevOps (`dev.azure.com`, `*.visualstudio.com`) e URLs do serviço de Releases (`vsrm.dev.azure.com`, `*.vsrm.visualstudio.com`) para seus respectivos endpoints Git/Build e Release.
- Prioriza `SYSTEM_TEAMFOUNDATIONCOLLECTIONURI` nas Classic Releases, com compatibilidade para os nomes alternativos de variável de sistema.
- Mantém validação estrita HTTPS de host oficial, sem aceitar domínios arbitrários.
- Corrige informação sobre OAuth nos metadados das oito tasks.
- Atualiza versões patch das oito tasks para garantir a substituição dos arquivos armazenados em cache nos agentes.
- Acrescenta testes para formatos de endereço moderno/legado, fallback e rejeição de URLs inválidas.

## 0.1.2 — GitChangelog: consulta independente do histórico

- Calcula quantidade de commits novos pelo endpoint `diffs/commits`, já homologado pela task GitCompare.
- Recupera os commits da versão de destino via `GET /commits`, sem filtro `compareVersion`, que retornou vazio no Azure Repos real para commit-pai e filho.
- Gera o changelog usando no máximo a quantidade de commits à frente, respeitando `maxCommits`, e mostra aviso de truncamento.
- Bloqueia relatórios falsos quando faltam commits ou o SHA inicial do histórico diverge do destino.
- Testes cobrindo commits consecutivos, saída Markdown, limites, histórico vazio e SHA divergente.

## 0.1.1 — Correção GitChangelog (substituída)

- Proteção contra resultado vazio do `commitsbatch`. A validação em Azure Repos demonstrou que a consulta ainda retornava vazio em um commit filho.

## 0.1.0 — Primeira versão

- Oito tasks Git para Azure Pipelines, Node24, IDs próprios e extensão privada.
