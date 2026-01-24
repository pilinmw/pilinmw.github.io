document.addEventListener('DOMContentLoaded', () => {
    /* =========================================
       MODULE 1: AUDIO SYNTHESIZER (8-BIT SOULS)
       ========================================= */
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    let isMuted = true; // Start muted by default for UX

    const Sound = {
        playTone: (freq, type, duration, vol = 0.1) => {
            if (isMuted) return;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

            gain.gain.setValueAtTime(vol, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);

            osc.connect(gain);
            gain.connect(audioCtx.destination);

            osc.start();
            osc.stop(audioCtx.currentTime + duration);
        },

        hover: () => {
            // High pitch metallic ping
            Sound.playTone(800, 'square', 0.1, 0.05);
        },

        click: () => {
            // Low pitch heavy thud
            Sound.playTone(100, 'sawtooth', 0.3, 0.2);
            setTimeout(() => Sound.playTone(50, 'square', 0.4, 0.2), 50);
        },

        jump: () => {
            if (isMuted) return;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.frequency.setValueAtTime(150, audioCtx.currentTime);
            osc.frequency.linearRampToValueAtTime(300, audioCtx.currentTime + 0.1);
            gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.1);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.1);
        },

        die: () => {
            // Dissonant crash
            Sound.playTone(100, 'sawtooth', 1.0, 0.3);
            Sound.playTone(87, 'sawtooth', 1.0, 0.3);
            Sound.playTone(73, 'square', 1.0, 0.3);
        }
    };

    // Toggle Audio
    const soundBtn = document.getElementById('sound-toggle');
    soundBtn.addEventListener('click', () => {
        isMuted = !isMuted;
        soundBtn.textContent = isMuted ? '🔈 MUTE' : '🔊 LIVE';
        if (!isMuted && audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        Sound.click();
    });

    // Attach interactions
    document.querySelectorAll('a, button, .quest-card').forEach(el => {
        el.addEventListener('mouseenter', Sound.hover);
        el.addEventListener('click', Sound.click);
    });

    /* =========================================
       MODULE 2: TYPING EFFECT
       ========================================= */
    const textElement = document.getElementById('typing-text');
    const texts = [
        "Welcome back, Ashen One.",
        "The fire fades...",
        "Prepare to code."
    ];
    let textIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function typeEffect() {
        const currentText = texts[textIndex];

        if (isDeleting) {
            textElement.textContent = currentText.substring(0, charIndex--);
        } else {
            textElement.textContent = currentText.substring(0, charIndex++);
        }

        let typeSpeed = isDeleting ? 50 : 100;

        if (!isDeleting && charIndex === currentText.length) {
            typeSpeed = 2000; // Pause at end
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            textIndex = (textIndex + 1) % texts.length;
        }

        setTimeout(typeEffect, typeSpeed);
    }
    typeEffect();

    /* =========================================
       MODULE 3: BACKGROUND CAROUSEL
       ========================================= */
    const slides = document.querySelectorAll('.bg-slide');
    let currentSlide = 0;

    // Check if we have slides before running interval
    if (slides.length > 0) {
        setInterval(() => {
            slides[currentSlide].classList.remove('active');
            currentSlide = (currentSlide + 1) % slides.length;
            slides[currentSlide].classList.add('active');
        }, 8000); // 8 seconds per slide
    }

    /* =========================================
       MODULE 4: PARTICLE SYSTEM (VISUAL FX)
       ========================================= */
    // Create canvas overlay
    const canvas = document.createElement('canvas');
    canvas.classList.add('particle-canvas');
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let particles = [];

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });

    class Particle {
        constructor(x, y, color) {
            this.x = x;
            this.y = y;
            this.size = Math.random() * 4 + 1; // Pixel size
            this.speedX = Math.random() * 6 - 3;
            this.speedY = Math.random() * 6 - 3;
            this.color = color;
            this.life = 1.0;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            this.life -= 0.05;
            this.size *= 0.95; // Shrink
        }
        draw() {
            ctx.fillStyle = this.color;
            ctx.globalAlpha = this.life;
            ctx.fillRect(this.x, this.y, this.size, this.size);
            ctx.globalAlpha = 1.0;
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
            if (particles[i].life <= 0) {
                particles.splice(i, 1);
                i--;
            }
        }
        requestAnimationFrame(animateParticles);
    }
    animateParticles();

    // Spawn on click
    document.addEventListener('click', (e) => {
        const color = Math.random() > 0.5 ? '#ffd700' : '#8b0000'; // Gold or Blood
        for (let i = 0; i < 10; i++) {
            particles.push(new Particle(e.clientX, e.clientY, color));
        }
    });


    /* =========================================
       MODULE 5: SCARLET CITADEL RUN (MINI GAME)
       ========================================= */
    const gameCanvas = document.getElementById('souls-game');
    const gCtx = gameCanvas.getContext('2d');
    const gameUI = document.getElementById('game-ui');
    const startBtn = document.getElementById('start-game-btn');
    const uiText = gameUI.querySelector('p');

    // Game State
    let gameLoopId;
    let isPlaying = false;
    let score = 0;
    let frame = 0;

    // Entities - BIG KNIGHT
    const player = {
        x: 50,
        y: 0,
        width: 30,  // Bigger
        height: 45, // Bigger
        vy: 0,
        grounded: false,
        color: '#d4af37' // Polished Gold
    };

    const obstacles = [];
    const GRAVITY = 0.8; // Heavier feel
    const JUMP_FORCE = -14; // Higher jump for bigger body
    const GROUND_Y = 170; // Lower ground

    function resetGame() {
        score = 0;
        frame = 0;
        player.y = GROUND_Y - player.height;
        player.vy = 0;
        obstacles.length = 0;
        gameUI.classList.remove('game-over');
        gameUI.classList.add('playing');
        isPlaying = true;
        animateGame();
    }

    function gameOver() {
        isPlaying = false;
        cancelAnimationFrame(gameLoopId);
        gameUI.classList.remove('playing');
        gameUI.classList.add('game-over');
        Sound.die();
        uiText.innerHTML = `<span style="color:#d00; letter-spacing:4px; font-size:1.5rem;">YOU DIED</span><br><span style="font-size:0.8rem; color:#fff">SOULS RECOVERED: ${Math.floor(score)}</span>`;
        startBtn.textContent = "RESPAWN AT BONFIRE";
    }

    function animateGame() {
        if (!isPlaying) return;

        // Draw Background - CRIMSON CASTLE
        // Dark Red Gradient
        const gradient = gCtx.createLinearGradient(0, 0, 0, gameCanvas.height);
        gradient.addColorStop(0, '#100000'); // Deep dark
        gradient.addColorStop(1, '#3a0000'); // Blood red bottom
        gCtx.fillStyle = gradient;
        gCtx.fillRect(0, 0, gameCanvas.width, gameCanvas.height);

        // Draw Castle Pillars (Parallax-ish background)
        gCtx.fillStyle = '#1a0505';
        for (let i = 0; i < 5; i++) {
            gCtx.fillRect((frame * 0.5 + i * 200) % 800 - 50, 20, 40, gameCanvas.height);
        }

        // Update Frame
        frame++;
        score += 0.1;
        document.getElementById('game-score').innerText = `SOULS: ${Math.floor(score)}`;

        // Spawn Enemies
        if (frame % 100 === 0) { // Faster spawns
            const typeVal = Math.random();
            let type = 'bat';
            if (typeVal > 0.6) type = 'ghost';
            else if (typeVal < 0.3) type = 'spike';

            obstacles.push({
                x: gameCanvas.width,
                y: type === 'spike' ? GROUND_Y - 30 : (type === 'ghost' ? GROUND_Y - 80 : GROUND_Y - 100),
                width: type === 'spike' ? 30 : 35,  // Bigger
                height: type === 'spike' ? 30 : 35, // Bigger
                speed: 5 + (score * 0.01),
                type: type,
                frameOffset: Math.random() * 10
            });
        }

        // --- PLAYER PHYSICS ---
        player.vy += GRAVITY;
        player.y += player.vy;

        if (player.y >= GROUND_Y - player.height) {
            player.y = GROUND_Y - player.height;
            player.vy = 0;
            player.grounded = true;
        } else {
            player.grounded = false;
        }

        // Draw Ground (Blood stained bricks)
        gCtx.fillStyle = '#220a0a';
        gCtx.fillRect(0, GROUND_Y, gameCanvas.width, gameCanvas.height - GROUND_Y);
        // Bricks pattern
        gCtx.fillStyle = '#330c0c';
        for (let i = 0; i < 800; i += 40) {
            if ((i + frame) % 80 > 40) gCtx.fillRect(i, GROUND_Y, 20, 5);
        }

        // --- DRAW BIG KNIGHT ---
        // Body
        gCtx.fillStyle = player.color;
        gCtx.fillRect(player.x, player.y, player.width, player.height);
        // Helmet Visor
        gCtx.fillStyle = '#000';
        gCtx.fillRect(player.x + 18, player.y + 8, 10, 6);
        // Plume (Red feather on helm)
        gCtx.fillStyle = '#d00';
        gCtx.fillRect(player.x + 10, player.y - 5, 8, 5);
        // Greatsword
        gCtx.fillStyle = '#bbb';
        gCtx.fillRect(player.x - 10, player.y + 10, 8, 40); // Blade
        gCtx.fillStyle = '#444';
        gCtx.fillRect(player.x - 14, player.y + 10, 16, 4); // Hilt



        // --- ENEMIES ---
        for (let i = 0; i < obstacles.length; i++) {
            let obs = obstacles[i];
            obs.x -= obs.speed;

            if (obs.type === 'ghost') {
                // Ghost Logic - Floats up and down
                obs.y += Math.sin((frame + obs.frameOffset) * 0.1) * 3;

                // Glow effect
                gCtx.shadowBlur = 20;
                gCtx.shadowColor = 'rgba(150, 200, 255, 0.9)';

                gCtx.fillStyle = 'rgba(180, 220, 255, 0.85)'; // Brighter Spectral Blue
                // Draw Ghost Shape (Bigger)
                gCtx.beginPath();
                gCtx.arc(obs.x + 17, obs.y + 15, 17, Math.PI, 0); // Head
                gCtx.lineTo(obs.x + 34, obs.y + 40);
                gCtx.lineTo(obs.x + 17, obs.y + 35);
                gCtx.lineTo(obs.x, obs.y + 40);
                gCtx.fill();

                gCtx.shadowBlur = 0; // Reset shadow

                // Eyes (glowing red)
                gCtx.fillStyle = '#ff0000';
                gCtx.fillRect(obs.x + 10, obs.y + 12, 4, 4);
                gCtx.fillRect(obs.x + 24, obs.y + 12, 4, 4);

            } else if (obs.type === 'bat') {
                // Bat Logic
                let wingY = (Math.floor(frame / 5) % 2 === 0) ? -8 : 0; // Flapping

                // Glow effect
                gCtx.shadowBlur = 15;
                gCtx.shadowColor = 'rgba(255, 50, 50, 0.8)';

                gCtx.fillStyle = '#1a0a0a'; // Darker body for contrast
                // Wings (Bigger)
                gCtx.beginPath();
                gCtx.moveTo(obs.x + 17, obs.y + 17);
                gCtx.lineTo(obs.x - 8, obs.y + wingY); // Left wing
                gCtx.lineTo(obs.x + 42, obs.y + wingY); // Right wing
                gCtx.lineTo(obs.x + 17, obs.y + 28); // Body
                gCtx.fill();

                gCtx.shadowBlur = 0; // Reset shadow

                // Bright Red Eyes
                gCtx.fillStyle = '#ff0000';
                gCtx.shadowBlur = 10;
                gCtx.shadowColor = '#ff0000';
                gCtx.fillRect(obs.x + 13, obs.y + 15, 3, 3);
                gCtx.fillRect(obs.x + 21, obs.y + 15, 3, 3);
                gCtx.shadowBlur = 0;

            } else {
                // Spike trap (Ground)
                gCtx.fillStyle = '#444';
                gCtx.beginPath();
                gCtx.moveTo(obs.x + 15, obs.y); // Top
                gCtx.lineTo(obs.x + 30, obs.y + 30); // Bottom Right
                gCtx.lineTo(obs.x, obs.y + 30); // Bottom Left
                gCtx.fill();
                // Blood tip
                gCtx.fillStyle = '#800';
                gCtx.beginPath();
                gCtx.moveTo(obs.x + 15, obs.y);
                gCtx.lineTo(obs.x + 20, obs.y + 10);
                gCtx.lineTo(obs.x + 10, obs.y + 10);
                gCtx.fill();
            }

            // Hitbox (Simple Rect)
            // Smaller hitbox than drawing to be forgiving
            if (
                player.x + 5 < obs.x + obs.width - 5 &&
                player.x + player.width - 5 > obs.x + 5 &&
                player.y + 5 < obs.y + obs.height - 5 &&
                player.y + player.height - 5 > obs.y + 5
            ) {
                gameOver();
            }

            if (obs.x + obs.width < 0) {
                obstacles.splice(i, 1);
                i--;
            }
        }

        gameLoopId = requestAnimationFrame(animateGame);
    }

    // Controls
    function jump() {
        if (player.grounded && isPlaying) {
            player.vy = JUMP_FORCE;
            Sound.jump();
        }
    }

    window.addEventListener('keydown', (e) => {
        if (e.code === 'Space') {
            e.preventDefault(); // Stop scrolling
            if (isPlaying) {
                jump();
            } else if (gameUI.style.display !== 'none' && !isPlaying) {
                // If game over or start, space restarts
                // But we don't want accidental restarts so maybe only button click?
                // Let's allow space only if playing
            }
        }
    });

    // Touch support for mobile
    gameCanvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        jump();
    });

    startBtn.addEventListener('click', resetGame);
});
