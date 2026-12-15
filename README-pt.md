<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-tool-card-2026-12-13.png" width="100%" alt="Cartão real do resultado de dsh-grant-cn: a chamada grant_check expandida na interface web do DeepSeek Harness, com os argumentos de entrada e a saída real">

<sub>a lista de 19 itens acerta 19/19, atributo de questão científica C, tipo de projeto 其他; o mesmo turno aprova a aritmética do orçamento (diretos 35 + indiretos 6 = 41) e varre um pacote de 4 arquivos com 2 problemas.</sub>

# dsh-grant-cn

Versão atual `0.1.14`.

**Antes de enviar: a lista de verificação está completa, a aritmética do orçamento está correta e o pacote de materiais está realmente montado?**

*Uma lista de partida para solicitações de financiamento chinesas (Fundação Nacional de Ciências Naturais da China e similares): 19 verificações de estrutura / atributo / declarações, validação aritmética e estrutural do orçamento e uma varredura do pacote de materiais. Uma lista de palavras-chave, não um veredicto de revisão.*

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

</div>

---

## O que ele faz

- **`grant_check`** — verifica 19 itens: título do projeto, resumo, **atributo de questão científica A/B/C/D**, justificativa, objetivos, conteúdo de pesquisa, plano de pesquisa, rota técnica, inovação, viabilidade, base de pesquisa, condições de trabalho, solicitante/equipe, orçamento, justificativa do orçamento, ética, compartilhamento de dados, cota e referências. Um acerto traz um localizador de caracteres; um item ausente traz uma orientação. Também informa cobertura, itens centrais ausentes, os atributos detectados e o tipo de projeto (青年/面上/重点/优青/杰青/outro — apenas metadados).
- **`grant_budget`** — verifica se as categorias estão na lista permitida, se os valores não são negativos, se nenhuma categoria se repete, se as somas direta / indireta / total batem com os valores dos itens e se há pelo menos uma base de cálculo. Categorias padrão: **设备费 equipamento, 业务费 operação, 劳务费 mão de obra, 间接费用 indiretos** — as três categorias de custos diretos que a NSFC usa desde 2021 mais os custos indiretos; `categories` pode substituí-las.
- **`grant_pack`** — varre um diretório de materiais: texto da solicitação, planilha de orçamento, aprovação de ética, compromisso/declaração, CV e anexos de resultados representativos; os itens ausentes são classificados com orientações; devolve JSON + Markdown.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-flow-v5-light.svg" width="100%" alt="dsh-grant-cn estrutura: o texto da solicitação ou um caminho do espaço de trabalho passa por 19 verificações de palavras-chave com localizadores de caracteres e orientações, depois pela aritmética e estrutura do orçamento, e então por uma varredura do pacote de materiais apenas por nome de arquivo; as saídas são JSON, Markdown e um registro de evidência REP v1, e a decisão final fica com o solicitante e os revisores">
</picture>

*Estrutura: verificação → orçamento → pacote; a lista de 19 itens, o resultado do orçamento e o relatório de materiais são três saídas separadas, e nenhuma é um veredicto de revisão. Os rótulos de token dentro do diagrama são os nomes reais de ferramentas e campos, então a mesma imagem serve aos cinco idiomas.*

## O que ele não faz

- **Sem julgamento de revisão.** Um acerto de palavra-chave ≠ um argumento adequado; outra redação pode passar despercebida. A saída não prevê "vai ser financiado?".
- **Sem números de política embutidos.** As proporções de custos indiretos, as regras de cota e a elegibilidade por idade/título seguem o guia do ano corrente; o plugin não as codifica — `grant_budget` verifica apenas aritmética e estrutura.
- **Sem análise de docx/pdf.** Converta primeiro para `.md`/`.txt`; para PDF, extraia o texto com `dsh-doc-anchor`.
- **Sem upload, sem conversão, sem renomeação.** O pacote de materiais é apenas varrido em modo somente leitura.
- **Sem substituir o modelo oficial.** Os 19 itens são uma lista de partida, não o formulário de revisão da NSFC.

## Itens da lista e severidades

Itens centrais (ausente = warning): título do projeto, resumo, atributo de questão científica, justificativa, objetivos, conteúdo de pesquisa, plano de pesquisa, rota técnica, inovação, viabilidade, base de pesquisa, orçamento, justificativa do orçamento.

Itens não centrais (ausente = info): condições de trabalho, solicitante/equipe, ética, compartilhamento de dados, cota, referências.

## Ferramentas

### `grant_check`

`{ text? | path?, persist? }` → `{ ok, analysis, evidenceId?, recordPath? }`.

### `grant_budget`

`{ items: [{category, amount, note?}], totalDirect?, totalIndirect?, total?, categories?, indirectCategories? }` → `{ ok, budget }`.

`budget.valid` significa apenas que não há nenhum problema de nível fail.

### `grant_pack`

`{ path? }` → `{ ok, materials, exports: {json, markdown} }`.

### Códigos de erro

`INVALID_INPUT` · `NOT_FOUND` · `PATH_ESCAPE` · `NOT_A_FILE` · `NOT_A_DIRECTORY` · `TOO_LARGE` · `UNSUPPORTED_FILE` · `STORE_ERROR`

## Compatibilidade e instalação

| | |
|---|---|
| DeepSeek Harness | **`dsh-v0.3.0-rc.1`** (verificado 2026-12-12); peer `>=0.1.2-rc.1 <0.2.0 \|\| >=0.1.5-alpha.1 <0.2.0 \|\| >=0.1.6-0 <0.2.0 \|\| >=0.1.7-0 <0.2.0 \|\| >=0.2.0-0 <0.4.0-0 \|\| >=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0 \|\| >=0.3.0-0 <0.4.0-0` |
| Node | `^22.19.0 \|\| >=24.9.0` (testado `24.22.1`), somente ESM |
| Peers | `@perrylink/dsh-research-core ^0.1.0`, `@deepseek-ai/cordis ^4.0.5-alpha.1 \|\| ~4.2.0-alpha.3`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 \|\| ~3.20.0-alpha.3` |
| Dependências em tempo de execução | **zero** |

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-grant-cn
dsh --profile <name> --dump-config | grep dsh-grant-cn
```

## Configuração

| Chave | Valor padrão | Significado |
|---|---|---|
| `enabled` | `true` | `false` não monta nada |
| `root` | `.grant-cn` | raiz do armazenamento, dos registros e das exportações |
| `workspaceRoot` | `process.cwd()` | os caminhos devem ficar dentro dela |
| `maxChars` | `1000000` | limite de caracteres (acima dele falha, nunca trunca) |
| `persist` | `true` | se grava a evidência REP e os registros |

## Limites de segurança

- A solicitação é somente leitura; as gravações ocorrem apenas sob `root`.
- A contenção por `realpath` rejeita escapes por links simbólicos.
- docx/pdf são rejeitados explicitamente; entrada acima do limite falha em vez de ser truncada; os arquivos são rejeitados pelo tamanho em bytes antes de serem lidos.
- A varredura de materiais olha apenas nomes de arquivo e não abre conteúdos.

## Avaliação

O hero do README é agora uma **captura real do cartão de resultado da ferramenta**, `docs/assets/dsh-grant-cn-tool-card-2026-12-13.png`: a saída real da ferramenta foi transformada por `make-session.mjs` numa sessão fixture v4 validada pelo host, renderizada pela interface web do DSH v0.3.0-rc.1 num `DSH_HOME` isolado e capturada com Playwright (2026-12-13; este repositório não inclui `samples/quickstart`, pelo que a entrada é a entrada legal mínima construída a partir do esquema da ferramenta e do README, marcada `input_constructed: true` no spec; pipeline de captura: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md)). Os banners hero antigos gerados, o diagrama de fluxo e as imagens de demonstração permanecem em `docs/assets/` para ligações externas.

![dsh-grant-cn: uma mockup ilustrativo (saída real renderizada) dos portões do repositório — a compilação TypeScript, a suíte de 3 arquivos e a checagem da superfície do pacote, tudo offline](https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-demo.gif)

*Animado: stdout real de `pnpm run build` → `pnpm test` → `pnpm run verify:package` do próprio repositório (fixtures offline, sem rede; reexecutado em 2026-11-21). A suíte passa 20 testes em 3 arquivos.*

**20 testes**: divisão de seções numeradas em chinês, uma solicitação completa com 19/19, itens ausentes e avisos de atributo para uma solicitação vazia, os quatro atributos e a detecção do tipo de projeto (incluindo a correspondência prioritária 优青/杰青), orçamento (passa consistente, soma que não bate, valor negativo, categoria desconhecida, categoria duplicada, orçamento vazio, sem base de cálculo, valor inválido que não contamina os totais), runtime (registro REP válido, leitura de arquivos, rejeição fora do espaço de trabalho / binário / acima do limite incluindo o teto de bytes antes da leitura, validação de campos do orçamento), varredura do pacote de materiais e exportações, esquemas de ferramentas e ramos de falha, contrato do pacote.

Nenhum benchmark é alegado: a verdade de referência é "um humano também consideraria este item ausente?", o que exige um corpus adjudicado; a evidência atual são fixtures unitários.

## Limitações conhecidas (v0.1)

- Detecção por palavras-chave em chinês; solicitações em inglês ou mistas passarão despercebidas.
- Não são verificadas a elegibilidade (idade, título, número de projetos em andamento, regras de cota) nem as proporções orçamentárias do ano corrente.
- O pacote de materiais é julgado por nome de arquivo e um único nível de diretório.
- Não são verificadas a legibilidade de figuras, as fontes, o número de páginas nem outros requisitos de formato.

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
