<template>
<section class="page compile">
 <h2>{{phase}}</h2>
 <template v-if="phase==='分稿编辑'">
  <label>研究报告<select v-model="report" @change="load"><option v-for="r in ids" :key="r">{{r}}</option></select></label>
  <label>栏目<select v-model="section" @change="load"><option v-for="s in sections" :key="s">{{s}}</option></select></label>
  <label>范围<select v-model="scope"><option>公开</option><option>内审</option></select></label>
  <label>稿件正文<textarea v-model="source" rows="5" /></label>
  <button @click="save">保存分稿</button><button :disabled="!picked.length" @click="submit">送校</button>
  <h3>分稿预览</h3><article aria-label="分稿预览" v-html="clean(source)" />
  <h3>本次送校</h3>
  <label v-for="l in leaves" :key="l.id"><input type="checkbox" v-model="picked" :value="l.id">{{l.section}} 第{{l.revision}}版 · {{l.scope}}</label>
 </template>
 <template v-else>
  <label>校次<select v-model="selected"><option v-for="q in packets" :key="q.number">{{q.number}}</option></select></label>
  <template v-if="current">
   <strong>{{current.status}}</strong>
   <div v-for="l in current.leaves" :key="l.id">
    <h3>{{l.report}} · {{l.section}} 第{{l.revision}}版 · {{l.scope}}</h3>
    <article :aria-label="l.section" v-html="clean(l.source,phase==='出版交付')" />
   </div>
   <template v-if="phase==='同行校读'">
    <label>校读意见<input v-model="note"></label>
    <button @click="judge('通过')">校读通过</button><button @click="judge('退回')">退回重编</button>
    <button @click="publish">签发公开稿</button><p>{{current.note}}</p>
   </template>
   <button @click="download(current)">下载{{phase==='同行校读'?'校样':'公开稿'}}</button>
  </template>
  <p v-else>暂无{{phase==='同行校读'?'校样':'公开稿'}}</p>
 </template>
 <p role="status">{{msg}}</p>
</section>
</template>
<script setup lang="ts">
import {ref,computed} from 'vue'
import {reports,sections,clean,collate,revise,read} from '@/edition/manuscript'
import {send,decide,issue,download,type Proof} from '@/edition/press'
const props=defineProps<{phase:string}>()
const ids=reports(), report=ref(ids[0]), section=ref(sections[0]), scope=ref('公开'),source=ref(''),leaves=ref(collate(report.value)),picked=ref<string[]>([])
const msg=ref(''),note=ref(''),key=props.phase==='同行校读'?'proofs':'issues',packets=ref(read<Proof>(key)),selected=ref(packets.value[packets.value.length-1]?.number || '')
const current=computed(()=>packets.value.find(q=>q.number===selected.value))
function load(){leaves.value=collate(report.value);const leaf=leaves.value.find(l=>l.section===section.value);source.value=leaf?.source??'';scope.value=leaf?.scope??'公开';picked.value=leaves.value.map(x=>x.id);msg.value=''}
load()
function save(){const leaf=revise(report.value,section.value,source.value,scope.value);load();msg.value=`已保存${leaf.section} 第${leaf.revision}版`}
function submit(){const q=send(leaves.value.filter(l=>picked.value.includes(l.id)));msg.value=`已送校 ${q.number}`}
function judge(status:string){decide(selected.value,status,note.value);packets.value=read<Proof>(key);msg.value=selected.value+status}
function publish(){const q=issue(selected.value);msg.value=q?`已签发 ${q.number}`:'没有通过校读的公开分稿'}
</script>
<style scoped>
.compile label,.compile button{display:inline-block;margin:8px 12px 8px 0}.compile select,.compile button,.compile input,.compile textarea{padding:8px;border:1px solid #abc;border-radius:5px;background:white;color:#184468}.compile label:has(textarea),.compile textarea{display:block;width:100%}.compile article{padding:18px;background:white;border-left:4px solid #2b8279;min-height:48px}.compile button{cursor:pointer;background:#215087;color:white}.compile button:disabled{opacity:.45}.compile [role=status]{color:#126354}
</style>
