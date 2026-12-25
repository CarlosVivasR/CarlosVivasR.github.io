// ─── Highlight active nav link on scroll ───────────────────────
const sections = document.querySelectorAll('section[id], header[id]');
const navLinks = document.querySelectorAll('nav ul a');
// Only in-page links take part; links to other pages (e.g. Football) keep their own state
const hashLinks = document.querySelectorAll('nav ul a[href^="#"]');

const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      hashLinks.forEach(link => {
        link.classList.toggle(
          'active',
          link.getAttribute('href') === `#${entry.target.id}`
        );
      });
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });

sections.forEach(s => navObserver.observe(s));

// ─── Mobile hamburger menu ─────────────────────────────────────
const toggle = document.querySelector('.nav-toggle');
const navUl = document.querySelector('nav ul');

if (toggle) {
  toggle.addEventListener('click', () => {
    navUl.classList.toggle('open');
  });

  // Close menu when a link is clicked
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navUl.classList.remove('open');
    });
  });
}

// Animations handled via CSS @keyframes — no JS needed

// ─── Congress viewer: dates on top, photo and badge below ──────
(() => {
  const cv = document.querySelector('.cv');
  if (!cv) return;
  const tabs = [...cv.querySelectorAll('.cv-tab')];
  const panels = [...cv.querySelectorAll('.cv-panel')];
  const fill = cv.querySelector('.cv-line i');
  const stage = cv.querySelector('.cv-stage');
  const [prev, next] = cv.querySelectorAll('.cv-arrow');
  const last = tabs.length - 1;
  let now = last, timer = null, touched = false;
  cv.classList.add('on');

  const show = (i) => {
    now = Math.max(0, Math.min(last, i));
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === now); t.tabIndex = k === now ? 0 : -1; });
    panels.forEach((p, k) => p.classList.toggle('is-on', k === now));
    fill.style.width = `${(now / last) * 100}%`;
    prev.disabled = now === 0; next.disabled = now === last;
  };
  const stop = () => { clearInterval(timer); timer = null; };
  const go = (i) => { touched = true; stop(); show(i); };

  tabs.forEach((t, k) => {
    t.addEventListener('click', () => go(k));
    t.addEventListener('keydown', (e) => {
      const to = { ArrowRight: now + 1, ArrowLeft: now - 1, Home: 0, End: last }[e.key];
      if (to === undefined) return;
      e.preventDefault(); go(to); tabs[now].focus();
    });
  });
  prev.addEventListener('click', () => go(now - 1));
  next.addEventListener('click', () => go(now + 1));

  let x0 = null, y0 = null;
  stage.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) go(now + (dx < 0 ? 1 : -1));
  }, { passive: true });

  const size = () => {
    const f = panels[0].querySelector('.cv-photo');
    stage.style.setProperty('--ph', `${f.offsetHeight}px`); stage.style.setProperty('--pw', `${f.offsetWidth}px`);
  };
  new ResizeObserver(size).observe(stage); size(); show(last);

  // Runs once through the dates the first time it is seen, and stops at the latest
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const seen = new IntersectionObserver((es) => {
    if (!es.some(e => e.isIntersecting)) return;
    seen.disconnect();
    const ready = Promise.all([...cv.querySelectorAll('img')].map(i => i.decode().catch(() => {})));
    Promise.race([ready, new Promise(r => setTimeout(r, 2500))]).then(() => {
      if (touched) return;
      show(0);
      timer = setInterval(() => { show(now + 1); if (now === last) stop(); }, 650);
    });
  }, { threshold: 0.6 });
  seen.observe(cv.querySelector('.cv-tabs'));
})();
