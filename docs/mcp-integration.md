# MCP 集成指引

> 来源：第4节课——萱萱老师讲 MCP 概念 + 听风老师讲 MCP 在工作流中的作用
> 本文档说明 MCP 是什么、怎么用、本项目可以接什么。

---

## 一、MCP 一句话

**MCP = 后端的万能钥匙。** 把工具封装成 MCP 服务器 → 安装到 Agent → Agent 通过这个接口调用工具的任何功能。

```
传统：前端按钮 → API（每个功能一把钥匙）→ 后端功能
MCP：  Agent → MCP 服务器（管家，统管所有钥匙）→ 后端所有功能
```

---

## 二、当前项目中的 MCP 机会

| 环节 | 当前做法 | 如果接入 MCP | 收益 |
|------|---------|-------------|------|
| UI 设计 | Claude Code 直接生成 HTML/CSS | 接 Stitch MCP → 可视化设计 → 导出到项目 | 设计质量提升、支持实时预览 |
| 数据库操作 | Node.js 服务端 + 文件存储 | 接 SQLite/Postgres MCP → Agent 直连数据库 | 省去手写 SQL、支持迁移 |
| 知识检索 | 纯文件读取 | 接向量数据库 MCP → embedding 检索 | 语义搜索代替关键词匹配 |
| 浏览器测试 | 手动打开浏览器验证 | 接 Playwright/Puppeteer MCP → Agent 自动打开浏览器测试 | 自动化验收 |
| 代码审查 | 手动跨工具盲审 | 接 Code Review MCP → 自动触发审查流程 | 规范化、可追溯 |

---

## 三、MCP 接入通用流程

```
1. 找到工具对应的 MCP 服务器
   - 官方提供（如 Stitch → Export → MCP endpoint）
   - 社区提供（GitHub 搜索 "<工具名> mcp server"）
   - 自己封装（用 MCP SDK 把工具的 API 包装成 MCP）

2. 在 Agent 配置中添加 MCP 服务器
   - Claude Code：settings.json → mcpServers 字段
   - 其他 Agent：各自的 MCP 配置入口

3. 验证连接
   - 问 Agent："你能访问 <工具名> 吗？"
   - 让 Agent 执行一个简单操作验证

4. 在 Skill 中引用 MCP 能力
   - 在 Skill 的 description 中说明可用的 MCP 工具
   - 在执行流程中标注哪些步骤通过 MCP 完成
```

---

## 四、本项目推荐接入清单（按优先级）

### 优先级1：立即可接（免费 + 高收益）

| MCP 服务器 | 作用 | 接入成本 |
|-----------|------|---------|
| **Stitch MCP** | UI 设计 → 直接导出 HTML 到项目 | 低（Stitch 自带导出） |
| **Filesystem MCP** | Agent 安全读写项目外文件 | Claude Code 内置 |
| **Git MCP** | Agent 自动提交、查看 diff | Claude Code 内置 |

### 优先级2：值得探索（需要配置）

| MCP 服务器 | 作用 | 接入成本 |
|-----------|------|---------|
| **SQLite MCP** | Agent 直连 SQLite 数据库，省去手写 SQL | 中（安装 + 配置连接） |
| **Playwright MCP** | Agent 自动打开浏览器测试页面 | 中（安装 Playwright） |
| **Brave Search MCP** | Agent 联网搜索最新技术信息 | 低（申请 API Key） |

### 优先级3：长期规划（需要额外开发）

| MCP 服务器 | 作用 | 接入成本 |
|-----------|------|---------|
| **自建业务 MCP** | 把京东养车的服务/订单/优惠券封装成 MCP | 高（需要 MCP SDK 开发） |
| **Vector DB MCP** | embedding 检索替代关键词匹配 | 高（需要向量数据库） |

---

## 五、在 Claude Code 中配置 MCP

编辑 `.claude/settings.local.json`：

```json
{
  "mcpServers": {
    "filesystem": {
      "type": "builtin"
    },
    "git": {
      "type": "builtin"
    },
    "stitch": {
      "type": "http",
      "url": "https://api.stitch.design/mcp"
    }
  }
}
```

> 具体配置方式参考 Claude Code 官方文档。新增 MCP 后需重启 Claude Code 会话。

---

## 六、MCP 与 Skill 的配合

MCP 本身只是"接口标准"。真正发挥作用，需要在 Skill 中明确调用：

```
Skill 中的写法：

### 第二步：生成 UI 设计
1. 通过 Stitch MCP 创建设计草稿
2. 将用户需求转换为 Stitch 提示词
3. 从 Stitch 导出 HTML → 存入 `src/frontend/` 对应目录
4. 校验导出文件是否完整（文件大小 > 0、包含完整 HTML 结构）
```

---

## 七、注意事项

- MCP 服务器本质上是外部服务，有网络延迟和不可用风险——关键路径不要强依赖 MCP
- 接入第三方 MCP 前确认其安全策略——它会不会把你的代码发到外部服务器？
- 免费的 MCP 可能有速率限制——高频调用场景需要评估
