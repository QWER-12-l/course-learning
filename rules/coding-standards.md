# 接口标准（Coding Standards）

> 本项目所有 API 接口遵循此标准。运营端和 C 端通过同一套接口访问数据。

---

## 一、URL 规范

```
GET    /api/{resource}          列表（支持 ?key=value 筛选）
GET    /api/{resource}/:id      详情
POST   /api/{resource}          创建
PATCH  /api/{resource}/:id      更新
PATCH  /api/{resource}/:id/{action}  动作（如 /toggle, /status）
```

**资源名用复数，小写，下划线分隔**：`stores`, `services`, `coupons`, `orders`, `reviews`

---

## 二、请求格式

- `Content-Type: application/json`
- 创建和更新使用 JSON body
- 筛选参数使用 URL query string

---

## 三、响应格式

**成功**：
```json
{ "success": true, "data": { ... } }
或
{ "success": true, "data": [ ... ] }
```

**失败**：
```json
{ "success": false, "error": "错误描述" }
```

**HTTP 状态码**：
| 状态码 | 含义 |
|--------|------|
| 200 | 成功（查询/更新） |
| 201 | 成功（创建） |
| 400 | 请求参数错误 |
| 404 | 资源不存在 |
| 500 | 服务端错误 |

---

## 四、命名规范

| | 前端 | 接口 |
|------|------|------|
| 资源名 | 中文显示 | 英文小写下划线 |
| 字段名 | 中文显示 | `snake_case`（英文） |
| URL 参数 | — | `snake_case` |

---

## 五、运营端可编辑字段（对照数据库表）

### services（服务管理）
| 字段 | 可编辑？ | 说明 |
|------|---------|------|
| name | ✅ | 运营端可改服务名称 |
| category | ✅ | 下拉选择 |
| description | ✅ | 运营端可改描述 |
| price | ✅ | **唯一价格来源**，改后新订单用新价 |
| duration | ✅ | 运营端可改 |
| available | ✅ | 上下架（toggle） |

### coupons（优惠券管理）
| 字段 | 可编辑？ | 说明 |
|------|---------|------|
| name | ✅ | 运营端可改名称 |
| type | ✅ | 满减券/折扣券 |
| threshold | ✅ | 满减门槛 |
| value | ✅ | 优惠值 |
| stock | ✅ | 库存数量 |
| status | ✅ | 启停（toggle） |
| valid_from / valid_to | ✅ | 有效期 |

### orders（订单管理）
| 字段 | 可编辑？ | 说明 |
|------|---------|------|
| status | ✅ | **唯一可改字段**，走状态机校验 |
| price / discount / final_price | ❌ | 系统计算，不可手填 |
| 其他 | ❌ | C 端填写，运营端只读 |

---

## 六、前端调用规范

```javascript
// 查询
async function apiGet(path) {
  const res = await fetch(path);
  const json = await res.json();
  if (!json.success) throw new Error(json.error);
  return json.data;
}

// 创建/更新
async function apiPost(path, body) {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return res.json();
}
```
