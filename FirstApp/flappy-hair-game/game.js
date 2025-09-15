class FlappyHairGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreElement = document.getElementById('score');
        this.gameOverElement = document.getElementById('gameOver');
        this.startScreenElement = document.getElementById('startScreen');
        this.finalScoreElement = document.getElementById('finalScore');
        this.restartBtn = document.getElementById('restartBtn');
        this.startBtn = document.getElementById('startBtn');

        this.setupAudio();
        this.setupCanvas();
        this.initGame();
        this.setupEventListeners();
        this.gameLoop();
    }

    setupAudio() {
        this.sounds = {
            flap: this.createAudioContext('flap'),
            score: this.createAudioContext('score'),
            gameOver: this.createAudioContext('gameOver')
        };
    }

    createAudioContext(type) {
        // Create simple audio using Web Audio API
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();

        return {
            play: () => {
                if (audioContext.state === 'suspended') {
                    audioContext.resume();
                }

                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();

                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);

                // Different sounds for different actions
                switch(type) {
                    case 'flap':
                        oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
                        oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.1);
                        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
                        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
                        oscillator.start(audioContext.currentTime);
                        oscillator.stop(audioContext.currentTime + 0.1);
                        break;
                    case 'score':
                        oscillator.frequency.setValueAtTime(523, audioContext.currentTime);
                        oscillator.frequency.setValueAtTime(659, audioContext.currentTime + 0.1);
                        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
                        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
                        oscillator.start(audioContext.currentTime);
                        oscillator.stop(audioContext.currentTime + 0.2);
                        break;
                    case 'gameOver':
                        oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
                        oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.5);
                        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
                        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
                        oscillator.start(audioContext.currentTime);
                        oscillator.stop(audioContext.currentTime + 0.5);
                        break;
                }
            }
        };
    }

    setupCanvas() {
        const container = document.getElementById('gameContainer');
        const maxWidth = Math.min(window.innerWidth - 20, 400);
        const maxHeight = Math.min(window.innerHeight - 20, 600);

        this.canvas.width = maxWidth;
        this.canvas.height = maxHeight;

        this.width = this.canvas.width;
        this.height = this.canvas.height;
    }

    initGame() {
        this.gameState = 'start'; // 'start', 'playing', 'gameOver'
        this.score = 0;
        this.gameSpeed = 2;

        // Student character
        this.player = {
            x: this.width * 0.2,
            y: this.height * 0.5,
            width: 40,
            height: 40,
            velocity: 0,
            gravity: 0.4,
            jumpPower: -8,
            hairFlap: 0,
            hairFlapDirection: 1
        };

        // Obstacles
        this.obstacles = [];
        this.obstacleSpacing = 200;
        this.nextObstacleX = this.width + 100;
        this.gapSize = 120;

        this.lastTime = 0;
    }

    setupEventListeners() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                this.handleInput();
            }
        });

        // Mouse controls
        this.canvas.addEventListener('click', () => {
            this.handleInput();
        });

        // Touch controls
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.handleInput();
        });

        // Button controls
        this.startBtn.addEventListener('click', () => {
            this.startGame();
        });

        this.restartBtn.addEventListener('click', () => {
            this.restartGame();
        });

        // Window resize
        window.addEventListener('resize', () => {
            this.setupCanvas();
        });
    }

    handleInput() {
        if (this.gameState === 'playing') {
            this.player.velocity = this.player.jumpPower;
            this.player.hairFlap = 10;
            this.sounds.flap.play();
        }
    }

    startGame() {
        this.gameState = 'playing';
        this.startScreenElement.classList.add('hidden');
    }

    restartGame() {
        this.initGame();
        this.gameOverElement.classList.add('hidden');
        this.startGame();
    }

    update(deltaTime) {
        if (this.gameState !== 'playing') return;

        // Update player physics
        this.player.velocity += this.player.gravity;
        this.player.y += this.player.velocity;

        // Hair flap animation
        if (this.player.hairFlap > 0) {
            this.player.hairFlap--;
        }

        // Check ground collision
        if (this.player.y + this.player.height > this.height - 50) {
            this.gameOver();
        }

        // Check ceiling collision
        if (this.player.y < 0) {
            this.player.y = 0;
            this.player.velocity = 0;
        }

        // Generate obstacles
        if (this.nextObstacleX <= this.width) {
            this.generateObstacle();
            this.nextObstacleX += this.obstacleSpacing;
        }

        // Update obstacles
        this.obstacles = this.obstacles.filter(obstacle => {
            obstacle.x -= this.gameSpeed;

            // Check collision
            if (this.checkCollision(this.player, obstacle)) {
                this.gameOver();
            }

            // Score point
            if (!obstacle.scored && obstacle.x + obstacle.width < this.player.x) {
                obstacle.scored = true;
                this.score++;
                this.scoreElement.textContent = this.score;
                this.sounds.score.play();
            }

            return obstacle.x + obstacle.width > -50;
        });

        this.nextObstacleX -= this.gameSpeed;
    }

    generateObstacle() {
        const gapY = Math.random() * (this.height - this.gapSize - 100) + 50;

        // Top obstacle
        this.obstacles.push({
            x: this.width,
            y: 0,
            width: 50,
            height: gapY,
            scored: false
        });

        // Bottom obstacle
        this.obstacles.push({
            x: this.width,
            y: gapY + this.gapSize,
            width: 50,
            height: this.height - (gapY + this.gapSize) - 50,
            scored: false
        });
    }

    checkCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }

    gameOver() {
        this.gameState = 'gameOver';
        this.finalScoreElement.textContent = this.score;
        this.gameOverElement.classList.remove('hidden');
        this.sounds.gameOver.play();
    }

    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.width, this.height);

        // Draw background
        this.drawBackground();

        if (this.gameState === 'playing' || this.gameState === 'gameOver') {
            // Draw obstacles
            this.ctx.fillStyle = '#8B4513';
            this.obstacles.forEach(obstacle => {
                this.ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);

                // Add some styling to obstacles
                this.ctx.fillStyle = '#654321';
                this.ctx.fillRect(obstacle.x + 5, obstacle.y + 5, obstacle.width - 10, Math.max(0, obstacle.height - 10));
                this.ctx.fillStyle = '#8B4513';
            });

            // Draw player (student character)
            this.drawPlayer();
        }

        // Draw ground
        this.ctx.fillStyle = '#228B22';
        this.ctx.fillRect(0, this.height - 50, this.width, 50);
    }

    drawBackground() {
        // Sky gradient
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(0.7, '#F0E68C');
        gradient.addColorStop(1, '#90EE90');

        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);

        // Blue Y letters scattered in background
        this.ctx.fillStyle = 'rgba(0, 0, 255, 0.2)';
        this.ctx.font = '30px Arial';
        for (let i = 0; i < 15; i++) {
            const x = (i * 80 + Math.sin(i) * 40) % (this.width + 50);
            const y = (i * 60 + Math.cos(i) * 30) % (this.height - 100) + 50;
            this.ctx.fillText('Y', x, y);
        }

        // Simple clouds
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        for (let i = 0; i < 3; i++) {
            const x = (i * 150 + 50) % this.width;
            const y = 50 + i * 30;
            this.drawCloud(x, y);
        }
    }

    drawCloud(x, y) {
        this.ctx.beginPath();
        this.ctx.arc(x, y, 20, 0, Math.PI * 2);
        this.ctx.arc(x + 25, y, 25, 0, Math.PI * 2);
        this.ctx.arc(x + 50, y, 20, 0, Math.PI * 2);
        this.ctx.arc(x + 12, y - 15, 18, 0, Math.PI * 2);
        this.ctx.arc(x + 35, y - 15, 22, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawPlayer() {
        const { x, y, width, height, hairFlap } = this.player;

        // Lined notebook (held in front)
        this.ctx.fillStyle = '#FFFFFF'; // White paper
        this.ctx.fillRect(x + width - 5, y + 15, 18, 22);

        // Notebook lines
        this.ctx.strokeStyle = '#ADD8E6'; // Light blue lines
        this.ctx.lineWidth = 0.5;
        for (let i = 0; i < 5; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x + width - 4, y + 18 + i * 4);
            this.ctx.lineTo(x + width + 12, y + 18 + i * 4);
            this.ctx.stroke();
        }

        // Notebook border
        this.ctx.strokeStyle = '#000';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(x + width - 5, y + 15, 18, 22);

        // Student body (simple representation)
        this.ctx.fillStyle = '#FFB6C1'; // Light pink for skin
        this.ctx.fillRect(x + 5, y + 10, width - 10, height - 10);

        // School uniform
        this.ctx.fillStyle = '#000080'; // Navy blue
        this.ctx.fillRect(x + 8, y + 18, width - 16, height - 25);

        // Hair (animated)
        this.ctx.fillStyle = '#8B4513'; // Brown hair
        const hairOffset = hairFlap > 0 ? -hairFlap : 0;

        // Hair strands that "flap"
        for (let i = 0; i < 5; i++) {
            const hairX = x - 5 + i * 3 + hairOffset;
            const hairY = y + 2 + Math.sin(hairFlap * 0.5 + i) * 2;
            const hairLength = 15 + i * 2;

            this.ctx.fillRect(hairX, hairY, 3, hairLength);
        }

        // Face
        this.ctx.fillStyle = '#FFB6C1';
        this.ctx.fillRect(x + 8, y + 5, width - 16, 15);

        // Eyes
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(x + 12, y + 8, 2, 2);
        this.ctx.fillRect(x + 18, y + 8, 2, 2);

        // Smile
        this.ctx.strokeStyle = '#000';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.arc(x + 16, y + 12, 3, 0, Math.PI);
        this.ctx.stroke();
    }

    gameLoop(currentTime = 0) {
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        this.update(deltaTime);
        this.render();

        requestAnimationFrame((time) => this.gameLoop(time));
    }
}

// Initialize game when page loads
window.addEventListener('load', () => {
    new FlappyHairGame();
});