import {clean,read,write,type Leaf} from './manuscript'
export type Proof = {number:string; leaves:Leaf[]; status:string; note:string}
export function send(leaves:Leaf[]) {
  const queue=read<Proof>('proofs')
  const packet={number:`Q${queue.length+1}`, leaves,status:'待校',note:''}
  write('proofs',[...queue,packet]); return packet
}
export function decide(number:string,status:string,note:string) {
  const queue=read<Proof>('proofs')
  const target=queue.find(p=>p.number===number)
  if(!target) return
  target.status=status; target.note=note
  write('proofs',queue)
}
export function issue(number:string) {
  const proof=read<Proof>('proofs').find(p=>p.number===number && p.status==='通过')
  if(!proof) return
  const contents=proof.leaves.filter(l=>l.scope==='公开').map(l=>({...l,source:clean(l.source,true)}))
  if(!contents.length) return
  const packet={number,leaves:contents,status:'已发',note:''}
  const existing=read<Proof>('issues').filter(p=>p.number!==number)
  write('issues',[...existing,packet]); return packet
}
export function download(packet:Proof) {
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify({format:1,...packet},null,2)],{type:'application/json'}))
  link.download=`${packet.number}.json`; link.click(); setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
