// -------------------
// ELEMENTS
// -------------------
const pages = {
    sound: document.getElementById('page-sound'),
    home: document.getElementById('page-home'),
    rules: document.getElementById('page-rules'),
    menu: document.getElementById('page-menu'),
    game: document.getElementById('page-game')
};

const btnActivateSound = document.getElementById('btn-activate-sound');
const btnPlay = document.getElementById('btn-play');
const diffs = document.querySelectorAll('.diff');
const btnEndGame = document.getElementById('btn-end-game');
const btnBacks = document.querySelectorAll('.btn-back');
const btnToggleSound = document.getElementById('btn-toggle-sound');
const chronoEl = document.getElementById('chrono');

const bgMusic = document.getElementById('bg-music');
const ding = document.getElementById('ding');

let timerInterval = null;
let timeLeft = 0;
let musicOn = true;
let musicPaused = true;
let musicStartTime = 0;

// -------------------
// FONCTIONS
// -------------------
function showPage(page){
    Object.values(pages).forEach(p => p.classList.remove('active'));
    page.classList.add('active');

    // Pause musique si on quitte certaines pages
    if(page !== pages.home && page !== pages.menu && page !== pages.game){
        musicStartTime = bgMusic.currentTime;
        bgMusic.pause();
        musicPaused = true;
    }
}

function startTimer(duration){
    clearInterval(timerInterval);
    timeLeft = duration;
    updateChrono();
    btnEndGame.style.display = 'none';

    timerInterval = setInterval(()=>{
        timeLeft--;
        updateChrono();
        if(timeLeft <= 0){
            clearInterval(timerInterval);
            chronoEl.textContent = '00:00';
            btnEndGame.style.display = 'block';
            // Jouer ding
            ding.currentTime = 0;
            ding.play().catch(e=>console.log("Erreur ding",e));
        }
    },1000);
}

function updateChrono(){
    const m = Math.floor(timeLeft / 60);
    const s = timeLeft % 60;
    chronoEl.textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

// -------------------
// EVENEMENTS
// -------------------

// Débloquer audio au premier clic
btnActivateSound.addEventListener('click', ()=>{
    // Musique normale
    bgMusic.volume = 1;
    bgMusic.play().catch(e=>console.log("Erreur musique:", e));
    musicPaused = false;

    // Débloquer ding très court pour Safari (50ms)
    ding.currentTime = 0;
    ding.play().then(()=>{setTimeout(()=>ding.pause(),50)}).catch(e=>console.log("Erreur ding unlock", e));

    showPage(pages.home);
});

// Jouer -> stop musique normale, reprise musique faible sur menu
btnPlay.addEventListener('click', ()=>{
    musicStartTime = bgMusic.currentTime;
    bgMusic.pause();
    musicPaused = true;

    showPage(pages.menu);

    // Reprise musique faible
    bgMusic.currentTime = musicStartTime;
    bgMusic.volume = 0.005;
    bgMusic.play().catch(e=>console.log("Erreur musique faible",e));
    musicPaused = false;
});

// Choix difficulté -> lancer chrono
diffs.forEach(d=>{
    d.addEventListener('click', ()=>{
        const sec = parseInt(d.dataset.sec);
        startTimer(sec);
        showPage(pages.game);
    });
});

// Fin du chrono -> retour menu
btnEndGame.addEventListener('click', ()=>{
    showPage(pages.menu);
    btnEndGame.style.display = 'none';
});

// Boutons retour -> accueil
btnBacks.forEach(b=>{
    b.addEventListener('click', ()=>{
        clearInterval(timerInterval);
        btnEndGame.style.display = 'none';
        showPage(pages.home);

        // Musique revient à volume normal sur accueil
        if(musicOn){
            bgMusic.currentTime = musicStartTime;
            bgMusic.volume = 1;
            bgMusic.play().catch(e=>console.log("Erreur play retour accueil", e));
            musicPaused = false;
        }
    });
});

// Toggle son
btnToggleSound.addEventListener('click', ()=>{
    musicOn = !musicOn;
    if(musicOn){
        bgMusic.currentTime = musicStartTime;

        // Déterminer volume selon page
        if(pages.home.classList.contains('active')){
            bgMusic.volume = 1;
        } else if(pages.menu.classList.contains('active')){
            bgMusic.volume = 0.005;
        }

        bgMusic.play().catch(e=>console.log("Erreur play toggle",e));
        musicPaused = false;
        btnToggleSound.textContent = "🔊";
    } else {
        musicStartTime = bgMusic.currentTime;
        bgMusic.pause();
        musicPaused = true;
        btnToggleSound.textContent = "🔇";
    }
});

// Pause musique si on quitte l’onglet
document.addEventListener("visibilitychange", ()=>{
    if(document.hidden){
        musicStartTime = bgMusic.currentTime;
        bgMusic.pause();
        musicPaused = true;
    }
});
