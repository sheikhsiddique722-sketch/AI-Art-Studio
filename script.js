/**
 * NeuralCanvas v2 — Complete JavaScript
 * Smart prompt-based image mapping + full UI interactions
 */

// ═══════════════════════════════════════
// SMART PROMPT → IMAGE MAPPING SYSTEM
// ═══════════════════════════════════════
const PROMPT_CATEGORIES = {
  portrait: {
    label: 'Portrait / Person',
    keywords: ['girl','woman','female','lady','princess','queen','witch','goddess','beauty','portrait','face','person','man','boy','male','guy','warrior','knight','wizard','elf','human','people'],
    seeds: ['face1','face2','face3','woman1','woman2','portrait1','portrait2','people1','people2','face4','face5','woman3','portrait3'],
    unsplash_q: 'portrait person face'
  },
  nature: {
    label: 'Nature / Landscape',
    keywords: ['nature','forest','tree','mountain','ocean','sea','river','waterfall','flower','garden','meadow','jungle','rainforest','beach','sunset','sunrise','sky','cloud','snow','lake','valley','cliff','canyon'],
    seeds: ['nature1','forest1','mountain1','ocean1','landscape1','nature2','forest2','landscape2','nature3','river1','waterfall1','mountain2'],
    unsplash_q: 'nature landscape forest'
  },
  anime: {
    label: 'Anime',
    keywords: ['anime','manga','chibi','kawaii','sakura','otaku','mecha','samurai','ninja','shogun','japanese','ghibli','spirited','dragon ball','naruto'],
    seeds: ['anime1','anime2','anime3','anime4','illustration1','anime5','anime6','cartoon1','anime7'],
    unsplash_q: 'anime art illustration'
  },
  city: {
    label: 'City / Architecture',
    keywords: ['city','cyberpunk','neon','street','building','skyscraper','urban','downtown','metropolis','futuristic','dystopian','tokyo','new york','architecture','skyline','alley','road'],
    seeds: ['city1','city2','city3','architecture1','city4','building1','city5','urban1','skyline1'],
    unsplash_q: 'city architecture urban'
  },
  space: {
    label: 'Space / Cosmos',
    keywords: ['space','galaxy','nebula','planet','stars','cosmos','universe','astronaut','moon','asteroid','supernova','cosmic','milky way','black hole','orbit'],
    seeds: ['space1','space2','stars1','galaxy1','cosmos1','space3','nebula1','space4'],
    unsplash_q: 'space galaxy cosmos'
  },
  animal: {
    label: 'Animals',
    keywords: ['lion','tiger','wolf','dragon','eagle','horse','cat','dog','fox','bear','deer','elephant','leopard','panther','bird','phoenix','unicorn','creature','beast','animal','wildlife'],
    seeds: ['animal1','animal2','animal3','wildlife1','animal4','animal5','wildlife2','animal6'],
    unsplash_q: 'wildlife animal nature'
  },
  car: {
    label: 'Vehicles / Cars',
    keywords: ['car','ferrari','lamborghini','vehicle','truck','racing','motorcycle','bike','supercar','sports car','bugatti','mclaren','porsche','mustang','road','speed'],
    seeds: ['car1','car2','car3','vehicle1','car4','sports1','car5'],
    unsplash_q: 'car vehicle sports automobile'
  },
  abstract: {
    label: 'Abstract / Surreal',
    keywords: ['abstract','surreal','dream','psychedelic','fractal','geometric','pattern','spiral','chaos','dimension','portal','vortex','hallucination','vision'],
    seeds: ['abstract1','abstract2','abstract3','surreal1','abstract4','pattern1','abstract5'],
    unsplash_q: 'abstract art digital'
  },
  fantasy: {
    label: 'Fantasy',
    keywords: ['fantasy','magic','wizard','witch','castle','kingdom','dungeon','spell','potion','enchanted','mythical','legend','fairy','elf','dwarf','orc','dragon','quest'],
    seeds: ['fantasy1','fantasy2','fantasy3','magic1','fantasy4','castle1','fantasy5'],
    unsplash_q: 'fantasy magic art'
  },
  food: {
    label: 'Food',
    keywords: ['food','meal','dish','cuisine','recipe','dessert','cake','pizza','burger','sushi','ramen','noodles','bread','coffee','drink','restaurant'],
    seeds: ['food1','food2','food3','food4','meal1','restaurant1'],
    unsplash_q: 'food cuisine meal'
  }
};

/**
 * Detect prompt category from user input
 * Returns matching category key or null
 */
function detectCategory(prompt) {
  if (!prompt) return null;
  const lower = prompt.toLowerCase();
  let bestMatch = null;
  let bestScore = 0;
  for (const [key, cat] of Object.entries(PROMPT_CATEGORIES)) {
    let score = 0;
    for (const kw of cat.keywords) {
      if (lower.includes(kw)) score += kw.length; // longer keyword = higher confidence
    }
    if (score > bestScore) { bestScore = score; bestMatch = key; }
  }
  return bestScore > 0 ? bestMatch : null;
}

/**
 * Get image URLs for a given category
 */
function getImagesForCategory(category, count) {
  const cat = PROMPT_CATEGORIES[category];
  const imgs = [];
  for (let i = 0; i < count; i++) {
    const seed = cat.seeds[i % cat.seeds.length] + '_' + Math.floor(Math.random() * 500);
    const w = 500 + (i % 2 === 0 ? 100 : 0);
    const h = 500 + (i % 3 === 0 ? 80 : 0);
    imgs.push({ url: `https://picsum.photos/seed/${seed}/${w}/${h}`, seed });
  }
  return imgs;
}

// ═══════════════════════════════════════
// CUSTOM CURSOR
// ═══════════════════════════════════════
const cursorDot  = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');
if (cursorDot && cursorRing) {
  let mx = 0, my = 0, rx = 0, ry = 0;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; cursorDot.style.left = mx + 'px'; cursorDot.style.top = my + 'px'; });
  (function animCursor() {
    rx += (mx - rx) * 0.12; ry += (my - ry) * 0.12;
    cursorRing.style.left = rx + 'px'; cursorRing.style.top = ry + 'px';
    requestAnimationFrame(animCursor);
  })();
  document.querySelectorAll('a,button,.gallery-card,.gp-item,.feature-card').forEach(el => {
    el.addEventListener('mouseenter', () => cursorRing.classList.add('hovering'));
    el.addEventListener('mouseleave', () => cursorRing.classList.remove('hovering'));
  });
}

// ═══════════════════════════════════════
// TOAST NOTIFICATION SYSTEM
// ═══════════════════════════════════════
function showToast(msg, type = 'success', duration = 3500) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast' + (type === 'error' ? ' toast-err' : '');
  toast.innerHTML = `<i class="ri-${type === 'success' ? 'checkbox-circle' : type === 'download' ? 'download-2' : 'error-warning'}-fill"></i><span>${msg}</span>`;
  container.appendChild(toast);
  requestAnimationFrame(() => { setTimeout(() => toast.classList.add('show'), 10); });
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, duration);
}

// ═══════════════════════════════════════
// SCROLL REVEAL
// ═══════════════════════════════════════
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const siblings = Array.from(entry.target.parentElement.querySelectorAll('.reveal'));
      const idx = siblings.indexOf(entry.target);
      entry.target.style.transitionDelay = `${idx * 70}ms`;
      entry.target.classList.add('visible');
      revealObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -50px 0px' });
document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

// ═══════════════════════════════════════
// NAVIGATION
// ═══════════════════════════════════════
const nav       = document.getElementById('nav');
const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');
if (nav) {
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
}
if (navToggle && mobileMenu) {
  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('open');
    mobileMenu.classList.toggle('open');
  });
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => { navToggle.classList.remove('open'); mobileMenu.classList.remove('open'); });
  });
}

// ═══════════════════════════════════════
// PROGRESS BAR
// ═══════════════════════════════════════
const progressBar = document.getElementById('progressBar');
if (progressBar) {
  window.addEventListener('scroll', () => {
    const pct = document.documentElement.scrollTop / (document.documentElement.scrollHeight - window.innerHeight);
    progressBar.style.width = (pct * 100) + '%';
  }, { passive: true });
}

// ═══════════════════════════════════════
// BACK TO TOP
// ═══════════════════════════════════════
const backToTop = document.getElementById('backToTop');
if (backToTop) {
  window.addEventListener('scroll', () => backToTop.classList.toggle('visible', window.scrollY > 500), { passive: true });
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ═══════════════════════════════════════
// HERO PARTICLE CANVAS
// ═══════════════════════════════════════
const canvas = document.getElementById('heroCanvas');
if (canvas) {
  const ctx = canvas.getContext('2d');
  function resizeCanvas() { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas, { passive: true });
  const colors = ['rgba(124,58,237,','rgba(168,85,247,','rgba(236,72,153,','rgba(59,130,246,','rgba(34,211,238,'];
  const particles = Array.from({ length: 70 }, () => ({
    x: Math.random() * canvas.width, y: Math.random() * canvas.height,
    vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4,
    r: Math.random() * 1.5 + .5,
    color: colors[Math.floor(Math.random() * colors.length)],
    a: Math.random() * .6 + .2
  }));
  function drawParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color + p.a + ')'; ctx.fill();
    });
    for (let i = 0; i < particles.length; i++) for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x, dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 110) { ctx.beginPath(); ctx.moveTo(particles[i].x, particles[i].y); ctx.lineTo(particles[j].x, particles[j].y); ctx.strokeStyle = `rgba(168,85,247,${(1 - dist / 110) * .15})`; ctx.lineWidth = .5; ctx.stroke(); }
    }
    requestAnimationFrame(drawParticles);
  }
  drawParticles();
  // Hero mouse parallax
  const heroEl = document.querySelector('.hero');
  if (heroEl) {
    heroEl.addEventListener('mousemove', e => {
      const r = heroEl.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - .5) * 20;
      const y = ((e.clientY - r.top) / r.height - .5) * 10;
      document.querySelectorAll('.hero .orb').forEach((orb, i) => {
        orb.style.transform = `translate(${x * (i + 1) * .5}px, ${y * (i + 1) * .5}px)`;
      });
    });
  }
}

// ═══════════════════════════════════════
// MODAL SYSTEM
// ═══════════════════════════════════════
function openModal(id) {
  const m = document.getElementById(id);
  if (m) { m.classList.add('open'); document.body.style.overflow = 'hidden'; }
}
function closeModal(id) {
  const m = document.getElementById(id);
  if (m) { m.classList.remove('open'); document.body.style.overflow = ''; }
}
function closeAllModals() {
  document.querySelectorAll('.modal-overlay').forEach(m => { m.classList.remove('open'); });
  document.body.style.overflow = '';
}
// Close on overlay click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => { if (e.target === overlay) closeAllModals(); });
});
// ESC key
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAllModals(); });

// Close buttons
const closeSignup = document.getElementById('closeSignupModal');
if (closeSignup) closeSignup.addEventListener('click', () => closeModal('signupModal'));
const closeGs = document.getElementById('closeGsModal');
if (closeGs) closeGs.addEventListener('click', () => closeModal('getStartedModal'));
const closePro = document.getElementById('closeProModal');
if (closePro) closePro.addEventListener('click', () => closeModal('proModal'));
const closeInfo = document.getElementById('closeInfoModal');
if (closeInfo) closeInfo.addEventListener('click', () => closeModal('infoModal'));

// "Get Started Free" buttons → getStartedModal
['heroGetStarted','ctaGetStarted','freeGetStarted'].forEach(id => {
  const btn = document.getElementById(id);
  if (btn) btn.addEventListener('click', () => openModal('getStartedModal'));
});

// From getStartedModal → signup
const gsSignupBtn = document.getElementById('gsSignupBtn');
if (gsSignupBtn) gsSignupBtn.addEventListener('click', () => { closeModal('getStartedModal'); openModal('signupModal'); });
const gsSkipBtn = document.getElementById('gsSkipBtn');
if (gsSkipBtn) gsSkipBtn.addEventListener('click', () => closeModal('getStartedModal'));

// Signup button in nav / mobile
['navSignupBtn','mobileSignupBtn'].forEach(id => {
  const btn = document.getElementById(id);
  if (btn) btn.addEventListener('click', () => openModal('signupModal'));
});
const navSignin = document.getElementById('navSigninBtn');
if (navSignin) navSignin.addEventListener('click', e => { e.preventDefault(); openModal('signupModal'); });

// Pro Trial button → proModal
const proStart = document.getElementById('proStartTrial');
if (proStart) proStart.addEventListener('click', () => openModal('proModal'));
const proSignupBtn = document.getElementById('proSignupBtn');
if (proSignupBtn) proSignupBtn.addEventListener('click', () => { closeModal('proModal'); openModal('signupModal'); });

// "Go Create" → scroll to generator
const goCreate = document.getElementById('creatorGoCreate');
if (goCreate) goCreate.addEventListener('click', () => {
  const gen = document.getElementById('generator');
  if (gen) gen.scrollIntoView({ behavior: 'smooth' });
  showToast('Scroll to the Generator below to start creating!', 'success');
});

// ═══════════════════════════════════════
// SIGNUP FORM
// ═══════════════════════════════════════
const signupForm = document.getElementById('signupForm');
if (signupForm) {
  signupForm.addEventListener('submit', e => {
    e.preventDefault();
    const fn  = document.getElementById('firstName');
    const ln  = document.getElementById('lastName');
    const em  = document.getElementById('email');
    const gen = document.getElementById('gender');
    const ut  = document.getElementById('userType');
    let valid = true;
    [fn, ln, em, gen, ut].forEach(f => { f.classList.remove('error'); if (!f.value.trim()) { f.classList.add('error'); valid = false; } });
    if (em && em.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value)) { em.classList.add('error'); valid = false; }
    if (!valid) { showToast('Please fill in all required fields.', 'error'); return; }
    const name = fn.value.trim();
    closeModal('signupModal');
    showWelcome(name);
  });
}

function showWelcome(name) {
  const titleEl = document.getElementById('welcomeTitle');
  const subEl   = document.getElementById('welcomeSub');
  if (titleEl) titleEl.textContent = `Welcome, ${name}! 🎉`;
  if (subEl)   subEl.textContent   = 'Your account is ready. Start creating AI art now.';
  openModal('welcomeModal');
  // Animate counters
  animateCount('wStat1', 0, 20, 1200, '');
  animateCount('wStat2', 0, 10, 1200, '');
  animateCount('wStat3', 0, 500, 1400, '');
}

function animateCount(id, from, to, dur, suffix) {
  const el = document.getElementById(id);
  if (!el) return;
  const start = performance.now();
  (function update(now) {
    const p = Math.min((now - start) / dur, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(from + (to - from) * ease) + suffix;
    if (p < 1) requestAnimationFrame(update);
  })(performance.now());
}

// Go to generator from welcome modal
const goToGen = document.getElementById('goToGenerator');
if (goToGen) goToGen.addEventListener('click', () => {
  closeAllModals();
  const gen = document.getElementById('generator');
  if (gen) { setTimeout(() => gen.scrollIntoView({ behavior: 'smooth' }), 100); }
  showToast('Account created! Start generating your first artwork.', 'success', 4000);
});

// ═══════════════════════════════════════
// AI GENERATOR — SMART PROMPT MAPPING
// ═══════════════════════════════════════
let selectedStyle = 'Realistic';
let isGenerating  = false;
let currentCategory = null;
let lastPrompt = '';

// Style pills
document.querySelectorAll('.style-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('.style-pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    selectedStyle = pill.dataset.style;
  });
});

// Suggestion pills
document.querySelectorAll('.sug-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    const inp = document.getElementById('promptInput');
    if (inp) { inp.value = pill.dataset.prompt; inp.focus(); analyzePrompt(pill.dataset.prompt); }
  });
});

// Live prompt analysis
const promptInput = document.getElementById('promptInput');
if (promptInput) {
  promptInput.addEventListener('input', () => analyzePrompt(promptInput.value));
  promptInput.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) startGeneration(); });
}

function analyzePrompt(text) {
  const cat = detectCategory(text);
  const indicator = document.getElementById('categoryIndicator');
  const catName   = document.getElementById('catName');
  if (indicator && catName) {
    if (cat && text.trim().length > 3) {
      catName.textContent = PROMPT_CATEGORIES[cat].label;
      indicator.style.display = 'flex';
    } else {
      indicator.style.display = 'none';
    }
  }
}

// Loading messages per category
const LOADING_MSGS = [
  'Analyzing your prompt…',
  'Identifying visual elements…',
  'Applying style parameters…',
  'Rendering details…',
  'Finalizing your artwork…'
];

function startGeneration() {
  if (isGenerating) return;
  const prompt = promptInput ? promptInput.value.trim() : '';
  if (!prompt) { showToast('Please enter a prompt first!', 'error'); if (promptInput) { promptInput.focus(); promptInput.style.borderColor = '#ef4444'; setTimeout(() => promptInput.style.borderColor = '', 1500); } return; }
  
  const count = parseInt(document.getElementById('countSelect')?.value || '1');
  lastPrompt = prompt;
  currentCategory = detectCategory(prompt) || 'abstract'; // fallback
  isGenerating = true;
  
  // UI: show loading
  const genIdle    = document.getElementById('genIdle');
  const genLoading = document.getElementById('genLoading');
  const genResults = document.getElementById('genResults');
  const btnIdle    = document.querySelector('.gen-btn-idle');
  const btnLoading = document.querySelector('.gen-btn-loading');
  const lbFill     = document.getElementById('lbFill');
  const loadingMsg = document.getElementById('loadingMsg');
  const genBtn     = document.getElementById('generateBtn');

  if (genIdle)    genIdle.style.display    = 'none';
  if (genResults) genResults.style.display = 'none';
  if (genLoading) genLoading.style.display = 'flex';
  if (btnIdle)    btnIdle.style.display    = 'none';
  if (btnLoading) btnLoading.style.display = 'flex';
  if (genBtn)     genBtn.disabled = true;
  if (lbFill)     lbFill.style.width = '0%';

  // Animate loading progress & messages
  let msgIdx = 0;
  if (loadingMsg) loadingMsg.textContent = LOADING_MSGS[0];
  const msgInterval = setInterval(() => {
    msgIdx = Math.min(msgIdx + 1, LOADING_MSGS.length - 1);
    if (loadingMsg) loadingMsg.textContent = LOADING_MSGS[msgIdx];
  }, 600);

  let progress = 0;
  const progressInterval = setInterval(() => {
    progress = Math.min(progress + Math.random() * 12, 92);
    if (lbFill) lbFill.style.width = progress + '%';
  }, 200);

  // Simulate render time (2–3.5s)
  const renderTime = 2000 + Math.random() * 1500;
  setTimeout(() => {
    clearInterval(msgInterval);
    clearInterval(progressInterval);
    if (lbFill) lbFill.style.width = '100%';
    if (loadingMsg) loadingMsg.textContent = 'Done!';

    setTimeout(() => {
      showGenerationResults(count, currentCategory, prompt);
      if (genLoading) genLoading.style.display = 'none';
      if (btnIdle)    btnIdle.style.display    = 'flex';
      if (btnLoading) btnLoading.style.display = 'none';
      if (genBtn)     genBtn.disabled = false;
      isGenerating = false;
      showToast('Image Generated Successfully! ✨', 'success');
    }, 300);
  }, renderTime);
}

function showGenerationResults(count, category, prompt) {
  const genResults = document.getElementById('genResults');
  const resultsGrid = document.getElementById('resultsGrid');
  if (!genResults || !resultsGrid) return;

  const images = getImagesForCategory(category, count);
  resultsGrid.innerHTML = '';
  resultsGrid.className = 'results-grid' + (count === 1 ? ' single' : '');

  images.forEach((img, i) => {
    const item = document.createElement('div');
    item.className = 'result-item';
    item.innerHTML = `
      <img src="${img.url}" alt="Generated AI Art" loading="lazy"/>
      <div class="result-item-overlay">
        <button class="result-item-dl" data-url="${img.url}" data-prompt="${prompt.substring(0,40)}">
          <i class="ri-download-2-line"></i> Download
        </button>
      </div>`;
    // Fade in with stagger
    item.style.opacity = '0';
    item.style.transform = 'scale(0.95)';
    item.style.transition = `opacity .5s ${i * 100}ms, transform .5s ${i * 100}ms`;
    resultsGrid.appendChild(item);
    requestAnimationFrame(() => { setTimeout(() => { item.style.opacity = '1'; item.style.transform = 'scale(1)'; }, 50 + i * 80); });

    // Individual download
    item.querySelector('.result-item-dl').addEventListener('click', (e) => {
      e.stopPropagation();
      downloadImage(img.url, selectedStyle);
    });
  });

  genResults.style.display = 'flex';
}

// Generate button
const generateBtn = document.getElementById('generateBtn');
if (generateBtn) generateBtn.addEventListener('click', startGeneration);

// Regenerate
const regenBtn = document.getElementById('regenBtn');
if (regenBtn) regenBtn.addEventListener('click', () => {
  if (promptInput && promptInput.value.trim()) startGeneration();
  else showToast('Please enter a prompt first!', 'error');
});

// Download All
const downloadAllBtn = document.getElementById('downloadAllBtn');
if (downloadAllBtn) downloadAllBtn.addEventListener('click', () => {
  const imgs = document.querySelectorAll('.result-item img');
  if (!imgs.length) return;
  imgs.forEach((img, i) => {
    setTimeout(() => downloadImage(img.src, selectedStyle, i), i * 300);
  });
  showToast(`Downloading ${imgs.length} image${imgs.length > 1 ? 's' : ''}...`, 'download');
});

function downloadImage(url, style, idx = 0) {
  const a = document.createElement('a');
  a.href = url;
  a.download = `neuralcanvas-${style.toLowerCase()}-${Date.now()}-${idx}.jpg`;
  a.target = '_blank';
  a.rel = 'noopener';
  a.click();
  showToast('Download Started! 📥', 'download');
}

// ═══════════════════════════════════════
// PRICING TOGGLE
// ═══════════════════════════════════════
const pricingToggle = document.getElementById('pricingToggle');
if (pricingToggle) {
  let isAnnual = false;
  pricingToggle.addEventListener('click', () => {
    isAnnual = !isAnnual;
    pricingToggle.classList.toggle('on', isAnnual);
    document.getElementById('ptMonthly')?.classList.toggle('active', !isAnnual);
    document.getElementById('ptAnnual')?.classList.toggle('active', isAnnual);
    document.querySelectorAll('.pc-num').forEach(el => {
      const from = parseInt(el.textContent);
      const to   = isAnnual ? parseInt(el.dataset.a) : parseInt(el.dataset.m);
      animateNum(el, from, to, 450);
    });
  });
}
function animateNum(el, from, to, dur) {
  const start = performance.now();
  (function update(now) {
    const p = Math.min((now - start) / dur, 1);
    el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(update);
  })(performance.now());
}

// ═══════════════════════════════════════
// RIPPLE EFFECT
// ═══════════════════════════════════════
document.querySelectorAll('.btn-hero-primary,.btn-form-submit,.btn-generate,.btn-pc-pro').forEach(btn => {
  btn.addEventListener('click', function(e) {
    const r = this.getBoundingClientRect();
    const rip = document.createElement('span');
    rip.style.cssText = `position:absolute;left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;width:0;height:0;background:rgba(255,255,255,.25);border-radius:50%;transform:translate(-50%,-50%);animation:rippleA .65s ease-out forwards;pointer-events:none;z-index:10`;
    this.appendChild(rip);
    setTimeout(() => rip.remove(), 700);
  });
});
const ripSt = document.createElement('style');
ripSt.textContent = '@keyframes rippleA{to{width:300px;height:300px;opacity:0}}';
document.head.appendChild(ripSt);

// ═══════════════════════════════════════
// 3D TILT EFFECT on cards
// ═══════════════════════════════════════
document.querySelectorAll('.feature-card,.pricing-card,.testi-card,.hiw-step').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width  - .5) * 6;
    const y = ((e.clientY - r.top)  / r.height - .5) * 6;
    card.style.transform = `perspective(800px) rotateX(${-y}deg) rotateY(${x}deg) translateY(-4px)`;
  });
  card.addEventListener('mouseleave', () => { card.style.transform = ''; card.style.transition = 'transform .4s ease,border-color .3s,box-shadow .3s'; });
  card.addEventListener('mouseenter', () => { card.style.transition = 'transform .1s,border-color .3s,box-shadow .3s'; });
});

// ═══════════════════════════════════════
// FOOTER INFO PAGES
// ═══════════════════════════════════════
const PAGES = {
  about: {
    tag: 'Company',
    title: 'About NeuralCanvas',
    articles: [
      { h: 'Our Mission', p: 'NeuralCanvas was founded in 2023 with a single mission: to democratize visual creativity. We believe everyone deserves access to professional-quality art creation tools, regardless of artistic background.' },
      { h: 'The Technology', p: 'We run state-of-the-art diffusion models on a globally distributed GPU cluster, fine-tuned across 50+ artistic styles and trained on ethically-licensed visual datasets.' },
      { h: 'The Team', p: 'We\'re a team of 42 engineers, designers, and AI researchers based in San Francisco, Amsterdam, and Singapore — united by a passion for making creativity accessible to everyone.' }
    ]
  },
  blog: {
    tag: 'Resources',
    title: 'NeuralCanvas Blog',
    articles: [
      { h: 'How to Write Better AI Art Prompts', p: 'Master the art of prompt engineering. Learn how specificity, style keywords, and mood descriptors transform your results dramatically.', meta: 'Apr 12, 2025 · 6 min read' },
      { h: 'Behind the Model: How NeuralCanvas Understands Context', p: 'A deep dive into our NLP pipeline — how we map "girl in neon city" to the exact right visual elements without keyword stuffing.', meta: 'Mar 28, 2025 · 9 min read' },
      { h: 'Top 10 Art Styles Trending in 2025', p: 'From biopunk to solarpunk, we break down the styles dominating AI-generated art communities this year.', meta: 'Mar 15, 2025 · 5 min read' }
    ]
  },
  docs: {
    tag: 'Resources',
    title: 'Documentation',
    articles: [
      { h: 'Getting Started', p: 'Create your account, generate your first image, and explore the full style library in under 5 minutes. Follow our quickstart guide.' },
      { h: 'API Reference', p: 'Integrate NeuralCanvas into your applications with our RESTful API. Supports JSON payloads, webhook callbacks, and batch generation endpoints.' },
      { h: 'Prompt Engineering Guide', p: 'Our comprehensive reference for crafting effective prompts — including category keywords, style modifiers, and negative prompts.' }
    ]
  },
  guides: {
    tag: 'Resources',
    title: 'Prompt Guide',
    articles: [
      { h: 'Category Keywords', p: 'Use specific nouns: "girl", "forest", "city", "anime", "car", "lion". Our AI maps these to curated image databases automatically.' },
      { h: 'Style Modifiers', p: 'Add "golden hour", "neon-lit", "misty", "dramatic lighting" to guide mood. Combine with art style selection for maximum control.' },
      { h: 'Negative Prompts (Pro)', p: 'Exclude unwanted elements. E.g. type "dark shadows" in the negative prompt field to keep your image bright and clear.' }
    ]
  },
  careers: {
    tag: 'Company',
    title: 'Join Our Team',
    articles: [
      { h: 'Senior ML Engineer', p: 'Help us improve our diffusion models and category detection system. 5+ years experience with PyTorch or JAX required.', meta: 'San Francisco · Full-time · Remote-friendly' },
      { h: 'Full-Stack Developer', p: 'Build the next generation of NeuralCanvas studio features. React, Node.js, and a passion for creator tools.', meta: 'Remote · Full-time' },
      { h: 'AI Product Designer', p: 'Design intuitive interfaces that make powerful AI tools feel simple and magical.', meta: 'Amsterdam or Remote · Full-time' }
    ]
  },
  privacy: {
    tag: 'Legal',
    title: 'Privacy Policy',
    articles: [
      { h: 'Data We Collect', p: 'We collect account information (name, email), usage data (prompts, generations), and billing information. We do not collect or store your payment card details.' },
      { h: 'How We Use Your Data', p: 'Your prompts are used only to generate images for you. We never use your prompts or generated images to train our models without explicit opt-in consent.' },
      { h: 'Your Rights', p: 'You can request data export, deletion, or correction at any time via your account settings or by emailing privacy@neuralcanvas.ai.' }
    ]
  },
  terms: {
    tag: 'Legal',
    title: 'Terms of Service',
    articles: [
      { h: 'Acceptable Use', p: 'NeuralCanvas may only be used to generate lawful, non-harmful content. Generating content that violates our community standards results in immediate account termination.' },
      { h: 'Intellectual Property', p: 'You own the images you generate. Free plan images include personal use license. Pro and Creator plans include full commercial license.' },
      { h: 'Service Availability', p: 'We target 99.9% uptime. Scheduled maintenance is communicated 48 hours in advance via email and our status page.' }
    ]
  },
  api: {
    tag: 'Product',
    title: 'API Access',
    articles: [
      { h: 'REST API', p: 'Our REST API lets you generate images programmatically with full control over prompt, style, dimensions, and quality. Available on Creator plan.' },
      { h: 'Endpoints', p: 'POST /v1/generate — generate an image. GET /v1/styles — list available styles. GET /v1/status/{id} — check generation status.' },
      { h: 'Rate Limits', p: 'Creator plan: 100 requests/minute. Enterprise: custom limits. Contact api@neuralcanvas.ai for higher rate limits.' }
    ]
  },
  changelog: {
    tag: 'Resources',
    title: 'Changelog',
    articles: [
      { h: 'v2.4.0 — April 2025', p: 'Smart category detection now supports 10 categories. 4K Ultra generation time reduced by 35%. New Watercolor and Surreal styles added.', meta: 'Latest release' },
      { h: 'v2.3.0 — March 2025', p: 'Batch generation (up to 4 images per prompt). Improved anime and fantasy style accuracy. Dark mode UI refresh.', meta: 'Mar 3, 2025' },
      { h: 'v2.2.0 — February 2025', p: 'API launched for Creator plan users. Community gallery with 2M+ artworks. Lightbox viewer for gallery.', meta: 'Feb 14, 2025' }
    ]
  },
  status: {
    tag: 'Resources',
    title: 'System Status',
    articles: [
      { h: '✅ AI Generation Engine', p: 'All systems operational. Average generation time: 7.2 seconds.', meta: 'Last checked: just now' },
      { h: '✅ Image Storage & CDN', p: 'All systems operational. 99.99% uptime last 30 days.', meta: 'Last checked: just now' },
      { h: '✅ API', p: 'All systems operational. P99 latency: 340ms.', meta: 'Last checked: just now' }
    ]
  },
  press: {
    tag: 'Company',
    title: 'Press & Media',
    articles: [
      { h: 'Press Kit', p: 'Download our brand assets, logos, product screenshots, and executive bios for media use. Available in SVG and PNG formats.' },
      { h: 'Recent Coverage', p: '"NeuralCanvas is the most accurate AI art generator we\'ve tested — prompts actually match results." — TechCrunch, Feb 2025' },
      { h: 'Contact Press Team', p: 'Reach our PR team at press@neuralcanvas.ai for interviews, product demos, and media inquiries.' }
    ]
  }
};

document.querySelectorAll('.footer-link[data-page],.fc-link[data-page]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const page = link.dataset.page;
    const data = PAGES[page];
    if (!data) return;
    const content = document.getElementById('infoContent');
    if (!content) return;
    content.innerHTML = `
      <span class="info-tag">${data.tag}</span>
      <h2>${data.title}</h2>
      <div class="info-article">
        ${data.articles.map(a => `
          <div class="info-article-item">
            <h3>${a.h}</h3>
            <p>${a.p}</p>
            ${a.meta ? `<div class="ia-meta">${a.meta}</div>` : ''}
          </div>`).join('')}
      </div>`;
    openModal('infoModal');
  });
});

// ═══════════════════════════════════════
// GALLERY PAGE — Full Implementation
// ═══════════════════════════════════════
const galleryMasonry = document.getElementById('galleryMasonry');
if (galleryMasonry) {
  // Gallery data: 40 items with accurate categories
  const GALLERY_DATA = [
    { cat:'portrait', title:'The Wanderer', prompt:'Hyperrealistic portrait of an explorer in golden hour light', style:'Realistic', seeds:['gp1','gp2','gp3'] },
    { cat:'nature', title:'Misty Rainforest', prompt:'Dense tropical rainforest with ethereal morning mist', style:'Watercolor', seeds:['gn1','gn2'] },
    { cat:'cyberpunk', title:'Neon City Dreamscape', prompt:'Sprawling cyberpunk megacity at midnight, holographic ads', style:'Cyberpunk', seeds:['gc1','gc2'] },
    { cat:'anime', title:'Spirit of the Forest', prompt:'Anime girl in ancient moss-covered temple, glowing spirits', style:'Anime', seeds:['ga1','ga2'] },
    { cat:'abstract', title:'Quantum Bloom', prompt:'Abstract fractal explosion, iridescent quantum foam', style:'Surreal', seeds:['gab1','gab2'] },
    { cat:'fantasy', title:'Celestial Dragon', prompt:'Ancient dragon woven from starlight, crystal mountain perch', style:'Fantasy', seeds:['gf1','gf2'] },
    { cat:'portrait', title:'Cyber Warrior', prompt:'Female cyber warrior with glowing implants, neon ambience', style:'Cyberpunk', seeds:['gpw1','gpw2'] },
    { cat:'nature', title:'Aurora Valley', prompt:'Northern lights over snow-covered pine valley at night', style:'Realistic', seeds:['gnv1','gnv2'] },
    { cat:'animals', title:'Cosmic Wolf', prompt:'Majestic wolf howling at a galaxy-filled night sky', style:'Fantasy', seeds:['ganw1','ganw2'] },
    { cat:'cyberpunk', title:'Chrome Samurai', prompt:'Futuristic samurai chrome armor, neon katana, rain alley', style:'Cyberpunk', seeds:['gcs1','gcs2'] },
    { cat:'anime', title:'Sakura Storm', prompt:'Anime princess in violent cherry blossom storm, temples', style:'Anime', seeds:['gas1','gas2'] },
    { cat:'fantasy', title:'Abyss Palace', prompt:'Bioluminescent underwater palace, sea creatures, deep blue', style:'Fantasy', seeds:['gfap1','gfap2'] },
    { cat:'portrait', title:'Golden Oracle', prompt:'Mysterious woman with golden face paint and flowing robes', style:'Realistic', seeds:['gpgo1','gpgo2'] },
    { cat:'abstract', title:'Neural Bloom', prompt:'Abstract neural network as vibrant living organism', style:'Surreal', seeds:['gabn1','gabn2'] },
    { cat:'nature', title:'Thunder Peaks', prompt:'Dramatic storm clouds over mountain peaks at golden hour', style:'Realistic', seeds:['gntp1','gntp2'] },
    { cat:'cyberpunk', title:'Holo District', prompt:'Holographic district with AR overlays, crowds, rain', style:'Cyberpunk', seeds:['gchd1','gchd2'] },
    { cat:'anime', title:'Mecha Pilot', prompt:'Anime mecha pilot in cockpit, battle-ready, neon instruments', style:'Anime', seeds:['gamp1','gamp2'] },
    { cat:'fantasy', title:'Phoenix Rising', prompt:'Mythical phoenix ascending from volcanic crater at dawn', style:'Fantasy', seeds:['gfpr1','gfpr2'] },
    { cat:'portrait', title:'The Alchemist', prompt:'Aged alchemist surrounded by mystical bottles and candles', style:'Watercolor', seeds:['gpta1','gpta2'] },
    { cat:'animals', title:'Arctic Fox Glow', prompt:'Arctic fox in snow field under aurora borealis glow', style:'Realistic', seeds:['ganaf1','ganaf2'] },
    { cat:'nature', title:'Desert Bloom', prompt:'Impossible desert bloom after rain, colors explosion', style:'Watercolor', seeds:['gndb1','gndb2'] },
    { cat:'cyberpunk', title:'Drone Market', prompt:'Crowded drone delivery market, neon signs, aerial view', style:'Cyberpunk', seeds:['gcdm1','gcdm2'] },
    { cat:'anime', title:'Rainy Window', prompt:'Anime girl at rainy window, city lights, autumn mood', style:'Anime', seeds:['garw1','garw2'] },
    { cat:'fantasy', title:'Treant Guardian', prompt:'Ancient tree spirit guardian protecting enchanted forest', style:'Fantasy', seeds:['gftg1','gftg2'] },
    { cat:'portrait', title:'Fire Dancer', prompt:'Flamenco dancer surrounded by swirling fire, dramatic pose', style:'Realistic', seeds:['gpfd1','gpfd2'] },
    { cat:'abstract', title:'Time Fracture', prompt:'Abstract time fracture, clock elements dissolved into cosmos', style:'Surreal', seeds:['gatf1','gatf2'] },
    { cat:'nature', title:'Floating Islands', prompt:'Impossible floating islands with waterfalls into sky', style:'Fantasy', seeds:['gnfi1','gnfi2'] },
    { cat:'animals', title:'Tiger Spirit', prompt:'White tiger with ethereal spirit energy in bamboo forest', style:'Fantasy', seeds:['gants1','gants2'] },
    { cat:'cyberpunk', title:'Neural Interface', prompt:'Close-up of neural interface implant, glowing circuits', style:'Cyberpunk', seeds:['gcni1','gcni2'] },
    { cat:'anime', title:'Space Cadet', prompt:'Anime astronaut floating in colorful nebula, wonder expression', style:'Anime', seeds:['gasc1','gasc2'] },
    { cat:'portrait', title:'Storm Caller', prompt:'Weather shaman raising hands to storm clouds, epic scale', style:'Fantasy', seeds:['gpsc1','gpsc2'] },
    { cat:'fantasy', title:'Moonlit Ruins', prompt:'Ancient moonlit ruins reclaimed by nature, mystical fog', style:'Fantasy', seeds:['gfmr1','gfmr2'] },
    { cat:'nature', title:'Mangrove Dusk', prompt:'Golden mangrove forest at dusk, reflections on water', style:'Realistic', seeds:['gnmd1','gnmd2'] },
    { cat:'animals', title:'Dragon Keeper', prompt:'Dragon keeper bonding with juvenile dragon at mountain top', style:'Fantasy', seeds:['gandk1','gandk2'] },
    { cat:'abstract', title:'Chromatic Void', prompt:'Swirling chromatic void consuming geometric light structures', style:'Surreal', seeds:['gacv1','gacv2'] },
    { cat:'cyberpunk', title:'Ghost Protocol', prompt:'Stealth operative with cloaking device in server room', style:'Cyberpunk', seeds:['gcgp1','gcgp2'] },
    { cat:'anime', title:'Cherry Blossom Duel', prompt:'Two anime warriors duel under cherry blossom canopy', style:'Anime', seeds:['gacbd1','gacbd2'] },
    { cat:'portrait', title:'Deep Blue', prompt:'Freediver silhouette descending into deep ocean with bioluminescence', style:'Realistic', seeds:['gpdb1','gpdb2'] },
    { cat:'nature', title:'Lava and Ice', prompt:'Dramatic contrast where lava flow meets glacial ice', style:'Realistic', seeds:['gnli1','gnli2'] },
    { cat:'fantasy', title:'City of Clouds', prompt:'Floating cloud city with crystal towers and rainbow bridges', style:'Fantasy', seeds:['gfcc1','gfcc2'] }
  ];

  let currentFilter = 'all';
  let currentSearch = '';
  let displayCount  = 20;
  let lightboxCurrent = 0;
  let visibleItems = [];

  function renderGallery() {
    const filtered = GALLERY_DATA.filter(item => {
      const catMatch = currentFilter === 'all' || item.cat === currentFilter;
      const searchMatch = !currentSearch || item.title.toLowerCase().includes(currentSearch) || item.prompt.toLowerCase().includes(currentSearch) || item.cat.includes(currentSearch);
      return catMatch && searchMatch;
    });
    visibleItems = filtered.slice(0, displayCount);
    const countEl = document.getElementById('galleryCount');
    if (countEl) countEl.textContent = `Showing ${visibleItems.length} of ${filtered.length} artworks`;

    galleryMasonry.innerHTML = '';
    visibleItems.forEach((item, idx) => {
      const seed = item.seeds[0] + '_' + (idx % 20);
      const heights = [300,380,440,350,420,360,480,320];
      const h = heights[idx % heights.length];
      const w = 400;
      const div = document.createElement('div');
      div.className = 'gallery-card reveal';
      div.setAttribute('data-idx', idx);
      div.innerHTML = `
        <img src="https://picsum.photos/seed/${seed}/${w}/${h}" alt="${item.title}" loading="lazy"/>
        <div class="gallery-card-overlay">
          <span class="gc-style">${item.style}</span>
          <div class="gc-title">${item.title}</div>
          <div class="gc-prompt">"${item.prompt}"</div>
          <div class="gc-actions">
            <button class="gc-btn" onclick="likeCard(this)"><i class="ri-heart-line"></i> ${Math.floor(Math.random() * 4000 + 500)}</button>
            <button class="gc-btn gc-btn-dl" onclick="downloadGalleryImg('https://picsum.photos/seed/${seed}/${w}/${h}','${item.title}')"><i class="ri-download-2-line"></i> HD</button>
          </div>
        </div>`;
      div.addEventListener('click', (e) => { if (!e.target.closest('.gc-btn')) openLightbox(idx, visibleItems, seed, w, h, item); });
      galleryMasonry.appendChild(div);
      // Reveal
      setTimeout(() => { const obs = new IntersectionObserver(en => { if(en[0].isIntersecting){div.classList.add('visible');obs.disconnect();} },{threshold:.05}); obs.observe(div); }, idx * 30);
    });

    // Load more button
    const loadMore = document.getElementById('loadMoreBtn');
    if (loadMore) loadMore.style.display = displayCount >= filtered.length ? 'none' : 'inline-flex';
  }

  // Load more
  const loadMoreBtn = document.getElementById('loadMoreBtn');
  if (loadMoreBtn) loadMoreBtn.addEventListener('click', () => { displayCount += 12; renderGallery(); showToast('More artworks loaded!', 'success'); });

  // Filter buttons
  document.querySelectorAll('.gf-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.gf-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.cat;
      displayCount = 20;
      renderGallery();
    });
  });

  // Search
  const searchInput = document.getElementById('gallerySearch');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      currentSearch = searchInput.value.toLowerCase().trim();
      displayCount = 20;
      renderGallery();
    });
  }

  // Sort
  const sortSelect = document.getElementById('gallerySort');
  if (sortSelect) sortSelect.addEventListener('change', () => { renderGallery(); showToast('Gallery sorted!', 'success'); });

  // Lightbox
  function openLightbox(idx, items, seed, w, h, item) {
    lightboxCurrent = idx;
    const overlay = document.getElementById('lightboxOverlay');
    const img     = document.getElementById('lightboxImg');
    const styleEl = document.getElementById('lightboxStyle');
    const promptEl= document.getElementById('lightboxPrompt');
    if (!overlay || !img) return;
    img.src = `https://picsum.photos/seed/${seed}/${w}/${h}`;
    if (styleEl)  styleEl.textContent  = item.style;
    if (promptEl) promptEl.textContent = '"' + item.prompt + '"';
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  const lightboxClose = document.getElementById('lightboxClose');
  if (lightboxClose) lightboxClose.addEventListener('click', () => {
    document.getElementById('lightboxOverlay')?.classList.remove('open');
    document.body.style.overflow = '';
  });
  document.getElementById('lightboxOverlay')?.addEventListener('click', e => {
    if (e.target === document.getElementById('lightboxOverlay')) {
      document.getElementById('lightboxOverlay').classList.remove('open');
      document.body.style.overflow = '';
    }
  });

  const lbDownload = document.getElementById('lbDownloadBtn');
  if (lbDownload) lbDownload.addEventListener('click', () => {
    const img = document.getElementById('lightboxImg');
    if (img) downloadImage(img.src, 'gallery');
  });

  const lbPrev = document.getElementById('lightboxPrev');
  const lbNext = document.getElementById('lightboxNext');
  if (lbPrev) lbPrev.addEventListener('click', () => {
    if (lightboxCurrent > 0) {
      lightboxCurrent--;
      const item = visibleItems[lightboxCurrent];
      const seed = item.seeds[0] + '_' + (lightboxCurrent % 20);
      openLightbox(lightboxCurrent, visibleItems, seed, 400, 500, item);
    }
  });
  if (lbNext) lbNext.addEventListener('click', () => {
    if (lightboxCurrent < visibleItems.length - 1) {
      lightboxCurrent++;
      const item = visibleItems[lightboxCurrent];
      const seed = item.seeds[0] + '_' + (lightboxCurrent % 20);
      openLightbox(lightboxCurrent, visibleItems, seed, 400, 500, item);
    }
  });
  document.addEventListener('keydown', e => {
    if (document.getElementById('lightboxOverlay')?.classList.contains('open')) {
      if (e.key === 'ArrowLeft' && lbPrev) lbPrev.click();
      if (e.key === 'ArrowRight' && lbNext) lbNext.click();
    }
  });

  renderGallery();
}

// Exposed global helpers (called from inline onclick)
window.likeCard = function(btn) {
  const icon = btn.querySelector('i');
  if (icon.className.includes('fill')) { icon.className = icon.className.replace('-fill','-line'); btn.style.color = ''; }
  else { icon.className = icon.className.replace('-line','-fill'); btn.style.color = '#ec4899'; showToast('Added to favorites!', 'success'); }
};
window.downloadGalleryImg = function(url, title) {
  downloadImage(url, title || 'gallery');
};

console.log('%c NeuralCanvas v2 ✦ AI Art Studio', 'color:#a855f7;font-size:18px;font-weight:bold');
console.log('%c Smart prompt mapping active · 10 categories · Full interactive UI', 'color:#ec4899;font-size:12px');