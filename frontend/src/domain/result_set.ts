import type { EntryRow } from '@/data/types'

export const MODULE = 'result_set'
export const ENTITY = '结果数据集'
export const NAME = '结果数据集'
export const OPERATION_TERM = "确认结果数据集"
export const FIELDS = ["数据集编号", "样本量", "统计指标", "刊号", "稿件标识", "经手编辑", "登记日期", "备注"]
export const REQUIRED_FIELDS = ["数据集编号", "样本量", "统计指标"]
export const STATUS_ORDER = ["拟稿", "待审读", "已核准", "已撤回"]
export const ACTION_RULES: Record<string, string> = {"确认结果数据集": "已核准", "送交审读": "待审读", "申请撤回": "已撤回"}

export function validate(values: Record<string, string>): string[] {
  return REQUIRED_FIELDS.filter((field) => !values[field]?.trim())
}

export function actionTarget(action: string): string | undefined {
  return ACTION_RULES[action]
}

export function crossReference(rows: EntryRow[], otherModuleRows: Record<string, EntryRow[]>) {
  const issues: string[] = []
  const methodRows = otherModuleRows['method'] ?? []
  const methodPubNums = new Set(methodRows.map(r => r['刊号']))
  for (const row of rows) {
    if (row['刊号'] && !methodPubNums.has(row['刊号'] as string)) {
      issues.push(`结果数据集刊号${row['刊号']}对应实验方法不存在`)
    }
  }
  return issues
}

export function validateBusiness(values: Record<string, string>, allRows: Record<string, EntryRow[]>): string[] {
  const errors: string[] = []
  const DS_NO_PATTERN = /^SJ-\d{4}-\d{3,}$/
  if (!DS_NO_PATTERN.test(values['数据集编号']?.trim() ?? '')) {
    errors.push('数据集编号格式应为 SJ-年份-至少3位序号（如 SJ-2024-001）')
  }
  const sampleSize = parseInt(values['样本量']?.trim() ?? '', 10)
  if (isNaN(sampleSize) || sampleSize <= 0) {
    errors.push('样本量必须为正整数')
  }
  if (values['统计指标']?.trim() && values['统计指标'].trim().length < 4) {
    errors.push('统计指标描述不能少于4个字符')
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
