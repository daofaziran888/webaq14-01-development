import Compilation from '@/views/Compilation.vue'
import { createRouter, createWebHistory } from 'vue-router'

import Overview from '@/views/Overview.vue'
import WorkbenchView from '@/views/WorkbenchView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {path:'/compose',component:Compilation,props:{phase:'分稿编辑'}},
    {path:'/proof',component:Compilation,props:{phase:'同行校读'}},
    {path:'/press',component:Compilation,props:{phase:'出版交付'}},

    { path: '/', name: 'overview', component: Overview },
    { path: '/:moduleKey', name: 'module', component: WorkbenchView, props: true },
  ],
})

export default router
