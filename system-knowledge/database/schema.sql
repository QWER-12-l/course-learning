-- ============================================
-- 京东养车 · 仿真演示系统 · 数据库 Schema
-- SQLite 语法
-- ============================================

-- 表 1：门店表
CREATE TABLE stores (
    id            TEXT PRIMARY KEY,
    name          TEXT NOT NULL,
    address       TEXT NOT NULL,
    lat           REAL NOT NULL,
    lng           REAL NOT NULL,
    phone         TEXT,
    is_24h        INTEGER DEFAULT 0,        -- 0=否, 1=是
    free_services TEXT,                      -- JSON 数组字符串
    status        TEXT DEFAULT '营业中',      -- 营业中/装修中/已关闭
    created_at    TEXT DEFAULT (datetime('now')),
    updated_at    TEXT DEFAULT (datetime('now'))
);

-- 表 2：服务表
CREATE TABLE services (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    category    TEXT NOT NULL,              -- 洗车/保养/美容/轮胎/车品/改装/车险/新能源
    description TEXT,
    price       REAL NOT NULL,              -- 价格唯一来源
    duration    TEXT,
    icon        TEXT,
    available   INTEGER DEFAULT 1,          -- 1=上架, 0=下架
    created_at  TEXT DEFAULT (datetime('now')),
    updated_at  TEXT DEFAULT (datetime('now'))
);

-- 表 3：优惠券表
CREATE TABLE coupons (
    id         TEXT PRIMARY KEY,
    name       TEXT NOT NULL,
    type       TEXT NOT NULL,               -- full_reduction / discount
    threshold  REAL DEFAULT 0,              -- 满减门槛
    value      REAL NOT NULL,               -- 满减=减多少元, 折扣=90表示9折
    stock      INTEGER NOT NULL,            -- 总库存
    used       INTEGER DEFAULT 0,           -- 已使用（系统累加）
    status     TEXT DEFAULT 'active',       -- active / inactive
    valid_from TEXT,
    valid_to   TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- 表 4：订单表
CREATE TABLE orders (
    id             TEXT PRIMARY KEY,
    store_id       TEXT NOT NULL,
    store_name     TEXT NOT NULL,           -- 冗余
    service_id     TEXT NOT NULL,
    service_name   TEXT NOT NULL,           -- 冗余
    price          REAL NOT NULL,           -- 快照
    coupon_id      TEXT,                    -- 可选
    coupon_name    TEXT,                    -- 冗余
    discount       REAL DEFAULT 0,          -- 系统计算
    final_price    REAL NOT NULL,           -- 系统计算
    customer_name  TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    car_model      TEXT NOT NULL,
    car_plate      TEXT NOT NULL,
    status         TEXT DEFAULT 'pending',  -- pending/confirmed/in_progress/completed/cancelled
    notes          TEXT,
    created_at     TEXT DEFAULT (datetime('now')),
    updated_at     TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (store_id)   REFERENCES stores(id),
    FOREIGN KEY (service_id) REFERENCES services(id),
    FOREIGN KEY (coupon_id)  REFERENCES coupons(id)
);

-- 表 5：评价表
CREATE TABLE reviews (
    id         TEXT PRIMARY KEY,
    store_id   TEXT NOT NULL,
    order_id   TEXT,
    rating     INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
    comment    TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (store_id) REFERENCES stores(id),
    FOREIGN KEY (order_id) REFERENCES orders(id)
);
