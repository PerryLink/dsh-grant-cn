# dsh-grant-cn

**Verificación previa al envío para propuestas de subvenciones en China: lista de control inicial de 26 elementos, aritmética presupuestaria, escaneo recursivo de materiales, comprobaciones cruzadas entre documentos e informes sellados REP v1.**

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

![dsh-grant-cn historical real tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-grant-cn-tool-card-2026-12-13.png)

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **3,922** (2026-11-08 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-grant-cn); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-grant-cn` ofrece una autocomprobación estructurada previa al envío para propuestas de subvenciones en China (como solicitudes estilo NSFC) dentro de DeepSeek Harness. Ejecuta una lista de control inicial configurable de 26 elementos con localizadores de caracteres, valida la aritmética presupuestaria y tablas de texto, escanea recursivamente una carpeta de materiales con hash SHA-256 opcional, cruza cifras y metadatos del proyecto entre archivos y genera un informe combinado sellado REP v1.

## Inicio rápido

Instala `dsh-research-core` y `dsh-grant-cn` en tu perfil de DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-grant-cn
```

Ejecuta `grant_check` sobre el texto de tu propuesta (`.md`/`.txt`, o `.doc`/`.docx` cuando el kit opcional DSH Office está montado), valida cifras con `grant_budget`, escanea adjuntos con `grant_pack` o combina todo mediante `grant_report` (o `/grant report <path>`).

## Capacidades principales

- **Lista de control inicial de 26 elementos (`grant_check`)**: Comprueba 16 elementos principales (título, resumen, atributo de cuestión científica A/B/C/D, fundamento, objetivos, contenido, plan, ruta técnica, innovación, viabilidad, base previa, presupuesto, justificación presupuestaria, cuestión científica clave, plan anual, resultados esperados) y 10 elementos complementarios, marcando marcadores de posición, encabezados duplicados y secciones cortas/excesivas mientras escribe un registro sellado REP v1.
- **Aritmética y análisis presupuestario (`grant_budget`)**: Valida categorías (`设备费`, `业务费`, `劳务费`, `间接费用` por defecto), valores no negativos, duplicados, aritmética directa/indirecta/total, justificación por partida, modo de suma global y políticas de proporciones fechadas proporcionadas por el usuario.
- **Escaneo recursivo de materiales (`grant_pack`)**: Clasifica texto de solicitud, hoja presupuestaria, aprobación ética, declaraciones, currículums, acuerdos de cooperación y productos representativos con límites configurables de profundidad/entradas y hash SHA-256 opcional.
- **Comprobaciones cruzadas e informe combinado (`grant_crosscheck`, `grant_report`)**: Concilia cifras presupuestarias declaradas, metadatos del proyecto y años del plan anual entre archivos, exportando Markdown, JSON, SARIF 2.1.0 y un registro sellado REP v1.
- **Cuestionario de hechos de elegibilidad (`grant_eligibility`) y superficies opcionales**: Lista los hechos a confirmar (edad, cargo, proyectos activos, entidades colaboradoras) sin emitir dictamen de elegibilidad; opcionalmente monta la habilidad `grant-cn`, el comando `/grant` y tarjetas Web.

## Cómo funciona

![dsh-grant-cn preflight pipeline](docs/assets/dsh-grant-cn-flow-v5-light.svg)

1. `grant_check` analiza la propuesta en secciones, evalúa el paquete integrado `nsfc-starter@grant-cn/v0.2.0` (o un paquete JSON personalizado), adjunta anclas de carácter/cita y sella un registro REP v1.
2. `grant_budget` y `grant_pack` auditan tablas presupuestarias y directorios de adjuntos de forma independiente.
3. `grant_crosscheck` y `grant_report` concilian cifras y metadatos entre artefactos y exportan Markdown, JSON y SARIF en `<root>/exports/grant-report-<id>/`.

## Comandos, herramientas e interfaz

| Superficie | Nombre | Propósito |
| --- | --- | --- |
| Herramienta | `grant_check` | Ejecuta la lista de 26 elementos con localizadores y sella un registro REP v1 |
| Herramienta | `grant_budget` | Valida categorías presupuestarias, aritmética directa/indirecta/total y políticas de proporciones fechadas |
| Herramienta | `grant_pack` | Escanea recursivamente un directorio de materiales con hash SHA-256 opcional |
| Herramienta | `grant_crosscheck` | Cruza cifras presupuestarias, metadatos del proyecto y años del plan anual entre archivos |
| Herramienta | `grant_report` | Combina lista, presupuesto, materiales y comprobaciones cruzadas en Markdown, JSON, SARIF y REP |
| Herramienta | `grant_eligibility` | Genera un cuestionario estructurado de confirmación a partir de hechos/políticas suministrados |
| Comando | `/grant` | Ejecuta `check`, `budget`, `pack`, `report` o `help` directamente cuando `ctx.commands` está montado |

## Configuración

Los paquetes de lista de control, esquemas de políticas fechadas, subcomandos de `/grant` y códigos de error están documentados en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Ejecución estrictamente local**: Lee solo archivos locales del espacio de trabajo y rechaza sesiones vinculadas a un host de ejecución remoto (`REMOTE_HOST_UNSUPPORTED`); nunca sube el contenido de la propuesta.
- **Lista de palabras clave y estructura únicamente**: No emite predicciones de financiación, veredictos de revisión ni dictámenes oficiales de elegibilidad, y no incluye proporciones oficiales de costes indirectos ni cuotas.
- **Formatos PDF y Office**: Los PDF deben extraerse primero con `dsh-doc-anchor`; la conversión `.doc`/`.docx` requiere el kit local opcional DSH Office o conversión previa a `.md`/`.txt`.

## Compatibilidad

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1` · Node.js `>=24.9.0 <25 || >=26.13.1` · OS: Windows / macOS / Linux · License: Apache-2.0
<!-- automd:compat -->

## Extensiones y uso avanzado

- **Paquetes de verificación personalizados**: Proporciona un paquete JSON personalizado para sobrescribir reglas, filtros `schemes`, `abstractMaxChars` y `minSectionChars`.
- **Verificación de sellado sin conexión**: Ejecuta `dsh-rep-verify <record.rep.json> --objects <REP store>/objects` para verificar cualquier informe sellado sin conexión.

## Preguntas frecuentes

**¿Por qué no aparecen las herramientas `grant_*` en el modo Chat de DeepSeek Harness?**
El modo Chat de DeepSeek Harness `0.3.0-rc.3+` restringe las herramientas del modelo a búsqueda y obtención web; cambia al modo Standard o PTC para invocar `grant_*`, o utiliza `/grant`.

**¿`grant_eligibility` decide si un solicitante cumple los límites de edad o cupo de NSFC?**
No. Solo estructura los hechos que debes confirmar frente a la guía oficial del año vigente.

## Ecosistema e interoperabilidad

`dsh-grant-cn` se combina con `dsh-research-core`, `dsh-doc-anchor`, `dsh-irb`, `dsh-dmp`, `dsh-nsfc-form-check` y `dsh-academic-workbench`. Consulta los 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm test
pnpm build
```

Con licencia [Apache-2.0](LICENSE). Complemento comunitario, no afiliado a DeepSeek.

<!-- automd:footer -->
