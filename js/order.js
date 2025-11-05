// 订单页面功能
class OrderManager {
    constructor() {
        this.orders = [];
        this.filteredOrders = [];
        this.currentFilter = 'all';
        this.currentPage = 1;
        this.ordersPerPage = 5;
        this.isLoading = false;
        this.hasMore = true;
        
        this.init();
    }

    init() {
        this.checkLoginStatus();
        this.loadOrders();
        this.bindEvents();
        this.renderOrders();
    }

    // 检查登录状态
    checkLoginStatus() {
        if (!Common.checkLoginStatus()) {
            Common.showMessage('请先登录查看订单', 'warning');
            setTimeout(() => {
                window.location.href = 'login.html?redirect=order.html';
            }, 1500);
            return false;
        }
        return true;
    }

    // 加载订单数据
    loadOrders() {
        if (!this.checkLoginStatus()) return;

        const currentUser = Common.getCurrentUser();
        const userOrders = localStorage.getItem(`orders_${currentUser.phone}`);
        
        if (userOrders) {
            this.orders = JSON.parse(userOrders);
            console.log('订单数据加载成功:', this.orders);
        } else {
            // 如果没有订单数据，生成一些模拟数据
            this.orders = this.generateMockOrders();
            this.saveOrders();
        }
        
        this.applyFilter(this.currentFilter);
    }

    // 生成模拟订单数据
    generateMockOrders() {
        const currentUser = Common.getCurrentUser();
        const mockProducts = [
            {
                id: '1',
                name: 'iPhone 15 Pro 5G智能手机',
                price: 7999,
                image: 'images/products/iphone15-1.jpg',
                specifications: {
                    color: '深空黑',
                    storage: '128GB'
                }
            },
            {
                id: '2',
                name: 'MacBook Pro 14英寸',
                price: 14999,
                image: 'images/products/macbook-1.jpg',
                specifications: {
                    color: '深空灰色',
                    storage: '512GB SSD'
                }
            },
            {
                id: '3',
                name: 'AirPods Pro 2',
                price: 1899,
                image: 'images/products/airpods-1.jpg',
                specifications: {
                    color: '白色'
                }
            },
            {
                id: '4',
                name: 'iPad Air 5',
                price: 4399,
                image: 'images/products/ipad-1.jpg',
                specifications: {
                    color: '星光色',
                    storage: '64GB'
                }
            }
        ];

        const statuses = ['pending', 'shipping', 'delivered', 'completed', 'cancelled'];
        const addresses = [
            {
                name: '张三',
                phone: currentUser.phone,
                address: '北京市朝阳区建国路88号现代城SOHO 1号楼',
                postalCode: '100022'
            },
            {
                name: '李四',
                phone: currentUser.phone,
                address: '上海市浦东新区陆家嘴环路1000号',
                postalCode: '200120'
            }
        ];

        const orders = [];
        const now = new Date();

        for (let i = 1; i <= 8; i++) {
            const orderDate = new Date(now);
            orderDate.setDate(orderDate.getDate() - i * 2);
            
            const items = [];
            const itemCount = Math.floor(Math.random() * 2) + 1; // 1-2个商品
            let totalAmount = 0;

            for (let j = 0; j < itemCount; j++) {
                const product = mockProducts[Math.floor(Math.random() * mockProducts.length)];
                const quantity = Math.floor(Math.random() * 2) + 1; // 1-2件
                const itemTotal = product.price * quantity;
                totalAmount += itemTotal;

                items.push({
                    ...product,
                    quantity: quantity,
                    itemTotal: itemTotal
                });
            }

            const status = statuses[Math.floor(Math.random() * statuses.length)];
            const address = addresses[Math.floor(Math.random() * addresses.length)];

            orders.push({
                id: `ORD${Date.now()}${i}`,
                createTime: orderDate.toISOString(),
                status: status,
                totalAmount: totalAmount,
                items: items,
                address: address,
                paymentMethod: Math.random() > 0.5 ? 'alipay' : 'wechat',
                trackingNumber: status !== 'pending' && status !== 'cancelled' ? `SF${Date.now()}${i}` : null,
                shippingCompany: status !== 'pending' && status !== 'cancelled' ? '顺丰速运' : null
            });
        }

        // 按创建时间降序排列
        return orders.sort((a, b) => new Date(b.createTime) - new Date(a.createTime));
    }

    // 保存订单数据
    saveOrders() {
        const currentUser = Common.getCurrentUser();
        localStorage.setItem(`orders_${currentUser.phone}`, JSON.stringify(this.orders));
    }

    // 绑定事件
    bindEvents() {
        // 筛选标签点击事件
        document.querySelectorAll('.filter-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const status = e.target.dataset.status;
                this.setFilter(status);
            });
        });

        // 搜索功能
        const searchInput = document.querySelector('.filter-search .search-input');
        const searchBtn = document.querySelector('.filter-search .search-btn');

        if (searchInput && searchBtn) {
            const performSearch = () => {
                const query = searchInput.value.trim().toLowerCase();
                this.searchOrders(query);
            };

            searchBtn.addEventListener('click', performSearch);
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    performSearch();
                }
            });

            // 防抖搜索
            searchInput.addEventListener('input', Common.debounce(performSearch, 300));
        }

        // 滚动加载更多
        window.addEventListener('scroll', () => {
            this.handleScroll();
        });

        // 关闭模态框
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-overlay') || e.target.classList.contains('modal-close')) {
                this.closeModal();
            }
        });
    }

    // 设置筛选条件
    setFilter(status) {
        // 更新激活状态
        document.querySelectorAll('.filter-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`.filter-tab[data-status="${status}"]`).classList.add('active');

        this.currentFilter = status;
        this.currentPage = 1;
        this.hasMore = true;
        this.applyFilter(status);
    }

    // 应用筛选条件
    applyFilter(status) {
        if (status === 'all') {
            this.filteredOrders = [...this.orders];
        } else {
            this.filteredOrders = this.orders.filter(order => order.status === status);
        }
        
        this.renderOrders();
    }

    // 搜索订单
    searchOrders(query) {
        if (!query) {
            this.applyFilter(this.currentFilter);
            return;
        }

        this.filteredOrders = this.orders.filter(order => {
            // 搜索订单号
            if (order.id.toLowerCase().includes(query)) {
                return true;
            }

            // 搜索商品名称
            const hasMatchingItem = order.items.some(item => 
                item.name.toLowerCase().includes(query)
            );

            return hasMatchingItem;
        });

        this.currentPage = 1;
        this.hasMore = true;
        this.renderOrders();
    }

    // 渲染订单列表
    renderOrders() {
        const ordersList = document.querySelector('.orders-list');
        const loadingIndicator = document.querySelector('.loading-indicator');
        const noOrders = document.querySelector('.no-orders');

        if (this.filteredOrders.length === 0) {
            ordersList.style.display = 'none';
            loadingIndicator.classList.remove('active');
            noOrders.classList.add('active');
            return;
        }

        ordersList.style.display = 'block';
        noOrders.classList.remove('active');

        // 计算要显示的订单
        const startIndex = 0;
        const endIndex = this.currentPage * this.ordersPerPage;
        const ordersToShow = this.filteredOrders.slice(startIndex, endIndex);

        ordersList.innerHTML = ordersToShow.map(order => this.renderOrderCard(order)).join('');

        // 更新加载更多状态
        this.hasMore = endIndex < this.filteredOrders.length;
        if (this.hasMore) {
            loadingIndicator.classList.add('active');
        } else {
            loadingIndicator.classList.remove('active');
        }

        // 绑定订单操作事件
        this.bindOrderActions();
    }

    // 渲染单个订单卡片
    renderOrderCard(order) {
        const createTime = new Date(order.createTime);
        const formattedDate = `${createTime.getFullYear()}-${String(createTime.getMonth() + 1).padStart(2, '0')}-${String(createTime.getDate()).padStart(2, '0')}`;
        
        const statusText = {
            'pending': '待付款',
            'shipping': '待发货',
            'delivered': '待收货',
            'completed': '已完成',
            'cancelled': '已取消'
        }[order.status];

        const itemsHtml = order.items.map(item => `
            <div class="order-item">
                <img src="${item.image}" alt="${item.name}" class="item-image" onerror="this.src='images/placeholder.jpg'">
                <div class="item-details">
                    <div class="item-name">${item.name}</div>
                    <div class="item-specs">${Object.values(item.specifications).join(' / ')}</div>
                    <div class="item-price">${Common.formatPrice(item.price)} × <span class="item-quantity">${item.quantity}</span></div>
                </div>
            </div>
        `).join('');

        const actionsHtml = this.renderOrderActions(order);

        return `
            <div class="order-card" data-order-id="${order.id}">
                <div class="order-header">
                    <div class="order-info">
                        <div class="order-number">
                            <span class="label">订单号：</span>${order.id}
                        </div>
                        <div class="order-date">${formattedDate}</div>
                    </div>
                    <div class="order-status status-${order.status}">${statusText}</div>
                </div>
                <div class="order-items">
                    ${itemsHtml}
                </div>
                <div class="order-summary">
                    <div class="order-total">
                        <span class="label">实付：</span>${Common.formatPrice(order.totalAmount)}
                    </div>
                    <div class="order-actions">
                        ${actionsHtml}
                    </div>
                </div>
            </div>
        `;
    }

    // 渲染订单操作按钮
    renderOrderActions(order) {
        const buttons = [];
        
        // 查看详情按钮
        buttons.push(`
            <button class="btn btn-outline view-detail-btn" data-order-id="${order.id}">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                </svg>
                查看详情
            </button>
        `);

        // 根据订单状态显示不同的操作按钮
        switch (order.status) {
            case 'pending':
                buttons.push(`
                    <button class="btn btn-primary pay-btn" data-order-id="${order.id}">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                        </svg>
                        立即付款
                    </button>
                    <button class="btn btn-secondary cancel-btn" data-order-id="${order.id}">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                        </svg>
                        取消订单
                    </button>
                `);
                break;
            case 'shipping':
                buttons.push(`
                    <button class="btn btn-outline tracking-btn" data-order-id="${order.id}">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm13.5-9l1.96 2.5H17V9.5h2.5zm-1.5 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
                        </svg>
                        查看物流
                    </button>
                `);
                break;
            case 'delivered':
                buttons.push(`
                    <button class="btn btn-success confirm-btn" data-order-id="${order.id}">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                        </svg>
                        确认收货
                    </button>
                    <button class="btn btn-outline tracking-btn" data-order-id="${order.id}">
                        查看物流
                    </button>
                `);
                break;
            case 'completed':
                buttons.push(`
                    <button class="btn btn-outline review-btn" data-order-id="${order.id}">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 14h-3v3h-2v-3H8v-2h3v-3h2v3h3v2zm-3-7V3.5L18.5 9H13z"/>
                        </svg>
                        评价商品
                    </button>
                    <button class="btn btn-outline reorder-btn" data-order-id="${order.id}">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M7 18C5.9 18 5.01 18.9 5.01 20C5.01 21.1 5.9 22 7 22C8.1 22 9 21.1 9 20C9 18.9 8.1 18 7 18ZM1 2V4H3L6.6 11.59L5.25 14.04C5.09 14.32 5 14.65 5 15C5 16.1 5.9 17 7 17H19V15H7.42C7.28 15 7.17 14.89 7.17 14.75L7.2 14.63L8.1 13H15.55C16.3 13 16.96 12.59 17.3 11.97L20.88 5.48C20.96 5.34 21 5.17 21 5C21 4.45 20.55 4 20 4H5.21L4.27 2H1ZM17 18C15.9 18 15.01 18.9 15.01 20C15.01 21.1 15.9 22 17 22C18.1 22 19 21.1 19 20C19 18.9 18.1 18 17 18Z"/>
                        </svg>
                        再次购买
                    </button>
                `);
                break;
            case 'cancelled':
                buttons.push(`
                    <button class="btn btn-outline reorder-btn" data-order-id="${order.id}">
                        再次购买
                    </button>
                    <button class="btn btn-danger delete-btn" data-order-id="${order.id}">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                        </svg>
                        删除订单
                    </button>
                `);
                break;
        }

        return buttons.join('');
    }

    // 绑定订单操作事件
    bindOrderActions() {
        // 查看详情
        document.querySelectorAll('.view-detail-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const orderId = e.target.closest('.view-detail-btn').dataset.orderId;
                this.showOrderDetail(orderId);
            });
        });

        // 立即付款
        document.querySelectorAll('.pay-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const orderId = e.target.closest('.pay-btn').dataset.orderId;
                this.payOrder(orderId);
            });
        });

        // 取消订单
        document.querySelectorAll('.cancel-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const orderId = e.target.closest('.cancel-btn').dataset.orderId;
                this.cancelOrder(orderId);
            });
        });

        // 确认收货
        document.querySelectorAll('.confirm-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const orderId = e.target.closest('.confirm-btn').dataset.orderId;
                this.confirmOrder(orderId);
            });
        });

        // 查看物流
        document.querySelectorAll('.tracking-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const orderId = e.target.closest('.tracking-btn').dataset.orderId;
                this.showTrackingInfo(orderId);
            });
        });

        // 评价商品
        document.querySelectorAll('.review-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const orderId = e.target.closest('.review-btn').dataset.orderId;
                this.reviewOrder(orderId);
            });
        });

        // 再次购买
        document.querySelectorAll('.reorder-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const orderId = e.target.closest('.reorder-btn').dataset.orderId;
                this.reorderItems(orderId);
            });
        });

        // 删除订单
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const orderId = e.target.closest('.delete-btn').dataset.orderId;
                this.deleteOrder(orderId);
            });
        });
    }

    // 显示订单详情
    showOrderDetail(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;

        const createTime = new Date(order.createTime);
        const formattedDate = Common.formatDate(createTime, 'YYYY-MM-DD HH:mm:ss');
        
        const paymentMethodText = {
            'alipay': '支付宝',
            'wechat': '微信支付'
        }[order.paymentMethod];

        const statusText = {
            'pending': '待付款',
            'shipping': '待发货',
            'delivered': '待收货',
            'completed': '已完成',
            'cancelled': '已取消'
        }[order.status];

        const itemsHtml = order.items.map(item => `
            <div class="order-item">
                <img src="${item.image}" alt="${item.name}" class="item-image" onerror="this.src='images/placeholder.jpg'">
                <div class="item-details">
                    <div class="item-name">${item.name}</div>
                    <div class="item-specs">${Object.values(item.specifications).join(' / ')}</div>
                    <div class="item-price">${Common.formatPrice(item.price)} × ${item.quantity}</div>
                </div>
            </div>
        `).join('');

        const modalHtml = `
            <div class="modal-overlay active">
                <div class="modal">
                    <div class="modal-header">
                        <h2 class="modal-title">订单详情</h2>
                        <button class="modal-close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="order-detail-section">
                            <h3>订单信息</h3>
                            <div class="order-detail-grid">
                                <div class="detail-item">
                                    <div class="detail-label">订单号</div>
                                    <div class="detail-value">${order.id}</div>
                                </div>
                                <div class="detail-item">
                                    <div class="detail-label">下单时间</div>
                                    <div class="detail-value">${formattedDate}</div>
                                </div>
                                <div class="detail-item">
                                    <div class="detail-label">订单状态</div>
                                    <div class="detail-value">${statusText}</div>
                                </div>
                                <div class="detail-item">
                                    <div class="detail-label">支付方式</div>
                                    <div class="detail-value">${paymentMethodText}</div>
                                </div>
                                <div class="detail-item">
                                    <div class="detail-label">订单金额</div>
                                    <div class="detail-value">${Common.formatPrice(order.totalAmount)}</div>
                                </div>
                            </div>
                        </div>

                        <div class="order-detail-section">
                            <h3>收货信息</h3>
                            <div class="detail-item">
                                <div class="detail-label">收货人</div>
                                <div class="detail-value">${order.address.name}</div>
                            </div>
                            <div class="detail-item">
                                <div class="detail-label">联系电话</div>
                                <div class="detail-value">${order.address.phone}</div>
                            </div>
                            <div class="detail-item">
                                <div class="detail-label">收货地址</div>
                                <div class="detail-value">${order.address.address}</div>
                            </div>
                            <div class="detail-item">
                                <div class="detail-label">邮政编码</div>
                                <div class="detail-value">${order.address.postalCode}</div>
                            </div>
                        </div>

                        <div class="order-detail-section">
                            <h3>商品信息</h3>
                            ${itemsHtml}
                        </div>

                        ${order.trackingNumber ? `
                        <div class="order-detail-section">
                            <h3>物流信息</h3>
                            <div class="detail-item">
                                <div class="detail-label">快递公司</div>
                                <div class="detail-value">${order.shippingCompany}</div>
                            </div>
                            <div class="detail-item">
                                <div class="detail-label">运单号码</div>
                                <div class="detail-value">${order.trackingNumber}</div>
                            </div>
                        </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHtml);
    }

    // 支付订单
    payOrder(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;

        Common.showLoading();
        
        // 模拟支付过程
        setTimeout(() => {
            Common.hideLoading();
            
            // 更新订单状态
            order.status = 'shipping';
            order.trackingNumber = `SF${Date.now()}`;
            order.shippingCompany = '顺丰速运';
            
            this.saveOrders();
            this.applyFilter(this.currentFilter);
            
            Common.showMessage('支付成功，订单已发货', 'success');
        }, 2000);
    }

    // 取消订单
    cancelOrder(orderId) {
        if (!confirm('确定要取消这个订单吗？')) return;

        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;

        order.status = 'cancelled';
        this.saveOrders();
        this.applyFilter(this.currentFilter);
        
        Common.showMessage('订单已取消', 'success');
    }

    // 确认收货
    confirmOrder(orderId) {
        if (!confirm('确定已收到商品吗？')) return;

        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;

        order.status = 'completed';
        this.saveOrders();
        this.applyFilter(this.currentFilter);
        
        Common.showMessage('确认收货成功', 'success');
    }

    // 查看物流信息
    showTrackingInfo(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order || !order.trackingNumber) return;

        // 模拟物流信息
        const trackingSteps = [
            {
                title: '已发货',
                description: '商品已从仓库发出',
                time: Common.formatDate(new Date(Date.now() - 86400000), 'MM-DD HH:mm'),
                completed: true
            },
            {
                title: '运输中',
                description: '商品正在运输途中',
                time: Common.formatDate(new Date(Date.now() - 43200000), 'MM-DD HH:mm'),
                completed: true
            },
            {
                title: '到达目的地',
                description: '商品已到达您所在的城市',
                time: Common.formatDate(new Date(), 'MM-DD HH:mm'),
                active: true
            },
            {
                title: '派送中',
                description: '快递员正在派送',
                time: '预计今天送达',
                pending: true
            },
            {
                title: '已签收',
                description: '等待确认收货',
                time: '',
                pending: true
            }
        ];

        const trackingHtml = trackingSteps.map((step, index) => `
            <div class="tracking-step">
                <div class="step-icon ${step.completed ? 'completed' : ''} ${step.active ? 'active' : ''}">
                    ${step.completed || step.active ? '✓' : index + 1}
                </div>
                <div class="step-content">
                    <div class="step-title">${step.title}</div>
                    <div class="step-description">${step.description}</div>
                    ${step.time ? `<div class="step-time">${step.time}</div>` : ''}
                </div>
            </div>
        `).join('');

        const modalHtml = `
            <div class="modal-overlay active">
                <div class="modal">
                    <div class="modal-header">
                        <h2 class="modal-title">物流跟踪</h2>
                        <button class="modal-close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="order-detail-section">
                            <h3>物流信息</h3>
                            <div class="detail-item">
                                <div class="detail-label">快递公司</div>
                                <div class="detail-value">${order.shippingCompany}</div>
                            </div>
                            <div class="detail-item">
                                <div class="detail-label">运单号码</div>
                                <div class="detail-value">${order.trackingNumber}</div>
                            </div>
                        </div>
                        <div class="order-detail-section">
                            <h3>物流轨迹</h3>
                            <div class="tracking-steps">
                                ${trackingHtml}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHtml);
    }

    // 评价订单
    reviewOrder(orderId) {
        Common.showMessage('跳转到评价页面...', 'info');
        // 在实际项目中，这里应该跳转到评价页面
    }

    // 再次购买
    reorderItems(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;

        // 将商品重新加入购物车
        order.items.forEach(item => {
            const productToAdd = {
                id: item.id,
                name: item.name,
                price: item.price,
                image: item.image,
                specifications: item.specifications
            };
            
            Common.cart.addToCart(productToAdd, item.quantity, productToAdd.specifications);
        });

        Common.showMessage('商品已添加到购物车', 'success');
    }

    // 删除订单
    deleteOrder(orderId) {
        if (!confirm('确定要删除这个订单吗？删除后无法恢复。')) return;

        this.orders = this.orders.filter(o => o.id !== orderId);
        this.saveOrders();
        this.applyFilter(this.currentFilter);
        
        Common.showMessage('订单已删除', 'success');
    }

    // 关闭模态框
    closeModal() {
        const modal = document.querySelector('.modal-overlay');
        if (modal) {
            modal.remove();
        }
    }

    // 处理滚动加载
    handleScroll() {
        if (this.isLoading || !this.hasMore) return;

        const loadingIndicator = document.querySelector('.loading-indicator');
        if (!loadingIndicator) return;

        const rect = loadingIndicator.getBoundingClientRect();
        if (rect.top < window.innerHeight + 100) {
            this.loadMoreOrders();
        }
    }

    // 加载更多订单
    loadMoreOrders() {
        if (this.isLoading || !this.hasMore) return;

        this.isLoading = true;
        this.currentPage++;

        // 模拟加载延迟
        setTimeout(() => {
            this.renderOrders();
            this.isLoading = false;
        }, 500);
    }
}

// 页面加载完成后初始化订单管理
document.addEventListener('DOMContentLoaded', () => {
    window.orderManager = new OrderManager();
});