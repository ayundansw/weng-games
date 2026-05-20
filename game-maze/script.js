const playerName = sessionStorage.getItem('weng_current_player') || 'Guest';
document.getElementById('playerNameDisplay').textContent = playerName;
document.getElementById('uiPlayerName').textContent = playerName;

const canvasArea = document.getElementById('canvasArea');
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const startScreen = document.getElementById('startScreen');
const playingUI = document.getElementById('playingUI');
const gameOverScreen = document.getElementById('gameOverScreen');
const scoreDisplay = document.getElementById('currentScore');
const finalScoreDisplay = document.getElementById('finalScore');
const goTitle = document.getElementById('goTitle');
const goSub = document.getElementById('goSub');
const btnContinue = document.getElementById('btnContinue');
const uiLives = document.getElementById('uiLives');
const uiLevel = document.getElementById('uiLevel');
const countdownBox = document.getElementById('countdownBox');

let tileSize, offsetX, offsetY;
const cols = 15;
const rows = 15;

let currentMazeLayout = Array.from({length: rows}, () => Array(cols).fill(1));

let gameState = 'START';
let score = 0;
let lives = 3;
let level = 1;
let frames = 0;

let player = { x: 1, y: 1 };
let monster = { x: 1, y: 1 }; 
let exitPos = { x: 13, y: 13 };

let isMonsterActive = false;
let countdownValue = 5;
let countdownInterval;
let monsterSpeedFrame = 42; 

// ==========================================
// ALGORITMA MAZE (11 TEMA - 100% ANTI BUNTU)
// ==========================================
function generatePerfectMaze(r, c, currentLevel) {
    let maze = Array.from({length: r}, () => Array(c).fill(1));

    // 1. Buat Labirin Dasar (DFS) - Dijamin 100% semua rute ganjil terhubung
    function carve(cr, cc) {
        maze[cr][cc] = 0;
        let dirs = [ {dr: -2, dc: 0}, {dr: 2, dc: 0}, {dr: 0, dc: -2}, {dr: 0, dc: 2} ];
        dirs.sort(() => Math.random() - 0.5);

        for (let d of dirs) {
            let nr = cr + d.dr;
            let nc = cc + d.dc;
            if (nr > 0 && nr < r - 1 && nc > 0 && nc < c - 1 && maze[nr][nc] === 1) {
                maze[cr + d.dr / 2][cc + d.dc / 2] = 0;
                carve(nr, nc);
            }
        }
    }
    carve(1, 1);

    // 2. Terapkan 11 Tema (Mengubah tembok jadi jalan, menciptakan rute alternatif)
    let theme = (currentLevel - 1) % 11;
    
    if (theme === 1) { // Tema 1: Center Plaza
        for(let i=5; i<=9; i++) for(let j=5; j<=9; j++) maze[i][j] = 0;
    } else if (theme === 2) { // Tema 2: Crossroad
        for(let i=2; i<=12; i++) { maze[7][i] = 0; maze[i][7] = 0; }
    } else if (theme === 3) { // Tema 3: Ring Road
        for(let i=3; i<=11; i++) { maze[3][i]=0; maze[11][i]=0; maze[i][3]=0; maze[i][11]=0; }
    } else if (theme === 4) { // Tema 4: Twin Pillars
        for(let i=2; i<=12; i++) { maze[i][4]=0; maze[i][10]=0; }
    } else if (theme === 5) { // Tema 5: H-Block
        for(let i=2; i<=12; i++) { maze[i][4]=0; maze[i][10]=0; maze[7][i]=0; }
    } else if (theme === 6) { // Tema 6: Four Courtyards
        for(let i=2; i<=4; i++) { for(let j=2; j<=4; j++) { maze[i][j]=0; maze[i][j+8]=0; maze[i+8][j]=0; maze[i+8][j+8]=0; } }
    } else if (theme === 7) { // Tema 7: X-Factor
        for(let i=2; i<=12; i++) { maze[i][i]=0; maze[i][14-i]=0; }
    } else if (theme === 8) { // Tema 8: Border Run
        for(let i=1; i<=13; i++) { maze[1][i]=0; maze[13][i]=0; maze[i][1]=0; maze[i][13]=0; }
    } else if (theme === 9) { // Tema 9: Diamond
        for(let i=0; i<=4; i++) { maze[7-i][3+i]=0; maze[7+i][3+i]=0; maze[7-i][11-i]=0; maze[7+i][11-i]=0; }
    } else if (theme === 10) { // Tema 10: Grid
        for(let i=2; i<=12; i+=2) { for(let j=2; j<=12; j+=2) maze[i][j]=0; }
    }
    // Tema 0: Labirin klasik murni (tanpa modifikasi)
    
    return maze;
}

function resizeCanvas() {
    if (gameState !== 'PLAYING') return;
    canvas.width = canvasArea.clientWidth;
    canvas.height = canvasArea.clientHeight;
    tileSize = Math.floor(Math.min(canvas.width, canvas.height) / (cols + 2));
    offsetX = (canvas.width - (cols * tileSize)) / 2;
    offsetY = (canvas.height - (rows * tileSize)) / 2;
    drawGame();
}
window.addEventListener('resize', resizeCanvas);

function drawMaze() {
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            let cx = offsetX + c * tileSize;
            let cy = offsetY + r * tileSize;
            if (currentMazeLayout[r][c] === 1) {
                ctx.fillStyle = '#1E1B4B';
                ctx.fillRect(cx, cy, tileSize + 1, tileSize + 1);
            } else {
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(cx, cy, tileSize, tileSize);
            }
        }
    }
}

function drawEntity(x, y, color, isCircle = false) {
    let cx = offsetX + x * tileSize;
    let cy = offsetY + y * tileSize;
    ctx.fillStyle = color;
    if (isCircle) {
        ctx.beginPath();
        ctx.arc(cx + tileSize/2, cy + tileSize/2, tileSize/2 - 2, 0, Math.PI * 2);
        ctx.fill();
    } else {
        ctx.fillRect(cx + 2, cy + 2, tileSize - 4, tileSize - 4);
    }
}

function drawGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawMaze();
    drawEntity(exitPos.x, exitPos.y, '#F59E0B', false); // Exit
    drawEntity(player.x, player.y, '#06B6D4', true);    // Player
    if (isMonsterActive || countdownValue > 0) {
        drawEntity(monster.x, monster.y, '#EF4444', true); // Monster
    }
}

window.addEventListener('keydown', (e) => {
    if (gameState !== 'PLAYING') return;
    
    if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].indexOf(e.code) > -1) {
        e.preventDefault();
    }

    let newX = player.x, newY = player.y;
    if (e.key === 'ArrowUp' || e.key === 'w') newY--;
    if (e.key === 'ArrowDown' || e.key === 's') newY++;
    if (e.key === 'ArrowLeft' || e.key === 'a') newX--;
    if (e.key === 'ArrowRight' || e.key === 'd') newX++;

    if (currentMazeLayout[newY] && currentMazeLayout[newY][newX] === 0) {
        player.x = newX;
        player.y = newY;
    }
    checkCollisions();
    drawGame();
});

function moveMonsterBFS() {
    let queue = [{ x: monster.x, y: monster.y, path: [] }];
    let visited = Array.from(Array(rows), () => Array(cols).fill(false));
    visited[monster.y][monster.x] = true;
    let directions = [{x:0,y:-1}, {x:0,y:1}, {x:-1,y:0}, {x:1,y:0}];

    while(queue.length > 0) {
        let current = queue.shift();
        if (current.x === player.x && current.y === player.y) {
            if (current.path.length > 0) {
                monster.x = current.path[0].x;
                monster.y = current.path[0].y;
            }
            return;
        }
        for (let dir of directions) {
            let nx = current.x + dir.x, ny = current.y + dir.y;
            if (currentMazeLayout[ny] && currentMazeLayout[ny][nx] === 0 && !visited[ny][nx]) {
                visited[ny][nx] = true;
                queue.push({ x: nx, y: ny, path: [...current.path, {x: nx, y: ny}] });
            }
        }
    }
}

function checkCollisions() {
    if (player.x === exitPos.x && player.y === exitPos.y) handleLevelComplete();
    if (isMonsterActive && player.x === monster.x && player.y === monster.y) handleCrash();
}

function gameLoop() {
    if (gameState !== 'PLAYING') return;
    if (isMonsterActive && frames % monsterSpeedFrame === 0) {
        moveMonsterBFS();
        checkCollisions();
        drawGame();
    }
    frames++;
    requestAnimationFrame(gameLoop);
}

function startLevel() {
    currentMazeLayout = generatePerfectMaze(rows, cols, level);
    
    // Pilih posisi acak di 4 sudut agar selalu berbeda tiap level
    let corners = [ {x: 1, y: 1}, {x: 13, y: 1}, {x: 1, y: 13}, {x: 13, y: 13} ];
    corners.sort(() => Math.random() - 0.5); 
    
    player = { x: corners[0].x, y: corners[0].y };
    monster = { x: corners[0].x, y: corners[0].y }; 
    exitPos = { x: corners[1].x, y: corners[1].y }; 
    
    // PENYEIMBANGAN KESULITAN (Halus)
    monsterSpeedFrame = Math.max(10, 42 - (level * 3)); 
    countdownValue = Math.max(2, 5 - Math.floor(level / 3)); // Jeda berkurang perlahan
    isMonsterActive = false;
    
    uiLevel.textContent = level;
    uiLives.textContent = lives;
    scoreDisplay.textContent = score;

    drawGame();

    clearInterval(countdownInterval);
    countdownBox.classList.add('safe');
    countdownBox.innerHTML = `BERSIAP...<br><span id="countdownTimer" style="font-size: 2rem;">${countdownValue}</span>s`;

    countdownInterval = setInterval(() => {
        countdownValue--;
        if (countdownValue > 0) {
            document.getElementById('countdownTimer').textContent = countdownValue;
        } else {
            clearInterval(countdownInterval);
            isMonsterActive = true;
            countdownBox.classList.remove('safe');
            countdownBox.innerHTML = `MONSTER MENGEJAR!<br>CEPAT!`;
        }
    }, 1000);
}

function startGame(isContinue = false) {
    if (!isContinue) { score = 0; lives = 3; level = 1; }
    
    gameState = 'PLAYING';
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    playingUI.classList.remove('hidden');
    
    setTimeout(() => { 
        startLevel(); 
        resizeCanvas(); 
        gameLoop(); 
    }, 50);
}

function handleLevelComplete() {
    score += (150 * level);
    level++;
    startLevel();
}

function handleCrash() {
    gameState = 'CRASHED';
    clearInterval(countdownInterval);
    lives--;
    uiLives.textContent = lives;
    playingUI.classList.add('hidden');
    gameOverScreen.classList.remove('hidden');
    finalScoreDisplay.textContent = score;

    if (lives > 0) {
        goTitle.textContent = "TERTANGKAP!";
        goSub.innerHTML = `Sisa nyawamu: <b>${lives}</b>. Jangan menyerah!`;
        btnContinue.classList.remove('hidden');
    } else {
        goTitle.textContent = "GAME OVER";
        goSub.innerHTML = `Skor akhirmu: <b>${score}</b>. Kerja bagus!`;
        btnContinue.classList.add('hidden');
        document.getElementById('btnReturnMenu').classList.remove('hidden');
        saveScore();
    }
}

function saveScore() {
    const key = 'weng_lb_maze';
    let data = JSON.parse(localStorage.getItem(key)) || [];
    const existingPlayerIndex = data.findIndex(p => p.name === playerName);
    
    if (existingPlayerIndex !== -1) {
        if (score > data[existingPlayerIndex].score) data[existingPlayerIndex].score = score;
    } else {
        data.push({ name: playerName, score: score });
    }
    
    data.sort((a, b) => b.score - a.score);
    localStorage.setItem(key, JSON.stringify(data.slice(0, 10)));
}

btnContinue.addEventListener('click', () => startGame(true));
document.getElementById('btnStart').addEventListener('click', () => startGame(false));