(() => {
  'use strict';

  // ---- Elements ----
  const introScreen = document.getElementById('intro-screen');
  const worldScreen = document.getElementById('world-screen');
  const galleryScreen = document.getElementById('gallery-screen');
  const finalScreen = document.getElementById('final-screen');
  const hud = document.getElementById('game-hud');

  const startBtn = document.getElementById('start-btn');
  const bgMusic = document.getElementById('bg-music');
  const musicToggle = document.getElementById('music-toggle');
  const muteToggle = document.getElementById('mute-toggle');
  const visualizer = document.getElementById('visualizer');

  const navWorld = document.getElementById('nav-world');
  const navGallery = document.getElementById('nav-gallery');
  const navFinal = document.getElementById('nav-final');

  const progressText = document.getElementById('progress-text');
  const coinText = document.getElementById('coin-text');
  const finalPortal = document.getElementById('final-portal');
  const finalPortalLabel = document.getElementById('final-portal-label');
  const photoPortal = document.getElementById('photo-portal');

  const worldViewport = document.getElementById('world-viewport');
  const worldTrack = document.getElementById('world-track');
  const player = document.getElementById('player');

  const modal = document.getElementById('surprise-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalClose = document.getElementById('modal-close');

  const carousel = document.getElementById('carousel-3d');
  const prevPhoto = document.getElementById('prev-photo');
  const nextPhoto = document.getElementById('next-photo');
  const galleryToFinal = document.getElementById('gallery-to-final');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  const candles = document.getElementById('candles');
  const wishBtn = document.getElementById('wish-btn');
  const wishStatus = document.getElementById('wish-status');
  const fireworksBtn = document.getElementById('fireworks-btn');
  const backWorldBtn = document.getElementById('back-world-btn');

  // ---- State ----
  const surprises = [
    {
      en: 'You make ordinary days feel special.',
      id: 'Hari-hari biasa jadi terasa lebih hangat, ringan, dan berwarna karena ada kamu, Dea.'
    },
    {
      en: 'Every little moment with you means something.',
      id: 'Setiap tawa, cerita, dan momen kecil bareng kamu selalu berarti banget.'
    },
    {
      en: 'This little world exists because of you.',
      id: 'Dunia pixel kecil ini sengaja dibuat khusus buat ngerayain kamu hari ini.'
    },
    {
      en: 'May your smile stay bright forever.',
      id: 'Semoga senyummu selalu secerah bintang-bintang di langit malam ini ya.'
    },
    {
      en: 'You deserve all the love & cake.',
      id: 'Semoga semua hal baik, kebahagiaan, dan kejutan manis selalu datang ke hidupmu.'
    },
    {
      en: 'Final portal is open!',
      id: 'Yeay! Semua kejutan sudah ditemukan. Ayo masuk ke Photo Portal atau Final Level!'
    }
  ];

  const foundSet = new Set();
  let coins = 0;
  let audioStarted = false;
  let carouselAngle = 0;
  let fireworksTimer = null;

  // Player movement state
  let px = 60;
  let py = 86;
  let vy = 0;
  let jumping = false;
  let keys = { left: false, right: false };

  // ---- Gentle Retro Synth SFX (no external files needed) ----
  let sfxCtx = null;
  function playChime(freq = 660, duration = 0.14) {
    try {
      if (!sfxCtx) sfxCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = sfxCtx.createOscillator();
      const gain = sfxCtx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, sfxCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.45, sfxCtx.currentTime + duration);
      gain.gain.setValueAtTime(0.05, sfxCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, sfxCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(sfxCtx.destination);
      osc.start();
      osc.stop(sfxCtx.currentTime + duration);
    } catch (_) {}
  }

  // ---- Intro Floating Hearts ----
  const introHearts = document.getElementById('intro-hearts');
  for (let i = 0; i < 16; i++) {
    const h = document.createElement('span');
    h.className = 'intro-heart';
    h.textContent = i % 3 === 0 ? '★' : '♥';
    h.style.left = Math.random() * 100 + '%';
    h.style.animationDelay = Math.random() * 5 + 's';
    h.style.animationDuration = (4.5 + Math.random() * 3.5) + 's';
    h.style.fontSize = (14 + Math.random() * 14) + 'px';
    introHearts.appendChild(h);
  }

  // ---- Screen Navigation ----
  function showScreen(target) {
    [introScreen, worldScreen, galleryScreen, finalScreen].forEach(s => s.classList.add('hidden'));
    target.classList.remove('hidden');

    [navWorld, navGallery, navFinal].forEach(b => b.classList.remove('active'));
    if (target === worldScreen) navWorld.classList.add('active');
    if (target === galleryScreen) navGallery.classList.add('active');
    if (target === finalScreen) {
      navFinal.classList.add('active');
      startCelebrationLoop();
    } else {
      stopCelebrationLoop();
    }
  }

  // ---- Music Controls (single Audio element, zero overlap) ----
  function updateMusicUI() {
    const playing = !bgMusic.paused;
    musicToggle.textContent = playing ? '❚❚' : '▶';
    visualizer.classList.toggle('playing', playing && !bgMusic.muted);
    muteToggle.textContent = bgMusic.muted ? '🔇' : '🔊';
  }

  function startMusicOnce() {
    if (audioStarted) return;
    audioStarted = true;
    bgMusic.volume = 0.65;
    bgMusic.play().then(updateMusicUI).catch(() => updateMusicUI());
  }

  startBtn.addEventListener('click', () => {
    playChime(523, 0.18);
    startMusicOnce();
    hud.classList.remove('hidden');
    showScreen(worldScreen);
    launchBurst(window.innerWidth / 2, window.innerHeight / 2, 28);
  });

  musicToggle.addEventListener('click', () => {
    if (bgMusic.paused) {
      bgMusic.play().catch(() => {});
    } else {
      bgMusic.pause();
    }
    updateMusicUI();
  });

  muteToggle.addEventListener('click', () => {
    bgMusic.muted = !bgMusic.muted;
    updateMusicUI();
  });

  bgMusic.addEventListener('play', updateMusicUI);
  bgMusic.addEventListener('pause', updateMusicUI);

  navWorld.addEventListener('click', () => showScreen(worldScreen));
  navGallery.addEventListener('click', () => showScreen(galleryScreen));
  navFinal.addEventListener('click', () => showScreen(finalScreen));

  // ---- Pop feedback text ----
  function spawnPop(x, y, text) {
    const pop = document.createElement('span');
    pop.className = 'float-pop';
    pop.textContent = text;
    pop.style.left = x + 'px';
    pop.style.bottom = y + 'px';
    worldTrack.appendChild(pop);
    setTimeout(() => pop.remove(), 850);
  }

  // ---- Progress & Surprises ----
  function updateProgress() {
    const count = foundSet.size;
    progressText.textContent = `${count}/6`;
    coinText.textContent = `${coins}`;
    if (count >= 6) {
      finalPortal.classList.remove('locked');
      finalPortalLabel.innerHTML = 'FINAL<br />OPEN!';
    } else {
      finalPortalLabel.innerHTML = `LOCKED<br />${count}/6`;
    }
  }

  function openSurprise(id, blockEl) {
    const data = surprises[id];
    if (!data) return;
    blockEl.classList.remove('bump');
    void blockEl.offsetWidth;
    blockEl.classList.add('bump');
    blockEl.classList.add('used');

    if (!foundSet.has(id)) {
      foundSet.add(id);
      coins += 100;
      playChime(784, 0.16);
      updateProgress();
      spawnPop(parseFloat(blockEl.style.left), parseFloat(blockEl.style.bottom) + 56, '+100 ★');
    } else {
      playChime(659, 0.12);
    }

    modalTitle.textContent = data.en;
    modalBody.textContent = data.id;
    modal.classList.remove('hidden');
  }

  document.querySelectorAll('.q-block').forEach(btn => {
    btn.addEventListener('click', () => openSurprise(Number(btn.dataset.id), btn));
  });

  document.querySelectorAll('.coin').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('collected')) return;
      btn.classList.add('collected');
      coins += 10;
      playChime(988, 0.1);
      updateProgress();
      spawnPop(parseFloat(btn.style.left), parseFloat(btn.style.bottom) + 28, '+10');
    });
  });

  document.querySelectorAll('.world-heart').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('collected')) return;
      btn.classList.add('collected');
      coins += 25;
      playChime(880, 0.14);
      updateProgress();
      spawnPop(parseFloat(btn.style.left), parseFloat(btn.style.bottom) + 28, '♥ +25');
    });
  });

  modalClose.addEventListener('click', () => modal.classList.add('hidden'));
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.add('hidden'); });

  photoPortal.addEventListener('click', () => {
    playChime(660, 0.18);
    showScreen(galleryScreen);
  });

  finalPortal.addEventListener('click', () => {
    if (finalPortal.classList.contains('locked')) {
      modalTitle.textContent = 'Almost there!';
      modalBody.textContent = `Temukan semua 6 blok kejutan dulu ya (${foundSet.size}/6) untuk membuka Final Level ✨`;
      modal.classList.remove('hidden');
      return;
    }
    playChime(784, 0.22);
    showScreen(finalScreen);
  });

  // ---- Player Movement (Keyboard + Touch) ----
  const btnLeft = document.getElementById('btn-left');
  const btnRight = document.getElementById('btn-right');
  const btnJump = document.getElementById('btn-jump');

  function bindHold(el, key) {
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); keys[key] = true; });
    el.addEventListener('pointerup', () => { keys[key] = false; });
    el.addEventListener('pointerleave', () => { keys[key] = false; });
    el.addEventListener('pointercancel', () => { keys[key] = false; });
  }
  bindHold(btnLeft, 'left');
  bindHold(btnRight, 'right');

  function doJump() {
    if (!jumping) {
      jumping = true;
      vy = 11.5;
      playChime(440, 0.08);
    }
  }
  btnJump.addEventListener('pointerdown', (e) => { e.preventDefault(); doJump(); });

  window.addEventListener('keydown', (e) => {
    if (worldScreen.classList.contains('hidden')) return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
    if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
      e.preventDefault();
      doJump();
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
  });

  function gameLoop() {
    if (!worldScreen.classList.contains('hidden')) {
      const speed = 4.6;
      if (keys.left) {
        px = Math.max(10, px - speed);
        player.classList.add('flip');
      }
      if (keys.right) {
        px = Math.min(1760, px + speed);
        player.classList.remove('flip');
      }
      if (jumping || py > 86) {
        py += vy;
        vy -= 0.65;
        if (py <= 86) {
          py = 86;
          vy = 0;
          jumping = false;
        }
      }
      player.style.left = px + 'px';
      player.style.bottom = py + 'px';

      // Auto-follow camera smoothly when moving
      if (keys.left || keys.right) {
        const targetScroll = Math.max(0, px - worldViewport.clientWidth * 0.35);
        worldViewport.scrollLeft += (targetScroll - worldViewport.scrollLeft) * 0.14;
      }
    }
    requestAnimationFrame(gameLoop);
  }
  gameLoop();

  // ---- Photo 3D Carousel & Lightbox ----
  function rotateCarousel(dir) {
    carouselAngle += dir * 90;
    carousel.style.transform = `rotateY(${carouselAngle}deg)`;
    playChime(587, 0.08);
  }
  prevPhoto.addEventListener('click', () => rotateCarousel(1));
  nextPhoto.addEventListener('click', () => rotateCarousel(-1));
  galleryToFinal.addEventListener('click', () => showScreen(finalScreen));

  document.querySelectorAll('.polaroid-card').forEach(card => {
    card.addEventListener('click', () => {
      const img = card.querySelector('img');
      const cap = card.querySelector('figcaption');
      lightboxImg.src = img.src;
      lightboxCaption.textContent = cap.textContent;
      lightbox.classList.remove('hidden');
    });
  });
  lightboxClose.addEventListener('click', () => lightbox.classList.add('hidden'));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.classList.add('hidden'); });

  // ---- Final Level: Make a Wish & Fireworks ----
  wishBtn.addEventListener('click', () => {
    candles.classList.add('out');
    wishStatus.textContent = 'Your wish has been sent to the stars! ✨';
    wishBtn.textContent = '★ WISH MADE ★';
    playChime(880, 0.28);
    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        launchBurst(
          window.innerWidth * (0.2 + Math.random() * 0.6),
          window.innerHeight * (0.18 + Math.random() * 0.38),
          36
        );
      }, i * 260);
    }
  });

  fireworksBtn.addEventListener('click', () => {
    playChime(740, 0.14);
    launchBurst(
      window.innerWidth * (0.2 + Math.random() * 0.6),
      window.innerHeight * (0.18 + Math.random() * 0.42),
      40
    );
  });

  backWorldBtn.addEventListener('click', () => {
    candles.classList.remove('out');
    wishStatus.textContent = '';
    wishBtn.textContent = '✨ MAKE A WISH ✨';
    showScreen(worldScreen);
  });

  // ---- Particle Canvas (Fireworks + Confetti) ----
  const canvas = document.getElementById('fx-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const colors = ['#ff9ec7', '#ffd966', '#c9a7ff', '#9ef0d2', '#fff5ea', '#ff69a8'];

  function launchBurst(x, y, count = 28) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 2.2 + Math.random() * 4.8;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        life: 55 + Math.random() * 35,
        size: 4 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  function startCelebrationLoop() {
    stopCelebrationLoop();
    fireworksTimer = setInterval(() => {
      launchBurst(
        window.innerWidth * (0.15 + Math.random() * 0.7),
        window.innerHeight * (0.15 + Math.random() * 0.35),
        26
      );
    }, 1500);
  }

  function stopCelebrationLoop() {
    if (fireworksTimer) {
      clearInterval(fireworksTimer);
      fireworksTimer = null;
    }
  }

  function renderParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.life -= 1;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, p.life / 80);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(renderParticles);
  }
  renderParticles();
})();
