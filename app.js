// Global Configuration for the Sakhi Games
window.SakhiConfig = {
    isBotMode: true,
    tttDifficulty: 'hard'
};

document.addEventListener('DOMContentLoaded', () => {
    const overlay = document.getElementById('intro-overlay');
    const app = document.getElementById('app');

    // Create Particles
    const pContainer = document.createElement('div');
    pContainer.className = 'particles-container';
    document.body.appendChild(pContainer);

    for (let i = 0; i < 30; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        const size = Math.random() * 5 + 2;
        p.style.width = p.style.height = `${size}px`;
        p.style.left = `${Math.random() * 100}%`;
        p.style.animationDelay = `${Math.random() * 20}s`;
        p.style.opacity = Math.random() * 0.5;
        pContainer.appendChild(p);
    }

    // Simulate loading/intro
    setTimeout(() => {
        if (overlay) overlay.style.opacity = '0';
        setTimeout(() => {
            if (overlay) overlay.style.display = 'none';
            if (app) app.classList.add('ready');
        }, 1000);
    }, 2500);
});

// Navigation Handling
const screens = {
    home: document.getElementById('screen-home'),
    social: document.getElementById('screen-social'),
    ttt: document.getElementById('screen-ttt'),
    rabbit: document.getElementById('screen-rabbit'),
    tigers: document.getElementById('screen-tigers'),
    stickmanSelect: document.getElementById('screen-stickman-select'),
    stickmanGame: document.getElementById('screen-stickman-game')
};

function showScreen(screenId) {
    Object.values(screens).forEach(s => s?.classList.remove('active'));
    screens[screenId]?.classList.add('active');
}

const modeBotBtn = document.getElementById('mode-bot');
const modeMultiBtn = document.getElementById('mode-multiplayer');

modeBotBtn?.addEventListener('click', () => {
    window.SakhiConfig.isBotMode = true;
    modeBotBtn.classList.add('active');
    modeMultiBtn?.classList.remove('active');
});

modeMultiBtn?.addEventListener('click', () => {
    window.SakhiConfig.isBotMode = false;
    modeMultiBtn.classList.add('active');
    modeBotBtn?.classList.remove('active');
});

document.getElementById('nav-home')?.addEventListener('click', () => showScreen('home'));
document.getElementById('nav-multiplayer')?.addEventListener('click', () => showScreen('social'));

// Game Card Actions
document.getElementById('card-tictactoe')?.addEventListener('click', () => showScreen('ttt'));
document.getElementById('card-rabbit')?.addEventListener('click', () => showScreen('rabbit'));
document.getElementById('card-tigers')?.addEventListener('click', () => showScreen('tigers'));
document.getElementById('card-stickman')?.addEventListener('click', () => showScreen('stickmanSelect'));

// Stickman Selection Logic
let selectedChar = 'aryan';
let selectedWpn = 'katana';

document.querySelectorAll('.char-option').forEach(opt => {
    opt.addEventListener('click', () => {
        document.querySelectorAll('.char-option').forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
        selectedChar = opt.getAttribute('data-char');
    });
});

document.querySelectorAll('.weapon-option').forEach(opt => {
    opt.addEventListener('click', () => {
        document.querySelectorAll('.weapon-option').forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
        selectedWpn = opt.getAttribute('data-wpn');
    });
});

document.getElementById('start-duel')?.addEventListener('click', () => {
    showScreen('stickmanGame');
    if (window.stickmanGameEngine) {
        window.stickmanGameEngine.start(selectedChar, selectedWpn);
    }
});

// Back buttons
document.querySelectorAll('.back-btn').forEach(btn => {
    btn.addEventListener('click', () => showScreen('home'));
});

document.getElementById('modal-close')?.addEventListener('click', () => {
    const modal = document.getElementById('modal-container');
    if (modal) modal.classList.add('hidden');
    showScreen('home');
});
