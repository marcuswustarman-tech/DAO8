// 星际穿越 - 3D飞行躲避游戏
class FlightGame {
    constructor() {
        this.container = document.getElementById('game-container');

        // 游戏状态
        this.isPlaying = false;
        this.isGameOver = false;
        this.distance = 0;
        this.speed = 0.5; // 固定速度，慢速飞行

        // Three.js 核心
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.plane = null;
        this.obstacles = [];
        this.stars = null;
        this.explosionParticles = [];

        // 鼠标控制
        this.mouse = { x: 0, y: 0 };
        this.targetPosition = { x: 0, y: 0 };

        // 障碍物生成
        this.obstacleSpawnTimer = 0;
        this.obstacleSpawnInterval = 2000; // 2秒生成一个（稀疏）

        this.init();
    }

    init() {
        this.setupScene();
        this.createPlane();
        this.createStarField();
        this.setupLights();
        this.setupControls();
        this.startGame();
        this.animate();
    }

    // 初始化Three.js场景
    setupScene() {
        // 场景
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000000);
        this.scene.fog = new THREE.FogExp2(0x000000, 0.005);

        // 相机 - 第三人称视角
        this.camera = new THREE.PerspectiveCamera(
            60,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 3, 8);
        this.camera.lookAt(0, 0, -10);

        // 渲染器
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: false
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.container.appendChild(this.renderer.domElement);

        // 窗口调整
        window.addEventListener('resize', () => this.onResize());
    }

    // 创建飞机
    createPlane() {
        const planeGroup = new THREE.Group();

        // 机身（三角锥）
        const bodyGeometry = new THREE.ConeGeometry(0.3, 1.2, 4);
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: 0x111111,
            metalness: 0.8,
            roughness: 0.2,
            emissive: 0x222222,
            emissiveIntensity: 0.5
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.rotation.x = Math.PI / 2;
        planeGroup.add(body);

        // 发光边缘
        const edgesGeometry = new THREE.EdgesGeometry(bodyGeometry);
        const edgesMaterial = new THREE.LineBasicMaterial({
            color: 0x00ffff,
            linewidth: 2
        });
        const edges = new THREE.LineSegments(edgesGeometry, edgesMaterial);
        edges.rotation.x = Math.PI / 2;
        planeGroup.add(edges);

        // 机翼（左）
        const wingGeometry = new THREE.BoxGeometry(1.5, 0.05, 0.5);
        const wingMaterial = new THREE.MeshStandardMaterial({
            color: 0x111111,
            metalness: 0.8,
            roughness: 0.2,
            emissive: 0xff0000,
            emissiveIntensity: 0.3
        });
        const leftWing = new THREE.Mesh(wingGeometry, wingMaterial);
        leftWing.position.set(-0.75, 0, 0.2);
        planeGroup.add(leftWing);

        // 机翼边缘（左）
        const wingEdges = new THREE.EdgesGeometry(wingGeometry);
        const wingEdgesMat = new THREE.LineBasicMaterial({ color: 0xff0000 });
        const leftWingEdge = new THREE.LineSegments(wingEdges, wingEdgesMat);
        leftWingEdge.position.copy(leftWing.position);
        planeGroup.add(leftWingEdge);

        // 机翼（右）
        const rightWing = new THREE.Mesh(wingGeometry, wingMaterial);
        rightWing.position.set(0.75, 0, 0.2);
        planeGroup.add(rightWing);

        const rightWingEdge = new THREE.LineSegments(wingEdges, wingEdgesMat);
        rightWingEdge.position.copy(rightWing.position);
        planeGroup.add(rightWingEdge);

        // 尾焰（淡淡的光痕迹）
        this.createTrail(planeGroup);

        // 位置：屏幕下方1/3处
        planeGroup.position.y = -2;
        planeGroup.position.z = 0;

        this.plane = planeGroup;
        this.scene.add(this.plane);
    }

    // 创建尾焰光迹
    createTrail(planeGroup) {
        const trailGeometry = new THREE.CylinderGeometry(0.1, 0.05, 2, 8);
        const trailMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.3
        });
        const trail = new THREE.Mesh(trailGeometry, trailMaterial);
        trail.rotation.x = Math.PI / 2;
        trail.position.z = 1;
        planeGroup.add(trail);

        // 发光效果
        const glowGeometry = new THREE.CylinderGeometry(0.15, 0.08, 2, 8);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.1
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        glow.rotation.x = Math.PI / 2;
        glow.position.z = 1;
        planeGroup.add(glow);
    }

    // 创建星空背景
    createStarField() {
        const starGeometry = new THREE.BufferGeometry();
        const starCount = 1000;
        const positions = new Float32Array(starCount * 3);
        const colors = new Float32Array(starCount * 3);

        for (let i = 0; i < starCount; i++) {
            // 位置
            positions[i * 3] = (Math.random() - 0.5) * 200;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 200;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 200 - 50;

            // 颜色（淡色）
            const brightness = Math.random() * 0.3 + 0.1; // 0.1-0.4 暗淡
            colors[i * 3] = brightness;
            colors[i * 3 + 1] = brightness;
            colors[i * 3 + 2] = brightness;
        }

        starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        starGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const starMaterial = new THREE.PointsMaterial({
            size: 0.1,
            vertexColors: true,
            transparent: true,
            opacity: 0.6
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

        // 边缘光
        const backLight = new THREE.DirectionalLight(0x00ffff, 0.3);
        backLight.position.set(0, 0, -10);
        this.scene.add(backLight);
    }

    // 控制设置
    setupControls() {
        // 鼠标移动
        document.addEventListener('mousemove', (e) => {
            if (!this.isPlaying || this.isGameOver) return;

            // 将鼠标位置转换为世界坐标
            this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

            // 映射到飞机可移动范围
            this.targetPosition.x = this.mouse.x * 6;
            this.targetPosition.y = this.mouse.y * 4;
        });

        // 更新光标位置（用于CSS）
        document.addEventListener('mousemove', (e) => {
            document.body.style.setProperty('--mouse-x', e.clientX + 'px');
            document.body.style.setProperty('--mouse-y', e.clientY + 'px');
        });

        // 重新开始按钮
        document.getElementById('restartBtn').addEventListener('click', () => {
            this.restartGame();
        });
    }

    // 创建障碍物
    createObstacle() {
        const types = ['box', 'cone', 'octahedron', 'torus'];
        const type = types[Math.floor(Math.random() * types.length)];

        let geometry;
        switch(type) {
            case 'box':
                geometry = new THREE.BoxGeometry(1, 1, 1);
                break;
            case 'cone':
                geometry = new THREE.ConeGeometry(0.5, 1.5, 6);
                break;
            case 'octahedron':
                geometry = new THREE.OctahedronGeometry(0.8);
                break;
            case 'torus':
                geometry = new THREE.TorusGeometry(0.6, 0.2, 8, 16);
                break;
        }

        // 混合颜色
        const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff, 0xffffff];
        const color = colors[Math.floor(Math.random() * colors.length)];

        // 主要颜色亮黑，边缘发光
        const material = new THREE.MeshStandardMaterial({
            color: 0x0a0a0a,
            metalness: 0.7,
            roughness: 0.3,
            emissive: color,
            emissiveIntensity: 0.5
        });

        const mesh = new THREE.Mesh(geometry, material);

        // 发光边缘
        const edgesGeometry = new THREE.EdgesGeometry(geometry);
        const edgesMaterial = new THREE.LineBasicMaterial({
            color: color,
            linewidth: 2
        });
        const edges = new THREE.LineSegments(edgesGeometry, edgesMaterial);
        mesh.add(edges);

        // 随机位置（从远处生成）
        mesh.position.x = (Math.random() - 0.5) * 12;
        mesh.position.y = (Math.random() - 0.5) * 8;
        mesh.position.z = -100; // 从远处消失点

        // 随机旋转速度
        mesh.userData = {
            rotationSpeed: {
                x: (Math.random() - 0.5) * 0.02,
                y: (Math.random() - 0.5) * 0.02,
                z: (Math.random() - 0.5) * 0.02
            },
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
            const obstacleBox = new THREE.Box3().setFromObject(obstacle);

            if (planeBox.intersectsBox(obstacleBox)) {
                // 碰撞！
                this.onCollision(obstacle);
                return true;
            }
        }

        return false;
    }

    // 碰撞处理
    onCollision(obstacle) {
        this.isGameOver = true;
        this.isPlaying = false;

        // 障碍物破碎效果
        this.shatterObstacle(obstacle);

        // 显示游戏结束
        setTimeout(() => {
            this.showGameOver();
        }, 500);
    }

    // 障碍物破碎
    shatterObstacle(obstacle) {
        const color = obstacle.userData.originalColor;
        const position = obstacle.position.clone();

        // 创建破碎碎片
        for (let i = 0; i < 20; i++) {
            const fragmentGeometry = new THREE.BoxGeometry(0.1, 0.1, 0.1);
            const fragmentMaterial = new THREE.MeshBasicMaterial({
                color: color,
                transparent: true,
                opacity: 1
            });
            const fragment = new THREE.Mesh(fragmentGeometry, fragmentMaterial);

            fragment.position.copy(position);

            // 随机飞散方向
            fragment.userData = {
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * 0.5,
                    (Math.random() - 0.5) * 0.5,
                    (Math.random() - 0.5) * 0.5
                ),
                life: 60
            };

            this.explosionParticles.push(fragment);
            this.scene.add(fragment);
        }

        // 移除原障碍物
        this.scene.remove(obstacle);
        const index = this.obstacles.indexOf(obstacle);
        if (index > -1) {
            this.obstacles.splice(index, 1);
        }
    }

    // 显示游戏结束
    showGameOver() {
        const status = document.getElementById('gameStatus');
        const message = document.getElementById('statusMessage');
        const restartBtn = document.getElementById('restartBtn');
        const hintText = document.getElementById('hintText');

        message.textContent = `飞行距离: ${Math.floor(this.distance)}M`;
        restartBtn.style.display = 'block';
        status.classList.add('show');
        hintText.style.display = 'none';
    }

    // 重新开始
    restartGame() {
        // 清理场景
        this.obstacles.forEach(obs => this.scene.remove(obs));
        this.obstacles = [];
        this.explosionParticles.forEach(p => this.scene.remove(p));
        this.explosionParticles = [];

        // 重置状态
        this.distance = 0;
        this.isGameOver = false;
        this.obstacleSpawnTimer = 0;

        // 重置飞机位置
        this.plane.position.x = 0;
        this.plane.position.y = -2;
        this.targetPosition = { x: 0, y: -2 };

        // 隐藏UI
        document.getElementById('gameStatus').classList.remove('show');
        document.getElementById('restartBtn').style.display = 'none';
        document.getElementById('hintText').style.display = 'block';

        this.startGame();
    }

    // 开始游戏
    startGame() {
        this.isPlaying = true;
    }

    // 窗口调整
    onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    // 更新
    update(deltaTime) {
        if (!this.isPlaying || this.isGameOver) return;

        // 飞机平滑追踪鼠标（有惯性）
        const lerpFactor = 0.05; // 追踪速度
        this.plane.position.x += (this.targetPosition.x - this.plane.position.x) * lerpFactor;
        this.plane.position.y += (this.targetPosition.y - this.plane.position.y) * lerpFactor;

        // 限制飞机在屏幕范围内
        this.plane.position.x = Math.max(-8, Math.min(8, this.plane.position.x));
        this.plane.position.y = Math.max(-5, Math.min(3, this.plane.position.y));

        // 飞机朝向倾斜
        const targetRotation = -this.mouse.x * 0.3;
        this.plane.rotation.z += (targetRotation - this.plane.rotation.z) * 0.1;
        this.plane.rotation.x = -this.mouse.y * 0.2;

        // 更新距离
        this.distance += this.speed;
        document.getElementById('distance').textContent = Math.floor(this.distance);

        // 星空移动
        if (this.stars) {
            const positions = this.stars.geometry.attributes.position.array;
            for (let i = 0; i < positions.length; i += 3) {
                positions[i + 2] += this.speed * 0.5;

                // 循环利用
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

            // 向前移动
            obstacle.position.z += this.speed * 2;

            // 旋转
            obstacle.rotation.x += obstacle.userData.rotationSpeed.x;
            obstacle.rotation.y += obstacle.userData.rotationSpeed.y;
            obstacle.rotation.z += obstacle.userData.rotationSpeed.z;

            // 移除超出范围的障碍物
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
            particle.material.opacity = particle.userData.life / 60;

            if (particle.userData.life <= 0) {
                this.scene.remove(particle);
                this.explosionParticles.splice(i, 1);
            }
        }

        // 碰撞检测
        this.checkCollision();
    }

    // 主循环
    animate() {
        requestAnimationFrame(() => this.animate());

        const deltaTime = 16; // 约60fps
        this.update(deltaTime);

        this.renderer.render(this.scene, this.camera);
    }
}

// 初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    new FlightGame();
});
