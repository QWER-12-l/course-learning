# 京东养车 · 仿真演示系统

> 构建一套 1:1 仿真线上京东养车的演示环境，包含 C端、运营端、服务端、数据库。

---

## 项目目标

构建一个数据库驱动的京东养车仿真系统——运营端改配置 → 写入数据库 → 服务端处理 → C 端呈现。真实反映线上系统的数据关系，而非纯前端模拟。

---

## 全局规范

1. **前端不得 mock 数据**——所有数据必须通过服务端接口获取
2. **服务端断开必须暴露错误**——不能静默展示旧数据
3. **演示数据只能来自数据库**——不能硬编码在前端
4. **运营端配置变更必须通过接口**——不能直接操作数据库文件
5. **AI 进入项目时按顺序读**：CLAUDE.md → docs/file-graph.md → 按拓扑图定位所需文件

---

## 关键文件夹索引

| 目录 | 用途 | 何时查阅 |
|------|------|---------|
| `business-knowledge/` | 业务知识（门店、服务、保养、优惠券、订单） | 需要理解业务概念时 |
| `system-knowledge/database/` | 数据库表设计 + ER 图 | 需要了解数据结构时 |

| `rules/` | 全局规范 + 设计规范 + 安全 + Subagent协作 | 需要遵守约束时 |
| `docs/file-graph.md` | 文件关系拓扑图——所有文件的依赖关系 | 需要理解项目结构时 |
| `docs/mcp-integration.md` | MCP 集成指引 + 可接入清单 | 需要接入外部工具时 |
| `.claude/skills/` | 项目级 Skill | 执行重复性任务时 |
| `src/server/` | 服务端代码 | 修改业务逻辑时 |
| `src/frontend/customer/` | C 端页面 | 修改用户端时 |
| `src/frontend/admin/` | 运营端页面 | 修改运营后台时 |
| `src/frontend/api.js` | API 层（fetch 封装，唯一数据通道） | 需要了解前后端通信时 |
| `src/ARCHITECTURE.md` | 架构说明——如何证明三方联动而非强制协作 | 需要验证架构正确性时 |
| `rules/coding-standards.md` | 接口标准（URL/请求/响应/命名规范） | 新增 API 端点时 |

---

## 当前进度

- [x] Step 1: agents.md ✅
- [x] Step 2: 业务知识文档 ✅
- [x] Step 3: 知识清洗 + Skill 化 ✅
- [x] Step 4: 规则文件 ✅
- [x] Step 5: 数据库表设计 ✅
- [x] Step 6: ER 图 ✅
- [x] Step 7: 服务端 + API ✅
- [x] Step 8: 运营端 CMS ✅
- [x] Step 9: C 端 ✅

---

## 项目 Skills

| Skill | 用途 | 状态 |
|-------|------|------|
| `.claude/skills/knowledge-extractor.md` | 从业务文档抽取关键词条 + 双向引用 | ✅ 已创建 |
| `.claude/skills/sort-lecture-notes.md` | 将原始课堂转写整理成结构化笔记 | ✅ 已创建 |

---

## 启动方式

```bash
# 终端执行（需要 Node.js）
node src/server/server.js

# 浏览器打开
# 运营端：http://localhost:3000/admin/
# C 端：  http://localhost:3000/customer/
```
