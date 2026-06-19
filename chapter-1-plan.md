# 第一章：构建 C端 + 运营端，实现数据实时联动

> 从零搭建京东养车 1:1 仿真实训项目，掌握 AI Agent 协作的核心模式

---

## 🎯 学习目标

- 理解 **IIFE 模式** 实现数据层封装
- 掌握 **localStorage** 做前端数据持久化
- 理解 **自定义事件系统** 实现组件间解耦通信
- 体验 **"数据驱动视图"** 的前端架构模式
- 实践 **Planning with Files** — 先出计划，再审，再执行

---

## 📐 架构总览

```
┌─────────────────┬──────────────────────────┬─────────────────┐
│    左侧导航      │      中间主内容区          │   右侧 AI 聊天   │
│    (220px)      │      (flex: 1)           │   (340px)       │
│                 │      font-size: 13px     │   font: 16px    │
│  ┌───────────┐  │                          │                 │
│  │ C端/运营端 │  │  ┌──────────────────────┐ │  ┌───────────┐  │
│  │ 角色切换   │  │  │ 服务目录 · 预约下单    │ │  │ AI 养车   │  │
│  ├───────────┤  │  │ 我的订单 · 订单看板    │ │  │ 助手      │  │
│  │ 导航菜单   │  │  │ 历史记录              │ │  ├───────────┤  │
│  │           │  │  └──────────────────────┘ │  │ 消息气泡   │  │
│  │ 🛒 服务目录│  │                          │  │ 快捷操作   │  │
│  │ 📅 预约下单│  │                          │  │ 输入框     │  │
│  │ 📋 我的订单│  │                          │  └───────────┘  │
│  └───────────┘  │                          │                 │
└─────────────────┴──────────────────────────┴─────────────────┘
```

### 数据流

```
用户操作 → app.js 处理函数 → JDData API → localStorage 持久化
                    ↓
              emit('事件名')
                    ↓
         ┌─────────┼─────────┐
         ↓         ↓          ↓
      视图A      视图B      AI聊天
     重新渲染   重新渲染    注入消息
```

---

## 🏗️ 文件结构

```
course-learning/
├── CLAUDE.md              # 项目"开题报告"
├── chapter-1-plan.md      # ← 本文件
├── index.html             # 主入口（三栏布局骨架）
├── css/
│   └── style.css          # 全局样式（~500行）
└── js/
    ├── jddata.js          # JDData IIFE 数据层（~300行）
    └── app.js             # 主应用逻辑 + AI聊天（~500行）
```

---

## 🔑 核心概念

| 概念 | 一句话解释 | 对应代码位置 |
|------|-----------|-------------|
| IIFE 封装 | 用闭包隐藏私有状态，只暴露 API | [jddata.js](js/jddata.js) `(function(){...})()` |
| 状态机 | 用查表法限制合法的状态流转 | [jddata.js](js/jddata.js) `ALLOWED_TRANSITIONS` |
| 事件总线 | `on`/`off`/`emit` 实现松散耦合 | [jddata.js](js/jddata.js) `_listeners` |
| 数据持久化 | JSON.stringfy → localStorage → JSON.parse | [jddata.js](js/jddata.js) `_load()` / `_save()` |
| 事件委托 | 在父元素统一监听，减少绑定 | [app.js](js/app.js) `domMainContent.addEventListener('click', ...)` |
| 上下文驱动 | AI 根据当前页面切换行为 | [app.js](js/app.js) `currentChatContext` |
| 数据驱动视图 | UI = render(data)，数据变了就重渲染 | [app.js](js/app.js) 5个 `render*` 函数 |
| 深拷贝防护 | getter 返回副本，防止外部意外修改内部状态 | [jddata.js](js/jddata.js) `_clone()` |

---

## 🛠️ 动手实践任务

### 任务一：理解三栏布局

打开 [index.html](index.html) 和 [style.css](css/style.css)，找到以下 CSS 关键点：

```css
.app-container {
  display: grid;
  grid-template-columns: 220px 1fr 340px;  /* 三栏 */
  height: 100vh;
}
.content { font-size: 13px; }   /* 中间字体偏小 */
.ai-chat  { font-size: 16px; }  /* 右侧字体偏大 */
```

**思考：** 为什么中间用 `1fr` 而不是固定宽度？

---

### 任务二：理解 JDData 数据层

打开 [jddata.js](js/jddata.js)：

1. **找到 IIFE 的起止括号** — 理解闭包如何保护 `_data`
2. **找到状态机查表** — `ALLOWED_TRANSITIONS` 的 key 是当前状态，value 是允许的目标状态数组
3. **追踪 `createOrder` 的完整流程** — 校验 → 构造对象 → push → save → emit
4. **找到跨标签页同步代码** — `window.addEventListener('storage', ...)`

**动手：** 打开两个浏览器标签页，一个切 C 端一个切运营端，观察实时同步效果。

---

### 任务三：实现服务目录与预约下单

关键流程：
1. 用户在服务目录点击服务卡片 → 触发 `select-service` 事件
2. app.js 设置 `pendingBookingServiceId`，跳转到预约页
3. 预约页渲染表单，预填服务
4. 用户填表提交 → `handleBookingSubmit()` → `JDData.createOrder()`
5. 成功后跳转到"我的订单"

**动手：** 找到 [app.js](js/app.js) 中的 `renderServiceCatalog()` 和 `handleBookingSubmit()`，画出它们的调用关系图。

---

### 任务四：实现运营端订单管理

运营端有两个视图：
- **订单队列（看板）**：按状态分4列，每列可操作
- **历史记录**：已完成的订单，时间线展示

状态变更由 `handleStatusUpdate()` 驱动，调用 `JDData.updateOrderStatus()`，触发状态机校验。

**动手：** 尝试从"待确认"直接改为"已完成"，观察错误提示。找到状态机校验的代码位置。

---

### 任务五：实现数据实时联动

事件驱动联动的关键代码：

```javascript
// jddata.js
emit('order:created', { order: newOrder });           // 下单时
emit('order:statusChanged', { order, oldStatus });     // 状态变更时

// app.js
JDData.on('order:created', function(data) {            // 订阅新订单
  if (currentView === 'dashboard') renderOrderDashboard();
});
JDData.on('order:statusChanged', function(data) {      // 订阅状态变更
  renderCurrentView();
});
```

**动手：** 在"订单队列"中将一个订单状态从"待确认"→"已确认"→"进行中"→"已完成"，观察每次变更后看板的变化。

---

### 任务六：探索 AI 聊天助手

AI 聊天引擎在 [app.js](js/app.js) 的 `generateAIResponse()` 函数：

- 采用 **关键词匹配 + 上下文模板** 的规则引擎
- 不是真正的 LLM，但体现了 AI Agent 的交互模式
- 快捷操作标签根据上下文自动切换

**动手：** 分别在以下页面发送相同消息"推荐服务"，观察回复是否随上下文变化：
- 服务目录页
- 预约下单页
- 运营端看板

---

## ✅ 验收标准

- [x] C端能浏览服务、下单预约、查看订单状态
- [x] 运营端能查看订单队列、修改订单状态
- [x] 修改状态后 C端实时更新
- [x] 新建订单后运营端实时出现
- [x] AI助手能根据上下文给出相关回复
- [x] 刷新页面后数据不丢失（localStorage）
- [x] 中间内容区字体 13px，右侧聊天区字体 16px
- [x] 无框架、无构建工具、纯原生实现

---

## 🤔 复盘问题

1. **JDData 为什么要设计成 IIFE 而不是普通对象？**
   提示：考虑 `_data` 如果暴露给外部会发生什么？

2. **自定义事件和直接函数调用有什么区别？**
   提示：如果 app.js 在 `createOrder` 之后直接调用 `renderOrderDashboard()`，和通过事件触发有什么不同？

3. **如果要支持多个门店，当前数据模型需要如何修改？**
   提示：考虑订单表结构、角色权限、数据隔离。

4. **AI 聊天的规则引擎和真正的 LLM 有什么本质区别？**
   提示：从上下文理解能力、泛化能力、状态管理几个角度思考。

5. **为什么用事件委托而不是给每个按钮单独绑定事件？**
   提示：考虑动态渲染的按钮数量。

---

## 📚 延伸阅读

- [IIFE (Immediately Invoked Function Expression)](https://developer.mozilla.org/zh-CN/docs/Glossary/IIFE)
- [Web Storage API](https://developer.mozilla.org/zh-CN/docs/Web/API/Web_Storage_API)
- [Custom Events](https://developer.mozilla.org/zh-CN/docs/Web/Events/Creating_and_triggering_events)
- [事件委托](https://developer.mozilla.org/zh-CN/docs/Learn/JavaScript/Building_blocks/Events#%E4%BA%8B%E4%BB%B6%E5%A7%94%E6%89%98)

---

> 💡 **核心理念提醒**：人做两件事——**提需求 + 验收结果**，中间全让 AI 干。
> 这一章就是用这个理念完成的：你提了需求，AI 做了计划、写了代码、现在你来验收。
