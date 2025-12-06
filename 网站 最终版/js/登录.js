// 登录页面交互
document.addEventListener('DOMContentLoaded', function() {
    // 表单元素
    const loginForm = document.getElementById('loginForm');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const togglePassword = document.getElementById('togglePassword');
    const rememberMe = document.getElementById('rememberMe');
    const submitBtn = document.getElementById('submitBtn');
    
    // 密码显示/隐藏切换
    if (togglePassword) {
        togglePassword.addEventListener('click', function() {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            
            const icon = this.querySelector('i');
            if (type === 'text') {
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
                this.title = '隐藏密码';
            } else {
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
                this.title = '显示密码';
            }
        });
    }
    
    // 邮箱验证
    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    
    // 密码验证
    function validatePassword(password) {
        return password.length >= 8;
    }
    
    // 显示验证结果
    function showValidation(input, isValid, message) {
        const formGroup = input.closest('.form-group');
        const hint = formGroup.querySelector('.form-hint');
        
        input.classList.remove('error', 'success');
        hint.classList.remove('error', 'success');
        
        if (isValid) {
            input.classList.add('success');
            hint.classList.add('success');
            hint.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
        } else {
            input.classList.add('error');
            hint.classList.add('error');
            hint.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
        }
    }
    
    // 实时验证
    emailInput.addEventListener('input', function() {
        const email = this.value.trim();
        if (email === '') {
            showValidation(this, true, '请输入邮箱地址');
        } else if (validateEmail(email)) {
            showValidation(this, true, '邮箱格式正确');
        } else {
            showValidation(this, false, '请输入有效的邮箱地址');
        }
    });
    
    passwordInput.addEventListener('input', function() {
        const password = this.value;
        if (password === '') {
            showValidation(this, true, '请输入密码');
        } else if (validatePassword(password)) {
            showValidation(this, true, '密码格式正确');
        } else {
            showValidation(this, false, '密码长度至少8位');
        }
    });
    
    // 表单提交
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = emailInput.value.trim();
            const password = passwordInput.value;
            
            // 验证表单
            let isValid = true;
            
            if (!validateEmail(email)) {
                showValidation(emailInput, false, '请输入有效的邮箱地址');
                isValid = false;
            }
            
            if (!validatePassword(password)) {
                showValidation(passwordInput, false, '密码长度至少8位');
                isValid = false;
            }
            
            if (!isValid) {
                return;
            }
            
            // 显示加载状态
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 登录中...';
            submitBtn.disabled = true;
            
            // 模拟登录请求
            setTimeout(() => {
                // 保存登录状态
                if (rememberMe.checked) {
                    localStorage.setItem('rememberMe', 'true');
                    localStorage.setItem('userEmail', email);
                } else {
                    localStorage.removeItem('rememberMe');
                    localStorage.removeItem('userEmail');
                }
                
                // 模拟成功登录
                simulateLoginSuccess(email);
                
                // 恢复按钮状态
                setTimeout(() => {
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                }, 2000);
            }, 1500);
        });
    }
    
    // 模拟登录成功
    function simulateLoginSuccess(email) {
        // 显示成功消息
        const successModal = document.createElement('div');
        successModal.className = 'login-success-modal';
        successModal.innerHTML = `
            <div class="modal-content">
                <div class="success-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <h3>登录成功！</h3>
                <p>欢迎回来，${email.split('@')[0]}</p>
                <p>正在跳转到首页...</p>
                <div class="progress-bar">
                    <div class="progress-fill"></div>
                </div>
            </div>
        `;
        
        document.body.appendChild(successModal);
        
        // 添加样式
        const style = document.createElement('style');
        style.textContent = `
            .login-success-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.8);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 1000;
                backdrop-filter: blur(5px);
            }
            
            .login-success-modal .modal-content {
                background: white;
                border-radius: var(--radius-xl);
                padding: 40px;
                text-align: center;
                max-width: 400px;
                width: 90%;
                animation: modalFadeIn 0.3s ease;
            }
            
            @keyframes modalFadeIn {
                from {
                    opacity: 0;
                    transform: scale(0.9);
                }
                to {
                    opacity: 1;
                    transform: scale(1);
                }
            }
            
            .success-icon {
                font-size: 60px;
                color: #10b981;
                margin-bottom: 20px;
            }
            
            .login-success-modal h3 {
                font-size: 24px;
                font-weight: 700;
                color: var(--dark-blue);
                margin-bottom: 10px;
            }
            
            .login-success-modal p {
                color: var(--gray);
                margin-bottom: 20px;
            }
            
            .progress-bar {
                width: 100%;
                height: 6px;
                background: var(--light-gray);
                border-radius: 3px;
                overflow: hidden;
                margin-top: 20px;
            }
            
            .progress-fill {
                height: 100%;
                background: linear-gradient(90deg, #10b981, #34d399);
                border-radius: 3px;
                animation: progressFill 2s linear forwards;
            }
            
            @keyframes progressFill {
                0% {
                    width: 0%;
                }
                100% {
                    width: 100%;
                }
            }
        `;
        document.head.appendChild(style);
        
        // 2秒后跳转到首页
        setTimeout(() => {
            window.location.href = '../index.html';
        }, 2000);
    }
    
    // 社交登录按钮
    document.querySelectorAll('.btn-social').forEach(button => {
        button.addEventListener('click', function() {
            const socialType = this.classList.contains('btn-google') ? 'Google' : '微信';
            const originalText = this.innerHTML;
            
            this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 连接中...';
            this.disabled = true;
            
            setTimeout(() => {
                alert(`${socialType}登录功能演示\n实际项目中会调用对应的API`);
                this.innerHTML = originalText;
                this.disabled = false;
            }, 1000);
        });
    });
    
    // 加载保存的邮箱（如果设置了记住我）
    if (localStorage.getItem('rememberMe') === 'true') {
        const savedEmail = localStorage.getItem('userEmail');
        if (savedEmail) {
            emailInput.value = savedEmail;
            rememberMe.checked = true;
            emailInput.dispatchEvent(new Event('input'));
        }
    }
    
    // 导航栏交互
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            this.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
        
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
    
    // 顶部进度条
    const progressBar = document.getElementById('progressBar');
    if (progressBar) {
        window.addEventListener('scroll', function() {
            const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const scrolled = (window.pageYOffset / windowHeight) * 100;
            progressBar.style.width = scrolled + '%';
        });
    }
    
    // 返回顶部按钮
    const backToTop = document.getElementById('backToTop');
    if (backToTop) {
        window.addEventListener('scroll', function() {
            if (window.pageYOffset > 300) {
                backToTop.classList.add('visible');
            } else {
                backToTop.classList.remove('visible');
            }
        });
        
        backToTop.addEventListener('click', function() {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
    
    // 表格行悬停效果
    const tableRows = document.querySelectorAll('tbody tr');
    tableRows.forEach(row => {
        row.addEventListener('mouseenter', function() {
            this.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
        });
        
        row.addEventListener('mouseleave', function() {
            this.style.backgroundColor = '';
        });
    });
});