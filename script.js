const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
toggle?.addEventListener('click', () => {
  const opened = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(opened));
});
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle?.setAttribute('aria-expanded', 'false');
}));
const yearNode = document.getElementById('year');
if (yearNode) yearNode.textContent = new Date().getFullYear();

// Scroll progress indicator
const progressBar = document.getElementById('scroll-progress-bar');
const updateProgress = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (progressBar) progressBar.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
};
window.addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

// Reveal content as it enters the viewport
const revealItems = document.querySelectorAll('.reveal, .reveal-section');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
  revealItems.forEach(item => revealObserver.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('is-visible'));
}

// Project filters
const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card[data-category]');
filterButtons.forEach(button => button.addEventListener('click', () => {
  const filter = button.dataset.filter;
  filterButtons.forEach(item => {
    const active = item === button;
    item.classList.toggle('active', active);
    item.setAttribute('aria-pressed', String(active));
  });
  projectCards.forEach(card => {
    const visible = filter === 'all' || card.dataset.category === filter;
    card.classList.toggle('is-hidden', !visible);
  });
}));

// Animated mathematical/cryptographic particle graph
const canvas = document.getElementById('crypto-canvas');
const ctx = canvas?.getContext('2d');
const art = document.querySelector('.hero-art');
let particles = [];
let frame = 0;
let pointer = { x: 0, y: 0 };
let canvasWidth = 0, canvasHeight = 0;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function resizeCryptoCanvas() {
  if (!canvas || !ctx || !art) return;
  const rect = art.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvasWidth = rect.width; canvasHeight = rect.height;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.max(18, Math.min(42, Math.floor(rect.width / 13)));
  particles = Array.from({ length: count }, (_, i) => ({
    x: Math.random() * canvasWidth, y: Math.random() * canvasHeight,
    vx: (Math.random() - .5) * .32, vy: (Math.random() - .5) * .32,
    r: i % 7 === 0 ? 2 : 1.15, phase: Math.random() * 6.28
  }));
}
function drawCryptoGraph() {
  if (!ctx || !canvasWidth) return;
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  particles.forEach((p, i) => {
    if (!reduceMotion) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > canvasWidth) p.vx *= -1;
      if (p.y < 0 || p.y > canvasHeight) p.vy *= -1;
    }
    const px = p.x + (pointer.x - canvasWidth / 2) * .012;
    const py = p.y + (pointer.y - canvasHeight / 2) * .012;
    for (let j = i + 1; j < particles.length; j++) {
      const q = particles[j], dx = px - q.x, dy = py - q.y, dist = Math.hypot(dx, dy);
      if (dist < 105) {
        ctx.strokeStyle = `rgba(111,163,238,${(1 - dist / 105) * .23})`;
        ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(q.x, q.y); ctx.stroke();
      }
    }
    ctx.fillStyle = `rgba(164,198,248,${.45 + Math.sin(frame * .025 + p.phase) * .2})`;
    ctx.beginPath(); ctx.arc(px, py, p.r, 0, Math.PI * 2); ctx.fill();
  });
  frame++;
  if (!reduceMotion) requestAnimationFrame(drawCryptoGraph);
}
if (canvas && ctx) {
  resizeCryptoCanvas();
  drawCryptoGraph();
  window.addEventListener('resize', resizeCryptoCanvas, { passive: true });
  art?.addEventListener('pointermove', event => {
    const rect = art.getBoundingClientRect();
    pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    if (!reduceMotion && window.innerWidth > 900) {
      art.style.transform = `perspective(900px) rotateY(${(pointer.x / rect.width - .5) * 3}deg) rotateX(${(.5 - pointer.y / rect.height) * 3}deg)`;
    }
  });
  art?.addEventListener('pointerleave', () => { pointer = { x: 0, y: 0 }; art.style.transform = ''; });
}
