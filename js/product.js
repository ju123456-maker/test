// 商品详情页面功能
class ProductDetail {
    constructor() {
        this.product = null;
        this.selectedSpecs = {
            color: null,
            storage: null
        };
        this.currentQuantity = 1;
        this.currentReviewsPage = 1;
        this.reviewsPerPage = 5;
        this.userRating = 0;
        this.reviews = []; // 存储所有评价数据
        
        this.init();
    }

    init() {
        this.loadProductData();
        this.bindEvents();
        this.initTabs();
    }

    // 加载商品数据
    loadProductData() {
        // 从URL获取商品ID
        const productId = Common.getUrlParam('id') || '1';
        
        // 模拟商品数据 - 在实际项目中应该从API获取
        const products = this.getMockProducts();
        this.product = products.find(p => p.id === productId) || products[0];
        
        if (this.product) {
            this.renderProduct();
            this.loadReviews();
        } else {
            this.showErrorState();
        }
    }

    // 模拟商品数据
    getMockProducts() {
        return [
            {
                id: '1',
                name: 'iPhone 15 Pro 5G智能手机',
                category: '智能手机',
                price: 7999,
                originalPrice: 8999,
                images: [
                    'images/products/iphone15-1.jpg',
                    'images/products/iphone15-2.jpg',
                    'images/products/iphone15-3.jpg',
                    'images/products/iphone15-4.jpg'
                ],
                sales: 256,
                stock: 100,
                rating: 4.0,
                reviewCount: 128,
                colors: [
                    { id: 'black', name: '深空黑', available: true },
                    { id: 'white', name: '月光白', available: true },
                    { id: 'blue', name: '深海蓝', available: false },
                    { id: 'gold', name: '星光金', available: true }
                ],
                storage: [
                    { id: '128gb', name: '128GB', price: 7999, available: true },
                    { id: '256gb', name: '256GB', price: 8999, available: true },
                    { id: '512gb', name: '512GB', price: 10999, available: true },
                    { id: '1tb', name: '1TB', price: 12999, available: false }
                ],
                description: `
                    <p>iPhone 15 Pro 采用航空级钛金属设计，这是我们首次在 iPhone 上使用这种优质材料。</p>
                    <p>它让 iPhone 15 Pro 成为我们最轻的 Pro 机型，同时依然保持极致的强度。</p>
                    <p>A17 Pro 芯片带来颠覆性的性能表现，重新定义了智能手机的可能性。</p>
                    <p>更先进的 4800 万像素主摄，让你能拍摄超高分辨率的照片。</p>
                    <img src="images/products/iphone15-detail-1.jpg" alt="iPhone 15 Pro 细节">
                    <p>全新的操作按钮可自定义，让你快速启动相机、手电筒、语音备忘录等功能。</p>
                    <p>USB-C 接口提供更快的传输速度，方便连接各种外设。</p>
                `,
                specifications: [
                    { name: '屏幕', value: '6.1英寸 Super Retina XDR 显示屏' },
                    { name: '芯片', value: 'A17 Pro 芯片' },
                    { name: '后置摄像头', value: '4800 万像素主摄、1200 万像素超广角、1200 万像素长焦' },
                    { name: '前置摄像头', value: '1200 万像素原深感摄像头' },
                    { name: '电池续航', value: '最长可达 23 小时视频播放' },
                    { name: '防尘抗水', value: 'IP68 级别' },
                    { name: '重量', value: '187 克' },
                    { name: '操作系统', value: 'iOS 17' }
                ]
            },
            {
                id: '2',
                name: 'MacBook Pro 14英寸',
                category: '笔记本电脑',
                price: 14999,
                originalPrice: 15999,
                images: [
                    'images/products/macbook-1.jpg',
                    'images/products/macbook-2.jpg',
                    'images/products/macbook-3.jpg'
                ],
                sales: 89,
                stock: 50,
                rating: 4.5,
                reviewCount: 67,
                colors: [
                    { id: 'space-gray', name: '深空灰色', available: true },
                    { id: 'silver', name: '银色', available: true }
                ],
                storage: [
                    { id: '512gb', name: '512GB SSD', price: 14999, available: true },
                    { id: '1tb', name: '1TB SSD', price: 16999, available: true },
                    { id: '2tb', name: '2TB SSD', price: 18999, available: true }
                ],
                description: '<p>MacBook Pro 14英寸专业级笔记本电脑...</p>',
                specifications: [
                    { name: '屏幕', value: '14.2英寸 Liquid Retina XDR 显示屏' },
                    { name: '芯片', value: 'M2 Pro 芯片' },
                    { name: '内存', value: '16GB 统一内存' },
                    { name: '存储', value: '512GB SSD' }
                ]
            }
        ];
    }

    // 渲染商品信息
    renderProduct() {
        this.renderBasicInfo();
        this.renderImages();
        this.renderSpecifications();
        this.renderDescription();
        this.renderSpecsTable();
        this.updateSelectedSpecText();
        this.updatePrice();
    }

    // 渲染基本信息
    renderBasicInfo() {
        document.getElementById('productName').textContent = this.product.name;
        document.getElementById('productCategory').textContent = this.product.category;
        document.getElementById('productPrice').textContent = this.formatPrice(this.product.price);
        document.getElementById('originalPrice').textContent = this.formatPrice(this.product.originalPrice);
        document.getElementById('salesCount').textContent = this.product.sales;
        document.getElementById('stockCount').textContent = this.product.stock;

        // 计算折扣
        const discount = Math.round((1 - this.product.price / this.product.originalPrice) * 100);
        if (discount > 0) {
            document.getElementById('discountTag').textContent = `省${discount}%`;
        }

        // 更新评分
        const ratingText = document.querySelector('.rating-text');
        const reviewCount = document.querySelector('.review-count');
        if (ratingText) ratingText.textContent = this.product.rating.toFixed(1);
        if (reviewCount) reviewCount.textContent = `(${this.product.reviewCount}条评价)`;

        // 更新星星
        this.updateProductStarRating(this.product.rating);
    }

    // 渲染图片
    renderImages() {
        const mainImage = document.getElementById('mainProductImage');
        const thumbnailsContainer = document.querySelector('.image-thumbnails');

        if (this.product.images.length > 0) {
            mainImage.src = this.product.images[0];
            mainImage.alt = this.product.name;

            // 生成缩略图
            thumbnailsContainer.innerHTML = this.product.images.map((image, index) => `
                <div class="thumbnail ${index === 0 ? 'active' : ''}" data-image="${image}">
                    <img src="${image}" alt="${this.product.name} ${index + 1}" onerror="this.src='images/placeholder.jpg'">
                </div>
            `).join('');
        } else {
            mainImage.src = 'images/placeholder.jpg';
            mainImage.alt = '商品图片暂未上传';
        }
    }

    // 渲染规格选项
    renderSpecifications() {
        const colorOptions = document.getElementById('colorOptions');
        const storageOptions = document.getElementById('storageOptions');

        // 颜色选项
        colorOptions.innerHTML = this.product.colors.map(color => `
            <div class="spec-option ${color.available ? '' : 'disabled'} ${this.selectedSpecs.color === color.id ? 'selected' : ''}" 
                 data-type="color" data-value="${color.id}" ${color.available ? '' : 'disabled'}>
                ${color.name}
            </div>
        `).join('');

        // 存储选项
        storageOptions.innerHTML = this.product.storage.map(storage => `
            <div class="spec-option ${storage.available ? '' : 'disabled'} ${this.selectedSpecs.storage === storage.id ? 'selected' : ''}" 
                 data-type="storage" data-value="${storage.id}" ${storage.available ? '' : 'disabled'}>
                ${storage.name}
            </div>
        `).join('');

        // 设置默认选择
        this.setDefaultSpecs();
    }

    // 设置默认规格
    setDefaultSpecs() {
        const availableColor = this.product.colors.find(color => color.available);
        const availableStorage = this.product.storage.find(storage => storage.available);

        if (availableColor && !this.selectedSpecs.color) {
            this.selectedSpecs.color = availableColor.id;
            this.selectSpecOption('color', availableColor.id);
        }

        if (availableStorage && !this.selectedSpecs.storage) {
            this.selectedSpecs.storage = availableStorage.id;
            this.selectSpecOption('storage', availableStorage.id);
        }
    }

    // 渲染商品描述
    renderDescription() {
        document.getElementById('productDescription').innerHTML = this.product.description;
    }

    // 渲染规格参数表格
    renderSpecsTable() {
        const specsTable = document.getElementById('specsTable');
        specsTable.innerHTML = this.product.specifications.map(spec => `
            <tr>
                <td>${spec.name}</td>
                <td>${spec.value}</td>
            </tr>
        `).join('');
    }

    // 绑定事件
    bindEvents() {
        // 缩略图点击事件
        document.addEventListener('click', (e) => {
            if (e.target.closest('.thumbnail')) {
                const thumbnail = e.target.closest('.thumbnail');
                if (thumbnail.classList.contains('disabled')) return;

                const imageUrl = thumbnail.dataset.image;
                this.changeMainImage(imageUrl);
                
                // 更新激活状态
                document.querySelectorAll('.thumbnail').forEach(thumb => {
                    thumb.classList.remove('active');
                });
                thumbnail.classList.add('active');
            }
        });

        // 规格选项点击事件
        document.addEventListener('click', (e) => {
            if (e.target.closest('.spec-option') && !e.target.closest('.spec-option').classList.contains('disabled')) {
                const specOption = e.target.closest('.spec-option');
                const type = specOption.dataset.type;
                const value = specOption.dataset.value;

                this.selectSpecOption(type, value);
            }
        });

        // 数量控制
        document.getElementById('quantityMinus').addEventListener('click', () => {
            this.updateQuantity(-1);
        });

        document.getElementById('quantityPlus').addEventListener('click', () => {
            this.updateQuantity(1);
        });

        document.getElementById('quantityInput').addEventListener('change', (e) => {
            const newQuantity = parseInt(e.target.value) || 1;
            this.setQuantity(newQuantity);
        });

        // 加入购物车
        document.getElementById('addToCartBtn').addEventListener('click', () => {
            this.addToCart();
        });

        // 立即购买
        document.getElementById('buyNowBtn').addEventListener('click', () => {
            this.buyNow();
        });

        // 评分选择
        document.querySelectorAll('.rating-star').forEach(star => {
            star.addEventListener('click', (e) => {
                const rating = parseInt(e.target.dataset.rating);
                this.setUserRating(rating);
            });
        });

        // 提交评价
        document.getElementById('submitReviewBtn').addEventListener('click', () => {
            this.submitReview();
        });

        // 加载更多评价
        document.getElementById('loadMoreReviews').addEventListener('click', () => {
            this.loadMoreReviews();
        });
    }

    // 初始化标签页
    initTabs() {
        const tabHeaders = document.querySelectorAll('.tab-header');
        const tabPanes = document.querySelectorAll('.tab-pane');

        tabHeaders.forEach(header => {
            header.addEventListener('click', () => {
                const targetTab = header.dataset.tab;

                // 更新激活状态
                tabHeaders.forEach(h => h.classList.remove('active'));
                tabPanes.forEach(p => p.classList.remove('active'));

                header.classList.add('active');
                document.getElementById(targetTab).classList.add('active');
            });
        });
    }

    // 更改主图片
    changeMainImage(imageUrl) {
        document.getElementById('mainProductImage').src = imageUrl;
    }

    // 选择规格选项
    selectSpecOption(type, value) {
        this.selectedSpecs[type] = value;

        // 更新UI状态
        document.querySelectorAll(`.spec-option[data-type="${type}"]`).forEach(option => {
            option.classList.remove('selected');
        });
        document.querySelector(`.spec-option[data-type="${type}"][data-value="${value}"]`).classList.add('selected');

        this.updateSelectedSpecText();
        this.updatePrice();
    }

    // 更新选中规格文本
    updateSelectedSpecText() {
        const selectedColor = this.product.colors.find(color => color.id === this.selectedSpecs.color);
        const selectedStorage = this.product.storage.find(storage => storage.id === this.selectedSpecs.storage);

        let specText = '请选择规格';
        if (selectedColor && selectedStorage) {
            specText = `${selectedColor.name}，${selectedStorage.name}`;
        }

        document.getElementById('selectedSpecText').textContent = specText;
    }

    // 更新价格
    updatePrice() {
        const selectedStorage = this.product.storage.find(storage => storage.id === this.selectedSpecs.storage);
        if (selectedStorage) {
            document.getElementById('productPrice').textContent = this.formatPrice(selectedStorage.price);
            
            // 重新计算折扣
            const discount = Math.round((1 - selectedStorage.price / this.product.originalPrice) * 100);
            const discountTag = document.getElementById('discountTag');
            if (discount > 0) {
                discountTag.textContent = `省${discount}%`;
                discountTag.style.display = 'block';
            } else {
                discountTag.style.display = 'none';
            }
        }
    }

    // 更新数量
    updateQuantity(change) {
        const newQuantity = this.currentQuantity + change;
        this.setQuantity(newQuantity);
    }

    // 设置数量
    setQuantity(quantity) {
        if (quantity < 1) quantity = 1;
        if (quantity > 99) quantity = 99;
        if (quantity > this.product.stock) quantity = this.product.stock;

        this.currentQuantity = quantity;
        document.getElementById('quantityInput').value = quantity;

        // 更新按钮状态
        document.getElementById('quantityMinus').disabled = quantity <= 1;
        document.getElementById('quantityPlus').disabled = quantity >= this.product.stock;
    }

    // 加入购物车
    addToCart() {
        // 检查规格是否完整
        if (!this.selectedSpecs.color || !this.selectedSpecs.storage) {
            Common.showMessage('请先选择商品规格', 'warning');
            return;
        }

        // 检查登录状态
        if (!Common.checkLoginStatus()) {
            Common.showMessage('请先登录再添加购物车', 'warning');
            setTimeout(() => {
                window.location.href = `login.html?redirect=product.html?id=${this.product.id}`;
            }, 1500);
            return;
        }

        const selectedColor = this.product.colors.find(color => color.id === this.selectedSpecs.color);
        const selectedStorage = this.product.storage.find(storage => storage.id === this.selectedSpecs.storage);
        const finalPrice = selectedStorage ? selectedStorage.price : this.product.price;

        const productToAdd = {
            id: this.product.id,
            name: this.product.name,
            price: finalPrice,
            image: this.product.images[0],
            quantity: this.currentQuantity,
            specifications: {
                color: selectedColor.name,
                storage: selectedStorage.name
            }
        };

        if (Common.cart.addToCart(productToAdd, this.currentQuantity, productToAdd.specifications)) {
            Common.showMessage('商品已成功添加到购物车', 'success');
        }
    }

    // 立即购买
    buyNow() {
        // 检查规格是否完整
        if (!this.selectedSpecs.color || !this.selectedSpecs.storage) {
            Common.showMessage('请先选择商品规格', 'warning');
            return;
        }

        // 检查登录状态
        if (!Common.checkLoginStatus()) {
            Common.showMessage('请先登录再进行购买', 'warning');
            setTimeout(() => {
                window.location.href = `login.html?redirect=product.html?id=${this.product.id}`;
            }, 1500);
            return;
        }

        // 在实际项目中，这里应该跳转到结算页面
        Common.showMessage('立即购买功能开发中...', 'info');
    }

    // 加载评价
    loadReviews() {
        // 模拟加载评价数据
        setTimeout(() => {
            this.reviews = this.getMockReviews();
            this.renderReviews();
        }, 1000);
    }

    // 渲染评价
    renderReviews() {
        const reviewsContainer = document.getElementById('reviewsContainer');
        const loadingIndicator = document.getElementById('reviewsLoading');
        
        // 隐藏加载指示器
        loadingIndicator.style.display = 'none';

        // 计算当前页面显示的评价
        const startIndex = (this.currentReviewsPage - 1) * this.reviewsPerPage;
        const endIndex = startIndex + this.reviewsPerPage;
        const reviewsToShow = this.reviews.slice(0, endIndex);
        
        reviewsContainer.innerHTML = reviewsToShow.map(review => `
            <div class="review-item">
                <div class="review-header">
                    <span class="reviewer">${review.user}</span>
                    <span class="review-date">${review.date}</span>
                </div>
                <div class="review-rating">
                    ${this.renderStars(review.rating)}
                </div>
                <div class="review-content">
                    ${review.content}
                </div>
            </div>
        `).join('');

        // 更新评价数量显示
        this.updateReviewCount();

        // 显示或隐藏加载更多按钮
        const loadMoreBtn = document.getElementById('loadMoreReviews');
        if (endIndex < this.reviews.length) {
            loadMoreBtn.style.display = 'block';
            loadMoreBtn.disabled = false;
            loadMoreBtn.textContent = '加载更多评价';
        } else {
            loadMoreBtn.style.display = 'none';
        }
    }

    // 添加新评价到列表
    addNewReview(review) {
        // 将新评价添加到评价列表的开头
        this.reviews.unshift(review);
        
        // 更新商品评价数量
        this.product.reviewCount += 1;
        
        // 重新计算平均评分
        this.updateAverageRating(review.rating);
        
        // 重新渲染评价列表
        this.renderReviews();
        
        // 更新页面上的评价数量和评分显示
        this.updateReviewDisplay();
    }

    // 更新平均评分
    updateAverageRating(newRating) {
        const totalRating = this.reviews.reduce((sum, review) => sum + review.rating, 0);
        this.product.rating = parseFloat((totalRating / this.reviews.length).toFixed(1));
    }

    // 更新评价数量显示
    updateReviewCount() {
        const reviewCountElement = document.querySelector('.review-count');
        if (reviewCountElement) {
            reviewCountElement.textContent = `(${this.product.reviewCount}条评价)`;
        }
    }

    // 更新评价显示
    updateReviewDisplay() {
        // 更新评分文本
        const ratingText = document.querySelector('.rating-text');
        if (ratingText) {
            ratingText.textContent = this.product.rating.toFixed(1);
        }
        
        // 更新商品详情的星星显示
        this.updateProductStarRating(this.product.rating);
        
        // 更新评价数量
        this.updateReviewCount();
    }

    // 模拟评价数据
    getMockReviews() {
        return [
            {
                user: '用户1234',
                date: '2023-10-15',
                rating: 5,
                content: '手机非常漂亮，运行流畅，拍照效果很棒！物流也很快，第二天就收到了。'
            },
            {
                user: '用户5678',
                date: '2023-10-12',
                rating: 4,
                content: '整体体验不错，就是电池续航比预期的稍短一些。系统很流畅，屏幕显示效果很好。'
            },
            {
                user: '用户9012',
                date: '2023-10-08',
                rating: 5,
                content: 'A17 Pro芯片性能确实强大，玩游戏完全不卡顿。钛金属机身手感很好，推荐购买！'
            },
            {
                user: '用户3456',
                date: '2023-10-05',
                rating: 3,
                content: '价格有点贵，不过功能确实齐全。希望后续能有更多优惠活动。'
            },
            {
                user: '用户7890',
                date: '2023-10-01',
                rating: 4,
                content: '4800万像素拍照很清晰，夜景模式效果不错。就是手机有点重，拿久了手会酸。'
            },
            {
                user: '用户2345',
                date: '2023-09-28',
                rating: 5,
                content: '从iPhone 12升级过来的，感觉提升很大。特别是摄像头和屏幕，体验很棒！'
            },
            {
                user: '用户6789',
                date: '2023-09-25',
                rating: 4,
                content: '很适合商务使用，外观大气，性能稳定。就是价格偏高，性价比一般。'
            }
        ];
    }

    // 生成随机用户名称（用户+手机尾号后四位）
    generateRandomUsername() {
        // 生成随机的4位数字，模拟手机尾号
        const randomNumber = Math.floor(1000 + Math.random() * 9000);
        return `用户${randomNumber}`;
    }

    // 设置用户评分（用于评价表单）
    setUserRating(rating) {
        this.userRating = rating;
        
        document.querySelectorAll('.rating-star').forEach((star, index) => {
            if (index < rating) {
                star.classList.add('active');
            } else {
                star.classList.remove('active');
            }
        });
    }

    // 提交评价
    submitReview() {
        const content = document.getElementById('reviewContent').value.trim();
        
        if (this.userRating === 0) {
            Common.showMessage('请选择评分', 'warning');
            return;
        }

        if (!content) {
            Common.showMessage('请输入评价内容', 'warning');
            return;
        }

        // 检查登录状态
        if (!Common.checkLoginStatus()) {
            Common.showMessage('请先登录再发表评价', 'warning');
            setTimeout(() => {
                window.location.href = `login.html?redirect=product.html?id=${this.product.id}`;
            }, 1500);
            return;
        }

        // 模拟提交评价
        Common.showLoading();
        
        setTimeout(() => {
            Common.hideLoading();
            
            // 创建新评价对象
            const newReview = {
                user: this.generateRandomUsername(), // 使用随机生成的用户名
                date: new Date().toISOString().split('T')[0],
                rating: this.userRating,
                content: content
            };
            
            // 添加新评价到列表
            this.addNewReview(newReview);
            
            Common.showMessage('评价提交成功', 'success');
            
            // 清空表单
            document.getElementById('reviewContent').value = '';
            this.setUserRating(0); // 只重置表单的评分，不影响商品详情评分
            
        }, 1500);
    }

    // 加载更多评价
    loadMoreReviews() {
        const loadMoreBtn = document.getElementById('loadMoreReviews');
        loadMoreBtn.textContent = '加载中...';
        loadMoreBtn.disabled = true;

        // 模拟加载更多评价
        setTimeout(() => {
            this.currentReviewsPage += 1;
            this.renderReviews();
            
            loadMoreBtn.textContent = '加载更多评价';
            loadMoreBtn.disabled = false;
        }, 1000);
    }

    // 渲染星星（用于评价列表）
    renderStars(rating) {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            stars += `<span class="star ${i <= rating ? 'filled' : ''}">★</span>`;
        }
        return stars;
    }

    // 更新商品详情的星星评分显示
    updateProductStarRating(rating) {
        const stars = document.querySelectorAll('.product-rating .star');
        stars.forEach((star, index) => {
            if (index < Math.floor(rating)) {
                star.classList.add('filled');
            } else {
                star.classList.remove('filled');
            }
        });
    }

    // 格式化价格 - 彻底修复重复货币符号问题
    formatPrice(price) {
        // 如果Common.formatPrice已经包含了货币符号，我们直接使用
        let formatted = Common.formatPrice(price);
        
        // 检查并移除所有货币符号
        formatted = formatted.replace(/[¥]/g, '');
        
        // 添加一个货币符号
        return  formatted;
    }

    // 显示错误状态
    showErrorState() {
        const mainContent = document.querySelector('.product-detail .container');
        mainContent.innerHTML = `
            <div class="error-state">
                <svg width="120" height="120" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="#ccc"/>
                </svg>
                <h3>商品未找到</h3>
                <p>抱歉，您访问的商品不存在或已被下架</p>
                <a href="products.html" class="btn btn-primary">浏览其他商品</a>
            </div>
        `;
    }
}

// 页面加载完成后初始化商品详情
document.addEventListener('DOMContentLoaded', () => {
    window.productDetail = new ProductDetail();
});