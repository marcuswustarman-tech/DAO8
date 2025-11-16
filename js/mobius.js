// 专业级莫比乌斯环系统 - 使用高级Three.js技术
class MobiusBackground {
    constructor() {
        this.particleFlowCanvas = document.getElementById('particleFlowCanvas');
        this.gridCanvas = document.getElementById('gridCanvas');

        this.particleFlowCtx = this.particleFlowCanvas.getContext('2d');
        this.gridCtx = this.gridCanvas.getContext('2d');

        this.flowParticles = [];
        this.ripples = [];
        this.isDarkMode = true;

        this.rotationSpeed = 1;
        this.particleDensity = 100;

        // 性能
        this.time = 0;
        this.clock = null;

        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());

        this.init3DScene();
        this.createFlowParticles();
        this.setupControls();
        this.setupPostProcessing();

        this.animate();
    }

    resize() {
        const width = window.innerWidth;
        const height = window.innerHeight;

        this.particleFlowCanvas.width = width;
        this.particleFlowCanvas.height = height;
        this.gridCanvas.width = width;
        this.gridCanvas.height = height;

        if (this.camera) {
            this.camera.aspect = width / height;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(width, height);
        }
    }

    // 高级Three.js场景 - 带后期处理
    init3DScene() {
        const container = document.getElementById('three-container');

        // 场景和相机
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x000000, 0.002);

        this.camera = new THREE.PerspectiveCamera(
            60,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 2, 8);
        this.camera.lookAt(0, 0, 0);

        // 渲染器 - 高级设置
        this.renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
            powerPreference: "high-performance"
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.0;

        container.appendChild(this.renderer.domElement);

        this.clock = new THREE.Clock();

        // 创建高级莫比乌斯环
        this.createAdvancedMobiusStrip();

        // 环境光照设置
        this.setupLighting();

        // 粒子系统（3D）
        this.create3DParticles();

        // 交互控制
        this.setupInteraction();
    }

    // 创建专业级莫比乌斯环 - 使用参数曲面
    createAdvancedMobiusStrip() {
        // 使用ParametricGeometry创建精确的莫比乌斯带
        const mobiusFunction = (u, v, target) => {
            u = u * Math.PI * 2;
            v = (v - 0.5) * 2;

            const R = 2;
            const w = 1.5;

            const x = (R + v * Math.cos(u / 2)) * Math.cos(u);
            const y = (R + v * Math.cos(u / 2)) * Math.sin(u);
            const z = v * Math.sin(u / 2);

            target.set(x, y, z);
        };

        const geometry = new THREE.ParametricGeometry(mobiusFunction, 200, 50);

        // 计算法线和切线
        geometry.computeVertexNormals();
        geometry.computeTangents();

        // 创建高级材质 - PBR工作流
        const material = new THREE.MeshStandardMaterial({
            color: 0xcccccc,
            metalness: 0.6,
            roughness: 0.2,
            transparent: true,
            opacity: 0.95,
            side: THREE.DoubleSide,
            envMapIntensity: 1.0,
            flatShading: false
        });

        this.mobiusStrip = new THREE.Mesh(geometry, material);
        this.mobiusStrip.castShadow = true;
        this.mobiusStrip.receiveShadow = true;
        this.scene.add(this.mobiusStrip);

        // 添加边缘发光
        const edgesGeometry = new THREE.EdgesGeometry(geometry, 15);
        const edgesMaterial = new THREE.LineBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.4,
            linewidth: 1
        });
        this.edges = new THREE.LineSegments(edgesGeometry, edgesMaterial);
        this.mobiusStrip.add(this.edges);

        // 添加辉光效果 - 创建发光版本
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0x888888,
            transparent: true,
            opacity: 0.1,
            side: THREE.DoubleSide
        });
        const glowMesh = new THREE.Mesh(geometry, glowMaterial);
        glowMesh.scale.set(1.05, 1.05, 1.05);
        this.mobiusStrip.add(glowMesh);

        // 添加环境反射
        this.createEnvironmentMap();
    }

    // 创建环境贴图
    createEnvironmentMap() {
        const cubeTextureLoader = new THREE.CubeTextureLoader();
        const urls = Array(6).fill(null);

        // 创建程序化环境贴图
        const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
        pmremGenerator.compileEquirectangularShader();

        // 使用简单的渐变作为环境
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(this.isDarkMode ? 0x000000 : 0xffffff);

        const envMap = pmremGenerator.fromScene(scene).texture;
        this.mobiusStrip.material.envMap = envMap;

        pmremGenerator.dispose();
    }

    // 高级光照系统
    setupLighting() {
        // 环境光
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(ambientLight);

        // 主光源
        const mainLight = new THREE.DirectionalLight(0xffffff, 0.8);
        mainLight.position.set(5, 10, 5);
        mainLight.castShadow = true;
        mainLight.shadow.mapSize.width = 2048;
        mainLight.shadow.mapSize.height = 2048;
        mainLight.shadow.camera.near = 0.5;
        mainLight.shadow.camera.far = 50;
        mainLight.shadow.camera.left = -10;
        mainLight.shadow.camera.right = 10;
        mainLight.shadow.camera.top = 10;
        mainLight.shadow.camera.bottom = -10;
        mainLight.shadow.bias = -0.0001;
        this.mainLight = mainLight;
        this.scene.add(mainLight);

        // 补光
        const fillLight = new THREE.DirectionalLight(0x88ccff, 0.3);
        fillLight.position.set(-5, -5, 5);
        this.fillLight = fillLight;
        this.scene.add(fillLight);

        // 点光源（跟随鼠标）
        const pointLight = new THREE.PointLight(0xffffff, 0.5, 20);
        pointLight.position.set(0, 0, 5);
        this.pointLight = pointLight;
        this.scene.add(pointLight);

        // 边缘光
        const rimLight = new THREE.DirectionalLight(0xaaaaff, 0.3);
        rimLight.position.set(0, 0, -10);
        this.scene.add(rimLight);
    }

    // 3D粒子系统
    create3DParticles() {
        const particlesGeometry = new THREE.BufferGeometry();
        const particleCount = 1000;

        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);
        const velocities = [];

        for (let i = 0; i < particleCount; i++) {
            // 位置 - 围绕莫比乌斯环
            const angle = Math.random() * Math.PI * 2;
            const radius = 2 + (Math.random() - 0.5) * 4;
            const height = (Math.random() - 0.5) * 6;

            positions[i * 3] = Math.cos(angle) * radius;
            positions[i * 3 + 1] = height;
            positions[i * 3 + 2] = Math.sin(angle) * radius;

            // 颜色
            const color = new THREE.Color(this.isDarkMode ? 0xffffff : 0x333333);
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;

            // 大小
            sizes[i] = Math.random() * 3 + 1;

            // 速度
            velocities.push({
                x: (Math.random() - 0.5) * 0.02,
                y: (Math.random() - 0.5) * 0.02,
                z: (Math.random() - 0.5) * 0.02
            });
        }

        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        particlesGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

        const particlesMaterial = new THREE.PointsMaterial({
            size: 0.05,
            vertexColors: true,
            transparent: true,
            opacity: 0.6,
            sizeAttenuation: true,
            blending: THREE.AdditiveBlending
        });

        this.particles3D = new THREE.Points(particlesGeometry, particlesMaterial);
        this.particles3DVelocities = velocities;
        this.scene.add(this.particles3D);
    }

    // 后期处理
    setupPostProcessing() {
        // 这里可以添加Bloom等后期效果
        // 需要额外引入EffectComposer等库
    }

    // 交互控制
    setupInteraction() {
        this.mouseDown = false;
        this.mouseX = 0;
        this.mouseY = 0;
        this.targetRotationX = 0;
        this.targetRotationY = 0;
        this.rotationX = 0;
        this.rotationY = 0;

        // 鼠标拖拽
        this.renderer.domElement.addEventListener('mousedown', (e) => {
            this.mouseDown = true;
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });

        this.renderer.domElement.addEventListener('mousemove', (e) => {
            // 更新点光源位置
            const x = (e.clientX / window.innerWidth) * 2 - 1;
            const y = -(e.clientY / window.innerHeight) * 2 + 1;

            this.pointLight.position.x = x * 10;
            this.pointLight.position.y = y * 10;

            if (this.mouseDown) {
                const deltaX = e.clientX - this.mouseX;
                const deltaY = e.clientY - this.mouseY;

                this.targetRotationY += deltaX * 0.005;
                this.targetRotationX += deltaY * 0.005;

                // 限制X轴旋转
                this.targetRotationX = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, this.targetRotationX));

                this.mouseX = e.clientX;
                this.mouseY = e.clientY;
            }
        });

        window.addEventListener('mouseup', () => {
            this.mouseDown = false;
        });

        // 滚轮缩放
        this.renderer.domElement.addEventListener('wheel', (e) => {
            e.preventDefault();
            const delta = e.deltaY * 0.005;
            this.camera.position.z = Math.max(3, Math.min(15, this.camera.position.z + delta));
        }, { passive: false });

        // 点击波纹
        this.renderer.domElement.addEventListener('click', (e) => {
            this.createRipple(e.clientX, e.clientY);
            this.createParticleBurst();
        });
    }

    // 粒子爆发
    createParticleBurst() {
        // 在莫比乌斯环上创建粒子爆发效果
        // 这里可以添加临时粒子系统
    }

    // 2D粒子流动
    createFlowParticles() {
        this.flowParticles = [];

        for (let i = 0; i < this.particleDensity; i++) {
            const angle = (i / this.particleDensity) * Math.PI * 2;
            this.flowParticles.push({
                angle: angle,
                radius: 2 + Math.random(),
                offset: Math.random() * 0.5 - 0.25,
                speed: 0.002 + Math.random() * 0.003,
                size: Math.random() * 3 + 1,
                opacity: Math.random() * 0.5 + 0.3
            });
        }
    }

    drawFlowParticles() {
        const ctx = this.particleFlowCtx;
        ctx.clearRect(0, 0, this.particleFlowCanvas.width, this.particleFlowCanvas.height);

        const centerX = this.particleFlowCanvas.width / 2;
        const centerY = this.particleFlowCanvas.height / 2;
        const baseRadius = Math.min(centerX, centerY) * 0.35;

        this.flowParticles.forEach((p, i) => {
            p.angle += p.speed * this.rotationSpeed;

            // 莫比乌斯环状运动
            const u = p.angle;
            const v = p.offset;

            const R = baseRadius * p.radius;
            const x = centerX + (R + v * 50 * Math.cos(u / 2)) * Math.cos(u);
            const y = centerY + (R + v * 50 * Math.cos(u / 2)) * Math.sin(u);

            const color = this.isDarkMode ? '255, 255, 255' : '50, 50, 50';
            ctx.fillStyle = `rgba(${color}, ${p.opacity})`;
            ctx.shadowBlur = 10;
            ctx.shadowColor = `rgba(${color}, ${p.opacity})`;

            ctx.beginPath();
            ctx.arc(x, y, p.size, 0, Math.PI * 2);
            ctx.fill();

            // 连接相邻粒子
            if (i % 3 === 0) {
                const nextIndex = (i + 1) % this.flowParticles.length;
                const nextP = this.flowParticles[nextIndex];

                const nextU = nextP.angle;
                const nextV = nextP.offset;
                const nextX = centerX + (R + nextV * 50 * Math.cos(nextU / 2)) * Math.cos(nextU);
                const nextY = centerY + (R + nextV * 50 * Math.cos(nextU / 2)) * Math.sin(nextU);

                ctx.strokeStyle = `rgba(${color}, ${p.opacity * 0.3})`;
                ctx.lineWidth = 0.5;
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(nextX, nextY);
                ctx.stroke();
            }
        });

        ctx.shadowBlur = 0;

        // 绘制波纹
        this.drawRipples();
    }

    // 网格背景
    drawGrid() {
        const ctx = this.gridCtx;
        ctx.clearRect(0, 0, this.gridCanvas.width, this.gridCanvas.height);

        const gridSize = 60;
        const color = this.isDarkMode ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.03)';

        ctx.strokeStyle = color;
        ctx.lineWidth = 1;

        // 简洁网格
        for (let x = 0; x < this.gridCanvas.width; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, this.gridCanvas.height);
            ctx.stroke();
        }

        for (let y = 0; y < this.gridCanvas.height; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(this.gridCanvas.width, y);
            ctx.stroke();
        }

        // 中心辐射线
        const centerX = this.gridCanvas.width / 2;
        const centerY = this.gridCanvas.height / 2;

        ctx.strokeStyle = this.isDarkMode ? 'rgba(255, 255, 255, 0.01)' : 'rgba(0, 0, 0, 0.01)';

        for (let i = 0; i < 16; i++) {
            const angle = (i / 16) * Math.PI * 2;
            const x = centerX + Math.cos(angle) * 1500;
            const y = centerY + Math.sin(angle) * 1500;

            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.lineTo(x, y);
            ctx.stroke();
        }
    }

    // 波纹效果
    createRipple(x, y) {
        this.ripples.push({
            x: x,
            y: y,
            radius: 0,
            maxRadius: 300,
            opacity: 1
        });
    }

    drawRipples() {
        const ctx = this.particleFlowCtx;

        this.ripples = this.ripples.filter(ripple => {
            ripple.radius += 4;
            ripple.opacity = 1 - (ripple.radius / ripple.maxRadius);

            if (ripple.radius < ripple.maxRadius) {
                const color = this.isDarkMode ? '255, 255, 255' : '50, 50, 50';
                ctx.strokeStyle = `rgba(${color}, ${ripple.opacity * 0.6})`;
                ctx.lineWidth = 2;

                ctx.beginPath();
                ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
                ctx.stroke();

                return true;
            }
            return false;
        });
    }

    // 控制面板
    setupControls() {
        document.getElementById('rotationSpeed').addEventListener('input', (e) => {
            this.rotationSpeed = parseFloat(e.target.value);
        });

        document.getElementById('particleDensity').addEventListener('input', (e) => {
            this.particleDensity = parseInt(e.target.value);
            this.createFlowParticles();
        });
    }

    // 3D动画
    animate3D() {
        const delta = this.clock.getDelta();
        const elapsedTime = this.clock.getElapsedTime();

        // 平滑旋转
        this.rotationX += (this.targetRotationX - this.rotationX) * 0.05;
        this.rotationY += (this.targetRotationY - this.rotationY) * 0.05;

        this.mobiusStrip.rotation.x = this.rotationX;
        this.mobiusStrip.rotation.y = this.rotationY;

        // 自动旋转
        if (!this.mouseDown) {
            this.targetRotationY += 0.001 * this.rotationSpeed;
        }

        // 呼吸效果
        const breathScale = 1 + Math.sin(elapsedTime * 0.5) * 0.03;
        this.mobiusStrip.scale.set(breathScale, breathScale, breathScale);

        // 边缘发光动画
        if (this.edges) {
            this.edges.material.opacity = 0.4 + Math.sin(elapsedTime * 2) * 0.2;
        }

        // 更新3D粒子
        if (this.particles3D) {
            const positions = this.particles3D.geometry.attributes.position.array;

            for (let i = 0; i < this.particles3DVelocities.length; i++) {
                positions[i * 3] += this.particles3DVelocities[i].x;
                positions[i * 3 + 1] += this.particles3DVelocities[i].y;
                positions[i * 3 + 2] += this.particles3DVelocities[i].z;

                // 边界检测
                const dist = Math.sqrt(
                    positions[i * 3] ** 2 +
                    positions[i * 3 + 1] ** 2 +
                    positions[i * 3 + 2] ** 2
                );

                if (dist > 10) {
                    const angle = Math.random() * Math.PI * 2;
                    const radius = 2 + (Math.random() - 0.5) * 4;

                    positions[i * 3] = Math.cos(angle) * radius;
                    positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
                    positions[i * 3 + 2] = Math.sin(angle) * radius;
                }
            }

            this.particles3D.geometry.attributes.position.needsUpdate = true;
        }

        // 渲染
        this.renderer.render(this.scene, this.camera);
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        this.drawGrid();
        this.drawFlowParticles();
        this.animate3D();
    }
}

// 模式切换
let mobiusBg;

function toggleMode() {
    const body = document.body;
    const btn = document.getElementById('toggleMode');

    body.classList.toggle('light-mode');
    mobiusBg.isDarkMode = !mobiusBg.isDarkMode;

    if (mobiusBg.isDarkMode) {
        btn.textContent = '日间';
        mobiusBg.mobiusStrip.material.color.setHex(0xcccccc);
        mobiusBg.edges.material.color.setHex(0xffffff);
        mobiusBg.scene.fog.color.setHex(0x000000);
        mobiusBg.mainLight.color.setHex(0xffffff);
    } else {
        btn.textContent = '夜间';
        mobiusBg.mobiusStrip.material.color.setHex(0x444444);
        mobiusBg.edges.material.color.setHex(0x222222);
        mobiusBg.scene.fog.color.setHex(0xf5f5f5);
        mobiusBg.mainLight.color.setHex(0xffffee);
    }

    mobiusBg.createEnvironmentMap();
    mobiusBg.createFlowParticles();
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    mobiusBg = new MobiusBackground();
});
