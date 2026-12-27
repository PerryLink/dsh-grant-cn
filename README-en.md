# dsh-grant-cn

[![npm version](https://img.shields.io/npm/v/dsh-grant-cn?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-grant-cn)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![dshfind downloads](https://dshfind.com/api/badge/PerryLink/dsh-grant-cn?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-grant-cn?ref=badge)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

**中文基金申请书提交前检查插件（DeepSeek Harness）：提供 26 项可配置起步清单、章节与占位符检查、预算算术与文本解析、递归材料包扫描与哈希、跨文件核对、密封 REP 自查报告，以及可选 /grant 命令与 Web 工具卡片。**

<!-- automd:compat -->
> Compatibility: DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · License `Apache-2.0`
<!-- /automd:compat -->

> Community plugin maintained by PerryLink (not affiliated with DeepSeek).

## Quick Start

1. Install in your DSH profile:

```bash
dsh plugin --profile <name> add dsh-grant-cn
```

2. Verify the plugin is mounted:

```bash
# macOS / Linux
dsh --profile <name> --dump-config | grep -A4 'perrylink-grant-cn'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'perrylink-grant-cn' -Context 0,4
```

3. Uninstall anytime:

```bash
dsh plugin --profile <name> remove dsh-grant-cn
```

### Try this first after install

> Use dsh-grant-cn to run a quick dry-run check on my current workspace and summarize the results.

### Install from DSH Desktop Marketplace

Browse all PerryLink plugins inside DSH Desktop: **Marketplace -> Sources -> Add Source -> paste** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **-> Select**. Installation still goes through npm identity verification and your confirmation.

## Capabilities

- **Declared Capabilities**: `tools:register`
- **DSH 0.4.0-rc.1 Ready**: Uses Cordis 4.x lifecycle management, cancellation propagation, and strict schema validation.

## Permissions & Security Boundary

- **Declared Capabilities**: `tools:register`
- **Local-First Execution**: Runs inside your local DeepSeek Harness runtime with zero telemetry sent to PerryLink.
- **Compatibility**: DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25 || >=26.13.1`.

## Development & License

```bash
pnpm install
pnpm test
```

Released under the Apache-2.0 License.
