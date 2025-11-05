// 登录页面功能
document.addEventListener('DOMContentLoaded', function() {
    // 表单切换
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const switchForm = document.getElementById('switchForm');
    const switchText = document.getElementById('switchText');
    
    // 登录表单元素
    const loginPhone = document.getElementById('loginPhone');
    const loginPassword = document.getElementById('loginPassword');
    
    // 注册表单元素
    const registerPhone = document.getElementById('registerPhone');
    const registerPassword = document.getElementById('registerPassword');
    const confirmPassword = document.getElementById('confirmPassword');
    const verificationCode = document.getElementById('verificationCode');
    const getCodeBtn = document.getElementById('getCodeBtn');
    const agreeTerms = document.getElementById('agreeTerms');
    
    // 当前验证码
    let currentVerificationCode = '';
    let countdown = 0;
    
    // 切换表单显示
    switchForm.addEventListener('click', function(e) {
        e.preventDefault();
        
        if (loginForm.classList.contains('active')) {
            // 切换到注册表单
            loginForm.classList.remove('active');
            registerForm.classList.add('active');
            switchText.innerHTML = '已有账户？<a href="#" id="switchForm">立即登录</a>';
            
            // 保留手机号
            registerPhone.value = loginPhone.value;
            
            // 清空登录表单的其他字段
            loginPassword.value = '';
            clearValidation(loginForm);
        } else {
            // 切换到登录表单
            registerForm.classList.remove('active');
            loginForm.classList.add('active');
            switchText.innerHTML = '还没有账户？<a href="#" id="switchForm">立即注册</a>';
            
            // 保留手机号
            loginPhone.value = registerPhone.value;
            
            // 清空注册表单的其他字段
            registerPassword.value = '';
            confirmPassword.value = '';
            verificationCode.value = '';
            agreeTerms.checked = false;
            clearValidation(registerForm);
        }
        
        // 重新绑定事件
        document.getElementById('switchForm').addEventListener('click', arguments.callee);
    });
    
    // 获取验证码
    getCodeBtn.addEventListener('click', function() {
        const phone = registerPhone.value;
        
        if (!validatePhone(phone)) {
            showError(registerPhone, '请输入正确的手机号');
            return;
        }
        
        // 生成6位随机验证码
        currentVerificationCode = Math.floor(100000 + Math.random() * 900000).toString();
        
        // 存储到sessionStorage
        sessionStorage.setItem('verificationCode', currentVerificationCode);
        sessionStorage.setItem('verificationPhone', phone);
        sessionStorage.setItem('verificationTime', Date.now().toString());
        
        // 模拟发送验证码（实际项目中这里应该调用后端API）
        console.log(`验证码已发送到 ${phone}: ${currentVerificationCode}`);
        alert(`验证码已发送到 ${phone}: ${currentVerificationCode} (请查看控制台)`);
        
        // 开始倒计时
        startCountdown();
    });
    
    // 登录表单提交
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateLoginForm()) {
            const phone = loginPhone.value;
            const password = loginPassword.value;
            const rememberMe = document.getElementById('rememberMe').checked;
            
            // 获取用户数据
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
            
            // 检查是否已登录其他账号
            if (currentUser && currentUser.phone !== phone) {
                alert('请退出当前用户后重试');
                return;
            }
            
            // 查找用户
            const user = users.find(u => u.phone === phone);
            
            if (!user) {
                alert('请先注册该手机号');
                return;
            }
            
            if (user.password !== password) {
                showError(loginPassword, '密码错误');
                return;
            }
            
            // 登录成功
            localStorage.setItem('currentUser', JSON.stringify({
                phone: user.phone,
                loginTime: Date.now(),
                rememberMe: rememberMe
            }));
            
            alert('登录成功！');
            
            // 跳转到首页或来源页面
            const redirectUrl = getUrlParameter('redirect') || 'index.html';
            window.location.href = redirectUrl;
        }
    });
    
    // 注册表单提交
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateRegisterForm()) {
            const phone = registerPhone.value;
            const password = registerPassword.value;
            
            // 获取用户数据
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            
            // 检查手机号是否已注册
            if (users.find(u => u.phone === phone)) {
                alert('该手机号已注册，请登录');
                switchForm.click(); // 切换到登录表单
                return;
            }
            
            // 验证验证码
            const storedCode = sessionStorage.getItem('verificationCode');
            const storedPhone = sessionStorage.getItem('verificationPhone');
            const storedTime = parseInt(sessionStorage.getItem('verificationTime') || '0');
            
            if (storedPhone !== phone) {
                showError(verificationCode, '验证码与手机号不匹配');
                return;
            }
            
            // 验证码有效期5分钟
            if (Date.now() - storedTime > 5 * 60 * 1000) {
                showError(verificationCode, '验证码已过期，请重新获取');
                return;
            }
            
            if (verificationCode.value !== storedCode) {
                showError(verificationCode, '验证码错误');
                return;
            }
            
            // 注册用户
            users.push({
                phone: phone,
                password: password,
                registerTime: Date.now()
            });
            
            localStorage.setItem('users', JSON.stringify(users));
            
            // 清除验证码
            sessionStorage.removeItem('verificationCode');
            sessionStorage.removeItem('verificationPhone');
            sessionStorage.removeItem('verificationTime');
            
            alert('注册成功！请登录');
            
            // 切换到登录表单
            switchForm.click();
        }
    });
    
    // 表单验证函数
    function validateLoginForm() {
        let isValid = true;
        
        // 验证手机号
        if (!validatePhone(loginPhone.value)) {
            showError(loginPhone, '请输入正确的手机号');
            isValid = false;
        } else {
            clearError(loginPhone);
        }
        
        // 验证密码
        if (loginPassword.value.length < 6) {
            showError(loginPassword, '密码至少6位');
            isValid = false;
        } else {
            clearError(loginPassword);
        }
        
        return isValid;
    }
    
    function validateRegisterForm() {
        let isValid = true;
        
        // 验证手机号
        if (!validatePhone(registerPhone.value)) {
            showError(registerPhone, '请输入正确的手机号');
            isValid = false;
        } else {
            clearError(registerPhone);
        }
        
        // 验证密码
        if (registerPassword.value.length < 6) {
            showError(registerPassword, '密码至少6位');
            isValid = false;
        } else {
            clearError(registerPassword);
        }
        
        // 验证确认密码
        if (confirmPassword.value !== registerPassword.value) {
            showError(confirmPassword, '两次输入的密码不一致');
            isValid = false;
        } else {
            clearError(confirmPassword);
        }
        
        // 验证验证码
        if (!verificationCode.value) {
            showError(verificationCode, '请输入验证码');
            isValid = false;
        } else {
            clearError(verificationCode);
        }
        
        // 验证服务协议
        if (!agreeTerms.checked) {
            showError(agreeTerms.parentElement, '请同意服务协议');
            isValid = false;
        } else {
            clearError(agreeTerms.parentElement);
        }
        
        return isValid;
    }
    
    // 手机号验证
    function validatePhone(phone) {
        const phoneRegex = /^1[3-9]\d{9}$/;
        return phoneRegex.test(phone);
    }
    
    // 显示错误信息
    function showError(input, message) {
        const formGroup = input.closest('.form-group');
        const errorMsg = formGroup.querySelector('.error-msg');
        
        input.classList.add('error');
        errorMsg.textContent = message;
    }
    
    // 清除错误信息
    function clearError(input) {
        const formGroup = input.closest('.form-group');
        const errorMsg = formGroup.querySelector('.error-msg');
        
        input.classList.remove('error');
        errorMsg.textContent = '';
    }
    
    // 清除表单验证状态
    function clearValidation(form) {
        const inputs = form.querySelectorAll('input');
        inputs.forEach(input => {
            input.classList.remove('error');
            const formGroup = input.closest('.form-group');
            if (formGroup) {
                const errorMsg = formGroup.querySelector('.error-msg');
                if (errorMsg) {
                    errorMsg.textContent = '';
                }
            }
        });
    }
    
    // 开始倒计时
    function startCountdown() {
        countdown = 60;
        getCodeBtn.disabled = true;
        getCodeBtn.textContent = `${countdown}秒后重新获取`;
        
        const timer = setInterval(() => {
            countdown--;
            getCodeBtn.textContent = `${countdown}秒后重新获取`;
            
            if (countdown <= 0) {
                clearInterval(timer);
                getCodeBtn.disabled = false;
                getCodeBtn.textContent = '获取验证码';
            }
        }, 1000);
    }
    
    // 获取URL参数
    function getUrlParameter(name) {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get(name);
    }
    
    // 实时验证
    loginPhone.addEventListener('blur', function() {
        if (this.value && !validatePhone(this.value)) {
            showError(this, '请输入正确的手机号');
        } else {
            clearError(this);
        }
    });
    
    registerPhone.addEventListener('blur', function() {
        if (this.value && !validatePhone(this.value)) {
            showError(this, '请输入正确的手机号');
        } else {
            clearError(this);
        }
    });
    
    registerPassword.addEventListener('blur', function() {
        if (this.value && this.value.length < 6) {
            showError(this, '密码至少6位');
        } else {
            clearError(this);
        }
    });
    
    confirmPassword.addEventListener('blur', function() {
        if (this.value && this.value !== registerPassword.value) {
            showError(this, '两次输入的密码不一致');
        } else {
            clearError(this);
        }
    });
    
    verificationCode.addEventListener('blur', function() {
        if (!this.value) {
            showError(this, '请输入验证码');
        } else {
            clearError(this);
        }
    });
    
    // 检查是否已登录
    checkLoginStatus();
});

// 检查登录状态
function checkLoginStatus() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    const loginBtn = document.querySelector('.login-btn');
    
    if (currentUser) {
        loginBtn.textContent = '已登录';
        loginBtn.style.pointerEvents = 'none';
        
        // 添加退出登录功能
        const logoutBtn = document.createElement('a');
        logoutBtn.href = '#';
        logoutBtn.className = 'logout-btn';
        logoutBtn.textContent = '退出登录';
        logoutBtn.style.marginLeft = '10px';
        logoutBtn.style.color = '#e74c3c';
        
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('currentUser');
            alert('已退出登录');
            window.location.reload();
        });
        
        loginBtn.parentNode.appendChild(logoutBtn);
    }
}