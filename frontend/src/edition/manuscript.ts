import { listEntries } from '@/api/local-service'
export const sections = ['摘要','方法','结果','图注','附录','评语','引文','声明','作者']
export type Leaf = { id:string; report:string; section:string; source:string; revision:number; scope:string }
export const read = <T>(key:string):T[] => JSON.parse(localStorage.getItem('compilation:'+key) || '[]')
export function write<T>(key:string, values:T[]) { localStorage.setItem('compilation:'+key,JSON.stringify(values)) }
export const reports = () => listEntries('report').items.map(r=>String(r['报告编号']))
export function revise(report:string,section:string,source:string,scope:string) {
  const history = read<Leaf>('leaves')
  const revision = history.filter(x=>x.report===report && x.section===section).length+1
  const next = {id:crypto.randomUUID(), report,section,source,revision,scope}
  write('leaves',[...history,next]); return next
}
export function collate(report:string) {
  const latest = new Map<string,Leaf>()
  for(const leaf of read<Leaf>('leaves')) if(leaf.report===report) latest.set(leaf.section,leaf)
  return Array.from(latest.values())
}
export function clean(source:string,press=false) {
  const host=document.createElement('template')
  host.innerHTML=source
  const allowed = press ? ['P','BR','STRONG','EM','SUB','SUP','LI','OL','UL','CODE','H3'] : ['P','BR','STRONG','EM','SUB','SUP','LI','OL','UL','CODE','H3','MARK','BLOCKQUOTE','DEL','INS']
  for(const item of Array.from(host.content.querySelectorAll('*')).reverse()) {
    if(!allowed.includes(item.tagName)) item.replaceWith(...Array.from(item.childNodes))
    else for(const attr of Array.from(item.attributes)) item.removeAttribute(attr.name)
  }
  return host.innerHTML
}
