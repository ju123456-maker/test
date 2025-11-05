// 结算页面功能
class CheckoutManager {
    constructor() {
        this.cartItems = [];
        this.addresses = [];
        this.selectedAddress = null;
        this.selectedPayment = 'alipay';
        this.selectedShipping = 'standard';
        this.shippingFee = 0;
        this.isEditingAddress = false;
        this.editingAddressId = null;
        
        this.init();
    }

    init() {
        this.checkLoginStatus();
        this.loadCartItems();
        this.loadAddresses();
        this.bindEvents();
        this.renderOrderSummary();
        this.updateTotals();
    }

    // 检查登录状态
    checkLoginStatus() {
        if (!Common.checkLoginStatus()) {
            Common.showMessage('请先登录再进行结算', 'warning');
            setTimeout(() => {
                window.location.href = 'login.html?redirect=checkout.html';
            }, 1500);
            return false;
        }
        return true;
    }

    // 加载购物车商品
    loadCartItems() {
        // 从URL参数获取商品信息（从购物车跳转过来）
        const urlParams = new URLSearchParams(window.location.search);
        const cartItemsParam = urlParams.get('items');
        
        if (cartItemsParam) {
            // 从URL参数解析商品信息
            try {
                this.cartItems = JSON.parse(decodeURIComponent(cartItemsParam));
            } catch (error) {
                console.error('解析商品信息失败:', error);
                this.cartItems = [];
            }
        } else {
            // 如果没有URL参数，从购物车获取
            this.cartItems = Common.cart.getCart();
        }

        if (this.cartItems.length === 0) {
            Common.showMessage('购物车为空，无法结算', 'warning');
            setTimeout(() => {
                window.location.href = 'cart.html';
            }, 1500);
        }
    }

    // 加载地址数据
    loadAddresses() {
        const currentUser = Common.getCurrentUser();
        const userAddresses = localStorage.getItem(`addresses_${currentUser.phone}`);
        
        if (userAddresses) {
            this.addresses = JSON.parse(userAddresses);
        } else {
            // 如果没有地址数据，使用默认地址
            this.addresses = [this.getDefaultAddress()];
            this.saveAddresses();
        }
        
        this.renderAddresses();
    }

    // 获取默认地址
    getDefaultAddress() {
        const currentUser = Common.getCurrentUser();
        return {
            id: Common.generateId(),
            name: '张三',
            phone: currentUser.phone,
            province: '北京市',
            city: '北京市',
            district: '朝阳区',
            detail: '建国路88号现代城SOHO 1号楼',
            postalCode: '100022',
            isDefault: true
        };
    }

    // 保存地址数据
    saveAddresses() {
        const currentUser = Common.getCurrentUser();
        localStorage.setItem(`addresses_${currentUser.phone}`, JSON.stringify(this.addresses));
    }

    // 绑定事件
    bindEvents() {
        // 地址管理
        document.getElementById('manageAddressBtn').addEventListener('click', () => {
            this.showAddressModal();
        });

        document.getElementById('addAddressBtn').addEventListener('click', () => {
            this.showAddressForm();
        });

        // 支付方式选择
        document.querySelectorAll('input[name="payment"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.selectedPayment = e.target.value;
            });
        });

        // 配送方式选择
        document.querySelectorAll('input[name="shipping"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.selectedShipping = e.target.value;
                this.updateShippingFee();
                this.updateTotals();
            });
        });

        // 提交订单
        document.getElementById('placeOrderBtn').addEventListener('click', () => {
            this.placeOrder();
        });

        // 地址模态框
        document.querySelector('.modal-close').addEventListener('click', () => {
            this.hideAddressModal();
        });

        document.getElementById('cancelAddressBtn').addEventListener('click', () => {
            this.cancelAddressEdit();
        });

        document.getElementById('saveAddressBtn').addEventListener('click', () => {
            this.saveAddress();
        });

        // 点击模态框外部关闭
        document.getElementById('addressModal').addEventListener('click', (e) => {
            if (e.target === document.getElementById('addressModal')) {
                this.hideAddressModal();
            }
        });

        // 初始化地区选择器
        this.initRegionSelector();
    }

    // 渲染地址列表
    renderAddresses() {
        const addressList = document.getElementById('addressList');
        const noAddress = document.getElementById('noAddress');
        const addressesList = document.getElementById('addressesList');

        if (this.addresses.length === 0) {
            addressList.classList.remove('active');
            noAddress.classList.add('active');
            addressesList.innerHTML = '<p class="no-address">暂无地址，请添加新地址</p>';
            return;
        }

        addressList.classList.add('active');
        noAddress.classList.remove('active');

        // 渲染结算页面的地址选择
        addressList.innerHTML = this.addresses.map(address => {
            const isSelected = this.selectedAddress && this.selectedAddress.id === address.id;
            return `
                <div class="address-item ${isSelected ? 'selected' : ''}" data-address-id="${address.id}">
                    <div class="address-header">
                        <div class="address-recipient">${address.name}</div>
                        <div class="address-tags">
                            ${address.isDefault ? '<span class="address-tag">默认</span>' : ''}
                        </div>
                    </div>
                    <div class="address-details">
                        <div>${address.phone}</div>
                        <div>${address.province} ${address.city} ${address.district} ${address.detail}</div>
                    </div>
                    <div class="address-actions">
                        <button class="address-action edit-address" data-address-id="${address.id}">编辑</button>
                        ${!address.isDefault ? `<button class="address-action delete-address" data-address-id="${address.id}">删除</button>` : ''}
                    </div>
                </div>
            `;
        }).join('');

        // 渲染地址管理模态框的地址列表
        addressesList.innerHTML = this.addresses.map(address => {
            return `
                <div class="address-item ${address.isDefault ? 'selected' : ''}" data-address-id="${address.id}">
                    <div class="address-header">
                        <div class="address-recipient">${address.name}</div>
                        <div class="address-tags">
                            ${address.isDefault ? '<span class="address-tag">默认</span>' : ''}
                        </div>
                    </div>
                    <div class="address-details">
                        <div>${address.phone}</div>
                        <div>${address.province} ${address.city} ${address.district} ${address.detail}</div>
                        <div>邮编：${address.postalCode}</div>
                    </div>
                    <div class="address-item-actions">
                        <button class="btn btn-outline edit-address" data-address-id="${address.id}">编辑</button>
                        ${!address.isDefault ? `<button class="btn btn-outline delete-address" data-address-id="${address.id}">删除</button>` : ''}
                        ${!address.isDefault ? `<button class="btn btn-outline set-default-address" data-address-id="${address.id}">设为默认</button>` : ''}
                    </div>
                </div>
            `;
        }).join('');

        // 绑定地址操作事件
        this.bindAddressEvents();

        // 设置默认选中地址
        if (!this.selectedAddress) {
            const defaultAddress = this.addresses.find(addr => addr.isDefault) || this.addresses[0];
            if (defaultAddress) {
                this.selectAddress(defaultAddress.id);
            }
        }
    }

    // 绑定地址操作事件
    bindAddressEvents() {
        // 选择地址
        document.querySelectorAll('.address-item[data-address-id]').forEach(item => {
            item.addEventListener('click', (e) => {
                if (!e.target.closest('.address-actions') && !e.target.closest('.address-item-actions')) {
                    const addressId = item.dataset.addressId;
                    this.selectAddress(addressId);
                    
                    // 如果在模态框中，不自动关闭
                    if (!item.closest('#addressesList')) {
                        this.hideAddressModal();
                    }
                }
            });
        });

        // 编辑地址
        document.querySelectorAll('.edit-address').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const addressId = btn.dataset.addressId;
                this.editAddress(addressId);
            });
        });

        // 删除地址
        document.querySelectorAll('.delete-address').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const addressId = btn.dataset.addressId;
                this.deleteAddress(addressId);
            });
        });

        // 设为默认地址
        document.querySelectorAll('.set-default-address').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const addressId = btn.dataset.addressId;
                this.setDefaultAddress(addressId);
            });
        });
    }

    // 选择地址
    selectAddress(addressId) {
        const address = this.addresses.find(addr => addr.id === addressId);
        if (!address) return;

        this.selectedAddress = address;

        // 更新UI
        document.querySelectorAll('.address-item').forEach(item => {
            item.classList.remove('selected');
        });
        document.querySelectorAll(`.address-item[data-address-id="${addressId}"]`).forEach(item => {
            item.classList.add('selected');
        });
    }

    // 显示地址模态框
    showAddressModal() {
        document.getElementById('addressModal').classList.add('active');
        document.getElementById('addressForm').classList.remove('active');
        document.getElementById('addressesList').classList.add('active');
        this.isEditingAddress = false;
        this.editingAddressId = null;
        this.resetAddressForm();
    }

    // 隐藏地址模态框
    hideAddressModal() {
        document.getElementById('addressModal').classList.remove('active');
    }

    // 显示地址表单
    showAddressForm() {
        document.getElementById('addressForm').classList.add('active');
        document.getElementById('addressesList').classList.remove('active');
        this.isEditingAddress = false;
        this.editingAddressId = null;
        this.resetAddressForm();
    }

    // 编辑地址
    editAddress(addressId) {
        const address = this.addresses.find(addr => addr.id === addressId);
        if (!address) return;

        document.getElementById('addressForm').classList.add('active');
        document.getElementById('addressesList').classList.remove('active');
        
        this.isEditingAddress = true;
        this.editingAddressId = addressId;
        
        // 填充表单
        document.getElementById('addressName').value = address.name;
        document.getElementById('addressPhone').value = address.phone;
        document.getElementById('addressDetail').value = address.detail;
        document.getElementById('addressPostal').value = address.postalCode;
        document.getElementById('setDefault').checked = address.isDefault;
        
        // 设置地区选择
        this.setRegionValues(address.province, address.city, address.district);
    }

    // 设置地区值
    setRegionValues(province, city, district) {
        // 设置省份
        const provinceSelect = document.getElementById('province');
        provinceSelect.value = province;
        
        // 触发省份变化事件来加载城市
        if (province) {
            const event = new Event('change');
            provinceSelect.dispatchEvent(event);
            
            // 设置城市（需要等待城市选项加载）
            setTimeout(() => {
                const citySelect = document.getElementById('city');
                citySelect.value = city;
                
                // 触发城市变化事件来加载区县
                if (city) {
                    const cityEvent = new Event('change');
                    citySelect.dispatchEvent(cityEvent);
                    
                    // 设置区县
                    setTimeout(() => {
                        const districtSelect = document.getElementById('district');
                        districtSelect.value = district;
                    }, 100);
                }
            }, 100);
        }
    }

    // 删除地址
    deleteAddress(addressId) {
        if (!confirm('确定要删除这个地址吗？')) return;

        this.addresses = this.addresses.filter(addr => addr.id !== addressId);
        
        // 如果删除了选中的地址，重新选择
        if (this.selectedAddress && this.selectedAddress.id === addressId) {
            this.selectedAddress = this.addresses[0] || null;
        }
        
        this.saveAddresses();
        this.renderAddresses();
        
        Common.showMessage('地址已删除', 'success');
    }

    // 设为默认地址
    setDefaultAddress(addressId) {
        this.addresses.forEach(addr => {
            addr.isDefault = addr.id === addressId;
        });
        
        this.saveAddresses();
        this.renderAddresses();
        
        Common.showMessage('默认地址已更新', 'success');
    }

    // 取消地址编辑
    cancelAddressEdit() {
        document.getElementById('addressForm').classList.remove('active');
        document.getElementById('addressesList').classList.add('active');
        this.resetAddressForm();
    }

    // 重置地址表单
    resetAddressForm() {
        document.getElementById('addressForm').reset();
        document.getElementById('setDefault').checked = false;
        
        // 重置地区选择
        document.getElementById('province').value = '';
        document.getElementById('city').value = '';
        document.getElementById('district').value = '';
        
        // 清除错误状态
        document.querySelectorAll('.form-group').forEach(group => {
            group.classList.remove('error');
        });
    }

    // 保存地址
    saveAddress() {
        const name = document.getElementById('addressName').value.trim();
        const phone = document.getElementById('addressPhone').value.trim();
        const province = document.getElementById('province').value;
        const city = document.getElementById('city').value;
        const district = document.getElementById('district').value;
        const detail = document.getElementById('addressDetail').value.trim();
        const postalCode = document.getElementById('addressPostal').value.trim();
        const isDefault = document.getElementById('setDefault').checked;

        // 验证表单
        let isValid = true;
        
        // 重置错误状态
        document.querySelectorAll('.form-group').forEach(group => {
            group.classList.remove('error');
        });

        // 验证收货人
        if (!name) {
            document.getElementById('addressName').closest('.form-group').classList.add('error');
            isValid = false;
        }

        // 验证手机号
        if (!phone) {
            document.getElementById('addressPhone').closest('.form-group').classList.add('error');
            isValid = false;
        } else if (!Common.validatePhone(phone)) {
            document.getElementById('addressPhone').closest('.form-group').classList.add('error');
            Common.showMessage('请输入正确的手机号码', 'warning');
            isValid = false;
        }

        // 验证地区
        if (!province || !city || !district) {
            document.getElementById('province').closest('.form-group').classList.add('error');
            isValid = false;
        }

        // 验证详细地址
        if (!detail) {
            document.getElementById('addressDetail').closest('.form-group').classList.add('error');
            isValid = false;
        }

        if (!isValid) {
            Common.showMessage('请填写完整的地址信息', 'warning');
            return;
        }

        let addressData = {
            name: name,
            phone: phone,
            province: province,
            city: city,
            district: district,
            detail: detail,
            postalCode: postalCode,
            isDefault: isDefault
        };

        if (this.isEditingAddress) {
            // 更新现有地址
            const index = this.addresses.findIndex(addr => addr.id === this.editingAddressId);
            if (index !== -1) {
                this.addresses[index] = {
                    ...this.addresses[index],
                    ...addressData
                };
            }
            Common.showMessage('地址已更新', 'success');
        } else {
            // 添加新地址
            addressData.id = Common.generateId();
            this.addresses.push(addressData);
            Common.showMessage('地址已添加', 'success');
        }

        // 如果设为默认，更新其他地址
        if (isDefault) {
            this.addresses.forEach(addr => {
                if (addr.id !== (this.isEditingAddress ? this.editingAddressId : addressData.id)) {
                    addr.isDefault = false;
                }
            });
        }

        this.saveAddresses();
        this.renderAddresses();
        
        // 如果添加了第一个地址，自动选择
        if (this.addresses.length === 1 && !this.selectedAddress) {
            this.selectAddress(this.addresses[0].id);
        }
        
        // 返回地址列表
        document.getElementById('addressForm').classList.remove('active');
        document.getElementById('addressesList').classList.add('active');
    }

    // 初始化地区选择器
    initRegionSelector() {
        // 地区数据
        const regions = {
            '北京市': {
                '北京市': ['东城区', '西城区', '朝阳区', '丰台区', '石景山区', '海淀区', '门头沟区', '房山区', '通州区', '顺义区', '昌平区', '大兴区', '怀柔区', '平谷区', '密云区', '延庆区']
            },
            '上海市': {
                '上海市': ['黄浦区', '徐汇区', '长宁区', '静安区', '普陀区', '虹口区', '杨浦区', '闵行区', '宝山区', '嘉定区', '浦东新区', '金山区', '松江区', '青浦区', '奉贤区', '崇明区']
            },
            '广东省': {
                '广州市': ['荔湾区', '越秀区', '海珠区', '天河区', '白云区', '黄埔区', '番禺区', '花都区', '南沙区', '从化区', '增城区'],
                '深圳市': ['福田区', '罗湖区', '南山区', '宝安区', '龙岗区', '盐田区', '龙华区', '坪山区', '光明区'],
                '东莞市': ['莞城区', '南城区', '东城区', '万江区', '石碣镇', '石龙镇', '茶山镇', '石排镇', '企石镇', '横沥镇', '桥头镇', '谢岗镇', '东坑镇', '常平镇', '寮步镇', '大朗镇', '黄江镇', '清溪镇', '塘厦镇', '凤岗镇', '长安镇', '虎门镇', '厚街镇', '沙田镇', '道滘镇', '洪梅镇', '麻涌镇', '望牛墩镇', '中堂镇', '高埗镇']
            },
            '江苏省': {
                '南京市': ['玄武区', '秦淮区', '建邺区', '鼓楼区', '浦口区', '栖霞区', '雨花台区', '江宁区', '六合区', '溧水区', '高淳区'],
                '苏州市': ['姑苏区', '虎丘区', '吴中区', '相城区', '吴江区', '常熟市', '张家港市', '昆山市', '太仓市'],
                '无锡市': ['梁溪区', '锡山区', '惠山区', '滨湖区', '新吴区', '江阴市', '宜兴市']
            },
            '浙江省': {
                '杭州市': ['上城区', '下城区', '江干区', '拱墅区', '西湖区', '滨江区', '萧山区', '余杭区', '富阳区', '临安区', '桐庐县', '淳安县', '建德市'],
                '宁波市': ['海曙区', '江北区', '北仑区', '镇海区', '鄞州区', '奉化区', '象山县', '宁海县', '余姚市', '慈溪市'],
                '温州市': ['鹿城区', '龙湾区', '瓯海区', '洞头区', '永嘉县', '平阳县', '苍南县', '文成县', '泰顺县', '瑞安市', '乐清市']
            }
        };

        const provinceSelect = document.getElementById('province');
        const citySelect = document.getElementById('city');
        const districtSelect = document.getElementById('district');

        // 初始化省份
        provinceSelect.innerHTML = '<option value="">请选择省份</option>';
        Object.keys(regions).forEach(province => {
            provinceSelect.innerHTML += `<option value="${province}">${province}</option>`;
        });

        // 省份变化事件
        provinceSelect.addEventListener('change', () => {
            const province = provinceSelect.value;
            
            citySelect.innerHTML = '<option value="">请选择城市</option>';
            districtSelect.innerHTML = '<option value="">请选择区县</option>';
            
            if (province && regions[province]) {
                Object.keys(regions[province]).forEach(city => {
                    citySelect.innerHTML += `<option value="${city}">${city}</option>`;
                });
            }
        });

        // 城市变化事件
        citySelect.addEventListener('change', () => {
            const province = provinceSelect.value;
            const city = citySelect.value;
            
            districtSelect.innerHTML = '<option value="">请选择区县</option>';
            
            if (province && city && regions[province] && regions[province][city]) {
                regions[province][city].forEach(district => {
                    districtSelect.innerHTML += `<option value="${district}">${district}</option>`;
                });
            }
        });
    }

    // 渲染订单摘要
    renderOrderSummary() {
        const summaryItems = document.getElementById('summaryItems');
        
        summaryItems.innerHTML = this.cartItems.map(item => {
            const specificationsText = item.specifications ? 
                Object.values(item.specifications).join(' / ') : '';
                
            return `
                <div class="summary-item">
                    <img src="${item.image}" alt="${item.name}" class="summary-item-image" onerror="this.src='images/placeholder.jpg'">
                    <div class="summary-item-details">
                        <div class="summary-item-name">${item.name}</div>
                        <div class="summary-item-specs">${specificationsText}</div>
                        <div class="summary-item-price">${Common.formatPrice(item.price)} × ${item.quantity}</div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // 更新运费
    updateShippingFee() {
        this.shippingFee = this.selectedShipping === 'express' ? 15 : 0;
        document.getElementById('shippingFee').textContent = Common.formatPrice(this.shippingFee);
    }

    // 更新总金额
    updateTotals() {
        const subtotal = this.cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const total = subtotal + this.shippingFee;
        
        document.getElementById('subtotalAmount').textContent = Common.formatPrice(subtotal);
        document.getElementById('totalAmount').textContent = Common.formatPrice(total);
    }

    // 提交订单
    placeOrder() {
        // 验证必填项
        if (!this.selectedAddress) {
            Common.showMessage('请选择收货地址', 'warning');
            return;
        }

        if (!document.getElementById('agreeTerms').checked) {
            Common.showMessage('请同意服务协议', 'warning');
            return;
        }

        // 创建订单数据
        const orderData = {
            totalAmount: this.cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0) + this.shippingFee,
            items: this.cartItems.map(item => ({
                id: item.id,
                name: item.name,
                price: item.price,
                image: item.image,
                quantity: item.quantity,
                specifications: item.specifications
            })),
            address: this.selectedAddress,
            paymentMethod: this.selectedPayment,
            shippingMethod: this.selectedShipping,
            shippingFee: this.shippingFee
        };

        // 模拟支付过程
        Common.showLoading();
        
        setTimeout(() => {
            Common.hideLoading();
            
            // 创建订单
            const newOrder = Common.order.createOrder(orderData);
            
            if (newOrder) {
                // 从购物车中移除已购买的商品
                Common.cart.clearCart();
                
                Common.showMessage('订单创建成功！正在跳转...', 'success');
                
                // 跳转到订单页面
                setTimeout(() => {
                    window.location.href = 'order.html';
                }, 1500);
            } else {
                Common.showMessage('订单创建失败，请重试', 'error');
            }
        }, 2000);
    }
}

// 页面加载完成后初始化结算管理
document.addEventListener('DOMContentLoaded', () => {
    window.checkoutManager = new CheckoutManager();
});