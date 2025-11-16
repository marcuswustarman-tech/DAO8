// Web3 背景系统
class Web3Background {
    constructor() {
        this.nebulaCanvas = document.getElementById('nebulaCanvas');
        this.particleCanvas = document.getElementById('particleCanvas');
        this.cryptoRainCanvas = document.getElementById('cryptoRainCanvas');
        this.portalCanvas = document.getElementById('portalCanvas');

        this.nebulaCtx = this.nebulaCanvas.getContext('2d');
        this.particleCtx = this.particleCanvas.getContext('2d');
        this.cryptoRainCtx = this.cryptoRainCanvas.getContext('2d');
        this.portalCtx = this.portalCanvas.getContext('2d');

        this.particles = [];
        this.mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
        this.portalRotation = 0;

        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });

        this.createParticles();
        this.init3DScene();
        this.initNFTGallery();
        this.initCryptoSymbols();
        this.updateNetworkStatus();

        this.animate();
    }

    resize() {
        const width = window.innerWidth;
        const height = window.innerHeight;

        [this.nebulaCanvas, this.particleCanvas, this.cryptoRainCanvas, this.portalCanvas].forEach(canvas => {
            canvas.width = width;
            canvas.height = height;
        });
    }

    // 星云背景
    drawNebula() {
        const ctx = this.nebulaCtx;
        const width = this.nebulaCanvas.width;
        const height = this.nebulaCanvas.height;

        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, width, height);

        const gradient1 = ctx.createRadialGradient(width * 0.3, height * 0.3, 0, width * 0.3, height * 0.3, width * 0.5);
        gradient1.addColorStop(0, 'rgba(138, 43, 226, 0.3)');
        gradient1.addColorStop(1, 'transparent');

        const gradient2 = ctx.createRadialGradient(width * 0.7, height * 0.6, 0, width * 0.7, height * 0.6, width * 0.4);
        gradient2.addColorStop(0, 'rgba(0, 191, 255, 0.3)');
        gradient2.addColorStop(1, 'transparent');

        const gradient3 = ctx.createRadialGradient(width * 0.5, height * 0.8, 0, width * 0.5, height * 0.8, width * 0.3);
        gradient3.addColorStop(0, 'rgba(255, 20, 147, 0.2)');
        gradient3.addColorStop(1, 'transparent');

        ctx.fillStyle = gradient1;
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = gradient2;
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = gradient3;
        ctx.fillRect(0, 0, width, height);
    }

    // 粒子系统
    createParticles() {
        for (let i = 0; i < 100; i++) {
            this.particles.push({
                x: Math.random() * this.particleCanvas.width,
                y: Math.random() * this.particleCanvas.height,
                z: Math.random() * 1000,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                radius: Math.random() * 3 + 1,
                color: ['#8a2be2', '#00bfff', '#ff1493', '#00ff88'][Math.floor(Math.random() * 4)]
            });
        }
    }

    drawParticles() {
        const ctx = this.particleCtx;
        ctx.clearRect(0, 0, this.particleCanvas.width, this.particleCanvas.height);

        this.particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.z -= 2;

            if (p.z <= 0) {
                p.z = 1000;
                p.x = Math.random() * this.particleCanvas.width;
                p.y = Math.random() * this.particleCanvas.height;
            }

            if (p.x < 0 || p.x > this.particleCanvas.width) p.vx *= -1;
            if (p.y < 0 || p.y > this.particleCanvas.height) p.vy *= -1;

            const scale = 1000 / (1000 + p.z);
            const x = (p.x - this.particleCanvas.width / 2) * scale + this.particleCanvas.width / 2;
            const y = (p.y - this.particleCanvas.height / 2) * scale + this.particleCanvas.height / 2;
            const radius = p.radius * scale;

            ctx.shadowBlur = 15;
            ctx.shadowColor = p.color;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    // 传送门效果
    drawPortal() {
        const ctx = this.portalCtx;
        ctx.clearRect(0, 0, this.portalCanvas.width, this.portalCanvas.height);

        const centerX = this.portalCanvas.width / 2;
        const centerY = this.portalCanvas.height / 2;

        this.portalRotation += 0.01;

        for (let i = 0; i < 5; i++) {
            const radius = 200 - i * 30;
            const gradient = ctx.createConicGradient(this.portalRotation + i * 0.5, centerX, centerY);

            gradient.addColorStop(0, `rgba(138, 43, 226, ${0.2 - i * 0.03})`);
            gradient.addColorStop(0.25, `rgba(0, 191, 255, ${0.2 - i * 0.03})`);
            gradient.addColorStop(0.5, `rgba(255, 20, 147, ${0.2 - i * 0.03})`);
            gradient.addColorStop(0.75, `rgba(0, 255, 136, ${0.2 - i * 0.03})`);
            gradient.addColorStop(1, `rgba(138, 43, 226, ${0.2 - i * 0.03})`);

            ctx.strokeStyle = gradient;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            ctx.stroke();
        }
    }

    // Three.js 3D场景
    init3DScene() {
        const container = document.getElementById('three-container');

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });

        this.renderer.setSize(window.innerWidth, window.innerHeight);
        container.appendChild(this.renderer.domElement);

        this.camera.position.z = 5;

        // 创建区块链网格
        this.blockchainNodes = [];
        const geometry = new THREE.BoxGeometry(0.3, 0.3, 0.3);

        for (let i = 0; i < 20; i++) {
            const material = new THREE.MeshPhongMaterial({
                color: Math.random() > 0.5 ? 0x8a2be2 : 0x00bfff,
                emissive: Math.random() > 0.5 ? 0x8a2be2 : 0x00bfff,
                emissiveIntensity: 0.5,
                transparent: true,
                opacity: 0.8
            });

            const cube = new THREE.Mesh(geometry, material);
            cube.position.set(
                (Math.random() - 0.5) * 10,
                (Math.random() - 0.5) * 10,
                (Math.random() - 0.5) * 10
            );

            cube.userData = {
                vx: (Math.random() - 0.5) * 0.02,
                vy: (Math.random() - 0.5) * 0.02,
                vz: (Math.random() - 0.5) * 0.02
            };

            this.scene.add(cube);
            this.blockchainNodes.push(cube);
        }

        // 光源
        const light1 = new THREE.PointLight(0x8a2be2, 2, 100);
        light1.position.set(5, 5, 5);
        this.scene.add(light1);

        const light2 = new THREE.PointLight(0x00bfff, 2, 100);
        light2.position.set(-5, -5, 5);
        this.scene.add(light2);

        const ambientLight = new THREE.AmbientLight(0x404040);
        this.scene.add(ambientLight);

        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    animate3D() {
        this.blockchainNodes.forEach(node => {
            node.rotation.x += 0.01;
            node.rotation.y += 0.01;

            node.position.x += node.userData.vx;
            node.position.y += node.userData.vy;
            node.position.z += node.userData.vz;

            if (Math.abs(node.position.x) > 5) node.userData.vx *= -1;
            if (Math.abs(node.position.y) > 5) node.userData.vy *= -1;
            if (Math.abs(node.position.z) > 5) node.userData.vz *= -1;
        });

        this.renderer.render(this.scene, this.camera);
    }

    // NFT 画廊
    initNFTGallery() {
        const nftGrid = document.getElementById('nftGrid');
        const nftIcons = ['🎨', '🖼️', '🎭', '💎', '🌟', '🔮', '🎪', '🎯'];

        nftIcons.forEach((icon, i) => {
            const card = document.createElement('div');
            card.className = 'nft-card';
            card.innerHTML = `<div class="nft-image">${icon}</div>`;
            card.style.animationDelay = `${i * 0.1}s`;
            nftGrid.appendChild(card);
        });
    }

    // 加密货币符号
    initCryptoSymbols() {
        const symbols = ['₿', 'Ξ', '◈', '⟠', '⬡'];
        const container = document.getElementById('cryptoSymbols');

        setInterval(() => {
            const symbol = document.createElement('div');
            symbol.className = 'crypto-symbol';
            symbol.textContent = symbols[Math.floor(Math.random() * symbols.length)];
            symbol.style.left = Math.random() * 100 + '%';
            symbol.style.color = ['#8a2be2', '#00bfff', '#ff1493', '#00ff88'][Math.floor(Math.random() * 4)];
            symbol.style.animationDuration = (Math.random() * 5 + 5) + 's';

            container.appendChild(symbol);

            setTimeout(() => {
                symbol.remove();
            }, 10000);
        }, 1000);
    }

    // 更新网络状态
    updateNetworkStatus() {
        const updateValues = () => {
            document.getElementById('gasPrice').textContent = (Math.random() * 50 + 20).toFixed(2) + ' Gwei';
            document.getElementById('blockHeight').textContent = (18000000 + Math.floor(Math.random() * 1000)).toLocaleString();
            document.getElementById('tps').textContent = Math.floor(Math.random() * 20 + 10);
        };

        updateValues();
        setInterval(updateValues, 3000);
    }

    animate() {
        this.drawNebula();
        this.drawParticles();
        this.drawPortal();
        this.animate3D();

        requestAnimationFrame(() => this.animate());
    }
}

// 钱包连接动画
function connectWallet() {
    const btn = document.querySelector('.wallet-connect');
    const originalText = btn.innerHTML;

    btn.innerHTML = '<span class="wallet-icon">⌛</span><span class="wallet-text">CONNECTING...</span>';

    setTimeout(() => {
        btn.innerHTML = '<span class="wallet-icon">✓</span><span class="wallet-text">CONNECTED</span>';
        btn.style.background = 'linear-gradient(135deg, rgba(0, 255, 136, 0.6), rgba(0, 191, 255, 0.6))';

        // 创建光波效果
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                createPulseEffect(btn);
            }, i * 200);
        }

        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.style.background = '';
        }, 3000);
    }, 2000);
}

function createPulseEffect(element) {
    const rect = element.getBoundingClientRect();
    const pulse = document.createElement('div');
    pulse.style.position = 'fixed';
    pulse.style.left = rect.left + rect.width / 2 + 'px';
    pulse.style.top = rect.top + rect.height / 2 + 'px';
    pulse.style.width = '10px';
    pulse.style.height = '10px';
    pulse.style.borderRadius = '50%';
    pulse.style.background = '#00ff88';
    pulse.style.boxShadow = '0 0 20px #00ff88';
    pulse.style.transform = 'translate(-50%, -50%)';
    pulse.style.pointerEvents = 'none';
    pulse.style.zIndex = '1000';
    pulse.style.animation = 'expandFade 1s ease-out forwards';

    document.body.appendChild(pulse);

    setTimeout(() => pulse.remove(), 1000);
}

// 添加动画CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes expandFade {
        0% {
            width: 10px;
            height: 10px;
            opacity: 1;
        }
        100% {
            width: 300px;
            height: 300px;
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    new Web3Background();

    // 卡片倾斜效果
    document.querySelectorAll('[data-tilt]').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px) scale(1.05)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });
});
