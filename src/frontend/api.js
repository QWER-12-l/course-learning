/* ============================================================
   API 层 — 京东养车仿真系统
   - 所有数据操作通过 HTTP 请求服务端，禁止直接碰 localStorage
   - 接口格式遵循 rules/coding-standards.md
   - 依赖：src/server/server.js 必须先启动（node src/server/server.js）
   ============================================================ */

var BASE = 'http://localhost:3000';

function _req(method, path, body) {
  var opts = { method: method, headers: { 'Content-Type': 'application/json' } };
  if (body) opts.body = JSON.stringify(body);
  return fetch(BASE + path, opts).then(function(res) {
    if (!res.ok && res.status >= 500) throw new Error('服务端错误 ' + res.status);
    return res.json();
  }).catch(function(err) {
    return { success: false, error: '服务端连接失败，请检查服务是否启动', _offline: true };
  });
}

var API = {

  /* --- 门店 --- */
  getStores: function() {
    return _req('GET', '/api/stores');
  },

  getStore: function(id) {
    return _req('GET', '/api/stores/' + id);
  },

  /* --- 服务 --- */
  // admin 传 all=true 看全部（含已下架），category 筛选分类
  getServices: function(category, all) {
    var params = [];
    if (category && category !== '全部') params.push('category=' + encodeURIComponent(category));
    if (all) params.push('all=true');
    return _req('GET', '/api/services' + (params.length ? '?' + params.join('&') : ''));
  },

  getService: function(id) {
    return _req('GET', '/api/services/' + id);
  },

  updateService: function(id, body) {
    return _req('PATCH', '/api/services/' + id, body);
  },

  createService: function(body) {
    return _req('POST', '/api/services', body);
  },

  /* --- 优惠券 --- */
  getCoupons: function() {
    return _req('GET', '/api/coupons');
  },

  getAvailableCoupons: function(orderAmount) {
    return _req('GET', '/api/coupons/available?amount=' + orderAmount);
  },

  createCoupon: function(body) {
    return _req('POST', '/api/coupons', body);
  },

  updateCoupon: function(id, body) {
    return _req('PATCH', '/api/coupons/' + id, body);
  },

  toggleCoupon: function(id) {
    return _req('PATCH', '/api/coupons/' + id + '/toggle');
  },

  /* --- 订单 --- */
  getOrders: function(filter) {
    var params = [];
    if (filter) {
      if (filter.status) params.push('status=' + encodeURIComponent(filter.status));
      if (filter.phone)  params.push('phone=' + encodeURIComponent(filter.phone));
    }
    return _req('GET', '/api/orders' + (params.length ? '?' + params.join('&') : ''));
  },

  createOrder: function(body) {
    return _req('POST', '/api/orders', body);
  },

  updateOrderStatus: function(id, newStatus) {
    return _req('PATCH', '/api/orders/' + id + '/status', { status: newStatus });
  },

  /* --- 评价 --- */
  getReviews: function(storeId) {
    return _req('GET', '/api/reviews' + (storeId ? '?store_id=' + storeId : ''));
  },

  /* --- 统计 --- */
  getStats: function() {
    return _req('GET', '/api/stats');
  }

};
