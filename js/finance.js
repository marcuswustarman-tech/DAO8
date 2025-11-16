// 金融交易背景系统
class FinanceBackground {
    constructor() {
        this.gridCanvas = document.getElementById('gridCanvas');
        this.chartCanvas = document.getElementById('chartCanvas');
        this.dataFlowCanvas = document.getElementById('dataFlowCanvas');
        this.particleNetworkCanvas = document.getElementById('particleNetworkCanvas');
        this.radarCanvas = document.getElementById('radarCanvas');
        this.mainChart = document.getElementById('mainChart');

        this.gridCtx = this.gridCanvas.getContext('2d');
        this.chartCtx = this.chartCanvas.getContext('2d');
        this.dataFlowCtx = this.dataFlowCanvas.getContext('2d');
        this.particleNetworkCtx = this.particleNetworkCanvas.getContext('2d');
        this.radarCtx = this.radarCanvas.getContext('2d');
        this.mainChartCtx = this.mainChart.getContext('2d');

        this.mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
        this.particles = [];
        this.dataStreams = [];
        this.klineData = [];
        this.radarAngle = 0;

        this.currentChart = 'candlestick';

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
        this.createDataStreams();
        this.generateKlineData();
        this.updateOrderBook();
        this.updateTradeHistory();
        this.updateStats();

        this.animate();
    }

    resize() {
        const width = window.innerWidth;
        const height = window.innerHeight;

        [this.gridCanvas, this.chartCanvas, this.dataFlowCanvas,
         this.particleNetworkCanvas, this.radarCanvas].forEach(canvas => {
            canvas.width = width;
            canvas.height = height;
        });

        const rect = this.mainChart.getBoundingClientRect();
        this.mainChart.width = rect.width;
        this.mainChart.height = rect.height;
    }

    // 网格背景
    drawGrid() {
        const ctx = this.gridCtx;
        ctx.clearRect(0, 0, this.gridCanvas.width, this.gridCanvas.height);

        ctx.strokeStyle = 'rgba(0, 255, 136, 0.05)';
        ctx.lineWidth = 1;

        const gridSize = 50;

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
    }

    // 粒子网络
    createParticles() {
        for (let i = 0; i < 30; i++) {
            this.particles.push({
                x: Math.random() * this.particleNetworkCanvas.width,
                y: Math.random() * this.particleNetworkCanvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                radius: 3
            });
        }
    }

    drawParticleNetwork() {
        const ctx = this.particleNetworkCtx;
        ctx.clearRect(0, 0, this.particleNetworkCanvas.width, this.particleNetworkCanvas.height);

        // 更新粒子位置
        this.particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0 || p.x > this.particleNetworkCanvas.width) p.vx *= -1;
            if (p.y < 0 || p.y > this.particleNetworkCanvas.height) p.vy *= -1;

            // 绘制粒子
            ctx.fillStyle = '#00ff88';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#00ff88';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
        });

        // 连接粒子
        ctx.shadowBlur = 0;
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const p1 = this.particles[i];
                const p2 = this.particles[j];
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 200) {
                    ctx.strokeStyle = `rgba(0, 255, 136, ${0.3 * (1 - dist / 200)})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.stroke();

                    // 数据传输动画
                    if (dist < 150 && Math.random() > 0.98) {
                        const progress = Math.random();
                        const x = p1.x + (p2.x - p1.x) * progress;
                        const y = p1.y + (p2.y - p1.y) * progress;

                        ctx.fillStyle = '#ffaa00';
                        ctx.beginPath();
                        ctx.arc(x, y, 2, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
            }
        }
    }

    // 数据流
    createDataStreams() {
        for (let i = 0; i < 10; i++) {
            this.dataStreams.push({
                x: Math.random() * this.dataFlowCanvas.width,
                y: -Math.random() * 500,
                speed: Math.random() * 3 + 2,
                text: this.generateRandomData()
            });
        }
    }

    generateRandomData() {
        const types = ['BUY', 'SELL'];
        const symbols = ['BTC', 'ETH', 'SOL', 'DOGE'];
        const type = types[Math.floor(Math.random() * types.length)];
        const symbol = symbols[Math.floor(Math.random() * symbols.length)];
        const amount = (Math.random() * 10).toFixed(2);
        const price = (Math.random() * 10000 + 1000).toFixed(2);
        return `${type} ${symbol} ${amount}@$${price}`;
    }

    drawDataFlow() {
        const ctx = this.dataFlowCtx;
        ctx.fillStyle = 'rgba(10, 14, 20, 0.05)';
        ctx.fillRect(0, 0, this.dataFlowCanvas.width, this.dataFlowCanvas.height);

        this.dataStreams.forEach(stream => {
            stream.y += stream.speed;

            if (stream.y > this.dataFlowCanvas.height) {
                stream.y = -50;
                stream.x = Math.random() * this.dataFlowCanvas.width;
                stream.text = this.generateRandomData();
            }

            ctx.fillStyle = 'rgba(0, 255, 136, 0.3)';
            ctx.font = '12px "Roboto Mono"';
            ctx.fillText(stream.text, stream.x, stream.y);
        });
    }

    // 雷达扫描
    drawRadar() {
        const ctx = this.radarCtx;
        ctx.clearRect(0, 0, this.radarCanvas.width, this.radarCanvas.height);

        const centerX = this.mouse.x;
        const centerY = this.mouse.y;
        const maxRadius = 150;

        // 同心圆
        for (let i = 1; i <= 3; i++) {
            ctx.strokeStyle = `rgba(0, 255, 136, ${0.2 / i})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(centerX, centerY, (maxRadius / 3) * i, 0, Math.PI * 2);
            ctx.stroke();
        }

        // 扫描线
        this.radarAngle += 0.02;
        const gradient = ctx.createConicGradient(this.radarAngle, centerX, centerY);
        gradient.addColorStop(0, 'rgba(0, 255, 136, 0)');
        gradient.addColorStop(0.1, 'rgba(0, 255, 136, 0.5)');
        gradient.addColorStop(0.2, 'rgba(0, 255, 136, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, maxRadius, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();

        // 十字准星
        ctx.strokeStyle = 'rgba(0, 255, 136, 0.5)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(centerX - 20, centerY);
        ctx.lineTo(centerX + 20, centerY);
        ctx.moveTo(centerX, centerY - 20);
        ctx.lineTo(centerX, centerY + 20);
        ctx.stroke();
    }

    // K线图数据
    generateKlineData() {
        let price = 50000;
        for (let i = 0; i < 50; i++) {
            const change = (Math.random() - 0.5) * 1000;
            const open = price;
            const close = price + change;
            const high = Math.max(open, close) + Math.random() * 500;
            const low = Math.min(open, close) - Math.random() * 500;

            this.klineData.push({ open, high, low, close });
            price = close;
        }
    }

    // 绘制主图表
    drawMainChart() {
        if (this.currentChart === 'candlestick') {
            this.drawCandlestickChart();
        } else if (this.currentChart === 'line') {
            this.drawLineChart();
        } else if (this.currentChart === 'depth') {
            this.drawDepthChart();
        }
    }

    drawCandlestickChart() {
        const ctx = this.mainChartCtx;
        const width = this.mainChart.width;
        const height = this.mainChart.height;

        ctx.fillStyle = '#0a0e14';
        ctx.fillRect(0, 0, width, height);

        const candleWidth = width / this.klineData.length - 2;
        const maxPrice = Math.max(...this.klineData.map(d => d.high));
        const minPrice = Math.min(...this.klineData.map(d => d.low));
        const priceRange = maxPrice - minPrice;

        this.klineData.forEach((candle, i) => {
            const x = i * (candleWidth + 2);
            const openY = height - ((candle.open - minPrice) / priceRange) * height;
            const closeY = height - ((candle.close - minPrice) / priceRange) * height;
            const highY = height - ((candle.high - minPrice) / priceRange) * height;
            const lowY = height - ((candle.low - minPrice) / priceRange) * height;

            const isUp = candle.close > candle.open;
            ctx.strokeStyle = isUp ? '#00ff88' : '#ff4444';
            ctx.fillStyle = isUp ? '#00ff88' : '#ff4444';

            // 高低影线
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x + candleWidth / 2, highY);
            ctx.lineTo(x + candleWidth / 2, lowY);
            ctx.stroke();

            // 蜡烛体
            const bodyHeight = Math.abs(closeY - openY);
            ctx.fillRect(x, Math.min(openY, closeY), candleWidth, Math.max(bodyHeight, 1));
        });
    }

    drawLineChart() {
        const ctx = this.mainChartCtx;
        const width = this.mainChart.width;
        const height = this.mainChart.height;

        ctx.fillStyle = '#0a0e14';
        ctx.fillRect(0, 0, width, height);

        const maxPrice = Math.max(...this.klineData.map(d => d.high));
        const minPrice = Math.min(...this.klineData.map(d => d.low));
        const priceRange = maxPrice - minPrice;

        ctx.strokeStyle = '#00ff88';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 5;
        ctx.shadowColor = '#00ff88';

        ctx.beginPath();
        this.klineData.forEach((candle, i) => {
            const x = (i / (this.klineData.length - 1)) * width;
            const y = height - ((candle.close - minPrice) / priceRange) * height;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        ctx.stroke();

        // 渐变填充
        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.closePath();

        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, 'rgba(0, 255, 136, 0.3)');
        gradient.addColorStop(1, 'rgba(0, 255, 136, 0)');
        ctx.fillStyle = gradient;
        ctx.fill();
    }

    drawDepthChart() {
        const ctx = this.mainChartCtx;
        const width = this.mainChart.width;
        const height = this.mainChart.height;

        ctx.fillStyle = '#0a0e14';
        ctx.fillRect(0, 0, width, height);

        const midX = width / 2;

        // 买单深度（绿色）
        ctx.fillStyle = 'rgba(0, 255, 136, 0.3)';
        ctx.strokeStyle = '#00ff88';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(midX, height);
        for (let i = 0; i < 20; i++) {
            const x = midX - (i / 20) * midX;
            const y = height - (i * i / 400) * height * 0.8;
            ctx.lineTo(x, y);
        }
        ctx.lineTo(0, height);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 卖单深度（红色）
        ctx.fillStyle = 'rgba(255, 68, 68, 0.3)';
        ctx.strokeStyle = '#ff4444';
        ctx.beginPath();
        ctx.moveTo(midX, height);
        for (let i = 0; i < 20; i++) {
            const x = midX + (i / 20) * midX;
            const y = height - (i * i / 400) * height * 0.8;
            ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 中间价格线
        ctx.strokeStyle = '#ffaa00';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(midX, 0);
        ctx.lineTo(midX, height);
        ctx.stroke();
    }

    // 更新订单簿
    updateOrderBook() {
        const sellOrders = document.getElementById('sellOrders');
        const buyOrders = document.getElementById('buyOrders');

        const generateOrders = (count, isBuy) => {
            const basePrice = 50000;
            const orders = [];
            for (let i = 0; i < count; i++) {
                const price = basePrice + (isBuy ? -i * 10 : i * 10);
                const amount = (Math.random() * 5).toFixed(4);
                const total = (price * amount).toFixed(2);
                const depth = Math.random() * 100;
                orders.push(`<div class="order-row" style="--depth: ${depth}%">
                    <span>${price.toFixed(2)}</span>
                    <span>${amount}</span>
                    <span>${total}</span>
                </div>`);
            }
            return orders.join('');
        };

        sellOrders.innerHTML = generateOrders(8, false);
        buyOrders.innerHTML = generateOrders(8, true);

        setInterval(() => {
            sellOrders.innerHTML = generateOrders(8, false);
            buyOrders.innerHTML = generateOrders(8, true);
        }, 3000);
    }

    // 更新交易历史
    updateTradeHistory() {
        const tradeHistory = document.getElementById('tradeHistory');

        const addTrade = () => {
            const isBuy = Math.random() > 0.5;
            const price = (50000 + (Math.random() - 0.5) * 1000).toFixed(2);
            const amount = (Math.random() * 2).toFixed(4);
            const time = new Date().toLocaleTimeString();

            const trade = document.createElement('div');
            trade.className = `trade-row ${isBuy ? 'buy' : 'sell'}`;
            trade.innerHTML = `
                <span>${price}</span>
                <span>${amount}</span>
                <span class="trade-time">${time}</span>
            `;

            tradeHistory.insertBefore(trade, tradeHistory.firstChild);

            if (tradeHistory.children.length > 20) {
                tradeHistory.removeChild(tradeHistory.lastChild);
            }
        };

        setInterval(addTrade, 1500);
    }

    // 更新统计数据
    updateStats() {
        const formatNumber = (num) => {
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 0
            }).format(num);
        };

        const updateValues = () => {
            document.getElementById('volume').textContent = formatNumber(Math.random() * 1000000000 + 500000000);
            document.getElementById('high').textContent = formatNumber(Math.random() * 1000 + 50000);
            document.getElementById('low').textContent = formatNumber(Math.random() * 1000 + 48000);
            document.getElementById('marketCap').textContent = formatNumber(Math.random() * 10000000000 + 1000000000000);
        };

        updateValues();
        setInterval(updateValues, 5000);
    }

    animate() {
        this.drawGrid();
        this.drawParticleNetwork();
        this.drawDataFlow();
        this.drawRadar();
        this.drawMainChart();

        requestAnimationFrame(() => this.animate());
    }
}

// 全局函数
let financeBg;

function switchChart(type) {
    if (financeBg) {
        financeBg.currentChart = type;

        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        event.target.classList.add('active');
    }
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    financeBg = new FinanceBackground();
});
