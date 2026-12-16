<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-tool-card-2026-12-13.png" width="100%" alt="dsh-grant-cn cartão histórico de resultado real: a chamada grant_check na interface Web do DeepSeek Harness com a execução de 19 itens">

<sub>Captura real histórica (captura v0.1.13, DSH v0.3.0-rc.1, lista de 19 itens): o cartão de `grant_check` com 19/19, atributo C e tipo de projeto 其他, seguido de orçamento (direto 35 + indireto 6 = 41) e materiais (4 arquivos, 2 problemas). Não é mockup. A saída 0.2.0 é mais longa e inclui os itens ausentes e o caminho do registro selado; a captura é mantida por continuidade.</sub>

# dsh-grant-cn

Versão atual `0.2.1`.

**Antes de enviar: a lista de verificação está realmente completa, a aritmética do orçamento está certa, o pacote de materiais está montado e os números concordam?**

*Pré-envio para propostas chinesas de financiamento no DeepSeek Harness: lista inicial de 26 itens, análise por seções, aritmética e leitura de orçamento, varredura recursiva de materiais, conversão `.doc/.docx` pelo Office kit opcional do DSH, verificações entre documentos, relatório combinado selado e superfícies opcionais de skill, comando `/grant` e cartões Web. É uma lista de palavras-chave/estrutura, não um veredicto de revisão.*

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

</div>

---

## O que ele faz

- **`grant_check`** — verifica 26 itens: título, resumo, **atributo de pergunta científica A/B/C/D**, justificativa, objetivos, conteúdo, plano, rota técnica, inovação, viabilidade, base de pesquisa, condições, solicitante/equipe, orçamento, justificativa orçamentária, ética, dados compartilhados, cota e referências, além da pergunta científica chave, plano anual, resultados esperados, projetos em andamento/concluídos, unidades cooperadoras e código de solicitação. Distingue correspondência em título de seção e no corpo; informa cobertura, faltantes críticos, atributos, tipo de projeto, marcadores, seções duplicadas e seções curtas/resumos longos. Escreve um registro REP v1 selado com âncoras de caractere e citação. Aceita `.md/.txt`; `.doc/.docx` com Office kit; PDF fica fora (`dsh-doc-anchor`).
- **`grant_budget`** — verifica categorias, valores não negativos, duplicados, aritmética direto/indireto/total, justificativa por item e modo de soma global. Aceita `items`, texto de orçamento (tabela Markdown ou linhas como `设备费：35 万元`) ou arquivo do workspace. Categorias e limites opcionais de proporção indireta são fornecidos pelo chamador; recomenda-se um objeto `policy` datado. Categorias padrão: **设备费, 业务费, 劳务费, 间接费用**.
- **`grant_pack`** — varre recursivamente um diretório de materiais com limites de entradas e profundidade: proposta, orçamento, aprovação ética, compromisso/declaração, CV, acordos de cooperação e anexos de resultados. Faltantes são classificados com sugestões; um arquivo pode ter vários tipos; SHA-256 opcional por arquivo; exporta JSON + Markdown. Uma política `requirements` datada pode subir/baixar a severidade de faltantes para um tipo de projeto.
- **`grant_report`** — combina verificação, orçamento opcional, materiais opcionais e verificações entre documentos em um relatório selado com Markdown, JSON, SARIF e o registro REP.
- **`grant_crosscheck`** — compara números de orçamento citados no texto com um resultado de orçamento, avisa quando um orçamento validado não está no pacote de materiais e, quando há uma solicitação legível, compara o nome, o solicitante e o tipo do projeto, e verifica os anos do plano anual contra o período declarado.
- **`grant_eligibility`** — lista fatos a confirmar (idade, título, grau, instituição, tipo de projeto, projetos ativos, solicitações no ano, restrições, unidades cooperadoras, situação de vínculo). Aceita um pacote de perguntas datado; nunca decide elegibilidade ou cota.
- **Superfícies opcionais** — skill `grant-cn`, comando `/grant` e cartões Web. No DSH 0.3.0-rc.3 o modo Chat limita as ferramentas do modelo a busca e download Web; use Standard ou PTC.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-flow-v5-light.svg" width="100%" alt="Estrutura do dsh-grant-cn: texto ou caminho do workspace passa por 26 itens com localizadores e conselhos, depois por aritmética e leitura de orçamento, e então por uma varredura recursiva de materiais; as saídas são JSON, Markdown, SARIF e um registro REP selado">
</picture>

*Estrutura: verificar → orçamento → pacote; a lista inicial de 26 itens, o resultado orçamentário e o relatório de materiais são saídas separadas; `grant_report` as combina em um relatório selado. Nenhuma é um veredicto de revisão. Os rótulos do diagrama são os nomes reais de ferramentas e campos, então a mesma imagem serve aos cinco idiomas.*

## O que ele não faz

- **Não dá veredicto de revisão.** Correspondência de palavra-chave/título ≠ argumento adequado; outra redação pode passar despercebida. Não prevê "se será financiado".
- **Não embute números de política.** Proporções de custos indiretos, regras de cota e elegibilidade por idade/título não são codificadas. `grant_budget` verifica aritmética e estrutura; limites de proporção são fornecidos pelo chamador (recomenda-se política datada). `grant_eligibility` só pergunta fatos. Os limites de resumo/seção do pacote inicial são campos heurísticos do pacote e podem ser sobrescritos.
- **Não analisa PDF.** Use `dsh-doc-anchor` para extrair texto. Word precisa do Office kit opcional ou conversão para `.md`/`.txt`.
- **Não envia nada nem lê workspaces remotos.** Tudo é local; uma Session ligada a host remoto falha explicitamente. A conversão opcional do Office kit é local e temporária.
- **Não substitui o modelo oficial.** Os 26 itens são uma lista inicial, não o formulário de revisão do NSFC.
- **Não julga conteúdo dos materiais nem formato de páginas/fontes/figuras.** A varredura classifica por nome, pode recursar e calcular hash, mas não lê o documento para decidir se é adequado.

## Itens da lista e severidades

Críticos (ausente = warning): título, resumo, atributo de pergunta científica, justificativa, objetivos, conteúdo, plano, rota técnica, inovação, viabilidade, base de pesquisa, orçamento, justificativa orçamentária, pergunta científica chave, plano anual, resultados esperados.

Não críticos (ausente = info): condições de trabalho, solicitante/equipe, ética, dados compartilhados, cota, referências, projetos em andamento, projetos concluídos, unidades cooperadoras, código de solicitação.

O pacote padrão é `nsfc-starter@grant-cn/v0.2.0`; traz `asOf`, nota de fonte, limites `abstractMaxChars` e `minSectionChars`, e uma impressão de conteúdo incluída na identidade da evidência. Um pacote JSON próprio pode substituir itens, filtros por tipo e limites. O pacote integrado aplica os mesmos 26 itens a todos os tipos; arrays `schemes` de um item personalizado selecionam itens por tipo.

## Ferramentas

### `grant_check`

`{ text? | path?, persist?, scheme?, checklist? }` → `{ ok, analysis, evidenceId?, recordPath?, recordHash?, manifestHash? }`.

`analysis` inclui seções, achados (localizador, correspondência em título/corpo, seção), atributos, tipo de projeto, avisos, marcadores, metadados da lista e limites opcionais. `persist` usa a configuração do plugin; uma verificação escreve um registro REP selado e o verifica antes de retornar.

### `grant_budget`

`{ items? | text? | path?, totalDirect?, totalIndirect?, total?, categories?, indirectCategories?, fundingMode?, policy?, unit? }` → `{ ok, budget }`.

`budget.valid` significa apenas que não há problema de nível fail. `policy` é `{ asOf, source?, indirectRatioMaxPercent?, indirectRatioMinPercent? }`; `asOf` é obrigatório.

### `grant_pack`

`{ path?, maxEntries?, depth?, hash?, requirements? }` → `{ ok, materials, exports: { json, markdown } }`.

`depth` é a profundidade máxima sob a raiz (0 só a raiz); `maxEntries` limita visitas; `hash` calcula SHA-256 por arquivo. `requirements` é `{ asOf, source?, scheme?, required: { kind: severity } }` e só muda a severidade de faltantes.

### `grant_report`

`{ text? | path?, persist?, scheme?, checklist?, budget?, materials?, materialRequirements? }` → `{ ok, analysis, budget?, materials?, materialRequirements?, crosschecks, evidenceIds, reportId, exports: { markdown, json, sarif }, recordPath?, recordHash?, manifestHash? }`.

`budget` usa a mesma forma JSON de `grant_budget`; `materials` é um caminho de diretório; `materialRequirements` usa a forma de `requirements` de `grant_pack`. Os arquivos são escritos em `<root>/exports/grant-report-<id>/`.

### `grant_crosscheck`

`{ text? | path?, scheme?, checklist?, budget?, materials? }` → `{ ok, checks, analysis, budget?, materials? }`.

Compara números explícitos que consegue extrair (total/direto/indireto com unidade); se não encontrar, diz isso. Também pode avisar que há orçamento validado mas não há arquivo de orçamento nos materiais, e comparar nome, solicitante e tipo do projeto quando há uma solicitação legível, e sinalizar anos do plano anual fora do período declarado.

### `grant_eligibility`

`{ facts?, policy? }` → `{ ok, questions, answered, required, unansweredRequired, policy?, note }`.

`facts` é um objeto campo-valor. `policy` é um pacote de perguntas datado: `{ asOf, source?, id?, version?, questions: [{ id, field, question, required? }] }`. O resultado é um questionário, nunca um veredicto de elegibilidade.

### Comando opcional `/grant`

```text
/grant check <path>
/grant budget <path>
/grant pack [dir]
/grant report <path> [budget-path] [materials-dir]
/grant help
```

Executa sem um turno do modelo e só existe se o perfil montar `ctx.commands`.

### Verificar um registro selado

```sh
dsh-rep-verify <record.rep.json> --objects <REP store>/objects
```

Com o store local, `<REP store>` é `<root>/store`. Com `ctx.researchEvidence` montado, os objetos ficam no store desse serviço. A verificação emite âncoras de caractere com citações, então o verificador também pode relocalizar o texto correspondente.

### Códigos de erro

`INVALID_INPUT` · `NOT_FOUND` · `PATH_ESCAPE` · `NOT_A_FILE` · `NOT_A_DIRECTORY` · `TOO_LARGE` · `UNSUPPORTED_FILE` · `INVALID_CHECKLIST` · `CONVERSION_FAILED` · `REMOTE_HOST_UNSUPPORTED` · `PERMISSION_DENIED` · `IO_ERROR` · `STORE_ERROR`

Falhas esperadas são lançadas como subclasse de `HarnessError`; argumentos cruzados inválidos usam `ToolArgsError` (`INVALID_ARGS`).

## Compatibilidade e instalação

| | |
|---|---|
| DeepSeek Harness | **`dsh-v0.3.0-rc.3`**; a porta do pacote foi executada com a cadeia de ferramentas 0.3.0-rc.3 e uma instalação/inicialização isolada do perfil web em 2026-12-16. O modo Chat oculta ferramentas próprias; use Standard ou PTC. |
| Node | `^22.19.0 \|\| >=24.9.0` (testado `24.22.3`), somente ESM |
| Peers | `@perrylink/dsh-research-core ^0.1.0`; `@deepseek-ai/dsh-error`; `@deepseek-ai/dsh-tools`; `@deepseek-ai/cordis ^4.0.5-alpha.1 \|\| ~4.2.0-alpha.3`; `@deepseek-ai/schemastery ^3.18.5-alpha.1 \|\| ~3.20.0-alpha.3` |
| Dependências de execução | **zero** |

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-grant-cn
dsh --profile <name> --dump-config | grep dsh-grant-cn
```

## Configuração

| Chave | Padrão | Significado |
|---|---|---|
| `enabled` | `true` | `false` não monta nada |
| `root` | `.grant-cn` | raiz de store, registros e exportações; valor relativo segue o workspace da Session |
| `workspaceRoot` | `process.cwd()` | fallback quando não há diretório de trabalho de Session (testes e biblioteca) |
| `maxChars` | `1000000` | limite de caracteres (acima falha, nunca trunca) |
| `persist` | `true` | se verificações escrevem evidência REP e registros selados |
| `checklist` | vazio | caminho JSON opcional de lista, relativo ao workspace |
| `packMaxEntries` | `2000` | máximo de arquivos por varredura de materiais |
| `packMaxDepth` | `2` | máximo de níveis de diretório sob a raiz de materiais |

## Limites de segurança

- A proposta é somente leitura; escritas só ocorrem sob `root`. Com `persist: true`, o texto vai para o store de objetos REP; mantenha `root` privado e fora de controle de versão.
- A contenção por `realpath` rejeita escapes por links simbólicos; uma Session em host remoto é rejeitada explicitamente.
- Entradas acima do limite falham em vez de truncar; arquivos são rejeitados por tamanho antes da leitura; entrada binária é rejeitada.
- A conversão `.doc/.docx` usa o Office kit opcional do DSH; PDF é rejeitado aqui e deve ser extraído com `dsh-doc-anchor`.
- A varredura de materiais é somente leitura; o hash só lê bytes quando solicitado (e `grant_report` faz isso como parte do relatório).
- O cartão Web consome apenas metadados de apresentação persistentes e limitados; não faz I/O.

## Avaliação

A imagem principal é a captura real histórica registrada em `capture.json` e `docs/assets/dsh-grant-cn-tool-card-2026-12-13.png` (captura v0.1.13, DSH v0.3.0-rc.1). É mantida como captura real; a saída 0.2.0 é mais rica porque os faltantes e o caminho do registro selado agora chegam ao modelo e ao cartão.

A suíte tem **42 testes em 7 arquivos** (o resultado da execução é autoritativo). Cobre numeração e títulos `（一）`/`（1）`, cobertura de 26 itens, avisos de seção/corpo, pacotes de lista e filtros por tipo, aritmética e leitura de orçamento, registros REP selados e verificações repetidas, recursão/hash/limites de materiais, conversão Office com kit falso, exportações do relatório, verificações entre documentos, perguntas de elegibilidade, comando `/grant`, contratos de erro de ferramentas, registro/render da visualização de cliente e manifesto do pacote.

Não se reclama benchmark: a verdade de referência é "um humano também diria que este item falta?", que exige corpus adjudicado; a evidência atual são fixtures unitárias.

## Limitações conhecidas (v0.2)

- Detecção de palavras-chave/títulos em chinês; propostas em inglês ou mistas podem ser perdidas.
- PDF não é analisado; Word exige o Office kit ou conversão.
- Regras de elegibilidade e cota não são julgadas; a ferramenta só pede fatos. Números de política não são incluídos e devem vir do guia vigente (use um objeto de política datado).
- O pacote de materiais é classificado por nome de arquivo; o conteúdo não é inspecionado. Verificações entre documentos veem números explícitos e, quando possível, os campos de nome, solicitante e tipo quando legíveis, e os anos do plano anual contra o período declarado.
- Legibilidade de figuras, fontes, número de páginas e outros requisitos de formato não são verificados.
- O modo Chat do DSH exclui ferramentas de modelo próprias; use Standard ou PTC.

## Licença

Apache-2.0. Sem código de terceiros em tempo de execução.

## Família e agradecimentos

<details>
<summary>Expandir todos os plugins</summary>

| Plugin | Estado |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
