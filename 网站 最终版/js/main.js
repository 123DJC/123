// 全局功能
document.addEventListener('DOMContentLoaded', function() {
    // 顶部进度条
    const progressBar = document.getElementById('progressBar');
    const backToTop = document.getElementById('backToTop');
    
    // 滚动进度条
    window.addEventListener('scroll', function() {
        const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (window.pageYOffset / windowHeight) * 100;
        
        if (progressBar) {
            progressBar.style.width = scrolled + '%';
        }
        
        // 显示/隐藏返回顶部按钮
        if (backToTop) {
            if (window.pageYOffset > 300) {
                backToTop.classList.add('visible');
            } else {
                backToTop.classList.remove('visible');
            }
        }
    });
    
    // 返回顶部功能
    if (backToTop) {
        backToTop.addEventListener('click', function() {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
    
    // 平滑滚动到锚点
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            if (href !== '#') {
                e.preventDefault();
                
                const targetId = href.substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    window.scrollTo({
                        top: targetElement.offsetTop - 100,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
    
    // 导航栏滚动效果
    let lastScrollTop = 0;
    const header = document.querySelector('header');
    
    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        if (scrollTop > lastScrollTop && scrollTop > 100) {
            // 向下滚动
            header.style.transform = 'translateY(-100%)';
        } else {
            // 向上滚动
            header.style.transform = 'translateY(0)';
        }
        
        lastScrollTop = scrollTop;
    });
    
    // 搜索功能
    const searchInput = document.querySelector('.search-box input');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const searchTerm = this.value.trim();
                if (searchTerm) {
                    alert(`搜索: ${searchTerm}\n(此为演示功能，实际项目中会调用搜索API)`);
                    this.value = '';
                }
            }
        });
    }
    
    // 登录/注册按钮
    const loginBtn = document.querySelector('.btn-primary .fa-user').closest('.btn');
    if (loginBtn) {
        loginBtn.addEventListener('click', function() {
            const loginModal = document.createElement('div');
            loginModal.className = 'login-modal';
            loginModal.innerHTML = `
                <div class="modal-content">
                    <h3><i class="fas fa-user"></i> 欢迎来到体育世界</h3>
                    <div class="modal-tabs">
                        <button class="tab active" data-tab="login">登录</button>
                        <button class="tab" data-tab="register">注册</button>
                    </div>
                    <div class="modal-body">
                        <div class="tab-content active" id="login">
                            <input type="email" placeholder="邮箱地址">
                            <input type="password" placeholder="密码">
                            <button class="btn btn-primary">登录</button>
                        </div>
                        <div class="tab-content" id="register">
                            <input type="text" placeholder="用户名">
                            <input type="email" placeholder="邮箱地址">
                            <input type="password" placeholder="密码">
                            <input type="password" placeholder="确认密码">
                            <button class="btn btn-primary">注册</button>
                        </div>
                    </div>
                    <button class="close-modal"><i class="fas fa-times"></i></button>
                </div>
            `;
            
            document.body.appendChild(loginModal);
            
            // 添加样式
            const style = document.createElement('style');
            style.textContent = `
                .login-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.5);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1001;
                    backdrop-filter: blur(5px);
                }
                .login-modal .modal-content {
                    background: white;
                    padding: 40px;
                    border-radius: var(--radius-xl);
                    box-shadow: var(--shadow-xl);
                    max-width: 400px;
                    width: 90%;
                    position: relative;
                }
                .login-modal h3 {
                    color: var(--primary-blue);
                    margin-bottom: 30px;
                    text-align: center;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 10px;
                }
                .modal-tabs {
                    display: flex;
                    margin-bottom: 30px;
                    border-bottom: 2px solid var(--light-gray);
                }
                .modal-tabs .tab {
                    flex: 1;
                    padding: 15px;
                    background: none;
                    border: none;
                    font-size: 16px;
                    font-weight: 600;
                    color: var(--gray);
                    cursor: pointer;
                    position: relative;
                }
                .modal-tabs .tab.active {
                    color: var(--primary-blue);
                }
                .modal-tabs .tab.active::after {
                    content: '';
                    position: absolute;
                    bottom: -2px;
                    left: 0;
                    width: 100%;
                    height: 2px;
                    background: var(--primary-blue);
                }
                .modal-body input {
                    width: 100%;
                    padding: 15px;
                    margin-bottom: 15px;
                    border: 2px solid var(--light-gray);
                    border-radius: var(--radius-md);
                    font-size: 16px;
                    transition: var(--transition);
                }
                .modal-body input:focus {
                    outline: none;
                    border-color: var(--secondary-blue);
                }
                .modal-body button {
                    width: 100%;
                    margin-top: 10px;
                }
                .tab-content {
                    display: none;
                }
                .tab-content.active {
                    display: block;
                }
                .close-modal {
                    position: absolute;
                    top: 20px;
                    right: 20px;
                    background: none;
                    border: none;
                    font-size: 20px;
                    color: var(--gray);
                    cursor: pointer;
                    transition: var(--transition);
                }
                .close-modal:hover {
                    color: var(--primary-blue);
                    transform: rotate(90deg);
                }
            `;
            document.head.appendChild(style);
            
            // 标签页切换
            const tabs = loginModal.querySelectorAll('.tab');
            const tabContents = loginModal.querySelectorAll('.tab-content');
            
            tabs.forEach(tab => {
                tab.addEventListener('click', function() {
                    const tabId = this.getAttribute('data-tab');
                    
                    // 切换标签
                    tabs.forEach(t => t.classList.remove('active'));
                    this.classList.add('active');
                    
                    // 切换内容
                    tabContents.forEach(content => {
                        content.classList.remove('active');
                        if (content.id === tabId) {
                            content.classList.add('active');
                        }
                    });
                });
            });
            
            // 关闭模态框
            loginModal.querySelector('.close-modal').addEventListener('click', function() {
                document.body.removeChild(loginModal);
                document.head.removeChild(style);
            });
            
            // 点击模态框外部关闭
            loginModal.addEventListener('click', function(e) {
                if (e.target === this) {
                    document.body.removeChild(loginModal);
                    document.head.removeChild(style);
                }
            });
        });
    }
    
    // 表格行悬停效果增强
    const tableRows = document.querySelectorAll('tbody tr');
    tableRows.forEach(row => {
        row.addEventListener('mouseenter', function() {
            const cells = this.querySelectorAll('td');
            cells.forEach(cell => {
                cell.style.transition = 'all 0.3s ease';
            });
        });
    });
    
    // 运动水平徽章动画
    const levelBadges = document.querySelectorAll('.level-badge');
    levelBadges.forEach(badge => {
        badge.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.1)';
            this.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
        });
        
        badge.addEventListener('mouseleave', function() {
            this.style.transform = '';
            this.style.boxShadow = '';
        });
    });
});