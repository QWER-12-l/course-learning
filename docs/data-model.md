# 数据模型定义

> 本文档定义京东养车项目的所有数据结构。代码必须遵循本文档的字段约束。

---

## 一、服务（Service）

| 字段 | 类型 | 必填 | 来源 | 说明 |
|------|------|------|------|------|
| id | string | ✅ | 系统生成 `svc_xxx` | 唯一标识 |
| name | string | ✅ | 运营端配置 | 服务名称，如"机油更换" |
| category | string | ✅ | 运营端配置 | 分类：保养/轮胎/清洁/安全/检测 |
| price | number | ✅ | 运营端配置 | 原价（元），C端和运营端读同一值 |
| duration | string | ✅ | 运营端配置 | 预计耗时 |
| icon | string | ✅ | 运营端配置 | emoji 图标 |
| available | boolean | ✅ | 运营端控制 | 是否上架 |

**规则**：
- `price` 是**唯一价格来源**。C端展示价、运营端看板、营收统计，全部读这个字段。
- 不允许运营端在订单里"手填价格"——价格只能从服务表读取。

---

## 二、订单（Order）

| 字段 | 类型 | 必填 | 来源 | 说明 |
|------|------|------|------|------|
| id | string | ✅ | 系统生成 `ord_xxx` | 唯一标识 |
| customerName | string | ✅ | C端用户填写 | 客户姓名 |
| customerPhone | string | ✅ | C端用户填写 | 11位手机号 |
| carModel | string | ✅ | C端用户填写 | 车型 |
| carPlate | string | ✅ | C端用户填写 | 车牌号 |
| serviceId | string | ✅ | C端选服务 | 关联 Service.id |
| serviceName | string | ✅ | **从服务表读取** | 冗余字段，不可手填 |
| price | number | ✅ | **从服务表读取** | 订单原价，不可手填 |
| discount | number | ✅ | 系统计算 | 优惠券抵扣金额（0=未用券） |
| finalPrice | number | ✅ | 系统计算 | `price - discount`，不可手填 |
| couponId | string | ❌ | C端选券 | 关联 Coupon.id |
| couponName | string | ❌ | 系统填入 | 优惠券名称，不可手填 |
| status | string | ✅ | 状态机驱动 | 见下方状态流转规则 |
| createdAt | string | ✅ | 系统生成 | ISO 时间戳 |
| updatedAt | string | ✅ | 系统生成 | ISO 时间戳 |
| notes | string | ❌ | C端用户填写 | 备注 |

### 状态流转规则（状态机）

```
pending ──→ confirmed ──→ in_progress ──→ completed
  │            │
  └──→ cancelled
```

| 当前状态 | 允许变更为 |
|----------|-----------|
| pending（待确认） | confirmed, cancelled |
| confirmed（已确认） | in_progress, cancelled |
| in_progress（进行中） | completed |
| completed（已完成） | —（终态） |
| cancelled（已取消） | —（终态） |

> ⚠️ **关键约束**：状态不能乱跳。不能从"待确认"直接到"已完成"。这个规则写在文档里，AI 读完就知道，不用翻代码。

### 字段分类

| 类型 | 字段 | 谁写入 |
|------|------|--------|
| 🔵 用户填写 | customerName, customerPhone, carModel, carPlate, notes | C端表单 |
| 🟢 系统读取（只读） | serviceName, price | 服务表 |
| 🟡 系统计算 | discount, finalPrice | 折扣公式 |
| 🔴 状态机驱动 | status | 状态流转规则 |
| ⚪ 系统生成 | id, createdAt, updatedAt | 时间戳 + 随机ID |

---

## 三、优惠券（Coupon）

| 字段 | 类型 | 必填 | 来源 | 说明 |
|------|------|------|------|------|
| id | string | ✅ | 系统生成 `cop_xxx` | 唯一标识 |
| name | string | ✅ | 运营端填写 | 如"新用户满200减30" |
| type | string | ✅ | 运营端选择 | `full_reduction`（满减）或 `discount`（折扣） |
| threshold | number | ❌ | 运营端填写 | 满减门槛（元），折扣券为0 |
| value | number | ✅ | 运营端填写 | 满减=减多少元，折扣=90表示9折 |
| stock | number | ✅ | 运营端填写 | 库存总量 |
| used | number | ✅ | 系统累加 | 已使用数量 |
| status | string | ✅ | 运营端控制 | `active`（进行中）或 `inactive`（已停用） |
| validFrom | string | ❌ | 运营端填写 | 生效日期 |
| validTo | string | ❌ | 运营端填写 | 失效日期 |

### 用券校验规则

```
C端用户选券时，系统校验：
1. 券状态 = active
2. used < stock（还有库存）
3. 当前日期在 validFrom ~ validTo 之间
4. 满减券：订单原价 >= threshold
5. 折扣券：无门槛
```

---

## 四、关键约束（防 AI 造假）

1. **价格只有一处来源**：服务表的 `price`。任何地方显示价格，必须读这个字段。
2. **状态只有一条路径**：状态机规定了所有合法流转。不能跳状态。
3. **计算字段不可编辑**：`discount`、`finalPrice` 是算出来的，UI 上不能出现输入框。
4. **冗余字段跟着源头走**：`serviceName` 在订单里是冗余的，但它跟着 `serviceId` 自动填入，不是用户选的。
