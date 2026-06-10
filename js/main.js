document.addEventListener('DOMContentLoaded', () => {

  // ── Loading Screen ──
  setTimeout(() => {
    document.getElementById('loading-screen').classList.add('hidden');
  }, 2000);

  // ── Particle Background ──
  const canvas = document.getElementById('particle-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let mouseX = -1000;
  let mouseY = -1000;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2.5 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.4;
      this.speedY = (Math.random() - 0.5) * 0.4;
      this.opacity = Math.random() * 0.5 + 0.1;
      this.hue = Math.random() > 0.5 ? 210 : 0;
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;

      const dx = mouseX - this.x;
      const dy = mouseY - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        const force = (120 - dist) / 120;
        this.x -= dx * force * 0.02;
        this.y -= dy * force * 0.02;
      }

      if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
        this.reset();
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      const color = this.hue === 210 ? '10, 132, 255' : '142, 142, 147';
      ctx.fillStyle = `rgba(${color}, ${this.opacity})`;
      ctx.fill();
    }
  }

  const particleCount = Math.min(100, Math.floor((canvas.width * canvas.height) / 15000));
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  function connectParticles() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(10, 132, 255, ${0.06 * (1 - dist / 150)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    connectParticles();
    requestAnimationFrame(animateParticles);
  }
  animateParticles();

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // ── Confetti ──
  const confettiContainer = document.getElementById('confetti-canvas');

  window.confettiBurst = function() {
    const colors = ['#0A84FF', '#4DA6FF', '#5AC8FA', '#8E8E93', '#FFFFFF', '#AEAEB2'];
    for (let i = 0; i < 50; i++) {
      const piece = document.createElement('div');
      const color = colors[Math.floor(Math.random() * colors.length)];
      const x = Math.random() * window.innerWidth;
      const y = -20;
      const w = Math.random() * 8 + 4;
      const h = Math.random() * 5 + 2;
      const rot = Math.random() * 360;
      const velY = Math.random() * 4 + 3;
      const velX = (Math.random() - 0.5) * 3;
      piece.style.cssText = `
        position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px;
        background: ${color}; transform: rotate(${rot}deg); border-radius: 2px;
        pointer-events: none;
      `;
      confettiContainer.appendChild(piece);
      let posY = y, posX = x, rotZ = rot, opacity = 1;
      function fall() {
        posY += velY;
        posX += velX;
        rotZ += (Math.random() - 0.5) * 10;
        opacity -= 0.008;
        piece.style.top = posY + 'px';
        piece.style.left = posX + 'px';
        piece.style.transform = `rotate(${rotZ}deg)`;
        piece.style.opacity = Math.max(0, opacity);
        if (opacity > 0) requestAnimationFrame(fall);
        else piece.remove();
      }
      requestAnimationFrame(fall);
    }
  };

  (function confetti() {
    const container = confettiContainer;
    const colors = ['#0A84FF', '#4DA6FF', '#5AC8FA', '#8E8E93', '#FFFFFF', '#AEAEB2'];
    const pieces = [];
    const pieceCount = 120;

    for (let i = 0; i < pieceCount; i++) {
      pieces.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight - window.innerHeight,
        w: Math.random() * 10 + 5,
        h: Math.random() * 6 + 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 6,
        speedY: Math.random() * 3 + 2,
        speedX: (Math.random() - 0.5) * 2,
        opacity: 1,
      });
    }

    function animateConfetti() {
      let active = false;
      for (const p of pieces) {
        p.y += p.speedY;
        p.x += p.speedX;
        p.rot += p.rotSpeed;
        if (p.y > window.innerHeight + 20) {
          p.opacity -= 0.02;
          if (p.opacity <= 0) continue;
        }
        active = true;
        const el = document.createElement('div');
        el.style.cssText = `
          position: absolute;
          left: ${p.x}px;
          top: ${p.y}px;
          width: ${p.w}px;
          height: ${p.h}px;
          background: ${p.color};
          transform: rotate(${p.rot}deg);
          opacity: ${Math.max(0, p.opacity)};
          border-radius: 2px;
          pointer-events: none;
        `;
        container.appendChild(el);
      }
      setTimeout(() => { container.innerHTML = ''; }, 50);
      if (active) requestAnimationFrame(animateConfetti);
    }

    setTimeout(animateConfetti, 500);
  })();

  // ── Navbar Scroll ──
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-links a');
  const sections = document.querySelectorAll('.section');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);

    let current = '';
    sections.forEach(section => {
      const top = section.offsetTop - 200;
      if (window.scrollY >= top) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active');
      }
    });
  });

  // ── Mobile Menu ──
  const menuToggle = document.getElementById('menu-toggle');
  const mobileLinks = document.querySelector('.nav-links');

  menuToggle.addEventListener('click', () => {
    mobileLinks.classList.toggle('open');
  });

  mobileLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileLinks.classList.remove('open');
    });
  });

  // ── Background Music (YouTube Block Letters) ──
  const musicBtn = document.getElementById('music-toggle');
  const playerWrap = document.getElementById('bg-music-player');
  let isPlaying = false;
  let ytPlayer = null;

  window.onYouTubeIframeAPIReady = function() {
    ytPlayer = new YT.Player('bg-music-iframe', {
      events: {
        onStateChange: (e) => {
          if (e.data === YT.PlayerState.ENDED) {
            ytPlayer.seekTo(0);
            ytPlayer.playVideo();
          }
        }
      }
    });
  };

  const tag = document.createElement('script');
  tag.src = 'https://www.youtube.com/iframe_api';
  const firstScript = document.getElementsByTagName('script')[0];
  firstScript.parentNode.insertBefore(tag, firstScript);

  musicBtn.addEventListener('click', () => {
    isPlaying = !isPlaying;
    musicBtn.classList.toggle('playing', isPlaying);
    musicBtn.querySelector('i').className = isPlaying ? 'fas fa-pause' : 'fas fa-music';
    playerWrap.classList.toggle('open', isPlaying);

    if (ytPlayer) {
      if (isPlaying) {
        ytPlayer.playVideo();
      } else {
        ytPlayer.pauseVideo();
      }
    }
  });

  // ── Wish Form (server-persisted with edit/delete) ──
  const wishForm = document.getElementById('wish-form');
  const wishesDisplay = document.querySelector('.wishes-display');
  const colors = ['#0A84FF', '#4DA6FF', '#5AC8FA', '#8E8E93'];
  let editingId = null;

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  async function fetchWishes() {
    try { const r = await fetch('/api/wishes'); return await r.json(); } catch { return []; }
  }

  async function saveWish(wish) {
    try { await fetch('/api/wishes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(wish) }); } catch {}
  }

  async function updateWish(id, data) {
    try { await fetch(`/api/wishes/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }); } catch {}
  }

  async function deleteWish(id) {
    try { await fetch(`/api/wishes/${id}`, { method: 'DELETE' }); } catch {}
  }

  function renderWish(wish) {
    const initial = wish.name.charAt(0).toUpperCase();
    const color = wish.color || colors[wish.name.length % colors.length];
    const el = document.createElement('div');
    el.className = 'wish-item';
    el.dataset.id = wish.id;
    el.style.opacity = '0';
    el.innerHTML = `
      <div class="wish-avatar" style="background: linear-gradient(135deg, ${color}, ${color}dd);">${initial}</div>
      <div class="wish-body">
        <strong>${escapeHtml(wish.name)}</strong>
        <p>${escapeHtml(wish.message)}</p>
      </div>
      <div class="wish-actions">
        <button class="wish-edit-btn" data-id="${wish.id}" title="Edit"><i class="fas fa-pen"></i></button>
        <button class="wish-del-btn" data-id="${wish.id}" title="Delete"><i class="fas fa-trash"></i></button>
      </div>
    `;
    return el;
  }

  function addWishToDOM(wish, prepend) {
    const el = renderWish(wish);
    if (prepend) wishesDisplay.prepend(el);
    else wishesDisplay.appendChild(el);
    requestAnimationFrame(() => { el.style.transition = 'opacity 0.4s ease'; el.style.opacity = '1'; });
  }

  async function loadWishes() {
    wishesDisplay.innerHTML = '';
    const wishes = await fetchWishes();
    wishes.forEach(w => {
      const el = renderWish(w);
      wishesDisplay.appendChild(el);
      requestAnimationFrame(() => { el.style.transition = 'opacity 0.4s ease'; el.style.opacity = '1'; });
    });
  }

  loadWishes();

  wishForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('wish-name');
    const msgInput = document.getElementById('wish-message');
    const name = nameInput.value.trim();
    const message = msgInput.value.trim();
    if (!name || !message) return;

    if (editingId) {
      await updateWish(editingId, { name, message });
      editingId = null;
      document.querySelector('.glass-card h3').textContent = 'Leave Your Wish';
      document.querySelector('.btn-primary i').className = 'fas fa-paper-plane';
      await loadWishes();
    } else {
      const wish = { name, message, color: colors[Math.floor(Math.random() * colors.length)] };
      await saveWish(wish);
      confettiBurst();
      const wishes = await fetchWishes();
      wishesDisplay.innerHTML = '';
      wishes.forEach(w => addWishToDOM(w, false));
    }

    nameInput.value = '';
    msgInput.value = '';
  });

  wishesDisplay.addEventListener('click', async (e) => {
    const delBtn = e.target.closest('.wish-del-btn');
    const editBtn = e.target.closest('.wish-edit-btn');
    if (!delBtn && !editBtn) return;
    const id = (delBtn || editBtn).dataset.id;

    if (delBtn) {
      await deleteWish(id);
      if (editingId === id) { editingId = null; document.querySelector('.glass-card h3').textContent = 'Leave Your Wish'; document.querySelector('.btn-primary i').className = 'fas fa-paper-plane'; }
      await loadWishes();
      return;
    }

    if (editBtn) {
      const wishes = await fetchWishes();
      const wish = wishes.find(w => w.id === id);
      if (!wish) return;
      editingId = id;
      document.getElementById('wish-name').value = wish.name;
      document.getElementById('wish-message').value = wish.message;
      document.querySelector('.glass-card h3').textContent = 'Edit Your Wish';
      document.querySelector('.btn-primary i').className = 'fas fa-save';
      document.getElementById('wish-name').focus();
      window.scrollTo({ top: document.getElementById('wishes').offsetTop - 100, behavior: 'smooth' });
    }
  });

  // ── Back to Top ──
  const backBtn = document.getElementById('back-to-top');
  window.addEventListener('scroll', () => {
    backBtn.classList.toggle('visible', window.scrollY > 500);
  });
  backBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ── Scroll Reveal ──
  const revealEls = document.querySelectorAll('.section');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        entry.target.querySelectorAll('.tribute-card, .music-card, .gallery-item, .timeline-item, .wish-item, .video-card, .social-link, .about-image, .about-text, .glass-card').forEach((el, i) => {
          el.style.opacity = '0';
          el.style.transform = 'translateY(30px)';
          setTimeout(() => {
            el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
          }, i * 100);
        });
      }
    });
  }, { threshold: 0.1 });

  sections.forEach(s => {
    s.classList.add('reveal');
    observer.observe(s);
  });

  // ── Window Resize: refresh particles count ──
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      resizeCanvas();
      const newCount = Math.min(100, Math.floor((canvas.width * canvas.height) / 15000));
      while (particles.length < newCount) particles.push(new Particle());
      if (particles.length > newCount) particles.length = newCount;
    }, 300);
  });

  setTimeout(confettiBurst, 2500);
});
