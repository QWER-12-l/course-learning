# ER 图（实体关系图）

> 5 张表之间的关联关系。数据流向：stores ← orders → services → coupons，stores ← reviews。

---

## Mermaid 图

```mermaid
erDiagram
    stores ||--o{ orders : "门店下的订单"
    stores ||--o{ reviews : "门店收到的评价"
    services ||--o{ orders : "服务被预约"
    coupons ||--o| orders : "订单使用优惠券"
    orders ||--o| reviews : "订单产生评价"

    stores {
        string id PK
        string name
        string address
        number lat
        number lng
        string phone
        boolean is_24h
        array free_services
        enum status
    }

    services {
        string id PK
        string name
        enum category
        string description
        number price "唯一价格来源"
        string duration
        string icon
        boolean available
    }

    orders {
        string id PK
        string store_id FK
        string store_name "冗余"
        string service_id FK
        string service_name "冗余"
        number price "快照"
        string coupon_id FK "可选"
        string coupon_name "冗余"
        number discount "系统计算"
        number final_price "系统计算"
        string customer_name
        string customer_phone
        string car_model
        string car_plate
        enum status
        string notes
    }

    coupons {
        string id PK
        string name
        enum type
        number threshold
        number value
        number stock
        number used "系统累加"
        enum status
        date valid_from
        date valid_to
    }

    reviews {
        string id PK
        string store_id FK
        string order_id FK
        number rating "1-5"
        string comment
    }
```

---

## 逐条关系说明

### 1. stores → orders（一对多）
```
stores.id = orders.store_id
```
一个门店有多个订单。C 端按门店看服务、运营端按门店看订单队列，都依赖此关联。

### 2. services → orders（一对多）
```
services.id = orders.service_id
```
一个服务被多次预约。订单原价从 services.price 复制为快照——之后服务调价不影响历史订单。

### 3. coupons → orders（一对多，可选）
```
coupons.id = orders.coupon_id（可为空）
```
一张优惠券可被多个订单使用（直到库存耗尽）。订单可选不使用优惠券（coupon_id = null）。

### 4. stores → reviews（一对多）
```
stores.id = reviews.store_id
```
一个门店有多条评价。**门店评分 = AVG(reviews.rating WHERE store_id=xxx)**，评价数 = COUNT。两个都是计算字段，不存 stores 表。

### 5. orders → reviews（一对一，可选）
```
orders.id = reviews.order_id
```
一个订单完成后可产生一条评价（也可以不评价）。

---

## 关键约束（防 AI 造假）

| 约束 | 说明 |
|------|------|
| orders.price = services.price（创建时快照） | 不可手填，不可直接从 services 实时读取 |
| orders.discount = 系统计算 | 不可手填，来自优惠券规则引擎 |
| orders.final_price = price - discount | 不可手填 |
| stores 表无 rating 字段 | 评分是 reviews 表 AVG 计算值 |
| stores 表无 review_count 字段 | 评价数是 reviews 表 COUNT 计算值 |
| orders.status 只走状态机 | pending→confirmed→in_progress→completed，不可跳 |
| coupons.used 系统累加 | 运营端不可手改，只通过订单核销递增 |
