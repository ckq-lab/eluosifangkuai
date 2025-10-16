class TetrisGame {
    constructor() {
        this.canvas = document.getElementById('gameBoard');
        this.ctx = this.canvas.getContext('2d');
        this.nextCanvas = document.getElementById('nextPiece');
        this.nextCtx = this.nextCanvas.getContext('2d');
        
        this.BOARD_WIDTH = 10;
        this.BOARD_HEIGHT = 20;
        this.BLOCK_SIZE = 30;
        
        this.board = [];
        this.currentPiece = null;
        this.nextPiece = null;
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.dropTime = 0;
        this.dropInterval = 1000;
        this.gameRunning = false;
        this.gamePaused = false;
        
        // 俄罗斯方块形状定义
        this.pieces = {
            I: [
                [[1,1,1,1]],
                [[1],[1],[1],[1]]
            ],
            O: [
                [[1,1],[1,1]]
            ],
            T: [
                [[0,1,0],[1,1,1]],
                [[1,0],[1,1],[1,0]],
                [[1,1,1],[0,1,0]],
                [[0,1],[1,1],[0,1]]
            ],
            S: [
                [[0,1,1],[1,1,0]],
                [[1,0],[1,1],[0,1]]
            ],
            Z: [
                [[1,1,0],[0,1,1]],
                [[0,1],[1,1],[1,0]]
            ],
            J: [
                [[1,0,0],[1,1,1]],
                [[1,1],[1,0],[1,0]],
                [[1,1,1],[0,0,1]],
                [[0,1],[0,1],[1,1]]
            ],
            L: [
                [[0,0,1],[1,1,1]],
                [[1,0],[1,0],[1,1]],
                [[1,1,1],[1,0,0]],
                [[1,1],[0,1],[0,1]]
            ]
        };
        
        this.colors = {
            I: '#00f5ff',
            O: '#ffff00',
            T: '#800080',
            S: '#00ff00',
            Z: '#ff0000',
            J: '#0000ff',
            L: '#ffa500'
        };
        
        this.init();
    }
    
    init() {
        this.initBoard();
        this.setupEventListeners();
        this.createParticles();
        this.updateDisplay();
        this.gameLoop();
    }
    
    initBoard() {
        this.board = Array(this.BOARD_HEIGHT).fill().map(() => Array(this.BOARD_WIDTH).fill(0));
    }
    
    setupEventListeners() {
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        document.getElementById('startButton').addEventListener('click', () => this.startGame());
        document.getElementById('pauseButton').addEventListener('click', () => this.togglePause());
        document.getElementById('restartButton').addEventListener('click', () => this.restartGame());
    }
    
    handleKeyPress(e) {
        if (!this.gameRunning || this.gamePaused) {
            if (e.code === 'Space') {
                e.preventDefault();
                if (!this.gameRunning) {
                    this.startGame();
                } else {
                    this.togglePause();
                }
            }
            return;
        }
        
        switch(e.code) {
            case 'ArrowLeft':
                e.preventDefault();
                this.movePiece(-1, 0);
                break;
            case 'ArrowRight':
                e.preventDefault();
                this.movePiece(1, 0);
                break;
            case 'ArrowDown':
                e.preventDefault();
                this.movePiece(0, 1);
                break;
            case 'ArrowUp':
                e.preventDefault();
                this.rotatePiece();
                break;
            case 'Space':
                e.preventDefault();
                this.togglePause();
                break;
        }
    }
    
    startGame() {
        this.gameRunning = true;
        this.gamePaused = false;
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.dropInterval = 1000;
        this.initBoard();
        this.spawnPiece();
        this.spawnNextPiece();
        this.hideOverlay();
        this.updateDisplay();
    }
    
    togglePause() {
        if (!this.gameRunning) return;
        
        this.gamePaused = !this.gamePaused;
        const overlay = document.getElementById('gameOverlay');
        const title = document.getElementById('overlayTitle');
        const message = document.getElementById('overlayMessage');
        const button = document.getElementById('startButton');
        
        if (this.gamePaused) {
            overlay.classList.remove('hidden');
            title.textContent = '游戏暂停';
            message.textContent = '按空格键继续游戏';
            button.textContent = '继续游戏';
            button.onclick = () => this.togglePause();
        } else {
            this.hideOverlay();
        }
    }
    
    restartGame() {
        this.gameRunning = false;
        this.gamePaused = false;
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.dropInterval = 1000;
        this.initBoard();
        this.showStartScreen();
        this.updateDisplay();
    }
    
    showStartScreen() {
        const overlay = document.getElementById('gameOverlay');
        const title = document.getElementById('overlayTitle');
        const message = document.getElementById('overlayMessage');
        const button = document.getElementById('startButton');
        
        overlay.classList.remove('hidden');
        title.textContent = '俄罗斯方块';
        message.textContent = '按空格键开始游戏';
        button.textContent = '开始游戏';
        button.onclick = () => this.startGame();
    }
    
    hideOverlay() {
        document.getElementById('gameOverlay').classList.add('hidden');
    }
    
    spawnPiece() {
        if (this.nextPiece) {
            this.currentPiece = this.nextPiece;
            this.spawnNextPiece();
        } else {
            const pieceTypes = Object.keys(this.pieces);
            const randomType = pieceTypes[Math.floor(Math.random() * pieceTypes.length)];
            this.currentPiece = {
                type: randomType,
                shape: this.pieces[randomType][0],
                rotation: 0,
                x: Math.floor((this.BOARD_WIDTH - this.pieces[randomType][0][0].length) / 2),
                y: 0
            };
            this.spawnNextPiece();
        }
        
        if (this.checkCollision()) {
            this.gameOver();
        }
    }
    
    spawnNextPiece() {
        const pieceTypes = Object.keys(this.pieces);
        const randomType = pieceTypes[Math.floor(Math.random() * pieceTypes.length)];
        this.nextPiece = {
            type: randomType,
            shape: this.pieces[randomType][0],
            rotation: 0,
            x: 0,
            y: 0
        };
        this.drawNextPiece();
    }
    
    movePiece(dx, dy) {
        if (!this.currentPiece) return;
        
        this.currentPiece.x += dx;
        this.currentPiece.y += dy;
        
        if (this.checkCollision()) {
            this.currentPiece.x -= dx;
            this.currentPiece.y -= dy;
            
            if (dy > 0) {
                this.placePiece();
                this.clearLines();
                this.spawnPiece();
            }
        }
    }
    
    rotatePiece() {
        if (!this.currentPiece) return;
        
        const oldRotation = this.currentPiece.rotation;
        this.currentPiece.rotation = (this.currentPiece.rotation + 1) % this.pieces[this.currentPiece.type].length;
        this.currentPiece.shape = this.pieces[this.currentPiece.type][this.currentPiece.rotation];
        
        if (this.checkCollision()) {
            this.currentPiece.rotation = oldRotation;
            this.currentPiece.shape = this.pieces[this.currentPiece.type][oldRotation];
        }
    }
    
    checkCollision() {
        if (!this.currentPiece) return true;
        
        const shape = this.currentPiece.shape;
        
        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x]) {
                    const boardX = this.currentPiece.x + x;
                    const boardY = this.currentPiece.y + y;
                    
                    if (boardX < 0 || boardX >= this.BOARD_WIDTH || 
                        boardY >= this.BOARD_HEIGHT || 
                        (boardY >= 0 && this.board[boardY][boardX])) {
                        return true;
                    }
                }
            }
        }
        
        return false;
    }
    
    placePiece() {
        if (!this.currentPiece) return;
        
        const shape = this.currentPiece.shape;
        
        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x]) {
                    const boardX = this.currentPiece.x + x;
                    const boardY = this.currentPiece.y + y;
                    
                    if (boardY >= 0) {
                        this.board[boardY][boardX] = this.currentPiece.type;
                    }
                }
            }
        }
    }
    
    clearLines() {
        let linesCleared = 0;
        
        for (let y = this.BOARD_HEIGHT - 1; y >= 0; y--) {
            if (this.board[y].every(cell => cell !== 0)) {
                this.board.splice(y, 1);
                this.board.unshift(Array(this.BOARD_WIDTH).fill(0));
                linesCleared++;
                y++; // 重新检查同一行
            }
        }
        
        if (linesCleared > 0) {
            this.lines += linesCleared;
            this.score += linesCleared * 100 * this.level;
            this.level = Math.floor(this.lines / 10) + 1;
            this.dropInterval = Math.max(100, 1000 - (this.level - 1) * 50);
            
            // 添加清除行的特效
            this.addClearEffect(linesCleared);
        }
    }
    
    addClearEffect(lines) {
        // 简单的粒子效果
        for (let i = 0; i < lines * 5; i++) {
            this.createClearParticle();
        }
    }
    
    createClearParticle() {
        const particle = document.createElement('div');
        particle.className = 'clear-particle';
        particle.style.cssText = `
            position: absolute;
            width: 6px;
            height: 6px;
            background: #fff;
            border-radius: 50%;
            pointer-events: none;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation: clearParticle 1s ease-out forwards;
        `;
        
        document.body.appendChild(particle);
        
        setTimeout(() => {
            document.body.removeChild(particle);
        }, 1000);
    }
    
    gameOver() {
        this.gameRunning = false;
        this.gamePaused = false;
        
        const overlay = document.getElementById('gameOverlay');
        const title = document.getElementById('overlayTitle');
        const message = document.getElementById('overlayMessage');
        const button = document.getElementById('startButton');
        
        overlay.classList.remove('hidden');
        title.textContent = '游戏结束';
        message.textContent = `最终分数: ${this.score}`;
        button.textContent = '重新开始';
        button.onclick = () => this.restartGame();
    }
    
    gameLoop() {
        const now = Date.now();
        
        if (this.gameRunning && !this.gamePaused && this.currentPiece) {
            if (now - this.dropTime > this.dropInterval) {
                this.movePiece(0, 1);
                this.dropTime = now;
            }
        }
        
        this.draw();
        this.updateDisplay();
        requestAnimationFrame(() => this.gameLoop());
    }
    
    draw() {
        // 清空画布
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制网格
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 1;
        
        for (let x = 0; x <= this.BOARD_WIDTH; x++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * this.BLOCK_SIZE, 0);
            this.ctx.lineTo(x * this.BLOCK_SIZE, this.canvas.height);
            this.ctx.stroke();
        }
        
        for (let y = 0; y <= this.BOARD_HEIGHT; y++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * this.BLOCK_SIZE);
            this.ctx.lineTo(this.canvas.width, y * this.BLOCK_SIZE);
            this.ctx.stroke();
        }
        
        // 绘制已放置的方块
        for (let y = 0; y < this.BOARD_HEIGHT; y++) {
            for (let x = 0; x < this.BOARD_WIDTH; x++) {
                if (this.board[y][x]) {
                    this.drawBlock(x * this.BLOCK_SIZE, y * this.BLOCK_SIZE, this.colors[this.board[y][x]]);
                }
            }
        }
        
        // 绘制当前方块
        if (this.currentPiece) {
            const shape = this.currentPiece.shape;
            
            for (let y = 0; y < shape.length; y++) {
                for (let x = 0; x < shape[y].length; x++) {
                    if (shape[y][x]) {
                        const drawX = (this.currentPiece.x + x) * this.BLOCK_SIZE;
                        const drawY = (this.currentPiece.y + y) * this.BLOCK_SIZE;
                        this.drawBlock(drawX, drawY, this.colors[this.currentPiece.type]);
                    }
                }
            }
        }
    }
    
    drawBlock(x, y, color) {
        // 绘制方块主体
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x + 1, y + 1, this.BLOCK_SIZE - 2, this.BLOCK_SIZE - 2);
        
        // 绘制高光效果
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.fillRect(x + 1, y + 1, this.BLOCK_SIZE - 2, 3);
        this.ctx.fillRect(x + 1, y + 1, 3, this.BLOCK_SIZE - 2);
        
        // 绘制阴影效果
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        this.ctx.fillRect(x + this.BLOCK_SIZE - 4, y + 1, 3, this.BLOCK_SIZE - 2);
        this.ctx.fillRect(x + 1, y + this.BLOCK_SIZE - 4, this.BLOCK_SIZE - 2, 3);
    }
    
    drawNextPiece() {
        // 清空下一个方块画布
        this.nextCtx.fillStyle = '#000';
        this.nextCtx.fillRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);
        
        if (!this.nextPiece) return;
        
        const shape = this.nextPiece.shape;
        const blockSize = 20;
        const offsetX = (this.nextCanvas.width - shape[0].length * blockSize) / 2;
        const offsetY = (this.nextCanvas.height - shape.length * blockSize) / 2;
        
        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x]) {
                    const drawX = offsetX + x * blockSize;
                    const drawY = offsetY + y * blockSize;
                    
                    this.nextCtx.fillStyle = this.colors[this.nextPiece.type];
                    this.nextCtx.fillRect(drawX, drawY, blockSize - 1, blockSize - 1);
                }
            }
        }
    }
    
    updateDisplay() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('level').textContent = this.level;
        document.getElementById('lines').textContent = this.lines;
    }
    
    createParticles() {
        const particlesContainer = document.getElementById('particles');
        
        for (let i = 0; i < 50; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 6 + 's';
            particle.style.animationDuration = (Math.random() * 3 + 3) + 's';
            particlesContainer.appendChild(particle);
        }
    }
}

// 添加清除粒子的CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes clearParticle {
        0% {
            transform: scale(1) rotate(0deg);
            opacity: 1;
        }
        100% {
            transform: scale(0) rotate(360deg) translateY(-50px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// 启动游戏
window.addEventListener('load', () => {
    new TetrisGame();
});
