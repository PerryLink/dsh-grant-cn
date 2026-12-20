<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-tool-card-2026-12-13.png" width="100%" alt="dsh-grant-cn tarjeta histórica de resultado real: la llamada grant_check en la interfaz Web de DeepSeek Harness con la ejecución de 19 elementos">

<sub>Captura real histórica (captura v0.1.13, DSH v0.3.0-rc.1, lista de 19 elementos): la tarjeta de `grant_check` con 19/19, atributo C y tipo de proyecto 其他, seguida de presupuesto (directo 35 + indirecto 6 = 41) y materiales (4 archivos, 2 problemas). No es un mockup. La salida 0.2.0 es más larga e incluye los elementos faltantes y la ruta del registro sellado; la captura se conserva por continuidad.</sub>

# dsh-grant-cn

Versión actual `0.2.3`.

**Antes de enviar: ¿está realmente la lista de comprobación, es correcta la aritmética del presupuesto, está armado el paquete de materiales y coinciden las cifras?**

*Preflight para solicitudes de financiación en chino en DeepSeek Harness: lista inicial de 26 elementos, análisis con secciones, aritmética y lectura de presupuestos, escaneo recursivo de materiales, conversión `.doc/.docx` mediante el Office kit opcional de DSH, comprobaciones entre documentos, un informe combinado sellado y superficies opcionales de skill, comando `/grant` y tarjetas Web. Es una lista de palabras clave y estructura, no un veredicto de revisión.*

[English](README.md) · [简体中文](README-zh.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

</div>

---

## Qué hace

- **`grant_check`** — comprueba 26 elementos: título, resumen, **atributo de pregunta científica A/B/C/D**, justificación, objetivos, contenido, plan, ruta técnica, innovación, viabilidad, base de investigación, condiciones, solicitante/equipo, presupuesto, justificación presupuestaria, ética, datos compartidos, cupo y referencias, además de la pregunta científica clave, el plan anual, los resultados esperados, proyectos en curso/completados, unidades colaboradoras y código de solicitud. Distingue coincidencias en títulos de sección y en el cuerpo; informa cobertura, faltantes críticos, atributos, tipo de proyecto, marcadores, secciones duplicadas y secciones cortas o resúmenes largos. Escribe un registro REP v1 sellado con anclas de carácter y cita. Acepta `.md/.txt`; `.doc/.docx` si el Office kit está montado; los PDF quedan fuera (`dsh-doc-anchor`).
- **`grant_budget`** — comprueba categorías, importes no negativos, duplicados, aritmética directo/indirecto/total, justificación por elemento y modo de suma global. Acepta `items`, texto de presupuesto (tabla Markdown o líneas como `设备费：35 万元`) o un archivo del espacio de trabajo. Las categorías y los límites opcionales de ratio indirecto los proporciona el llamador; se recomienda un objeto `policy` fechado. Categorías por defecto: **设备费, 业务费, 劳务费, 间接费用**.
- **`grant_pack`** — escanea recursivamente un directorio de materiales con límites de entradas y profundidad: solicitud, presupuesto, aprobación ética, compromiso/declaración, CV, acuerdos de colaboración y anexos de resultados. Los faltantes se clasifican con sugerencias; un archivo puede tener varios tipos; SHA-256 opcional por archivo; exporta JSON + Markdown. Una política `requirements` fechada puede subir o bajar la severidad de faltantes para un tipo de proyecto.
- **`grant_report`** — combina la comprobación, el presupuesto opcional, los materiales opcionales y las comprobaciones entre documentos en un informe sellado con Markdown, JSON, SARIF y el registro REP.
- **`grant_crosscheck`** — compara los importes de presupuesto mencionados en el texto con un resultado de presupuesto, avisa si se validó un presupuesto que falta en el paquete de materiales y, cuando hay una solicitud legible, compara el nombre, el solicitante y el tipo del proyecto, y comprueba los años del plan anual frente al periodo declarado.
- **`grant_eligibility`** — enumera datos a confirmar (edad, título, grado, institución, tipo de proyecto, proyectos activos, solicitudes del año, restricciones, unidades colaboradoras, situación laboral). Acepta un paquete de preguntas fechado; nunca decide elegibilidad ni cupo.
- **Superficies opcionales** — skill `grant-cn`, comando `/grant` y tarjetas Web. En DSH 0.3.0-rc.3 el modo Chat limita las herramientas del modelo a búsqueda y descarga web; use Standard o PTC.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-flow-v5-light.svg" width="100%" alt="Estructura de dsh-grant-cn: el texto o una ruta del espacio de trabajo pasa por 26 elementos con localizadores y consejos, después por aritmética y lectura de presupuesto, y luego por un escaneo recursivo de materiales; las salidas son JSON, Markdown, SARIF y un registro REP sellado">
</picture>

*Estructura: comprobar → presupuesto → paquete; la lista inicial de 26 elementos, el resultado presupuestario y el informe de materiales son salidas separadas; `grant_report` las combina en un informe sellado. Ninguna es un veredicto de revisión. Las etiquetas del diagrama son los nombres reales de herramientas y campos, por lo que sirve para los cinco idiomas.*

## Qué no hace

- **No emite juicios de revisión.** Una coincidencia de palabra clave o título ≠ un argumento adecuado; otra redacción puede pasar desapercibida. No predice "si será financiado".
- **No incorpora números de política.** Los ratios de costes indirectos, las reglas de cupo y la elegibilidad por edad/título no están codificados. `grant_budget` comprueba aritmética y estructura; los límites de ratio los proporciona el llamador (se recomienda una política fechada). `grant_eligibility` solo pide datos. Los límites de resumen/sección del paquete inicial son campos heurísticos del paquete y se pueden sobrescribir.
- **No analiza PDF.** Use `dsh-doc-anchor` para extraer texto. Word necesita el Office kit opcional o una conversión a `.md`/`.txt`.
- **No sube nada ni lee espacios de trabajo remotos.** Todo es local; una Session ligada a un host remoto falla explícitamente. La conversión opcional del Office kit es local y temporal.
- **No sustituye la plantilla oficial.** Los 26 elementos son una lista inicial, no el formulario de revisión del NSFC.
- **No juzga el contenido de los materiales ni el formato de páginas/fuentes/figuras.** El escaneo clasifica por nombre, puede recursar y calcular hash, pero no lee el documento para decidir si es adecuado.

## Elementos de la lista y severidades

Críticos (faltante = warning): título, resumen, atributo de pregunta científica, justificación, objetivos, contenido, plan, ruta técnica, innovación, viabilidad, base de investigación, presupuesto, justificación presupuestaria, pregunta científica clave, plan anual, resultados esperados.

No críticos (faltante = info): condiciones de trabajo, solicitante/equipo, ética, datos compartidos, cupo, referencias, proyectos en curso, proyectos completados, unidades colaboradoras, código de solicitud.

El paquete por defecto es `nsfc-starter@grant-cn/v0.2.0`; lleva `asOf`, nota de fuente, límites `abstractMaxChars` y `minSectionChars`, y una huella de contenido incluida en la identidad de la evidencia. Un paquete JSON propio puede sobrescribir elementos, filtros por tipo de proyecto y límites. El paquete integrado aplica los mismos 26 elementos a todos los tipos; los arreglos `schemes` de un elemento personalizado seleccionan elementos por tipo.

## Herramientas

### `grant_check`

`{ text? | path?, persist?, scheme?, checklist? }` → `{ ok, analysis, evidenceId?, recordPath?, recordHash?, manifestHash? }`.

`analysis` incluye secciones, hallazgos (localizador, coincidencia en título/cuerpo, sección), atributos, tipo de proyecto, avisos, marcadores, metadatos de la lista y límites opcionales. `persist` usa la configuración del plugin; una comprobación escribe un registro REP sellado y lo verifica antes de devolverlo.

### `grant_budget`

`{ items? | text? | path?, totalDirect?, totalIndirect?, total?, categories?, indirectCategories?, fundingMode?, policy?, unit? }` → `{ ok, budget }`.

`budget.valid` solo significa que no hay un problema de nivel fail. `policy` es `{ asOf, source?, indirectRatioMaxPercent?, indirectRatioMinPercent? }`; `asOf` es obligatorio.

### `grant_pack`

`{ path?, maxEntries?, depth?, hash?, requirements? }` → `{ ok, materials, exports: { json, markdown } }`.

`depth` es la profundidad máxima bajo la raíz (0 solo la raíz); `maxEntries` limita las visitas; `hash` calcula SHA-256 por archivo. `requirements` es `{ asOf, source?, scheme?, required: { kind: severity } }` y solo cambia la severidad de faltantes.

### `grant_report`

`{ text? | path?, persist?, scheme?, checklist?, budget?, materials?, materialRequirements? }` → `{ ok, analysis, budget?, materials?, materialRequirements?, crosschecks, evidenceIds, reportId, exports: { markdown, json, sarif }, recordPath?, recordHash?, manifestHash? }`.

`budget` usa la misma forma JSON que `grant_budget`; `materials` es una ruta de directorio; `materialRequirements` usa la forma de `requirements` de `grant_pack`. Los archivos se escriben en `<root>/exports/grant-report-<id>/`.

### `grant_crosscheck`

`{ text? | path?, scheme?, checklist?, budget?, materials? }` → `{ ok, checks, analysis, budget?, materials? }`.

Compara cifras explícitas que pueda extraer (total/directo/indirecto con unidad); si no encuentra ninguna, lo dice. También puede avisar de que hay presupuesto validado pero no hay archivo de presupuesto en los materiales, y comparar nombre, solicitante y tipo de proyecto cuando hay una solicitud legible, y marcar años del plan anual fuera del periodo declarado.

### `grant_eligibility`

`{ facts?, policy? }` → `{ ok, questions, answered, required, unansweredRequired, policy?, note }`.

`facts` es un objeto campo-valor. `policy` es un paquete de preguntas fechado: `{ asOf, source?, id?, version?, questions: [{ id, field, question, required? }] }`. El resultado es un cuestionario, nunca un veredicto de elegibilidad.

### Comando opcional `/grant`

```text
/grant check <path>
/grant budget <path>
/grant pack [dir]
/grant report <path> [budget-path] [materials-dir]
/grant help
```

Se ejecuta sin un turno del modelo y solo está disponible si el profile monta `ctx.commands`.

### Verificar un registro sellado

```sh
dsh-rep-verify <record.rep.json> --objects <REP store>/objects
```

Con el store local, `<REP store>` es `<root>/store`. Con `ctx.researchEvidence` montado, los objetos están en el store de ese servicio. La comprobación emite anclas de carácter con citas, por lo que el verificador también puede relocalizar el texto coincidente.

### Códigos de error

`INVALID_INPUT` · `NOT_FOUND` · `PATH_ESCAPE` · `NOT_A_FILE` · `NOT_A_DIRECTORY` · `TOO_LARGE` · `UNSUPPORTED_FILE` · `INVALID_CHECKLIST` · `CONVERSION_FAILED` · `REMOTE_HOST_UNSUPPORTED` · `PERMISSION_DENIED` · `IO_ERROR` · `STORE_ERROR`

Los fallos esperados se lanzan como subclase de `HarnessError`; los argumentos cruzados inválidos usan `ToolArgsError` (`INVALID_ARGS`).

## Compatibilidad e instalación

| | |
|---|---|
| DeepSeek Harness | **`dsh-v0.3.0-rc.4`**; la puerta del paquete se ejecutó con la cadena de herramientas 0.3.0-rc.4 y una instalación/arranque aislado del perfil web el 2026-12-18. El modo Chat oculta herramientas propias; use Standard o PTC. |
| Node | `^22.19.0 \|\| >=24.9.0` (probado `24.22.3`), solo ESM |
| Peers | `@perrylink/dsh-research-core ^0.1.0`; `@deepseek-ai/dsh-error`; `@deepseek-ai/dsh-tools`; `@deepseek-ai/cordis ^4.0.5-alpha.1 \|\| ~4.2.0-alpha.3`; `@deepseek-ai/schemastery ^3.18.5-alpha.1 \|\| ~3.20.0-alpha.3` |
| Dependencias de ejecución | **cero** |

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-grant-cn
dsh --profile <name> --dump-config | grep dsh-grant-cn
```

## Configuración

| Clave | Por defecto | Significado |
|---|---|---|
| `enabled` | `true` | `false` no monta nada |
| `root` | `.grant-cn` | raíz de store, registros y exportaciones; un valor relativo sigue el espacio de trabajo de la Session |
| `workspaceRoot` | `process.cwd()` | respaldo cuando no hay directorio de trabajo de Session (pruebas y biblioteca) |
| `maxChars` | `1000000` | límite de caracteres (si se supera falla, no trunca) |
| `persist` | `true` | si las comprobaciones escriben evidencia REP y registros sellados |
| `checklist` | vacío | ruta JSON opcional de lista, relativa al espacio de trabajo |
| `packMaxEntries` | `2000` | máximo de archivos por escaneo de materiales |
| `packMaxDepth` | `2` | máximo de niveles de directorio bajo la raíz de materiales |

## Límites de seguridad

- La solicitud es de solo lectura; las escrituras ocurren solo bajo `root`. Con `persist: true`, el texto se guarda en el store de objetos REP; mantenga `root` privado y fuera del control de versiones.
- La contención por `realpath` rechaza escapes por enlaces simbólicos; una Session en un host remoto se rechaza explícitamente.
- Lo que supera el límite falla en vez de truncarse; los archivos se rechazan por tamaño antes de leerse; la entrada binaria se rechaza.
- La conversión `.doc/.docx` usa el Office kit opcional de DSH; PDF se rechaza aquí y debe extraerse con `dsh-doc-anchor`.
- El escaneo de materiales es de solo lectura; solo se calcula hash cuando se pide (y `grant_report` lo hace como parte del informe).
- La tarjeta Web consume solo metadatos de presentación persistentes y acotados; no realiza E/S.

## Evaluación

La imagen principal es la captura real histórica registrada en `capture.json` y `docs/assets/dsh-grant-cn-tool-card-2026-12-13.png` (captura v0.1.13, DSH v0.3.0-rc.1). Se conserva como captura real; la salida 0.2.0 es más rica porque los faltantes y la ruta del registro sellado ahora llegan al modelo y a la tarjeta.

La suite tiene **42 pruebas en 7 archivos** (el resultado de la ejecución es la autoridad). Cubre numeración y títulos `（一）`/`（1）`, cobertura de 26 elementos, avisos de sección/cuerpo, paquetes de lista y filtros por tipo, aritmética y lectura de presupuestos, registros REP sellados y comprobaciones repetidas, recursión/hash/límites de materiales, conversión Office con kit falso, exportaciones del informe, comprobaciones entre documentos, preguntas de elegibilidad, comando `/grant`, contratos de error de herramientas, registro/render de la vista de cliente y manifiesto del paquete.

No se reclama un benchmark: la verdad de referencia es "¿un humano también diría que falta este elemento?", que requiere un corpus adjudicado; la evidencia actual son fixtures unitarios.

## Limitaciones conocidas (v0.2)

- Detección de palabras clave/títulos en chino; propuestas en inglés o mixtas pueden perderse.
- Los PDF no se analizan; Word requiere el Office kit o conversión.
- Las reglas de elegibilidad y cupo no se juzgan; la herramienta solo pide datos. Los números de política no están incluidos y deben venir de la guía vigente (use un objeto de política fechado).
- El paquete de materiales se clasifica por nombre de archivo; no se inspecciona el contenido. Las comprobaciones entre documentos ven cifras explícitas y, cuando es posible, los campos de nombre, solicitante y tipo cuando son legibles, y los años del plan anual frente al periodo declarado.
- No se comprueban legibilidad de figuras, fuentes, número de páginas u otros requisitos de formato.
- El modo Chat de DSH excluye herramientas de modelo propias; use Standard o PTC.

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
