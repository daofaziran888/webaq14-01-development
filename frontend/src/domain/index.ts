import * as report from './report'
import * as abstract from './abstract'
import * as method from './method'
import * as result_set from './result_set'
import * as peer_rev from './peer_rev'
import * as grant_info from './grant_info'
import * as collab from './collab'
import * as patent_link from './patent_link'
import * as conf_pres from './conf_pres'
import * as dataset_dep from './dataset_dep'
import * as ethics_rev from './ethics_rev'
import * as appendix from './appendix'
import * as meta_data from './meta_data'
import * as citation from './citation'
import * as release_note from './release_note'
import * as version_hist from './version_hist'
import * as quality_check from './quality_check'
import * as archive_batch from './archive_batch'

const DOMAINS = {
  report,
  abstract,
  method,
  result_set,
  peer_rev,
  grant_info,
  collab,
  patent_link,
  conf_pres,
  dataset_dep,
  ethics_rev,
  appendix,
  meta_data,
  citation,
  release_note,
  version_hist,
  quality_check,
  archive_batch,
}

export function domainFor(key: string) {
  const domain = DOMAINS[key as keyof typeof DOMAINS]
  if (!domain) throw new Error(`没有登记名为 ${key} 的本地领域模块`)
  return domain
}
