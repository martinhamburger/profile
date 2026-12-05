// Animate local directory navigation with a consistent easing curve.
(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = null;
  const stop = () => {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
  };
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const hash = link.getAttribute('href');
    if (hash.length < 2) return;
    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) return;
    event.preventDefault();
    stop();
    const start = window.scrollY;
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const maximum = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    const destination = Math.min(maximum, Math.max(0, start + target.getBoundingClientRect().top - margin));
    history.pushState(null, '', hash);
    if (reducedMotion.matches) {
      window.scrollTo({ top: destination, behavior: 'instant' });
      return;
    }
    const began = performance.now();
    const animate = (now) => {
      const progress = Math.min(1, (now - began) / 400);
      const eased = progress < .5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
      window.scrollTo({ top: start + (destination - start) * eased, behavior: 'instant' });
      frame = progress < 1 ? requestAnimationFrame(animate) : null;
    };
    frame = requestAnimationFrame(animate);
  });
  window.addEventListener('wheel', stop, { passive: true });
  window.addEventListener('touchstart', stop, { passive: true });
  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) stop();
  });
})();

// Keep the directory aligned with the section currently being read.
(() => {
  const links = [...document.querySelectorAll('nav a[href^="#"]')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1))).filter(Boolean);
  if (!sections.length) return;
  const activate = id => links.forEach(link => {
    if (link.hash === '#' + id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  let pending = false;
  const update = () => {
    pending = false;
    const marker = innerHeight * .3;
    let current = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= marker) current = section;
    }
    const root = document.scrollingElement;
    if (root.scrollHeight > root.clientHeight && root.scrollTop + root.clientHeight >= root.scrollHeight - 2) current = sections[sections.length - 1];
    activate(current.id);
  };
  const schedule = () => {
    if (!pending) { pending = true; requestAnimationFrame(update); }
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  update();
})();
