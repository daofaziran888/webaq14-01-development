import type { EntryRow } from '@/data/types'

export const MODULE = 'peer_rev'
export const ENTITY = '同行评审'
export const NAME = '同行评审'
export const OPERATION_TERM = "确认同行评审"
export const FIELDS = ["评审编号", "评审意见", "评审结论", "刊号", "稿件标识", "经手编辑", "登记日期", "备注"]
export const REQUIRED_FIELDS = ["评审编号", "评审意见", "评审结论"]
export const STATUS_ORDER = ["拟稿", "待审读", "已核准", "已撤回"]
export const ACTION_RULES: Record<string, string> = {"确认同行评审": "已核准", "送交审读": "待审读", "申请撤回": "已撤回"}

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
      issues.push(`同行评审刊号${row['刊号']}对应研究报告不存在`)
    }
  }
  return issues
}

export function validateBusiness(values: Record<string, string>, allRows: Record<string, EntryRow[]>): string[] {
  const errors: string[] = []
  const REVIEW_NO_PATTERN = /^PS-\d{4}-\d{3,}$/
  if (!REVIEW_NO_PATTERN.test(values['评审编号']?.trim() ?? '')) {
    errors.push('评审编号格式应为 PS-年份-至少3位序号（如 PS-2024-001）')
  }
  if (values['评审意见']?.trim() && values['评审意见'].trim().length < 12) {
    errors.push('评审意见不能少于12个字符')
  }
  const KNOWN_CONCLUSIONS = ['建议发表', '修改后发表', '修改后再审', '不建议发表']
  if (values['评审结论']?.trim() && !KNOWN_CONCLUSIONS.includes(values['评审结论'].trim())) {
    errors.push(`评审结论必须为：${KNOWN_CONCLUSIONS.join('、')}`)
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
