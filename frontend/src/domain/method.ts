import type { EntryRow } from '@/data/types'

export const MODULE = 'method'
export const ENTITY = '实验方法'
export const NAME = '实验方法'
export const OPERATION_TERM = "确认实验方法"
export const FIELDS = ["方法编号", "方法名称", "适用对象", "刊号", "稿件标识", "经手编辑", "登记日期", "备注"]
export const REQUIRED_FIELDS = ["方法编号", "方法名称", "适用对象"]
export const STATUS_ORDER = ["拟稿", "待审读", "已核准", "已撤回"]
export const ACTION_RULES: Record<string, string> = {"确认实验方法": "已核准", "送交审读": "待审读", "申请撤回": "已撤回"}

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
      issues.push(`实验方法刊号${row['刊号']}对应研究报告不存在`)
    }
  }
  return issues
}

export function validateBusiness(values: Record<string, string>, allRows: Record<string, EntryRow[]>): string[] {
  const errors: string[] = []
  const METHOD_NO_PATTERN = /^SY-\d{4}-\d{3,}$/
  if (!METHOD_NO_PATTERN.test(values['方法编号']?.trim() ?? '')) {
    errors.push('方法编号格式应为 SY-年份-至少3位序号（如 SY-2024-001）')
  }
  if (values['方法名称']?.trim() && values['方法名称'].trim().length < 4) {
    errors.push('方法名称不能少于4个字符')
  }
  const KNOWN_OBJECTS = ['人群样本', '动物模型', '细胞系', '临床数据', '文献数据', '仿真模拟']
  if (values['适用对象']?.trim() && !KNOWN_OBJECTS.includes(values['适用对象'].trim())) {
    errors.push(`适用对象必须为：${KNOWN_OBJECTS.join('、')}`)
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
