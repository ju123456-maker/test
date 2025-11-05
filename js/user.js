// 用户中心功能脚本

// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    // 初始化用户信息
    initUserInfo();
    
    // 初始化头像上传功能
    initAvatarUpload();
    
    // 初始化订单数据
    initOrders();
    
    // 绑定事件
    bindEvents();
});

// 初始化用户信息
function initUserInfo() {
    const currentUser = getCurrentUser();
    
    if (currentUser) {
        document.getElementById('username').textContent = currentUser.username || '极客用户';
        document.getElementById('userPhone').textContent = formatPhoneNumber(currentUser.phone);
        
        // 设置头像
        if (currentUser.avatar) {
            document.getElementById('userAvatar').src = currentUser.avatar;
            
            // 更新导航栏中的小头像
            const navAvatar = document.querySelector('.user-avatar-small img');
            if (navAvatar) {
                navAvatar.src = currentUser.avatar;
            }
        }
        
        // 更新购物车数量
        updateCartCount();
    } else {
        // 未登录，跳转到登录页面
        window.location.href = 'login.html';
    }
}

// 格式化手机号码（显示部分星号）
function formatPhoneNumber(phone) {
    if (!phone) return '';
    return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
}

// 初始化头像上传功能
function initAvatarUpload() {
    const avatarInput = document.getElementById('avatarInput');
    const userAvatar = document.getElementById('userAvatar');
    const avatarWrapper = document.querySelector('.avatar-wrapper');
    
    // 点击头像区域也可以触发文件选择
    avatarWrapper.addEventListener('click', function() {
        avatarInput.click();
    });
    
    avatarInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            // 验证文件类型
            if (!file.type.startsWith('image/')) {
                showMessage('请选择图片文件！', 'error');
                return;
            }
            
            // 验证文件大小（限制为2MB）
            if (file.size > 2 * 1024 * 1024) {
                showMessage('图片大小不能超过2MB！', 'error');
                return;
            }
            
            // 创建文件读取器
            const reader = new FileReader();
            
            reader.onload = function(e) {
                // 更新头像显示
                userAvatar.src = e.target.result;
                
                // 更新导航栏中的小头像
                const navAvatar = document.querySelector('.user-avatar-small img');
                if (navAvatar) {
                    navAvatar.src = e.target.result;
                }
                
                // 更新本地存储的用户信息
                updateUserAvatar(e.target.result);
                
                // 显示上传成功提示
                showMessage('头像上传成功！', 'success');
            };
            
            reader.onerror = function() {
                showMessage('图片读取失败，请重试！', 'error');
            };
            
            reader.readAsDataURL(file);
        }
    });
}

// 更新用户头像
function updateUserAvatar(avatarData) {
    const currentUser = getCurrentUser();
    if (currentUser) {
        currentUser.avatar = avatarData;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        // 同时更新用户列表中的头像
        updateUserInList(currentUser);
    }
}

// 更新用户列表中的用户信息
function updateUserInList(updatedUser) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(user => user.phone === updatedUser.phone);
    
    if (userIndex !== -1) {
        users[userIndex] = updatedUser;
        localStorage.setItem('users', JSON.stringify(users));
    }
}

// 初始化订单数据
function initOrders() {
    const ordersContainer = document.getElementById('ordersContainer');
    const currentUser = getCurrentUser();
    
    if (!currentUser) return;
    
    // 获取用户订单
    const userOrders = getUserOrders(currentUser.phone);
    
    if (userOrders.length === 0) {
        // 显示空状态
        ordersContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📦</div>
                <p class="empty-text">您还没有任何订单</p>
                <a href="products.html" class="btn btn-primary">去购物</a>
            </div>
        `;
        return;
    }
    
    // 显示最近订单（最多显示3个）
    const recentOrders = userOrders.slice(0, 3);
    renderOrders(recentOrders, ordersContainer);
    
    // 如果订单超过3个，显示加载更多按钮
    if (userOrders.length > 3) {
        document.getElementById('loadMoreBtn').style.display = 'block';
    }
}

// 渲染订单列表
function renderOrders(orders, container) {
    if (orders.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📦</div>
                <p class="empty-text">您还没有任何订单</p>
            </div>
        `;
        return;
    }
    
    let ordersHTML = '';
    
    orders.forEach(order => {
        ordersHTML += `
            <div class="order-item">
                <div class="order-header">
                    <div class="order-info">
                        <span class="order-id">订单号：${order.id}</span>
                        <span class="order-date">${formatDate(order.date)}</span>
                    </div>
                    <span class="order-status ${getStatusClass(order.status)}">${getStatusText(order.status)}</span>
                </div>
                <div class="order-content">
                    <div class="order-product">
                        <img src="${order.product.image}" alt="${order.product.name}" class="product-image">
                        <div class="product-info">
                            <h3 class="product-name">${order.product.name}</h3>
                            <p class="product-spec">${order.product.spec || '默认规格'}</p>
                        </div>
                    </div>
                    <div class="order-price">
                        <span class="price">¥${order.product.price}</span>
                        <span class="quantity">x${order.quantity}</span>
                    </div>
                </div>
                <div class="order-actions">
                    ${order.status === 'pending' ? '<button class="btn btn-primary">立即支付</button>' : ''}
                    <button class="btn btn-secondary">查看详情</button>
                    ${order.status === 'completed' ? '<button class="btn btn-secondary">再次购买</button>' : ''}
                </div>
            </div>
        `;
    });
    
    container.innerHTML = ordersHTML;
}

// 获取订单状态对应的CSS类
function getStatusClass(status) {
    const statusClasses = {
        'pending': 'status-pending',
        'paid': 'status-paid',
        'shipped': 'status-shipped',
        'completed': 'status-completed'
    };
    
    return statusClasses[status] || 'status-pending';
}

// 获取订单状态文本
function getStatusText(status) {
    const statusTexts = {
        'pending': '待付款',
        'paid': '已付款',
        'shipped': '已发货',
        'completed': '已完成'
    };
    
    return statusTexts[status] || '未知状态';
}

// 格式化日期
function formatDate(dateString) {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day} ${hours}:${minutes}`;
}

// 获取当前登录用户
function getCurrentUser() {
    return JSON.parse(localStorage.getItem('currentUser'));
}

// 获取用户订单
function getUserOrders(userPhone) {
    const allOrders = JSON.parse(localStorage.getItem('orders')) || [];
    return allOrders.filter(order => order.userPhone === userPhone);
}

// 绑定事件
function bindEvents() {
    // 订单功能点击事件
    const orderAction = document.getElementById('orderAction');
    if (orderAction) {
        orderAction.addEventListener('click', function() {
            window.location.href = 'order.html';
        });
    }
    
    // 加载更多订单
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', loadMoreOrders);
    }
    
    // 统计项点击事件
    const statItems = document.querySelectorAll('.stat-item');
    statItems.forEach(item => {
        item.addEventListener('click', function() {
            window.location.href = 'order.html';
        });
    });
}

// 加载更多订单
function loadMoreOrders() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const userOrders = getUserOrders(currentUser.phone);
    const ordersContainer = document.getElementById('ordersContainer');
    const currentCount = ordersContainer.children.length;
    
    // 加载接下来的3个订单
    const nextOrders = userOrders.slice(currentCount, currentCount + 3);
    renderOrders(nextOrders, ordersContainer);
    
    // 如果没有更多订单，隐藏加载更多按钮
    if (currentCount + 3 >= userOrders.length) {
        document.getElementById('loadMoreBtn').style.display = 'none';
    }
}

// 更新购物车数量
function updateCartCount() {
    const cartCountElement = document.querySelector('.cart-count');
    if (cartCountElement) {
        const currentUser = getCurrentUser();
        const cart = currentUser ? JSON.parse(localStorage.getItem(`cart_${currentUser.phone}`)) || [] : [];
        const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        
        cartCountElement.textContent = totalCount;
        cartCountElement.style.display = totalCount > 0 ? 'flex' : 'none';
    }
}

// 显示消息提示
function showMessage(message, type = 'info') {
    // 创建消息元素
    const messageEl = document.createElement('div');
    messageEl.className = `message message-${type}`;
    messageEl.textContent = message;
    
    // 添加到页面
    document.body.appendChild(messageEl);
    
    // 3秒后自动移除
    setTimeout(() => {
        messageEl.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            if (messageEl.parentNode) {
                messageEl.parentNode.removeChild(messageEl);
            }
        }, 300);
    }, 3000);
}

// 模拟数据初始化（如果本地存储中没有数据）
function initializeMockData() {
    // 检查是否有当前用户
    if (!localStorage.getItem('currentUser')) {
        // 创建模拟用户
        const mockUser = {
            username: '极客用户',
            phone: '13812345678',
            avatar: 'images/default-avatar.png',
            joinDate: '2023-01-01'
        };
        localStorage.setItem('currentUser', JSON.stringify(mockUser));
        
        // 创建模拟订单
        const mockOrders = [
            {
                id: 'ORD20231201001',
                userPhone: '13812345678',
                date: '2023-12-01T14:30:00',
                status: 'completed',
                product: {
                    name: 'iPhone 15 Pro',
                    image: 'images/product1.jpg',
                    price: 8999,
                    spec: '256GB 深空黑色'
                },
                quantity: 1
            },
            {
                id: 'ORD20231202001',
                userPhone: '13812345678',
                date: '2023-12-02T10:15:00',
                status: 'shipped',
                product: {
                    name: 'MacBook Air M2',
                    image: 'images/product2.jpg',
                    price: 9499,
                    spec: '13英寸 8核GPU'
                },
                quantity: 1
            },
            {
                id: 'ORD20231203001',
                userPhone: '13812345678',
                date: '2023-12-03T16:45:00',
                status: 'paid',
                product: {
                    name: 'AirPods Pro',
                    image: 'images/product3.jpg',
                    price: 1899,
                    spec: '第二代  MagSafe充电盒'
                },
                quantity: 2
            }
        ];
        localStorage.setItem('orders', JSON.stringify(mockOrders));
    }
}

// 在页面加载时初始化模拟数据（仅用于演示）
initializeMockData();