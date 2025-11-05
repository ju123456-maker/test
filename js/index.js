// 首页功能
class HomePage {
    constructor() {
        this.products = [];
        this.init();
    }

    init() {
        this.loadProducts();
        this.initSlider();
        this.initCountdown();
        this.bindEvents();
    }

    // 加载商品数据
    loadProducts() {
        // 模拟商品数据
        this.products = [
            {
                id: '1',
                name: 'iPhone 15 Pro 5G智能手机',
                price: 7999,
                originalPrice: 8999,
                image: 'images/products/iphone15-1.jpg',
                category: '智能手机',
                sales: 256,
                rating: 4.0
            },
            {
                id: '2',
                name: 'MacBook Pro 14英寸',
                price: 14999,
                originalPrice: 15999,
                image: 'images/products/macbook-1.jpg',
                category: '笔记本电脑',
                sales: 89,
                rating: 4.5
            },
            {
                id: '3',
                name: 'AirPods Pro 2',
                price: 1899,
                originalPrice: 1999,
                image: 'images/products/airpods-1.jpg',
                category: '耳机音响',
                sales: 342,
                rating: 4.2
            },
            {
                id: '4',
                name: 'iPad Air 5',
                price: 4399,
                originalPrice: 4799,
                image: 'images/products/ipad-1.jpg',
                category: '平板电脑',
                sales: 156,
                rating: 4.3
            },
            {
                id: '5',
                name: 'Apple Watch Series 9',
                price: 2999,
                originalPrice: 3199,
                image: 'images/products/watch-1.jpg',
                category: '智能手表',
                sales: 198,
                rating: 4.1
            },
            {
                id: '6',
                name: 'Magic Keyboard',
                price: 899,
                originalPrice: 999,
                image: 'images/products/keyboard-1.jpg',
                category: '配件耗材',
                sales: 76,
                rating: 4.4
            }
        ];

        this.renderFlashProducts();
        this.renderRecommendations();
    }

    // 初始化轮播图
    initSlider() {
        const slides = document.querySelectorAll('.slide');
        const dots = document.querySelectorAll('.dot');
        const prevBtn = document.querySelector('.prev-btn');
        const nextBtn = document.querySelector('.next-btn');
        
        let currentSlide = 0;
        const slideCount = slides.length;

        // 显示指定幻灯片
        const showSlide = (index) => {
            slides.forEach(slide => slide.classList.remove('active'));
            dots.forEach(dot => dot.classList.remove('active'));
            
            slides[index].classList.add('active');
            dots[index].classList.add('active');
            currentSlide = index;
        };

        // 下一张幻灯片
        const nextSlide = () => {
            let nextIndex = (currentSlide + 1) % slideCount;
            showSlide(nextIndex);
        };

        // 上一张幻灯片
        const prevSlide = () => {
            let prevIndex = (currentSlide - 1 + slideCount) % slideCount;
            showSlide(prevIndex);
        };

        // 绑定事件
        prevBtn.addEventListener('click', prevSlide);
        nextBtn.addEventListener('click', nextSlide);

        // 小圆点点击事件
        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                showSlide(index);
            });
        });

        // 自动轮播
        setInterval(nextSlide, 5000);

        // 拖拽功能（简化实现）
        let startX = 0;
        let isDragging = false;
        const slider = document.querySelector('.slides');

        slider.addEventListener('mousedown', (e) => {
            isDragging = true;
            startX = e.pageX;
        });

        slider.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            const diff = e.pageX - startX;
            if (Math.abs(diff) > 50) {
                if (diff > 0) {
                    prevSlide();
                } else {
                    nextSlide();
                }
                isDragging = false;
            }
        });

        slider.addEventListener('mouseup', () => {
            isDragging = false;
        });

        slider.addEventListener('mouseleave', () => {
            isDragging = false;
        });

        // 触摸事件支持
        slider.addEventListener('touchstart', (e) => {
            isDragging = true;
            startX = e.touches[0].pageX;
        });

        slider.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            const diff = e.touches[0].pageX - startX;
            if (Math.abs(diff) > 50) {
                if (diff > 0) {
                    prevSlide();
                } else {
                    nextSlide();
                }
                isDragging = false;
            }
        });

        slider.addEventListener('touchend', () => {
            isDragging = false;
        });
    }

    // 初始化倒计时
    initCountdown() {
        const endTime = new Date();
        endTime.setHours(23, 59, 59, 999); // 设置到今天23:59:59

        const updateCountdown = () => {
            const now = new Date();
            const diff = endTime - now;

            if (diff <= 0) {
                document.querySelector('.hours').textContent = '00';
                document.querySelector('.minutes').textContent = '00';
                document.querySelector('.seconds').textContent = '00';
                return;
            }

            const hours = Math.floor(diff / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);

            document.querySelector('.hours').textContent = hours.toString().padStart(2, '0');
            document.querySelector('.minutes').textContent = minutes.toString().padStart(2, '0');
            document.querySelector('.seconds').textContent = seconds.toString().padStart(2, '0');
        };

        updateCountdown();
        setInterval(updateCountdown, 1000);
    }

    // 渲染秒杀商品
    renderFlashProducts() {
        const flashProductsContainer = document.querySelector('.flash-products');
        const flashProducts = this.products.slice(0, 4); // 取前4个商品作为秒杀商品

        flashProductsContainer.innerHTML = flashProducts.map(product => {
            const discount = Math.round((1 - product.price / product.originalPrice) * 100);
            
            return `
                <div class="product-card">
                    <div class="product-image">
                        <img src="${product.image}" alt="${product.name}" onerror="this.src='images/placeholder.jpg'">
                        <div class="product-tag">秒杀</div>
                        <div class="product-discount">省${discount}%</div>
                    </div>
                    <div class="product-info">
                        <h3 class="product-name">${product.name}</h3>
                        <div class="product-price">
                            <span class="current-price">${Common.formatPrice(product.price)}</span>
                            <span class="original-price">${Common.formatPrice(product.originalPrice)}</span>
                        </div>
                        <div class="product-sales">已售${product.sales}件</div>
                        <button class="btn btn-primary add-to-cart" data-product-id="${product.id}">立即抢购</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // 渲染推荐商品
    renderRecommendations() {
        const productGrid = document.querySelector('.product-grid');
        const recommendations = this.products.slice(2); // 从第3个商品开始作为推荐商品

        productGrid.innerHTML = recommendations.map(product => {
            const discount = Math.round((1 - product.price / product.originalPrice) * 100);
            
            return `
                <div class="product-card">
                    <div class="product-image">
                        <img src="${product.image}" alt="${product.name}" onerror="this.src='images/placeholder.jpg'">
                        ${discount > 0 ? `<div class="product-discount">省${discount}%</div>` : ''}
                    </div>
                    <div class="product-info">
                        <h3 class="product-name">${product.name}</h3>
                        <div class="product-rating">
                            ${this.renderStars(product.rating)}
                            <span class="rating-value">${product.rating}</span>
                        </div>
                        <div class="product-price">
                            <span class="current-price">${Common.formatPrice(product.price)}</span>
                            <span class="original-price">${Common.formatPrice(product.originalPrice)}</span>
                        </div>
                        <div class="product-actions">
                            <button class="btn btn-outline view-details" data-product-id="${product.id}">查看详情</button>
                            <button class="btn btn-primary add-to-cart" data-product-id="${product.id}">加入购物车</button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        // 移除重复的事件绑定调用
        // this.bindProductEvents();
    }

    // 渲染星星评分
    renderStars(rating) {
        let stars = '';
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        
        for (let i = 1; i <= 5; i++) {
            if (i <= fullStars) {
                stars += '<span class="star filled">★</span>';
            } else if (i === fullStars + 1 && hasHalfStar) {
                stars += '<span class="star half">★</span>';
            } else {
                stars += '<span class="star">★</span>';
            }
        }
        return stars;
    }

    // 绑定事件
    bindEvents() {
        // 分类点击事件
        document.querySelectorAll('.category-item').forEach(item => {
            item.addEventListener('click', () => {
                const category = item.querySelector('p').textContent;
                window.location.href = `products.html?category=${encodeURIComponent(category)}`;
            });
        });

        // 绑定商品事件（只在这里调用一次）
        this.bindProductEvents();
    }

    // 绑定商品事件
    bindProductEvents() {
        // 查看详情按钮
        document.querySelectorAll('.view-details').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = e.target.closest('.view-details').dataset.productId;
                window.location.href = `product.html?id=${productId}`;
            });
        });

        // 加入购物车按钮
        document.querySelectorAll('.add-to-cart').forEach(btn => {
            // 先移除可能存在的事件监听，避免重复绑定
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);
            
            newBtn.addEventListener('click', (e) => {
                const productId = e.target.closest('.add-to-cart').dataset.productId;
                this.addToCart(productId);
            });
        });
    }

    // 添加到购物车
    addToCart(productId) {
        // 检查登录状态
        if (!Common.checkLoginStatus()) {
            Common.showMessage('请先登录再添加购物车', 'warning');
            setTimeout(() => {
                window.location.href = 'login.html?redirect=index.html';
            }, 1500);
            return;
        }

        const product = this.products.find(p => p.id === productId);
        if (!product) {
            Common.showMessage('商品不存在', 'error');
            return;
        }

        const productToAdd = {
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1,
            specifications: {}
        };

        if (Common.cart.addToCart(productToAdd)) {
            Common.showMessage('商品已成功添加到购物车', 'success');
            
            // 更新购物车数量显示
            Common.updateCartCount();
        }
    }
}

// 页面加载完成后初始化首页
document.addEventListener('DOMContentLoaded', () => {
    window.homePage = new HomePage();
});