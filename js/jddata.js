/* ============================================================
   JDData IIFE — 京东养车数据层
   - localStorage 持久化
   - 事件总线（on/off/emit）
   - 订单状态机
   - 跨标签页同步
   ============================================================ */

var JDData = (function () {
  'use strict';

  /* ========== 常量 ========== */
  var STORAGE_KEY = 'jd_autocare_data';

  var ALLOWED_TRANSITIONS = {
    pending:      ['confirmed', 'cancelled'],
    confirmed:    ['in_progress', 'cancelled'],
    in_progress:  ['completed'],
    completed:    [],
    cancelled:    []
  };

  var STATUS_LABELS = {
    pending:      '待确认',
    confirmed:    '已确认',
    in_progress:  '进行中',
    completed:    '已完成',
    cancelled:    '已取消'
  };

  /* ========== 私有状态 ========== */
  var _data = {
    services: [],
    orders:   [],
    coupons:  [],
    messages: []
  };

  var _listeners = {};   // { eventName: [callback, ...] }
  var _initialized = false;

  /* ========== 工具函数 ========== */

  /** 生成唯一ID */
  function _generateId(prefix) {
    return prefix + Date.now().toString(36) +
           Math.random().toString(36).slice(2, 6);
  }

  /** 深拷贝 */
  function _clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  /** 获取当前时间戳字符串 */
  function _now() {
    return new Date().toISOString();
  }

  /* ========== 种子数据：8项服务 ========== */
  function _seedServices() {
    return [
      {
        id: 'svc_001',
        name: '机油更换',
        category: '保养',
        description: '更换高品质全合成机油及机油滤清器，保持发动机清洁，延长使用寿命',
        price: 299,
        duration: '约30分钟',
        icon: '🛢️',
        available: true
      },
      {
        id: 'svc_002',
        name: '轮胎更换',
        category: '轮胎',
        description: '专业更换轮胎，包含动平衡校准，确保行驶安全与稳定性',
        price: 599,
        duration: '约45分钟',
        icon: '🛞',
        available: true
      },
      {
        id: 'svc_003',
        name: '基础保养',
        category: '保养',
        description: '更换机油+三滤（机滤、空滤、空调滤），全车基础检查',
        price: 399,
        duration: '约60分钟',
        icon: '🔧',
        available: true
      },
      {
        id: 'svc_004',
        name: '精致洗车',
        category: '清洁',
        description: '整车精细清洗 + 内饰深度清洁 + 轮胎养护，让爱车焕然一新',
        price: 99,
        duration: '约30分钟',
        icon: '🧹',
        available: true
      },
      {
        id: 'svc_005',
        name: '空调清洗',
        category: '清洁',
        description: '蒸发箱深度清洗 + 空调管路杀菌除味，还您清新车内空气',
        price: 199,
        duration: '约45分钟',
        icon: '❄️',
        available: true
      },
      {
        id: 'svc_006',
        name: '刹车系统检查',
        category: '安全',
        description: '刹车片厚度检测、刹车盘磨损检查、制动液质量测试',
        price: 199,
        duration: '约30分钟',
        icon: '🛑',
        available: true
      },
      {
        id: 'svc_007',
        name: '全车检测',
        category: '检测',
        description: '108项全车安全检测，包含底盘、电路、油液、悬挂系统',
        price: 299,
        duration: '约60分钟',
        icon: '🔍',
        available: true
      },
      {
        id: 'svc_008',
        name: '四轮定位',
        category: '轮胎',
        description: '专业3D四轮定位仪精准调校，解决跑偏、吃胎等问题',
        price: 399,
        duration: '约45分钟',
        icon: '⚙️',
        available: true
      }
    ];
  }

  /* ========== 种子数据：优惠券 ========== */
  function _seedCoupons() {
    return [
      {
        id: 'cop_001',
        name: '新用户满200减30',
        type: 'full_reduction',
        threshold: 200,
        value: 30,
        stock: 50,
        used: 0,
        status: 'active',
        validFrom: '2026-06-01',
        validTo: '2026-12-31',
        createdAt: _now(),
        updatedAt: _now()
      },
      {
        id: 'cop_002',
        name: '基础保养9折券',
        type: 'discount',
        threshold: 0,
        value: 90,
        stock: 30,
        used: 0,
        status: 'active',
        validFrom: '2026-06-01',
        validTo: '2026-09-30',
        createdAt: _now(),
        updatedAt: _now()
      },
      {
        id: 'cop_003',
        name: '精致洗车满99减20',
        type: 'full_reduction',
        threshold: 99,
        value: 20,
        stock: 100,
        used: 0,
        status: 'inactive',
        validFrom: '2026-05-01',
        validTo: '2026-08-31',
        createdAt: _now(),
        updatedAt: _now()
      }
    ];
  }

  /* ========== localStorage 操作 ========== */

  /** 从 localStorage 加载数据 */
  function _load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        _data.services = parsed.services || [];
        _data.orders   = parsed.orders   || [];
        _data.coupons  = parsed.coupons  || [];
        _data.messages = parsed.messages || [];
      }
    } catch (e) {
      console.warn('[JDData] localStorage 数据损坏，已重置为初始数据');
      _data.services = [];
      _data.orders   = [];
      _data.messages = [];
    }

    // 首次启动：播种服务数据
    if (!_data.services.length) {
      _data.services = _seedServices();
      _save();
    }

    // 首次启动：播种优惠券数据
    if (!_data.coupons.length) {
      _data.coupons = _seedCoupons();
      _save();
    }
  }

  /** 持久化到 localStorage */
  function _save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(_data));
    } catch (e) {
      console.error('[JDData] localStorage 写入失败:', e.message);
      emit('error', { message: '数据存储空间不足，请清理浏览器缓存' });
    }
  }

  /* ========== 事件总线 ========== */

  /** 订阅事件 */
  function on(event, callback) {
    if (!_listeners[event]) {
      _listeners[event] = [];
    }
    _listeners[event].push(callback);
    return function () { off(event, callback); };
  }

  /** 取消订阅 */
  function off(event, callback) {
    if (!_listeners[event]) return;
    _listeners[event] = _listeners[event].filter(function (cb) {
      return cb !== callback;
    });
  }

  /** 触发事件 */
  function emit(event, data) {
    if (!_listeners[event]) return;
    _listeners[event].forEach(function (cb) {
      try {
        cb(data);
      } catch (e) {
        console.error('[JDData] 事件回调异常:', event, e);
      }
    });
  }

  /* ========== 初始化 ========== */

  function init() {
    if (_initialized) return;
    _load();

    // 跨标签页同步：监听其他标签页的 storage 变更
    window.addEventListener('storage', function (e) {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          var newData = JSON.parse(e.newValue);
          // 对比差异，触发事件
          var oldOrderCount = _data.orders.length;
          _data.services = newData.services || [];
          _data.orders   = newData.orders   || [];
          _data.coupons  = newData.coupons  || [];
          _data.messages = newData.messages || [];
          emit('data:externalChange', {
            newOrderCount: _data.orders.length,
            oldOrderCount: oldOrderCount
          });
        } catch (ex) {
          console.warn('[JDData] 跨标签页数据解析失败');
        }
      }
    });

    _initialized = true;
    emit('ready');
  }

  /* ========== 服务 API ========== */

  function getServices() {
    return _clone(_data.services);
  }

  function getServiceById(id) {
    var found = _data.services.filter(function (s) { return s.id === id; })[0];
    return found ? _clone(found) : null;
  }

  /* ========== 订单 API ========== */

  /**
   * 获取订单列表
   * @param {Object} [filter] - 筛选条件 { status, phone }
   */
  function getOrders(filter) {
    var orders = _clone(_data.orders);
    if (filter) {
      if (filter.status) {
        orders = orders.filter(function (o) { return o.status === filter.status; });
      }
      if (filter.phone) {
        orders = orders.filter(function (o) { return o.customerPhone === filter.phone; });
      }
    }
    // 按创建时间倒序
    orders.sort(function (a, b) {
      return b.createdAt.localeCompare(a.createdAt);
    });
    return orders;
  }

  /** 按ID获取单个订单 */
  function getOrderById(id) {
    var found = _data.orders.filter(function (o) { return o.id === id; })[0];
    return found ? _clone(found) : null;
  }

  /**
   * 创建订单
   * @param {Object} orderData - { customerName, customerPhone, carModel, carPlate, serviceId, couponId?, notes? }
   */
  function createOrder(orderData) {
    // 校验必填字段
    var required = ['customerName', 'customerPhone', 'carModel', 'carPlate', 'serviceId'];
    for (var i = 0; i < required.length; i++) {
      if (!orderData[required[i]]) {
        return { success: false, message: '请填写所有必填信息' };
      }
    }

    // 校验手机号格式
    if (!/^1\d{10}$/.test(orderData.customerPhone)) {
      return { success: false, message: '请输入正确的手机号码' };
    }

    // 查找服务
    var service = getServiceById(orderData.serviceId);
    if (!service) {
      return { success: false, message: '所选服务不存在' };
    }

    var originalPrice = service.price;
    var discount = 0;
    var appliedCoupon = null;
    var couponName = '';

    // 优惠券核验与核销
    if (orderData.couponId) {
      var coupon = _data.coupons.filter(function (c) { return c.id === orderData.couponId; })[0];
      if (!coupon) {
        return { success: false, message: '所选优惠券不存在' };
      }
      if (coupon.status !== 'active') {
        return { success: false, message: '该优惠券已失效' };
      }
      if (coupon.stock > 0 && coupon.used >= coupon.stock) {
        return { success: false, message: '该优惠券已被领完' };
      }

      var now = new Date().toISOString().slice(0, 10);
      if (coupon.validTo && coupon.validTo < now) {
        return { success: false, message: '该优惠券已过期' };
      }
      if (coupon.validFrom && coupon.validFrom > now) {
        return { success: false, message: '该优惠券尚未生效' };
      }

      if (coupon.type === 'full_reduction') {
        if (originalPrice < coupon.threshold) {
          return { success: false, message: '未满 ¥' + coupon.threshold + '，无法使用该优惠券' };
        }
        discount = coupon.value;
      } else {
        // 折扣券：value=90 表示 9折
        discount = Math.round((originalPrice * (100 - coupon.value)) / 100 * 100) / 100;
      }

      // 核销：递增已使用数量
      coupon.used++;
      appliedCoupon = coupon;
      couponName = coupon.name;
    }

    var finalPrice = Math.max(0, originalPrice - discount);

    var newOrder = {
      id:            _generateId('ord_'),
      customerName:  orderData.customerName.trim(),
      customerPhone: orderData.customerPhone.trim(),
      carModel:      orderData.carModel.trim(),
      carPlate:      orderData.carPlate.trim(),
      serviceId:     service.id,
      serviceName:   service.name,
      price:         originalPrice,
      discount:      discount,
      finalPrice:    finalPrice,
      couponId:      appliedCoupon ? appliedCoupon.id : '',
      couponName:    couponName,
      status:        'pending',
      createdAt:     _now(),
      updatedAt:     _now(),
      notes:         orderData.notes || ''
    };

    _data.orders.push(newOrder);
    _save();
    emit('order:created', { order: _clone(newOrder) });

    if (appliedCoupon) {
      emit('coupon:used', { coupon: _clone(appliedCoupon), order: _clone(newOrder) });
    }

    return { success: true, order: _clone(newOrder) };
  }

  /**
   * 更新订单状态（状态机校验）
   * @param {string} id - 订单ID
   * @param {string} newStatus - 新状态
   */
  function updateOrderStatus(id, newStatus) {
    var order = _data.orders.filter(function (o) { return o.id === id; })[0];
    if (!order) {
      return { success: false, message: '订单不存在' };
    }

    var allowed = ALLOWED_TRANSITIONS[order.status] || [];
    if (allowed.indexOf(newStatus) === -1) {
      return {
        success: false,
        message: '不能将订单从「' + STATUS_LABELS[order.status] +
                 '」直接变为「' + STATUS_LABELS[newStatus] + '」'
      };
    }

    var oldStatus = order.status;
    order.status = newStatus;
    order.updatedAt = _now();
    _save();

    emit('order:statusChanged', {
      order: _clone(order),
      oldStatus: oldStatus
    });
    return { success: true, order: _clone(order) };
  }

  /* ========== 优惠券 API ========== */

  function getCoupons(filter) {
    var coupons = _clone(_data.coupons);
    if (filter) {
      if (filter.status) {
        coupons = coupons.filter(function (c) { return c.status === filter.status; });
      }
      if (filter.type) {
        coupons = coupons.filter(function (c) { return c.type === filter.type; });
      }
    }
    coupons.sort(function (a, b) {
      return b.createdAt.localeCompare(a.createdAt);
    });
    return coupons;
  }

  function getCouponById(id) {
    var found = _data.coupons.filter(function (c) { return c.id === id; })[0];
    return found ? _clone(found) : null;
  }

  /**
   * 获取可用于指定金额的优惠券（C端选券用）
   * @param {number} orderAmount - 订单原价
   * @returns {Array} 可用优惠券列表，含 discountAmount 字段
   */
  function getAvailableCouponsFor(orderAmount) {
    var now = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    return _data.coupons
      .filter(function (c) {
        if (c.status !== 'active') return false;
        if (c.stock > 0 && c.used >= c.stock) return false;
        if (c.validTo   && c.validTo   < now) return false;
        if (c.validFrom && c.validFrom > now) return false;
        if (c.type === 'full_reduction' && orderAmount < c.threshold) return false;
        return true;
      })
      .map(function (c) {
        var coupon = _clone(c);
        // 计算实际抵扣金额
        if (c.type === 'full_reduction') {
          coupon.discountAmount = c.value;
        } else {
          // 折扣券：value=90 表示 9折，保留两位小数
          coupon.discountAmount = Math.round((orderAmount * (100 - c.value)) / 100 * 100) / 100;
        }
        return coupon;
      });
  }

  function createCoupon(data) {
    var required = ['name', 'type', 'value', 'stock'];
    for (var i = 0; i < required.length; i++) {
      if (!data[required[i]] && data[required[i]] !== 0) {
        return { success: false, message: '请填写所有必填字段' };
      }
    }

    if (data.type === 'full_reduction' && !data.threshold && data.threshold !== 0) {
      return { success: false, message: '满减券必须设置使用门槛' };
    }

    var newCoupon = {
      id:        _generateId('cop_'),
      name:      data.name.trim(),
      type:      data.type,
      threshold: data.threshold || 0,
      value:     Number(data.value),
      stock:     Number(data.stock),
      used:      0,
      status:    'active',
      validFrom: data.validFrom || '',
      validTo:   data.validTo   || '',
      createdAt: _now(),
      updatedAt: _now()
    };

    _data.coupons.push(newCoupon);
    _save();
    emit('coupon:created', { coupon: _clone(newCoupon) });
    return { success: true, coupon: _clone(newCoupon) };
  }

  function updateCoupon(id, data) {
    var coupon = _data.coupons.filter(function (c) { return c.id === id; })[0];
    if (!coupon) {
      return { success: false, message: '优惠券不存在' };
    }

    if (data.name !== undefined)      coupon.name      = data.name.trim();
    if (data.type !== undefined)      coupon.type      = data.type;
    if (data.threshold !== undefined) coupon.threshold = Number(data.threshold);
    if (data.value !== undefined)     coupon.value     = Number(data.value);
    if (data.stock !== undefined)     coupon.stock     = Number(data.stock);
    if (data.validFrom !== undefined) coupon.validFrom = data.validFrom;
    if (data.validTo !== undefined)   coupon.validTo   = data.validTo;
    coupon.updatedAt = _now();

    _save();
    emit('coupon:updated', { coupon: _clone(coupon) });
    return { success: true, coupon: _clone(coupon) };
  }

  function toggleCouponStatus(id) {
    var coupon = _data.coupons.filter(function (c) { return c.id === id; })[0];
    if (!coupon) {
      return { success: false, message: '优惠券不存在' };
    }

    coupon.status = coupon.status === 'active' ? 'inactive' : 'active';
    coupon.updatedAt = _now();
    _save();
    emit('coupon:statusChanged', { coupon: _clone(coupon) });
    return { success: true, coupon: _clone(coupon) };
  }

  /* ========== 消息 API ========== */

  function getMessages() {
    return _clone(_data.messages);
  }

  function addMessage(msg) {
    var newMsg = {
      id:        _generateId('msg_'),
      role:      msg.role,       // 'user' | 'assistant'
      content:   msg.content,
      timestamp: _now()
    };
    _data.messages.push(newMsg);
    _save();
    emit('message:added', { message: _clone(newMsg) });
    return _clone(newMsg);
  }

  /** 清空聊天记录 */
  function clearMessages() {
    _data.messages = [];
    _save();
    emit('messages:cleared');
  }

  /* ========== 统计 API ========== */

  function getStats() {
    var stats = { total: 0, pending: 0, confirmed: 0, in_progress: 0, completed: 0, cancelled: 0 };

    // 今日零点（用于过滤今日营收）
    var now = new Date();
    var todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();

    _data.orders.forEach(function (o) {
      stats.total++;
      if (stats[o.status] !== undefined) stats[o.status]++;
    });

    stats.revenue = _data.orders
      .filter(function (o) {
        return o.status === 'completed' && o.updatedAt >= todayStart;
      })
      .reduce(function (sum, o) { return sum + (o.finalPrice || o.price); }, 0);

    return stats;
  }

  /* ========== 调试 API ========== */

  function _reset() {
    _data.services = _seedServices();
    _data.orders   = [];
    _data.coupons  = _seedCoupons();
    _data.messages = [];
    _save();
    emit('data:reset');
  }

  function _dump() {
    return _clone(_data);
  }

  /* ========== 公开 API ========== */
  return {
    // 生命周期
    init: init,

    // 服务
    getServices:     getServices,
    getServiceById:  getServiceById,

    // 订单
    getOrders:          getOrders,
    getOrderById:       getOrderById,
    createOrder:        createOrder,
    updateOrderStatus:  updateOrderStatus,

    // 优惠券
    getCoupons:              getCoupons,
    getCouponById:           getCouponById,
    getAvailableCouponsFor:  getAvailableCouponsFor,
    createCoupon:            createCoupon,
    updateCoupon:            updateCoupon,
    toggleCouponStatus:      toggleCouponStatus,

    // 消息
    getMessages:    getMessages,
    addMessage:     addMessage,
    clearMessages:  clearMessages,

    // 统计
    getStats: getStats,

    // 事件总线
    on:   on,
    off:  off,
    emit: emit,

    // 常量（只读）
    STATUS_LABELS: STATUS_LABELS,

    // 调试
    _reset: _reset,
    _dump:  _dump
  };

})();
