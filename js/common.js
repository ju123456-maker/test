// 通用工具函数
const Common = {
    // 获取DOM元素
    $: (selector) => document.querySelector(selector),
    $$: (selector) => document.querySelectorAll(selector),

    // 格式化价格
    formatPrice: (price) => {
        return '¥' + parseFloat(price).toFixed(2);
    },

    // 获取URL参数
    getUrlParam: (name) => {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get(name);
    },

    // 防抖函数
    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // 节流函数
    throttle: (func, limit) => {
        let inThrottle;
        return function () {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        }
    },

    // 显示加载提示
    showLoading: () => {
        let loadingEl = document.getElementById('loading');
        if (!loadingEl) {
            loadingEl = document.createElement('div');
            loadingEl.id = 'loading';
            loadingEl.innerHTML = `
                <div class="loading-overlay">
                    <div class="loading-spinner"></div>
                    <p>加载中...</p>
                </div>
            `;
            document.body.appendChild(loadingEl);

            // 添加加载样式
            const style = document.createElement('style');
            style.textContent = `
                #loading {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(255, 255, 255, 0.8);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 9999;
                }
                .loading-overlay {
                    text-align: center;
                }
                .loading-spinner {
                    border: 4px solid #f3f3f3;
                    border-top: 4px solid #1890ff;
                    border-radius: 50%;
                    width: 40px;
                    height: 40px;
                    animation: spin 1s linear infinite;
                    margin: 0 auto 10px;
                }
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            `;
            document.head.appendChild(style);
        }
        loadingEl.style.display = 'flex';
    },

    // 隐藏加载提示
    hideLoading: () => {
        const loadingEl = document.getElementById('loading');
        if (loadingEl) {
            loadingEl.style.display = 'none';
        }
    },

    // 显示消息提示
    showMessage: (message, type = 'info') => {
        // 创建消息元素
        const messageEl = document.createElement('div');
        messageEl.className = `message message-${type}`;
        messageEl.innerHTML = `
            <div class="message-content">
                <span class="message-text">${message}</span>
                <button class="message-close">&times;</button>
            </div>
        `;

        // 添加消息样式
        if (!document.querySelector('.message-styles')) {
            const style = document.createElement('style');
            style.className = 'message-styles';
            style.textContent = `
                .message {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    z-index: 10000;
                    min-width: 300px;
                    max-width: 500px;
                    border-radius: 4px;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                    animation: slideIn 0.3s ease;
                }
                .message-content {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 12px 16px;
                }
                .message-text {
                    flex: 1;
                }
                .message-close {
                    background: none;
                    border: none;
                    font-size: 18px;
                    cursor: pointer;
                    margin-left: 10px;
                }
                .message-info {
                    background: #e6f7ff;
                    border: 1px solid #91d5ff;
                    color: #0050b3;
                }
                .message-success {
                    background: #f6ffed;
                    border: 1px solid #b7eb8f;
                    color: #389e0d;
                }
                .message-warning {
                    background: #fffbe6;
                    border: 1px solid #ffe58f;
                    color: #d48806;
                }
                .message-error {
                    background: #fff2f0;
                    border: 1px solid #ffccc7;
                    color: #a8071a;
                }
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `;
            document.head.appendChild(style);
        }

        document.body.appendChild(messageEl);

        // 添加关闭功能
        const closeBtn = messageEl.querySelector('.message-close');
        closeBtn.addEventListener('click', () => {
            messageEl.remove();
        });

        // 自动消失
        setTimeout(() => {
            if (messageEl.parentNode) {
                messageEl.remove();
            }
        }, 3000);
    },

    // 格式化手机号，显示尾号后四位
    formatPhoneTail: (phone) => {
        if (!phone) return '';
        return `用户${phone.slice(-4)}`;
    },

    // 检查用户登录状态
    checkLoginStatus: () => {
        try {
            const userData = localStorage.getItem('currentUser');
            return userData ? true : false;
        } catch (error) {
            console.error('检查登录状态时出错:', error);
            return false;
        }
    },

    // 获取当前用户
    getCurrentUser: () => {
        try {
            const userData = localStorage.getItem('currentUser');
            return userData ? JSON.parse(userData) : null;
        } catch (error) {
            console.error('获取当前用户时出错:', error);
            return null;
        }
    },

    // 设置当前用户
    setCurrentUser: (userData) => {
        try {
            localStorage.setItem('currentUser', JSON.stringify(userData));
            Common.updateUserDisplay();
            Common.updateCartCount();
            return true;
        } catch (error) {
            console.error('设置当前用户时出错:', error);
            return false;
        }
    },

    // 更新所有页面的用户显示
    updateUserDisplay: () => {
        const currentUser = Common.getCurrentUser();
        const loginBtns = document.querySelectorAll('.login-btn');
        const userActions = document.querySelectorAll('.user-actions');

        if (currentUser && currentUser.phone) {
            const displayName = Common.formatPhoneTail(currentUser.phone);

            // 更新登录按钮显示
            loginBtns.forEach(btn => {
                btn.textContent = displayName;
                btn.href = 'user.html';
            });

            // 添加或更新退出按钮
            userActions.forEach(container => {
                let logoutBtn = container.querySelector('.logout-btn');

                if (!logoutBtn) {
                    logoutBtn = document.createElement('a');
                    logoutBtn.href = '#';
                    logoutBtn.className = 'logout-btn';
                    logoutBtn.textContent = '退出登录';
                    logoutBtn.style.marginLeft = '10px';
                    logoutBtn.style.color = '#e74c3c';
                    logoutBtn.style.fontSize = '14px';

                    logoutBtn.addEventListener('click', function (e) {
                        e.preventDefault();
                        Common.handleLogout();
                    });

                    container.appendChild(logoutBtn);
                }
            });
        } else {
            // 未登录状态
            loginBtns.forEach(btn => {
                btn.textContent = '登录/注册';
                btn.href = 'login.html';
            });

            // 移除退出按钮
            const logoutBtns = document.querySelectorAll('.logout-btn');
            logoutBtns.forEach(btn => {
                btn.remove();
            });
        }
    },

    // 处理退出登录
    handleLogout: () => {
        // 清除当前用户信息
        localStorage.removeItem('currentUser');
        // 更新显示
        Common.updateUserDisplay();
        // 更新购物车计数
        Common.updateCartCount();
        // 显示提示
        Common.showMessage('已成功退出登录', 'success');
        // 跳转首页
        setTimeout(() => {
            if (window.location.pathname.includes('login.html') ||
                window.location.pathname.includes('user.html') ||
                window.location.pathname.includes('cart.html')) {
                window.location.href = 'index.html';
            }
        }, 1000);
    },

    // 购物车相关功能
    cart: {
        // 获取当前用户的购物车
        getCart: () => {
            try {
                const currentUser = Common.getCurrentUser();
                if (!currentUser) {
                    return [];
                }
                const userCart = localStorage.getItem(`cart_${currentUser.phone}`);
                return userCart ? JSON.parse(userCart) : [];
            } catch (error) {
                console.error('获取购物车时出错:', error);
                return [];
            }
        },

        // 更新购物车
        updateCart: (cart) => {
            try {
                const currentUser = Common.getCurrentUser();
                if (!currentUser) {
                    return false;
                }
                localStorage.setItem(`cart_${currentUser.phone}`, JSON.stringify(cart));
                Common.updateCartCount();
                return true;
            } catch (error) {
                console.error('更新购物车时出错:', error);
                return false;
            }
        },

        // 添加商品到购物车
        addToCart: (product, quantity = 1, specifications = {}) => {
            try {
                const currentUser = Common.getCurrentUser();
                if (!currentUser) {
                    Common.showMessage('请先登录再添加购物车', 'warning');
                    return false;
                }

                const cart = Common.cart.getCart();
                const existingItemIndex = cart.findIndex(item =>
                    item.id === product.id &&
                    JSON.stringify(item.specifications) === JSON.stringify(specifications)
                );

                if (existingItemIndex > -1) {
                    // 商品已存在，更新数量
                    cart[existingItemIndex].quantity += quantity;
                } else {
                    // 添加新商品
                    cart.push({
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        image: product.image,
                        quantity: quantity,
                        specifications: specifications
                    });
                }

                Common.cart.updateCart(cart);
                Common.showMessage('商品已成功添加到购物车', 'success');
                return true;
            } catch (error) {
                console.error('添加商品到购物车时出错:', error);
                Common.showMessage('添加购物车失败', 'error');
                return false;
            }
        },

        // 从购物车移除商品
        removeFromCart: (productId, specifications = {}) => {
            try {
                const cart = Common.cart.getCart();
                const updatedCart = cart.filter(item =>
                    !(item.id === productId &&
                        JSON.stringify(item.specifications) === JSON.stringify(specifications))
                );

                return Common.cart.updateCart(updatedCart);
            } catch (error) {
                console.error('从购物车移除商品时出错:', error);
                return false;
            }
        },

        // 更新购物车商品数量
        updateCartItemQuantity: (productId, quantity, specifications = {}) => {
            try {
                const cart = Common.cart.getCart();
                const itemIndex = cart.findIndex(item =>
                    item.id === productId &&
                    JSON.stringify(item.specifications) === JSON.stringify(specifications)
                );

                if (itemIndex > -1) {
                    if (quantity <= 0) {
                        // 数量为0或负数，移除商品
                        cart.splice(itemIndex, 1);
                    } else {
                        // 更新数量
                        cart[itemIndex].quantity = quantity;
                    }
                    return Common.cart.updateCart(cart);
                }
                return false;
            } catch (error) {
                console.error('更新购物车商品数量时出错:', error);
                return false;
            }
        },

        // 获取购物车商品总数
        getTotalItems: () => {
            try {
                const cart = Common.cart.getCart();
                return cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
            } catch (error) {
                console.error('获取购物车商品总数时出错:', error);
                return 0;
            }
        },

        // 获取购物车总金额
        getTotalPrice: () => {
            try {
                const cart = Common.cart.getCart();
                return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            } catch (error) {
                console.error('获取购物车总金额时出错:', error);
                return 0;
            }
        },

        // 清空购物车
        clearCart: () => {
            try {
                return Common.cart.updateCart([]);
            } catch (error) {
                console.error('清空购物车时出错:', error);
                return false;
            }
        }
    },

    // 在 Common 对象中添加订单相关方法
    order: {
        // 创建新订单
        createOrder: (orderData) => {
            try {
                const currentUser = Common.getCurrentUser();
                if (!currentUser) {
                    return false;
                }

                const userOrders = JSON.parse(localStorage.getItem(`orders_${currentUser.phone}`) || '[]');

                // 生成订单ID
                const orderId = `ORD${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

                const newOrder = {
                    id: orderId,
                    createTime: new Date().toISOString(),
                    status: 'pending', // 待付款状态
                    ...orderData,
                    trackingNumber: null,
                    shippingCompany: null
                };

                userOrders.unshift(newOrder); // 添加到开头
                localStorage.setItem(`orders_${currentUser.phone}`, JSON.stringify(userOrders));

                return newOrder;
            } catch (error) {
                console.error('创建订单时出错:', error);
                return false;
            }
        },

        // 获取用户订单
        getUserOrders: () => {
            try {
                const currentUser = Common.getCurrentUser();
                if (!currentUser) {
                    return [];
                }

                const userOrders = localStorage.getItem(`orders_${currentUser.phone}`);
                return userOrders ? JSON.parse(userOrders) : [];
            } catch (error) {
                console.error('获取用户订单时出错:', error);
                return [];
            }
        },

        // 更新订单状态
        updateOrderStatus: (orderId, newStatus) => {
            try {
                const currentUser = Common.getCurrentUser();
                if (!currentUser) {
                    return false;
                }

                const userOrders = Common.order.getUserOrders();
                const orderIndex = userOrders.findIndex(order => order.id === orderId);

                if (orderIndex === -1) {
                    return false;
                }

                userOrders[orderIndex].status = newStatus;
                localStorage.setItem(`orders_${currentUser.phone}`, JSON.stringify(userOrders));

                return true;
            } catch (error) {
                console.error('更新订单状态时出错:', error);
                return false;
            }
        }
    },

    // 更新购物车数量显示
    updateCartCount: () => {
        try {
            const cartCountEls = document.querySelectorAll('.cart-count');
            const totalItems = Common.cart.getTotalItems();

            cartCountEls.forEach(cartCountEl => {
                cartCountEl.textContent = totalItems;
                cartCountEl.style.display = totalItems > 0 ? 'flex' : 'none';
            });
        } catch (error) {
            console.error('更新购物车数量时出错:', error);
        }
    },

    // 初始化移动端菜单
    initMobileMenu: () => {
        const menuToggle = document.querySelector('.mobile-menu-toggle');
        const navMenu = document.querySelector('.nav-menu');

        if (menuToggle && navMenu) {
            menuToggle.addEventListener('click', (e) => {
                e.stopPropagation();
                navMenu.classList.toggle('active');
                menuToggle.classList.toggle('active');
            });

            // 点击菜单外区域关闭菜单
            document.addEventListener('click', (e) => {
                if (!navMenu.contains(e.target) && !menuToggle.contains(e.target)) {
                    navMenu.classList.remove('active');
                    menuToggle.classList.remove('active');
                }
            });
        }
    },

    // 初始化搜索功能
    // 在 common.js 的 initSearch 方法中添加
    initSearch: () => {
        const searchBtn = document.querySelector('.search-btn');
        const searchBox = document.querySelector('.search-box');
        const searchInput = document.querySelector('.search-input');

        if (searchBtn && searchBox) {
            searchBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                searchBox.classList.toggle('active');

                // 如果搜索框已激活，聚焦输入框
                if (searchBox.classList.contains('active') && searchInput) {
                    setTimeout(() => {
                        searchInput.focus();
                    }, 100);
                }
            });

            // 点击其他地方关闭搜索框
            document.addEventListener('click', (e) => {
                if (!searchBox.contains(e.target) && !searchBtn.contains(e.target)) {
                    searchBox.classList.remove('active');
                }
            });

            // 搜索表单提交
            if (searchInput) {
                searchInput.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        const query = searchInput.value.trim();
                        if (query) {
                            window.location.href = `products.html?search=${encodeURIComponent(query)}`;
                        }
                    }
                });

                // 全局搜索按钮
                const globalSearchBtn = document.getElementById('globalSearchBtn');
                if (globalSearchBtn) {
                    globalSearchBtn.addEventListener('click', () => {
                        const query = searchInput.value.trim();
                        if (query) {
                            window.location.href = `products.html?search=${encodeURIComponent(query)}`;
                        }
                    });
                }
            }
        }
    },

    // 验证手机号格式
    validatePhone: (phone) => {
        const phoneRegex = /^1[3-9]\d{9}$/;
        return phoneRegex.test(phone);
    },

    // 验证邮箱格式
    validateEmail: (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    // 生成随机ID
    generateId: () => {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    // 格式化日期
    formatDate: (date, format = 'YYYY-MM-DD') => {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        const seconds = String(d.getSeconds()).padStart(2, '0');

        return format
            .replace('YYYY', year)
            .replace('MM', month)
            .replace('DD', day)
            .replace('HH', hours)
            .replace('mm', minutes)
            .replace('ss', seconds);
    },

    // 初始化公共功能
    init: () => {
        // 更新用户显示
        Common.updateUserDisplay();
        // 更新购物车计数
        Common.updateCartCount();
        // 初始化移动端菜单
        Common.initMobileMenu();
        // 初始化搜索功能
        Common.initSearch();

        console.log('Common utilities initialized');
    }
};

// 页面加载完成后初始化公共功能
document.addEventListener('DOMContentLoaded', () => {
    Common.init();
});

// 导出Common对象（如果使用模块系统）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Common;
}