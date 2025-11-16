// 光速穿行系统 - 3D公路效果
class LightSpeedRoad {
    constructor() {
        this.roadCanvas = document.getElementById('roadCanvas');
        this.particleCanvas = document.getElementById('particleCanvas');
        this.glowCanvas = document.getElementById('glowCanvas');

        this.roadCtx = this.roadCanvas.getContext('2d');
        this.particleCtx = this.particleCanvas.getContext('2d');
        this.glowCtx = this.glowCanvas.getContext('2d');

        // 道路参数
        this.roadLines = [];
        this.particles = [];
        this.speed = 3;
        this.distance = 0;
        this.startTime = Date.now();

        // 性能
        this.time = 0;
        this.soundEnabled = false;

        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());

        this.createRoadLines();
        this.createParticles();
        this.setupControls();

        this.animate();
        this.updateStats();
    }

    resize() {
        const width = window.innerWidth;
        const height = window.innerHeight;

        [this.roadCanvas, this.particleCanvas, this.glowCanvas].forEach(canvas => {
            canvas.width = width;
            canvas.height = height;
        });

        this.createRoadLines();
    }

    // 创建3D道路光带
    createRoadLines() {
        this.roadLines = [];

        const lanes = parseInt(document.getElementById('densityControl')?.value || 6);

        // 创建多条光带（左右对称）
        for (let i = 0; i < lanes; i++) {
            const offset = (i - lanes / 2 + 0.5) * 0.15;

            // 红色光带（左侧）
            this.roadLines.push({
                offset: offset,
                color: { r: 255, g: 0, b: 0 },
                segments: this.createSegments(),
                side: 'left'
            });

            // 白/蓝色光带（右侧）
            this.roadLines.push({
                offset: -offset,
                color: { r: 200, g: 220, b: 255 },
                segments: this.createSegments(),
                side: 'right'
            });
        }
    }

    // 创建光带分段（用于动画）
    createSegments() {
        const segments = [];
        const segmentCount = 100;

        for (let i = 0; i < segmentCount; i++) {
            segments.push({
                z: i * 50 - 1000,
                opacity: 1
            });
        }

        return segments;
    }

    // 绘制3D道路
    drawRoad() {
        const ctx = this.roadCtx;
        const width = this.roadCanvas.width;
        const height = this.roadCanvas.height;

        // 渐变背景
        const gradient = ctx.createRadialGradient(
            width / 2, height * 0.6, 0,
            width / 2, height * 0.6, width * 0.8
        );
        gradient.addColorStop(0, 'rgba(20, 0, 0, 0.5)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 1)');

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);

        // 绘制每条光带
        this.roadLines.forEach(line => {
            this.drawLightLine(line);
        });
    }

    // 绘制单条光带
    drawLightLine(line) {
        const ctx = this.roadCtx;
        const width = this.roadCanvas.width;
        const height = this.roadCanvas.height;

        const vanishingPointY = height * 0.4;
        const perspective = 1000;

        ctx.save();

        // 绘制光带分段
        for (let i = 0; i < line.segments.length - 1; i++) {
            const seg = line.segments[i];
            const nextSeg = line.segments[i + 1];

            if (seg.z > 0) continue; // 在相机后面的不绘制

            // 3D投影计算
            const scale = perspective / (perspective - seg.z);
            const nextScale = perspective / (perspective - nextSeg.z);

            const x = width / 2 + line.offset * width * scale;
            const y = vanishingPointY + (height - vanishingPointY) * (1 - scale / 3);

            const nextX = width / 2 + line.offset * width * nextScale;
            const nextY = vanishingPointY + (height - vanishingPointY) * (1 - nextScale / 3);

            // 计算透明度和宽度
            const alpha = Math.max(0, Math.min(1, (1 + seg.z / 1000) * seg.opacity));
            const lineWidth = Math.max(1, scale * 3);

            // 绘制光带
            const gradient = ctx.createLinearGradient(x, y, nextX, nextY);
            gradient.addColorStop(0, `rgba(${line.color.r}, ${line.color.g}, ${line.color.b}, ${alpha})`);
            gradient.addColorStop(1, `rgba(${line.color.r}, ${line.color.g}, ${line.color.b}, ${alpha * 0.5})`);

            ctx.strokeStyle = gradient;
            ctx.lineWidth = lineWidth;
            ctx.shadowBlur = 15 * scale;
            ctx.shadowColor = `rgba(${line.color.r}, ${line.color.g}, ${line.color.b}, ${alpha})`;

            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(nextX, nextY);
            ctx.stroke();
        }

        ctx.restore();

        // 更新分段位置（向前移动）
        line.segments.forEach(seg => {
            seg.z += this.speed * 2;

            // 循环利用
            if (seg.z > 100) {
                seg.z = -1000;
            }
        });
    }

    // 创建粒子（星点效果）
    createParticles() {
        for (let i = 0; i < 200; i++) {
            this.particles.push({
                x: (Math.random() - 0.5) * 2,
                y: Math.random(),
                z: Math.random() * 2000 - 1000,
                speed: Math.random() * 2 + 1,
                size: Math.random() * 2 + 0.5,
                brightness: Math.random()
            });
        }
    }

    // 绘制粒子
    drawParticles() {
        const ctx = this.particleCtx;
        ctx.clearRect(0, 0, this.particleCanvas.width, this.particleCanvas.height);

        const width = this.particleCanvas.width;
        const height = this.particleCanvas.height;
        const vanishingPointY = height * 0.4;
        const perspective = 1000;

        this.particles.forEach(p => {
            if (p.z > 0) return;

            const scale = perspective / (perspective - p.z);
            const x = width / 2 + p.x * width * scale;
            const y = vanishingPointY + p.y * height * scale;

            const alpha = Math.max(0, Math.min(1, (1 + p.z / 1000) * p.brightness));
            const size = p.size * scale;

            // 绘制光点
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
            ctx.shadowBlur = 10;
            ctx.shadowColor = `rgba(255, 255, 255, ${alpha})`;

            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();

            // 拖尾效果
            if (this.speed > 5) {
                ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.3})`;
                ctx.lineWidth = size / 2;
                ctx.beginPath();
                ctx.moveTo(x, y);
                const trailY = y - (this.speed * 2);
                ctx.lineTo(x, trailY);
                ctx.stroke();
            }

            // 移动粒子
            p.z += this.speed * p.speed;

            if (p.z > 100) {
                p.z = -1000;
                p.x = (Math.random() - 0.5) * 2;
                p.y = Math.random();
            }
        });

        ctx.shadowBlur = 0;
    }

    // 绘制辉光效果
    drawGlow() {
        const ctx = this.glowCtx;
        ctx.clearRect(0, 0, this.glowCanvas.width, this.glowCanvas.height);

        const width = this.glowCanvas.width;
        const height = this.glowCanvas.height;

        // 中心辉光
        const gradient = ctx.createRadialGradient(
            width / 2, height * 0.5, 0,
            width / 2, height * 0.5, height * 0.8
        );

        const intensity = Math.min(this.speed / 10, 0.5);
        gradient.addColorStop(0, `rgba(255, 50, 50, ${intensity * 0.3})`);
        gradient.addColorStop(0.5, `rgba(100, 150, 255, ${intensity * 0.2})`);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);

        // 底部辉光
        const bottomGradient = ctx.createLinearGradient(0, height * 0.8, 0, height);
        bottomGradient.addColorStop(0, 'rgba(255, 0, 0, 0)');
        bottomGradient.addColorStop(1, `rgba(255, 0, 0, ${intensity * 0.4})`);

        ctx.fillStyle = bottomGradient;
        ctx.fillRect(0, height * 0.8, width, height * 0.2);
    }

    // 控制面板
    setupControls() {
        document.getElementById('speedControl')?.addEventListener('input', (e) => {
            this.speed = parseFloat(e.target.value);
        });

        document.getElementById('densityControl')?.addEventListener('input', (e) => {
            this.createRoadLines();
        });
    }

    // 更新统计数据
    updateStats() {
        setInterval(() => {
            // 速度
            const displaySpeed = Math.floor(this.speed * 30);
            document.getElementById('speed').textContent = displaySpeed;

            // 距离
            this.distance += this.speed * 0.1;
            document.getElementById('distance').textContent = Math.floor(this.distance);

            // 时间
            const elapsed = Date.now() - this.startTime;
            const minutes = Math.floor(elapsed / 60000);
            const seconds = Math.floor((elapsed % 60000) / 1000);
            document.getElementById('time').textContent =
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 100);
    }

    // 主动画循环
    animate() {
        this.drawRoad();
        this.drawParticles();
        this.drawGlow();

        this.time++;
        requestAnimationFrame(() => this.animate());
    }
}

// 全局函数
let lightSpeedRoad;
let soundEnabled = false;

function boostSpeed() {
    if (lightSpeedRoad) {
        lightSpeedRoad.speed = 10;
        document.getElementById('speedControl').value = 10;

        // 3秒后恢复
        setTimeout(() => {
            lightSpeedRoad.speed = 3;
            document.getElementById('speedControl').value = 3;
        }, 3000);
    }
}

function resetSpeed() {
    if (lightSpeedRoad) {
        lightSpeedRoad.speed = 3;
        document.getElementById('speedControl').value = 3;
    }
}

function toggleSound() {
    soundEnabled = !soundEnabled;
    document.getElementById('soundIcon').textContent = soundEnabled ? '🔊' : '🔇';
    // 这里可以添加背景音乐控制
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    lightSpeedRoad = new LightSpeedRoad();

    // 键盘控制
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowUp') {
            lightSpeedRoad.speed = Math.min(10, lightSpeedRoad.speed + 0.5);
            document.getElementById('speedControl').value = lightSpeedRoad.speed;
        } else if (e.key === 'ArrowDown') {
            lightSpeedRoad.speed = Math.max(1, lightSpeedRoad.speed - 0.5);
            document.getElementById('speedControl').value = lightSpeedRoad.speed;
        } else if (e.key === ' ') {
            e.preventDefault();
            boostSpeed();
        }
    });
});
