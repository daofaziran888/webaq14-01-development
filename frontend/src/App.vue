<template>
  <div class="app-shell">
    <aside class="app-side">
      <h1 class="app-title">成果报告汇编台</h1>
      <nav class="nav-list">
        <RouterLink v-for="item in navItems" :key="item.path" :to="item.path" class="nav-item">
          {{ item.label }}
        </RouterLink>
      </nav>
    </aside>
    <main class="app-main">
      <header class="app-head">
        <span class="head-desc">汇编研究成果报告，记录摘要索引、同行评审和版本历史。</span>
      </header>
      <RouterView :key="$route.path" />
    </main>
  </div>
</template>

<script setup lang="ts">
const navItems = [{label:'分稿编辑',path:'/compose'},{label:'同行校读',path:'/proof'},{label:'出版交付',path:'/press'},{ label: "运营概览", path: "/" }, { label: "研究报告", path: "/report" }, { label: "摘要索引", path: "/abstract" }, { label: "实验方法", path: "/method" }, { label: "结果数据集", path: "/result_set" }, { label: "同行评审", path: "/peer_rev" }, { label: "资助来源", path: "/grant_info" }, { label: "合作单位", path: "/collab" }, { label: "专利关联", path: "/patent_link" }, { label: "会议报告", path: "/conf_pres" }, { label: "数据汇交", path: "/dataset_dep" }, { label: "伦理审查", path: "/ethics_rev" }, { label: "附录材料", path: "/appendix" }, { label: "元数据描述", path: "/meta_data" }, { label: "引用统计", path: "/citation" }, { label: "发布说明", path: "/release_note" }, { label: "版本历史", path: "/version_hist" }, { label: "质量核查", path: "/quality_check" }, { label: "归档批次", path: "/archive_batch" }]
</script>
