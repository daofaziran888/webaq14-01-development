import type { EntryRow } from '@/data/types'

export const MODULE = 'quality_check'
export const ENTITY = '质量核查'
export const NAME = '质量核查'
export const OPERATION_TERM = "确认质量核查"
export const FIELDS = ["核查编号", "核查结果", "核查人员", "刊号", "稿件标识", "经手编辑", "登记日期", "备注"]
export const REQUIRED_FIELDS = ["核查编号", "核查结果", "核查人员"]
export const STATUS_ORDER = ["拟稿", "待审读", "已核准", "已撤回"]
export const ACTION_RULES: Record<string, string> = {"确认质量核查": "已核准", "送交审读": "待审读", "申请撤回": "已撤回"}

export function validate(values: Record<string, string>): string[] {
  return REQUIRED_FIELDS.filter((field) => !values[field]?.trim())
}

export function actionTarget(action: string): string | undefined {
  return ACTION_RULES[action]
}

export function crossReference(rows: EntryRow[], otherModuleRows: Record<string, EntryRow[]>) {
  const issues: string[] = []
  const resultRows = otherModuleRows['result_set'] ?? []
  const resultPubNums = new Set(resultRows.map(r => r['刊号']))
  for (const row of rows) {
    if (row['刊号'] && !resultPubNums.has(row['刊号'] as string)) {
      issues.push(`质量核查刊号${row['刊号']}对应结果数据集不存在`)
    }
  }
  return issues
}

export function validateBusiness(values: Record<string, string>, allRows: Record<string, EntryRow[]>): string[] {
  const errors: string[] = []
  const QC_NO_PATTERN = /^ZL-\d{4}-\d{3,}$/
  if (!QC_NO_PATTERN.test(values['核查编号']?.trim() ?? '')) {
    errors.push('核查编号格式应为 ZL-年份-至少3位序号（如 ZL-2024-001）')
  }
  const KNOWN_RESULTS = ['合格', '基本合格', '不合格', '需整改', '免检']
  if (values['核查结果']?.trim() && !KNOWN_RESULTS.includes(values['核查结果'].trim())) {
    errors.push(`核查结果必须为：${KNOWN_RESULTS.join('、')}`)
  }
  if (values['核查人员']?.trim() && values['核查人员'].trim().length < 2) {
    errors.push('核查人员名称不能少于2个字符')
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
