// 购物车页面功能
class CartManager {
    constructor() {
        this.cartItems = [];
        this.selectedItems = new Set();
        this.init();
    }

    init() {
        this.loadCart();
        this.bindEvents();
        this.renderCart();
    }

    // 加载购物车数据
    loadCart() {
        try {
            this.cartItems = Common.cart.getCart();
            console.log('购物车数据加载成功:', this.cartItems);
        } catch (error) {
            console.error('加载购物车数据失败:', error);
            this.cartItems = [];
        }
    }

    // 绑定事件
    bindEvents() {
        // 全选/取消全选
        const selectAll = document.getElementById('selectAll');
        if (selectAll) {
            selectAll.addEventListener('change', (e) => {
                this.toggleSelectAll(e.target.checked);
            });
        }

        // 删除选中商品
        const removeSelected = document.getElementById('removeSelected');
        if (removeSelected) {
            removeSelected.addEventListener('click', () => {
                this.removeSelectedItems();
            });
        }

        // 结算按钮
        const checkoutBtn = document.getElementById('checkoutBtn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                this.handleCheckout();
            });
        }
    }

    // 渲染购物车
    renderCart() {
        const emptyCart = document.getElementById('emptyCart');
        const cartList = document.getElementById('cartList');
        const checkoutSection = document.getElementById('checkoutSection');
        const cartItemsContainer = document.getElementById('cartItems');

        if (this.cartItems.length === 0) {
            // 显示空购物车状态
            emptyCart.style.display = 'block';
            cartList.style.display = 'none';
            checkoutSection.style.display = 'none';
            return;
        }

        // 显示购物车内容
        emptyCart.style.display = 'none';
        cartList.style.display = 'block';
        checkoutSection.style.display = 'block';

        // 渲染购物车商品
        cartItemsContainer.innerHTML = this.cartItems.map((item, index) =>
            this.renderCartItem(item, index)
        ).join('');

        // 绑定商品事件
        this.bindItemEvents();

        // 更新结算信息
        this.updateCheckoutSummary();
    }

    // 渲染单个购物车商品
    renderCartItem(item, index) {
        const isSelected = this.selectedItems.has(index);
        const specificationsText = item.specifications ?
            Object.values(item.specifications).join(' / ') : '';

        return `
            <tr class="cart-item" data-index="${index}">
                <td class="select-col">
                    <label class="checkbox-label">
                        <input type="checkbox" class="item-checkbox" ${isSelected ? 'checked' : ''}>
                        <span class="checkmark"></span>
                    </label>
                </td>
                <td class="product-col">
                    <div class="product-info">
                        <img src="${item.image || 'images/placeholder.jpg'}" alt="${item.name}" class="product-image" onerror="this.src='images/placeholder.jpg'">
                        <div class="product-details">
                            <div class="product-name">${item.name}</div>
                            ${specificationsText ? `<div class="product-specs">${specificationsText}</div>` : ''}
                            <div class="product-category">商品ID: ${item.id}</div>
                        </div>
                    </div>
                </td>
                <td class="price-col">${Common.formatPrice(item.price)}</td>
                <td class="quantity-col">
                    <div class="quantity-controls">
                        <button class="quantity-btn minus-btn" ${item.quantity <= 1 ? 'disabled' : ''}>-</button>
                        <input type="number" class="quantity-input" value="${item.quantity}" min="1" max="99">
                        <button class="quantity-btn plus-btn">+</button>
                    </div>
                </td>
                <td class="subtotal-col">${Common.formatPrice(item.price * item.quantity)}</td>
                <td class="action-col">
                    <button class="remove-btn" title="删除商品">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                        </svg>
                    </button>
                </td>
            </tr>
        `;
    }

    // 绑定商品事件
    bindItemEvents() {
        // 商品选择
        document.querySelectorAll('.item-checkbox').forEach((checkbox, index) => {
            checkbox.addEventListener('change', (e) => {
                this.toggleItemSelection(index, e.target.checked);
            });
        });

        // 数量减少
        document.querySelectorAll('.minus-btn').forEach((btn, index) => {
            btn.addEventListener('click', () => {
                this.updateQuantity(index, -1);
            });
        });

        // 数量增加
        document.querySelectorAll('.plus-btn').forEach((btn, index) => {
            btn.addEventListener('click', () => {
                this.updateQuantity(index, 1);
            });
        });

        // 数量输入
        document.querySelectorAll('.quantity-input').forEach((input, index) => {
            input.addEventListener('change', (e) => {
                const newQuantity = parseInt(e.target.value) || 1;
                this.setQuantity(index, newQuantity);
            });

            input.addEventListener('blur', (e) => {
                const newQuantity = parseInt(e.target.value) || 1;
                if (newQuantity < 1) {
                    e.target.value = 1;
                    this.setQuantity(index, 1);
                }
            });
        });

        // 删除单个商品
        document.querySelectorAll('.remove-btn').forEach((btn, index) => {
            btn.addEventListener('click', () => {
                this.removeItem(index);
            });
        });
    }

    // 切换全选状态
    toggleSelectAll(selected) {
        const checkboxes = document.querySelectorAll('.item-checkbox');

        if (selected) {
            // 选择所有商品
            for (let i = 0; i < this.cartItems.length; i++) {
                this.selectedItems.add(i);
            }
            checkboxes.forEach(checkbox => {
                checkbox.checked = true;
            });
        } else {
            // 取消选择所有商品
            this.selectedItems.clear();
            checkboxes.forEach(checkbox => {
                checkbox.checked = false;
            });
        }

        this.updateCheckoutSummary();
        this.updateSelectAllState();
    }

    // 切换单个商品选择状态
    toggleItemSelection(index, selected) {
        if (selected) {
            this.selectedItems.add(index);
        } else {
            this.selectedItems.delete(index);
        }

        this.updateCheckoutSummary();
        this.updateSelectAllState();
    }

    // 更新全选按钮状态
    updateSelectAllState() {
        const selectAll = document.getElementById('selectAll');
        if (!selectAll) return;

        const allSelected = this.selectedItems.size === this.cartItems.length && this.cartItems.length > 0;
        selectAll.checked = allSelected;
        selectAll.indeterminate = this.selectedItems.size > 0 && this.selectedItems.size < this.cartItems.length;
    }

    // 更新商品数量
    updateQuantity(index, change) {
        const item = this.cartItems[index];
        const newQuantity = item.quantity + change;

        if (newQuantity < 1) return;

        this.setQuantity(index, newQuantity);
    }

    // 设置商品数量
    setQuantity(index, quantity) {
        if (quantity < 1) quantity = 1;
        if (quantity > 99) quantity = 99;

        this.cartItems[index].quantity = quantity;

        // 更新购物车数据
        if (Common.cart.updateCart(this.cartItems)) {
            this.renderCart();
            Common.showMessage('数量已更新', 'success');
        } else {
            Common.showMessage('更新数量失败', 'error');
        }
    }

    // 删除单个商品
    removeItem(index) {
        if (confirm('确定要删除这个商品吗？')) {
            this.cartItems.splice(index, 1);

            // 更新选中项索引
            const newSelectedItems = new Set();
            this.selectedItems.forEach(selectedIndex => {
                if (selectedIndex < index) {
                    newSelectedItems.add(selectedIndex);
                } else if (selectedIndex > index) {
                    newSelectedItems.add(selectedIndex - 1);
                }
            });
            this.selectedItems = newSelectedItems;

            if (Common.cart.updateCart(this.cartItems)) {
                this.renderCart();
                Common.showMessage('商品已删除', 'success');
            } else {
                Common.showMessage('删除商品失败', 'error');
            }
        }
    }

    // 删除选中商品
    removeSelectedItems() {
        const selectedCount = this.selectedItems.size;
        if (selectedCount === 0) {
            Common.showMessage('请先选择要删除的商品', 'warning');
            return;
        }

        if (confirm(`确定要删除选中的 ${selectedCount} 件商品吗？`)) {
            // 从后往前删除，避免索引问题
            const sortedIndexes = Array.from(this.selectedItems).sort((a, b) => b - a);

            sortedIndexes.forEach(index => {
                this.cartItems.splice(index, 1);
            });

            this.selectedItems.clear();

            if (Common.cart.updateCart(this.cartItems)) {
                this.renderCart();
                Common.showMessage(`已删除 ${selectedCount} 件商品`, 'success');
            } else {
                Common.showMessage('删除商品失败', 'error');
            }
        }
    }

    // 更新结算信息
    updateCheckoutSummary() {
        const selectedCount = document.getElementById('selectedCount');
        const totalAmount = document.getElementById('totalAmount');
        const checkoutBtn = document.getElementById('checkoutBtn');

        if (!selectedCount || !totalAmount || !checkoutBtn) return;

        let totalPrice = 0;
        let count = 0;

        this.selectedItems.forEach(index => {
            const item = this.cartItems[index];
            totalPrice += item.price * item.quantity;
            count += item.quantity;
        });

        selectedCount.textContent = `${count} 件`;
        totalAmount.textContent = Common.formatPrice(totalPrice);

        // 更新结算按钮状态
        checkoutBtn.disabled = count === 0;
    }

    // 处理结算
    handleCheckout() {
        const selectedCount = this.selectedItems.size;
        if (selectedCount === 0) {
            Common.showMessage('请先选择要结算的商品', 'warning');
            return;
        }

        // 检查用户是否登录
        if (!Common.checkLoginStatus()) {
            Common.showMessage('请先登录再进行结算', 'warning');
            setTimeout(() => {
                window.location.href = 'login.html?redirect=cart.html';
            }, 1500);
            return;
        }

        // 获取选中的商品
        const selectedItems = Array.from(this.selectedItems).map(index => this.cartItems[index]);

        // 跳转到结算页面，传递选中的商品信息
        const itemsParam = encodeURIComponent(JSON.stringify(selectedItems));
        window.location.href = `checkout.html?items=${itemsParam}`;
    

        // 在实际项目中，这里应该跳转到结算页面
        // 现在模拟结算过程
        Common.showLoading();

        setTimeout(() => {
            Common.hideLoading();

            // 创建订单
            const selectedItems = Array.from(this.selectedItems).map(index => this.cartItems[index]);
            const totalAmount = selectedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

            const orderData = {
                totalAmount: totalAmount,
                items: selectedItems.map(item => ({
                    id: item.id,
                    name: item.name,
                    price: item.price,
                    image: item.image,
                    quantity: item.quantity,
                    specifications: item.specifications
                })),
                address: {
                    // 在实际项目中，这里应该从用户资料中获取地址
                    name: '收货人',
                    phone: Common.getCurrentUser().phone,
                    address: '收货地址',
                    postalCode: '000000'
                },
                paymentMethod: 'alipay'
            };

            const newOrder = Common.order.createOrder(orderData);

            if (newOrder) {
                // 从购物车中移除已结算的商品
                const sortedIndexes = Array.from(this.selectedItems).sort((a, b) => b - a);
                sortedIndexes.forEach(index => {
                    this.cartItems.splice(index, 1);
                });

                this.selectedItems.clear();

                if (Common.cart.updateCart(this.cartItems)) {
                    Common.showMessage('结算成功！订单已生成', 'success');
                    this.renderCart();

                    // 跳转到订单页面
                    setTimeout(() => {
                        window.location.href = 'order.html';
                    }, 1500);
                }
            } else {
                Common.showMessage('结算失败，请重试', 'error');
            }
        }, 2000);
    }
}

// 页面加载完成后初始化购物车
document.addEventListener('DOMContentLoaded', () => {
    // 检查登录状态，如果未登录则提示
    if (!Common.checkLoginStatus()) {
        const emptyCart = document.getElementById('emptyCart');
        if (emptyCart) {
            emptyCart.innerHTML = `
                <svg width="120" height="120" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="#ccc"/>
                </svg>
                <h3>请先登录</h3>
                <p>登录后查看购物车中的商品</p>
                <a href="login.html?redirect=cart.html" class="btn continue-shopping">立即登录</a>
            `;
        }
        return;
    }

    // 初始化购物车管理器
    window.cartManager = new CartManager();
});