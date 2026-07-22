/* ============================================================
   京东养车 · AI Agent 仿真实训 — 主应用逻辑
   - 角色切换 & 视图导航
   - 5个视图渲染器
   - AI聊天引擎（上下文驱动）
   - 事件委托 & JDData事件订阅
   ============================================================ */

(function () {
  'use strict';

  /* ========== 应用状态 ========== */
  var currentRole = 'customer';        // 'customer' | 'operator'
  var currentView = 'catalog';         // 当前激活的视图ID
  var currentChatContext = 'catalog';  // AI聊天上下文
  var pendingBookingServiceId = null;  // 待预约的服务ID
  var isAIThinking = false;            // AI是否正在"思考"
  var _shownMsgIds = {};               // 已显示的消息ID集合（用于去重）

  /* ========== DOM 引用 ========== */
  var $ = function (sel) { return document.querySelector(sel); };
  var $$ = function (sel) { return document.querySelectorAll(sel); };

  var domSidebar       = $('#sidebar');
  var domSidebarNav    = $('#sidebarNav');
  var domMainContent   = $('#mainContent');
  var domChatMessages  = $('#chatMessages');
  var domChatInput     = $('#chatInput');
  var domChatSendBtn   = $('#chatSendBtn');
  var domChatQuick     = $('#chatQuickActions');
  var domToastContainer = $('#toastContainer');
  var domConnectionDot  = $('#connectionDot');
  var domConnectionText = $('#connectionText');

  /* ========== 初始化 ========== */
  function init() {
    try {
      JDData.init();
    } catch (e) {
      console.error('[App] JDData 初始化失败:', e);
      showToast('数据层加载异常，请刷新页面重试', 'error');
      return;
    }

    try {
      renderSidebarNav();
      switchRole('customer');
      initChat();
      bindGlobalEvents();
      bindDataEvents();
      showToast('欢迎来到京东养车仿真实训 🚗', 'info');
    } catch (e) {
      console.error('[App] UI 初始化失败:', e);
      // 至少让服务目录可见
      var catalogView = document.getElementById('view-catalog');
      if (catalogView) catalogView.classList.add('active');
    }
  }

  /* ========== 侧边栏导航 ========== */

  /** 渲染导航菜单项 */
  function renderSidebarNav() {
    domSidebarNav.innerHTML = '';

    if (currentRole === 'customer') {
      addNavItem('catalog',   '🛒', '服务目录');
      addNavItem('booking',   '📅', '预约下单');
      addNavItem('myorders',  '📋', '我的订单');
    } else {
      addNavItem('dashboard', '📊', '订单队列');
      addNavItem('coupons',   '🎫', '优惠券');
      addNavItem('history',   '📝', '历史记录');
    }
  }

  function addNavItem(viewId, icon, label) {
    var item = document.createElement('div');
    item.className = 'nav-item';
    item.setAttribute('data-view', viewId);
    item.innerHTML = '<span class="nav-icon">' + icon + '</span>' + label;
    domSidebarNav.appendChild(item);
  }

  /* ========== 角色切换 ========== */
  function switchRole(role) {
    currentRole = role;

    // 更新角色按钮状态
    $$('.role-btn').forEach(function (btn) {
      var isActive = btn.getAttribute('data-role') === role;
      btn.classList.toggle('active', isActive);
    });

    renderSidebarNav();

    // 切换到该角色的默认视图
    var defaultView = role === 'customer' ? 'catalog' : 'dashboard';
    navigateTo(defaultView);

    // 更新聊天上下文
    setChatContext(defaultView);
  }

  /* ========== 视图导航 ========== */
  function navigateTo(viewId) {
    currentView = viewId;

    // 隐藏所有视图
    $$('.view').forEach(function (v) { v.classList.remove('active'); });

    // 显示目标视图
    var target = $('#view-' + viewId);
    if (target) {
      target.classList.add('active');
    }

    // 更新导航高亮
    $$('.nav-item').forEach(function (item) {
      var match = item.getAttribute('data-view') === viewId;
      item.classList.toggle('active', match);
    });

    // 渲染视图内容
    renderCurrentView();

    // 更新聊天上下文
    setChatContext(viewId);

    // 滚动到顶部
    domMainContent.scrollTop = 0;
  }

  function renderCurrentView() {
    switch (currentView) {
      case 'catalog':   renderServiceCatalog(); break;
      case 'booking':   renderBookingForm();    break;
      case 'myorders':  renderMyOrders();       break;
      case 'dashboard': renderOrderDashboard();  break;
      case 'coupons':   renderCouponManagement(); break;
      case 'history':   renderServiceHistory();  break;
    }
  }

  /* ================================================================
     C端视图渲染
     ================================================================ */

  /** 服务目录 */
  function renderServiceCatalog() {
    var services = JDData.getServices();
    var grid = $('#serviceGrid');
    if (!grid) return;

    var categories = {};
    services.forEach(function (svc) {
      if (!categories[svc.category]) categories[svc.category] = [];
      categories[svc.category].push(svc);
    });

    var html = '';
    Object.keys(categories).forEach(function (cat) {
      html += '<div style="grid-column:1/-1;font-size:14px;font-weight:700;color:#666;' +
              'padding:20px 0 6px;margin-bottom:0;">' + cat + '</div>';
      categories[cat].forEach(function (svc) {
        html += '' +
          '<div class="service-card" data-action="select-service" data-service-id="' + svc.id + '">' +
            '<div class="card-icon">' + svc.icon + '</div>' +
            '<div class="card-name">' + svc.name + '</div>' +
            '<div class="card-desc">' + svc.description + '</div>' +
            '<div class="card-meta">' +
              '<span class="card-price">¥' + svc.price + '<span class="unit"> /次</span></span>' +
              '<span class="card-duration">⏱ ' + svc.duration + '</span>' +
            '</div>' +
          '</div>';
      });
    });

    grid.innerHTML = html;
  }

  /** 预约表单 */
  function renderBookingForm() {
    var container = $('#bookingFormContainer');
    if (!container) return;

    var services = JDData.getServices();
    var serviceOptions = services.map(function (s) {
      var selected = (pendingBookingServiceId === s.id) ? ' selected' : '';
      return '<option value="' + s.id + '"' + selected + '>' +
             s.icon + ' ' + s.name + ' — ¥' + s.price + ' (' + s.duration + ')</option>';
    }).join('');

    // 如果传入了预选服务ID，查找其信息
    var preselectedService = pendingBookingServiceId
      ? JDData.getServiceById(pendingBookingServiceId) : null;

    container.innerHTML = '' +
      '<div class="booking-form">' +

        // 预选服务提示
        (preselectedService ? '' +
          '<div style="background:#fff7e6;padding:10px 14px;border-radius:6px;margin-bottom:16px;' +
          'font-size:13px;color:#fa8c16;">' +
            '📌 已选择服务：<strong>' + preselectedService.name +
            '</strong>（¥' + preselectedService.price + '）' +
          '</div>' : '') +

        '<div class="form-group">' +
          '<label class="form-label">选择服务 <span class="required">*</span></label>' +
          '<select class="form-select" id="bookingService">' +
            '<option value="">— 请选择服务 —</option>' +
            serviceOptions +
          '</select>' +
        '</div>' +

        '<div class="form-group">' +
          '<label class="form-label">姓名 <span class="required">*</span></label>' +
          '<input class="form-input" id="bookingName" placeholder="请输入您的姓名" autocomplete="name">' +
        '</div>' +

        '<div class="form-group">' +
          '<label class="form-label">手机号 <span class="required">*</span></label>' +
          '<input class="form-input" id="bookingPhone" type="tel" placeholder="请输入11位手机号" autocomplete="tel">' +
          '<span class="form-hint">用于接收订单状态通知</span>' +
        '</div>' +

        '<div class="form-group">' +
          '<label class="form-label">车型 <span class="required">*</span></label>' +
          '<input class="form-input" id="bookingCarModel" placeholder="例如：丰田卡罗拉 2023款">' +
        '</div>' +

        '<div class="form-group">' +
          '<label class="form-label">车牌号 <span class="required">*</span></label>' +
          '<input class="form-input" id="bookingCarPlate" placeholder="例如：京A12345">' +
        '</div>' +

        '<div class="form-group">' +
          '<label class="form-label">备注</label>' +
          '<textarea class="form-textarea" id="bookingNotes" placeholder="如有特殊要求请在此说明（选填）"></textarea>' +
        '</div>' +

        // 优惠券选择（C端用券入口）
        '<div id="couponPickerArea">' + renderCouponPicker(preselectedService ? preselectedService.price : 0) + '</div>' +

        // 价格明细
        '<div id="priceSummary" style="background:#f9f9f9;border-radius:6px;padding:12px 14px;margin-bottom:16px;font-size:13px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;">' +
            '<span>服务原价</span>' +
            '<span style="font-weight:600;">¥' + (preselectedService ? preselectedService.price : '—') + '</span>' +
          '</div>' +
          '<div id="discountRow" style="display:none;display:flex;justify-content:space-between;align-items:center;' +
          'margin-top:6px;color:#e4393c;">' +
            '<span id="discountLabel">优惠券抵扣</span>' +
            '<span id="discountValue" style="font-weight:600;">-¥0</span>' +
          '</div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;' +
          'padding-top:8px;border-top:1px dashed #e8e8e8;font-size:15px;">' +
            '<span style="font-weight:700;">应付金额</span>' +
            '<span id="finalPrice" style="font-weight:700;color:#e4393c;font-size:18px;">' +
              '¥' + (preselectedService ? preselectedService.price : '—') + '</span>' +
          '</div>' +
        '</div>' +

        '<div class="form-actions">' +
          '<button class="btn btn-primary btn-lg btn-block" data-action="submit-booking">✅ 确认预约</button>' +
        '</div>' +
      '</div>';

    // 如果有预选服务，展示后清除
    if (pendingBookingServiceId) {
      pendingBookingServiceId = null;
    }

    // 绑定服务切换 → 刷新优惠券列表 + 价格
    var serviceSelect = document.getElementById('bookingService');
    if (serviceSelect) {
      serviceSelect.addEventListener('change', function () {
        refreshCouponPicker();
      });
    }
  }

  /**
   * 渲染优惠券选择器（C端预约表单内嵌）
   * @param {number} orderAmount 当前订单原价
   */
  function renderCouponPicker(orderAmount) {
    if (!orderAmount || orderAmount <= 0) {
      return '<div class="form-group" style="color:#999;font-size:12px;">' +
             '💡 请先选择服务，查看可用优惠券</div>';
    }

    var coupons = JDData.getAvailableCouponsFor(orderAmount);

    if (!coupons.length) {
      return '<div class="form-group" style="color:#999;font-size:12px;">' +
             '📭 暂无可用优惠券</div>';
    }

    var options = '<option value="">— 不使用优惠券 —</option>' +
      coupons.map(function (c) {
        var desc = c.type === 'full_reduction'
          ? '满¥' + c.threshold + '减¥' + c.value
          : '打' + (c.value / 10) + '折（省¥' + c.discountAmount + '）';
        var stockNote = (c.stock > 0 && c.stock - c.used <= 5)
          ? '（仅剩' + (c.stock - c.used) + '张）' : '';
        return '<option value="' + c.id + '" data-discount="' + c.discountAmount + '">' +
               '🎫 ' + c.name + ' — ' + desc + ' ' + stockNote + '</option>';
      }).join('');

    return '<div class="form-group">' +
             '<label class="form-label">🎫 选择优惠券</label>' +
             '<select class="form-select" id="bookingCoupon" onchange="window._onCouponChange?.()">' +
               options +
             '</select>' +
             '<span class="form-hint">共 ' + coupons.length + ' 张可用，选券后自动计算优惠</span>' +
           '</div>';
  }

  /** 切换服务后刷新优惠券列表 + 价格 */
  function refreshCouponPicker() {
    var serviceSelect = document.getElementById('bookingService');
    var price = 0;
    if (serviceSelect && serviceSelect.value) {
      var svc = JDData.getServiceById(serviceSelect.value);
      price = svc ? svc.price : 0;
    }

    // 重新渲染优惠券选择区
    var pickerHTML = renderCouponPicker(price);
    var couponGroup = document.getElementById('couponPickerArea');
    if (couponGroup) {
      couponGroup.outerHTML = '<div id="couponPickerArea">' + pickerHTML + '</div>';
    }

    // 更新价格摘要
    updatePriceSummary(price);

    // 绑定新 select 的 change 事件
    var newCouponSelect = document.getElementById('bookingCoupon');
    if (newCouponSelect) {
      newCouponSelect.addEventListener('change', function () {
        updatePriceSummary(price);
      });
    }

    // 暴露全局回调供 inline onchange 使用
    window._onCouponChange = function () {
      updatePriceSummary(price);
    };
  }

  /** 更新价格摘要（服务原价、折扣、应付） */
  function updatePriceSummary(basePrice) {
    var discountRow = document.getElementById('discountRow');
    var discountLabel = document.getElementById('discountLabel');
    var discountValue = document.getElementById('discountValue');
    var finalPriceEl = document.getElementById('finalPrice');

    if (!finalPriceEl) return;

    var discount = 0;
    var couponName = '';

    var couponSelect = document.getElementById('bookingCoupon');
    if (couponSelect && couponSelect.value) {
      var selectedOption = couponSelect.selectedOptions[0];
      discount = parseFloat(selectedOption.getAttribute('data-discount')) || 0;
      couponName = selectedOption.textContent.trim();
    }

    if (discount > 0 && discountRow) {
      discountRow.style.display = 'flex';
      if (discountLabel) discountLabel.textContent = '优惠券抵扣（' + couponName.slice(0, 15) + '…）';
      if (discountValue) discountValue.textContent = '-¥' + discount;
    } else if (discountRow) {
      discountRow.style.display = 'none';
    }

    if (finalPriceEl) {
      finalPriceEl.textContent = '¥' + Math.max(0, basePrice - discount);
    }
  }

  /** 我的订单 */
  function renderMyOrders() {
    var listEl = $('#myOrderList');
    if (!listEl) return;

    var phone = $('#myOrderPhoneFilter')
      ? $('#myOrderPhoneFilter').value.trim()
      : '';

    var filter = phone ? { phone: phone } : null;
    var orders = JDData.getOrders(filter);

    if (!orders.length) {
      listEl.innerHTML = '' +
        '<div class="empty-state">' +
          '<div class="empty-icon">📭</div>' +
          '<div class="empty-text">暂无预约记录</div>' +
          '<button class="btn btn-primary" data-action="goto-catalog">🛒 浏览服务</button>' +
        '</div>';
      return;
    }

    var statusLabels = JDData.STATUS_LABELS;

    // 手机号筛选器
    var filterHTML = '' +
      '<div style="display:flex;gap:10px;margin-bottom:16px;align-items:center;">' +
        '<input class="form-input" id="myOrderPhoneFilter" type="tel"' +
               ' placeholder="输入手机号筛选订单" style="max-width:280px;"' +
               ' value="' + (phone || '') + '">' +
        '<button class="btn btn-primary btn-sm" data-action="filter-orders">🔍 查询</button>' +
        (phone ? '<button class="btn btn-secondary btn-sm" data-action="clear-filter">清除</button>' : '') +
      '</div>';

    var cardsHTML = orders.map(function (o) {
      var hasCoupon = o.discount > 0;
      return '' +
        '<div class="order-card status-' + o.status + '">' +
          '<div class="order-card-header">' +
            '<span class="order-service-name">' + o.serviceName + '</span>' +
            '<span class="badge badge-' + o.status + '">' + (statusLabels[o.status] || o.status) + '</span>' +
          '</div>' +
          '<div class="order-card-body">' +
            '<span>👤 ' + o.customerName + '</span>' +
            '<span>🚗 ' + o.carModel + '</span>' +
            '<span>🔢 ' + o.carPlate + '</span>' +
          '</div>' +
          (hasCoupon ? '<div style="font-size:11px;color:#e4393c;margin-bottom:4px;">' +
            '🎫 ' + o.couponName + '（省 ¥' + o.discount + '）</div>' : '') +
          '<div class="order-card-footer">' +
            '<span>📅 ' + formatDate(o.createdAt) + '</span>' +
            '<span>' +
              (hasCoupon ? '<span style="text-decoration:line-through;color:#999;margin-right:6px;font-size:11px;">¥' + o.price + '</span>' : '') +
              '<span class="order-price">¥' + (hasCoupon ? o.finalPrice : o.price) + '</span>' +
            '</span>' +
          '</div>' +
        '</div>';
    }).join('');

    listEl.innerHTML = filterHTML + cardsHTML;
  }

  /* ================================================================
     运营端视图渲染
     ================================================================ */

  /** 订单队列看板 */
  function renderOrderDashboard() {
    var board = $('#kanbanBoard');
    if (!board) return;

    var allOrders = JDData.getOrders();
    var stats = JDData.getStats();
    var statusLabels = JDData.STATUS_LABELS;

    // 更新统计文字
    var statsEl = $('#dashboardStats');
    if (statsEl) {
      statsEl.textContent =
        '总订单 ' + stats.total + ' | 待确认 ' + stats.pending +
        ' | 进行中 ' + (stats.confirmed + stats.in_progress) +
        ' | 已完成 ' + stats.completed +
        ' | 今日营收 ¥' + stats.revenue;
    }

    // 按状态分组
    var columns = {
      pending:      { title: '待确认',   orders: [], icon: '⏳' },
      confirmed:    { title: '已确认',   orders: [], icon: '✅' },
      in_progress:  { title: '进行中',   orders: [], icon: '🔧' },
      completed:    { title: '已完成',   orders: [], icon: '🎉' }
    };

    allOrders.forEach(function (o) {
      if (columns[o.status]) {
        columns[o.status].orders.push(o);
      }
    });

    // 每个完成列只显示最近10条
    if (columns.completed.orders.length > 10) {
      columns.completed.orders = columns.completed.orders.slice(0, 10);
    }

    var html = '';
    Object.keys(columns).forEach(function (key) {
      var col = columns[key];
      html += '<div class="kanban-column">' +
        '<div class="kanban-col-header">' +
          '<span>' + col.icon + ' ' + col.title + '</span>' +
          '<span class="kanban-col-count">' + col.orders.length + '</span>' +
        '</div>';

      if (!col.orders.length) {
        html += '<div style="text-align:center;padding:20px;color:#ccc;font-size:12px;">暂无订单</div>';
      } else {
        col.orders.forEach(function (o) {
          var hasCoupon = o.discount > 0;
          html += '' +
            '<div class="kanban-item">' +
              '<div class="item-name">' + o.serviceName + '</div>' +
              '<div class="item-meta">' +
                '<span>👤 ' + o.customerName + '</span>' +
                '<span>🚗 ' + o.carPlate + '</span>' +
              '</div>' +
              '<div class="item-meta" style="margin-top:2px;">' +
                '<span>📅 ' + formatDateShort(o.createdAt) + '</span>' +
                '<span>' +
                  (hasCoupon
                    ? '<span style="text-decoration:line-through;color:#999;font-size:10px;">¥' + o.price + '</span> ' +
                      '<span style="color:#e4393c;">¥' + o.finalPrice + '</span>'
                    : '¥' + o.price) +
                '</span>' +
              '</div>' +
              (hasCoupon
                ? '<div style="font-size:10px;color:#e4393c;margin-top:2px;">🎫 ' + o.couponName + '</div>'
                : '') +
              '<div class="item-actions">' +
                renderOrderActions(o) +
              '</div>' +
            '</div>';
        });
      }

      html += '</div>';
    });

    board.innerHTML = html;
  }

  /** 根据订单状态渲染操作按钮 */
  function renderOrderActions(order) {
    var actions = '';
    switch (order.status) {
      case 'pending':
        actions += '<button class="btn btn-primary btn-sm" data-action="update-status"' +
                   ' data-order-id="' + order.id + '" data-new-status="confirmed">✅ 确认</button>';
        actions += '<button class="btn btn-danger btn-sm" data-action="update-status"' +
                   ' data-order-id="' + order.id + '" data-new-status="cancelled">❌ 取消</button>';
        break;
      case 'confirmed':
        actions += '<button class="btn btn-primary btn-sm" data-action="update-status"' +
                   ' data-order-id="' + order.id + '" data-new-status="in_progress">🔧 开始服务</button>';
        actions += '<button class="btn btn-secondary btn-sm" data-action="update-status"' +
                   ' data-order-id="' + order.id + '" data-new-status="cancelled">取消</button>';
        break;
      case 'in_progress':
        actions += '<button class="btn btn-primary btn-sm" data-action="update-status"' +
                   ' data-order-id="' + order.id + '" data-new-status="completed">🎉 完成</button>';
        break;
      case 'completed':
        actions += '<span style="font-size:11px;color:#52c41a;">✓ 已于 ' +
                   formatDateShort(order.updatedAt) + ' 完成</span>';
        break;
      case 'cancelled':
        actions += '<span style="font-size:11px;color:#999;">已取消</span>';
        break;
    }
    return actions;
  }

  /** 历史记录 */
  function renderServiceHistory() {
    var timeline = $('#historyTimeline');
    if (!timeline) return;

    var completedOrders = JDData.getOrders({ status: 'completed' });
    var statusLabels = JDData.STATUS_LABELS;

    if (!completedOrders.length) {
      timeline.innerHTML = '' +
        '<div class="empty-state">' +
          '<div class="empty-icon">📝</div>' +
          '<div class="empty-text">暂无完成记录</div>' +
        '</div>';
      return;
    }

    var html = '<div class="history-timeline">';
    completedOrders.forEach(function (o) {
      html += '' +
        '<div class="history-item">' +
          '<div class="history-time">' +
            '<div>' + formatDate(o.createdAt) + '</div>' +
            '<div style="margin-top:2px;">→ ' + formatDate(o.updatedAt) + '</div>' +
          '</div>' +
          '<div class="history-detail">' +
            '<div class="detail-name">' +
              o.serviceName +
              '<span class="badge badge-completed" style="margin-left:8px;">已完成</span>' +
            '</div>' +
            '<div class="detail-info">' +
              '👤 ' + o.customerName + ' · 🚗 ' + o.carModel + ' · 🔢 ' + o.carPlate +
              ' · <strong>¥' + o.price + '</strong>' +
            '</div>' +
          '</div>' +
        '</div>';
    });
    html += '</div>';

    timeline.innerHTML = html;
  }

  /* ================================================================
     运营端：优惠券管理
     ================================================================ */

  var couponEditId = null;  // 当前正在编辑的优惠券ID

  /** 优惠券管理主页 */
  function renderCouponManagement() {
    var container = $('#couponContainer');
    var statsEl = $('#couponStats');
    if (!container) return;

    var coupons = JDData.getCoupons();
    var activeCount = JDData.getCoupons({ status: 'active' }).length;
    var totalUsed = coupons.reduce(function (s, c) { return s + c.used; }, 0);

    if (statsEl) {
      statsEl.textContent =
        '共 ' + coupons.length + ' 张 | 进行中 ' + activeCount +
        ' 张 | 累计使用 ' + totalUsed + ' 次';
    }

    var html = '' +
      '<div style="display:flex;gap:10px;margin-bottom:16px;">' +
        '<button class="btn btn-primary" data-action="show-coupon-form">➕ 新建优惠券</button>' +
        (couponEditId ? '' +
          '<button class="btn btn-secondary" data-action="cancel-coupon-edit">↩ 取消编辑</button>' : '') +
      '</div>';

    // 如果有编辑中的优惠券，显示编辑表单
    if (couponEditId) {
      html += renderCouponForm(couponEditId);
    }

    // 优惠券列表
    if (!coupons.length) {
      html += '' +
        '<div class="empty-state">' +
          '<div class="empty-icon">🎫</div>' +
          '<div class="empty-text">暂无优惠券，点击上方按钮创建</div>' +
        '</div>';
    } else {
      html += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px;">';
      coupons.forEach(function (c) {
        var typeLabel = c.type === 'full_reduction' ? '满减券' : '折扣券';
        var discountDesc = c.type === 'full_reduction'
          ? '满 ¥' + c.threshold + ' 减 ¥' + c.value
          : '打 ' + (c.value / 10) + ' 折';
        var isActive = c.status === 'active';

        html += '' +
          '<div class="coupon-card' + (isActive ? '' : ' is-inactive') + '">' +
            '<div class="coupon-left">' +
              '<div class="coupon-value">' +
                (c.type === 'full_reduction' ? '¥' + c.value : (c.value / 10) + '折') +
              '</div>' +
              '<div class="coupon-condition">' +
                (c.type === 'full_reduction' ? '满 ¥' + c.threshold + ' 可用' : '无门槛') +
              '</div>' +
            '</div>' +
            '<div class="coupon-right">' +
              '<div class="coupon-name">' + c.name + '</div>' +
              '<div class="coupon-meta">' +
                '<span class="badge badge-' + (isActive ? 'confirmed' : 'cancelled') + '">' +
                  (isActive ? '进行中' : '已停用') + '</span>' +
                '<span style="color:#999;font-size:11px;">' + typeLabel + '</span>' +
              '</div>' +
              '<div class="coupon-stats">' +
                '库存：<strong>' + (c.stock - c.used) + '</strong> / ' + c.stock +
                ' · 已用：<strong>' + c.used + '</strong>' +
              '</div>' +
              (c.validFrom ? '' +
                '<div class="coupon-date">' +
                  c.validFrom + ' ~ ' + c.validTo +
                '</div>' : '') +
              '<div class="coupon-actions">' +
                '<button class="btn btn-secondary btn-sm" data-action="edit-coupon"' +
                ' data-coupon-id="' + c.id + '">✏️ 编辑</button>' +
                '<button class="btn btn-sm ' + (isActive ? 'btn-danger' : 'btn-primary') + '"' +
                ' data-action="toggle-coupon"' +
                ' data-coupon-id="' + c.id + '">' +
                (isActive ? '⏸ 停用' : '▶️ 启用') + '</button>' +
              '</div>' +
            '</div>' +
          '</div>';
      });
      html += '</div>';
    }

    container.innerHTML = html;
  }

  /** 渲染创建/编辑表单 */
  function renderCouponForm(couponId) {
    var coupon = couponId ? JDData.getCouponById(couponId) : null;
    var isEdit = !!coupon;
    var name = coupon ? coupon.name : '';
    var type = coupon ? coupon.type : 'full_reduction';
    var threshold = coupon ? coupon.threshold : '';
    var value = coupon ? coupon.value : '';
    var stock = coupon ? coupon.stock : '';
    var validFrom = coupon ? coupon.validFrom : '';
    var validTo = coupon ? coupon.validTo : '';

    return '' +
      '<div class="coupon-form">' +
        '<h3 style="margin-bottom:16px;font-size:15px;">' +
          (isEdit ? '✏️ 编辑优惠券' : '➕ 新建优惠券') + '</h3>' +

        '<div class="form-group">' +
          '<label class="form-label">优惠券名称 <span class="required">*</span></label>' +
          '<input class="form-input" id="couponName" value="' + escapeHtml(name) +
          '" placeholder="例如：新用户满200减30">' +
        '</div>' +

        '<div class="form-group">' +
          '<label class="form-label">类型 <span class="required">*</span></label>' +
          '<select class="form-select" id="couponType">' +
            '<option value="full_reduction"' + (type === 'full_reduction' ? ' selected' : '') +
            '>满减券</option>' +
            '<option value="discount"' + (type === 'discount' ? ' selected' : '') +
            '>折扣券</option>' +
          '</select>' +
        '</div>' +

        '<div class="form-row" id="thresholdRow"' +
        (type === 'discount' ? ' style="display:none"' : '') + '>' +
          '<div class="form-group">' +
            '<label class="form-label">使用门槛（元）</label>' +
            '<input class="form-input" id="couponThreshold" type="number" value="' + threshold +
            '" placeholder="满多少可用">' +
          '</div>' +
        '</div>' +

        '<div class="form-row">' +
          '<div class="form-group">' +
            '<label class="form-label">' + (type === 'full_reduction' ? '优惠金额（元）' : '折扣（1-99，如90=9折）') +
            ' <span class="required">*</span></label>' +
            '<input class="form-input" id="couponValue" type="number" value="' + value +
            '" placeholder="' + (type === 'full_reduction' ? '减多少钱' : '90=9折') + '">' +
          '</div>' +
        '</div>' +

        '<div class="form-row">' +
          '<div class="form-group">' +
            '<label class="form-label">库存数量 <span class="required">*</span></label>' +
            '<input class="form-input" id="couponStock" type="number" value="' + stock +
            '" placeholder="可领取总量">' +
          '</div>' +
        '</div>' +

        '<div class="form-row" style="display:flex;gap:10px;">' +
          '<div class="form-group" style="flex:1;">' +
            '<label class="form-label">生效日期</label>' +
            '<input class="form-input" id="couponValidFrom" type="date" value="' + validFrom + '">' +
          '</div>' +
          '<div class="form-group" style="flex:1;">' +
            '<label class="form-label">失效日期</label>' +
            '<input class="form-input" id="couponValidTo" type="date" value="' + validTo + '">' +
          '</div>' +
        '</div>' +

        '<div class="form-actions">' +
          '<button class="btn btn-primary" data-action="' +
          (isEdit ? 'update-coupon' : 'create-coupon') + '"' +
          (isEdit ? ' data-coupon-id="' + couponId + '"' : '') + '>' +
          (isEdit ? '💾 保存修改' : '✅ 创建优惠券') + '</button>' +
          '<button class="btn btn-secondary" data-action="cancel-coupon-edit">取消</button>' +
        '</div>' +
      '</div>';
  }

  function handleCouponCreate() {
    var typeEl = $('#couponType');
    var result = JDData.createCoupon({
      name:      $('#couponName') ? $('#couponName').value.trim() : '',
      type:      typeEl ? typeEl.value : 'full_reduction',
      threshold: $('#couponThreshold') ? $('#couponThreshold').value : '',
      value:     $('#couponValue') ? $('#couponValue').value : '',
      stock:     $('#couponStock') ? $('#couponStock').value : '',
      validFrom: $('#couponValidFrom') ? $('#couponValidFrom').value : '',
      validTo:   $('#couponValidTo') ? $('#couponValidTo').value : ''
    });

    if (!result.success) {
      showToast(result.message, 'error');
      return;
    }

    showToast('优惠券「' + result.coupon.name + '」创建成功！', 'success');
    couponEditId = null;
    renderCouponManagement();
  }

  function handleCouponUpdate(couponId) {
    var typeEl = $('#couponType');
    var result = JDData.updateCoupon(couponId, {
      name:      $('#couponName') ? $('#couponName').value.trim() : '',
      type:      typeEl ? typeEl.value : 'full_reduction',
      threshold: $('#couponThreshold') ? $('#couponThreshold').value : '',
      value:     $('#couponValue') ? $('#couponValue').value : '',
      stock:     $('#couponStock') ? $('#couponStock').value : '',
      validFrom: $('#couponValidFrom') ? $('#couponValidFrom').value : '',
      validTo:   $('#couponValidTo') ? $('#couponValidTo').value : ''
    });

    if (!result.success) {
      showToast(result.message, 'error');
      return;
    }

    showToast('优惠券已更新！', 'success');
    couponEditId = null;
    renderCouponManagement();
  }

  function handleCouponToggle(couponId) {
    var result = JDData.toggleCouponStatus(couponId);
    if (!result.success) {
      showToast(result.message, 'error');
      return;
    }
    var newLabel = result.coupon.status === 'active' ? '已启用' : '已停用';
    showToast('优惠券状态变更为「' + newLabel + '」', 'success');
    renderCouponManagement();
  }

  /* ================================================================
     事件处理
     ================================================================ */

  /** 处理预约提交 */
  function handleBookingSubmit() {
    var serviceId  = $('#bookingService') ? $('#bookingService').value : '';
    var name       = $('#bookingName') ? $('#bookingName').value.trim() : '';
    var phone      = $('#bookingPhone') ? $('#bookingPhone').value.trim() : '';
    var carModel   = $('#bookingCarModel') ? $('#bookingCarModel').value.trim() : '';
    var carPlate   = $('#bookingCarPlate') ? $('#bookingCarPlate').value.trim() : '';
    var notes      = $('#bookingNotes') ? $('#bookingNotes').value.trim() : '';
    var couponId   = $('#bookingCoupon') ? $('#bookingCoupon').value : '';

    var result = JDData.createOrder({
      customerName:  name,
      customerPhone: phone,
      carModel:      carModel,
      carPlate:      carPlate,
      serviceId:     serviceId,
      couponId:      couponId,
      notes:         notes
    });

    if (!result.success) {
      showToast(result.message, 'error');
      return;
    }

    var order = result.order;
    showToast('预约成功！订单号：' + order.id, 'success');

    // AI助手主动发一条消息
    var discountMsg = order.discount > 0
      ? '\n🎫 已使用优惠券：**' + order.couponName + '**，优惠 **¥' + order.discount + '**\n' +
        '实付金额：**¥' + order.finalPrice + '**\n'
      : '';

    var bookingMsg = JDData.addMessage({
      role: 'assistant',
      content: '📋 已为您创建预约订单！\n\n' +
               '服务：**' + order.serviceName + '**\n' +
               '订单号：`' + order.id + '`\n' +
               '原价：¥' + order.price + '\n' +
               discountMsg + '\n' +
               '当前状态为「待确认」，运营人员将很快确认您的预约。\n' +
               '您可以在「我的订单」中随时查看进度。'
    });
    appendChatMessage(bookingMsg);

    // 跳转到我的订单
    navigateTo('myorders');
  }

  /** 处理订单状态更新 */
  function handleStatusUpdate(orderId, newStatus) {
    var statusLabels = JDData.STATUS_LABELS;
    var result = JDData.updateOrderStatus(orderId, newStatus);

    if (!result.success) {
      showToast(result.message, 'error');
      return;
    }

    var newLabel = statusLabels[newStatus] || newStatus;
    showToast('订单状态已更新为「' + newLabel + '」', 'success');

    // AI添加状态变更提示
    var statusMsg = JDData.addMessage({
      role: 'assistant',
      content: '🔔 订单 `' + orderId + '` 状态已更新为 **' + newLabel + '**。' +
               getStatusNote(newStatus)
    });
    appendChatMessage(statusMsg);

    // 重渲染当前视图
    renderCurrentView();
  }

  function getStatusNote(status) {
    var notes = {
      confirmed:   '技师正在排期中，请耐心等待。',
      in_progress: '技师已开始服务，预计很快完成。',
      completed:   '服务已完成，欢迎再次光临京东养车！',
      cancelled:   '该订单已被取消。'
    };
    return notes[status] || '';
  }

  /* ================================================================
     AI 聊天引擎
     ================================================================ */

  function initChat() {
    renderChatMessages();
    setChatContext('catalog');

    // 欢迎消息（仅首次）
    if (JDData.getMessages().length === 0) {
      var welcomeMsg = JDData.addMessage({
        role: 'assistant',
        content: '👋 您好！我是 **AI 养车助手**，很高兴为您服务！\n\n' +
                 '我可以帮您：\n' +
                 '• 🛒 推荐适合的养车服务\n' +
                 '• 📅 协助完成预约下单\n' +
                 '• 📋 查询订单进度\n' +
                 '• 💡 解答养车疑问\n\n' +
                 '请随时向我提问，或点击下方快捷操作 👇'
      });
      appendChatMessage(welcomeMsg);
    }
  }

  /** 设置聊天上下文并更新快捷操作 */
  function setChatContext(context) {
    currentChatContext = context;
    renderQuickActions(context);
  }

  /** 渲染快捷操作标签 */
  function renderQuickActions(context) {
    var actions = {
      catalog:   ['推荐服务', '机油多久换一次？', '洗车多少钱？', '哪个服务适合我？'],
      booking:   ['帮我填表', '取消预约', '查看排队时间', '预约后多久能服务？'],
      myorders:  ['订单到哪了？', '催一下', '修改预约', '怎么退款？'],
      dashboard: ['待处理订单', '今日统计', '繁忙时段', '通知客户'],
      history:   ['本月汇总', '常客查询', '营收统计', '导出记录']
    };

    var chips = actions[context] || actions.catalog;
    domChatQuick.innerHTML = chips.map(function (label) {
      return '<span class="quick-action-chip" data-action="quick-chat">' + label + '</span>';
    }).join('');
  }

  /** 渲染聊天消息列表 */
  function renderChatMessages() {
    _shownMsgIds = {};
    var messages = JDData.getMessages();
    var html = '';
    messages.forEach(function (msg) {
      html += buildChatBubble(msg);
    });
    domChatMessages.innerHTML = html;
    scrollChatToBottom();
  }

  /** 构建单条消息气泡HTML */
  function buildChatBubble(msg) {
    var time = formatTime(msg.timestamp);
    // 简单的 Markdown 渲染：**粗体**、`代码`
    var content = msg.content
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`(.+?)`/g, '<code style="background:rgba(0,0,0,0.08);padding:1px 5px;border-radius:3px;font-size:0.9em;">$1</code>')
      .replace(/\n/g, '<br>');

    return '' +
      '<div class="chat-message ' + msg.role + '">' +
        '<div class="chat-bubble">' + content + '</div>' +
        '<div class="chat-time">' + time + '</div>' +
      '</div>';
  }

  /** 追加单条消息到聊天列表（自动去重） */
  function appendChatMessage(msg) {
    if (_shownMsgIds[msg.id]) return;  // 已显示，跳过
    _shownMsgIds[msg.id] = true;
    var temp = document.createElement('div');
    temp.innerHTML = buildChatBubble(msg);
    domChatMessages.appendChild(temp.firstElementChild);
    scrollChatToBottom();
  }

  /** 处理用户发送消息 */
  function handleChatSend() {
    var text = domChatInput.value.trim();
    if (!text || isAIThinking) return;

    domChatInput.value = '';
    domChatInput.style.height = 'auto';

    // 添加用户消息
    var userMsg = JDData.addMessage({ role: 'user', content: text });
    appendChatMessage(userMsg);

    // AI 开始思考
    isAIThinking = true;
    showTypingIndicator();

    // 模拟延迟后回复
    var delay = Math.floor(Math.random() * 500) + 400; // 400-900ms
    setTimeout(function () {
      removeTypingIndicator();
      var reply = generateAIResponse(text, currentChatContext);
      var aiMsg = JDData.addMessage({ role: 'assistant', content: reply });
      appendChatMessage(aiMsg);
      isAIThinking = false;
    }, delay);
  }

  /** AI 回复生成引擎 */
  function generateAIResponse(userInput, context) {
    var input = userInput.toLowerCase();
    var services = JDData.getServices();
    var stats = JDData.getStats();

    // === 关键词匹配 ===
    // 服务推荐/询问
    if (input.indexOf('推荐') !== -1 || input.indexOf('哪个') !== -1 ||
        input.indexOf('适合') !== -1 || input.indexOf('什么服务') !== -1) {
      var svc = services[Math.floor(Math.random() * services.length)];
      return '根据您的需求，我推荐 **' + svc.name + '**（¥' + svc.price + '）！\n\n' +
             svc.description + '\n\n' +
             '该服务预计耗时 ' + svc.duration + '，性价比很高。\n' +
             '您可以在左侧「服务目录」中点击该服务进行预约 👈';
    }

    // 机油相关
    if (input.indexOf('机油') !== -1 || input.indexOf('换油') !== -1) {
      return '🛢️ 关于机油更换：\n\n' +
             '• 一般建议每 **5000-10000公里** 或 **6个月** 更换一次\n' +
             '• 我们提供全合成机油更换服务，**¥299/次**\n' +
             '• 包含机油滤清器更换 + 免费全车快速检查\n\n' +
             '需要预约吗？在左侧服务目录点击"机油更换"即可 👈';
    }

    // 价格相关
    if (input.indexOf('价格') !== -1 || input.indexOf('多少钱') !== -1 ||
        input.indexOf('费用') !== -1 || input.indexOf('贵') !== -1) {
      var list = services.map(function (s) {
        return '• ' + s.icon + ' ' + s.name + '：**¥' + s.price + '**（' + s.duration + '）';
      }).join('\n');
      return '📋 京东养车服务价格一览：\n\n' + list + '\n\n' +
             '所有价格透明，无隐形消费！';
    }

    // 订单查询
    if (input.indexOf('订单') !== -1 || input.indexOf('进度') !== -1 ||
        input.indexOf('到哪') !== -1 || input.indexOf('状态') !== -1) {
      if (context === 'myorders' || context === 'dashboard') {
        var pendingCount = stats.pending + stats.confirmed + stats.in_progress;
        return '📊 当前共有 **' + pendingCount + '** 个进行中的订单。\n\n' +
               '• 待确认：' + stats.pending + ' 个\n' +
               '• 已确认：' + stats.confirmed + ' 个\n' +
               '• 进行中：' + stats.in_progress + ' 个\n' +
               '• 已完成：' + stats.completed + ' 个\n\n' +
               (context === 'myorders'
                 ? '请在「我的订单」中输入手机号查看您的专属订单。'
                 : '请在左侧看板中管理订单状态。');
      }
      return '请在「我的订单」中输入您的手机号，我帮您查询订单进度 📋';
    }

    // 洗车
    if (input.indexOf('洗车') !== -1) {
      return '🧹 精致洗车服务 **¥99/次**，包含：\n\n' +
             '• 整车外部精细清洗\n' +
             '• 内饰深度吸尘清洁\n' +
             '• 轮胎养护上光\n' +
             '• 约30分钟完成\n\n' +
             '性价比超高！在服务目录中点击即可预约 👈';
    }

    // 统计相关（运营端）
    if (input.indexOf('统计') !== -1 || input.indexOf('营收') !== -1 ||
        input.indexOf('汇总') !== -1 || input.indexOf('多少单') !== -1) {
      return '📊 运营数据概览：\n\n' +
             '• 总订单数：**' + stats.total + '** 单\n' +
             '• 已完成：**' + stats.completed + '** 单\n' +
             '• 今日营收：**¥' + stats.revenue + '**\n' +
             '• 待处理：**' + (stats.pending + stats.confirmed) + '** 单\n\n' +
             '加油处理订单吧！💪';
    }

    // 问候
    if (input.indexOf('你好') !== -1 || input.indexOf('hi') !== -1 ||
        input.indexOf('hello') !== -1 || input.indexOf('嗨') !== -1) {
      return '您好！👋 我是AI养车助手，有什么可以帮您的吗？';
    }

    // 感谢
    if (input.indexOf('谢谢') !== -1 || input.indexOf('感谢') !== -1) {
      return '不客气！很高兴能帮到您 😊\n如有其他问题随时问我～';
    }

    // 上下文相关的默认回复
    var contextReplies = {
      catalog:   '您可以在服务目录中浏览所有养车服务，点击任意服务即可开始预约。\n\n' +
                 '热门推荐：🛢️ 机油更换 ¥299 | 🔧 基础保养 ¥399 | 🧹 精致洗车 ¥99',
      booking:   '请填写左侧预约表单，选择服务、填写联系方式和车辆信息后提交即可。\n\n' +
                 '所有信息仅用于订单服务，请放心填写。',
      myorders:  '您可以在「我的订单」中输入手机号查看订单进度。\n\n' +
                 '订单状态变化时会实时更新，您也可以随时向我询问订单情况。',
      dashboard: '当前运营看板显示所有订单。您可以按状态将订单拖拽到不同列中管理。\n\n' +
                 '使用看板上方的按钮可以快速更改订单状态。',
      history:   '这里是已完成的服务记录。您可以回顾历史订单，分析服务数据。'
    };

    return contextReplies[context] ||
           '收到您的消息！我是AI养车助手，可以帮您推荐服务、查询订单、解答养车疑问。\n\n' +
           '试试问我：「推荐服务」「机油多久换一次？」「查看订单」';
  }

  /** 处理快捷操作点击 */
  function handleQuickAction(label) {
    if (isAIThinking) return;
    domChatInput.value = label;
    handleChatSend();
  }

  function showTypingIndicator() {
    var el = document.createElement('div');
    el.className = 'chat-message assistant';
    el.id = 'typingIndicator';
    el.innerHTML = '' +
      '<div class="chat-bubble">' +
        '<div class="typing-indicator">' +
          '<span></span><span></span><span></span>' +
        '</div>' +
      '</div>';
    domChatMessages.appendChild(el);
    scrollChatToBottom();
  }

  function removeTypingIndicator() {
    var el = $('#typingIndicator');
    if (el) el.remove();
  }

  function scrollChatToBottom() {
    domChatMessages.scrollTop = domChatMessages.scrollHeight;
  }

  /* ================================================================
     全局事件绑定（委托模式）
     ================================================================ */

  function bindGlobalEvents() {

    // --- 角色切换 ---
    domSidebar.addEventListener('click', function (e) {
      var roleBtn = e.target.closest('.role-btn');
      if (roleBtn) {
        var role = roleBtn.getAttribute('data-role');
        switchRole(role);
        return;
      }
    });

    // --- 导航 ---
    domSidebarNav.addEventListener('click', function (e) {
      var navItem = e.target.closest('.nav-item');
      if (navItem) {
        var viewId = navItem.getAttribute('data-view');
        navigateTo(viewId);
        return;
      }
    });

    // --- 主内容区事件委托 ---
    domMainContent.addEventListener('click', function (e) {

      // 选择服务 → 跳转预约
      var selectCard = e.target.closest('[data-action="select-service"]');
      if (selectCard) {
        pendingBookingServiceId = selectCard.getAttribute('data-service-id');
        navigateTo('booking');
        return;
      }

      // 提交预约
      var submitBtn = e.target.closest('[data-action="submit-booking"]');
      if (submitBtn) {
        handleBookingSubmit();
        return;
      }

      // 更新订单状态
      var statusBtn = e.target.closest('[data-action="update-status"]');
      if (statusBtn) {
        var orderId = statusBtn.getAttribute('data-order-id');
        var newStatus = statusBtn.getAttribute('data-new-status');
        handleStatusUpdate(orderId, newStatus);
        return;
      }

      // 优惠券：显示创建表单
      var showFormBtn = e.target.closest('[data-action="show-coupon-form"]');
      if (showFormBtn) {
        couponEditId = null;
        renderCouponManagement();
        return;
      }

      // 优惠券：创建
      var createBtn = e.target.closest('[data-action="create-coupon"]');
      if (createBtn) {
        handleCouponCreate();
        return;
      }

      // 优惠券：编辑
      var editBtn = e.target.closest('[data-action="edit-coupon"]');
      if (editBtn) {
        couponEditId = editBtn.getAttribute('data-coupon-id');
        renderCouponManagement();
        return;
      }

      // 优惠券：保存编辑
      var updateBtn = e.target.closest('[data-action="update-coupon"]');
      if (updateBtn) {
        handleCouponUpdate(updateBtn.getAttribute('data-coupon-id'));
        return;
      }

      // 优惠券：取消编辑
      var cancelBtn = e.target.closest('[data-action="cancel-coupon-edit"]');
      if (cancelBtn) {
        couponEditId = null;
        renderCouponManagement();
        return;
      }

      // 优惠券：启停
      var toggleBtn = e.target.closest('[data-action="toggle-coupon"]');
      if (toggleBtn) {
        handleCouponToggle(toggleBtn.getAttribute('data-coupon-id'));
        return;
      }

      // 跳转服务目录
      var gotoCataBtn = e.target.closest('[data-action="goto-catalog"]');
      if (gotoCataBtn) {
        navigateTo('catalog');
        return;
      }

      // 筛选订单
      var filterBtn = e.target.closest('[data-action="filter-orders"]');
      if (filterBtn) {
        renderMyOrders();
        return;
      }

      // 清除筛选
      var clearBtn = e.target.closest('[data-action="clear-filter"]');
      if (clearBtn) {
        var phoneInput = $('#myOrderPhoneFilter');
        if (phoneInput) phoneInput.value = '';
        renderMyOrders();
        return;
      }
    });

    // --- 主内容区 change 事件（优惠券类型切换） ---
    domMainContent.addEventListener('change', function (e) {
      if (e.target.id === 'couponType') {
        var thresholdRow = $('#thresholdRow');
        if (thresholdRow) {
          thresholdRow.style.display = e.target.value === 'discount' ? 'none' : '';
        }
      }
    });

    // --- 主内容区键盘事件（手机号筛选回车） ---
    domMainContent.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.id === 'myOrderPhoneFilter') {
        renderMyOrders();
      }
    });

    // --- AI 聊天事件 ---
    domChatSendBtn.addEventListener('click', handleChatSend);

    domChatInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleChatSend();
      }
    });

    // 自动调整输入框高度
    domChatInput.addEventListener('input', function () {
      this.style.height = 'auto';
      this.style.height = Math.min(this.scrollHeight, 100) + 'px';
    });

    // 快捷操作点击
    domChatQuick.addEventListener('click', function (e) {
      var chip = e.target.closest('[data-action="quick-chat"]');
      if (chip) {
        handleQuickAction(chip.textContent.trim());
      }
    });
  }

  /* ================================================================
     JDData 事件订阅
     ================================================================ */

  function bindDataEvents() {

    // 新订单创建
    JDData.on('order:created', function (data) {
      // 如果当前在看板或我的订单，重渲染
      if (currentView === 'dashboard') {
        renderOrderDashboard();
      }
    });

    // 订单状态变更
    JDData.on('order:statusChanged', function (data) {
      if (currentView === 'dashboard' || currentView === 'history') {
        renderCurrentView();
      }
    });

    // 新消息（事件驱动追加，自动去重防止重复渲染）
    JDData.on('message:added', function (data) {
      appendChatMessage(data.message);
    });

    // 跨标签页数据变更
    JDData.on('data:externalChange', function (data) {
      showToast('检测到其他标签页数据变更，已自动同步', 'info');
      renderCurrentView();
      renderChatMessages();
    });

    // 优惠券创建
    JDData.on('coupon:created', function (data) {
      if (currentView === 'coupons') {
        renderCouponManagement();
      }
    });

    // 优惠券更新
    JDData.on('coupon:updated', function (data) {
      if (currentView === 'coupons') {
        renderCouponManagement();
      }
    });

    // 优惠券状态变更
    JDData.on('coupon:statusChanged', function (data) {
      if (currentView === 'coupons') {
        renderCouponManagement();
      }
    });

    // 数据重置
    JDData.on('data:reset', function () {
      renderCurrentView();
      renderChatMessages();
      showToast('数据已重置为初始状态', 'info');
    });
  }

  /* ================================================================
     工具函数
     ================================================================ */

  /** Toast 提示 */
  function showToast(message, type) {
    type = type || 'info';
    var toast = document.createElement('div');
    toast.className = 'toast toast-' + type;
    toast.textContent = message;
    domToastContainer.appendChild(toast);

    setTimeout(function () {
      toast.classList.add('out');
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 300);
    }, 2500);
  }

  /** 格式化日期 (完整) */
  function formatDate(isoStr) {
    if (!isoStr) return '—';
    var d = new Date(isoStr);
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
           ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  /** 格式化日期 (简短) */
  function formatDateShort(isoStr) {
    if (!isoStr) return '—';
    var d = new Date(isoStr);
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    return pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
           ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  /** HTML 转义 */
  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** 格式化时间 (仅时间) */
  function formatTime(isoStr) {
    if (!isoStr) return '';
    var d = new Date(isoStr);
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  /* ========== 对外暴露（调试用） ========== */
  window.App = {
    switchRole: switchRole,
    navigateTo: navigateTo,
    reset: JDData._reset,
    dump: JDData._dump
  };

  /* ========== 启动 ========== */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
