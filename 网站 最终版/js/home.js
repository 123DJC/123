// 体育之窗首页交互功能
document.addEventListener('DOMContentLoaded', function() {
    // 主题切换功能
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            document.body.classList.toggle('dark-theme');
            const icon = this.querySelector('i');
            if (document.body.classList.contains('dark-theme')) {
                icon.classList.remove('fa-palette');
                icon.classList.add('fa-sun');
                this.innerHTML = '<i class="fas fa-sun"></i> 亮色';
            } else {
                icon.classList.remove('fa-sun');
                icon.classList.add('fa-palette');
                this.innerHTML = '<i class="fas fa-palette"></i> 主题';
            }
        });
    }

    // 抛物体运动模拟
    const parabolaCanvas = document.getElementById('parabolaCanvas');
    if (parabolaCanvas) {
        const ctx = parabolaCanvas.getContext('2d');
        const velocitySlider = document.getElementById('velocitySlider');
        const angleSlider = document.getElementById('angleSlider');
        const velocityValue = document.getElementById('velocityValue');
        const angleValue = document.getElementById('angleValue');
        const launchBtn = document.getElementById('launchProjectile');
        
        function drawParabola(v0, angle) {
            ctx.clearRect(0, 0, parabolaCanvas.width, parabolaCanvas.height);
            
            // 绘制坐标轴
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(20, 180);
            ctx.lineTo(380, 180);
            ctx.moveTo(20, 20);
            ctx.lineTo(20, 180);
            ctx.stroke();
            
            // 绘制网格
            ctx.strokeStyle = '#e2e8f0';
            ctx.lineWidth = 0.5;
            for (let i = 0; i <= 8; i++) {
                ctx.beginPath();
                ctx.moveTo(20 + i * 45, 20);
                ctx.lineTo(20 + i * 45, 180);
                ctx.stroke();
                
                ctx.beginPath();
                ctx.moveTo(20, 20 + i * 20);
                ctx.lineTo(380, 20 + i * 20);
                ctx.stroke();
            }
            
            // 计算抛物线
            const g = 9.8;
            const angleRad = angle * Math.PI / 180;
            const v0x = v0 * Math.cos(angleRad);
            const v0y = v0 * Math.sin(angleRad);
            const flightTime = (2 * v0y) / g;
            const maxHeight = (v0y * v0y) / (2 * g);
            const range = v0x * flightTime;
            
            // 绘制抛物线
            ctx.strokeStyle = '#3b82f6';
            ctx.lineWidth = 3;
            ctx.beginPath();
            
            const scaleX = 350 / range;
            const scaleY = 150 / maxHeight;
            
            for (let t = 0; t <= flightTime; t += 0.1) {
                const x = v0x * t;
                const y = v0y * t - 0.5 * g * t * t;
                
                const canvasX = 20 + x * scaleX;
                const canvasY = 180 - y * scaleY;
                
                if (t === 0) {
                    ctx.moveTo(canvasX, canvasY);
                } else {
                    ctx.lineTo(canvasX, canvasY);
                }
            }
            ctx.stroke();
            
            // 绘制起点和终点
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.arc(20, 180, 5, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = '#10b981';
            ctx.beginPath();
            ctx.arc(20 + range * scaleX, 180, 5, 0, Math.PI * 2);
            ctx.fill();
            
            // 显示数据
            ctx.fillStyle = '#475569';
            ctx.font = '12px Arial';
            ctx.fillText(`初速度: ${v0} m/s`, 30, 30);
            ctx.fillText(`角度: ${angle}°`, 30, 45);
            ctx.fillText(`射程: ${range.toFixed(1)} m`, 30, 60);
            ctx.fillText(`最大高度: ${maxHeight.toFixed(1)} m`, 30, 75);
        }
        
        // 初始绘制
        drawParabola(20, 45);
        
        // 滑块事件
        velocitySlider.addEventListener('input', function() {
            velocityValue.textContent = this.value + ' m/s';
            drawParabola(parseInt(this.value), parseInt(angleSlider.value));
        });
        
        angleSlider.addEventListener('input', function() {
            angleValue.textContent = this.value + '°';
            drawParabola(parseInt(velocitySlider.value), parseInt(this.value));
        });
        
        // 发射按钮
        launchBtn.addEventListener('click', function() {
            this.disabled = true;
            this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 发射中...';
            
            setTimeout(() => {
                this.disabled = false;
                this.innerHTML = '<i class="fas fa-rocket"></i> 发射模拟';
                drawParabola(parseInt(velocitySlider.value), parseInt(angleSlider.value));
            }, 1000);
        });
    }

    // 旋转力学模拟
    const spinningBall = document.getElementById('spinningBall');
    const spinSlider = document.getElementById('spinSlider');
    const spinValue = document.getElementById('spinValue');
    const axisSelect = document.getElementById('axisSelect');
    const axisValue = document.getElementById('axisValue');
    const startSpinBtn = document.getElementById('startSpin');
    
    if (spinningBall && startSpinBtn) {
        let isSpinning = false;
        
        spinSlider.addEventListener('input', function() {
            const speeds = ['极慢', '慢速', '中慢', '中速', '中快', '快速', '极快', '超快', '光速', '极限'];
            spinValue.textContent = speeds[this.value - 1];
            
            if (isSpinning) {
                spinningBall.style.animationDuration = (11 - this.value) + 's';
            }
        });
        
        axisSelect.addEventListener('change', function() {
            axisValue.textContent = this.options[this.selectedIndex].text;
            
            if (this.value === 'vertical') {
                spinningBall.querySelector('.axis-line').style.transform = 'translate(-50%, -50%) rotate(90deg)';
            } else if (this.value === 'diagonal') {
                spinningBall.querySelector('.axis-line').style.transform = 'translate(-50%, -50%) rotate(45deg)';
            } else {
                spinningBall.querySelector('.axis-line').style.transform = 'translate(-50%, -50%)';
            }
        });
        
        startSpinBtn.addEventListener('click', function() {
            if (!isSpinning) {
                isSpinning = true;
                spinningBall.classList.add('spinning');
                const speed = parseInt(spinSlider.value);
                spinningBall.style.animationDuration = (11 - speed) + 's';
                this.innerHTML = '<i class="fas fa-stop"></i> 停止旋转';
            } else {
                isSpinning = false;
                spinningBall.classList.remove('spinning');
                this.innerHTML = '<i class="fas fa-play"></i> 开始旋转';
            }
        });
    }

    // 动态几何画板
    const geometryCanvas = document.getElementById('geometryCanvas');
    if (geometryCanvas) {
        const ctx = geometryCanvas.getContext('2d');
        let isDrawing = false;
        let currentTool = 'circle';
        let startX, startY;
        
        // 绘制网格背景
        function drawGrid() {
            ctx.strokeStyle = '#e2e8f0';
            ctx.lineWidth = 0.5;
            
            // 垂直线
            for (let x = 0; x <= geometryCanvas.width; x += 20) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, geometryCanvas.height);
                ctx.stroke();
            }
            
            // 水平线
            for (let y = 0; y <= geometryCanvas.height; y += 20) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(geometryCanvas.width, y);
                ctx.stroke();
            }
            
            // 坐标轴
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, geometryCanvas.height / 2);
            ctx.lineTo(geometryCanvas.width, geometryCanvas.height / 2);
            ctx.moveTo(geometryCanvas.width / 2, 0);
            ctx.lineTo(geometryCanvas.width / 2, geometryCanvas.height);
            ctx.stroke();
        }
        
        // 初始绘制网格
        drawGrid();
        
        // 工具按钮事件
        const toolButtons = ['drawCircle', 'drawEllipse', 'drawParabola', 'drawHyperbola'];
        toolButtons.forEach(toolId => {
            const button = document.getElementById(toolId);
            if (button) {
                button.addEventListener('click', function() {
                    toolButtons.forEach(id => {
                        const btn = document.getElementById(id);
                        if (btn) btn.classList.remove('active');
                    });
                    this.classList.add('active');
                    currentTool = toolId.replace('draw', '').toLowerCase();
                });
            }
        });
        
        // 清除画布
        const clearBtn = document.getElementById('clearCanvas');
        if (clearBtn) {
            clearBtn.addEventListener('click', function() {
                ctx.clearRect(0, 0, geometryCanvas.width, geometryCanvas.height);
                drawGrid();
            });
        }
        
        // 鼠标事件
        geometryCanvas.addEventListener('mousedown', function(e) {
            isDrawing = true;
            const rect = geometryCanvas.getBoundingClientRect();
            startX = e.clientX - rect.left;
            startY = e.clientY - rect.top;
        });
        
        geometryCanvas.addEventListener('mousemove', function(e) {
            if (!isDrawing) return;
            
            const rect = geometryCanvas.getBoundingClientRect();
            const currentX = e.clientX - rect.left;
            const currentY = e.clientY - rect.top;
            
            // 清除并重绘
            ctx.clearRect(0, 0, geometryCanvas.width, geometryCanvas.height);
            drawGrid();
            
            // 根据工具绘制
            ctx.strokeStyle = '#3b82f6';
            ctx.lineWidth = 3;
            ctx.setLineDash([]);
            
            switch(currentTool) {
                case 'circle':
                    const radius = Math.sqrt(
                        Math.pow(currentX - startX, 2) + 
                        Math.pow(currentY - startY, 2)
                    ) / 2;
                    const centerX = (startX + currentX) / 2;
                    const centerY = (startY + currentY) / 2;
                    
                    ctx.beginPath();
                    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
                    ctx.stroke();
                    break;
                    
                case 'ellipse':
                    const radiusX = Math.abs(currentX - startX) / 2;
                    const radiusY = Math.abs(currentY - startY) / 2;
                    const centerXE = (startX + currentX) / 2;
                    const centerYE = (startY + currentY) / 2;
                    
                    ctx.beginPath();
                    ctx.ellipse(centerXE, centerYE, radiusX, radiusY, 0, 0, Math.PI * 2);
                    ctx.stroke();
                    break;
                    
                case 'parabola':
                    ctx.setLineDash([5, 5]);
                    ctx.beginPath();
                    const a = (currentY - startY) / Math.pow(currentX - startX, 2);
                    
                    for (let x = -200; x <= 200; x += 5) {
                        const y = a * x * x;
                        const canvasX = startX + x;
                        const canvasY = startY + y;
                        
                        if (x === -200) {
                            ctx.moveTo(canvasX, canvasY);
                        } else {
                            ctx.lineTo(canvasX, canvasY);
                        }
                    }
                    ctx.stroke();
                    break;
                    
                case 'hyperbola':
                    ctx.setLineDash([5, 5]);
                    ctx.beginPath();
                    const aH = Math.abs(currentX - startX) / 20;
                    const bH = Math.abs(currentY - startY) / 20;
                    
                    // 右支
                    for (let x = aH + 0.1; x <= 200; x += 5) {
                        const y = bH * Math.sqrt((x * x) / (aH * aH) - 1);
                        const canvasX = startX + x;
                        const canvasY = startY + y;
                        
                        if (x === aH + 0.1) {
                            ctx.moveTo(canvasX, canvasY);
                        } else {
                            ctx.lineTo(canvasX, canvasY);
                        }
                    }
                    
                    // 左支
                    ctx.moveTo(startX - aH - 0.1, startY);
                    for (let x = -aH - 0.1; x >= -200; x -= 5) {
                        const y = bH * Math.sqrt((x * x) / (aH * aH) - 1);
                        const canvasX = startX + x;
                        const canvasY = startY + y;
                        ctx.lineTo(canvasX, canvasY);
                    }
                    ctx.stroke();
                    break;
            }
        });
        
        geometryCanvas.addEventListener('mouseup', function() {
            isDrawing = false;
        });
        
        geometryCanvas.addEventListener('mouseleave', function() {
            isDrawing = false;
        });
    }

    // 节奏创作器
    const beatCells = document.querySelectorAll('.beat-cell');
    const playCompositionBtn = document.getElementById('playComposition');
    
    if (beatCells.length > 0 && playCompositionBtn) {
        let composition = Array(8).fill(false);
        let isPlaying = false;
        
        beatCells.forEach((cell, index) => {
            cell.addEventListener('click', function() {
                composition[index] = !composition[index];
                this.classList.toggle('active');
            });
        });
        
        playCompositionBtn.addEventListener('click', function() {
            if (isPlaying) return;
            
            isPlaying = true;
            this.disabled = true;
            this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 播放中...';
            
            const activeBeats = composition.filter(beat => beat).length;
            if (activeBeats === 0) {
                alert('请先点击一些格子创建节奏！');
                this.disabled = false;
                this.innerHTML = '<i class="fas fa-play"></i> 播放节奏';
                isPlaying = false;
                return;
            }
            
            let beatCount = 0;
            const interval = setInterval(() => {
                // 重置所有格子
                beatCells.forEach(cell => cell.classList.remove('active'));
                
                // 激活当前拍子的格子
                if (composition[beatCount]) {
                    beatCells[beatCount].classList.add('active');
                    
                    // 播放声音效果
                    playBeatSound(beatCount);
                }
                
                beatCount++;
                
                if (beatCount >= 8) {
                    clearInterval(interval);
                    this.disabled = false;
                    this.innerHTML = '<i class="fas fa-play"></i> 播放节奏';
                    isPlaying = false;
                    beatCells.forEach(cell => cell.classList.remove('active'));
                }
            }, 300);
        });
        
        function playBeatSound(beatIndex) {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            // 根据位置设置不同的音高
            const frequencies = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25];
            oscillator.frequency.value = frequencies[beatIndex];
            
            // 音量包络
            gainNode.gain.setValueAtTime(0, audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
        }
    }

    // 节奏乐器控制
    const beatPatterns = document.querySelectorAll('.beat-pattern');
    beatPatterns.forEach(pattern => {
        pattern.addEventListener('click', function() {
            const isPlaying = this.classList.contains('playing');
            
            // 停止所有其他模式
            beatPatterns.forEach(p => p.classList.remove('playing'));
            
            if (!isPlaying) {
                this.classList.add('playing');
                
                // 2秒后自动停止
                setTimeout(() => {
                    this.classList.remove('playing');
                }, 2000);
            }
        });
    });

    // 哲学思考提示
    const promptBtns = document.querySelectorAll('.prompt-btn');
    const reflectionDisplay = document.getElementById('reflectionText');
    const saveReflectionBtn = document.getElementById('saveReflection');
    
    if (promptBtns.length > 0 && reflectionDisplay) {
        const prompts = {
            balance: {
                title: "平衡与失衡",
                question: "在运动中，平衡与失衡如何交替出现？完美的平衡是静止的，而运动往往产生于失衡之中..."
            },
            flow: {
                title: "心流状态",
                question: "描述一次你完全沉浸在运动中的体验。时间如何变化？自我意识如何消失？..."
            },
            presence: {
                title: "临在当下",
                question: "运动如何让我们更深刻地感受当下？身体的感知如何超越思维的喧嚣？..."
            },
            connection: {
                title: "身心连接",
                question: "运动中的身心对话是怎样的？身体在'说'什么？心灵在'听'什么？..."
            }
        };
        
        promptBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                const prompt = this.dataset.prompt;
                
                // 移除其他按钮的激活状态
                promptBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                
                // 更新显示
                if (prompts[prompt]) {
                    reflectionDisplay.innerHTML = `
                        <h4>${prompts[prompt].title}</h4>
                        <p>${prompts[prompt].question}</p>
                        <div contenteditable="true" style="margin-top: 15px; min-height: 80px; padding: 10px; background: rgba(255,255,255,0.5); border-radius: 8px;">
                            在这里写下你的思考...
                        </div>
                    `;
                }
            });
        });
        
        // 默认激活第一个提示
        if (promptBtns[0]) {
            promptBtns[0].click();
        }
        
        // 保存思考
        if (saveReflectionBtn) {
            saveReflectionBtn.addEventListener('click', function() {
                const editable = reflectionDisplay.querySelector('[contenteditable="true"]');
                if (editable && editable.textContent.trim() !== '在这里写下你的思考...') {
                    const thought = editable.textContent.trim();
                    alert('思考已保存到本地存储！\n\n' + thought);
                    localStorage.setItem('lastReflection', thought);
                    
                    // 添加视觉反馈
                    this.innerHTML = '<i class="fas fa-check"></i> 已保存';
                    this.style.background = '#10b981';
                    
                    setTimeout(() => {
                        this.innerHTML = '<i class="fas fa-bookmark"></i> 保存思考';
                        this.style.background = '';
                    }, 2000);
                } else {
                    alert('请先写下你的思考！');
                }
            });
        }
    }

    // 创意运动实验
    const ideaBtns = document.querySelectorAll('.btn-idea');
    const runSimulationBtn = document.getElementById('runSimulation');
    const simulationBall = document.querySelector('.simulation-ball');
    const simulationTrajectory = document.querySelector('.simulation-trajectory');
    
    if (ideaBtns.length > 0) {
        ideaBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                const idea = this.dataset.idea;
                let description = '';
                
                switch(idea) {
                    case 'robot':
                        description = "🤖 机器人体操概念\n\n" +
                        "• 完全精确的几何线条\n" +
                        "• 超越人类关节限制的动作\n" +
                        "• 同步化的群体表演\n" +
                        "• 可编程的动作序列\n" +
                        "• 与音乐的数字同步\n\n" +
                        "这提出了关于'完美'的定义问题：是人类的极限突破，还是机械的绝对精确？";
                        break;
                    case 'zerog':
                        description = "🚀 零重力篮球想象\n\n" +
                        "• 球永远不会'落地'\n" +
                        "• 抛物线变成直线\n" +
                        "• '灌篮'需要重新定义\n" +
                        "• 球员可以在三维空间移动\n" +
                        "• 比赛时间可能无限延长\n\n" +
                        "这改变了我们对运动空间的基本认知。";
                        break;
                    case 'slowmo':
                        description = "⏳ 慢动作足球观察\n\n" +
                        "• 看到空气的阻力效果\n" +
                        "• 观察肌肉纤维的细微颤动\n" +
                        "• 决策过程的漫长展现\n" +
                        "• 球在空中的旋转细节\n" +
                        "• 表情和情绪的微妙变化\n\n" +
                        "慢镜头揭示了运动中隐藏的诗意。";
                        break;
                }
                
                if (description) {
                    const modal = createIdeaModal(description);
                    document.body.appendChild(modal);
                }
            });
        });
        
        function createIdeaModal(content) {
            const modal = document.createElement('div');
            modal.className = 'idea-modal';
            modal.innerHTML = `
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>创意探索</h3>
                        <button class="close-modal">&times;</button>
                    </div>
                    <div class="modal-body">
                        <p>${content.replace(/\n/g, '<br>')}</p>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-primary" id="createArtwork">创作艺术作品</button>
                        <button class="btn btn-outline" id="shareIdea">分享想法</button>
                    </div>
                </div>
            `;
            
            // 添加样式
            const style = document.createElement('style');
            style.textContent = `
                .idea-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.5);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1000;
                    backdrop-filter: blur(5px);
                }
                .idea-modal .modal-content {
                    background: white;
                    border-radius: var(--radius-xl);
                    box-shadow: var(--shadow-2xl);
                    max-width: 500px;
                    width: 90%;
                    max-height: 80vh;
                    overflow-y: auto;
                }
                .modal-header {
                    padding: 25px 30px 20px;
                    border-bottom: 2px solid var(--light-gray);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .modal-header h3 {
                    font-size: 24px;
                    font-weight: 700;
                    color: var(--dark-blue);
                    margin: 0;
                }
                .close-modal {
                    background: none;
                    border: none;
                    font-size: 28px;
                    color: var(--gray);
                    cursor: pointer;
                    line-height: 1;
                    padding: 0;
                    width: 30px;
                    height: 30px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 50%;
                    transition: var(--transition);
                }
                .close-modal:hover {
                    background: var(--light-gray);
                    color: var(--dark-blue);
                }
                .modal-body {
                    padding: 30px;
                    color: var(--gray);
                    line-height: 1.7;
                    font-size: 16px;
                }
                .modal-footer {
                    padding: 20px 30px 30px;
                    border-top: 2px solid var(--light-gray);
                    display: flex;
                    gap: 15px;
                }
                .modal-footer button {
                    flex: 1;
                }
            `;
            document.head.appendChild(style);
            
            // 关闭功能
            modal.querySelector('.close-modal').addEventListener('click', () => {
                document.body.removeChild(modal);
                document.head.removeChild(style);
            });
            
            // 点击外部关闭
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    document.body.removeChild(modal);
                    document.head.removeChild(style);
                }
            });
            
            // 按钮功能
            modal.querySelector('#createArtwork').addEventListener('click', () => {
                alert('艺术作品创作功能开发中...');
            });
            
            modal.querySelector('#shareIdea').addEventListener('click', () => {
                alert('想法已复制到剪贴板！');
            });
            
            return modal;
        }
    }
    
    // 创意工作坊模拟
    if (runSimulationBtn && simulationBall && simulationTrajectory) {
        const sportTypeSelect = document.getElementById('sportType');
        const physicsRuleSelect = document.getElementById('physicsRule');
        const environmentSelect = document.getElementById('environment');
        
        runSimulationBtn.addEventListener('click', function() {
            const sport = sportTypeSelect.value;
            const physics = physicsRuleSelect.value;
            const environment = environmentSelect.value;
            
            // 重置动画
            simulationBall.style.animation = 'none';
            simulationTrajectory.style.animation = 'none';
            
            // 根据设置调整动画
            let animationProps = {
                duration: '2s',
                timing: 'ease-in-out',
                height: '100px'
            };
            
            switch(physics) {
                case 'lowgravity':
                    animationProps.duration = '3s';
                    animationProps.height = '200px';
                    break;
                case 'nogravity':
                    animationProps.duration = '1s';
                    animationProps.height = '0px';
                    simulationBall.style.animation = `float 4s ease-in-out infinite`;
                    break;
                case 'highfriction':
                    animationProps.duration = '1s';
                    animationProps.height = '50px';
                    break;
                case 'nofriction':
                    animationProps.duration = '5s';
                    animationProps.height = '150px';
                    break;
            }
            
            switch(environment) {
                case 'water':
                    animationProps.duration = '4s';
                    animationProps.timing = 'linear';
                    break;
                case 'space':
                    simulationBall.style.animation = `rotate 10s linear infinite`;
                    break;
                case 'slowmo':
                    animationProps.duration = '10s';
                    break;
                case 'fastforward':
                    animationProps.duration = '0.5s';
                    break;
            }
            
            // 应用动画（如果不是特殊情况）
            if (physics !== 'nogravity' && environment !== 'space') {
                simulationBall.style.animation = 
                    `bounce ${animationProps.duration} ${animationProps.timing} infinite`;
                simulationBall.style.setProperty('--bounce-height', animationProps.height);
            }
            
            // 显示模拟信息
            this.innerHTML = '<i class="fas fa-check"></i> 模拟运行中';
            this.disabled = true;
            
            setTimeout(() => {
                this.innerHTML = '<i class="fas fa-play"></i> 运行模拟';
                this.disabled = false;
            }, 3000);
        });
        
        // 添加CSS变量支持
        const style = document.createElement('style');
        style.textContent = `
            @keyframes float {
                0%, 100% { transform: translate(0, 0) rotate(0deg); }
                25% { transform: translate(100px, -50px) rotate(90deg); }
                50% { transform: translate(200px, 0) rotate(180deg); }
                75% { transform: translate(100px, 50px) rotate(270deg); }
            }
            @keyframes rotate {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
        `;
        document.head.appendChild(style);
    }

    // 主题暗色模式
    const darkThemeStyle = document.createElement('style');
    darkThemeStyle.id = 'dark-theme';
    darkThemeStyle.textContent = `
        body.dark-theme {
            --primary-blue: #1e40af;
            --secondary-blue: #2563eb;
            --light-blue: #1e293b;
            --dark-blue: #f1f5f9;
            --white: #0f172a;
            --gray: #94a3b8;
            --light-gray: #334155;
        }
        
        body.dark-theme .hero-animated {
            background: linear-gradient(135deg, 
                rgba(15, 23, 42, 0.9) 0%,
                rgba(30, 64, 175, 0.85) 50%,
                rgba(37, 99, 235, 0.8) 100%);
        }
        
        body.dark-theme .section {
            background: #0f172a;
        }
        
        body.dark-theme footer {
            background: linear-gradient(180deg, #0f172a 0%, #020617 100%);
        }
    `;
    document.head.appendChild(darkThemeStyle);

    // 数字计数器动画
    function animateCounters() {
        const counters = document.querySelectorAll('.stat-number[data-count]');
        const speed = 200;
        
        counters.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-count'));
            const count = parseInt(counter.textContent) || 0;
            const increment = target / speed;
            
            if (count < target) {
                counter.textContent = Math.ceil(count + increment);
                setTimeout(animateCounters, 1);
            } else {
                counter.textContent = target;
            }
        });
    }
    
    // 当计数器进入视口时开始动画
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounters();
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    const heroStats = document.querySelector('.hero-stats');
    if (heroStats) {
        observer.observe(heroStats);
    }

    // 响应式导航
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            this.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
        
        // 点击导航链接后关闭菜单
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    // 平滑滚动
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

    // 搜索功能
    const searchInput = document.querySelector('.search-box input');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const searchTerm = this.value.trim();
                if (searchTerm) {
                    // 创意搜索反馈
                    const responses = [
                        `正在搜索关于"${searchTerm}"的运动哲学...`,
                        `在运动物理学中查找"${searchTerm}"...`,
                        `探索"${searchTerm}"的几何美学...`,
                        `分析"${searchTerm}"的节奏模式...`
                    ];
                    
                    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
                    alert(randomResponse);
                    
                    this.value = '';
                    this.blur();
                }
            }
        });
    }
});