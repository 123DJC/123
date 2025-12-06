// ===== 飞行模拟器功能 =====
const shuttleCanvas = document.getElementById('shuttleCanvas');
const ctx = shuttleCanvas.getContext('2d');
let shuttlePosition = { x: 100, y: 200 };
let isFlying = false;
let animationId = null;

// 获取控制元素
const angleControl = document.getElementById('angleControl');
const powerControl = document.getElementById('powerControl');
const angleValue = document.getElementById('angleValue');
const powerValue = document.getElementById('powerValue');
const spinButtons = document.querySelectorAll('.spin-btn');
const launchButton = document.getElementById('launchShuttle');
const maxHeightElement = document.getElementById('maxHeight');
const distanceElement = document.getElementById('distance');
const flightTimeElement = document.getElementById('flightTime');

let currentSpin = 'flat';

// 更新控制显示
angleControl.addEventListener('input', function() {
    angleValue.textContent = `${this.value}°`;
});

powerControl.addEventListener('input', function() {
    powerValue.textContent = `${this.value}%`;
});

// 旋转类型选择
spinButtons.forEach(btn => {
    btn.addEventListener('click', function() {
        spinButtons.forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        currentSpin = this.dataset.spin;
    });
});

// 绘制羽毛球
function drawShuttle(x, y, rotation = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation * Math.PI / 180);
    
    // 绘制羽毛球
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    
    // 绘制羽毛
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 16; i++) {
        const angle = (i * 22.5) * Math.PI / 180;
        const featherX = Math.cos(angle) * 30;
        const featherY = Math.sin(angle) * 30;
        
        ctx.beginPath();
        ctx.ellipse(featherX, featherY, 25, 8, angle, 0, Math.PI * 2);
        ctx.fill();
    }
    
    ctx.restore();
}

// 绘制轨迹
function drawTrajectory(points) {
    if (points.length < 2) return;
    
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.7)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    
    for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
}

// 计算轨迹
function calculateTrajectory(angle, power, spin) {
    const angleRad = angle * Math.PI / 180;
    const velocity = power * 0.3;
    
    const g = 9.8; // 重力加速度
    const timeStep = 0.05;
    const points = [];
    
    let x = 100;
    let y = 200;
    let vx = velocity * Math.cos(angleRad);
    let vy = -velocity * Math.sin(angleRad);
    
    // 根据旋转类型调整
    let spinEffect = 0;
    switch(spin) {
        case 'topspin':
            spinEffect = -0.1;
            break;
        case 'slice':
            spinEffect = 0.1;
            break;
        default:
            spinEffect = 0;
    }
    
    let maxY = y;
    let totalTime = 0;
    
    while (y < 400 && x < 800) {
        points.push({ x, y });
        
        // 更新速度
        vx += spinEffect;
        vy += g * timeStep;
        
        // 更新位置
        x += vx * timeStep;
        y += vy * timeStep;
        
        // 更新最大高度
        if (y < maxY) maxY = y;
        
        totalTime += timeStep;
        
        // 边界检查
        if (x < 0 || x > 800 || y > 400) break;
    }
    
    return {
        points,
        maxHeight: (200 - maxY) * 0.01, // 转换为米
        distance: (x - 100) * 0.01, // 转换为米
        flightTime: totalTime
    };
}

// 发射羽毛球
launchButton.addEventListener('click', function() {
    if (isFlying) return;
    
    isFlying = true;
    const angle = parseInt(angleControl.value);
    const power = parseInt(powerControl.value);
    
    // 清除画布
    ctx.clearRect(0, 0, shuttleCanvas.width, shuttleCanvas.height);
    
    // 计算轨迹
    const trajectory = calculateTrajectory(angle, power, currentSpin);
    
    // 更新数据显示
    maxHeightElement.textContent = trajectory.maxHeight.toFixed(1);
    distanceElement.textContent = trajectory.distance.toFixed(1);
    flightTimeElement.textContent = trajectory.flightTime.toFixed(2);
    
    // 绘制轨迹
    drawTrajectory(trajectory.points);
    
    // 动画飞行
    let pointIndex = 0;
    
    function animate() {
        if (pointIndex >= trajectory.points.length) {
            isFlying = false;
            return;
        }
        
        const point = trajectory.points[pointIndex];
        
        // 清除羽毛球区域
        ctx.clearRect(point.x - 50, point.y - 50, 100, 100);
        
        // 重绘轨迹
        drawTrajectory(trajectory.points.slice(0, pointIndex + 1));
        
        // 计算旋转角度
        const rotation = pointIndex * 10;
        
        // 绘制羽毛球
        drawShuttle(point.x, point.y, rotation);
        
        pointIndex++;
        animationId = requestAnimationFrame(animate);
    }
    
    animate();
});

// 初始化绘制
drawShuttle(shuttlePosition.x, shuttlePosition.y);

// ===== 声音博物馆功能 =====
class SoundManager {
    constructor() {
        this.sounds = {
            smash: this.createSmashSound(),
            net: this.createNetSound(),
            rally: this.createRallySound(),
            crowd: this.createCrowdSound()
        };
        
        this.volumes = {
            smash: 0.5,
            net: 0.5,
            rally: 0.5,
            crowd: 0.5
        };
        
        this.audioContext = null;
        this.isPlaying = {};
        
        this.initSoundCards();
        this.initMixer();
    }
    
    createSmashSound() {
        return {
            play: (volume = 1) => this.playImpactSound(1000, 0.1, volume)
        };
    }
    
    createNetSound() {
        return {
            play: (volume = 1) => this.playSoftSound(300, 0.3, volume)
        };
    }
    
    createRallySound() {
        return {
            play: (volume = 1) => this.playRallySequence(volume)
        };
    }
    
    createCrowdSound() {
        return {
            play: (volume = 1) => this.playCrowdNoise(volume)
        };
    }
    
    initAudioContext() {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
    }
    
    playImpactSound(freq, duration, volume) {
        this.initAudioContext();
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.setValueAtTime(freq, this.audioContext.currentTime);
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(volume * this.volumes.smash, this.audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }
    
    playSoftSound(freq, duration, volume) {
        this.initAudioContext();
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.setValueAtTime(freq, this.audioContext.currentTime);
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(volume * this.volumes.net * 0.3, this.audioContext.currentTime + 0.1);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }
    
    playRallySequence(volume) {
        this.initAudioContext();
        const times = [0, 0.3, 0.6, 0.9, 1.2];
        
        times.forEach(time => {
            setTimeout(() => {
                this.playImpactSound(800 + Math.random() * 400, 0.08, volume * this.volumes.rally);
            }, time * 1000);
        });
    }
    
    playCrowdNoise(volume) {
        this.initAudioContext();
        
        // 创建多个振荡器模拟人群声音
        for (let i = 0; i < 5; i++) {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(200 + Math.random() * 300, this.audioContext.currentTime);
            oscillator.type = 'sawtooth';
            
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(volume * this.volumes.crowd * 0.2, this.audioContext.currentTime + 0.5);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 2);
            
            oscillator.start(this.audioContext.currentTime + Math.random() * 0.1);
            oscillator.stop(this.audioContext.currentTime + 2);
        }
    }
    
    initSoundCards() {
        const soundCards = document.querySelectorAll('.sound-card');
        const playButtons = document.querySelectorAll('.play-sound-btn');
        
        soundCards.forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.closest('.play-sound-btn')) return;
                
                const soundType = card.dataset.sound;
                const button = card.querySelector('.play-sound-btn');
                
                // 播放声音
                this.sounds[soundType].play(1);
                
                // 添加播放效果
                card.classList.add('playing');
                button.innerHTML = '<i class="fas fa-volume-up"></i> 播放中';
                button.classList.add('playing');
                
                setTimeout(() => {
                    card.classList.remove('playing');
                    button.innerHTML = '<i class="fas fa-play"></i> 播放声音';
                    button.classList.remove('playing');
                }, 2000);
            });
        });
    }
    
    initMixer() {
        const volumeSliders = document.querySelectorAll('.volume-slider');
        const volumeValues = document.querySelectorAll('.volume-value');
        const mixButton = document.getElementById('mixSounds');
        
        // 更新音量显示
        volumeSliders.forEach((slider, index) => {
            slider.addEventListener('input', function() {
                const soundType = this.dataset.sound;
                const value = parseInt(this.value);
                
                // 更新显示
                volumeValues[index].textContent = `${value}%`;
                
                // 更新音量
                this.volumes[soundType] = value / 100;
            });
        });
        
        // 混合播放
        mixButton.addEventListener('click', () => {
            this.initAudioContext();
            
            // 播放所有声音
            Object.keys(this.sounds).forEach(soundType => {
                this.sounds[soundType].play(1);
            });
            
            // 添加按钮效果
            mixButton.innerHTML = '<i class="fas fa-volume-up"></i> 播放中';
            mixButton.classList.add('playing');
            
            setTimeout(() => {
                mixButton.innerHTML = '<i class="fas fa-volume-up"></i> 混合播放';
                mixButton.classList.remove('playing');
            }, 2000);
        });
    }
}

// 初始化声音管理器
const soundManager = new SoundManager();

// ===== 光影艺术功能 =====
class LightArt {
    constructor() {
        this.canvas = document.getElementById('lightCanvas');
        this.points = [];
        this.isDrawing = false;
        this.currentPreset = 'default';
        this.presetColors = {
            default: ['#3b82f6', '#60a5fa', '#93c5fd'],
            night: ['#1e3a8a', '#3b82f6', '#60a5fa'],
            aurora: ['#22d3ee', '#a855f7', '#ec4899'],
            sunset: ['#f97316', '#f59e0b', '#fbbf24'],
            neon: ['#a855f7', '#ec4899', '#f472b6']
        };
        
        this.init();
    }
    
    init() {
        this.setupCanvas();
        this.initControls();
        this.initPresets();
        this.animate();
    }
    
    setupCanvas() {
        // 设置画布尺寸
        this.canvas.style.width = '100%';
        this.canvas.style.height = '100%';
        this.ctx = this.canvas.getContext('2d');
        
        // 监听窗口大小变化
        window.addEventListener('resize', () => this.resizeCanvas());
        this.resizeCanvas();
    }
    
    resizeCanvas() {
        const rect = this.canvas.parentElement.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
        this.draw();
    }
    
    initControls() {
        const drawButtons = document.querySelectorAll('.light-btn');
        
        drawButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.id;
                
                switch(action) {
                    case 'drawSmash':
                        this.drawSmashTrajectory();
                        break;
                    case 'drawDrop':
                        this.drawDropTrajectory();
                        break;
                    case 'drawRally':
                        this.drawRallyPattern();
                        break;
                    case 'clearCanvas':
                        this.clearCanvas();
                        break;
                }
            });
        });
        
        // 鼠标绘制
        this.canvas.addEventListener('mousedown', (e) => this.startDrawing(e));
        this.canvas.addEventListener('mousemove', (e) => this.draw(e));
        this.canvas.addEventListener('mouseup', () => this.stopDrawing());
        this.canvas.addEventListener('mouseleave', () => this.stopDrawing());
    }
    
    initPresets() {
        const presetButtons = document.querySelectorAll('.apply-preset');
        
        presetButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const preset = btn.parentElement.dataset.preset;
                this.applyPreset(preset);
            });
        });
    }
    
    startDrawing(e) {
        this.isDrawing = true;
        this.points = [];
        this.addPoint(e);
    }
    
    draw(e) {
        if (!this.isDrawing) return;
        this.addPoint(e);
    }
    
    stopDrawing() {
        this.isDrawing = false;
    }
    
    addPoint(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        this.points.push({ x, y, time: Date.now() });
        
        if (this.points.length > 100) {
            this.points.shift();
        }
    }
    
    drawSmashTrajectory() {
        this.points = [];
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        // 创建扣杀轨迹 - 陡峭的抛物线
        for (let i = 0; i < 50; i++) {
            const t = i / 50;
            const x = width * 0.2 + t * width * 0.6;
            const y = height * 0.8 - Math.sin(t * Math.PI) * height * 0.7;
            
            this.points.push({
                x,
                y,
                time: Date.now() + i * 20
            });
        }
    }
    
    drawDropTrajectory() {
        this.points = [];
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        // 创建吊球轨迹 - 平缓的抛物线
        for (let i = 0; i < 40; i++) {
            const t = i / 40;
            const x = width * 0.3 + t * width * 0.4;
            const y = height * 0.3 + Math.pow(t, 2) * height * 0.5;
            
            this.points.push({
                x,
                y,
                time: Date.now() + i * 30
            });
        }
    }
    
    drawRallyPattern() {
        this.points = [];
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        // 创建多拍循环图案
        for (let i = 0; i < 100; i++) {
            const t = i / 100 * Math.PI * 4;
            const x = width * 0.5 + Math.cos(t) * width * 0.4;
            const y = height * 0.5 + Math.sin(t * 2) * height * 0.3;
            
            this.points.push({
                x,
                y,
                time: Date.now() + i * 10
            });
        }
    }
    
    applyPreset(preset) {
        this.currentPreset = preset;
        
        // 根据预设绘制特定图案
        this.clearCanvas();
        
        switch(preset) {
            case 'night':
                this.drawStarPattern();
                break;
            case 'aurora':
                this.drawAuroraPattern();
                break;
            case 'sunset':
                this.drawSunsetPattern();
                break;
            case 'neon':
                this.drawNeonPattern();
                break;
        }
    }
    
    drawStarPattern() {
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        // 绘制星空背景
        for (let i = 0; i < 50; i++) {
            const x = Math.random() * width;
            const y = Math.random() * height;
            const size = Math.random() * 3 + 1;
            
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            this.ctx.beginPath();
            this.ctx.arc(x, y, size, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        // 绘制轨迹
        for (let i = 0; i < 30; i++) {
            const t = i / 30;
            const x = width * 0.3 + t * width * 0.4;
            const y = height * 0.5 + Math.sin(t * Math.PI * 2) * height * 0.2;
            
            this.points.push({
                x,
                y,
                time: Date.now() + i * 30
            });
        }
    }
    
    drawAuroraPattern() {
        // 极光效果
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        for (let wave = 0; wave < 3; wave++) {
            for (let i = 0; i < 40; i++) {
                const t = i / 40;
                const x = width * 0.2 + t * width * 0.6;
                const y = height * 0.3 + 
                          Math.sin(t * Math.PI * 4 + wave) * height * 0.1 +
                          wave * 30;
                
                this.points.push({
                    x,
                    y,
                    time: Date.now() + i * 20 + wave * 10
                });
            }
        }
    }
    
    drawSunsetPattern() {
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        // 绘制太阳
        this.ctx.fillStyle = 'rgba(249, 115, 22, 0.3)';
        this.ctx.beginPath();
        this.ctx.arc(width * 0.8, height * 0.2, 40, 0, Math.PI * 2);
        this.ctx.fill();
        
        // 绘制光线
        for (let i = 0; i < 20; i++) {
            const angle = (i / 20) * Math.PI * 2;
            const length = 100;
            
            const startX = width * 0.8;
            const startY = height * 0.2;
            const endX = startX + Math.cos(angle) * length;
            const endY = startY + Math.sin(angle) * length;
            
            this.points.push({
                x: startX,
                y: startY,
                time: Date.now()
            });
            
            this.points.push({
                x: endX,
                y: endY,
                time: Date.now() + 1000
            });
        }
    }
    
    drawNeonPattern() {
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        // 霓虹灯轨迹
        for (let i = 0; i < 80; i++) {
            const t = i / 80;
            const x = width * 0.5 + Math.cos(t * Math.PI * 6) * width * 0.4;
            const y = height * 0.5 + Math.sin(t * Math.PI * 8) * height * 0.3;
            
            this.points.push({
                x,
                y,
                time: Date.now() + i * 15
            });
        }
    }
    
    clearCanvas() {
        this.points = [];
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        const colors = this.presetColors[this.currentPreset];
        const now = Date.now();
        
        // 绘制所有点
        for (let i = 0; i < this.points.length; i++) {
            const point = this.points[i];
            const age = now - point.time;
            
            // 点的生命周期（5秒）
            if (age > 5000) {
                this.points.splice(i, 1);
                i--;
                continue;
            }
            
            // 计算透明度
            const alpha = 1 - age / 5000;
            
            // 根据位置选择颜色
            const colorIndex = Math.floor((point.x / this.canvas.width) * colors.length) % colors.length;
            const color = colors[colorIndex];
            
            // 绘制点
            this.ctx.beginPath();
            this.ctx.arc(point.x, point.y, 3, 0, Math.PI * 2);
            this.ctx.fillStyle = color.replace(')', `, ${alpha})`).replace('rgb', 'rgba');
            this.ctx.fill();
            
            // 绘制拖尾
            if (i > 0) {
                const prevPoint = this.points[i - 1];
                
                // 创建渐变
                const gradient = this.ctx.createLinearGradient(
                    prevPoint.x, prevPoint.y,
                    point.x, point.y
                );
                
                gradient.addColorStop(0, color.replace(')', `, ${alpha * 0.8})`).replace('rgb', 'rgba'));
                gradient.addColorStop(1, color.replace(')', `, ${alpha * 0.2})`).replace('rgb', 'rgba'));
                
                this.ctx.strokeStyle = gradient;
                this.ctx.lineWidth = 2;
                this.ctx.lineCap = 'round';
                
                this.ctx.beginPath();
                this.ctx.moveTo(prevPoint.x, prevPoint.y);
                this.ctx.lineTo(point.x, point.y);
                this.ctx.stroke();
            }
        }
    }
    
    animate() {
        this.draw();
        requestAnimationFrame(() => this.animate());
    }
}

// 初始化光影艺术
const lightArt = new LightArt();

// ===== 动力学实验室功能 =====
class DynamicsLab {
    constructor() {
        this.shuttleModel = document.getElementById('shuttleModel');
        this.windSpeedSlider = document.getElementById('windSpeed');
        this.shuttleAngleSlider = document.getElementById('shuttleAngle');
        this.windSpeedValue = document.getElementById('windSpeedValue');
        this.shuttleAngleValue = document.getElementById('shuttleAngleValue');
        this.windFlow = document.querySelector('.wind-flow');
        
        this.dragCoefficientElement = document.getElementById('dragCoefficient');
        this.liftEffectElement = document.getElementById('liftEffect');
        this.stabilityIndexElement = document.getElementById('stabilityIndex');
        this.spinInfluenceElement = document.getElementById('spinInfluence');
        
        this.graphBars = document.querySelectorAll('.graph-bar');
        
        this.windSpeed = 5;
        this.shuttleAngle = 45;
        this.isWindOn = false;
        
        this.init();
    }
    
    init() {
        // 滑块事件监听
        this.windSpeedSlider.addEventListener('input', () => this.updateWindSpeed());
        this.shuttleAngleSlider.addEventListener('input', () => this.updateShuttleAngle());
        
        // 按钮事件监听
        document.getElementById('startWind').addEventListener('click', () => this.toggleWind());
        document.getElementById('resetExperiment').addEventListener('click', () => this.resetExperiment());
        
        // 初始化显示
        this.updateDisplay();
    }
    
    updateWindSpeed() {
        this.windSpeed = parseInt(this.windSpeedSlider.value);
        this.windSpeedValue.textContent = `${this.windSpeed} m/s`;
        
        // 更新风洞动画速度
        this.windFlow.style.animationDuration = `${5 - this.windSpeed * 0.2}s`;
        
        this.calculateAndUpdate();
    }
    
    updateShuttleAngle() {
        this.shuttleAngle = parseInt(this.shuttleAngleSlider.value);
        this.shuttleAngleValue.textContent = `${this.shuttleAngle}°`;
        
        // 更新羽毛球角度
        this.shuttleModel.style.transform = `translate(-50%, -50%) rotate(${this.shuttleAngle}deg)`;
        
        this.calculateAndUpdate();
    }
    
    calculateAndUpdate() {
        // 计算空气阻力系数
        const dragCoefficient = 0.47 + Math.sin(this.shuttleAngle * Math.PI / 180) * 0.3;
        this.dragCoefficientElement.textContent = dragCoefficient.toFixed(2);
        
        // 计算升力效果
        const liftEffect = Math.sin(this.shuttleAngle * Math.PI / 180) * 100;
        let liftText = '弱';
        if (liftEffect > 30) liftText = '中等';
        if (liftEffect > 60) liftText = '强';
        this.liftEffectElement.textContent = liftText;
        
        // 计算稳定性指数
        const stability = 8.2 - Math.abs(this.shuttleAngle - 45) * 0.05 + this.windSpeed * 0.02;
        this.stabilityIndexElement.textContent = stability.toFixed(1) + '/10';
        
        // 计算旋转影响
        const spinInfluence = 70 + this.shuttleAngle * 0.3 - this.windSpeed * 2;
        let spinText = '轻微';
        if (spinInfluence > 60) spinText = '中等';
        if (spinInfluence > 70) spinText = '显著';
        this.spinInfluenceElement.textContent = spinText;
        
        // 更新图表
        this.updateGraphs(dragCoefficient, liftEffect, stability, spinInfluence);
        
        // 如果有风，更新羽毛球位置
        if (this.isWindOn) {
            this.applyWindForce();
        }
    }
    
    updateGraphs(drag, lift, stability, spin) {
        // 更新阻力系数图表
        this.graphBars[0].style.width = `${drag * 100}%`;
        
        // 更新升力效果图表
        const liftPercent = lift;
        this.graphBars[1].style.width = `${liftPercent}%`;
        
        // 更新稳定性图表
        const stabilityPercent = stability * 10;
        this.graphBars[2].style.width = `${stabilityPercent}%`;
        
        // 更新旋转影响图表
        const spinPercent = spin;
        this.graphBars[3].style.width = `${spinPercent}%`;
    }
    
    toggleWind() {
        this.isWindOn = !this.isWindOn;
        const button = document.getElementById('startWind');
        
        if (this.isWindOn) {
            this.windFlow.style.animationPlayState = 'running';
            button.innerHTML = '<i class="fas fa-stop"></i> 停止风洞';
            this.startWindAnimation();
        } else {
            this.windFlow.style.animationPlayState = 'paused';
            button.innerHTML = '<i class="fas fa-wind"></i> 启动风洞';
            this.stopWindAnimation();
        }
    }
    
    startWindAnimation() {
        this.windAnimation = setInterval(() => {
            this.applyWindForce();
        }, 100);
    }
    
    stopWindAnimation() {
        if (this.windAnimation) {
            clearInterval(this.windAnimation);
        }
    }
    
    applyWindForce() {
        // 计算风力对羽毛球的影响
        const windForce = this.windSpeed * 0.1;
        const angleRad = this.shuttleAngle * Math.PI / 180;
        
        // 计算位移
        const displacement = windForce * Math.cos(angleRad);
        
        // 更新羽毛球位置
        const currentLeft = parseFloat(this.shuttleModel.style.left || '30%');
        const newLeft = Math.max(10, Math.min(90, currentLeft + displacement));
        
        this.shuttleModel.style.left = `${newLeft}%`;
        
        // 根据风速添加抖动效果
        if (this.windSpeed > 10) {
            const shake = Math.random() * this.windSpeed * 0.5 - this.windSpeed * 0.25;
            this.shuttleModel.style.transform = `translate(-50%, -50%) rotate(${this.shuttleAngle + shake}deg)`;
        }
    }
    
    resetExperiment() {
        this.windSpeedSlider.value = 5;
        this.shuttleAngleSlider.value = 45;
        this.isWindOn = false;
        
        this.windFlow.style.animationPlayState = 'paused';
        this.shuttleModel.style.left = '30%';
        this.shuttleModel.style.transform = 'translate(-50%, -50%) rotate(45deg)';
        
        document.getElementById('startWind').innerHTML = '<i class="fas fa-wind"></i> 启动风洞';
        
        this.stopWindAnimation();
        this.updateWindSpeed();
        this.updateShuttleAngle();
    }
    
    updateDisplay() {
        this.windSpeedValue.textContent = `${this.windSpeed} m/s`;
        this.shuttleAngleValue.textContent = `${this.shuttleAngle}°`;
        this.calculateAndUpdate();
    }
}

// 初始化动力学实验室
const dynamicsLab = new DynamicsLab();

// ===== 诗歌生成器功能 =====
class PoetryGenerator {
    constructor() {
        this.poemTemplates = {
            classical: {
                joyful: [
                    "白羽如燕舞晴空，银线穿梭画彩虹。汗洒球场追日月，心随羽动乐无穷。",
                    "羽拍轻挥似燕翔，球场驰骋志昂扬。青春作伴多豪迈，笑看风云我自强。"
                ],
                calm: [
                    "晨光微露羽轻扬，静心挥拍意悠长。不求胜负求心静，自在风中舞一场。",
                    "球场静谧羽飞迟，心随球落起涟漪。淡看输赢天地阔，清风伴我自相宜。"
                ],
                nostalgic: [
                    "旧日球场忆少年，羽飞如雪舞翩跹。时光易逝情难改，梦回往昔泪满眼。",
                    "故地重游羽声稀，当年豪气已成诗。青丝渐白心犹在，独对斜阳忆往时。"
                ],
                inspiring: [
                    "羽落千钧力未穷，心坚志定破长空。人生赛场如斯战，不惧风霜向彩虹。",
                    "挥拍击羽志高昂，逆风而上力更强。磨砺方显真本色，汗水浇灌梦芬芳。"
                ]
            },
            modern: {
                joyful: [
                    "羽毛球在空中画着弧线，\n像一只快乐的白鸟飞翔。\n汗水在阳光下闪闪发光，\n这是青春最美的模样。",
                    "每一次跳跃都充满力量，\n每一次挥拍都带着希望。\n羽毛球场上的欢声笑语，\n是生命中最动听的乐章。"
                ],
                calm: [
                    "球拍轻轻触碰羽毛，\n发出清脆悦耳的声音。\n心随着球的轨迹起伏，\n在这方寸间找到宁静。",
                    "羽毛球缓缓划过天空，\n像时光一样从容不迫。\n我不急不躁地等待着，\n感受这一刻的平和美好。"
                ],
                nostalgic: [
                    "还记得那个夏天的球场，\n我们一起追逐羽毛球的光芒。\n如今只剩下回忆在飘荡，\n和那些已经远去的时光。",
                    "羽毛球落在积灰的地上，\n像我们逝去的青春一样。\n那些欢笑和泪水都成了过往，\n只剩下淡淡的忧伤在心上。"
                ],
                inspiring: [
                    "羽毛球教会我坚持的意义，\n即使落后也不轻言放弃。\n每一次挥拍都是新的开始，\n向着胜利勇敢地前进。",
                    "在球场上我学会了成长，\n从失败中汲取前进的力量。\n羽毛球不仅是运动，\n更是生命的启示和光亮。"
                ]
            },
            haiku: {
                joyful: [
                    "白羽空中舞\n欢声笑语满球场\n青春正飞扬",
                    "挥拍如燕翔\n汗水闪耀阳光下\n快乐永难忘"
                ],
                calm: [
                    "羽落无声响\n心随球动自悠然\n静享这时光",
                    "微风轻拂面\n羽毛球缓缓飘落\n宁静满心间"
                ],
                nostalgic: [
                    "旧日球场空\n羽声犹在耳畔响\n往事已成梦",
                    "夕阳照孤影\n羽毛球静静躺着\n回忆涌心头"
                ],
                inspiring: [
                    "逆境中奋起\n羽毛球教我坚强\n希望在前方",
                    "屡败屡战勇\n羽拍紧握志不摇\n终见曙光现"
                ]
            },
            free: {
                joyful: [
                    "啊！羽毛球！\n你是快乐的精灵，\n在空中自由舞蹈。\n带给我们无尽的欢笑，\n让青春在球场上燃烧！",
                    "跳跃吧！挥拍吧！\n让汗水尽情流淌，\n让激情肆意绽放。\n羽毛球，我的朋友，\n你让生活充满阳光！"
                ],
                calm: [
                    "羽毛球轻轻地，\n在空中划出优美的弧线。\n我不急不躁，\n感受这一刻的宁静，\n仿佛时间已经停止。",
                    "心随球动，\n意伴羽飞。\n在这小小的球场，\n我找到了内心的平和，\n和生命的节奏。"
                ],
                nostalgic: [
                    "羽毛球啊，羽毛球，\n你见证了多少离别？\n承载了多少回忆？\n如今球场依旧，\n只是人已不同。",
                    "那些年，\n我们一起打球的时光，\n像羽毛一样轻盈美好。\n如今各奔东西，\n只剩下回忆在风中飘摇。"
                ],
                inspiring: [
                    "站起来！\n即使跌倒了也要站起来！\n像羽毛球一样，\n无论被打到哪里，\n都要继续飞翔！",
                    "羽毛球告诉我：\n生活就像一场比赛，\n有输有赢，有起有落。\n重要的是永不言弃，\n永远保持战斗的姿态！"
                ]
            }
        };
        
        this.themeTitles = {
            victory: "胜利之歌",
            training: "训练时光",
            friendship: "球场情谊",
            nature: "羽之韵"
        };
        
        this.poemHistory = JSON.parse(localStorage.getItem('poemHistory')) || [];
        
        this.init();
    }
    
    init() {
        document.getElementById('generatePoem').addEventListener('click', () => this.generatePoem());
        document.getElementById('savePoem').addEventListener('click', () => this.savePoem());
        
        this.loadHistory();
    }
    
    generatePoem() {
        const mood = document.getElementById('moodSelect').value;
        const theme = document.getElementById('themeSelect').value;
        const style = document.getElementById('styleSelect').value;
        
        // 获取对应模板
        const templateGroup = this.poemTemplates[style];
        if (!templateGroup) return;
        
        const poems = templateGroup[mood];
        if (!poems || poems.length === 0) return;
        
        // 随机选择一首诗
        const randomIndex = Math.floor(Math.random() * poems.length);
        const poem = poems[randomIndex];
        
        // 更新显示
        document.getElementById('poemTitle').textContent = this.themeTitles[theme] || "羽毛球之诗";
        document.getElementById('poemContent').innerHTML = poem.replace(/\n/g, '<br>');
        document.getElementById('poemTime').textContent = new Date().toLocaleTimeString('zh-CN');
        document.getElementById('poemStyle').textContent = this.getStyleName(style);
        
        // 添加到历史记录
        this.addToHistory(poem, style, theme);
    }
    
    getStyleName(style) {
        const names = {
            classical: "古典诗词",
            modern: "现代诗歌",
            haiku: "俳句短诗",
            free: "自由体诗"
        };
        return names[style] || style;
    }
    
    addToHistory(poem, style, theme) {
        const historyItem = {
            poem: poem.split('\n')[0], // 只保存第一行作为预览
            style: this.getStyleName(style),
            theme: this.themeTitles[theme],
            time: new Date().toLocaleString('zh-CN'),
            fullPoem: poem
        };
        
        this.poemHistory.unshift(historyItem);
        
        // 只保留最近10条记录
        if (this.poemHistory.length > 10) {
            this.poemHistory = this.poemHistory.slice(0, 10);
        }
        
        // 保存到本地存储
        localStorage.setItem('poemHistory', JSON.stringify(this.poemHistory));
        
        // 更新显示
        this.loadHistory();
    }
    
    loadHistory() {
        const historyList = document.getElementById('poemHistory');
        historyList.innerHTML = '';
        
        this.poemHistory.forEach((item, index) => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            historyItem.innerHTML = `
                <h5>${item.theme}</h5>
                <p>${item.poem}...</p>
                <small>${item.time} · ${item.style}</small>
            `;
            
            // 点击可以重新显示这首诗
            historyItem.addEventListener('click', () => {
                document.getElementById('poemContent').innerHTML = item.fullPoem.replace(/\n/g, '<br>');
                document.getElementById('poemTitle').textContent = item.theme;
                document.getElementById('poemStyle').textContent = item.style;
                document.getElementById('poemTime').textContent = item.time.split(' ')[1];
            });
            
            historyList.appendChild(historyItem);
        });
    }
    
    savePoem() {
        const saveButton = document.getElementById('savePoem');
        const title = document.getElementById('poemTitle').textContent;
        const content = document.getElementById('poemContent').textContent;
        const style = document.getElementById('poemStyle').textContent;
        
        // 创建保存的数据
        const poemData = {
            title,
            content,
            style,
            time: new Date().toLocaleString('zh-CN')
        };
        
        // 获取已保存的诗
        let savedPoems = JSON.parse(localStorage.getItem('savedPoems')) || [];
        savedPoems.push(poemData);
        localStorage.setItem('savedPoems', JSON.stringify(savedPoems));
        
        // 更新按钮状态
        saveButton.innerHTML = '<i class="fas fa-heart"></i> 已收藏';
        saveButton.classList.add('saved');
        
        // 3秒后恢复按钮状态
        setTimeout(() => {
            saveButton.innerHTML = '<i class="far fa-heart"></i> 收藏';
            saveButton.classList.remove('saved');
        }, 3000);
        
        // 显示提示
        this.showNotification('诗歌已收藏！');
    }
    
    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--secondary-blue);
            color: white;
            padding: 15px 25px;
            border-radius: var(--radius-md);
            box-shadow: var(--shadow-lg);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 2000);
    }
}

// 初始化诗歌生成器
const poetryGenerator = new PoetryGenerator();

// 添加CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);