<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-tool-card-2026-12-13.png" width="100%" alt="Tarjeta real del resultado de dsh-grant-cn: la llamada grant_check expandida en la interfaz web de DeepSeek Harness, con sus argumentos de entrada y la salida real">

<sub>la lista de 19 elementos acierta 19/19, atributo de cuestión científica C, tipo de proyecto 其他; el mismo turno aprueba la aritmética del presupuesto (directos 35 + indirectos 6 = 41) y escanea un paquete de 4 archivos con 2 problemas.</sub>

# dsh-grant-cn

Versión actual `0.1.14`.

**Antes de enviar: ¿está completa la lista de comprobación, es correcta la aritmética del presupuesto y está realmente montado el paquete de materiales?**

*Una lista de partida para solicitudes de subvención chinas (Fundación Nacional de Ciencias Naturales de China y similares): 19 comprobaciones de estructura / atributo / declaraciones, validación aritmética y estructural del presupuesto, y un escaneo del paquete de materiales. Una lista de palabras clave, no un veredicto de revisión.*

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

</div>

---

## Qué hace

- **`grant_check`** — comprueba 19 elementos: título del proyecto, resumen, **atributo de cuestión científica A/B/C/D**, justificación, objetivos, contenido de investigación, plan de investigación, ruta técnica, innovación, viabilidad, base de investigación, condiciones de trabajo, solicitante/equipo, presupuesto, justificación del presupuesto, ética, compartición de datos, cupo y referencias. Un acierto lleva un localizador de caracteres; un elemento ausente lleva un consejo. También informa de la cobertura, los elementos centrales ausentes, los atributos detectados y el tipo de proyecto (青年/面上/重点/优青/杰青/otro — solo metadatos).
- **`grant_budget`** — comprueba que las categorías estén en la lista permitida, que los importes no sean negativos, que ninguna categoría se repita, que las sumas directa / indirecta / total coincidan con los importes de los elementos y que se dé al menos una base de cálculo. Categorías por defecto: **设备费 equipo, 业务费 operación, 劳务费 mano de obra, 间接费用 indirectos** — las tres categorías de costes directos que la NSFC usa desde 2021 más los costes indirectos; `categories` puede sustituirlas.
- **`grant_pack`** — escanea un directorio de materiales: texto de la solicitud, hoja de presupuesto, aprobación ética, compromiso/declaración, CV y anexos de resultados representativos; los elementos ausentes se clasifican con consejos; devuelve JSON + Markdown.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-flow-v5-light.svg" width="100%" alt="dsh-grant-cn estructura: el texto de la solicitud o una ruta del espacio de trabajo pasa por 19 comprobaciones de palabras clave con localizadores de caracteres y consejos, luego por la aritmética y la estructura del presupuesto, y después por un escaneo del paquete de materiales solo por nombre de archivo; las salidas son JSON, Markdown y un registro de evidencia REP v1, y la decisión final queda en el solicitante y los revisores">
</picture>

*Estructura: comprobación → presupuesto → paquete; la lista de 19 elementos, el resultado del presupuesto y el informe de materiales son tres salidas separadas, y ninguna es un veredicto de revisión. Las etiquetas de token dentro del diagrama son los nombres reales de herramientas y campos, así que la misma imagen sirve para los cinco idiomas.*

## Qué no hace

- **Sin juicio de revisión.** Un acierto de palabra clave ≠ un argumento adecuado; otra redacción puede pasarse por alto. La salida no predice "¿me lo financiarán?".
- **Sin cifras de política integradas.** Los ratios de costes indirectos, las reglas de cupo y la elegibilidad por edad/título siguen la guía del año en curso; el plugin no las codifica — `grant_budget` solo comprueba aritmética y estructura.
- **Sin análisis de docx/pdf.** Convierte primero a `.md`/`.txt`; para PDF, extrae el texto con `dsh-doc-anchor`.
- **Sin subida, sin conversión, sin renombrado.** El paquete de materiales solo se escanea en modo lectura.
- **Sin sustituir la plantilla oficial.** Los 19 elementos son una lista de partida, no el formulario de revisión de la NSFC.

## Elementos de la lista y severidades

Elementos centrales (ausente = warning): título del proyecto, resumen, atributo de cuestión científica, justificación, objetivos, contenido de investigación, plan de investigación, ruta técnica, innovación, viabilidad, base de investigación, presupuesto, justificación del presupuesto.

Elementos no centrales (ausente = info): condiciones de trabajo, solicitante/equipo, ética, compartición de datos, cupo, referencias.

## Herramientas

### `grant_check`

`{ text? | path?, persist? }` → `{ ok, analysis, evidenceId?, recordPath? }`.

### `grant_budget`

`{ items: [{category, amount, note?}], totalDirect?, totalIndirect?, total?, categories?, indirectCategories? }` → `{ ok, budget }`.

`budget.valid` solo significa que no hay ningún problema de nivel fail.

### `grant_pack`

`{ path? }` → `{ ok, materials, exports: {json, markdown} }`.

### Códigos de error

`INVALID_INPUT` · `NOT_FOUND` · `PATH_ESCAPE` · `NOT_A_FILE` · `NOT_A_DIRECTORY` · `TOO_LARGE` · `UNSUPPORTED_FILE` · `STORE_ERROR`

## Compatibilidad e instalación

| | |
|---|---|
| DeepSeek Harness | **`dsh-v0.3.0-rc.1`** (verificado 2026-12-12); peer `>=0.1.2-rc.1 <0.2.0 \|\| >=0.1.5-alpha.1 <0.2.0 \|\| >=0.1.6-0 <0.2.0 \|\| >=0.1.7-0 <0.2.0 \|\| >=0.2.0-0 <0.4.0-0 \|\| >=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0 \|\| >=0.3.0-0 <0.4.0-0` |
| Node | `^22.19.0 \|\| >=24.9.0` (probado `24.22.1`), solo ESM |
| Peers | `@perrylink/dsh-research-core ^0.1.0`, `@deepseek-ai/cordis ^4.0.5-alpha.1 \|\| ~4.2.0-alpha.3`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 \|\| ~3.20.0-alpha.3` |
| Dependencias en tiempo de ejecución | **cero** |

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-grant-cn
dsh --profile <name> --dump-config | grep dsh-grant-cn
```

## Configuración

| Clave | Valor por defecto | Significado |
|---|---|---|
| `enabled` | `true` | `false` no monta nada |
| `root` | `.grant-cn` | raíz del almacén, los registros y las exportaciones |
| `workspaceRoot` | `process.cwd()` | las rutas deben quedarse dentro |
| `maxChars` | `1000000` | tope de caracteres (por encima falla, nunca trunca) |
| `persist` | `true` | si se escriben la evidencia REP y los registros |

## Límites de seguridad

- La solicitud es de solo lectura; las escrituras ocurren solo bajo `root`.
- La contención por `realpath` rechaza escapes por enlaces simbólicos.
- docx/pdf se rechazan explícitamente; una entrada fuera de límite falla en lugar de truncarse; los archivos se rechazan por tamaño en bytes antes de leerse.
- El escaneo de materiales mira solo nombres de archivo y no abre contenidos.

## Evaluación

El hero del README es ahora una **captura real de la tarjeta de resultado de la herramienta**, `docs/assets/dsh-grant-cn-tool-card-2026-12-13.png`: la salida real de la herramienta se convirtió con `make-session.mjs` en una sesión fixture v4 validada por el host, la renderizó la interfaz web de DSH v0.3.0-rc.1 en un `DSH_HOME` aislado y se capturó con Playwright (2026-12-13; este repositorio no incluye `samples/quickstart`, así que la entrada es la entrada legal mínima construida a partir del esquema de la herramienta y el README, marcada `input_constructed: true` en el spec; tubería de captura: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md)). Los banners hero antiguos generados, el diagrama de flujo y las imágenes de demostración permanecen en `docs/assets/` para enlaces externos.

![dsh-grant-cn: una mockup ilustrativo (salida real renderizada) de las puertas del repositorio — la compilación TypeScript, la suite de 3 archivos y la comprobación de la superficie del paquete, todo sin conexión](https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-demo.gif)

*Animado: stdout real de `pnpm run build` → `pnpm test` → `pnpm run verify:package` del propio repositorio (fixtures sin conexión, sin red; reejecutado el 2026-11-21). La suite pasa 20 pruebas en 3 archivos.*

**20 pruebas**: división de secciones numeradas en chino, una solicitud completa con 19/19, elementos ausentes y avisos de atributo para una solicitud vacía, los cuatro atributos y la detección del tipo de proyecto (incluida la coincidencia prioritaria 优青/杰青), presupuesto (pasa consistente, suma que no cuadra, importe negativo, categoría desconocida, categoría duplicada, presupuesto vacío, sin base de cálculo, importe inválido que no envenena los totales), runtime (registro REP válido, lectura de archivos, rechazo fuera del espacio de trabajo / binario / fuera de límite incluido el tope de bytes antes de leer, validación de campos del presupuesto), escaneo del paquete de materiales y exportaciones, esquemas de herramientas y ramas de fallo, contrato del paquete.

No se declara ningún benchmark: la verdad de referencia es "¿un humano también consideraría ausente este elemento?", lo que requiere un corpus adjudicado; la evidencia actual son fixtures unitarios.

## Limitaciones conocidas (v0.1)

- Detección por palabras clave en chino; las solicitudes en inglés o mixtas se pasarán por alto.
- No se comprueban la elegibilidad (edad, título, número de proyectos en curso, reglas de cupo) ni los ratios presupuestarios del año en curso.
- El paquete de materiales se juzga por nombre de archivo y un solo nivel de directorio.
- No se comprueban la legibilidad de figuras, las fuentes, el número de páginas ni otros requisitos de formato.

## Licencia

Apache-2.0. Sin código de terceros en tiempo de ejecución.

## Familia y agradecimientos

<details>
<summary>Desplegar todos los plugins</summary>

| Plugin | Estado |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver el README del repositorio |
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
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 CONGELADO — ver el README del repo |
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
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
