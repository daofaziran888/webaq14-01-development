import type { EntryRow } from '@/data/types'

export const MODULE = 'abstract'
export const ENTITY = '摘要索引'
export const NAME = '摘要索引'
export const OPERATION_TERM = "确认摘要索引"
export const FIELDS = ["摘要编号", "核心发现", "关键词", "刊号", "稿件标识", "经手编辑", "登记日期", "备注"]
export const REQUIRED_FIELDS = ["摘要编号", "核心发现", "关键词"]
export const STATUS_ORDER = ["拟稿", "待审读", "已核准", "已撤回"]
export const ACTION_RULES: Record<string, string> = {"确认摘要索引": "已核准", "送交审读": "待审读", "申请撤回": "已撤回"}

export function validate(values: Record<string, string>): string[] {
  return REQUIRED_FIELDS.filter((field) => !values[field]?.trim())
}

export function actionTarget(action: string): string | undefined {
  return ACTION_RULES[action]
}

export function crossReference(rows: EntryRow[], otherModuleRows: Record<string, EntryRow[]>) {
  const issues: string[] = []
  const reportRows = otherModuleRows['report'] ?? []
  const reportPubNums = new Set(reportRows.map(r => r['刊号']))
  for (const row of rows) {
    if (row['刊号'] && !reportPubNums.has(row['刊号'] as string)) {
      issues.push(`摘要索引刊号${row['刊号']}对应研究报告不存在`)
    }
  }
  return issues
}

export function validateBusiness(values: Record<string, string>, allRows: Record<string, EntryRow[]>): string[] {
  const errors: string[] = []
  const ABS_NO_PATTERN = /^ZY-\d{4}-\d{3,}$/
  if (!ABS_NO_PATTERN.test(values['摘要编号']?.trim() ?? '')) {
    errors.push('摘要编号格式应为 ZY-年份-至少3位序号（如 ZY-2024-001）')
  }
  if (values['核心发现']?.trim() && values['核心发现'].trim().length < 10) {
    errors.push('核心发现不能少于10个字符')
  }
  if (values['关键词']?.trim()) {
    const keywords = values['关键词'].trim().split(/[,，;；\s]+/).filter(Boolean)
    if (keywords.length < 3) errors.push('关键词至少需要3个，用逗号分隔')
  }
  return errors
}

export function domainSnapshot(rows: EntryRow[]) {
  return {
    module: MODULE,
    entity: ENTITY,
    artifact: `${ENTITY}状态记录`,
    count: rows.length,
    abnormal: rows.filter((row) => row.abnormal).length,
    byStatus: Object.fromEntries(
      STATUS_ORDER.map((status) => [status, rows.filter((row) => row.status === status).length]),
    ),
  }
}
