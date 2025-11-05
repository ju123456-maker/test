// 商品列表页面功能

// 模拟商品数据
const productsData = [
    {
        id: 1,
        name: "iPhone 15 Pro Max 512GB 深空黑色",
        price: 9999,
        image: "images/products/iphone15.jpg",
        tags: ["phone", "apple"],
        category: "phone",
        brand: "apple",
        priceRange: "price-3"
    },
    {
        id: 2,
        name: "Samsung Galaxy S24 Ultra 12GB+512GB",
        price: 8999,
        image: "images/products/galaxy-s24.jpg",
        tags: ["phone", "samsung"],
        category: "phone",
        brand: "samsung",
        priceRange: "price-3"
    },
    {
        id: 3,
        name: "华为Mate 60 Pro 12GB+512GB 雅川青",
        price: 6999,
        image: "images/products/mate60.jpg",
        tags: ["phone", "huawei"],
        category: "phone",
        brand: "huawei",
        priceRange: "price-3"
    },
    {
        id: 4,
        name: "iPad Pro 12.9英寸 M2芯片 1TB",
        price: 8499,
        image: "images/products/ipad-pro.jpg",
        tags: ["tablet", "apple"],
        category: "tablet",
        brand: "apple",
        priceRange: "price-3"
    },
    {
        id: 5,
        name: "小米平板6 Pro 12GB+256GB 金色",
        price: 2499,
        image: "images/products/mipad6.jpg",
        tags: ["tablet", "xiaomi"],
        category: "tablet",
        brand: "xiaomi",
        priceRange: "price-2"
    },
    {
        id: 6,
        name: "MacBook Pro 16英寸 M2 Max 32GB+1TB",
        price: 18999,
        image: "images/products/macbook-pro.jpg",
        tags: ["laptop", "apple"],
        category: "laptop",
        brand: "apple",
        priceRange: "price-3"
    },
    {
        id: 7,
        name: "华为MateBook X Pro 13.9英寸 i7 16GB+1TB",
        price: 9999,
        image: "images/products/matebook-x.jpg",
        tags: ["laptop", "huawei"],
        category: "laptop",
        brand: "huawei",
        priceRange: "price-3"
    },
    {
        id: 8,
        name: "联想拯救者Y9000P 16英寸 i9 32GB+1TB",
        price: 10999,
        image: "images/products/legion-y9000.jpg",
        tags: ["laptop"],
        category: "laptop",
        brand: "",
        priceRange: "price-3"
    },
    {
        id: 9,
        name: "AirPods Pro 2 无线蓝牙耳机",
        price: 1899,
        image: "images/products/airpods-pro.jpg",
        tags: ["headphone", "apple"],
        category: "headphone",
        brand: "apple",
        priceRange: "price-1"
    },
    {
        id: 10,
        name: "Sony WH-1000XM5 头戴式降噪耳机",
        price: 2299,
        image: "images/products/sony-xm5.jpg",
        tags: ["headphone", "sony"],
        category: "headphone",
        brand: "sony",
        priceRange: "price-2"
    },
    {
        id: 11,
        name: "罗技MX Keys 无线键盘",
        price: 699,
        image: "images/products/mx-keys.jpg",
        tags: ["accessory"],
        category: "accessory",
        brand: "logitech",
        priceRange: "price-0"
    },
    {
        id: 12,
        name: "罗技MX Master 3S 无线鼠标",
        price: 599,
        image: "images/products/mx-master.jpg",
        tags: ["accessory"],
        category: "accessory",
        brand: "logitech",
        priceRange: "price-0"
    },
    {
        id: 13,
        name: "Apple Watch Series 9 45mm GPS版",
        price: 2999,
        image: "images/products/apple-watch.jpg",
        tags: ["watch", "apple"],
        category: "watch",
        brand: "apple",
        priceRange: "price-2"
    },
    {
        id: 14,
        name: "Sony A7 IV 全画幅微单相机",
        price: 16999,
        image: "images/products/sony-a7.jpg",
        tags: ["camera", "sony"],
        category: "",
        brand: "sony",
        priceRange: "price-3"
    },
    {
        id: 15,
        name: "iPhone 15 Pro 原装硅胶保护壳",
        price: 299,
        image: "images/products/iphone-case.jpg",
        tags: ["accessory", "apple"],
        category: "accessory",
        brand: "apple",
        priceRange: "price-0"
    },
    {
        id: 16,
        name: "小米14 12GB+256GB 岩石青",
        price: 4299,
        image: "images/products/mi14.jpg",
        tags: ["phone", "xiaomi"],
        category: "phone",
        brand: "xiaomi",
        priceRange: "price-2"
    },
    {
        id: 17,
        name: "三星Galaxy Watch6 Classic 47mm",
        price: 2699,
        image: "images/products/galaxy-watch.jpg",
        tags: ["watch", "samsung"],
        category: "watch",
        brand: "samsung",
        priceRange: "price-2"
    },
    {
        id: 18,
        name: "华为FreeBuds Pro 3 无线耳机",
        price: 1499,
        image: "images/products/freebuds-pro.jpg",
        tags: ["headphone", "huawei"],
        category: "headphone",
        brand: "huawei",
        priceRange: "price-1"
    }
];

// 全局变量
let currentPage = 1;
const itemsPerPage = 9;
let activeFilters = {
    category: 'all',
    brand: '',
    priceRange: ''
};
let searchQuery = '';
let sortOption = 'default';
let isLoading = false;
let hasMoreProducts = true;

// DOM 加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    initProductsPage();
});

// 初始化页面
function initProductsPage() {
    // 初始化筛选功能
    initFilter();
    
    // 初始化搜索功能
    initSearch();
    
    // 初始化排序功能
    initSort();
    
    // 加载初始商品
    loadProducts();
    
    // 初始化加载更多按钮
    initLoadMore();
    
    // 更新购物车数量（由common.js统一管理，此处可省略）
}

// 初始化筛选功能
function initFilter() {
    const filterTags = document.querySelectorAll('.filter-tag');
    
    filterTags.forEach(tag => {
        tag.addEventListener('click', function() {
            const filterValue = this.getAttribute('data-filter');
            
            // 确定筛选类型
            let filterType = '';
            if (filterValue === 'all') {
                filterType = 'category';
            } else if (filterValue.startsWith('price-')) {
                filterType = 'priceRange';
            } else if (['apple', 'samsung', 'huawei', 'xiaomi', 'sony', 'logitech'].includes(filterValue)) {
                filterType = 'brand';
            } else {
                filterType = 'category';
            }
            
            // 更新活跃状态
            if (filterType === 'category' && filterValue === 'all') {
                // 点击"全部"分类，重置所有分类筛选
                document.querySelectorAll('.filter-tag[data-filter]').forEach(t => {
                    if (t.getAttribute('data-filter') === 'all') {
                        t.classList.add('active');
                    } else if (!t.getAttribute('data-filter').startsWith('price-') && 
                              !['apple', 'samsung', 'huawei', 'xiaomi', 'sony', 'logitech'].includes(t.getAttribute('data-filter'))) {
                        t.classList.remove('active');
                    }
                });
                activeFilters.category = 'all';
            } else if (filterType === 'category') {
                // 点击其他分类，取消"全部"状态
                document.querySelector('.filter-tag[data-filter="all"]').classList.remove('active');
                this.classList.toggle('active');
                
                // 更新活跃筛选
                if (this.classList.contains('active')) {
                    activeFilters.category = filterValue;
                } else {
                    // 如果没有选中任何分类，自动选择"全部"
                    activeFilters.category = 'all';
                    document.querySelector('.filter-tag[data-filter="all"]').classList.add('active');
                }
            } else {
                // 品牌或价格筛选
                this.classList.toggle('active');
                
                if (this.classList.contains('active')) {
                    activeFilters[filterType] = filterValue;
                } else {
                    activeFilters[filterType] = '';
                }
            }
            
            // 重置分页并重新加载商品
            currentPage = 1;
            hasMoreProducts = true;
            loadProducts();
        });
    });
}

// 初始化搜索功能
function initSearch() {
    const searchInput = document.getElementById('productSearch');
    const searchBtn = document.getElementById('productSearchBtn');
    const globalSearchInput = document.getElementById('globalSearchInput');
    const globalSearchBtn = document.getElementById('globalSearchBtn');
    
    // 页面内搜索
    searchBtn.addEventListener('click', function() {
        searchQuery = searchInput.value.trim();
        currentPage = 1;
        hasMoreProducts = true;
        loadProducts();
    });
    
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchQuery = searchInput.value.trim();
            currentPage = 1;
            hasMoreProducts = true;
            loadProducts();
        }
    });
    
    // 导航栏搜索
    if (globalSearchBtn && globalSearchInput) {
        globalSearchBtn.addEventListener('click', function() {
            searchQuery = globalSearchInput.value.trim();
            currentPage = 1;
            hasMoreProducts = true;
            loadProducts();
        });
        
        globalSearchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchQuery = globalSearchInput.value.trim();
                currentPage = 1;
                hasMoreProducts = true;
                loadProducts();
            }
        });
    }
}

// 初始化排序功能
function initSort() {
    const sortSelect = document.getElementById('sortSelect');
    
    sortSelect.addEventListener('change', function() {
        sortOption = this.value;
        currentPage = 1;
        hasMoreProducts = true;
        loadProducts();
    });
}

// 初始化加载更多按钮
function initLoadMore() {
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    
    loadMoreBtn.addEventListener('click', function() {
        if (!isLoading && hasMoreProducts) {
            currentPage++;
            loadProducts();
        }
    });
}

// 加载商品
function loadProducts() {
    const productsGrid = document.getElementById('productsGrid');
    const loadingIndicator = document.getElementById('loadingIndicator');
    const noProducts = document.getElementById('noProducts');
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    
    // 显示加载指示器
    if (currentPage === 1) {
        productsGrid.innerHTML = '';
        loadingIndicator.style.display = 'block';
        noProducts.style.display = 'none';
        loadMoreBtn.style.display = 'none';
    } else {
        loadingIndicator.style.display = 'block';
    }
    
    isLoading = true;
    
    // 模拟API请求延迟
    setTimeout(() => {
        // 筛选商品
        let filteredProducts = filterProducts();
        
        // 排序商品
        filteredProducts = sortProducts(filteredProducts);
        
        // 分页
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const productsToShow = filteredProducts.slice(startIndex, endIndex);
        
        // 渲染商品
        if (productsToShow.length > 0) {
            productsToShow.forEach(product => {
                const productCard = createProductCard(product);
                productsGrid.appendChild(productCard);
            });
            
            // 检查是否还有更多商品
            if (endIndex >= filteredProducts.length) {
                hasMoreProducts = false;
                loadMoreBtn.style.display = 'none';
            } else {
                loadMoreBtn.style.display = 'block';
            }
        } else {
            // 没有找到商品
            if (currentPage === 1) {
                noProducts.style.display = 'block';
                loadMoreBtn.style.display = 'none';
            } else {
                hasMoreProducts = false;
                loadMoreBtn.style.display = 'none';
            }
        }
        
        loadingIndicator.style.display = 'none';
        isLoading = false;
    }, 800);
}

// 筛选商品
function filterProducts() {
    return productsData.filter(product => {
        // 搜索查询筛选
        const matchesSearch = searchQuery === '' || 
            product.name.toLowerCase().includes(searchQuery.toLowerCase());
        
        // 分类筛选
        const matchesCategory = activeFilters.category === 'all' || 
            product.category === activeFilters.category;
        
        // 品牌筛选
        const matchesBrand = activeFilters.brand === '' || 
            product.brand === activeFilters.brand;
        
        // 价格区间筛选
        const matchesPrice = activeFilters.priceRange === '' || 
            product.priceRange === activeFilters.priceRange;
        
        return matchesSearch && matchesCategory && matchesBrand && matchesPrice;
    });
}

// 排序商品
function sortProducts(products) {
    switch(sortOption) {
        case 'price-asc':
            return products.sort((a, b) => a.price - b.price);
        case 'price-desc':
            return products.sort((a, b) => b.price - a.price);
        case 'name':
            return products.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
        default:
            return products;
    }
}

// 创建商品卡片
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.setAttribute('data-id', product.id);
    
    // 标签显示
    const tagsHtml = product.tags.map(tag => {
        return `<span class="product-tag">${getTagDisplayName(tag)}</span>`;
    }).join('');
    
    card.innerHTML = `
        <img src="${product.image}" alt="${product.name}" class="product-image" onerror="this.src='images/placeholder.jpg'">
        <div class="product-info">
            <h3 class="product-title">${product.name}</h3>
            <div class="product-tags">${tagsHtml}</div>
            <div class="product-price">¥${product.price.toLocaleString()}</div>
            <div class="product-actions">
                <button class="add-to-cart-btn" data-id="${product.id}">加入购物车</button>
                <button class="view-details-btn" data-id="${product.id}">查看详情</button>
            </div>
        </div>
    `;
    
    // 添加点击事件
    const addToCartBtn = card.querySelector('.add-to-cart-btn');
    const viewDetailsBtn = card.querySelector('.view-details-btn');
    
    addToCartBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        addToCart(product.id);
    });
    
    viewDetailsBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        viewProductDetails(product.id);
    });
    
    // 点击卡片也可以查看详情
    card.addEventListener('click', function() {
        viewProductDetails(product.id);
    });
    
    return card;
}

// 获取标签显示名称
function getTagDisplayName(tag) {
    const tagMap = {
        'phone': '手机',
        'tablet': '平板',
        'laptop': '笔记本',
        'watch': '手表',
        'headphone': '耳机',
        'accessory': '配件',
        'apple': '苹果',
        'samsung': '三星',
        'huawei': '华为',
        'xiaomi': '小米',
        'sony': '索尼',
        'logitech': '罗技'
    };
    
    return tagMap[tag] || tag;
}

// 添加到购物车
function addToCart(productId) {
    // 检查登录状态
    if (!Common.checkLoginStatus()) {
        Common.showMessage('当前用户未登录，请登录再试', 'warning');
        window.location.href = 'login.html';
        return;
    }
    
    const product = productsData.find(p => p.id === productId);
    if (!product) return;
    
    Common.cart.addToCart(product);
}

// 查看商品详情
function viewProductDetails(productId) {
    window.location.href = `product.html?id=${productId}`;
}

// 显示提示消息（若需统一提示，可迁移到common.js）
function showToast(message) {
    // 创建提示元素
    const toast = document.createElement('div');
    toast.className = 'toast-message';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        background-color: #333;
        color: white;
        padding: 12px 20px;
        border-radius: 4px;
        z-index: 1000;
        opacity: 0;
        transition: opacity 0.3s;
    `;
    
    document.body.appendChild(toast);
    
    // 显示提示
    setTimeout(() => {
        toast.style.opacity = '1';
    }, 10);
    
    // 隐藏提示
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}