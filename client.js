// dsh-grant-cn browser half.
// Plain browser script: no import/export. Loaded by DSH client-modules through
// package.json#dsh.client and exports["./client"].
window.__ModuleLoader__.load({
  id: 'dsh-grant-cn',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'dshGrantCn'

    const en = {
      title: 'Grant preflight',
      preparing: 'preparing',
      running: 'running',
      failed: 'failed',
      output: 'Tool output',
      coverage: 'Coverage',
      scheme: 'type',
      attributes: 'attributes',
      none: 'none',
      missing: 'Missing',
      warnings: 'Warnings',
      record: 'Sealed record',
      evidence: 'evidence',
      valid: 'pass',
      invalid: 'not pass',
      direct: 'direct',
      indirect: 'indirect',
      total: 'total',
      files: 'files',
      issues: 'issues',
      ready: 'ready',
      notReady: 'not ready',
      report: 'Report',
      json: 'JSON',
      sarif: 'SARIF',
      open: 'Open',
      details: 'Details',
    }

    const zh = {
      title: '基金本子检查',
      preparing: '准备中',
      running: '运行中',
      failed: '失败',
      output: '工具输出',
      coverage: '覆盖',
      scheme: '类型',
      attributes: '属性',
      none: '未识别',
      missing: '缺失',
      warnings: '提醒',
      record: '密封记录',
      evidence: '证据',
      valid: '通过',
      invalid: '未通过',
      direct: '直接',
      indirect: '间接',
      total: '合计',
      files: '文件',
      issues: '问题',
      ready: '就绪',
      notReady: '未就绪',
      report: '报告',
      json: 'JSON',
      sarif: 'SARIF',
      open: '打开',
      details: '详情',
    }

    function isRecord(value) {
      return typeof value === 'object' && value !== null && !Array.isArray(value)
    }

    function outputText(block) {
      if (!Array.isArray(block.content)) return ''
      return block.content
        .map(part => part.type === 'text' ? part.text : JSON.stringify(part))
        .join('\n')
    }

    function PathButton(props) {
      const { path, label, openFile, t } = props
      return h('button', {
        type: 'button',
        title: path,
        onClick: () => { if (typeof openFile === 'function') openFile(path) },
        style: {
          border: 0, padding: 0, background: 'transparent', color: 'inherit',
          font: 'inherit', textAlign: 'left', textDecoration: 'underline',
          cursor: 'pointer', overflowWrap: 'anywhere',
        },
      }, `${t('open')} ${label}`)
    }

    function Details(props) {
      const { block, t } = props
      const text = outputText(block)
      if (text === '') return null
      return h('details', null,
        h('summary', null, t('details')),
        h('pre', { style: { whiteSpace: 'pre-wrap', margin: 0 } }, text))
    }

    function GrantRow(props) {
      const { phase, block, toolName, openFile, t: rawTranslate } = props
      const t = typeof rawTranslate === 'function' ? rawTranslate : key => key
      if (phase !== 'result') {
        return h('div', { 'data-tool': toolName, 'data-state': phase },
          h('span', null, t('title')),
          h('span', { 'aria-hidden': true }, ' · '),
          h('span', null, t(phase === 'preparing' ? 'preparing' : 'running')))
      }
      const meta = isRecord(block.meta) ? block.meta : null
      if (block.isError === true || meta === null) {
        return h('div', { 'data-tool': toolName, 'data-state': block.isError ? 'error' : 'ok' },
          h('div', null, `${t('title')} · ${block.isError ? t('failed') : toolName}`),
          h(Details, { block, t }))
      }
      if (meta.kind === 'grant-check') {
        const missing = Array.isArray(meta.missing) ? meta.missing : []
        const warnings = Array.isArray(meta.warnings) ? meta.warnings : []
        const attributes = Array.isArray(meta.attributes) ? meta.attributes : []
        return h('div', { 'data-tool': toolName, 'data-state': 'ok', style: { display: 'flex', flexDirection: 'column', gap: 3 } },
          h('div', null,
            `${t('coverage')} ${meta.present}/${meta.total} (${(Number(meta.coverage) * 100).toFixed(0)}%) · ${t('scheme')} ${meta.scheme} · ${t('attributes')} ${attributes.length === 0 ? t('none') : attributes.join('、')}`),
          missing.length === 0 ? null : h('div', null, `${t('missing')}：${missing.join('、')}`),
          warnings.length === 0 ? null : h('div', null, `${t('warnings')}：${warnings.join('；')}`),
          meta.recordPath === undefined ? null : h(PathButton, { path: meta.recordPath, label: t('record'), openFile, t }),
          h(Details, { block, t }))
      }
      if (meta.kind === 'grant-budget') {
        const failures = Array.isArray(meta.failures) ? meta.failures : []
        const warnings = Array.isArray(meta.warnings) ? meta.warnings : []
        return h('div', { 'data-tool': toolName, 'data-state': 'ok', style: { display: 'flex', flexDirection: 'column', gap: 3 } },
          h('div', null,
            `${meta.valid ? t('valid') : t('invalid')} · ${t('direct')} ${meta.direct} + ${t('indirect')} ${meta.indirect} = ${t('total')} ${meta.total}${meta.unit === undefined ? '' : ` ${meta.unit}`}`),
          failures.length === 0 ? null : h('div', null, failures.join('；')),
          warnings.length === 0 ? null : h('div', null, warnings.join('；')),
          h(Details, { block, t }))
      }
      if (meta.kind === 'grant-pack') {
        const issues = Array.isArray(meta.issues) ? meta.issues : []
        return h('div', { 'data-tool': toolName, 'data-state': 'ok', style: { display: 'flex', flexDirection: 'column', gap: 3 } },
          h('div', null,
            `${meta.ready ? t('ready') : t('notReady')} · ${meta.files} ${t('files')} · ${meta.issueCount} ${t('issues')}`),
          issues.length === 0 ? null : h('div', null, issues.map(issue => `${issue.severity}: ${issue.code}`).join('；')),
          isRecord(meta.exports) && typeof meta.exports.markdown === 'string'
            ? h(PathButton, { path: meta.exports.markdown, label: t('report'), openFile, t })
            : null,
          h(Details, { block, t }))
      }
      if (meta.kind === 'grant-report') {
        const missing = Array.isArray(meta.missing) ? meta.missing : []
        const crosschecks = Array.isArray(meta.crosschecks) ? meta.crosschecks : []
        return h('div', { 'data-tool': toolName, 'data-state': 'ok', style: { display: 'flex', flexDirection: 'column', gap: 3 } },
          h('div', null,
            `${t('coverage')} ${meta.present}/${meta.total} (${(Number(meta.coverage) * 100).toFixed(0)}%) · ${t('scheme')} ${meta.scheme}`),
          missing.length === 0 ? null : h('div', null, `${t('missing')}：${missing.join('、')}`),
          crosschecks.length === 0 ? null : h('div', null, crosschecks.map(check => `[${check.status}] ${check.code}`).join('；')),
          meta.recordPath === undefined ? null : h(PathButton, { path: meta.recordPath, label: t('record'), openFile, t }),
          meta.reportPath === undefined ? null : h(PathButton, { path: meta.reportPath, label: t('report'), openFile, t }),
          meta.jsonPath === undefined ? null : h(PathButton, { path: meta.jsonPath, label: t('json'), openFile, t }),
          meta.sarifPath === undefined ? null : h(PathButton, { path: meta.sarifPath, label: t('sarif'), openFile, t }),
          h(Details, { block, t }))
      }
      if (meta.kind === 'grant-crosscheck') {
        const checks = Array.isArray(meta.checks) ? meta.checks : []
        return h('div', { 'data-tool': toolName, 'data-state': 'ok', style: { display: 'flex', flexDirection: 'column', gap: 3 } },
          h('div', null, `crosscheck · ${checks.length}`),
          checks.length === 0 ? null : h('div', null, checks.map(check => `[${check.status}] ${check.code}`).join('；')),
          h(Details, { block, t }))
      }
      if (meta.kind === 'grant-eligibility') {
        return h('div', { 'data-tool': toolName, 'data-state': 'ok', style: { display: 'flex', flexDirection: 'column', gap: 3 } },
          h('div', null, `questions ${meta.questions} · answered ${meta.answered} · required unanswered ${meta.unansweredRequired}`),
          h(Details, { block, t }))
      }
      return h('div', { 'data-tool': toolName, 'data-state': 'ok' },
        h('div', null, toolName),
        h(Details, { block, t }))
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'dsh-grant-cn: dictionaries')
        for (const key of ['grant_check', 'grant_budget', 'grant_pack', 'grant_report', 'grant_crosscheck', 'grant_eligibility']) {
          ctx.slots.inject('tool.call.toolview', () => ctx.slots.register({
            name: 'tool.call.toolview',
            key,
            locale: NS,
          }, GrantRow))
        }
      },
    }
  },
})
