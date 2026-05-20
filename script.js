/**
 * WENG-GAMES — Main Hub Script
 * Handles: Leaderboard render, Modal Name Input, sessionStorage handoff
 */

/* =========================================================
   CONSTANTS
   ========================================================= */

/** LocalStorage Keys - Setiap game WAJIB pakai key ini */
const KEYS = {
    flappy: 'weng_lb_flappy',   // [{name, score}]
    maze:   'weng_lb_maze',     // [{name, score}]
    trivia: 'weng_lb_trivia',   // [{name, score}]
    pose:   'weng_lb_pose',     // {name, percentage}
};

/** Warna aksen tiap game untuk modal icon */
const GAME_META = {
    'Voice Flappy': { bg: '#FFF0F9', color: '#FF3CAC', label: 'Microphone Required' },
    'Maze Chase':   { bg: '#EEF2FF', color: '#6366F1', label: 'Keyboard Required'   },
    'Time Trivia':  { bg: '#FFFBEB', color: '#F59E0B', label: 'Brain Required'       },
    'Copycat Pose': { bg: '#F0FDFA', color: '#0D9488', label: 'Camera Required'      },
};

/* =========================================================
   INIT
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
    // Force clear data dummy jika masih ada dari sesi sebelumnya
    if (localStorage.getItem('weng_lb_flappy') && JSON.parse(localStorage.getItem('weng_lb_flappy'))[0]?.name === 'Alex') {
        localStorage.removeItem('weng_lb_flappy');
        localStorage.removeItem('weng_lb_maze');
        localStorage.removeItem('weng_lb_trivia');
        localStorage.removeItem('weng_lb_pose');
    }

    renderAllLeaderboards();
    initModal();
});

/* =========================================================
   LEADERBOARD RENDERING
   ========================================================= */
function renderAllLeaderboards() {
    renderStandardLB(KEYS.flappy, 'lb-flappy', 3);
    renderStandardLB(KEYS.maze,   'lb-maze',   3);
    renderStandardLB(KEYS.trivia, 'lb-trivia', 3);
    renderStandardLB(KEYS.pose,   'lb-pose',   3);
}

/**
 * Render Top-N leaderboard dengan format Rank | Nama | Skor
 * @param {string} key    - LocalStorage key
 * @param {string} elId   - ID elemen <ul>
 * @param {number} topN   - Jumlah baris yang ditampilkan
 */
function renderStandardLB(key, elId, topN = 3) {
    const list = document.getElementById(elId);
    if (!list) return;

    const data = getStorage(key);

    if (!data || (Array.isArray(data) && data.length === 0)) {
        list.innerHTML = `<li class="ilb-empty">Belum ada skor tercatat</li>`;
        return;
    }

    // Handle both single object (legacy pose) and array of scores
    let dataArr = Array.isArray(data) ? data : [data];
    
    const sorted = [...dataArr].sort((a, b) => {
        const scoreA = a.score !== undefined ? a.score : (a.percentage || 0);
        const scoreB = b.score !== undefined ? b.score : (b.percentage || 0);
        return scoreB - scoreA;
    }).slice(0, topN);

    list.innerHTML = sorted.map((entry, i) => {
        const displayScore = entry.score !== undefined ? entry.score : entry.percentage;
        const suffix = entry.percentage !== undefined ? '%' : '';
        return `
            <li>
                <span class="ilb-rank">#${i + 1}</span>
                <span class="ilb-name">${escHtml(entry.name)}</span>
                <span class="ilb-score">${Number(displayScore).toLocaleString('id-ID')}${suffix}</span>
            </li>
        `;
    }).join('');
}

/**
 * Render single-champion format khusus Copycat Pose
 * @param {string} key  - LocalStorage key
 * @param {string} elId - ID elemen <div.champion-slot>
 */
function renderChampionLB(key, elId) {
    const slot = document.getElementById(elId);
    if (!slot) return;

    const data = getStorage(key);

    if (!data || !data.name) {
        slot.innerHTML = `<p class="no-champ">Belum ada pemenang</p>`;
        return;
    }

    slot.innerHTML = `
        <div class="champ-name-text">${escHtml(data.name)}</div>
        <div class="champ-pct">${data.percentage}%</div>
        <div class="champ-label">Tingkat Kemiripan</div>
    `;
}

/* =========================================================
   MODAL — Name Input before entering game
   ========================================================= */
let _pendingUrl = '';

function initModal() {
    const overlay     = document.getElementById('nameModal');
    const input       = document.getElementById('nameInput');
    const pvpInputs   = document.getElementById('pvp-inputs');
    const inputP1     = document.getElementById('nameInputP1');
    const inputP2     = document.getElementById('nameInputP2');
    const btnGo       = document.getElementById('modalGo');
    const btnCancel   = document.getElementById('modalCancel');
    const gameNameEl  = document.getElementById('modal-game-name');
    const iconEl      = document.getElementById('modal-game-icon');

    let isPvP = false;

    // Intercept semua tombol "Mainkan Sekarang"
    document.querySelectorAll('.gcard-btn').forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            const gameName = this.dataset.game;
            _pendingUrl    = this.getAttribute('href');
            isPvP          = (gameName === 'Copycat Pose');

            // Isi konten modal sesuai game
            gameNameEl.textContent = isPvP 
                ? `Mode Battle! Masukkan nama dua pemain.`
                : `Masukkan namamu sebelum masuk ke arena ${gameName}!`;

            // Toggle input visibility
            if (isPvP) {
                input.style.display = 'none';
                pvpInputs.style.display = 'flex';
            } else {
                input.style.display = 'block';
                pvpInputs.style.display = 'none';
            }

            // Warnai icon box sesuai game
            const meta = GAME_META[gameName] || { bg: '#F3F4F6', color: '#6B7280' };
            iconEl.style.background = meta.bg;
            iconEl.style.color      = meta.color;
            iconEl.style.border     = `2px solid currentColor`;
            
            // Buka modal
            input.value = '';
            inputP1.value = '';
            inputP2.value = '';
            overlay.classList.add('active');
            
            setTimeout(() => {
                if (isPvP) inputP1.focus();
                else input.focus();
            }, 320);
        });
    });

    // Tombol Gas!
    function handleGo() {
        if (isPvP) {
            let p1 = inputP1.value.trim() || 'Pemain 1';
            let p2 = inputP2.value.trim() || 'Pemain 2';
            sessionStorage.setItem('weng_p1_name', p1);
            sessionStorage.setItem('weng_p2_name', p2);
            sessionStorage.setItem('weng_current_player', `${p1} & ${p2}`);
        } else {
            let name = input.value.trim() || 'Guest';
            sessionStorage.setItem('weng_current_player', name);
        }

        // Navigasi ke game
        window.location.href = _pendingUrl;
    }

    btnGo.addEventListener('click', handleGo);
    
    // Global enter key listener for modal
    window.addEventListener('keydown', e => {
        if (overlay.classList.contains('active') && e.key === 'Enter') {
            handleGo();
        }
    });

    // Tombol Batal
    btnCancel.addEventListener('click', () => closeModal());
    overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });

    function closeModal() {
        overlay.classList.remove('active');
        _pendingUrl = '';
    }
}

/* =========================================================
   HELPERS
   ========================================================= */

/** Ambil & parse data dari LocalStorage secara aman */
function getStorage(key) {
    try { return JSON.parse(localStorage.getItem(key)); }
    catch { return null; }
}

/** Escape HTML untuk mencegah XSS pada nama pemain */
function escHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

/* =========================================================
   MOCKUP DATA — Hanya untuk demo, terisi otomatis jika kosong
   ========================================================= */
function injectMockupIfEmpty() {
    if (!localStorage.getItem(KEYS.flappy)) {
        localStorage.setItem(KEYS.flappy, JSON.stringify([
            { name: 'Alex', score: 4750 },
            { name: 'Siska', score: 3200 },
            { name: 'Budi', score: 2800 },
        ]));
    }
    if (!localStorage.getItem(KEYS.maze)) {
        localStorage.setItem(KEYS.maze, JSON.stringify([
            { name: 'Zeta', score: 18500 },
            { name: 'Rian', score: 14000 },
            { name: 'Lia',  score: 11000 },
        ]));
    }
    if (!localStorage.getItem(KEYS.trivia)) {
        localStorage.setItem(KEYS.trivia, JSON.stringify([
            { name: 'Dika',  score: 5600 },
            { name: 'Rina',  score: 4900 },
            { name: 'Ahmad', score: 4200 },
        ]));
    }
    if (!localStorage.getItem(KEYS.pose)) {
        localStorage.setItem(KEYS.pose, JSON.stringify({ name: 'Alya', percentage: 98 }));
    }
}
