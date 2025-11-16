// 复古像素风背景系统
class PixelBackground {
    constructor() {
        this.starsCanvas = document.getElementById('starsCanvas');
        this.mountainsCanvas = document.getElementById('mountainsCanvas');
        this.cloudsCanvas = document.getElementById('cloudsCanvas');
        this.cityCanvas = document.getElementById('cityCanvas');
        this.birdsCanvas = document.getElementById('birdsCanvas');
        this.characterCanvas = document.getElementById('characterCanvas');

        this.starsCtx = this.starsCanvas.getContext('2d');
        this.mountainsCtx = this.mountainsCanvas.getContext('2d');
        this.cloudsCtx = this.cloudsCanvas.getContext('2d');
        this.cityCtx = this.cityCanvas.getContext('2d');
        this.birdsCtx = this.birdsCanvas.getContext('2d');
        this.characterCtx = this.characterCanvas.getContext('2d');

        this.scrollOffset = 0;
        this.clouds = [];
        this.birds = [];
        this.stars = [];
        this.fireworks = [];

        this.characterX = 50;
        this.characterY = 0;
        this.characterFrame = 0;

        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());

        this.createStars();
        this.createClouds();
        this.createBirds();

        this.animate();
        this.updateScore();
    }

    resize() {
        const width = window.innerWidth;
        const height = window.innerHeight;

        [this.starsCanvas, this.mountainsCanvas, this.cloudsCanvas,
         this.cityCanvas, this.birdsCanvas].forEach(canvas => {
            canvas.width = width;
            canvas.height = height;
        });

        this.characterCanvas.width = width;
        this.characterCanvas.height = 150;
    }

    // 星空背景
    createStars() {
        for (let i = 0; i < 100; i++) {
            this.stars.push({
                x: Math.random() * this.starsCanvas.width,
                y: Math.random() * this.starsCanvas.height,
                size: Math.random() * 2 + 1,
                twinkle: Math.random()
            });
        }
    }

    drawStars() {
        const ctx = this.starsCtx;
        ctx.fillStyle = '#0a0a1e';
        ctx.fillRect(0, 0, this.starsCanvas.width, this.starsCanvas.height);

        this.stars.forEach(star => {
            star.twinkle += 0.05;
            const brightness = (Math.sin(star.twinkle) + 1) / 2;

            ctx.fillStyle = `rgba(255, 255, 255, ${brightness})`;
            ctx.fillRect(star.x, star.y, star.size, star.size);
        });
    }

    // 像素山脉
    drawMountains() {
        const ctx = this.mountainsCtx;
        ctx.clearRect(0, 0, this.mountainsCanvas.width, this.mountainsCanvas.height);

        const mountainHeight = this.mountainsCanvas.height * 0.4;
        const pixelSize = 20;

        // 远山
        ctx.fillStyle = '#1a1a3e';
        for (let x = 0; x < this.mountainsCanvas.width; x += pixelSize) {
            const height = Math.sin((x + this.scrollOffset * 0.2) / 100) * 100 + mountainHeight;
            ctx.fillRect(x, this.mountainsCanvas.height - height, pixelSize, height);
        }

        // 近山
        ctx.fillStyle = '#2a2a5e';
        for (let x = 0; x < this.mountainsCanvas.width; x += pixelSize) {
            const height = Math.sin((x + this.scrollOffset * 0.5) / 80) * 120 + mountainHeight - 50;
            ctx.fillRect(x, this.mountainsCanvas.height - height, pixelSize, height);
        }
    }

    // 像素云朵
    createClouds() {
        for (let i = 0; i < 5; i++) {
            this.clouds.push({
                x: Math.random() * this.cloudsCanvas.width,
                y: Math.random() * this.cloudsCanvas.height * 0.5,
                width: Math.random() * 60 + 40,
                speed: Math.random() * 0.3 + 0.2
            });
        }
    }

    drawClouds() {
        const ctx = this.cloudsCtx;
        ctx.clearRect(0, 0, this.cloudsCanvas.width, this.cloudsCanvas.height);

        this.clouds.forEach(cloud => {
            cloud.x += cloud.speed;
            if (cloud.x > this.cloudsCanvas.width) {
                cloud.x = -cloud.width;
            }

            // 像素云朵形状
            ctx.fillStyle = '#ffffff';
            const pixelSize = 8;

            // 云朵主体
            for (let x = 0; x < cloud.width; x += pixelSize) {
                for (let y = 0; y < 24; y += pixelSize) {
                    if (Math.random() > 0.3) {
                        ctx.fillRect(cloud.x + x, cloud.y + y, pixelSize, pixelSize);
                    }
                }
            }
        });
    }

    // 像素城市剪影
    drawCity() {
        const ctx = this.cityCtx;
        ctx.clearRect(0, 0, this.cityCanvas.width, this.cityCanvas.height);

        const buildingWidth = 60;
        const pixelSize = 10;

        for (let x = 0; x < this.cityCanvas.width + buildingWidth; x += buildingWidth + 20) {
            const height = Math.random() * 200 + 100;
            const offset = ((x + this.scrollOffset) % (this.cityCanvas.width + buildingWidth)) - buildingWidth;

            // 建筑主体
            ctx.fillStyle = '#1a1a2e';
            ctx.fillRect(offset, this.cityCanvas.height - height, buildingWidth, height);

            // 窗户
            for (let wx = 0; wx < buildingWidth; wx += pixelSize * 2) {
                for (let wy = 0; wy < height; wy += pixelSize * 3) {
                    if (Math.random() > 0.5) {
                        ctx.fillStyle = '#ffff00';
                        ctx.fillRect(offset + wx + pixelSize / 2, this.cityCanvas.height - height + wy + pixelSize, pixelSize, pixelSize);
                    }
                }
            }
        }
    }

    // 像素鸟
    createBirds() {
        for (let i = 0; i < 3; i++) {
            this.birds.push({
                x: Math.random() * this.birdsCanvas.width,
                y: Math.random() * this.birdsCanvas.height * 0.3 + 50,
                speed: Math.random() * 1.5 + 1,
                frame: 0
            });
        }
    }

    drawBirds() {
        const ctx = this.birdsCtx;
        ctx.clearRect(0, 0, this.birdsCanvas.width, this.birdsCanvas.height);

        this.birds.forEach(bird => {
            bird.x += bird.speed;
            bird.frame += 0.2;

            if (bird.x > this.birdsCanvas.width + 20) {
                bird.x = -20;
                bird.y = Math.random() * this.birdsCanvas.height * 0.3 + 50;
            }

            // 像素鸟动画
            ctx.fillStyle = '#000';
            const wingUp = Math.sin(bird.frame) > 0;

            if (wingUp) {
                // 翅膀向上
                ctx.fillRect(bird.x, bird.y, 12, 4);
                ctx.fillRect(bird.x - 4, bird.y - 4, 4, 4);
                ctx.fillRect(bird.x + 12, bird.y - 4, 4, 4);
            } else {
                // 翅膀向下
                ctx.fillRect(bird.x, bird.y, 12, 4);
                ctx.fillRect(bird.x - 4, bird.y + 4, 4, 4);
                ctx.fillRect(bird.x + 12, bird.y + 4, 4, 4);
            }
        });
    }

    // 像素角色
    drawCharacter() {
        const ctx = this.characterCtx;
        ctx.clearRect(0, 0, this.characterCanvas.width, this.characterCanvas.height);

        this.characterFrame += 0.1;
        this.characterY = Math.sin(this.characterFrame) * 5;

        const baseY = this.characterCanvas.height - 50;
        const pixelSize = 4;

        // 像素角色（类似马里奥）
        const colors = {
            skin: '#ffcc99',
            hat: '#ff0000',
            shirt: '#0000ff',
            pants: '#663300'
        };

        // 头部
        ctx.fillStyle = colors.skin;
        ctx.fillRect(this.characterX + pixelSize * 2, baseY - pixelSize * 6 + this.characterY, pixelSize * 4, pixelSize * 2);

        // 帽子
        ctx.fillStyle = colors.hat;
        ctx.fillRect(this.characterX + pixelSize, baseY - pixelSize * 8 + this.characterY, pixelSize * 6, pixelSize * 2);

        // 身体
        ctx.fillStyle = colors.shirt;
        ctx.fillRect(this.characterX + pixelSize * 2, baseY - pixelSize * 4 + this.characterY, pixelSize * 4, pixelSize * 3);

        // 手臂（摆动）
        const armOffset = Math.sin(this.characterFrame * 2) * 2;
        ctx.fillRect(this.characterX + pixelSize, baseY - pixelSize * 3 + this.characterY + armOffset, pixelSize, pixelSize * 2);
        ctx.fillRect(this.characterX + pixelSize * 6, baseY - pixelSize * 3 + this.characterY - armOffset, pixelSize, pixelSize * 2);

        // 腿（摆动）
        const legOffset = Math.sin(this.characterFrame * 2) * 2;
        ctx.fillStyle = colors.pants;
        ctx.fillRect(this.characterX + pixelSize * 2, baseY - pixelSize + this.characterY + legOffset, pixelSize, pixelSize * 2);
        ctx.fillRect(this.characterX + pixelSize * 4, baseY - pixelSize + this.characterY - legOffset, pixelSize, pixelSize * 2);
    }

    // 像素烟花
    createFirework(x, y) {
        const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff'];
        const color = colors[Math.floor(Math.random() * colors.length)];

        for (let i = 0; i < 20; i++) {
            const angle = (Math.PI * 2 * i) / 20;
            this.fireworks.push({
                x: x || Math.random() * this.birdsCanvas.width,
                y: y || Math.random() * this.birdsCanvas.height * 0.5,
                vx: Math.cos(angle) * (Math.random() * 3 + 2),
                vy: Math.sin(angle) * (Math.random() * 3 + 2),
                life: 60,
                color: color,
                size: 8
            });
        }
    }

    drawFireworks() {
        const ctx = this.birdsCtx;

        this.fireworks = this.fireworks.filter(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.1; // 重力
            p.life--;

            if (p.life > 0) {
                ctx.fillStyle = p.color;
                ctx.fillRect(p.x, p.y, p.size, p.size);
                return true;
            }
            return false;
        });
    }

    // 更新分数
    updateScore() {
        let score = 0;
        setInterval(() => {
            score += Math.floor(Math.random() * 100) + 10;
            document.getElementById('score').textContent = score.toString().padStart(6, '0');

            const level = Math.floor(score / 1000) + 1;
            document.getElementById('level').textContent = level.toString().padStart(2, '0');
        }, 2000);
    }

    animate() {
        this.scrollOffset += 1;

        this.drawStars();
        this.drawMountains();
        this.drawClouds();
        this.drawCity();
        this.drawBirds();
        this.drawCharacter();
        this.drawFireworks();

        requestAnimationFrame(() => this.animate());
    }
}

// 全局函数
let pixelBg;
let soundEnabled = false;

function createFirework() {
    if (pixelBg) {
        pixelBg.createFirework();
    }
}

function toggleSound() {
    soundEnabled = !soundEnabled;
    document.getElementById('soundIcon').textContent = soundEnabled ? '🔊' : '🔇';
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    pixelBg = new PixelBackground();

    // 点击创建烟花
    document.addEventListener('click', (e) => {
        if (e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') {
            pixelBg.createFirework(e.clientX, e.clientY);
        }
    });
});
