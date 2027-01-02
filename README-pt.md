# dsh-grant-cn

**Pré-verificação para submissão de propostas de financiamento na China: checklist inicial de 26 itens, aritmética orçamentária, varredura recursiva de materiais, checagens cruzadas entre documentos e relatórios selados REP v1.**

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

![dsh-grant-cn historical real tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-grant-cn-tool-card-2026-12-13.png)

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **3,922** (2026-11-08 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-grant-cn); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-grant-cn` oferece uma autoverificação estruturada pré-submissão para propostas de financiamento chinesas (como editais estilo NSFC) no DeepSeek Harness. Executa um checklist inicial configurável de 26 itens com localizadores de caracteres, valida aritmética orçamentária e tabelas de texto, varre recursivamente uma pasta de materiais com hash SHA-256 opcional, cruza números e metadados do projeto entre arquivos e produz um relatório combinado selado REP v1.

## Início rápido

Instale `dsh-research-core` e `dsh-grant-cn` no seu perfil do DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-grant-cn
```

Execute `grant_check` no texto da sua proposta (`.md`/`.txt`, ou `.doc`/`.docx` quando o kit opcional DSH Office estiver montado), valide números com `grant_budget`, verifique anexos com `grant_pack` ou combine tudo via `grant_report` (ou `/grant report <path>`).

## Recursos principais

- **Checklist inicial de 26 itens (`grant_check`)**: Verifica 16 itens centrais (título, resumo, atributo científico A/B/C/D, justificativa, objetivos, conteúdo, plano, rota técnica, inovação, viabilidade, base anterior, orçamento, fundamentação orçamentária, questão científica central, plano anual, resultados esperados) e 10 itens complementares, sinalizando placeholders, títulos duplicados e seções curtas/longas enquanto grava um registro selado REP v1.
- **Aritmética e análise orçamentária (`grant_budget`)**: Valida categorias (`设备费`, `业务费`, `劳务费`, `间接费用` por padrão), valores não negativos, duplicatas, aritmética direta/indireta/total, justificativa por item, modo de soma global e políticas datadas de proporção fornecidas pelo chamador.
- **Varredura recursiva de materiais (`grant_pack`)**: Classifica texto da proposta, planilha orçamentária, aprovação ética, declarações, currículos, acordos de cooperação e produções representativas com limites configuráveis de profundidade/entradas e hash SHA-256 opcional.
- **Checagens cruzadas e relatório combinado (`grant_crosscheck`, `grant_report`)**: Concilia valores orçamentários declarados, metadados do projeto e anos do plano anual entre arquivos, exportando Markdown, JSON, SARIF 2.1.0 e um registro selado REP v1.
- **Questionário factual de elegibilidade (`grant_eligibility`) e superfícies opcionais**: Lista fatos a confirmar (idade, título, projetos ativos, instituições parceiras) sem emitir parecer de elegibilidade; opcionalmente monta a skill `grant-cn`, o comando `/grant` e cartões Web.

## Como funciona

![dsh-grant-cn preflight pipeline](docs/assets/dsh-grant-cn-flow-v5-light.svg)

1. `grant_check` divide a proposta em seções, avalia o pacote integrado `nsfc-starter@grant-cn/v0.2.0` (ou um pacote JSON personalizado), anexa âncoras de caractere/citação e sela um registro REP v1.
2. `grant_budget` e `grant_pack` auditam tabelas orçamentárias e diretórios de anexos de forma independente.
3. `grant_crosscheck` e `grant_report` conciliam números e metadados entre artefatos e exportam Markdown, JSON e SARIF em `<root>/exports/grant-report-<id>/`.

## Comandos, ferramentas e interface

| Superfície | Nome | Finalidade |
| --- | --- | --- |
| Ferramenta | `grant_check` | Executa o checklist de 26 itens com localizadores e sela um registro REP v1 |
| Ferramenta | `grant_budget` | Valida categorias orçamentárias, aritmética direta/indireta/total e políticas datadas de proporção |
| Ferramenta | `grant_pack` | Varre recursivamente um diretório de materiais com hash SHA-256 opcional |
| Ferramenta | `grant_crosscheck` | Cruza valores orçamentários, metadados do projeto e anos do plano anual entre arquivos |
| Ferramenta | `grant_report` | Combina checklist, orçamento, materiais e checagens cruzadas em Markdown, JSON, SARIF e REP |
| Ferramenta | `grant_eligibility` | Gera um questionário estruturado de confirmação a partir de fatos/políticas fornecidos |
| Comando | `/grant` | Executa `check`, `budget`, `pack`, `report` ou `help` diretamente quando `ctx.commands` está montado |

## Configuração

Pacotes de checklist, esquemas de políticas datadas, subcomandos de `/grant` e códigos de erro estão documentados em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Execução estritamente local**: Lê apenas arquivos locais do workspace e recusa sessões vinculadas a host de execução remoto (`REMOTE_HOST_UNSUPPORTED`); nunca envia o conteúdo da proposta.
- **Apenas checklist de palavras-chave e estrutura**: Não emite previsões de aprovação, pareceres de revisão ou decisões oficiais de elegibilidade, e não inclui percentuais oficiais de custos indiretos nem cotas.
- **Formatos PDF e Office**: PDFs devem ser extraídos antes via `dsh-doc-anchor`; conversão `.doc`/`.docx` exige o kit local opcional DSH Office ou conversão prévia para `.md`/`.txt`.

## Compatibilidade

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1` · Node.js `>=24.9.0 <25 || >=26.13.1` · OS: Windows / macOS / Linux · License: Apache-2.0
<!-- automd:compat -->

## Extensões e uso avançado

- **Pacotes de checklist personalizados**: Forneça um pacote JSON personalizado para sobrescrever regras de itens, filtros `schemes`, `abstractMaxChars` e `minSectionChars`.
- **Verificação offline do selo**: Execute `dsh-rep-verify <record.rep.json> --objects <REP store>/objects` para verificar qualquer relatório selado offline.

## Perguntas frequentes

**Por que as ferramentas `grant_*` não aparecem no modo Chat do DeepSeek Harness?**
O modo Chat do DeepSeek Harness `0.3.0-rc.3+` restringe ferramentas do modelo a busca e fetch web; alterne para o modo Standard ou PTC para invocar `grant_*`, ou use `/grant`.

**O `grant_eligibility` decide se um candidato atende aos limites de idade ou cota da NSFC?**
Não. Ele apenas estrutura os fatos que você precisa confirmar frente ao edital oficial do ano vigente.

## Ecossistema e interoperabilidade

`dsh-grant-cn` combina-se com `dsh-research-core`, `dsh-doc-anchor`, `dsh-irb`, `dsh-dmp`, `dsh-nsfc-form-check` e `dsh-academic-workbench`. Veja todos os 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm test
pnpm build
```

Licenciado sob a [Licença Apache-2.0](LICENSE). Plugin comunitário, não afiliado à DeepSeek.

<!-- automd:footer -->
