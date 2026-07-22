/* ============================================================
   京东养车 · 仿真演示系统 · 服务端
   - JSON 文件数据库
   - REST API 接口
   - 状态机校验 + 优惠券核销 + 距离计算
   - 零依赖，Node.js 内置 http 模块
   启动: node src/server/server.js
   ============================================================ */

const http = require('http');
const fs   = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'database.json');
const PORT = 3000;

/* ========== 工具函数 ========== */

function readDB() {
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function genId(prefix) {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function now() {
  return new Date().toISOString();
}

function sendJSON(res, code, data) {
  res.writeHead(code, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise(function (resolve) {
    var chunks = [];
    req.on('data', function (c) { chunks.push(c); });
    req.on('end', function () {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString()));
      } catch (e) {
        resolve({});
      }
    });
  });
}

/* ========== 业务逻辑 ========== */

var ALLOWED_TRANSITIONS = {
  pending:      ['confirmed', 'cancelled'],
  confirmed:    ['in_progress', 'cancelled'],
  in_progress:  ['completed'],
  completed:    [],
  cancelled:    []
};

/** Haversine 距离计算（km） */
function calcDistance(lat1, lng1, lat2, lng2) {
  var R = 6371;
  var dLat = (lat2 - lat1) * Math.PI / 180;
  var dLng = (lng2 - lng1) * Math.PI / 180;
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
          Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** 优惠券折扣计算 */
function calcCouponDiscount(coupon, orderPrice) {
  if (!coupon) return 0;
  if (coupon.type === 'full_reduction') {
    return orderPrice >= coupon.threshold ? coupon.value : 0;
  }
  // 折扣券：value=90 表示 9折
  return Math.round((orderPrice * (100 - coupon.value)) / 100 * 100) / 100;
}

/* ========== 路由处理 ========== */

// GET /api/stores
function getStores(req, res) {
  var db = readDB();
  sendJSON(res, 200, { success: true, data: db.stores });
}

// GET /api/stores/:id
function getStore(req, res, id) {
  var db = readDB();
  var store = db.stores.filter(function (s) { return s.id === id; })[0];
  if (!store) return sendJSON(res, 404, { success: false, error: '门店不存在' });

  var storeReviews = db.reviews.filter(function (r) { return r.store_id === id; });
  var result = JSON.parse(JSON.stringify(store));
  result.rating = storeReviews.length
    ? Math.round(storeReviews.reduce(function (s, r) { return s + r.rating; }, 0) / storeReviews.length * 10) / 10
    : 0;
  result.review_count = storeReviews.length;
  sendJSON(res, 200, { success: true, data: result });
}

// GET /api/services  (?category=&all=true)
function getServices(req, res) {
  var db = readDB();
  var url  = new URL(req.url, 'http://localhost');
  var cat  = url.searchParams.get('category');
  var all  = url.searchParams.get('all');
  var services = db.services;
  // 运营端传 ?all=true 看全部，C端只看上架的
  if (all !== 'true') {
    services = services.filter(function (s) { return s.available; });
  }
  if (cat) {
    services = services.filter(function (s) { return s.category === cat; });
  }
  sendJSON(res, 200, { success: true, data: services });
}

// GET /api/services/:id
function getService(req, res, id) {
  var db = readDB();
  var svc = db.services.filter(function (s) { return s.id === id; })[0];
  if (!svc) return sendJSON(res, 404, { success: false, error: '服务不存在' });
  sendJSON(res, 200, { success: true, data: svc });
}

// PATCH /api/services/:id  (更新服务，如上下架)
async function updateService(req, res, id) {
  var db = readDB();
  var svc = db.services.filter(function (s) { return s.id === id; })[0];
  if (!svc) return sendJSON(res, 404, { success: false, error: '服务不存在' });
  var body = await parseBody(req);
  if (body.name !== undefined)        svc.name        = body.name;
  if (body.category !== undefined)    svc.category    = body.category;
  if (body.description !== undefined) svc.description = body.description;
  if (body.price !== undefined)       svc.price       = Number(body.price);
  if (body.duration !== undefined)    svc.duration    = body.duration;
  if (body.available !== undefined)   svc.available   = Boolean(body.available);
  writeDB(db);
  sendJSON(res, 200, { success: true, data: svc });
}

// POST /api/services
async function createService(req, res) {
  var db   = readDB();
  var body = await parseBody(req);
  if (!body.name || !body.category || body.price === undefined) {
    return sendJSON(res, 400, { success: false, error: '请填写名称、分类和价格' });
  }
  var svc = {
    id:          genId('svc_'),
    name:        body.name.trim(),
    category:    body.category,
    description: body.description || '',
    price:       Number(body.price),
    duration:    body.duration || '',
    icon:        body.icon || '🔧',
    available:   true,
    created_at:  now(),
    updated_at:  now()
  };
  db.services.push(svc);
  writeDB(db);
  sendJSON(res, 201, { success: true, data: svc });
}

// GET /api/coupons
function getCoupons(req, res) {
  var db = readDB();
  sendJSON(res, 200, { success: true, data: db.coupons });
}

// POST /api/coupons
async function createCoupon(req, res) {
  var db   = readDB();
  var body = await parseBody(req);
  if (!body.name || !body.type || body.value === undefined || body.stock === undefined) {
    return sendJSON(res, 400, { success: false, error: '请填写所有必填字段' });
  }
  var coupon = {
    id:         genId('cop_'),
    name:       body.name.trim(),
    type:       body.type,
    threshold:  body.type === 'full_reduction' ? Number(body.threshold) || 0 : 0,
    value:      Number(body.value),
    stock:      Number(body.stock),
    used:       0,
    status:     'active',
    valid_from: body.valid_from || '',
    valid_to:   body.valid_to   || ''
  };
  db.coupons.push(coupon);
  writeDB(db);
  sendJSON(res, 201, { success: true, data: coupon });
}

// PATCH /api/coupons/:id
async function updateCoupon(req, res, id) {
  var db = readDB();
  var cp = db.coupons.filter(function (c) { return c.id === id; })[0];
  if (!cp) return sendJSON(res, 404, { success: false, error: '优惠券不存在' });
  var body = await parseBody(req);
  if (body.name !== undefined)      cp.name      = body.name.trim();
  if (body.type !== undefined)      cp.type      = body.type;
  if (body.threshold !== undefined) cp.threshold = Number(body.threshold);
  if (body.value !== undefined)     cp.value     = Number(body.value);
  if (body.stock !== undefined)     cp.stock     = Number(body.stock);
  if (body.valid_from !== undefined) cp.valid_from = body.valid_from;
  if (body.valid_to !== undefined)  cp.valid_to   = body.valid_to;
  writeDB(db);
  sendJSON(res, 200, { success: true, data: cp });
}

// PATCH /api/coupons/:id/toggle
function toggleCoupon(req, res, id) {
  var db = readDB();
  var cp = db.coupons.filter(function (c) { return c.id === id; })[0];
  if (!cp) return sendJSON(res, 404, { success: false, error: '优惠券不存在' });
  cp.status = cp.status === 'active' ? 'inactive' : 'active';
  writeDB(db);
  sendJSON(res, 200, { success: true, data: cp });
}

// GET /api/coupons/available?amount=xxx
function getAvailableCoupons(req, res) {
  var db  = readDB();
  var url = new URL(req.url, 'http://localhost');
  var amount = Number(url.searchParams.get('amount')) || 0;
  var today  = new Date().toISOString().slice(0, 10);

  var available = db.coupons.filter(function (c) {
    if (c.status !== 'active') return false;
    if (c.stock > 0 && c.used >= c.stock) return false;
    if (c.valid_to   && c.valid_to   < today) return false;
    if (c.valid_from && c.valid_from > today) return false;
    if (c.type === 'full_reduction' && amount < c.threshold) return false;
    return true;
  }).map(function (c) {
    var coupon = Object.assign({}, c);
    coupon.discount_amount = calcCouponDiscount(c, amount);
    return coupon;
  });

  sendJSON(res, 200, { success: true, data: available });
}

// GET /api/orders
function getOrders(req, res) {
  var db  = readDB();
  var url = new URL(req.url, 'http://localhost');
  var status = url.searchParams.get('status');
  var phone  = url.searchParams.get('phone');
  var orders = db.orders;

  if (status) orders = orders.filter(function (o) { return o.status === status; });
  if (phone)  orders = orders.filter(function (o) { return o.customer_phone === phone; });

  orders.sort(function (a, b) { return b.created_at.localeCompare(a.created_at); });
  sendJSON(res, 200, { success: true, data: orders });
}

// GET /api/orders/:id
function getOrder(req, res, id) {
  var db = readDB();
  var order = db.orders.filter(function (o) { return o.id === id; })[0];
  if (!order) return sendJSON(res, 404, { success: false, error: '订单不存在' });
  sendJSON(res, 200, { success: true, data: order });
}

// POST /api/orders
async function createOrder(req, res) {
  var db   = readDB();
  var body = await parseBody(req);

  // 校验必填
  if (!body.store_id || !body.service_id || !body.customer_name ||
      !body.customer_phone || !body.car_model || !body.car_plate) {
    return sendJSON(res, 400, { success: false, error: '请填写所有必填信息' });
  }
  if (!/^1\d{10}$/.test(body.customer_phone)) {
    return sendJSON(res, 400, { success: false, error: '请输入正确的手机号码' });
  }

  // 查找门店
  var store = db.stores.filter(function (s) { return s.id === body.store_id; })[0];
  if (!store) return sendJSON(res, 400, { success: false, error: '所选门店不存在' });

  // 查找服务
  var svc = db.services.filter(function (s) { return s.id === body.service_id; })[0];
  if (!svc) return sendJSON(res, 400, { success: false, error: '所选服务不存在' });

  var price        = svc.price;
  var discount     = 0;
  var couponId     = null;
  var couponName   = null;
  var appliedCoupon = null;

  // 优惠券核验与核销
  if (body.coupon_id) {
    var cp = db.coupons.filter(function (c) { return c.id === body.coupon_id; })[0];
    if (!cp) return sendJSON(res, 400, { success: false, error: '所选优惠券不存在' });
    if (cp.status !== 'active') return sendJSON(res, 400, { success: false, error: '该优惠券已失效' });
    if (cp.stock > 0 && cp.used >= cp.stock) return sendJSON(res, 400, { success: false, error: '该优惠券已被领完' });

    var today = new Date().toISOString().slice(0, 10);
    if (cp.valid_to   && cp.valid_to   < today) return sendJSON(res, 400, { success: false, error: '该优惠券已过期' });
    if (cp.valid_from && cp.valid_from > today) return sendJSON(res, 400, { success: false, error: '该优惠券尚未生效' });

    discount = calcCouponDiscount(cp, price);
    if (cp.type === 'full_reduction' && price < cp.threshold) {
      return sendJSON(res, 400, { success: false, error: '未满 ¥' + cp.threshold + '，无法使用该优惠券' });
    }

    cp.used++;
    couponId   = cp.id;
    couponName = cp.name;
    appliedCoupon = cp;
  }

  var finalPrice = Math.max(0, price - discount);

  var order = {
    id:             genId('ord_'),
    store_id:       store.id,
    store_name:     store.name,
    service_id:     svc.id,
    service_name:   svc.name,
    price:          price,
    coupon_id:      couponId,
    coupon_name:    couponName,
    discount:       discount,
    final_price:    finalPrice,
    customer_name:  body.customer_name.trim(),
    customer_phone: body.customer_phone.trim(),
    car_model:      body.car_model.trim(),
    car_plate:      body.car_plate.trim(),
    status:         'pending',
    notes:          body.notes || '',
    created_at:     now(),
    updated_at:     now()
  };

  db.orders.push(order);
  writeDB(db);

  sendJSON(res, 201, { success: true, order: order });
}

// PATCH /api/orders/:id/status
async function updateOrderStatus(req, res, id) {
  var db  = readDB();
  var body = await parseBody(req);
  var newStatus = body.status;

  var order = db.orders.filter(function (o) { return o.id === id; })[0];
  if (!order) return sendJSON(res, 404, { success: false, error: '订单不存在' });

  var allowed = ALLOWED_TRANSITIONS[order.status] || [];
  if (allowed.indexOf(newStatus) === -1) {
    return sendJSON(res, 400, {
      error: '不能将订单从「' + order.status + '」直接变为「' + newStatus + '」'
    });
  }

  order.status     = newStatus;
  order.updated_at = now();
  writeDB(db);

  sendJSON(res, 200, { success: true, data: order });
}

// GET /api/reviews?store_id=xxx
function getReviews(req, res) {
  var db  = readDB();
  var url = new URL(req.url, 'http://localhost');
  var sid = url.searchParams.get('store_id');
  var reviews = sid
    ? db.reviews.filter(function (r) { return r.store_id === sid; })
    : db.reviews;
  sendJSON(res, 200, { success: true, data: reviews });
}

// POST /api/reviews
async function createReview(req, res) {
  var db   = readDB();
  var body = await parseBody(req);
  if (!body.store_id || !body.rating) {
    return sendJSON(res, 400, { success: false, error: '请填写门店和评分' });
  }
  var review = {
    id:         genId('rev_'),
    store_id:   body.store_id,
    order_id:   body.order_id || null,
    rating:     Number(body.rating),
    comment:    body.comment || '',
    created_at: now()
  };
  db.reviews.push(review);
  writeDB(db);
  sendJSON(res, 201, { success: true, data: review });
}

// GET /api/stats
function getStats(req, res) {
  var db = readDB();
  var stats = { total: 0, pending: 0, confirmed: 0, in_progress: 0, completed: 0, cancelled: 0, revenue: 0 };

  var todayStart = new Date().toISOString().slice(0, 10);
  db.orders.forEach(function (o) {
    stats.total++;
    if (stats[o.status] !== undefined) stats[o.status]++;
    if (o.status === 'completed' && o.updated_at >= todayStart) {
      stats.revenue += o.final_price;
    }
  });

  sendJSON(res, 200, { success: true, data: stats });
}

/* ========== 静态文件服务 ========== */

var MIME = { '.html':'text/html', '.js':'application/javascript', '.css':'text/css', '.json':'application/json', '.png':'image/png' };

function serveStatic(req, res, filePath) {
  // 去掉开头的 /，避免 Windows path.join 把它当根路径
  if (filePath.charAt(0) === '/') filePath = filePath.slice(1);
  var fullPath = path.join(__dirname, '..', 'frontend', filePath);
  if (!path.extname(fullPath)) fullPath = path.join(fullPath, 'index.html');
  try {
    var content = fs.readFileSync(fullPath);
    var ext = path.extname(fullPath);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'text/plain', 'Cache-Control': 'no-cache' });
    res.end(content);
  } catch (e) {
    sendJSON(res, 404, { success: false, error: '文件不存在: ' + filePath });
  }
}

/* ========== 路由表 ========== */

var ROUTES = [
  { method: 'GET',    pattern: /^\/api\/stores$/,                         handler: getStores },
  { method: 'GET',    pattern: /^\/api\/stores\/(\w+)$/,                  handler: getStore },
  { method: 'GET',    pattern: /^\/api\/services$/,                       handler: getServices },
  { method: 'GET',    pattern: /^\/api\/services\/(\w+)$/,                handler: getService },
  { method: 'PATCH',  pattern: /^\/api\/services\/(\w+)$/,                handler: updateService },
  { method: 'POST',   pattern: /^\/api\/services$/,                       handler: createService },
  { method: 'GET',    pattern: /^\/api\/coupons\/available$/,             handler: getAvailableCoupons },
  { method: 'GET',    pattern: /^\/api\/coupons$/,                        handler: getCoupons },
  { method: 'POST',   pattern: /^\/api\/coupons$/,                        handler: createCoupon },
  { method: 'PATCH',  pattern: /^\/api\/coupons\/(\w+)\/toggle$/,         handler: toggleCoupon },
  { method: 'PATCH',  pattern: /^\/api\/coupons\/(\w+)$/,                 handler: updateCoupon },
  { method: 'GET',    pattern: /^\/api\/orders$/,                         handler: getOrders },
  { method: 'GET',    pattern: /^\/api\/orders\/(\w+)$/,                  handler: getOrder },
  { method: 'POST',   pattern: /^\/api\/orders$/,                         handler: createOrder },
  { method: 'PATCH',  pattern: /^\/api\/orders\/(\w+)\/status$/,          handler: updateOrderStatus },
  { method: 'GET',    pattern: /^\/api\/reviews$/,                        handler: getReviews },
  { method: 'POST',   pattern: /^\/api\/reviews$/,                        handler: createReview },
  { method: 'GET',    pattern: /^\/api\/stats$/,                          handler: getStats },
];

/* ========== 启动服务器 ========== */

var server = http.createServer(function (req, res) {
  // CORS 预检
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    return res.end();
  }

  var url    = req.url.split('?')[0]; // 去查询参数
  var method = req.method.toUpperCase();

  // 静态文件
  if (method === 'GET' && url.indexOf('/api/') !== 0) {
    return serveStatic(req, res, url === '/' ? 'admin' : url);
  }

  // 匹配路由
  for (var i = 0; i < ROUTES.length; i++) {
    var route = ROUTES[i];
    if (route.method !== method) continue;
    var match = url.match(route.pattern);
    if (match) {
      return route.handler(req, res, match[1]); // match[1] = 路径参数
    }
  }

  // 404
  sendJSON(res, 404, { success: false, error: '接口不存在: ' + method + ' ' + url });
});

server.listen(PORT, function () {
  console.log('🚗 京东养车仿真系统 · 服务端已启动');
  console.log('   地址: http://localhost:' + PORT);
  console.log('   API:  http://localhost:' + PORT + '/api');
  console.log('   数据库: ' + DB_PATH);
});
