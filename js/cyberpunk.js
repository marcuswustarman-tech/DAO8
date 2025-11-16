// 专业级赛博朋克背景系统 - 使用高级技术
class CyberpunkBackground {
    constructor() {
        this.gridCanvas = document.getElementById('gridCanvas');
        this.glitchCanvas = document.getElementById('glitchCanvas');
        this.matrixCanvas = document.getElementById('matrixCanvas');
        this.particleCanvas = document.getElementById('particleCanvas');
        this.scanCanvas = document.getElementById('scanCanvas');

        this.gridCtx = this.gridCanvas.getContext('2d');
        this.glitchCtx = this.glitchCanvas.getContext('2d');
        this.matrixCtx = this.matrixCanvas.getContext('2d');
        this.particleCtx = this.particleCanvas.getContext('2d');
        this.scanCtx = this.scanCanvas.getContext('2d');

        this.mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
        this.particles = [];
        this.matrixDrops = [];
        this.gridWaves = [];
        this.scanLines = [];

        // 性能优化
        this.time = 0;
        this.fps = 60;
        this.fpsInterval = 1000 / this.fps;
        this.then = Date.now();

        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
            this.createGridWave(e.clientX, e.clientY);
        });

        window.addEventListener('click', (e) => {
            this.createExplosion(e.clientX, e.clientY);
        });

        this.initMatrix();
        this.createAdvancedParticles();
        this.createScanLines();
        this.animate();
    }

    resize() {
        const width = window.innerWidth;
        const height = window.innerHeight;

        [this.gridCanvas, this.glitchCanvas, this.matrixCanvas,
         this.particleCanvas, this.scanCanvas].forEach(canvas => {
            canvas.width = width;
            canvas.height = height;
        });

        this.initMatrix();
    }

    // 高级3D透视网格 - 带波浪扭曲
    drawAdvancedGrid() {
        const ctx = this.gridCtx;
        const width = this.gridCanvas.width;
        const height = this.gridCanvas.height;

        ctx.fillStyle = 'rgba(0, 5, 15, 0.15)';
        ctx.fillRect(0, 0, width, height);

        ctx.save();
        ctx.translate(width / 2, height * 0.8);

        const gridSize = 50;
        const perspective = 400;
        const depth = 25;

        // 渐变背景
        const gradient = ctx.createLinearGradient(0, -height, 0, 0);
        gradient.addColorStop(0, 'rgba(138, 43, 226, 0.05)');
        gradient.addColorStop(0.5, 'rgba(0, 255, 255, 0.03)');
        gradient.addColorStop(1, 'rgba(255, 0, 255, 0.05)');
        ctx.fillStyle = gradient;
        ctx.fillRect(-width / 2, -height, width, height);

        // 绘制网格with波浪扭曲
        for (let z = 0; z < depth; z++) {
            const scale = perspective / (perspective + z * gridSize);
            const alpha = Math.max(0, 1 - z / depth);

            // 创建霓虹渐变
            const lineGradient = ctx.createLinearGradient(
                -width / 2 * scale, 0,
                width / 2 * scale, 0
            );
            lineGradient.addColorStop(0, `rgba(0, 255, 255, 0)`);
            lineGradient.addColorStop(0.5, `rgba(0, 255, 255, ${alpha * 0.6})`);
            lineGradient.addColorStop(1, `rgba(0, 255, 255, 0)`);

            ctx.strokeStyle = lineGradient;
            ctx.lineWidth = 1.5;
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#0ff';

            // 横线 - 添加波浪扭曲
            for (let x = -15; x <= 15; x++) {
                ctx.beginPath();

                const segments = 50;
                for (let i = 0; i <= segments; i++) {
                    const t = i / segments;
                    const zProgress = z + t;
                    const currentScale = perspective / (perspective + zProgress * gridSize);

                    const xPos = x * gridSize * currentScale;
                    const yPos = -zProgress * gridSize * currentScale;

                    // 波浪扭曲效果
                    let waveOffset = 0;
                    this.gridWaves.forEach(wave => {
                        const dx = this.mouse.x - width / 2 - xPos;
                        const dy = this.mouse.y - height * 0.8 - yPos;
                        const dist = Math.sqrt(dx * dx + dy * dy);
                        const waveAge = this.time - wave.time;
                        const waveRadius = wave.speed * waveAge;

                        if (Math.abs(dist - waveRadius) < 50 && waveAge < wave.duration) {
                            const intensity = (1 - waveAge / wave.duration) * wave.strength;
                            waveOffset += Math.sin((dist - waveRadius) * 0.1) * intensity * 30;
                        }
                    });

                    if (i === 0) {
                        ctx.moveTo(xPos + waveOffset, yPos);
                    } else {
                        ctx.lineTo(xPos + waveOffset, yPos);
                    }
                }
                ctx.stroke();
            }

            // 竖线
            ctx.strokeStyle = `rgba(255, 0, 255, ${alpha * 0.4})`;
            ctx.shadowColor = '#f0f';

            for (let i = -15; i <= 15; i++) {
                const x1 = i * gridSize * scale;
                const y1 = 0;
                const deepScale = perspective / (perspective + depth * gridSize);
                const x2 = i * gridSize * deepScale;
                const y2 = -depth * gridSize * deepScale;

                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.stroke();
            }
        }

        ctx.restore();

        // 清理旧波浪
        this.gridWaves = this.gridWaves.filter(wave =>
            this.time - wave.time < wave.duration
        );
    }

    createGridWave(x, y) {
        if (Math.random() > 0.9) { // 降低频率
            this.gridWaves.push({
                x: x,
                y: y,
                time: this.time,
                speed: 2,
                duration: 1000,
                strength: 1
            });
        }
    }

    // 专业级Matrix雨 - 更流畅更真实
    initMatrix() {
        const chars = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ01234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        this.matrixChars = chars.split('');

        const fontSize = 14;
        const columns = Math.floor(this.matrixCanvas.width / fontSize);

        this.matrixDrops = [];
        for (let i = 0; i < columns; i++) {
            this.matrixDrops.push({
                y: Math.random() * this.matrixCanvas.height,
                speed: Math.random() * 0.5 + 0.3,
                chars: [],
                brightness: Math.random()
            });

            // 初始化字符
            for (let j = 0; j < 30; j++) {
                this.matrixDrops[i].chars.push({
                    char: this.matrixChars[Math.floor(Math.random() * this.matrixChars.length)],
                    opacity: Math.max(0, 1 - j / 20)
                });
            }
        }
    }

    drawMatrix() {
        const ctx = this.matrixCtx;
        const fontSize = 14;

        // 淡出效果
        ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
        ctx.fillRect(0, 0, this.matrixCanvas.width, this.matrixCanvas.height);

        ctx.font = `${fontSize}px monospace`;

        this.matrixDrops.forEach((drop, i) => {
            const x = i * fontSize;

            // 绘制所有字符（拖尾效果）
            drop.chars.forEach((charObj, j) => {
                const y = drop.y - j * fontSize;

                if (y > 0 && y < this.matrixCanvas.height) {
                    // 随机改变字符
                    if (Math.random() > 0.98) {
                        charObj.char = this.matrixChars[Math.floor(Math.random() * this.matrixChars.length)];
                    }

                    // 头部更亮
                    if (j === 0) {
                        ctx.fillStyle = `rgba(255, 255, 255, ${drop.brightness})`;
                        ctx.shadowBlur = 8;
                        ctx.shadowColor = '#fff';
                    } else {
                        const greenIntensity = Math.floor(255 * charObj.opacity);
                        ctx.fillStyle = `rgba(0, ${greenIntensity}, 0, ${charObj.opacity})`;
                        ctx.shadowBlur = 0;
                    }

                    ctx.fillText(charObj.char, x, y);
                }
            });

            // 移动
            drop.y += drop.speed;

            // 重置
            if (drop.y > this.matrixCanvas.height && Math.random() > 0.975) {
                drop.y = 0;
                drop.speed = Math.random() * 0.5 + 0.3;
                drop.brightness = Math.random();
            }
        });
    }

    // 高级粒子系统 - 3D效果
    createAdvancedParticles() {
        for (let i = 0; i < 200; i++) {
            this.particles.push({
                x: Math.random() * this.particleCanvas.width,
                y: Math.random() * this.particleCanvas.height,
                z: Math.random() * 1000,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                vz: Math.random() * 2,
                radius: Math.random() * 2 + 0.5,
                color: Math.random() > 0.5 ? '#0ff' : '#f0f',
                trail: []
            });
        }
    }

    drawAdvancedParticles() {
        const ctx = this.particleCtx;
        ctx.clearRect(0, 0, this.particleCanvas.width, this.particleCanvas.height);

        this.particles.forEach(p => {
            // 3D运动
            p.z -= p.vz;
            if (p.z <= 0) {
                p.z = 1000;
                p.x = Math.random() * this.particleCanvas.width;
                p.y = Math.random() * this.particleCanvas.height;
            }

            p.x += p.vx;
            p.y += p.vy;

            // 边界
            if (p.x < 0 || p.x > this.particleCanvas.width) p.vx *= -1;
            if (p.y < 0 || p.y > this.particleCanvas.height) p.vy *= -1;

            // 3D投影
            const scale = 1000 / (1000 + p.z);
            const x = (p.x - this.particleCanvas.width / 2) * scale + this.particleCanvas.width / 2;
            const y = (p.y - this.particleCanvas.height / 2) * scale + this.particleCanvas.height / 2;
            const radius = p.radius * scale;

            // 鼠标互动
            const dx = this.mouse.x - x;
            const dy = this.mouse.y - y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 150) {
                const force = (150 - dist) / 150;
                p.vx += dx * force * 0.001;
                p.vy += dy * force * 0.001;
            }

            // 拖尾效果
            p.trail.unshift({ x, y, radius });
            if (p.trail.length > 10) p.trail.pop();

            // 绘制拖尾
            p.trail.forEach((point, i) => {
                const alpha = (1 - i / p.trail.length) * 0.5;
                ctx.shadowBlur = 15;
                ctx.shadowColor = p.color;
                ctx.fillStyle = p.color.replace(')', `, ${alpha})`).replace('rgb', 'rgba');
                ctx.beginPath();
                ctx.arc(point.x, point.y, point.radius, 0, Math.PI * 2);
                ctx.fill();
            });

            // 绘制主粒子
            ctx.shadowBlur = 20;
            ctx.shadowColor = p.color;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();

            // 连接线
            this.particles.forEach(p2 => {
                if (p === p2) return;

                const scale2 = 1000 / (1000 + p2.z);
                const x2 = (p2.x - this.particleCanvas.width / 2) * scale2 + this.particleCanvas.width / 2;
                const y2 = (p2.y - this.particleCanvas.height / 2) * scale2 + this.particleCanvas.height / 2;

                const dx = x - x2;
                const dy = y - y2;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 100) {
                    ctx.strokeStyle = `rgba(0, 255, 255, ${(1 - distance / 100) * 0.2})`;
                    ctx.lineWidth = 0.5;
                    ctx.beginPath();
                    ctx.moveTo(x, y);
                    ctx.lineTo(x2, y2);
                    ctx.stroke();
                }
            });
        });

        ctx.shadowBlur = 0;
    }

    // 扫描线效果
    createScanLines() {
        for (let i = 0; i < 5; i++) {
            this.scanLines.push({
                y: Math.random() * this.scanCanvas.height,
                speed: Math.random() * 2 + 1,
                height: Math.random() * 100 + 50,
                opacity: Math.random() * 0.3 + 0.2
            });
        }
    }

    drawScanLines() {
        const ctx = this.scanCtx;
        ctx.clearRect(0, 0, this.scanCanvas.width, this.scanCanvas.height);

        // 扫描圈（跟随鼠标）
        for (let i = 1; i <= 3; i++) {
            const gradient = ctx.createRadialGradient(
                this.mouse.x, this.mouse.y, i * 40,
                this.mouse.x, this.mouse.y, i * 60
            );
            gradient.addColorStop(0, 'rgba(0, 255, 255, 0)');
            gradient.addColorStop(0.5, `rgba(0, 255, 255, ${0.3 / i})`);
            gradient.addColorStop(1, 'rgba(0, 255, 255, 0)');

            ctx.strokeStyle = gradient;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(this.mouse.x, this.mouse.y, i * 50, 0, Math.PI * 2);
            ctx.stroke();
        }

        // 水平扫描线
        this.scanLines.forEach(line => {
            line.y += line.speed;
            if (line.y > this.scanCanvas.height) {
                line.y = -line.height;
            }

            const gradient = ctx.createLinearGradient(0, line.y, 0, line.y + line.height);
            gradient.addColorStop(0, 'rgba(0, 255, 255, 0)');
            gradient.addColorStop(0.5, `rgba(0, 255, 255, ${line.opacity})`);
            gradient.addColorStop(1, 'rgba(0, 255, 255, 0)');

            ctx.fillStyle = gradient;
            ctx.fillRect(0, line.y, this.scanCanvas.width, line.height);
        });
    }

    // RGB分离故障效果
    drawGlitch() {
        if (Math.random() > 0.98) {
            const ctx = this.glitchCtx;
            ctx.clearRect(0, 0, this.glitchCanvas.width, this.glitchCanvas.height);

            const slices = Math.floor(Math.random() * 10) + 5;

            for (let i = 0; i < slices; i++) {
                const x = Math.random() * this.glitchCanvas.width;
                const y = Math.random() * this.glitchCanvas.height;
                const w = Math.random() * 400 + 100;
                const h = Math.random() * 5 + 2;
                const offset = (Math.random() - 0.5) * 20;

                // RGB分离
                ctx.fillStyle = `rgba(255, 0, 0, 0.5)`;
                ctx.fillRect(x + offset, y, w, h);

                ctx.fillStyle = `rgba(0, 255, 255, 0.5)`;
                ctx.fillRect(x - offset, y, w, h);

                ctx.fillStyle = `rgba(0, 255, 0, 0.3)`;
                ctx.fillRect(x, y, w, h);
            }

            setTimeout(() => {
                ctx.clearRect(0, 0, this.glitchCanvas.width, this.glitchCanvas.height);
            }, 50);
        }
    }

    // 爆炸效果
    createExplosion(x, y) {
        for (let i = 0; i < 30; i++) {
            const angle = (Math.PI * 2 * i) / 30;
            const speed = Math.random() * 5 + 3;

            this.particles.push({
                x: x,
                y: y,
                z: 500,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                vz: -2,
                radius: Math.random() * 3 + 2,
                color: Math.random() > 0.5 ? '#0ff' : '#f0f',
                trail: [],
                life: 60
            });
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const now = Date.now();
        const elapsed = now - this.then;

        if (elapsed > this.fpsInterval) {
            this.then = now - (elapsed % this.fpsInterval);
            this.time = now;

            this.drawAdvancedGrid();
            this.drawMatrix();
            this.drawAdvancedParticles();
            this.drawScanLines();
            this.drawGlitch();
        }

        // 清理过期粒子
        this.particles = this.particles.filter(p => !p.life || p.life-- > 0);
    }
}

// HUD 系统（保持原样）
class HUDSystem {
    constructor() {
        this.init();
    }

    init() {
        this.updateTime();
        setInterval(() => this.updateTime(), 1000);

        this.updateStats();
        setInterval(() => this.updateStats(), 2000);

        this.updateDataStream();
        setInterval(() => this.updateDataStream(), 100);
    }

    updateTime() {
        const now = new Date();
        const timeStr = now.toLocaleTimeString('en-US', { hour12: false });
        document.getElementById('time').textContent = timeStr;
    }

    updateStats() {
        const cpu = Math.floor(Math.random() * 30 + 40);
        const mem = Math.floor(Math.random() * 40 + 30);

        document.getElementById('cpu').textContent = cpu + '%';
        document.getElementById('mem').textContent = mem + '%';
    }

    updateDataStream() {
        const stream = document.getElementById('dataStream');
        const chars = '01';
        const data = Array.from({ length: 50 }, () =>
            chars[Math.floor(Math.random() * chars.length)]
        ).join('');

        const lines = stream.innerHTML.split('<br>');
        lines.push(data);

        if (lines.length > 4) {
            lines.shift();
        }

        stream.innerHTML = lines.join('<br>');
    }
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    new CyberpunkBackground();
    new HUDSystem();
});
