document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('header');
  const menuToggle = document.getElementById('menuToggle');
  const nav = document.getElementById('nav');

  // --- Header scroll state ---
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // --- Mobile menu ---
  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('active');
      menuToggle.classList.toggle('active', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('active');
        menuToggle.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
  }

  // --- Smooth scroll for anchor links ---
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const id = anchor.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // --- Scroll reveal ---
  // Stagger per-section: siblings that share a parent get cascading delay,
  // elements in different sections each start fresh.
  if ('IntersectionObserver' in window) {
    const revealEls = document.querySelectorAll('[data-reveal]');

    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const delay = Number(entry.target.dataset.revealDelay) || 0;
        setTimeout(() => entry.target.classList.add('revealed'), delay);
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    // Assign stagger only to sibling groups (e.g. service cards)
    revealEls.forEach(el => {
      // Siblings with data-reveal inside the same parent get incremental delay
      const parent = el.parentElement;
      const siblings = Array.from(parent.querySelectorAll(':scope > [data-reveal]'));
      const idx = siblings.indexOf(el);
      el.dataset.revealDelay = idx >= 0 ? idx * 80 : 0;
      revealObserver.observe(el);
    });
  } else {
    document.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('revealed'));
  }

  // --- Animated counters ---
  if ('IntersectionObserver' in window) {
    const counterEls = document.querySelectorAll('[data-count]');

    const counterObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      });
    }, { threshold: 0.5 });

    counterEls.forEach(el => counterObserver.observe(el));
  }

  function animateCounter(el) {
    const target = parseInt(el.dataset.count, 10);
    if (isNaN(target)) return;

    // Scale duration to target value — small numbers animate faster
    const duration = Math.max(600, Math.min(target * 30, 1600));
    const start = performance.now();

    const easeOut = t => 1 - Math.pow(1 - t, 3);

    const tick = now => {
      const progress = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(easeOut(progress) * target);
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = target;
      }
    };

    requestAnimationFrame(tick);
  }

  // --- Form handling ---
  const form = document.getElementById('contactForm');
  if (form) {
    const submitBtn = form.querySelector('button[type="submit"]');
    const btnText = submitBtn?.querySelector('.btn-text');
    const btnIcon = submitBtn?.querySelector('.btn-icon');

    form.addEventListener('submit', e => {
      const fields = form.querySelectorAll('input[required], textarea[required]');
      let valid = true;

      fields.forEach(field => {
        const empty = !field.value.trim();
        field.classList.toggle('field-error', empty);
        if (empty) {
          valid = false;
          field.addEventListener('input', () => field.classList.remove('field-error'), { once: true });
        }
      });

      if (!valid) {
        e.preventDefault();
        form.querySelector('.field-error')?.focus();
        return;
      }

      if (btnText) btnText.textContent = 'Надсилаємо…';
      if (btnIcon) btnIcon.style.display = 'none';
      if (submitBtn) submitBtn.disabled = true;
    });
  }

  // --- Copyright year ---
  const yearEl = document.getElementById('copy-year');
  if (yearEl) {
    const current = new Date().getFullYear();
    yearEl.textContent = current > 2025 ? `2025–${current}` : '2025';
  }

  // --- Hero terminal animation ---
  initTerminal();
});

function initTerminal() {
  const output = document.getElementById('terminalOutput');
  if (!output) return;

  // Three cycling deploy sequences
  const sequences = [
    [
      { k: 'cmd',  t: 'git clone studiakodu/new-project' },
      { k: 'out',  t: "  Cloning into 'new-project'..." },
      { k: 'out',  t: '  Resolving deltas: 100%' },
      { k: 'ok',   t: '  Done. Repository ready.' },
    ],
    [
      { k: 'cmd',  t: 'npm run test' },
      { k: 'out',  t: '  Running test suites...' },
      { k: 'ok',   t: '  47 passed, 0 failed' },
      { k: 'ok',   t: '  Coverage: 94%' },
    ],
    [
      { k: 'cmd',  t: 'npm run deploy -- --prod' },
      { k: 'out',  t: '  Compiling TypeScript...' },
      { k: 'out',  t: '  Bundle ready: 284 kB' },
      { k: 'ok',   t: '  Tests: 47/47 ✓' },
      { k: 'ok',   t: '  Deployed in 11.4s ✓' },
      { k: 'url',  t: '  → your-project.com' },
    ],
  ];

  let seqIdx = 0;

  const sleep = ms => new Promise(r => setTimeout(r, ms));

  async function typeText(el, text) {
    const textSpan = el.querySelector('.tl-typed');
    const cursor   = el.querySelector('.tl-cursor');
    for (let i = 0; i < text.length; i++) {
      textSpan.textContent += text[i];
      await sleep(28 + Math.random() * 22); // slight jitter for realism
    }
    cursor.remove();
  }

  async function appendLine(line) {
    const div = document.createElement('div');
    div.className = `tl tl-${line.k}`;

    if (line.k === 'cmd') {
      div.innerHTML = '<span class="tl-prompt">$ </span>'
        + '<span class="tl-typed"></span>'
        + '<span class="tl-cursor"></span>';
      output.appendChild(div);
      await typeText(div, line.t);
      await sleep(220);
    } else {
      div.textContent = line.t;
      div.style.cssText = 'opacity:0;transform:translateX(-6px)';
      output.appendChild(div);
      await sleep(60);
      div.style.transition = 'opacity .35s ease, transform .35s ease';
      div.style.opacity = '1';
      div.style.transform = 'none';
      await sleep(320);
    }
  }

  async function runLoop() {
    while (true) {
      // Clear, but keep placeholder style height
      output.innerHTML = '';
      const seq = sequences[seqIdx % sequences.length];
      seqIdx++;

      for (const line of seq) {
        await appendLine(line);
        await sleep(line.k === 'cmd' ? 180 : 120);
      }

      // Hold the finished output for a moment
      await sleep(3200);

      // Fade out entire block
      output.style.transition = 'opacity .4s ease';
      output.style.opacity = '0';
      await sleep(450);
      output.style.opacity = '1';
    }
  }

  // Small delay so reveal animation finishes first
  setTimeout(runLoop, 800);
}
