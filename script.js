const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const finalScoreElement = document.getElementById('finalScore');
const gameOverScreen = document.getElementById('gameOver');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake = [];
let food = {};
let dx = 0;
let dy = 0;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameRunning = false;
let gamePaused = false;
let gameLoop = null;

highScoreElement.textContent = highScore;

function initGame() {
    snake = [
        { x: 10, y: 10 }
    ];
    dx = gridSize;
    dy = 0;
    score = 0;
    scoreElement.textContent = score;
    gameOverScreen.classList.add('hidden');
    spawnFood();
}

function spawnFood() {
    food = {
        x: Math.floor(Math.random() * tileCount) * gridSize,
        y: Math.floor(Math.random() * tileCount) * gridSize
    };

    for (let segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
            spawnFood();
            return;
        }
    }
}

function draw() {
    ctx.fillStyle = '#0f0f23';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.arc(
        food.x + gridSize / 2,
        food.y + gridSize / 2,
        gridSize / 2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();

    snake.forEach((segment, index) => {
        if (index === 0) {
            ctx.fillStyle = '#4ecca3';
        } else {
            const greenValue = Math.max(100, 204 - index * 5);
            ctx.fillStyle = `rgb(78, ${greenValue}, 163)`;
        }

        ctx.fillRect(segment.x + 1, segment.y + 1, gridSize - 2, gridSize - 2);

        if (index === 0) {
            ctx.fillStyle = '#1a1a2e';
            ctx.fillRect(segment.x + 5, segment.y + 5, 4, 4);
            ctx.fillRect(segment.x + 11, segment.y + 5, 4, 4);
        }
    });
}

function update() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    if (head.x < 0 || head.x >= canvas.width || head.y < 0 || head.y >= canvas.height) {
        gameOver();
        return;
    }

    for (let segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            gameOver();
            return;
        }
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        spawnFood();
    } else {
        snake.pop();
    }
}

function gameOver() {
    gameRunning = false;
    clearInterval(gameLoop);

    if (score > highScore) {
        highScore = score;
        highScoreElement.textContent = highScore;
        localStorage.setItem('snakeHighScore', highScore);
    }

    finalScoreElement.textContent = score;
    gameOverScreen.classList.remove('hidden');
    startBtn.textContent = '开始游戏';
}

function gameStep() {
    if (!gamePaused) {
        update();
        draw();
    }
}

function startGame() {
    if (gameRunning) return;

    initGame();
    gameRunning = true;
    gamePaused = false;
    startBtn.textContent = '游戏中...';

    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(gameStep, 100);
}

function togglePause() {
    if (!gameRunning) return;
    gamePaused = !gamePaused;
    pauseBtn.textContent = gamePaused ? '继续' : '暂停';
}

document.addEventListener('keydown', (e) => {
    if (!gameRunning || gamePaused) {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key)) {
            e.preventDefault();
        }
    }

    if (!gameRunning) return;

    const goingUp = dy === -gridSize;
    const goingDown = dy === gridSize;
    const goingLeft = dx === -gridSize;
    const goingRight = dx === gridSize;

    switch(e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            if (!goingDown) {
                dx = 0;
                dy = -gridSize;
            }
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            if (!goingUp) {
                dx = 0;
                dy = gridSize;
            }
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            if (!goingRight) {
                dx = -gridSize;
                dy = 0;
            }
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            if (!goingLeft) {
                dx = gridSize;
                dy = 0;
            }
            break;
        case ' ':
            e.preventDefault();
            togglePause();
            break;
    }
});

startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', togglePause);
restartBtn.addEventListener('click', startGame);

draw();
