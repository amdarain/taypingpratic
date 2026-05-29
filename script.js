/* ============================================
   ALPHABOARD - ULTRA-PREMIUM TYPING PRACTICE
   Core Application Logic
   ============================================ */

// ========== STATE MANAGEMENT ==========

const STATE = {
    currentScreen: 'intro',
    selectedMode: null,
    selectedDifficulty: 'medium',
    selectedTime: 60,
    isTyping: false,
    isPaused: false,
    typingData: {
        text: '',
        userInput: '',
        startTime: null,
        endTime: null,
        errors: 0,
        correctChars: 0,
        totalChars: 0,
        wpm: 0,
        accuracy: 100,
        totalStreak: 0,
        currentStreak: 0,
        keyPressLog: [],
    },
    gameStats: {
        xp: 0,
        level: 1,
        rank: 'Beginner',
        bestWPM: 0,
        totalTests: 0,
        history: [],
        achievements: [],
    },
    sessionSettings: {
        theme: 'neon',
        soundEnabled: false,
        musicEnabled: false,
        keyboardVisible: false,
        particlesEnabled: true,
        vibrationEnabled: true,
        userName: 'User',
        language: 'en',
    },
    timeRemaining: 60,
    timerInterval: null,
};

// ========== TEXT DATABASES ==========

const TEXT_DATABASE = {
    easy: {
        words: ['cat', 'dog', 'bird', 'tree', 'house', 'book', 'apple', 'flower', 'water', 'sun', 'moon', 'star', 'cloud', 'rain', 'wind'],
        sentences: ['The quick brown fox jumps.', 'A lazy dog sleeps soundly.', 'Birds sing in the morning.', 'Flowers bloom in spring.', 'The sun rises early.'],
    },
    medium: {
        words: ['programming', 'algorithm', 'database', 'interface', 'framework', 'technology', 'development', 'software', 'hardware', 'network', 'security', 'performance'],
        sentences: ['The development team worked diligently on the new features.', 'Modern web applications require careful optimization.', 'Debugging requires patience and systematic thinking.', 'Software quality depends on rigorous testing.'],
    },
    hard: {
        words: ['cryptocurrency', 'synchronization', 'infrastructure', 'implementation', 'configuration', 'authentication', 'optimization', 'virtualization', 'containerization'],
        sentences: ['Enterprise-level applications demand sophisticated architecture and meticulous implementation strategies.', 'Cybersecurity requires continuous monitoring, advanced threat detection, and proactive defense mechanisms.', 'Machine learning algorithms leverage statistical analysis to identify complex patterns in massive datasets.', 'Distributed systems present unprecedented challenges in consistency, availability, and partition tolerance.'],
        paragraph: 'The evolution of artificial intelligence has transformed industries at an unprecedented pace. Machine learning algorithms now power recommendation systems, autonomous vehicles, and medical diagnostics with remarkable accuracy. Cloud computing has democratized access to massive computational resources, enabling startups to compete with established enterprises. Blockchain technology introduces immutable ledgers and decentralized trust mechanisms that challenge traditional banking systems. The convergence of these technologies creates both tremendous opportunities and significant risks that society must carefully navigate.',
    },
    numbers: ['1234567890', '987654321', '123456', '999888777', '555444333'],
    symbols: ['!@#$%^&*()', '.,;:?!', '[]{}()"`', '+-*/', '~`|\\'],
    code: [
        'const hello = () => { console.log("Hello"); }',
        'function fibonacci(n) { return n <= 1 ? n : fibonacci(n-1) + fibonacci(n-2); }',
        'arr.map((x) => x * 2).filter((x) => x > 5)',
        'try { validateData(); } catch (error) { handleError(error); }',
        'const obj = { name: "test", value: 42, method: () => {} }',
    ],
};

// ========== INITIALIZATION ==========

window.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    console.log('🚀 Initializing ALPHABOARD...');

    // Load saved data
    loadLocalData();

    // Setup event listeners
    setupEventListeners();

    // Initialize particles
    initializeParticles();

    // Add cursor trail
    addCursorTrail();

    // Show loading animation
    showLoadingScreen();

    // Get user info
    document.getElementById('userName').textContent = STATE.sessionSettings.userName;
    updateUserStats();

    // Auto-hide loading after animation
    setTimeout(() => {
        hideLoadingScreen();
    }, 2800);
}

function setupEventListeners() {
    document.getElementById('typingInput').addEventListener('input', handleTyping);
    document.getElementById('typingInput').addEventListener('keydown', (e) => {
        if (e.key === 'Escape') restartTyping();
    });

    // Keyboard visual feedback
    document.addEventListener('keydown', (e) => {
        const key = document.querySelector(`[data-key="${e.key.toLowerCase()}"]`);
        if (key) key.classList.add('active');
    });

    document.addEventListener('keyup', (e) => {
        const key = document.querySelector(`[data-key="${e.key.toLowerCase()}"]`);
        if (key) key.classList.remove('active');
    });
}

// ========== SCREEN TRANSITIONS ==========

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const screen = document.getElementById(screenId);
    if (screen) {
        screen.classList.add('active');
        STATE.currentScreen = screenId;
    }
}

function transitionToHome() {
    showScreen('homeScreen');
}

function switchToHome() {
    showScreen('homeScreen');
}

function switchToStats() {
    updateStatsDisplay();
    showScreen('statsScreen');
}

function switchToSettings() {
    document.getElementById('usernameInput').value = STATE.sessionSettings.userName;
    showScreen('settingsScreen');
}

// ========== MODE SELECTION ==========

function selectMode(mode) {
    STATE.selectedMode = mode;

    // Show/hide relevant sections
    const diffSection = document.getElementById('difficultySection');
    const timeSection = document.getElementById('timeSection');
    const customSection = document.getElementById('customSection');
    const startSection = document.getElementById('startSection');

    diffSection.style.display = 'none';
    timeSection.style.display = 'none';
    customSection.style.display = 'none';
    startSection.style.display = 'none';

    if (mode === 'custom') {
        customSection.style.display = 'block';
    } else {
        diffSection.style.display = 'block';
        timeSection.style.display = 'block';
        startSection.style.display = 'block';
    }

    // Scroll to selection area
    setTimeout(() => {
        document.querySelector('.difficulty-section, .time-section, .custom-section').scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

function selectDifficulty(difficulty) {
    STATE.selectedDifficulty = difficulty;
    document.querySelectorAll('.difficulty-buttons .btn-secondary').forEach((btn, idx) => {
        btn.style.borderColor = 'rgba(255, 255, 255, 0.15)';
    });
}

function selectTime(time) {
    STATE.selectedTime = time;
    STATE.timeRemaining = time;
}

function startTypingFromCustom() {
    const customText = document.getElementById('customTextInput').value.trim();
    if (customText.length < 10) {
        alert('Please enter at least 10 characters');
        return;
    }
    STATE.typingData.text = customText;
    startTyping();
}

// ========== TYPING ENGINE ==========

function startTyping() {
    STATE.selectedMode = STATE.selectedMode || 'words';

    // Generate text if not custom mode
    if (STATE.selectedMode !== 'custom') {
        STATE.typingData.text = generateText(STATE.selectedMode, STATE.selectedDifficulty);
    }

    STATE.typingData.userInput = '';
    STATE.typingData.errors = 0;
    STATE.typingData.correctChars = 0;
    STATE.typingData.currentStreak = 0;
    STATE.typingData.startTime = Date.now();
    STATE.isTyping = true;
    STATE.isPaused = false;
    STATE.timeRemaining = STATE.selectedTime;

    updateTextDisplay();
    showScreen('typingScreen');

    // Focus input
    const input = document.getElementById('typingInput');
    input.value = '';
    setTimeout(() => input.focus(), 100);

    // Start timer
    startTimer();
}

function generateText(mode, difficulty = 'medium') {
    const db = TEXT_DATABASE;
    let textSet = [];

    switch (mode) {
        case 'words':
            textSet = db[difficulty]?.words || db.medium.words;
            return textSet.sort(() => Math.random() - 0.5).slice(0, 15).join(' ');
        case 'sentences':
            textSet = db[difficulty]?.sentences || db.medium.sentences;
            return textSet.sort(() => Math.random() - 0.5).slice(0, 3).join(' ');
        case 'paragraph':
            return db.hard.paragraph;
        case 'numbers':
            return '1234567890 9876543210 135792468 246813579 112233445566 778899 123456789'.split(' ').slice(0, 10).join(' ');
        case 'symbols':
            return '!@#$%^&*() []{}()<> +=*/-. ?!:; ~`|\\'.split(' ').slice(0, 8).join(' ');
        case 'code':
            return db.code.sort(() => Math.random() - 0.5)[0];
        case 'challenge':
            return db.medium.words.sort(() => Math.random() - 0.5).slice(0, 8).join(' ');
        default:
            return db.medium.sentences[0];
    }
}

function handleTyping(e) {
    if (STATE.isPaused || !STATE.isTyping) return;

    const input = e.target.value;
    const correctText = STATE.typingData.text.substring(0, input.length);

    STATE.typingData.userInput = input;
    STATE.typingData.totalChars = input.length;

    // Calculate errors and correct chars
    let errors = 0;
    let correct = 0;
    for (let i = 0; i < input.length; i++) {
        if (input[i] !== STATE.typingData.text[i]) {
            errors++;
        } else {
            correct++;
            STATE.typingData.currentStreak++;
        }
    }

    STATE.typingData.errors = errors;
    STATE.typingData.correctChars = correct;

    // Update display
    updateTextDisplay();
    updateMetrics();

    // Vibration feedback
    if (STATE.sessionSettings.vibrationEnabled && errors > STATE.typingData.errors) {
        vibrate(10);
    }

    // Check if finished
    if (input.length === STATE.typingData.text.length) {
        finishTyping();
    }

    // Update combo
    updateCombo();
}

function updateTextDisplay() {
    const text = STATE.typingData.text;
    const input = STATE.typingData.userInput;
    let html = '';

    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        const inputChar = input[i];

        if (i < input.length) {
            if (inputChar === char) {
                html += `<span class="correct">${escapeHtml(char)}</span>`;
            } else {
                html += `<span class="incorrect">${escapeHtml(char)}</span>`;
            }
        } else if (i === input.length) {
            html += `<span class="current">${escapeHtml(char)}</span>`;
        } else {
            html += `<span>${escapeHtml(char)}</span>`;
        }
    }

    document.getElementById('textPreview').innerHTML = html;
}

function updateMetrics() {
    // WPM Calculation
    const timeElapsed = (Date.now() - STATE.typingData.startTime) / 1000 / 60; // minutes
    const wpm = Math.round((STATE.typingData.correctChars / 5) / timeElapsed);
    STATE.typingData.wpm = wpm || 0;

    // Accuracy
    const accuracy = STATE.typingData.totalChars === 0 ? 100 :
        Math.round((STATE.typingData.correctChars / STATE.typingData.totalChars) * 100);
    STATE.typingData.accuracy = accuracy;

    // Update display
    document.getElementById('wpmDisplay').textContent = STATE.typingData.wpm;
    document.getElementById('accDisplay').textContent = accuracy + '%';
    document.getElementById('errorDisplay').textContent = STATE.typingData.errors;
    document.getElementById('streakDisplay').textContent = STATE.typingData.currentStreak;

    // Update timer ring
    const timeLeft = STATE.timeRemaining;
    const timeUsed = STATE.selectedTime - timeLeft;
    const percentage = (timeUsed / STATE.selectedTime) * 100;
    const ring = document.getElementById('timerRing');
    const circumference = 283; // For SVG circle r=45
    const dashOffset = circumference - (percentage / 100) * circumference;
    if (ring) ring.style.strokeDashoffset = dashOffset;
}

function updateCombo() {
    const combo = STATE.typingData.currentStreak;
    const indicator = document.getElementById('comboIndicator');

    if (combo > 5) {
        indicator.classList.add('show');
        document.getElementById('comboCount').textContent = combo;
    } else {
        indicator.classList.remove('show');
    }
}

function startTimer() {
    if (STATE.timerInterval) clearInterval(STATE.timerInterval);

    STATE.timerInterval = setInterval(() => {
        if (STATE.isPaused) return;

        STATE.timeRemaining--;
        document.getElementById('timerText').textContent = STATE.timeRemaining;

        updateMetrics();

        if (STATE.timeRemaining <= 0) {
            finishTyping();
        }
    }, 1000);
}

function togglePause() {
    STATE.isPaused = !STATE.isPaused;
    const btn = document.getElementById('pauseBtn');
    btn.textContent = STATE.isPaused ? '▶' : '⏸';

    if (!STATE.isPaused) {
        document.getElementById('typingInput').focus();
    }
}

function restartTyping() {
    clearInterval(STATE.timerInterval);
    STATE.isTyping = false;
    startTyping();
}

function finishTyping() {
    clearInterval(STATE.timerInterval);
    STATE.isTyping = false;
    STATE.typingData.endTime = Date.now();

    // Save to history
    saveTestResult();

    // Update stats
    addXP(STATE.typingData.wpm);
    checkAchievements();

    // Show results
    showResults();
}

// ========== RESULTS SCREEN ==========

function showResults() {
    document.getElementById('finalWPM').textContent = STATE.typingData.wpm;
    document.getElementById('finalAcc').textContent = STATE.typingData.accuracy + '%';
    document.getElementById('finalChars').textContent = STATE.typingData.totalChars;
    document.getElementById('finalErrors').textContent = STATE.typingData.errors;
    document.getElementById('finalXP').textContent = Math.round(STATE.typingData.wpm * 1.5);
    document.getElementById('finalStreak').textContent = STATE.typingData.currentStreak;

    // Determine title based on performance
    let title = 'TEST COMPLETE!';
    let subtitle = 'Great job!';

    if (STATE.typingData.wpm > 100) {
        title = 'EXCELLENT!';
        subtitle = 'Phenomenal typing speed!';
        playConfetti();
    } else if (STATE.typingData.wpm > 80) {
        title = 'IMPRESSIVE!';
        subtitle = 'Excellent performance!';
    } else if (STATE.typingData.wpm > 60) {
        subtitle = 'Very good performance!';
    }

    document.getElementById('resultsTitle').textContent = title;
    document.getElementById('resultsSubtitle').textContent = subtitle;

    // Update achievements display
    updateAchievementsDisplay();

    // Draw chart
    drawPerformanceChart();

    showScreen('resultsScreen');
}

function saveTestResult() {
    const result = {
        timestamp: new Date().toISOString(),
        mode: STATE.selectedMode,
        difficulty: STATE.selectedDifficulty,
        wpm: STATE.typingData.wpm,
        accuracy: STATE.typingData.accuracy,
        duration: STATE.selectedTime,
        errors: STATE.typingData.errors,
        charsTyped: STATE.typingData.totalChars,
    };

    STATE.gameStats.history.push(result);
    STATE.gameStats.totalTests++;

    // Update best WPM
    if (STATE.typingData.wpm > STATE.gameStats.bestWPM) {
        STATE.gameStats.bestWPM = STATE.typingData.wpm;
    }

    saveLocalData();
}

function drawPerformanceChart() {
    const canvas = document.getElementById('performanceChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const history = STATE.gameStats.history.slice(-10);
    const wpmData = history.map(h => h.wpm);
    const maxWPM = Math.max(...wpmData, 100);

    const padding = 40;
    const width = canvas.width - padding * 2;
    const height = canvas.height - padding * 2;
    const pointSpacing = width / (wpmData.length - 1 || 1);

    // Draw grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
        const y = padding + (height / 4) * i;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(canvas.width - padding, y);
        ctx.stroke();
    }

    // Draw points and line
    ctx.strokeStyle = '#00d4ff';
    ctx.fillStyle = '#00d4ff';
    ctx.lineWidth = 3;

    if (wpmData.length > 1) {
        ctx.beginPath();
        wpmData.forEach((wpm, idx) => {
            const x = padding + idx * pointSpacing;
            const y = padding + height - (wpm / maxWPM) * height;
            if (idx === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();
    }

    // Draw points
    wpmData.forEach((wpm, idx) => {
        const x = padding + idx * pointSpacing;
        const y = padding + height - (wpm / maxWPM) * height;
        ctx.fillRect(x - 5, y - 5, 10, 10);
    });
}

// ========== GAMIFICATION ==========

function addXP(wpm) {
    const xpGained = Math.round(wpm * 1.5);
    STATE.gameStats.xp += xpGained;

    // Check level up
    const levelUp = Math.floor(STATE.gameStats.xp / 1000);
    if (levelUp > STATE.gameStats.level - 1) {
        STATE.gameStats.level = levelUp + 1;
        showLevelUp();
    }

    updateRank();
    updateUserStats();
}

function updateRank() {
    const level = STATE.gameStats.level;
    const ranks = ['Beginner', 'Novice', 'Intermediate', 'Advanced', 'Expert', 'Master', 'Legend'];
    const index = Math.min(Math.floor(level / 10), ranks.length - 1);
    STATE.gameStats.rank = ranks[index];
}

function checkAchievements() {
    const wpm = STATE.typingData.wpm;
    const accuracy = STATE.typingData.accuracy;

    const achievements = [
        { id: 'fast_typer', name: 'Fast Typer', condition: wpm > 80, icon: '⚡' },
        { id: 'accuracy_king', name: 'Accuracy King', condition: accuracy === 100, icon: '👑' },
        { id: 'speed_demon', name: 'Speed Demon', condition: wpm > 120, icon: '🔥' },
        { id: 'perfect_streak', name: 'Perfect Streak', condition: STATE.typingData.currentStreak > 50, icon: '✨' },
        { id: 'marathon', name: 'Marathon', condition: STATE.selectedTime > 60, icon: '🏃' },
    ];

    achievements.forEach(ach => {
        if (ach.condition && !STATE.gameStats.achievements.includes(ach.id)) {
            STATE.gameStats.achievements.push(ach.id);
        }
    });
}

function updateAchievementsDisplay() {
    const section = document.getElementById('achievementsSection');
    const list = document.getElementById('achievementsList');

    const achievementDefs = {
        fast_typer: { name: 'Fast Typer', icon: '⚡' },
        accuracy_king: { name: 'Accuracy King', icon: '👑' },
        speed_demon: { name: 'Speed Demon', icon: '🔥' },
        perfect_streak: { name: 'Perfect Streak', icon: '✨' },
        marathon: { name: 'Marathon', icon: '🏃' },
    };

    // Show newly unlocked achievements
    const newAchievements = STATE.gameStats.achievements; // Simplified for this test

    if (newAchievements.length > 0) {
        list.innerHTML = '';
        newAchievements.forEach(achId => {
            const ach = achievementDefs[achId];
            if (ach) {
                list.innerHTML += `
                    <div class="achievement-badge">
                        <div class="achievement-icon">${ach.icon}</div>
                        <div class="achievement-name">${ach.name}</div>
                    </div>
                `;
            }
        });
        section.style.display = 'block';
    } else {
        section.style.display = 'none';
    }
}

function showLevelUp() {
    const popup = document.createElement('div');
    popup.className = 'level-up-popup';
    popup.innerHTML = `
        <div class="level-up-content">
            <span class="level-up-emoji">🎖️</span>
            <h2>LEVEL UP!</h2>
            <p>You reached Level ${STATE.gameStats.level}!</p>
        </div>
    `;
    document.body.appendChild(popup);

    setTimeout(() => popup.remove(), 2000);
}

function updateUserStats() {
    document.getElementById('userLevel').textContent = STATE.gameStats.level;
    document.getElementById('userRank').textContent = STATE.gameStats.rank;
    document.getElementById('userXP').textContent = STATE.gameStats.xp;
    document.getElementById('userBestWPM').textContent = STATE.gameStats.bestWPM;
}

// ========== STATS SCREEN ==========

function updateStatsDisplay() {
    const history = STATE.gameStats.history;

    // Summary stats
    document.getElementById('statsTotalTests').textContent = history.length;

    const avgWPM = history.length > 0 ?
        Math.round(history.reduce((sum, h) => sum + h.wpm, 0) / history.length) : 0;
    document.getElementById('statsAvgWPM').textContent = avgWPM;
    document.getElementById('statsBestWPM').textContent = STATE.gameStats.bestWPM;
    document.getElementById('statsTotalXP').textContent = STATE.gameStats.xp;

    // History table
    const tbody = document.getElementById('historyTableRows');
    tbody.innerHTML = '';

    history.slice(-10).reverse().forEach(test => {
        const date = new Date(test.timestamp).toLocaleDateString();
        const time = new Date(test.timestamp).toLocaleTimeString();
        tbody.innerHTML += `
            <tr>
                <td>${date} ${time}</td>
                <td>${test.wpm} WPM</td>
                <td>${test.accuracy}%</td>
                <td>${test.duration}s</td>
            </tr>
        `;
    });

    // Draw history chart
    setTimeout(() => drawHistoryChart(), 100);
}

function drawHistoryChart() {
    const canvas = document.getElementById('historyChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const history = STATE.gameStats.history.slice(-20);
    const wpmData = history.map(h => h.wpm);

    if (wpmData.length === 0) return;

    const maxWPM = Math.max(...wpmData, 100);
    const padding = 40;
    const width = canvas.width - padding * 2;
    const height = canvas.height - padding * 2;
    const pointSpacing = width / (wpmData.length - 1 || 1);

    // Draw background gradient
    const gradient = ctx.createLinearGradient(0, padding, 0, canvas.height - padding);
    gradient.addColorStop(0, 'rgba(0, 212, 255, 0.2)');
    gradient.addColorStop(1, 'rgba(0, 212, 255, 0)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    wpmData.forEach((wpm, idx) => {
        const x = padding + idx * pointSpacing;
        const y = padding + height - (wpm / maxWPM) * height;
        if (idx === 0) ctx.lineTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.lineTo(canvas.width - padding, canvas.height - padding);
    ctx.lineTo(padding, canvas.height - padding);
    ctx.fill();

    // Draw line
    ctx.strokeStyle = '#00d4ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    wpmData.forEach((wpm, idx) => {
        const x = padding + idx * pointSpacing;
        const y = padding + height - (wpm / maxWPM) * height;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Draw points
    ctx.fillStyle = '#00d4ff';
    wpmData.forEach((wpm, idx) => {
        const x = padding + idx * pointSpacing;
        const y = padding + height - (wpm / maxWPM) * height;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
    });
}

// ========== SETTINGS ==========

function saveUsername() {
    const username = document.getElementById('usernameInput').value.trim();
    if (username) {
        STATE.sessionSettings.userName = username;
        document.getElementById('userName').textContent = username;
        saveLocalData();
    }
}

function toggleSound() {
    STATE.sessionSettings.soundEnabled = document.getElementById('soundToggle').checked;
    saveLocalData();
}

function toggleMusic() {
    STATE.sessionSettings.musicEnabled = document.getElementById('musicToggle').checked;
    saveLocalData();
}

function toggleKeyboard() {
    STATE.sessionSettings.keyboardVisible = document.getElementById('keyboardToggle').checked;
    document.getElementById('keyboardContainer').style.display =
        STATE.sessionSettings.keyboardVisible ? 'block' : 'none';
    saveLocalData();
}

function toggleParticles() {
    STATE.sessionSettings.particlesEnabled = document.getElementById('particlesToggle').checked;
    saveLocalData();
}

function toggleVibration() {
    STATE.sessionSettings.vibrationEnabled = document.getElementById('vibrationToggle').checked;
    saveLocalData();
}

function setTheme(theme) {
    STATE.sessionSettings.theme = theme;
    document.body.className = `theme-${theme}`;
    saveLocalData();
}

function toggleTheme() {
    const themes = ['neon', 'cyberpunk', 'cosmic'];
    const currentIdx = themes.indexOf(STATE.sessionSettings.theme);
    const nextTheme = themes[(currentIdx + 1) % themes.length];
    setTheme(nextTheme);
}

function changeLanguage() {
    STATE.sessionSettings.language = document.getElementById('languageSelect').value;
    saveLocalData();
}

function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            console.log('Fullscreen request failed:', err);
        });
    } else {
        document.exitFullscreen();
    }
}

// ========== DATA PERSISTENCE ==========

function saveLocalData() {
    const dataToSave = {
        gameStats: STATE.gameStats,
        sessionSettings: STATE.sessionSettings,
    };
    localStorage.setItem('ALPHABOARD_DATA', JSON.stringify(dataToSave));
}

function loadLocalData() {
    const saved = localStorage.getItem('ALPHABOARD_DATA');
    if (saved) {
        try {
            const data = JSON.parse(saved);
            STATE.gameStats = { ...STATE.gameStats, ...data.gameStats };
            STATE.sessionSettings = { ...STATE.sessionSettings, ...data.sessionSettings };

            // Apply saved theme
            document.body.className = `theme-${STATE.sessionSettings.theme}`;
        } catch (e) {
            console.error('Failed to load data:', e);
        }
    }
}

function exportStats() {
    const dataToExport = {
        gameStats: STATE.gameStats,
        timestamp: new Date().toISOString(),
    };

    const dataStr = JSON.stringify(dataToExport, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `alphaboard-stats-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
}

function importStats() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const data = JSON.parse(event.target.result);
                    STATE.gameStats = data.gameStats;
                    saveLocalData();
                    updateUserStats();
                    alert('Data imported successfully!');
                } catch (err) {
                    alert('Failed to import data');
                }
            };
            reader.readAsText(file);
        }
    };
    input.click();
}

function resetAllData() {
    if (confirm('Are you sure you want to reset ALL data? This cannot be undone!')) {
        STATE.gameStats = {
            xp: 0,
            level: 1,
            rank: 'Beginner',
            bestWPM: 0,
            totalTests: 0,
            history: [],
            achievements: [],
        };
        saveLocalData();
        updateUserStats();
        alert('All data has been reset!');
    }
}

// ========== ANIMATIONS & EFFECTS ==========

function playConfetti() {
    const container = document.getElementById('confettiContainer');
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.top = '-10px';
        confetti.style.backgroundColor = Math.random() > 0.5 ? '#00d4ff' : '#ff006e';
        confetti.style.animation = `confettiFall ${2 + Math.random() * 1.5}s ease-out forwards`;
        confetti.textContent = Math.random() > 0.5 ? '✨' : '🎉';
        confetti.style.fontSize = '2rem';
        container.appendChild(confetti);

        setTimeout(() => confetti.remove(), 3500);
    }
}

function initializeParticles() {
    if (!STATE.sessionSettings.particlesEnabled) return;

    const container = document.querySelector('.floating-particles') || document.body;
    // Particles are already in HTML
}

function showLoadingScreen() {
    document.getElementById('loadingScreen').style.display = 'flex';
}

function hideLoadingScreen() {
    const screen = document.getElementById('loadingScreen');
    screen.classList.add('hidden');
    setTimeout(() => {
        screen.style.display = 'none';
    }, 600);
}

function vibrate(duration = 50) {
    if (navigator.vibrate) {
        navigator.vibrate(duration);
    }
}

function viewReplay() {
    alert('Replay feature - showing your typing session.');
    // In full version, this would show a detailed replay
    transitionToHome();
}

// ========== UTILITY FUNCTIONS ==========

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Add CSS for correct/incorrect text colors
const style = document.createElement('style');
style.textContent = `
    .correct { color: #00ff88; text-shadow: 0 0 8px #00ff88; }
    .incorrect { color: #ff3366; text-shadow: 0 0 8px #ff3366; background: rgba(255, 51, 102, 0.2); }
    .current { border-bottom: 3px solid #00d4ff; animation: currentBlink 0.6s ease-in-out infinite; }
    
    @keyframes currentBlink {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
    }
    
    .level-up-popup {
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(135deg, #00d4ff, #ff006e);
        padding: 2rem 3rem;
        border-radius: 20px;
        z-index: 2000;
        animation: levelUpAppear 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
        box-shadow: 0 0 50px rgba(0, 212, 255, 0.5);
    }
    
    .level-up-content {
        text-align: center;
        color: white;
        font-weight: 700;
    }
    
    .level-up-emoji {
        font-size: 3rem;
        display: block;
        margin-bottom: 1rem;
        animation: rotate 1s linear infinite;
    }
    
    @keyframes levelUpAppear {
        0% { transform: translate(-50%, -50%) scale(0); opacity: 0; }
        100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
    }
    
    @keyframes rotate {
        0% { transform: rotateZ(0deg); }
        100% { transform: rotateZ(360deg); }
    }
`;
document.head.appendChild(style);

// ========== CURSOR TRAIL EFFECT ==========

function addCursorTrail() {
    let lastX = 0;
    let lastY = 0;
    let lastTime = 0;

    document.addEventListener('mousemove', (e) => {
        const now = Date.now();
        if (now - lastTime > 20) {
            createTrailParticle(e.clientX, e.clientY);
            lastTime = now;
        }
    });
}

function createTrailParticle(x, y) {
    const particle = document.createElement('div');
    particle.className = 'cursor-trail';
    particle.style.left = x + 'px';
    particle.style.top = y + 'px';
    particle.style.opacity = Math.random() * 0.5 + 0.5;
    document.body.appendChild(particle);

    setTimeout(() => particle.remove(), 600);
}

// ========== KEYBOARD SHORTCUTS ==========

document.addEventListener('keydown', (e) => {
    // Alt+S for stats
    if (e.altKey && e.key === 's') {
        e.preventDefault();
        switchToStats();
    }
    // Alt+H for home
    if (e.altKey && e.key === 'h') {
        e.preventDefault();
        switchToHome();
    }
    // Alt+T for theme
    if (e.altKey && e.key === 't') {
        e.preventDefault();
        toggleTheme();
    }
});

// ========== EASTER EGGS ==========

let konami = [];
const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

document.addEventListener('keydown', (e) => {
    konami.push(e.key);
    konami = konami.slice(-10);

    if (konami.join(',') === konamiCode.join(',')) {
        activateEasterEgg();
    }
});

function activateEasterEgg() {
    alert('🎮 EASTER EGG ACTIVATED! 🎮\n\nYou found the secret Konami code!\n\n✨ Bonus: +100 XP awarded!');
    STATE.gameStats.xp += 100;
    saveLocalData();
    updateUserStats();

    // Visual effect
    document.body.style.filter = 'hue-rotate(45deg)';
    setTimeout(() => {
        document.body.style.filter = 'hue-rotate(0deg)';
    }, 500);
}

// ========== PWA SUPPORT ==========

if ('serviceWorker' in navigator) {
    // Service worker support available
    // In production, register the service worker for offline support
}

// ========== INSTALL AS APP ==========

let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
});

function installApp() {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((choiceResult) => {
            if (choiceResult.outcome === 'accepted') {
                console.log('User accepted the install prompt');
            }
            deferredPrompt = null;
        });
    }
}

console.log('✅ ALPHABOARD Ready!');
