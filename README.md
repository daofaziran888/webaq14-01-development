# 成果报告汇编台

汇编研究成果报告，记录摘要索引、同行评审和版本历史。

界面使用 Vue 3 + Vite + TypeScript。业务数据由
`frontend/src/data/` 下的本地数据层提供：首次打开用示例数据播种，之后的登记、筛选与状态流转
结果都持久化在浏览器 `localStorage` 里，刷新或重开浏览器都还在。dev server 已关掉自动打开页面，
启动后按终端打印的地址手工打开。

## 目录结构

```text
.
├── frontend/                 Vue 3 + Vite + TypeScript 前端（唯一运行单元）
│   ├── src/views/WorkbenchView.vue|tsx  全部模块共享工作台
│   ├── src/domain/           每个模块独立数据计算与状态逻辑
│   ├── src/api/local-service.ts   本地数据服务：列表、筛选、动作流转、导出
│   ├── src/data/             模块元数据 / 示例数据 / localStorage 持久化
│   └── vite.config.ts        dev server 配置（open: false，无 /api 代理）
├── .gitignore
└── docker-compose.yml
```

## 启动

```bash
cd frontend
npm ci
npm run dev
```

前端默认监听 `http://127.0.0.1:5173/`，dev server 不会自动打开浏览器，需要自己访问。

生产构建：

```bash
cd frontend
npm run build
```

## 业务模块

| 模块 | 目录 | 业务对象 | 主要字段 |
| --- | --- | --- | --- |
| 研究报告 | `report` | 研究报告 | 报告编号、研究主题、完成日期 |
| 摘要索引 | `abstract` | 摘要索引 | 摘要编号、核心发现、关键词 |
| 实验方法 | `method` | 实验方法 | 方法编号、方法名称、适用对象 |
| 结果数据集 | `result_set` | 结果数据集 | 数据集编号、样本量、统计指标 |
| 同行评审 | `peer_rev` | 同行评审 | 评审编号、评审意见、评审结论 |
| 资助来源 | `grant_info` | 资助来源 | 资助编号、资助机构、经费额度 |
| 合作单位 | `collab` | 合作单位 | 单位编号、单位名称、承担任务 |
| 专利关联 | `patent_link` | 专利关联 | 专利号、发明名称、法律状态 |
| 会议报告 | `conf_pres` | 会议报告 | 报告编号、会议名称、报告日期 |
| 数据汇交 | `dataset_dep` | 数据汇交 | 汇交编号、数据体量、存放位置 |
| 伦理审查 | `ethics_rev` | 伦理审查 | 审查编号、审查类别、批准日期 |
| 附录材料 | `appendix` | 附录材料 | 附录编号、附录类型、正文关联 |
| 元数据描述 | `meta_data` | 元数据描述 | 描述编号、字段清单、编码规则 |
| 引用统计 | `citation` | 引用统计 | 统计编号、被引次数、引用来源 |
| 发布说明 | `release_note` | 发布说明 | 说明编号、发布范围、密级 |
| 版本历史 | `version_hist` | 版本历史 | 版本编号、变更摘要、变更日期 |
| 质量核查 | `quality_check` | 质量核查 | 核查编号、核查结果、核查人员 |
| 归档批次 | `archive_batch` | 归档批次 | 批次编号、归档日期、卷宗位置 |

## 约定

- 所有模块共享 `frontend/src/views/WorkbenchView.vue|tsx`，读写统一走
  `frontend/src/api/local-service.ts`。
- 字段、状态、动作与流转目标集中在 `frontend/src/data/modules.ts`；示例数据在
  `frontend/src/data/seed.ts`。
- 状态流转由 `local-service.ts` 统一落盘，模块级字段校验和动作规则在
  `frontend/src/domain/<模块>.ts`，共享页面不写业务判断。
- 想回到初始数据：清掉浏览器里 `researchcompile-desk:entries` 这一项，或调用 `resetModule(模块)`。

### 研究稿出版
从分稿编辑选择已有的研究报告、栏目和阅读范围。正文支持 HTML 片段，可预览段落、加粗、斜体、上下标、列表与修订标记。每次保存产生新稿版。勾选本次要送校的栏目，送校后到同行校读填写意见，下载校样或退回。通过后可签发公开稿，出版交付页可按校次下载格式 1 的 JSON。内审分稿不参与公开签发。数据限当前浏览器同源保存。
