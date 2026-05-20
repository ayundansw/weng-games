const playerName = sessionStorage.getItem('weng_current_player') || 'Guest';
document.getElementById('playerNameDisplay').textContent = playerName;
document.getElementById('uiPlayerName').textContent = playerName;

// DATASET SOAL (60 Soal Fiks - Tech, Pengetahuan Umum, Teka-Teki)
const rawTriviaData = [
    // --- KATEGORI: TEKNOLOGI DASAR ---  
    { question: "Bahasa pemrograman apa yang memiliki logo/maskot seekor ular?", a: "Java", b: "Python", c: "C++", d: "Ruby", correct: "b" },
    { question: "Apa kepanjangan dari CPU pada komputer?", a: "Central Process Unit", b: "Computer Personal Unit", c: "Central Processing Unit", d: "Central Processor Unit", correct: "c" },
    { question: "Di bawah ini yang BUKAN merupakan sistem operasi untuk smartphone adalah...", a: "Android", b: "iOS", c: "HarmonyOS", d: "Linux Ubuntu", correct: "d" },
    { question: "Kepanjangan dari WWW pada alamat website adalah...", a: "World Wide Web", b: "World Web Wide", c: "Western Wide Web", d: "Web World Wide", correct: "a" },
    { question: "Perangkat keras yang berfungsi untuk menggerakkan kursor di layar adalah...", a: "Keyboard", b: "Mouse", c: "Printer", d: "Speaker", correct: "b" },
    { question: "Pesan sampah atau email promosi yang tidak diinginkan biasanya masuk ke folder...", a: "Inbox", b: "Sent", c: "Spam", d: "Draft", correct: "c" },
    { question: "Aplikasi populer untuk berbagi video pendek yang dikembangkan oleh ByteDance adalah...", a: "TikTok", b: "Snapchat", c: "Pinterest", d: "Kwai", correct: "a" },
    { question: "Fitur jalan pintas (shortcut) keyboard Ctrl + V berfungsi untuk...", a: "Memotong teks (Cut)", b: "Menyalin teks (Copy)", c: "Menyimpan file (Save)", d: "Menempelkan teks (Paste)", correct: "d" },
    { question: "Mesin pencari (search engine) terbesar dan paling banyak digunakan di dunia saat ini adalah...", a: "Bing", b: "Google", c: "Yahoo", d: "DuckDuckGo", correct: "b" },
    { question: "Apa nama sistem operasi komputer buatan perusahaan Apple?", a: "macOS", b: "Windows", c: "Linux", d: "ChromeOS", correct: "a" },
    { question: "Simbol yang wajib digunakan untuk memisahkan nama pengguna dan domain pada alamat email adalah...", a: "#", b: "$", c: "@", d: "&", correct: "c" },
    { question: "Istilah bagi seseorang yang rutin membuat dan mengunggah konten video ke YouTube adalah...", a: "Blogger", b: "YouTuber", c: "Podcaster", d: "Selebgram", correct: "b" },
    { question: "Proses mengambil file dari internet untuk disimpan ke perangkat kita disebut...", a: "Download", b: "Upload", c: "Streaming", d: "Browsing", correct: "a" },
    { question: "Teknologi Kecerdasan Buatan lebih populer disingkat dengan huruf...", a: "VR", b: "AR", c: "UI", d: "AI", correct: "d" },
    { question: "Layanan penyimpanan data berbasis cloud yang disediakan secara gratis (15GB) oleh Google adalah...", a: "iCloud", b: "Google Drive", c: "Dropbox", d: "OneDrive", correct: "b" },
    { question: "Aplikasi pengolah kata dari Microsoft yang sangat sering dipakai pelajar untuk membuat makalah adalah...", a: "Microsoft Excel", b: "Microsoft PowerPoint", c: "Microsoft Word", d: "Microsoft Access", correct: "c" },
    { question: "Satuan terkecil dalam penyimpanan data komputer adalah...", a: "Bit", b: "Byte", c: "Kilobyte", d: "Megabyte", correct: "a" },
    { question: "Siapakah tokoh teknologi yang dikenal sebagai pendiri Facebook (Meta)?", a: "Bill Gates", b: "Steve Jobs", c: "Elon Musk", d: "Mark Zuckerberg", correct: "d" },
    { question: "Resolusi layar atau video 1080p sering juga disebut dengan istilah...", a: "Standard Definition (SD)", b: "Full High Definition (Full HD)", c: "Ultra HD (4K)", d: "Quad HD (2K)", correct: "b" },
    { question: "Mode rahasia pada browser agar riwayat pencarian tidak tersimpan di perangkat disebut mode...", a: "Developer", b: "Debugging", c: "Incognito", d: "Airplane", correct: "c" },
    { question: "Kamera kecil yang biasanya terpasang di bezel atas layar monitor laptop disebut...", a: "Webcam", b: "Handycam", c: "Dashcam", d: "Action cam", correct: "a" },
    { question: "Aplikasi media sosial yang sangat identik dengan logo burung biru (sebelum diganti menjadi X) adalah...", a: "Instagram", b: "LinkedIn", c: "Reddit", d: "Twitter", correct: "d" },
    { question: "Alat bantu untuk mencetak dokumen digital ke dalam wujud fisik (kertas) adalah...", a: "Scanner", b: "Printer", c: "Proyektor", d: "Monitor", correct: "b" },
    { question: "Teknologi nirkabel jarak dekat yang umum digunakan untuk menyambungkan headset ke HP disebut...", a: "Inframerah", b: "NFC", c: "Bluetooth", d: "GPS", correct: "c" },
    { question: "Format file berbentuk gambar animasi bergerak yang berulang-ulang tanpa suara adalah...", a: "GIF", b: "JPEG", c: "PNG", d: "PDF", correct: "a" },
    { question: "Tombol pada keyboard yang berfungsi untuk menghapus satu karakter di sebelah kiri kursor adalah...", a: "Delete", b: "Backspace", c: "Enter", d: "Shift", correct: "b" },
    { question: "Istilah untuk orang yang gemar memecahkan kode keamanan sistem komputer/jaringan adalah...", a: "Gamer", b: "Programmer", c: "Editor", d: "Hacker", correct: "d" },
    { question: "Apa nama mata uang digital kripto yang pertama kali diciptakan dan paling populer di dunia?", a: "Bitcoin", b: "Ethereum", c: "Dogecoin", d: "Solana", correct: "a" },
    { question: "Platform layanan streaming film dan serial TV berlangganan dengan logo ikonik huruf 'N' merah adalah...", a: "Hulu", b: "Disney+", c: "Netflix", d: "Prime Video", correct: "c" },
    { question: "Proses mematikan lalu menghidupkan kembali sistem komputer atau HP disebut...", a: "Shutdown", b: "Restart", c: "Sleep", d: "Hibernate", correct: "b" },

    // --- KATEGORI: PENGETAHUAN UMUM ---  
    { question: "Apa nama ibu kota negara Jepang?", a: "Tokyo", b: "Kyoto", c: "Osaka", d: "Seoul", correct: "a" },
    { question: "Gunung tertinggi di dunia yang berada di perbatasan Nepal dan Tiongkok adalah...", a: "Gunung Kilimanjaro", b: "Gunung Fuji", c: "Gunung Everest", d: "Gunung Elbrus", correct: "c" },
    { question: "Candi bercorak Buddha terbesar di dunia yang terletak di Magelang, Jawa Tengah adalah...", a: "Candi Prambanan", b: "Candi Mendut", c: "Candi Sewu", d: "Candi Borobudur", correct: "d" },
    { question: "Planet dalam tata surya kita yang sering dijuluki sebagai 'Planet Merah' karena permukaannya adalah...", a: "Venus", b: "Mars", c: "Yupiter", d: "Saturnus", correct: "b" },
    { question: "Siapakah tokoh yang menciptakan lagu kebangsaan 'Indonesia Raya'?", a: "W.R. Supratman", b: "Ismail Marzuki", c: "Ibu Sud", d: "C. Simanjuntak", correct: "a" },
    { question: "Semboyan negara Indonesia, 'Bhinneka Tunggal Ika', memiliki arti...", a: "Maju tak gentar membela yang benar", b: "Bersatu kita teguh bercerai kita runtuh", c: "Berbeda-beda tetapi tetap satu jua", d: "Keadilan sosial bagi seluruh rakyat", correct: "c" },
    { question: "Apa nama mata uang resmi yang digunakan di negara Korea Selatan?", a: "Yen", b: "Won", c: "Yuan", d: "Baht", correct: "b" },
    { question: "Hewan darat mamalia pelari tercepat di dunia adalah...", a: "Singa", b: "Kuda", c: "Burung Unta", d: "Cheetah", correct: "d" },
    { question: "Benua terkecil di dunia berdasarkan luas daratannya adalah...", a: "Australia", b: "Eropa", c: "Antartika", d: "Amerika Selatan", correct: "a" },
    { question: "Samudra terdalam dan terluas di bumi adalah...", a: "Samudra Hindia", b: "Samudra Atlantik", c: "Samudra Pasifik", d: "Samudra Arktik", correct: "c" },
    { question: "Dalam ilmu sains, rumus kimiawi untuk air bersih adalah...", a: "H2O", b: "CO2", c: "O2", d: "NaCl", correct: "a" },
    { question: "Bapak Pendidikan Nasional Indonesia yang hari kelahirannya diperingati setiap 2 Mei adalah...", a: "Mohammad Hatta", b: "Ki Hajar Dewantara", c: "Sutan Sjahrir", d: "Budi Utomo", correct: "b" },
    { question: "Alat pernapasan utama pada ikan agar bisa bernapas di dalam air adalah...", a: "Paru-paru", b: "Trakea", c: "Kulit", d: "Insang", correct: "d" },
    { question: "Cabang olahraga populer yang menggunakan jaring, raket, dan *shuttlecock* (kok) adalah...", a: "Tenis Lapangan", b: "Tenis Meja", c: "Bulu Tangkis", d: "Squash", correct: "c" },
    { question: "Siapakah nama penulis seri novel fantasi terkenal 'Harry Potter'?", a: "J.K. Rowling", b: "J.R.R. Tolkien", c: "Stephen King", d: "George R.R. Martin", correct: "a" },
    { question: "Dalam tabel periodik unsur kimia, logam mulia emas memiliki simbol...", a: "Ag", b: "Au", c: "Fe", d: "Cu", correct: "b" },
    { question: "Provinsi di Indonesia yang memiliki ibu kota Surabaya adalah...", a: "Jawa Barat", b: "Jawa Tengah", c: "Banten", d: "Jawa Timur", correct: "d" },
    { question: "Alat ukur yang digunakan ilmuwan untuk mencatat kekuatan getaran gempa bumi disebut...", a: "Barometer", b: "Termometer", c: "Seismograf", d: "Anemometer", correct: "c" },
    { question: "Pulau besar di Indonesia yang bentuk daratannya menyerupai huruf 'K' adalah...", a: "Sulawesi", b: "Kalimantan", c: "Sumatra", d: "Papua", correct: "a" },
    { question: "Vitamin yang paling banyak terkandung dalam buah jeruk untuk imunitas tubuh adalah...", a: "Vitamin A", b: "Vitamin B", c: "Vitamin D", d: "Vitamin C", correct: "d" },
    { question: "Siapakah presiden pertama sekaligus proklamator kemerdekaan Republik Indonesia?", a: "Soeharto", b: "Ir. Soekarno", c: "B.J. Habibie", d: "Abdurrahman Wahid", correct: "b" },
    { question: "Benua yang secara historis sering mendapat julukan sebagai 'Benua Biru' adalah...", a: "Eropa", b: "Afrika", c: "Amerika Utara", d: "Asia", correct: "a" },
    { question: "Secara alami, matahari selalu terbit dari arah...", a: "Utara", b: "Selatan", c: "Timur", d: "Barat", correct: "c" },
    { question: "Hewan reptil endemik purba berukuran raksasa yang hidup di Nusa Tenggara Timur adalah...", a: "Biawak", b: "Iguana", c: "Buaya Muara", d: "Komodo", correct: "d" },
    { question: "Bagian anatomi tanaman yang berfungsi utama menyerap air dan mineral dari dalam tanah adalah...", a: "Batang", b: "Akar", c: "Daun", d: "Bunga", correct: "b" },
    { question: "Negara di Asia Tenggara yang terkenal dengan julukan 'Negeri Gajah Putih' adalah...", a: "Thailand", b: "Vietnam", c: "Myanmar", d: "Kamboja", correct: "a" },
    { question: "Alat optik yang digunakan oleh astronom untuk melihat benda-benda jauh di luar angkasa adalah...", a: "Mikroskop", b: "Lup", c: "Teleskop", d: "Periskop", correct: "c" },
    { question: "Lambang dari sila ke-3 Pancasila (Persatuan Indonesia) adalah...", a: "Bintang", b: "Pohon Beringin", c: "Kepala Banteng", d: "Padi dan Kapas", correct: "b" },
    { question: "Orang yang memimpin, mengarahkan, dan menyelaraskan sebuah pertunjukan musik orkestra disebut...", a: "Komponis", b: "Sutradara", c: "Vokalis", d: "Konduktor", correct: "d" },
    { question: "Tahun kabisat (di mana bulan Februari memiliki 29 hari) terjadi rutin setiap...", a: "4 tahun sekali", b: "5 tahun sekali", c: "8 tahun sekali", d: "10 tahun sekali", correct: "a" },

    // --- KATEGORI: TEKA-TEKI (RIDDLES) ---  
    { question: "Aku punya banyak gigi, tapi aku tidak bisa menggigit. Siapakah aku?", a: "Gergaji mesin", b: "Sapu lidi", c: "Sisir", d: "Resleting", correct: "c" },
    { question: "Aku selalu berada di depanmu, tapi kamu tidak akan pernah bisa melihatku. Apakah aku?", a: "Bayangan", b: "Masa lalu", c: "Udara", d: "Masa depan", correct: "d" },
    { question: "Aku bisa berjalan tanpa kaki, dan aku bisa menangis tanpa mata. Ke mana pun aku pergi, kegelapan mengikutiku. Siapakah aku?", a: "Awan mendung", b: "Hantu", c: "Angin puting beliung", d: "Asap pabrik", correct: "a" },
    { question: "Aku punya kota tapi tidak punya rumah. Aku punya gunung tapi tidak punya pohon. Aku punya air tapi tidak punya ikan. Apakah aku?", a: "Lukisan abstrak", b: "Peta", c: "Gurun pasir", d: "Buku cerita", correct: "b" },
    { question: "Orang yang membuatnya tidak membutuhkannya. Orang yang membelinya tidak memakainya. Orang yang memakainya tidak tahu kalau dia memakainya. Apakah itu?", a: "Topeng", b: "Kado ulang tahun", c: "Peti mati", d: "Obat bius", correct: "c" },
    { question: "Semakin banyak kamu mengambilku, semakin banyak aku yang tertinggal di belakang. Apakah aku?", a: "Waktu", b: "Jejak kaki", c: "Uang", d: "Napas", correct: "b" },
    { question: "Aku sangat ringan seperti bulu, tapi raksasa terkuat pun tidak akan bisa menahanku lebih dari beberapa menit. Apakah aku?", a: "Asap", b: "Napas", c: "Cahaya", d: "Angin", correct: "b" },
    { question: "Aku punya leher tapi tidak punya kepala. Aku punya dua lengan tapi tidak punya tangan. Apakah aku?", a: "Gitar", b: "Baju kemeja", c: "Botol kaca", d: "Kursi roda", correct: "b" },
    { question: "Badanku penuh dengan lubang, tapi anehnya aku bisa menahan air. Apakah aku?", a: "Ember bocor", b: "Saringan teh", c: "Spons (busa)", d: "Jaring nelayan", correct: "c" },
    { question: "Aku sama sekali tidak hidup, tapi aku memiliki lima jari. Apakah aku?", a: "Patung batu", b: "Robot Android", c: "Sarung tangan", d: "Tanaman merambat", correct: "c" },
    { question: "Aku masuk dalam keadaan kering, keluar dalam keadaan basah. Semakin lama aku di dalam, semakin pekat air di sekitarku. Apakah aku?", a: "Handuk mandi", b: "Kantong teh", c: "Baju cucian", d: "Sikat gigi", correct: "b" },
    { question: "Kamu membeliku untuk makan, tapi kamu tidak akan pernah memakanku. Apakah aku?", a: "Meja makan", b: "Piring", c: "Permen karet", d: "Tiket bioskop", correct: "b" },
    { question: "Keberadaanku sangat rapuh. Aku akan langsung menghilang begitu kamu menyebut namaku. Apakah aku?", a: "Bayangan", b: "Udara", c: "Keheningan (Sepi)", d: "Rahasia", correct: "c" },
    { question: "Aku memiliki sangat banyak kata di dalam perutku, tapi aku tidak pernah berbicara. Apakah aku?", a: "Radio rusak", b: "Burung beo", c: "Kamus (Buku)", d: "Televisi", correct: "c" },
    { question: "Aku adalah milikmu, tapi orang lain jauh lebih sering menggunakannya daripada dirimu sendiri. Apakah itu?", a: "Hartamu", b: "Namamu", c: "Wajahmu", d: "Rumahmu", correct: "b" },
    { question: "Aku bisa berkeliling ke seluruh dunia, padahal aku hanya diam di pojokan saja. Apakah aku?", a: "Matahari", b: "Prangko surat", c: "Pesawat terbang", d: "Satelit", correct: "b" },
    { question: "Dia selalu berjanji untuk datang, tapi kenyataannya dia tidak pernah benar-benar tiba. Siapakah dia?", a: "Hari esok (Besok)", b: "Kereta api", c: "Paket kurir", d: "Masa lalu", correct: "a" },
    { question: "Aku punya mata satu, tapi tidak bisa melihat. Aku selalu meninggalkan jejak benang ke mana pun aku lewat. Siapakah aku?", a: "Jarum jahit", b: "Laba-laba", c: "Siput", d: "Ulat sutra", correct: "a" },
    { question: "Aku selalu jatuh dari tempat yang sangat tinggi, tapi aku tidak pernah terluka sedikit pun. Apakah aku?", a: "Daun kering", b: "Hujan", c: "Bayangan", d: "Pesawat kertas", correct: "b" },
    { question: "Jika kamu memilikiku, kamu pasti ingin membagikanku. Tapi jika kamu sudah membagikanku, kamu tidak memilikiku lagi. Apakah aku?", a: "Makanan enak", b: "Senyuman", c: "Penyakit menular", d: "Sebuah rahasia", correct: "d" }
];

// Elemen DOM
const startScreen = document.getElementById('startScreen');
const playingUI = document.getElementById('playingUI');
const gameOverScreen = document.getElementById('gameOverScreen');
const uiLives = document.getElementById('uiLives');
const uiLevel = document.getElementById('uiLevel');
const currentScoreDisplay = document.getElementById('currentScore');
const finalScoreDisplay = document.getElementById('finalScore');
const questionText = document.getElementById('questionText');
const timerText = document.getElementById('timerText');
const timerFill = document.getElementById('timerFill');
const optionBtns = document.querySelectorAll('.option-btn');

// State Game
let activeQuestions = [];
let currentQIndex = 0;
let score = 0;
let lives = 3;
let level = 1;
let questionsAnswered = 0;

// State Timer
let maxTimeMs = 15000; 
let timeLeftMs = 15000;
let timerInterval;
let isAcceptingAnswer = false;

// Fungsi Mengacak Array (Fisher-Yates) agar urutan soal selalu berbeda
function shuffleArray(array) {
    let arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function startGame() {
    activeQuestions = shuffleArray(rawTriviaData);
    currentQIndex = 0;
    score = 0;
    lives = 3;
    level = 1;
    questionsAnswered = 0;

    uiLives.textContent = lives;
    uiLevel.textContent = level;
    currentScoreDisplay.textContent = score;

    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    playingUI.classList.remove('hidden');

    loadQuestion();
}

function loadQuestion() {
    // Jika semua soal habis terjawab (luar biasa!)
    if (currentQIndex >= activeQuestions.length) {
        endGame("JENIUS! SEMUA SOAL HABIS!");
        return;
    }

    const q = activeQuestions[currentQIndex];
    questionText.textContent = q.question;
    document.getElementById('optA').textContent = q.a;
    document.getElementById('optB').textContent = q.b;
    document.getElementById('optC').textContent = q.c;
    document.getElementById('optD').textContent = q.d;

    // Reset warna dan status tombol
    optionBtns.forEach(btn => {
        btn.classList.remove('btn-correct', 'btn-wrong');
        btn.disabled = false;
    });

    // PENGATURAN TANTANGAN WAKTU (Makin Cepat Tiap Naik Level)
    // Level 1: 15s | Level 2: 12.5s | Level 3: 10s | Level 4: 7.5s | Mentok di 4s
    maxTimeMs = Math.max(4000, 15000 - ((level - 1) * 2500));
    timeLeftMs = maxTimeMs;
    
    isAcceptingAnswer = true;
    startTimer();
}

function startTimer() {
    clearInterval(timerInterval);
    timerFill.style.width = '100%';
    timerFill.style.background = '#10B981'; // Hijau

    timerInterval = setInterval(() => {
        timeLeftMs -= 50;
        let percentage = (timeLeftMs / maxTimeMs) * 100;
        
        timerText.textContent = (Math.max(0, timeLeftMs) / 1000).toFixed(1) + 's';
        timerFill.style.width = percentage + '%';

        // Indikator Warna Waktu Kritis
        if (percentage <= 30) {
            timerFill.style.background = '#EF4444'; // Merah menyala
        } else if (percentage <= 60) {
            timerFill.style.background = '#F59E0B'; // Kuning peringatan
        }

        if (timeLeftMs <= 0) {
            clearInterval(timerInterval);
            timerText.textContent = "0.0s";
            timerFill.style.width = '0%';
            handleAnswer(null); // Otomatis salah jika waktu habis
        }
    }, 50);
}

function handleAnswer(selectedOpt) {
    if (!isAcceptingAnswer) return;
    isAcceptingAnswer = false;
    clearInterval(timerInterval);

    const q = activeQuestions[currentQIndex];
    const correctOpt = q.correct;

    // Kunci tombol agar tidak double-click
    optionBtns.forEach(btn => btn.disabled = true);

    if (selectedOpt === correctOpt) {
        // BENAR
        document.querySelector(`[data-opt="${selectedOpt}"]`).classList.add('btn-correct');
        score += (100 * level); // Bonus poin makin besar di level tinggi
        currentScoreDisplay.textContent = score;
        
        setTimeout(() => prepareNextQuestion(true), 1200);
    } else {
        // SALAH ATAU KEHABISAN WAKTU
        lives--;
        uiLives.textContent = lives;

        if (selectedOpt) {
            document.querySelector(`[data-opt="${selectedOpt}"]`).classList.add('btn-wrong');
        }
        // Selalu tunjukkan kunci jawaban yang benar
        document.querySelector(`[data-opt="${correctOpt}"]`).classList.add('btn-correct');

        if (lives <= 0) {
            setTimeout(() => endGame("GAME OVER!"), 1500);
        } else {
            setTimeout(() => prepareNextQuestion(false), 1800);
        }
    }
}

function prepareNextQuestion(isCorrect) {
    currentQIndex++;
    questionsAnswered++;

    // Naik Level setiap 5 soal terjawab
    if (questionsAnswered % 5 === 0) {
        level++;
        uiLevel.textContent = level;
    }
    
    loadQuestion();
}

function endGame(titleText) {
    playingUI.classList.add('hidden');
    gameOverScreen.classList.remove('hidden');
    document.getElementById('goTitle').textContent = titleText;
    finalScoreDisplay.textContent = score;

    saveScore();
}

function saveScore() {
    if (score === 0) return;
    const key = 'weng_lb_trivia';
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
    localStorage.setItem(key, JSON.stringify(data.slice(0, 10)));
}

// Event Listeners Tombol Jawaban
optionBtns.forEach(btn => {
    btn.addEventListener('click', function() {
        handleAnswer(this.dataset.opt);
    });
});

document.getElementById('btnStart').addEventListener('click', startGame);
document.getElementById('btnRestart').addEventListener('click', startGame);