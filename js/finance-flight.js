// 金融穿越 - 金融主题3D飞行游戏
class FinanceFlightGame {
    constructor() {
        this.container = document.getElementById('game-container');

        // 游戏状态
        this.isPlaying = false;
        this.isGameOver = false;
        this.portfolioValue = 10000; // 初始资金 $10,000
        this.initialValue = 10000;
        this.successCount = 0;
        this.tradingDays = 0;
        this.speed = 0.4; // 慢速

        // 市场状态
        this.marketCondition = 'bull'; // bull, bear, volatile
        this.volatility = 0.3; // 0-1
        this.marketPrices = {
            btc: 65432,
            eth: 3421,
            nasdaq: 15234,
            sp500: 4567
        };

        // Three.js核心
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.plane = null;
        this.obstacles = [];
        this.stars = null;
        this.explosionParticles = [];

        // 控制
        this.mouse = { x: 0, y: 0 };
        this.targetPosition = { x: 0, y: 0 };

        // 障碍物生成
        this.obstacleSpawnTimer = 0;
        this.obstacleSpawnInterval = 1500; // 根据波动率调整

        this.init();
    }

    init() {
        this.setupScene();
        this.createPlane();
        this.createStarField();
        this.setupLights();
        this.setupControls();
        this.initMarketData();
        this.setMarketCondition();
        this.startGame();
        this.animate();
        this.updateMarketTicker();
    }

    // Three.js场景
    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0e14);
        this.scene.fog = new THREE.FogExp2(0x0a0e14, 0.003);

        this.camera = new THREE.PerspectiveCamera(
            60,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 3, 8);
        this.camera.lookAt(0, 0, -10);

        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: false
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.container.appendChild(this.renderer.domElement);

        window.addEventListener('resize', () => this.onResize());
    }

    // 创建飞机（货币符号）
    createPlane() {
        const planeGroup = new THREE.Group();

        // 使用美元符号造型
        const bodyGeometry = new THREE.CylinderGeometry(0.15, 0.15, 1.2, 6);
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: 0xFFD700, // 金色
            metalness: 0.9,
            roughness: 0.1,
            emissive: 0xFFD700,
            emissiveIntensity: 0.3
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.rotation.x = Math.PI / 2;
        planeGroup.add(body);

        // 发光边缘
        const edgesGeometry = new THREE.EdgesGeometry(bodyGeometry);
        const edgesMaterial = new THREE.LineBasicMaterial({
            color: 0xFFFFFF,
            linewidth: 2
        });
        const edges = new THREE.LineSegments(edgesGeometry, edgesMaterial);
        edges.rotation.x = Math.PI / 2;
        planeGroup.add(edges);

        // S形装饰（象征美元符号）
        const ringGeometry1 = new THREE.TorusGeometry(0.25, 0.05, 8, 16, Math.PI);
        const ringMaterial = new THREE.MeshStandardMaterial({
            color: 0xFFD700,
            metalness: 0.9,
            roughness: 0.1
        });
        const ring1 = new THREE.Mesh(ringGeometry1, ringMaterial);
        ring1.position.z = 0.2;
        ring1.rotation.y = Math.PI;
        planeGroup.add(ring1);

        const ring2 = new THREE.Mesh(ringGeometry1, ringMaterial);
        ring2.position.z = -0.2;
        planeGroup.add(ring2);

        // 尾焰
        this.createTrail(planeGroup);

        planeGroup.position.y = -2;
        planeGroup.position.z = 0;

        this.plane = planeGroup;
        this.scene.add(this.plane);
    }

    // 尾焰
    createTrail(planeGroup) {
        const trailGeometry = new THREE.CylinderGeometry(0.08, 0.03, 1.5, 8);
        const trailMaterial = new THREE.MeshBasicMaterial({
            color: 0xFFD700,
            transparent: true,
            opacity: 0.4
        });
        const trail = new THREE.Mesh(trailGeometry, trailMaterial);
        trail.rotation.x = Math.PI / 2;
        trail.position.z = 1;
        planeGroup.add(trail);
    }

    // 星空
    createStarField() {
        const starGeometry = new THREE.BufferGeometry();
        const starCount = 800;
        const positions = new Float32Array(starCount * 3);
        const colors = new Float32Array(starCount * 3);

        for (let i = 0; i < starCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 200;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 200;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 200 - 50;

            // 淡色星星
            const brightness = Math.random() * 0.2 + 0.1;
            colors[i * 3] = brightness;
            colors[i * 3 + 1] = brightness;
            colors[i * 3 + 2] = brightness * 1.2; // 微蓝色调
        }

        starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        starGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const starMaterial = new THREE.PointsMaterial({
            size: 0.12,
            vertexColors: true,
            transparent: true,
            opacity: 0.7
        });

        this.stars = new THREE.Points(starGeometry, starMaterial);
        this.scene.add(this.stars);
    }

    // 光照
    setupLights() {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
        directionalLight.position.set(5, 10, 5);
        this.scene.add(directionalLight);

        // 根据市场状态改变光照颜色
        this.marketLight = new THREE.DirectionalLight(0x00ff88, 0.3);
        this.marketLight.position.set(0, 5, -10);
        this.scene.add(this.marketLight);
    }

    // 控制
    setupControls() {
        document.addEventListener('mousemove', (e) => {
            if (!this.isPlaying || this.isGameOver) return;

            this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

            this.targetPosition.x = this.mouse.x * 6;
            this.targetPosition.y = this.mouse.y * 4;
        });

        document.addEventListener('mousemove', (e) => {
            document.body.style.setProperty('--mouse-x', e.clientX + 'px');
            document.body.style.setProperty('--mouse-y', e.clientY + 'px');
        });

        document.getElementById('restartBtn').addEventListener('click', () => {
            this.restartGame();
        });
    }

    // 初始化市场数据
    initMarketData() {
        this.updatePortfolioDisplay();
    }

    // 设置市场状态
    setMarketCondition() {
        const conditions = ['bull', 'bear', 'volatile'];
        this.marketCondition = conditions[Math.floor(Math.random() * conditions.length)];

        const statusIcon = document.querySelector('.status-icon');
        const statusText = document.getElementById('marketText');

        switch(this.marketCondition) {
            case 'bull':
                statusIcon.textContent = '📈';
                statusText.textContent = '牛市';
                statusText.className = 'status-text';
                this.volatility = 0.2;
                this.obstacleSpawnInterval = 2000;
                this.marketLight.color.setHex(0x00ff88);
                this.scene.fog.color.setHex(0x0a1410);
                break;
            case 'bear':
                statusIcon.textContent = '📉';
                statusText.textContent = '熊市';
                statusText.className = 'status-text bear';
                this.volatility = 0.5;
                this.obstacleSpawnInterval = 1500;
                this.marketLight.color.setHex(0xff4444);
                this.scene.fog.color.setHex(0x140a0a);
                break;
            case 'volatile':
                statusIcon.textContent = '⚡';
                statusText.textContent = '震荡市';
                statusText.className = 'status-text';
                this.volatility = 0.8;
                this.obstacleSpawnInterval = 1000;
                this.marketLight.color.setHex(0xffaa00);
                this.scene.fog.color.setHex(0x14100a);
                break;
        }

        document.getElementById('volatilityFill').style.width = (this.volatility * 100) + '%';
    }

    // 更新市场行情ticker
    updateMarketTicker() {
        setInterval(() => {
            // 模拟价格波动
            const changePercent = (Math.random() - 0.5) * this.volatility * 5;

            this.marketPrices.btc *= (1 + changePercent / 100);
            this.marketPrices.eth *= (1 + changePercent / 100);
            this.marketPrices.nasdaq *= (1 + changePercent / 1000);
            this.marketPrices.sp500 *= (1 + changePercent / 1000);

            // 更新显示
            document.getElementById('btcPrice').textContent = '$' + this.marketPrices.btc.toFixed(2);
            document.getElementById('ethPrice').textContent = '$' + this.marketPrices.eth.toFixed(2);
            document.getElementById('nasdaqPrice').textContent = this.marketPrices.nasdaq.toFixed(2);
            document.getElementById('sp500Price').textContent = this.marketPrices.sp500.toFixed(2);

            // 涨跌颜色
            const btcChange = document.getElementById('btcChange');
            const change = (Math.random() - 0.5) * 5;
            btcChange.textContent = (change > 0 ? '+' : '') + change.toFixed(2) + '%';
            btcChange.className = 'change ' + (change > 0 ? 'up' : 'down');

            // 复制到其他ticker
            ['ethChange', 'nasdaqChange', 'sp500Change'].forEach((id, index) => {
                const ch = (Math.random() - 0.5) * 3;
                const el = document.getElementById(id);
                el.textContent = (ch > 0 ? '+' : '') + ch.toFixed(2) + '%';
                el.className = 'change ' + (ch > 0 ? 'up' : 'down');
            });

        }, 2000);
    }

    // 创建K线障碍物
    createObstacle() {
        const isGreen = Math.random() > 0.5; // 50%概率绿色（涨）或红色（跌）

        // K线形状（长方体）
        const bodyHeight = Math.random() * 1.5 + 0.8;
        const geometry = new THREE.BoxGeometry(0.6, bodyHeight, 0.3);

        const color = isGreen ? 0x00ff88 : 0xff4444;
        const material = new THREE.MeshStandardMaterial({
            color: 0x0a0a0a,
            metalness: 0.7,
            roughness: 0.3,
            emissive: color,
            emissiveIntensity: 0.6
        });

        const mesh = new THREE.Mesh(geometry, material);

        // 发光边缘
        const edgesGeometry = new THREE.EdgesGeometry(geometry);
        const edgesMaterial = new THREE.LineBasicMaterial({
            color: color,
            linewidth: 3
        });
        const edges = new THREE.LineSegments(edgesGeometry, edgesMaterial);
        mesh.add(edges);

        // 影线（上下细线）
        const wickGeometry = new THREE.BoxGeometry(0.1, bodyHeight * 1.5, 0.1);
        const wickMaterial = new THREE.MeshBasicMaterial({ color: color });
        const wick = new THREE.Mesh(wickGeometry, wickMaterial);
        mesh.add(wick);

        // 随机位置
        mesh.position.x = (Math.random() - 0.5) * 12;
        mesh.position.y = (Math.random() - 0.5) * 8;
        mesh.position.z = -100;

        mesh.userData = {
            isGreen: isGreen,
            value: Math.floor(Math.random() * 500) + 100,
            originalColor: color,
            edges: edges
        };

        this.obstacles.push(mesh);
        this.scene.add(mesh);
    }

    // 碰撞检测
    checkCollision() {
        const planeBox = new THREE.Box3().setFromObject(this.plane);

        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const obstacle = this.obstacles[i];

            // 只检测红色K线碰撞
            if (!obstacle.userData.isGreen) {
                const obstacleBox = new THREE.Box3().setFromObject(obstacle);

                if (planeBox.intersectsBox(obstacleBox)) {
                    this.onCollision(obstacle);
                    return true;
                }
            } else {
                // 绿色K线 - 检测是否穿过（获得收益）
                const obstacleBox = new THREE.Box3().setFromObject(obstacle);

                if (planeBox.intersectsBox(obstacleBox) && !obstacle.userData.collected) {
                    obstacle.userData.collected = true;
                    this.onCollectGreen(obstacle);
                }
            }
        }

        return false;
    }

    // 碰撞红色K线（亏损）
    onCollision(obstacle) {
        this.isGameOver = true;
        this.isPlaying = false;

        this.shatterObstacle(obstacle);

        setTimeout(() => {
            this.showGameOver();
        }, 500);
    }

    // 收集绿色K线（盈利）
    onCollectGreen(obstacle) {
        const profit = obstacle.userData.value;
        this.portfolioValue += profit;
        this.successCount++;

        // 绿色闪光效果
        obstacle.material.emissiveIntensity = 2;
        setTimeout(() => {
            this.scene.remove(obstacle);
            const index = this.obstacles.indexOf(obstacle);
            if (index > -1) {
                this.obstacles.splice(index, 1);
            }
        }, 100);

        this.updatePortfolioDisplay();
    }

    // 障碍物破碎
    shatterObstacle(obstacle) {
        const color = obstacle.userData.originalColor;
        const position = obstacle.position.clone();

        for (let i = 0; i < 30; i++) {
            const fragmentGeometry = new THREE.BoxGeometry(0.15, 0.15, 0.15);
            const fragmentMaterial = new THREE.MeshBasicMaterial({
                color: color,
                transparent: true,
                opacity: 1
            });
            const fragment = new THREE.Mesh(fragmentGeometry, fragmentMaterial);

            fragment.position.copy(position);

            fragment.userData = {
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * 0.4,
                    (Math.random() - 0.5) * 0.4,
                    (Math.random() - 0.5) * 0.4
                ),
                life: 80
            };

            this.explosionParticles.push(fragment);
            this.scene.add(fragment);
        }

        this.scene.remove(obstacle);
        const index = this.obstacles.indexOf(obstacle);
        if (index > -1) {
            this.obstacles.splice(index, 1);
        }
    }

    // 更新投资组合显示
    updatePortfolioDisplay() {
        document.getElementById('portfolioValue').textContent =
            '$' + this.portfolioValue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });

        const roi = ((this.portfolioValue - this.initialValue) / this.initialValue * 100);
        const roiElement = document.getElementById('roiValue');
        roiElement.textContent = (roi > 0 ? '+' : '') + roi.toFixed(2) + '%';
        roiElement.className = 'roi-value ' + (roi >= 0 ? 'positive' : 'negative');

        document.getElementById('successCount').textContent = this.successCount;
        document.getElementById('tradingDays').textContent = this.tradingDays;
    }

    // Game Over
    showGameOver() {
        const status = document.getElementById('gameStatus');
        const message = document.getElementById('statusMessage');
        const finalStats = document.getElementById('finalStats');
        const restartBtn = document.getElementById('restartBtn');
        const hintText = document.getElementById('hintText');

        const roi = ((this.portfolioValue - this.initialValue) / this.initialValue * 100);
        const sharpeRatio = (roi / (this.volatility * 100)).toFixed(2);

        message.textContent = this.portfolioValue < this.initialValue ? '市场崩盘！' : '交易结束';

        finalStats.innerHTML = `
            <div>最终资产: <strong>$${this.portfolioValue.toLocaleString('en-US')}</strong></div>
            <div>投资回报率: <strong>${(roi > 0 ? '+' : '')}${roi.toFixed(2)}%</strong></div>
            <div>成功避险: <strong>${this.successCount}次</strong></div>
            <div>交易天数: <strong>${this.tradingDays}天</strong></div>
            <div>夏普比率: <strong>${sharpeRatio}</strong></div>
            <div>市场环境: <strong>${this.marketCondition === 'bull' ? '牛市' : this.marketCondition === 'bear' ? '熊市' : '震荡市'}</strong></div>
        `;

        restartBtn.style.display = 'block';
        status.classList.add('show');
        hintText.style.display = 'none';
    }

    // 重新开始
    restartGame() {
        this.obstacles.forEach(obs => this.scene.remove(obs));
        this.obstacles = [];
        this.explosionParticles.forEach(p => this.scene.remove(p));
        this.explosionParticles = [];

        this.portfolioValue = 10000;
        this.successCount = 0;
        this.tradingDays = 0;
        this.isGameOver = false;
        this.obstacleSpawnTimer = 0;

        this.plane.position.x = 0;
        this.plane.position.y = -2;
        this.targetPosition = { x: 0, y: -2 };

        document.getElementById('gameStatus').classList.remove('show');
        document.getElementById('restartBtn').style.display = 'none';
        document.getElementById('hintText').style.display = 'block';

        this.setMarketCondition();
        this.updatePortfolioDisplay();
        this.startGame();
    }

    startGame() {
        this.isPlaying = true;
    }

    onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    update(deltaTime) {
        if (!this.isPlaying || this.isGameOver) return;

        // 飞机追踪
        const lerpFactor = 0.05;
        this.plane.position.x += (this.targetPosition.x - this.plane.position.x) * lerpFactor;
        this.plane.position.y += (this.targetPosition.y - this.plane.position.y) * lerpFactor;

        this.plane.position.x = Math.max(-8, Math.min(8, this.plane.position.x));
        this.plane.position.y = Math.max(-5, Math.min(3, this.plane.position.y));

        // 飞机倾斜
        const targetRotation = -this.mouse.x * 0.3;
        this.plane.rotation.z += (targetRotation - this.plane.rotation.z) * 0.1;
        this.plane.rotation.x = -this.mouse.y * 0.2;

        // 更新交易天数
        this.tradingDays = Math.floor(Date.now() / 1000 - this.startTime) / 10;
        document.getElementById('tradingDays').textContent = Math.floor(this.tradingDays);

        // 星空移动
        if (this.stars) {
            const positions = this.stars.geometry.attributes.position.array;
            for (let i = 0; i < positions.length; i += 3) {
                positions[i + 2] += this.speed * 0.5;
                if (positions[i + 2] > 20) {
                    positions[i + 2] = -100;
                }
            }
            this.stars.geometry.attributes.position.needsUpdate = true;
        }

        // 障碍物生成
        this.obstacleSpawnTimer += deltaTime;
        if (this.obstacleSpawnTimer >= this.obstacleSpawnInterval) {
            this.createObstacle();
            this.obstacleSpawnTimer = 0;
        }

        // 更新障碍物
        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const obstacle = this.obstacles[i];
            obstacle.position.z += this.speed * 2;

            if (obstacle.position.z > 10) {
                this.scene.remove(obstacle);
                this.obstacles.splice(i, 1);
            }
        }

        // 更新爆炸粒子
        for (let i = this.explosionParticles.length - 1; i >= 0; i--) {
            const particle = this.explosionParticles[i];
            particle.position.add(particle.userData.velocity);
            particle.userData.life--;
            particle.material.opacity = particle.userData.life / 80;

            if (particle.userData.life <= 0) {
                this.scene.remove(particle);
                this.explosionParticles.splice(i, 1);
            }
        }

        this.checkCollision();
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const deltaTime = 16;
        this.update(deltaTime);

        this.renderer.render(this.scene, this.camera);
    }
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    const game = new FinanceFlightGame();
    game.startTime = Date.now() / 1000;
});
