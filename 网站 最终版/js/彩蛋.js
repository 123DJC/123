// 等待页面加载完成
document.addEventListener('DOMContentLoaded', function() {
    // 获取按钮和计数器元素
    const giveupBtn = document.getElementById('giveup-btn');
    const clickCountElement = document.getElementById('click-count');
    const enlargeWords = document.querySelectorAll('.enlarge-word');
    const shrinkWords = document.querySelectorAll('.shrink-word');
    
    // 初始化点击次数
    let clickCount = 0;
    
    // 为"选择放弃"按钮添加点击事件
    giveupBtn.addEventListener('click', function() {
        // 增加点击次数
        clickCount++;
        clickCountElement.textContent = clickCount;
        
        // 更新按钮文字效果
        updateTextEffect();
        
        // 添加按钮点击动画
        this.classList.add('clicked');
        setTimeout(() => {
            this.classList.remove('clicked');
        }, 300);
        
        // 显示提示信息
        showClickMessage(clickCount);
    });
    
    // 更新文字放大缩小效果
    function updateTextEffect() {
        // 每次点击时交换放大和缩小的文字
        enlargeWords.forEach(word => {
            // 随机放大倍数（1.2倍到1.8倍）
            const scale = 1.2 + (Math.random() * 0.6);
            word.style.transform = `scale(${scale})`;
            word.style.color = getRandomColor();
            word.style.fontWeight = '700';
            
            // 1秒后恢复
            setTimeout(() => {
                word.style.transform = 'scale(1)';
                word.style.color = '';
                word.style.fontWeight = '';
            }, 1000);
        });
        
        shrinkWords.forEach(word => {
            // 随机缩小倍数（0.5倍到0.8倍）
            const scale = 0.5 + (Math.random() * 0.3);
            word.style.transform = `scale(${scale})`;
            word.style.color = '#999';
            word.style.fontWeight = '300';
            
            // 1秒后恢复
            setTimeout(() => {
                word.style.transform = 'scale(1)';
                word.style.color = '';
                word.style.fontWeight = '';
            }, 1000);
        });
        
        // 每次点击后交换"放大"和"缩小"的类
        const textEffect = document.querySelector('.text-effect');
        const allSpans = textEffect.querySelectorAll('span');
        
        allSpans.forEach(span => {
            if (span.classList.contains('enlarge-word')) {
                span.classList.remove('enlarge-word');
                span.classList.add('shrink-word');
            } else if (span.classList.contains('shrink-word')) {
                span.classList.remove('shrink-word');
                span.classList.add('enlarge-word');
            }
        });
    }
    
    // 根据点击次数显示不同的消息
    function showClickMessage(count) {
        const messages = [
            "你真的不考虑留下吗？",
            "再考虑一下吧...",
            "我们还有很多精彩内容呢！",
            "别走嘛，我们改进了很多功能哦",
            "这是最后一次请求了...",
            "好吧，如果你真的坚持要离开..."
        ];
        
        // 创建一个临时消息元素
        let messageElement = document.querySelector('.temp-message');
        if (!messageElement) {
            messageElement = document.createElement('div');
            messageElement.className = 'temp-message';
            messageElement.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background-color: #ffeb3b;
                color: #333;
                padding: 15px 20px;
                border-radius: 10px;
                box-shadow: 0 5px 15px rgba(0,0,0,0.2);
                z-index: 1000;
                font-weight: 600;
                animation: slideIn 0.5s ease;
            `;
            document.body.appendChild(messageElement);
            
            // 添加CSS动画
            const style = document.createElement('style');
            style.textContent = `
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes fadeOut {
                    from { opacity: 1; }
                    to { opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
        
        // 显示消息
        const messageIndex = Math.min(count - 1, messages.length - 1);
        messageElement.textContent = messages[messageIndex >= 0 ? messageIndex : 0];
        
        // 3秒后淡出
        setTimeout(() => {
            messageElement.style.animation = 'fadeOut 0.5s ease';
            setTimeout(() => {
                messageElement.remove();
            }, 500);
        }, 3000);
    }
    
    // 生成随机颜色
    function getRandomColor() {
        const colors = [
            '#FF5252', '#FF4081', '#E040FB', '#7C4DFF',
            '#536DFE', '#448AFF', '#40C4FF', '#18FFFF',
            '#64FFDA', '#69F0AE', '#B2FF59', '#EEFF41'
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }
    
    // 添加一些初始动画
    setTimeout(() => {
        document.querySelector('.container').style.opacity = '1';
        document.querySelector('.container').style.transform = 'translateY(0)';
    }, 100);
});