# 系统架构说明

> 京东养车仿真系统 —— 三方联动，而非强制协作

---

## 如何一眼判断这是「数据库驱动」而非「强制联动」？

### 证据一：三个独立进程，不共享内存

```
src/frontend/customer/index.html    独立 HTML，浏览器 A 打开
src/frontend/admin/index.html       独立 HTML，浏览器 B 打开（甚至不同电脑）
src/server/server.js                独立 Node.js 进程，终端执行
```

**强制联动的特征**：C 端和运营端在同一个 HTML 文件里，共享 JS 变量。

**本项目的特征**：C 端和运营端是两个完全独立的 HTML 文件。关掉运营端不影响 C 端运行，关掉 C 端不影响运营端。甚至可以一个用 Chrome 打开、一个用 Firefox 打开——依然正常联动。

### 证据二：数据操作全部走 HTTP，不走内存

搜索所有前端文件中的 `localStorage`：

```
customer/index.html  → 0 次
admin/index.html     → 0 次
api.js               → 0 次
```

搜索 `fetch`：

```
api.js               → 17 次（唯一的数据通道）
```

**强制联动的特征**：代码里到处都是 `localStorage.getItem()` / `setItem()` 或直接修改 JS 对象。

**本项目的特征**：前端完全不知道数据存在哪。它只知道 `fetch('http://localhost:3000/api/...')`。

### 证据三：业务逻辑只在服务端

| 逻辑 | 在哪 | 证明 |
|------|------|------|
| 上架/下架过滤 | server.js → `getServices()` | `if (all !== 'true') services = services.filter(s => s.available)` |
| 状态机校验 | server.js → `updateOrderStatus()` | `ALLOWED_TRANSITIONS[order.status]` |
| 优惠券核销 | server.js → `createOrder()` | `cp.used++` 只在服务端执行 |
| 价格唯一来源 | server.js → `createOrder()` | `price = svc.price`，C 端传什么价都没用 |
| 折扣计算 | server.js → `createOrder()` | `discount = calcCouponDiscount(cp, price)` |

**强制联动的特征**：业务逻辑散落在前端 JS 里，改了浏览器就能绕过。

**本项目的特征**：即使你在 C 端控制台篡改 `fetch` 请求参数（比如把价格改成 1 元），服务端也不认——它从数据库重新读取价格。业务逻辑锁在服务端。

### 证据四：单点数据库

```
database.json  ← 只有 server.js 读写它
    ↑
    ├── C 端不走这条路
    └── 运营端不走这条路
```

只有一个文件能碰数据库：`src/server/server.js`。前端两个 HTML 文件完全不知道 `database.json` 存在。

---

## 三方联动流程

```
    ┌──────────────────┐
    │   运营端 CMS      │  浏览器 A（可关闭，不影响系统）
    │   admin/index.html│
    └──────┬───────────┘
           │ fetch('PATCH /api/services/svc_001', {available:false})
           ↓
    ┌──────────────────┐
    │   服务端          │  Node.js 进程（关了全瘫）
    │   server.js       │
    │   ┌─────────────┐ │
    │   │ 业务逻辑     │ │  · 状态机校验
    │   │ 券核销       │ │  · 价格读取
    │   │ 折扣计算     │ │  · 字段过滤
    │   └──────┬──────┘ │
    │          ↓        │
    │   database.json   │  唯一数据源
    └──────┬───────────┘
           │ fetch('GET /api/services') → 只有 available=true 的
           ↓
    ┌──────────────────┐
    │   C 端            │  浏览器 B（可关闭，不影响系统）
    │   customer/       │
    │   index.html      │
    └──────────────────┘
```

---

## 验证方法

任何审查者可以自己验证：

1. 打开两个浏览器窗口，一个运营端一个 C 端
2. 运营端下架一个服务 → C 端刷新看不到了
3. C 端下一个订单 → 运营端看板出现新订单
4. 关掉服务端（`Ctrl+C` 终端）→ 两端同时显示"无法连接服务端"
5. 打开浏览器 F12 → Network 标签 → 能看到所有 `fetch` 请求到 `localhost:3000/api/...`

如果两端是强制联动（共享 JS 变量），第 4 步关掉服务端不会影响页面——因为数据在浏览器内存里。但本项目关掉服务端两端立即瘫痪，证明数据确实在服务端。
