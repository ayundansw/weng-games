const video = document.getElementById('input_video');
const canvas = document.getElementById('output_canvas');
const ctx = canvas.getContext('2d');

let players = { p1: { name: "", score: 0 }, p2: { name: "", score: 0 } };
let currentRound = 1;
let roundModes = ['SMASH', 'MATCH', 'SMASH', 'MATCH']; // 4 Babak
let gameState = 'SETUP'; 
let timer = 0;
let activeObjects = [];
let targetPoseName = "";
let isMatchEvaluating = false;
let matchResults = { p1: 0, p2: 0 };

const assets = ['objek1_gamepose.png', 'objek2_gamepose.png', 'objek3_gamepose.png', 'objek4_gamepose.png', 'objek5_gamepose.png', 'objek6_gamepose.png', 'objek7_gamepose.png'];
let images = [];

// DEFINISI POSE (Menggunakan Titik Koordinat yang Dibalik Sesuai Cermin Layar)
const POSES = {
    'T-POSE': {
        assetIndex: 0,
        icon: `<svg viewBox="0 0 100 100"><path d="M50 20c-5.5 0-10 4.5-10 10s4.5 10 10 10 10-4.5 10-10-4.5-10-10-10zM10 45h80v10H10zM45 55h10v35H45z"/></svg>`,
        check: (mLm) => {
            // mLm adalah koordinat yang sudah disesuaikan dengan posisi pemain di layar
            const lSh = mLm[11], rSh = mLm[12];
            const lWr = mLm[15], rWr = mLm[16];
            const leftHorizontal = Math.abs(lWr.y - lSh.y) < 0.2 && lWr.x < lSh.x; // P2 (Kiri) menunjuk ke kiri
            const rightHorizontal = Math.abs(rWr.y - rSh.y) < 0.2 && rWr.x > rSh.x; // P1 (Kanan) menunjuk ke kanan
            return (leftHorizontal ? 50 : 0) + (rightHorizontal ? 50 : 0);
        }
    },
    'Y-POSE': {
        assetIndex: 1,
        icon: `<svg viewBox="0 0 100 100"><path d="M50 20c-5.5 0-10 4.5-10 10s4.5 10 10 10 10-4.5 10-10-4.5-10-10-10zM20 15l30 35 30-35 5 5-35 40v30H45V60L15 20z"/></svg>`,
        check: (mLm) => {
            const lEye = mLm[1], rEye = mLm[4];
            const lWr = mLm[15], rWr = mLm[16];
            const leftUp = lWr.y < lEye.y;
            const rightUp = rWr.y < rEye.y;
            return (leftUp ? 50 : 0) + (rightUp ? 50 : 0);
        }
    },
    'MUSCLE': {
        assetIndex: 2,
        icon: `<svg viewBox="0 0 100 100"><path d="M50 20c-5.5 0-10 4.5-10 10s4.5 10 10 10 10-4.5 10-10-4.5-10-10-10zM30 40c-5 0-10 5-10 10s5 10 10 10h40c5 0 10-5 10-10s-5-10-10-10M30 60v20M70 60v20"/></svg>`,
        check: (mLm) => {
            const lSh = mLm[11], rSh = mLm[12];
            const lEl = mLm[13], rEl = mLm[14];
            const lWr = mLm[15], rWr = mLm[16];
            const leftFlex = lWr.y < lEl.y && lEl.y > lSh.y - 0.1;
            const rightFlex = rWr.y < rEl.y && rEl.y > rSh.y - 0.1;
            return (leftFlex ? 50 : 0) + (rightFlex ? 50 : 0);
        }
    }
};

const pose = new Pose({ locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}` });
pose.setOptions({ modelComplexity: 1, smoothLandmarks: true, minDetectionConfidence: 0.6, minTrackingConfidence: 0.6 });
pose.onResults(onResults);

const camera = new Camera(video, { 
    onFrame: async () => { await pose.send({image: video}); },
    width: 1280, height: 720 
});

// MEMBACA SESSION STORAGE SAAT HALAMAN DIMUAT (Mencegah Ketik Ulang Jika Main Lagi)
document.addEventListener('DOMContentLoaded', () => {
    const sP1 = sessionStorage.getItem('weng_p1_name');
    const sP2 = sessionStorage.getItem('weng_p2_name');
    if (sP1) document.getElementById('inputP1').value = sP1;
    if (sP2) document.getElementById('inputP2').value = sP2;
});

// TOMBOL MULAI
document.getElementById('btnStartBattle').addEventListener('click', () => {
    players.p1.name = document.getElementById('inputP1').value.trim() || "P1";
    players.p2.name = document.getElementById('inputP2').value.trim() || "P2";
    
    // Simpan ke session untuk antisipasi reload
    sessionStorage.setItem('weng_p1_name', players.p1.name);
    sessionStorage.setItem('weng_p2_name', players.p2.name);

    document.getElementById('hudNameP1').textContent = players.p1.name;
    document.getElementById('hudNameP2').textContent = players.p2.name;
    document.getElementById('resNameP1').textContent = players.p1.name;
    document.getElementById('resNameP2').textContent = players.p2.name;
    
    document.getElementById('setupModal').classList.add('hidden');
    document.getElementById('gameHUD').classList.remove('hidden');
    
    loadAndStart();
});

function loadAndStart() {
    let loaded = 0;
    assets.forEach((src, i) => {
        const img = new Image();
        img.src = `assets/${src}`;
        img.onload = () => {
            images[i] = img;
            if(++loaded === assets.length) {
                camera.start().then(() => {
                    gameState = 'PLAYING';
                    startRound();
                }).catch(err => {
                    alert("Kamera tidak dapat diakses. Pastikan izin kamera sudah diberikan.");
                });
            }
        };
        img.onerror = () => {
            images[i] = new Image(); // Fallback jika gambar error
            if(++loaded === assets.length) {
                camera.start().then(() => {
                    gameState = 'PLAYING';
                    startRound();
                });
            }
        };
    });
}

function startRound() {
    if(currentRound > 4) return endGame();
    
    const mode = roundModes[currentRound-1];
    isMatchEvaluating = false;
    matchResults = { p1: 0, p2: 0 };
    activeObjects = [];
    
    document.getElementById('roundCount').textContent = `BABAK ${currentRound}/4`;
    document.getElementById('poseTargetUI').classList.remove('active');
    
    const introTitle = mode === 'SMASH' ? "HANCURKAN OBJEK!" : "POSE CHALLENGE!";
    document.getElementById('modeBanner').innerHTML = `<div style="font-size: 0.5em; opacity: 0.7;">BABAK ${currentRound}</div>${introTitle}`;
    document.getElementById('timerDisplay').textContent = "READY";

    setTimeout(() => {
        let cd = 3;
        const cdIntv = setInterval(() => {
            document.getElementById('timerDisplay').textContent = cd;
            cd--;
            if(cd < 0) {
                clearInterval(cdIntv);
                startGameplay(mode);
            }
        }, 1000);
    }, 2000);
}

function startGameplay(mode) {
    timer = mode === 'MATCH' ? 8 : 15; 
    document.getElementById('modeBanner').textContent = mode === 'SMASH' ? "GO! GO! GO!" : "TIRU POSE TARGET!";
    
    if(mode === 'MATCH') {
        const poseKeys = Object.keys(POSES);
        targetPoseName = poseKeys[Math.floor(Math.random() * poseKeys.length)];
        document.getElementById('poseTargetUI').classList.add('active');
        
        const assetImg = images[POSES[targetPoseName].assetIndex];
        if (assetImg && assetImg.complete) {
            document.getElementById('poseSilhouette').innerHTML = `<img src="${assetImg.src}" style="width: 100%; height: 100%; object-fit: contain;">`;
        } else {
            document.getElementById('poseSilhouette').innerHTML = POSES[targetPoseName].icon;
        }
    }

    const intv = setInterval(() => {
        if (gameState !== 'PLAYING') { clearInterval(intv); return; }
        
        timer--;
        document.getElementById('timerDisplay').textContent = timer;
        
        if(mode === 'SMASH' && timer > 0) {
            for(let i=0; i<4; i++) {
                activeObjects.push({
                    img: images[Math.floor(Math.random()*images.length)],
                    x: 0.1 + Math.random()*0.8, y: -0.2, 
                    speed: 0.015 + (Math.random()*0.025),
                    size: 0.15, type: 'SMASHABLE'
                });
            }
        }

        if(timer <= 0) {
            clearInterval(intv);
            if (mode === 'MATCH') {
                evaluateMatch();
            } else {
                document.getElementById('modeBanner').textContent = "BABAK SELESAI!";
                currentRound++;
                setTimeout(startRound, 2000);
            }
        }
    }, 1000);
}

function evaluateMatch() {
    isMatchEvaluating = true;
    document.getElementById('modeBanner').textContent = "MENILAI POSE...";
    
    // Efek Flash
    const flash = document.createElement('div');
    flash.style.position = 'fixed';
    flash.style.inset = '0';
    flash.style.background = 'white';
    flash.style.zIndex = '2000';
    flash.style.transition = 'opacity 0.5s';
    document.body.appendChild(flash);
    setTimeout(() => { flash.style.opacity = '0'; setTimeout(() => flash.remove(), 500); }, 50);

    setTimeout(() => {
        isMatchEvaluating = false;
        const p1Score = matchResults.p1;
        const p2Score = matchResults.p2;
        
        let msg = "";
        if (p1Score > p2Score && p1Score > 30) {
            msg = `${players.p1.name} LEBIH MIRIP! (+1500)`;
            players.p1.score += 1500;
        } else if (p2Score > p1Score && p2Score > 30) {
            msg = `${players.p2.name} LEBIH MIRIP! (+1500)`;
            players.p2.score += 1500;
        } else if (p1Score === p2Score && p1Score > 30) {
            msg = "KEDUANYA MIRIP! (+1000)";
            players.p1.score += 1000;
            players.p2.score += 1000;
        } else {
            msg = "KURANG MIRIP! (0 POIN)";
        }

        document.getElementById('modeBanner').innerHTML = `<div style="font-size: 0.8em; opacity: 0.7;">P1: ${p1Score}% | P2: ${p2Score}%</div>${msg}`;
        updateScores();
        
        setTimeout(() => {
            currentRound++;
            startRound();
        }, 3500);
    }, 100);
}

// LOGIKA UTAMA MEDIAPIPE AI (Super Akurat)
function onResults(results) {
    if (!results.image) return; 
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.save();
    ctx.clearRect(0,0, canvas.width, canvas.height);
    
    // Gambar Video Secara Terbalik (Cermin) lalu Kunci Koordinat Normal!
    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);
    ctx.restore(); // Mulai dari sini, x=0 adalah ujung KIRI layar!

    // Garis Pemisah PvP Visual (Tetap Tampil)
    ctx.setLineDash([20, 20]);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);

    if(gameState !== 'PLAYING') {
        ctx.restore();
        return;
    }

    // Render Objek SMASH (Sistem Koordinat Normal Layar)
    for(let i = activeObjects.length - 1; i >= 0; i--) {
        const obj = activeObjects[i];
        if(obj.type === 'SMASHABLE') obj.y += obj.speed;
        
        const objW = obj.size * canvas.width;
        const objH = objW;
        const objCX = obj.x * canvas.width;
        const objCY = obj.y * canvas.height;
        
        if (obj.img && obj.img.src) {
             ctx.drawImage(obj.img, objCX - objW/2, objCY - objH/2, objW, objH);
        }
        
        if(obj.type === 'SMASHABLE' && obj.y > 1.2) {
            activeObjects.splice(i, 1);
        }
    }

    if (results.poseLandmarks) {
        const mode = roundModes[currentRound-1];
        
        // Membalik semua landmark AI agar sesuai dengan cermin visual layar
        const mLm = results.poseLandmarks.map(l => ({ x: 1 - l.x, y: l.y, visibility: l.visibility }));

        // GAMBAR SKELETON
        const connections = [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24]];
        ctx.strokeStyle = "rgba(255,255,255,0.7)";
        ctx.lineWidth = 4;
        connections.forEach(([i, j]) => {
            const p1 = mLm[i], p2 = mLm[j];
            if (p1.visibility > 0.5 && p2.visibility > 0.5) {
                ctx.beginPath();
                ctx.moveTo(p1.x * canvas.width, p1.y * canvas.height);
                ctx.lineTo(p2.x * canvas.width, p2.y * canvas.height);
                ctx.stroke();
            }
        });

        // ==========================================
        // MEKANIK 1 TANGAN PER PEMAIN (BISA BEREBUT)
        // ==========================================
        // Tangan Kiri Fisik = mLm[15] & mLm[19] -> P2 (Warna Biru)
        // Tangan Kanan Fisik = mLm[16] & mLm[20] -> P1 (Warna Oranye)
        
        const handSensors = [
            { id: 15, player: 'p2', color: '#6366F1' }, 
            { id: 19, player: 'p2', color: '#6366F1' },
            { id: 16, player: 'p1', color: '#F59E0B' }, 
            { id: 20, player: 'p1', color: '#F59E0B' }
        ];

        handSensors.forEach(sensor => {
            const pt = mLm[sensor.id];
            if(pt.visibility < 0.5) return;

            const hX = pt.x * canvas.width;
            const hY = pt.y * canvas.height;
            const handRadius = 18;

            // Gambar titik sensor tangan
            ctx.fillStyle = sensor.color; 
            ctx.beginPath(); ctx.arc(hX, hY, handRadius, 0, Math.PI*2); ctx.fill();
            ctx.strokeStyle = "white"; ctx.lineWidth = 3; ctx.stroke();

            // Cek Tabrakan Presisi Tinggi (Berdasarkan Tangan, Bukan Posisi Layar)
            if (mode === 'SMASH') {
                for(let oIdx = activeObjects.length - 1; oIdx >= 0; oIdx--) {
                    const obj = activeObjects[oIdx];
                    const objCX = obj.x * canvas.width;
                    const objCY = obj.y * canvas.height;
                    const objRadius = (obj.size * canvas.width) / 2;
                    
                    const dist = Math.hypot(hX - objCX, hY - objCY);
                    
                    // Jika Jarak < (Radius Objek + Radius Tangan) = HANCUR!
                    if(dist < (objRadius + handRadius)) {
                        players[sensor.player].score += 100; // Tambah poin pemain yg bersangkutan
                        activeObjects.splice(oIdx, 1);
                        updateScores();
                    }
                }
            }
        });

        // SIMPAN NILAI POSE
        if (mode === 'MATCH' && isMatchEvaluating) {
            const accuracy = POSES[targetPoseName].check(mLm);
            const hipX = (mLm[23].x + mLm[24].x) / 2;
            if (hipX < 0.5) matchResults.p2 = accuracy; // Posisi pinggul di kiri = P2
            else matchResults.p1 = accuracy; // Posisi pinggul di kanan = P1
        }
    }
    ctx.restore();
}

function updateScores() {
    document.getElementById('scoreP1').textContent = players.p1.score;
    document.getElementById('scoreP2').textContent = players.p2.score;
}

function endGame() {
    gameState = 'FINISHED';
    document.getElementById('poseTargetUI').classList.remove('active');
    document.getElementById('resultModal').classList.remove('hidden');
    
    const isP1Win = players.p1.score > players.p2.score;
    const isDraw = players.p1.score === players.p2.score;
    
    const winName = isP1Win ? players.p1.name : (isDraw ? "SERI" : players.p2.name);
    const winScore = isP1Win ? players.p1.score : players.p2.score;

    document.getElementById('winnerAnnounce').textContent = isDraw ? "HASIL SERI!" : winName.toUpperCase() + " UNGGUL!";
    document.getElementById('resScoreP1').textContent = players.p1.score;
    document.getElementById('resScoreP2').textContent = players.p2.score;

    if (!isDraw) {
        saveScoreToLeaderboard(winName, winScore);
    }
}

function saveScoreToLeaderboard(name, score) {
    if (score === 0) return;
    const key = 'weng_lb_pose';
    let data = JSON.parse(localStorage.getItem(key)) || [];
    if (!Array.isArray(data)) data = [];

    const existingIdx = data.findIndex(p => p.name === name);
    if (existingIdx !== -1) {
        if (score > data[existingIdx].score) data[existingIdx].score = score;
    } else {
        data.push({ name, score });
    }

    data.sort((a, b) => b.score - a.score);
    localStorage.setItem(key, JSON.stringify(data.slice(0, 10)));
}