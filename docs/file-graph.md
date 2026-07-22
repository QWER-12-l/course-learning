# 文件关系拓扑图

> 本文档是项目文件之间的关联地图。AI 打开项目时，先读 CLAUDE.md 知道有哪些文件，再读本文件知道文件之间怎么关联。
> 新增或删除文件后，必须同步更新本文件。

---

## 一、全景拓扑

```
                        CLAUDE.md（项目总导航）
                       /          |          \
                      /           |           \
              agents.md     lecture-notes/    docs/file-graph.md ← 你在这里
              (AI开题报告)   (课程笔记)        (本文件)
                    |                           |
          ┌─────────┼─────────┐        ┌────────┼────────┐
          |         |         |        |        |        |
    business-    system-    rules/   data-    archi-    retro-
    knowledge/  knowledge/   ↓      model   tecture   spective
          \         /        ↓        |        |        |
           \       /     coding-      |        |        |
            \     /      standards    ↓        ↓        ↓
           glossary/        ↓      js/jddata.js ←→ js/app.js
                           src/
                      ┌──────┼──────┐
                    server/ frontend/ 
                      │     ┌───┴───┐
                    server.js api.js  │
                                 ┌────┴────┐
                              admin/    customer/
                            (运营端)    (6个C端页面)
```

---

## 二、分层说明

### 第0层：导航文件（AI 入口）

| 文件 | 作用 | 给谁看 | 依赖 |
|------|------|--------|------|
| `CLAUDE.md` | 项目总导航：知道有什么、在哪、怎么用 | AI 第一眼 | 无（最顶层） |
| `agents.md` | 项目开题报告：目标、规范、进度、启动方式 | AI 理解项目全貌 | CLAUDE.md |
| `docs/file-graph.md` | 本文件：文件之间的关联关系 | AI 理解文件拓扑 | CLAUDE.md |

### 第1层：知识层（业务 + 系统 + 规范）

| 文件 | 作用 | 被谁读取 | 关联 |
|------|------|---------|------|
| `business-knowledge/门店.md` | 门店业务概念 | AI 理解门店相关需求 | → glossary/上架.md |
| `business-knowledge/服务.md` | 服务业务概念 | AI 理解服务相关需求 | → glossary/价格.md |
| `business-knowledge/订单.md` | 订单业务概念 | AI 理解订单流转 | → glossary/状态机.md, glossary/核销.md |
| `business-knowledge/优惠券.md` | 优惠券业务概念 | AI 理解券规则 | → glossary/核销.md |
| `business-knowledge/车型.md` | 车型业务概念 | AI 理解车型匹配 | — |
| `business-knowledge/glossary/*.md` | 关键词条（双向引用源文档） | AI 查概念精确含义 | ← 源文档 ⇄ 词条（双链） |
| `system-knowledge/database/数据库表列表.md` | 所有表的字段定义 | AI 写 SQL / 改表结构 | → er图.md, 字段审核表.md |
| `system-knowledge/database/er图.md` | 表之间的 ER 关系 | AI 理解表关联 | ← 数据库表列表 |
| `system-knowledge/database/字段审核表.md` | 每个字段的来源 + 校验规则 | AI 校验数据合法性 | ← 数据库表列表 |
| `rules/全局规范.md` | 项目级红线：不能 mock、不能硬编码 | AI 所有操作 | — |
| `rules/设计规范.md` | UI/交互设计约束 | AI 写前端时 | — |
| `rules/coding-standards.md` | 接口命名/请求/响应规范 | AI 写 API 时 | → src/frontend/api.js |
| `rules/agent-safety.md` | Agent 安全/反注入规范 | AI 处理用户输入时 | — |
| `rules/subagent-collaboration.md` | Subagent 协作/盲审模式 | AI 分派子任务时 | → .claude/skills/ |

### 第2层：数据层（代码）

| 文件 | 作用 | 依赖哪些文档 | 被谁调用 |
|------|------|-------------|---------|
| `js/jddata.js` | 数据层：服务+订单+优惠券+事件总线 | docs/data-model.md, docs/architecture.md | js/app.js |
| `js/app.js` | 应用层：视图渲染+AI聊天+券管理 | js/jddata.js, docs/architecture.md | index.html |
| `src/server/server.js` | Node.js 服务端：17个API | system-knowledge/database/*, rules/coding-standards.md | src/frontend/api.js |
| `src/frontend/api.js` | API 层：纯 fetch，不碰 localStorage | rules/coding-standards.md | admin/ + customer/ |
| `src/frontend/admin/*` | 运营端 CMS | api.js | — |
| `src/frontend/customer/*` | C 端 6 页面 | api.js | — |

### 第3层：中间层文档（让 AI 不用读代码就能理解）

| 文件 | 作用 | 被谁读取 |
|------|------|---------|
| `docs/data-model.md` | 字段定义 + 状态机 + 校验规则 | AI → js/jddata.js（照着实现） |
| `docs/architecture.md` | 两端职责 + 数据流向 + 事件约定 | AI → js/app.js（照着实现） |
| `docs/retrospective.md` | Chapter-1 复盘：五大方法论对照 + 架构缺陷 | AI 避免重复犯错 |
| `docs/file-graph.md` | 本文件：文件拓扑 | AI 理解文件关系 |

### 第4层：Skills（固化脑力劳动）

| 文件 | 作用 | 触发条件 | 关联 |
|------|------|---------|------|
| `.claude/skills/sort-lecture-notes.md` | 课堂笔记整理 | 用户提供课堂转写 | → lecture-notes/, memory/ |
| `.claude/skills/knowledge-extractor.md` | 知识清洗 | 用户提供业务文档 | → business-knowledge/glossary/ |

### 第5层：输出层（学习成果）

| 文件 | 作用 | 来源 |
|------|------|------|
| `lecture-notes/README.md` | 笔记索引 + 课程进度 | .claude/skills/sort-lecture-notes.md |
| `lecture-notes/01~08-*.md` | 结构化课堂笔记 | 原课件/ |
| `复盘/*.md` | 项目复盘 + 实习日志 | docs/retrospective.md |
| `memory/*.md` | 持久化记忆 | 各 Skill 执行时写入 |

---

## 三、关键关联链（AI 执行任务时的读取路径）

### 路径1：新增一个业务功能
```
CLAUDE.md → agents.md → business-knowledge/对应文档.md
  → glossary/相关词条.md
  → docs/data-model.md（看字段定义）
  → system-knowledge/database/数据库表列表.md
  → rules/coding-standards.md
  → 改 src/server/server.js → 改 src/frontend/api.js → 改 admin/ 或 customer/
```

### 路径2：修改数据模型
```
CLAUDE.md → docs/data-model.md
  → system-knowledge/database/数据库表列表.md
  → system-knowledge/database/er图.md
  → system-knowledge/database/字段审核表.md
  → 改 js/jddata.js（或 src/server/server.js）
```

### 路径3：新增 Skill
```
CLAUDE.md → .claude/skills/（参考已有 Skill 结构）
  → rules/subagent-collaboration.md（如果涉及多 Agent）
  → rules/agent-safety.md（如果涉及用户输入处理）
```

### 路径4：整理课堂笔记
```
用户提供转写 → .claude/skills/sort-lecture-notes.md 触发
  → lecture-notes/（判断增量更新还是新建）
  → lecture-notes/README.md（更新索引）
  → memory/MEMORY.md（写 memory）
  → CLAUDE.md（如果课程有重大变化）
```

---

## 四、关联强度标记

| 符号 | 含义 | 何时出现 |
|------|------|---------|
| `→` | 读取依赖 | A 执行时需要读 B |
| `←` | 被依赖 | B 被 A 读取 |
| `⇄` | 双向引用 | 互相引用（如词条 ↔ 源文档） |
| `←→` | 双向调用 | 两个代码文件互相调用 |

---

## 维护规则

1. **新增文件时**：在本文件中找到它应该归属的层级，添加条目，标注关联关系
2. **删除文件时**：从本文件移除条目，检查是否有其他文件仍引用它
3. **修改文件内容导致关联变化时**：更新本文件中对应的箭头指向
4. **AI 执行任何任务前**：先读本文件，确认理解文件之间的依赖关系
