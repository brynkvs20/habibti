/* ============================================
   Romantic Monthsary — Interactive Experience
   ============================================ */

(function () {
  'use strict';

  // ── Letter Content (customize here) ──
  const LETTER_TEXT = `Hello Baby Stephanie! It's June 6! Hehehe.

It's been 3 months since i sent you that message, "Naalala mo po ako?" HAHAHA. dun nag simula yung araw na chinat kita ulit simula nung nag usap tayong dalawa cutie cutie.

I'm super duper thankful that you replied to my message that time because if you didn't we wouldn't have this "us" today, even if we're technically not yet officially "us" Hehehe. 

just want you to know that from the very beginning i already liked you so much and I've always find you so beautiful and pretty pretty! i never regretted taking the chance and spending my time pursuing you even though i honestly thought i didn't stand a chance before huhu, i thought i was too ugly for you HAHAHA.

Baby i just want to say that i love you so much. i will love you as we grow old together and i will never leave your side through hard times and good times no matter what happens i will always choose you.

And always remember that i'm here for you i will support you in everything you do and in every dream you want to achieve.

I love you super duper extra mega very much baby!
`;

  // ── State ──
  let currentPage = 1;
  let musicStarted = false;
  let galleryImages = [];
  let lightboxIndex = 0;
  let typewriterStarted = false;
  let bouquetStarted = false;
  let finaleStarted = false;

  // ── DOM Elements ──
  const pages = document.querySelectorAll('.page');
  const music = document.getElementById('bg-music');
  const musicBtn = document.getElementById('music-btn');
  const typewriterEl = document.getElementById('typewriter-text');
  const letterNext = document.getElementById('letter-next');
  const letterSignature = document.getElementById('letter-signature');
  const bouquetNext = document.getElementById('bouquet-next');
  const bouquetMessage = document.getElementById('bouquet-message');
  const bouquet = document.getElementById('bouquet');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const popupOverlay = document.getElementById('popup-overlay');

  // ── Init ──
  function init() {
    createSparkles();
    createFloatingHearts('floating-hearts-bg', 15);
    createWelcomeHearts();
    initParticles();
    initMusic();
    bindNavigation();
    initGallery();
    initLightbox();
    initFinale();
    attemptAutoplay();
  }

  // ── Music ──
  let ambientFallback = null;
  let usingFallback = false;

  function initMusic() {
    musicBtn.addEventListener('click', toggleMusic);

    music.addEventListener('play', () => musicBtn.classList.remove('paused'));
    music.addEventListener('pause', () => musicBtn.classList.add('paused'));

    music.addEventListener('error', enableMusicFallback);

    setTimeout(() => {
      if (music.error || music.networkState === 3) enableMusicFallback();
    }, 800);
  }

  function enableMusicFallback() {
    if (usingFallback) return;
    usingFallback = true;
    initAmbientFallback();
    musicBtn.classList.add('paused');
  }

  function initAmbientFallback() {
    if (ambientFallback) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const notes = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88];
      let noteIndex = 0;
      let playing = false;
      let intervalId = null;

      function playNote() {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = notes[noteIndex % notes.length];
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.3);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 2.5);
        noteIndex++;
      }

      ambientFallback = {
        play() {
          if (playing) return;
          if (ctx.state === 'suspended') ctx.resume();
          playing = true;
          playNote();
          intervalId = setInterval(playNote, 2800);
          musicBtn.classList.remove('paused');
        },
        pause() {
          playing = false;
          clearInterval(intervalId);
          musicBtn.classList.add('paused');
        },
        get paused() { return !playing; }
      };
    } catch (e) {
      ambientFallback = null;
    }
  }

  function attemptAutoplay() {
    music.volume = 0.5;
    const playPromise = music.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          musicStarted = true;
          musicBtn.classList.remove('paused');
        })
        .catch(() => {
          musicBtn.classList.add('paused');
          document.addEventListener('click', startMusicOnInteraction, { once: true });
        });
    }
  }

  function startMusicOnInteraction() {
    if (musicStarted) return;

    if (usingFallback && ambientFallback) {
      ambientFallback.play();
      musicStarted = true;
      return;
    }

    music.play().then(() => {
      musicStarted = true;
      musicBtn.classList.remove('paused');
    }).catch(() => {
      usingFallback = true;
      initAmbientFallback();
      if (ambientFallback) {
        ambientFallback.play();
        musicStarted = true;
      }
    });
  }

  function toggleMusic() {
    if (usingFallback && ambientFallback) {
      if (ambientFallback.paused) {
        ambientFallback.play();
        musicStarted = true;
      } else {
        ambientFallback.pause();
      }
      return;
    }

    if (music.paused) {
      music.play();
      musicStarted = true;
    } else {
      music.pause();
    }
  }

  // ── Page Navigation ──
  function bindNavigation() {
    document.querySelectorAll('[data-next]').forEach(btn => {
      btn.addEventListener('click', () => {
        startMusicOnInteraction();
        const next = parseInt(btn.dataset.next, 10);
        navigateTo(next);
      });
    });
  }

  function navigateTo(pageNum) {
    if (pageNum === currentPage) return;

    const current = document.getElementById(`page-${currentPage}`);
    const next = document.getElementById(`page-${pageNum}`);

    current.classList.add('page-exit');
    current.classList.remove('page-active');

    setTimeout(() => {
      current.classList.remove('page-exit');
      next.classList.add('page-active');
      currentPage = pageNum;
      onPageEnter(pageNum);
    }, 600);
  }

  function onPageEnter(pageNum) {
    switch (pageNum) {
      case 2:
        if (!typewriterStarted) startTypewriter();
        break;
      case 3:
        animateGallery();
        break;
      case 4:
        if (!bouquetStarted) startBouquetAnimation();
        break;
      case 5:
        if (!finaleStarted) startFinaleEffects();
        break;
    }
  }

  // ── Typewriter ──
  function startTypewriter() {
    typewriterStarted = true;
    typewriterEl.innerHTML = '';
    let i = 0;
    const cursor = document.createElement('span');
    cursor.className = 'typewriter-cursor';

    function type() {
      if (i < LETTER_TEXT.length) {
        const char = LETTER_TEXT.charAt(i);
        if (char === '\n') {
          typewriterEl.insertBefore(document.createElement('br'), cursor);
        } else {
          typewriterEl.insertBefore(document.createTextNode(char), cursor);
        }
        i++;
        const delay = char === '\n' ? 100 : (Math.random() * 30 + 35);
        setTimeout(type, delay);
      } else {
        cursor.remove();
        setTimeout(() => {
          letterSignature.classList.remove('hidden');
          letterNext.classList.remove('hidden');
        }, 800);
      }
    }

    typewriterEl.appendChild(cursor);
    setTimeout(type, 500);
  }

  // ── Gallery ──
  function initGallery() {
    const items = document.querySelectorAll('.gallery-item');
    galleryImages = Array.from(items).map(item => item.querySelector('img').src);

    items.forEach((item, index) => {
      item.addEventListener('click', () => openLightbox(index));
    });
  }

  function animateGallery() {
    const items = document.querySelectorAll('.gallery-item');
    items.forEach((item, i) => {
      setTimeout(() => item.classList.add('visible'), i * 150);
    });
  }

  // ── Lightbox ──
  function initLightbox() {
    document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
    document.getElementById('lightbox-prev').addEventListener('click', () => navigateLightbox(-1));
    document.getElementById('lightbox-next').addEventListener('click', () => navigateLightbox(1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('active')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') navigateLightbox(-1);
      if (e.key === 'ArrowRight') navigateLightbox(1);
    });
  }

  function openLightbox(index) {
    lightboxIndex = index;
    lightboxImg.src = galleryImages[index];
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  function navigateLightbox(dir) {
    lightboxIndex = (lightboxIndex + dir + galleryImages.length) % galleryImages.length;
    lightboxImg.style.opacity = '0';
    setTimeout(() => {
      lightboxImg.src = galleryImages[lightboxIndex];
      lightboxImg.style.opacity = '1';
    }, 200);
  }

  // ── Bouquet Animation ──
  function startBouquetAnimation() {
    bouquetStarted = true;
    createBouquetParticles();
    createFallingRosePetals();

    setTimeout(() => bouquet.classList.add('grown'), 300);

    const roses = document.querySelectorAll('.rose');
    roses.forEach((rose, i) => {
      setTimeout(() => rose.classList.add('bloomed'), 800 + i * 400);
    });

    setTimeout(() => {
      bouquetMessage.classList.add('visible');
      bouquetNext.classList.remove('hidden');
    }, 800 + roses.length * 400 + 500);
  }

  function createBouquetParticles() {
    const container = document.getElementById('bouquet-particles');
    for (let i = 0; i < 20; i++) {
      const p = document.createElement('div');
      p.className = 'bouquet-particle';
      p.style.left = `${30 + Math.random() * 40}%`;
      p.style.top = `${20 + Math.random() * 50}%`;
      p.style.animationDelay = `${Math.random() * 3}s`;
      p.style.animationDuration = `${3 + Math.random() * 2}s`;
      container.appendChild(p);
    }
  }

  function createFallingRosePetals() {
    const container = document.getElementById('falling-rose-petals');
    for (let i = 0; i < 15; i++) {
      const petal = document.createElement('div');
      petal.className = 'rose-petal';
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.animationDelay = `${Math.random() * 5}s`;
      petal.style.animationDuration = `${4 + Math.random() * 4}s`;
      container.appendChild(petal);
    }
  }

  // ── Finale Effects ──
  function initFinale() {
    document.getElementById('finale-btn').addEventListener('click', showFinalPopup);
  }

  function startFinaleEffects() {
    finaleStarted = true;
    startConfetti();
    startFireworks();
    createFloatingHearts('floating-hearts-bg', 25);
  }

  function startConfetti() {
    const container = document.getElementById('confetti');
    const hearts = ['❤️', '💕', '💖', '💗', '🌹', '♥'];
    for (let i = 0; i < 50; i++) {
      setTimeout(() => {
        const el = document.createElement('div');
        el.className = 'confetti-heart';
        el.textContent = hearts[Math.floor(Math.random() * hearts.length)];
        el.style.left = `${Math.random() * 100}%`;
        el.style.animationDuration = `${3 + Math.random() * 3}s`;
        el.style.fontSize = `${0.8 + Math.random() * 1.2}rem`;
        container.appendChild(el);
        setTimeout(() => el.remove(), 6000);
      }, i * 100);
    }

    setInterval(() => {
      if (currentPage !== 5) return;
      for (let i = 0; i < 5; i++) {
        const el = document.createElement('div');
        el.className = 'confetti-heart';
        el.textContent = hearts[Math.floor(Math.random() * hearts.length)];
        el.style.left = `${Math.random() * 100}%`;
        el.style.animationDuration = `${3 + Math.random() * 2}s`;
        container.appendChild(el);
        setTimeout(() => el.remove(), 5000);
      }
    }, 3000);
  }

  function startFireworks() {
    const container = document.getElementById('fireworks');

    function launch() {
      if (currentPage !== 5) return;
      const fw = document.createElement('div');
      fw.className = 'firework';
      fw.style.left = `${15 + Math.random() * 70}%`;
      fw.style.top = `${10 + Math.random() * 40}%`;
      fw.style.background = `hsl(${340 + Math.random() * 20}, 80%, 55%)`;
      container.appendChild(fw);
      setTimeout(() => fw.remove(), 1500);
    }

    for (let i = 0; i < 5; i++) setTimeout(launch, i * 600);
    setInterval(launch, 2000);
  }

  function showFinalPopup() {
    popupOverlay.classList.add('active');
    fillScreenWithHearts();
  }

  function fillScreenWithHearts() {
    const container = document.getElementById('popup-hearts');
    const symbols = ['❤️', '💕', '💖', '💗', '♥', '🌹'];

    for (let i = 0; i < 60; i++) {
      setTimeout(() => {
        const heart = document.createElement('div');
        heart.className = 'popup-heart';
        heart.textContent = symbols[Math.floor(Math.random() * symbols.length)];
        heart.style.left = `${Math.random() * 100}%`;
        heart.style.animationDuration = `${2 + Math.random() * 2}s`;
        heart.style.fontSize = `${1 + Math.random() * 2}rem`;
        container.appendChild(heart);
      }, i * 50);
    }
  }

  // ── Background Effects ──
  function createSparkles() {
    const container = document.getElementById('sparkles');
    for (let i = 0; i < 40; i++) {
      const s = document.createElement('div');
      s.className = 'sparkle';
      s.style.left = `${Math.random() * 100}%`;
      s.style.top = `${Math.random() * 100}%`;
      s.style.animationDelay = `${Math.random() * 3}s`;
      s.style.animationDuration = `${2 + Math.random() * 3}s`;
      container.appendChild(s);
    }
  }

  function createFloatingHearts(containerId, count) {
    const container = document.getElementById(containerId);
    const hearts = ['❤️', '💕', '♥', '💖'];

    for (let i = 0; i < count; i++) {
      const h = document.createElement('div');
      h.className = containerId === 'floating-hearts-bg' ? 'floating-heart' : 'local-heart';
      h.textContent = hearts[Math.floor(Math.random() * hearts.length)];
      h.style.left = `${Math.random() * 100}%`;
      h.style.animationDelay = `${Math.random() * 8}s`;
      h.style.animationDuration = `${6 + Math.random() * 6}s`;
      if (containerId !== 'floating-hearts-bg') {
        h.style.top = `${Math.random() * 100}%`;
      }
      container.appendChild(h);
    }
  }

  function createWelcomeHearts() {
    const container = document.getElementById('welcome-hearts');
    const positions = [
      { top: '5%', left: '10%' },
      { top: '15%', right: '5%' },
      { top: '60%', left: '0%' },
      { top: '70%', right: '0%' },
      { top: '40%', left: '-5%' },
      { top: '30%', right: '-5%' },
      { top: '80%', left: '20%' },
      { top: '10%', left: '40%' },
    ];

    positions.forEach((pos, i) => {
      const h = document.createElement('div');
      h.className = 'local-heart';
      h.textContent = ['❤️', '💕', '♥', '💖'][i % 4];
      Object.assign(h.style, pos);
      h.style.animationDelay = `${i * 0.5}s`;
      container.appendChild(h);
    });
  }

  // ── Particle Canvas ──
  function initParticles() {
    const canvas = document.getElementById('particles-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animId;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function createParticle() {
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 0.5,
        speedX: (Math.random() - 0.5) * 0.3,
        speedY: (Math.random() - 0.5) * 0.3,
        opacity: Math.random() * 0.5 + 0.1,
        pulse: Math.random() * Math.PI * 2,
      };
    }

    function init() {
      resize();
      particles = Array.from({ length: 80 }, createParticle);
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach(p => {
        p.x += p.speedX;
        p.y += p.speedY;
        p.pulse += 0.02;
        const glow = p.opacity * (0.5 + Math.sin(p.pulse) * 0.5);

        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3);
        gradient.addColorStop(0, `rgba(255, 45, 85, ${glow})`);
        gradient.addColorStop(0.5, `rgba(196, 30, 58, ${glow * 0.5})`);
        gradient.addColorStop(1, 'rgba(139, 0, 0, 0)');

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      });

      animId = requestAnimationFrame(animate);
    }

    window.addEventListener('resize', resize);
    init();
    animate();
  }

  // ── Start ──
  document.addEventListener('DOMContentLoaded', init);
})();
