/**
 * Optional runtime skill that teaches the agent the grant-check workflow.
 * @module dsh-grant-cn/skill
 */

/** Skill name in the catalog. */
export const GRANT_SKILL_NAME = 'grant-cn'

/** Catalog description. */
export const GRANT_SKILL_DESCRIPTION = '中文基金申请书提交前检查：清单、预算、材料包与密封报告；何时使用 grant_check/grant_budget/grant_pack/grant_report。'

/** Instruction body, loaded on demand. */
export const GRANT_SKILL_CONTENT = `# 中文基金申请书提交前检查

当用户要检查、准备或修改中文基金申请书（国家自然科学基金或类似基金）时加载本技能。它只做提交前 preflight，不做评审打分，也不预测能否中标。

## 工作流

1. 先拿到本子文本。优先用 \`grant_check\` 传工作区路径（.md/.txt）；有 Office kit 时 .doc/.docx 可直接转换，否则先加载 \`office\` 技能并用 \`document_convert\` 转成 .txt；PDF 先用 \`dsh-doc-anchor\` 抽取文本。
2. 先看 \`grant_check\` 的“缺失（核心）”逐项补齐；命中关键词或章节标题不代表论证充分。
3. 有预算表时用 \`grant_budget\`：可直接传文本/路径（Markdown 表格或“设备费：35 万元”行）。只在当年指南明确是包干制时才用 \`fundingMode: "lump-sum"\`；间接费用比例阈值只从当年指南取值并由调用方传入，不要自行编造。
4. 检查材料包用 \`grant_pack\`；要一份合并的可交付结果时用 \`grant_report\`，它把清单、预算和材料包写成 Markdown/JSON/SARIF 并封存 REP 记录。
5. 清单年度或项目类型变化时，用 \`scheme\` 指定项目类型、用 \`checklist\` 指向工作区中的 JSON 清单包；先在当前年度的官方指南/模板里核对，再修改检查。
6. 需要比较正文经费数字与预算、确认预算表是否在材料包中、比较项目名称/申请人/类型，或检查研究期限与年度计划年份时用 \`grant_crosscheck\`（项目名称/申请人/类型需要材料包里有可读的申请书文本）。资格/限项只用 \`grant_eligibility\` 整理需要向用户确认的事实；不要替用户判定资格或限项。

## 结果怎么读

- 关键词/章节命中只是结构提示。核心缺失项优先，其次是“正文提及但未形成章节”、占位符、章节过短、摘要超长和预算算术问题。
- 预算检查只验证算术、结构和调用方给出的阈值；不判断预算合理性。
- 材料包按文件名分类，可递归和算哈希；不打开文件内容判断材料内容是否合规。带日期的 \`requirements\` 可以按项目类型提高/降低缺失项严重级别。
- 跨文件检查只比较能提取到的经费数字、可读申请书中的项目名称/申请人/项目类型，以及研究期限与年度计划的年份范围；抽不到时会明确说明未比较或跳过。
- 记录路径是密封 REP 记录，可用 \`dsh-rep-verify\` 复核；证据里的字符锚点可回到原文核对。

## 可选建议

确定性检查之后，可以再给一段明确标注为“建议”的论证质量评估，引用章节或原文定位。不要把它说成评审结论；不要预测资助结果。参考文献可用 \`dsh-cite-verify\` 核验，数据共享/管理计划可用 \`dsh-dmp\`，PDF/LaTeX 可用 \`dsh-doc-anchor\`。

## 边界

- 不要在没有用户要求时改写或覆盖原文件；本子只读，写入只在插件配置的 root 下。
- 默认 persist=true 时，插件会把本子文本写入 REP 对象库；提醒用户注意工作区隐私和 .gitignore。
- DSH 的 Chat 模式不提供自定义工具；如果 grant_* 工具不在工具列表中，请改用 Standard/PTC 会话。`

/** Structural view of the optional skill registry. */
export interface SkillRegistryLike {
  register(skill: {
    readonly name: string
    readonly description: string
    readonly source: string
    readonly content: string
    readonly invocation?: { readonly modelInvocable: boolean; readonly userInvocable: boolean }
  }): () => void
}

/**
 * Register the skill into a skill registry.
 * @param registry - registry-like object.
 * @returns the registry disposer.
 */
export function registerGrantSkill(registry: SkillRegistryLike): () => void {
  return registry.register({
    name: GRANT_SKILL_NAME,
    description: GRANT_SKILL_DESCRIPTION,
    source: 'runtime',
    content: GRANT_SKILL_CONTENT,
  })
}
