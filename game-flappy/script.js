const playerName = sessionStorage.getItem('weng_current_player') || 'Guest';
document.getElementById('playerNameDisplay').textContent = playerName;
document.getElementById('uiPlayerName').textContent = playerName;

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startScreen = document.getElementById('startScreen');
const playingUI = document.getElementById('playingUI');
const gameOverScreen = document.getElementById('gameOverScreen');
const scoreDisplay = document.getElementById('currentScore');
const finalScoreDisplay = document.getElementById('finalScore');
const volumeFill = document.getElementById('volumeFill');
const goTitle = document.getElementById('goTitle');
const goSub = document.getElementById('goSub');
const btnContinue = document.getElementById('btnContinue');
const btnReturnMenu = document.getElementById('btnReturnMenu');
const uiLives = document.getElementById('uiLives');

const sensSlider = document.getElementById('sensSlider');
const sensValue = document.getElementById('sensValue');
let VOLUME_THRESHOLD = parseInt(sensSlider.value); 

sensSlider.addEventListener('input', function() {
    sensValue.textContent = this.value;
    VOLUME_THRESHOLD = parseInt(this.value);
});

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

let gameLoopId;
let frames = 0;
let score = 0;
let lives = 3; 
let gameState = 'START'; 

let audioContext;
let analyser;
let microphone;
let dataArray;

// FISIKA SANGAT LAMBAT & MELAYANG
const player = {
    x: canvas.width * 0.2,
    y: canvas.height / 2,
    radius: 16,
    velocityY: 0,
    gravity: 0.12, // Gravitasi SANGAT kecil (seperti balon)
    lift: -0.4,    // Dorongan ke atas SANGAT halus
    draw: function() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#F59E0B'; 
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
        ctx.closePath();
    },
    update: function(volume) {
        // Kontrol yang lebih rileks
        if (volume >= VOLUME_THRESHOLD) {
            this.velocityY += this.lift;
        }
        
        // Batas Kecepatan maksimum agar bola tidak lompat/jatuh terlalu ekstrim
        if (this.velocityY < -3.5) this.velocityY = -3.5; 
        if (this.velocityY > 4) this.velocityY = 4;   
        
        this.velocityY += this.gravity;
        this.y += this.velocityY;
    }
};

let pipes = [];

// Fungsi untuk menghitung kerumitan tiang berdasarkan skor
function getDifficultyParams() {
    let currentGap = 350;     // AWAL: Celah sangat besar
    let currentSpeed = 1.2;   // AWAL: Kecepatan sangat lambat
    let spawnRate = 280;      // AWAL: Munculnya jarang-jarang

    if (score > 5) {
        // Setelah skor 5, perlahan menjadi sulit
        let level = score - 5;
        currentGap = Math.max(180, 350 - (level * 15)); // Celah mengecil sedikit demi sedikit
        currentSpeed = Math.min(3.5, 1.2 + (level * 0.15)); // Tiang makin cepat sedikit demi sedikit
        spawnRate = Math.max(120, 280 - (level * 10)); // Tiang makin sering muncul
    }

    return { gap: currentGap, speed: currentSpeed, rate: spawnRate };
}

function spawnPipe() {
    const diff = getDifficultyParams();
    const minHeight = 60;
    const maxHeight = canvas.height - diff.gap - minHeight;
    const topHeight = Math.floor(Math.random() * (maxHeight - minHeight + 1) + minHeight);
    
    pipes.push({
        x: canvas.width,
        width: 60,
        topHeight: topHeight,
        bottomY: topHeight + diff.gap,
        passed: false
    });
}

function drawPipes() {
    ctx.fillStyle = '#0D9488';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;

    pipes.forEach(pipe => {
        ctx.fillRect(pipe.x, 0, pipe.width, pipe.topHeight);
        ctx.strokeRect(pipe.x, 0, pipe.width, pipe.topHeight);
        ctx.fillRect(pipe.x, pipe.bottomY, pipe.width, canvas.height - pipe.bottomY);
        ctx.strokeRect(pipe.x, pipe.bottomY, pipe.width, canvas.height - pipe.bottomY);
    });
}

function updatePipes() {
    const diff = getDifficultyParams();

    if (frames % Math.floor(diff.rate) === 0) { 
        spawnPipe();
    }

    for (let i = 0; i < pipes.length; i++) {
        let p = pipes[i];
        p.x -= diff.speed;

        // Tambah Skor
        if (!p.passed && player.x > p.x + p.width) {
            score++;
            scoreDisplay.textContent = score;
            p.passed = true;
        }

        // Deteksi Tabrakan
        if (player.x + player.radius > p.x && player.x - player.radius < p.x + p.width && player.y - player.radius < p.topHeight) {
            handleCrash();
        }
        if (player.x + player.radius > p.x && player.x - player.radius < p.x + p.width && player.y + player.radius > p.bottomY) {
            handleCrash();
        }

        // Hapus pipa dari memori jika lewat layar
        if (p.x + p.width < 0) {
            pipes.splice(i, 1);
            i--;
        }
    }
}

async function startAudio() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, echoCancellation: false });
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        analyser = audioContext.createAnalyser();
        microphone = audioContext.createMediaStreamSource(stream);
        
        analyser.fftSize = 256; 
        dataArray = new Uint8Array(analyser.frequencyBinCount);
        
        microphone.connect(analyser);
        return true;
    } catch (err) {
        alert("Izin Mikrofon diperlukan untuk bermain game ini!");
        return false;
    }
}

// Filter Suara agar lebih responsif tapi mengabaikan noise AC
function getVolume() {
    analyser.getByteFrequencyData(dataArray);
    let sum = 0;
    let count = 0;
    for (let i = 4; i < 35; i++) {
        sum += dataArray[i];
        count++;
    }
    return sum / count;
}

function loop() {
    if (gameState !== 'PLAYING') return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const volume = getVolume();
    
    // UI Volume 
    volumeFill.style.width = Math.min((volume / VOLUME_THRESHOLD) * 100, 100) + '%';
    if(volume >= VOLUME_THRESHOLD) {
        volumeFill.style.background = '#0D9488'; 
    } else {
        volumeFill.style.background = '#F59E0B';
    }

    player.update(volume);
    updatePipes();

    player.draw();
    drawPipes();

    if (player.y + player.radius >= canvas.height || player.y - player.radius <= 0) {
        handleCrash();
    }

    frames++;
    gameLoopId = requestAnimationFrame(loop);
}

// FIX BUG NYAWA: Membersihkan papan secara utuh saat lanjut main
function startGame(isContinue = false) {
    if (!isContinue) {
        score = 0;
        lives = 3;
    }
    
    // Reset posisi dan hapus semua rintangan agar aman
    player.y = canvas.height / 2;
    player.velocityY = 0;
    pipes = [];
    frames = 1; // Mulai dari 1 agar tidak langsung muncul pipa
    gameState = 'PLAYING';

    uiLives.textContent = lives;
    scoreDisplay.textContent = score;

    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    playingUI.classList.remove('hidden');

    loop();
}

function handleCrash() {
    gameState = 'CRASHED';
    cancelAnimationFrame(gameLoopId);
    lives--; 
    uiLives.textContent = lives;

    playingUI.classList.add('hidden');
    gameOverScreen.classList.remove('hidden');
    finalScoreDisplay.textContent = score;

    if (lives > 0) {
        goTitle.textContent = "YAAAH NABRAK!";
        goTitle.style.color = "#F59E0B"; 
        goSub.innerHTML = `Tenang <b>${playerName}</b>, sisa kesempatanmu: <b>${lives}</b>!`;
        btnContinue.classList.remove('hidden');
        btnReturnMenu.classList.add('hidden');
    } else {
        goTitle.textContent = "GAME OVER";
        goTitle.style.color = "#EF4444"; 
        goSub.innerHTML = `Sesi selesai! Kerja bagus, <b>${playerName}</b>.`;
        btnContinue.classList.add('hidden');
        btnReturnMenu.classList.remove('hidden');
        
        saveScoreToLeaderboard();
    }
}

// Tombol Lanjut Main (IsContinue = true)
btnContinue.addEventListener('click', () => {
    startGame(true); 
});

function saveScoreToLeaderboard() {
    if (score === 0) return; 
    const key = 'weng_lb_flappy';
    let data = JSON.parse(localStorage.getItem(key)) || [];
    
    const existingPlayerIndex = data.findIndex(p => p.name === playerName);
    
    if (existingPlayerIndex !== -1) {
        if (score > data[existingPlayerIndex].score) {
            data[existingPlayerIndex].score = score;
        }
    } else {
        data.push({ name: playerName, score: score });
    }
    
    data.sort((a, b) => b.score - a.score);
    data = data.slice(0, 10);
    localStorage.setItem(key, JSON.stringify(data));
}

// Tombol Mulai Awal
document.getElementById('btnStart').addEventListener('click', async () => {
    const isMicReady = await startAudio();
    if (isMicReady) {
        if (audioContext.state === 'suspended') {
            audioContext.resume();
        }
        startGame(false);
    }
});