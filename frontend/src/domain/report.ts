import type { EntryRow } from '@/data/types'

export const MODULE = 'report'
export const ENTITY = '研究报告'
export const NAME = '研究报告'
export const OPERATION_TERM = "确认研究报告"
export const FIELDS = ["报告编号", "研究主题", "完成日期", "刊号", "稿件标识", "经手编辑", "登记日期", "备注"]
export const REQUIRED_FIELDS = ["报告编号", "研究主题", "完成日期"]
export const STATUS_ORDER = ["拟稿", "待审读", "已核准", "已撤回"]
export const ACTION_RULES: Record<string, string> = {"确认研究报告": "已核准", "送交审读": "待审读", "申请撤回": "已撤回"}

export function validate(values: Record<string, string>): string[] {
  return REQUIRED_FIELDS.filter((field) => !values[field]?.trim())
}

export function actionTarget(action: string): string | undefined {
  return ACTION_RULES[action]
}

export function crossReference(rows: EntryRow[], otherModuleRows: Record<string, EntryRow[]>) {
  const issues: string[] = []
  const reportNums = new Set(rows.map(r => r['刊号']))
  for (const [modKey, modRows] of Object.entries(otherModuleRows)) {
    for (const row of modRows) {
      if (row['刊号'] && !reportNums.has(row['刊号'] as string)) {
        issues.push(`${modKey}模块中刊号${row['刊号']}未找到对应研究报告`)
      }
    }
  }
  return issues
}

export function validateBusiness(values: Record<string, string>, allRows: Record<string, EntryRow[]>): string[] {
  const errors: string[] = []
  const REPORT_NO_PATTERN = /^BG-\d{4}-\d{3,}$/
  if (!REPORT_NO_PATTERN.test(values['报告编号']?.trim() ?? '')) {
    errors.push('报告编号格式应为 BG-年份-至少3位序号（如 BG-2024-001）')
  }
  if (values['研究主题']?.trim() && values['研究主题'].trim().length < 8) {
    errors.push('研究主题描述不能少于8个字符')
  }
  if (values['完成日期']?.trim() && !/^\d{4}-\d{2}-\d{2}$/.test(values['完成日期'].trim())) {
    errors.push('完成日期格式应为 YYYY-MM-DD')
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
