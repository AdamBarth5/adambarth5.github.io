// Game site behaviour (loaded with defer). Moved out of the page so the Content-Security-Policy can allow 'self' only.
(() => {
  // Gameplay clip: plays muted while on screen, with a visible pause. It stays on its poster under reduced motion
  // or when the visitor asked to save data.
  const clip = document.getElementById('clip');
  const toggle = document.getElementById('clip-toggle');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = still || navigator.connection?.saveData === true;
  if (clip && toggle) {
    const label = () => { toggle.textContent = paused ? 'Play' : 'Pause'; };
    toggle.hidden = false;
    label();
    toggle.addEventListener('click', () => {
      paused = !paused;
      if (paused) clip.pause(); else clip.play().catch(() => {});
      label();
    });
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !paused) clip.play().catch(() => {}); else clip.pause();
    }, { threshold: 0.15 }).observe(clip);
  }

  // Jersey rail: arrow buttons for mouse users (touch and keyboard scroll it directly); each arrow says when it is at an end.
  const rail = document.getElementById('rail');
  const btns = document.querySelector('.rail-btns');
  if (rail && btns) {
    const [prev, next] = btns.querySelectorAll('[data-dir]');
    const sync = () => {
      const max = rail.scrollWidth - rail.clientWidth - 1;
      prev.setAttribute('aria-disabled', String(rail.scrollLeft <= 1));
      next.setAttribute('aria-disabled', String(rail.scrollLeft >= max));
    };
    btns.hidden = false;
    btns.addEventListener('click', (e) => {
      const b = e.target.closest('[data-dir]');
      if (!b || b.getAttribute('aria-disabled') === 'true') return;
      rail.scrollBy({ left: Number(b.dataset.dir) * rail.clientWidth * 0.8, behavior: still ? 'auto' : 'smooth' });
    });
    rail.addEventListener('onscrollend' in window ? 'scrollend' : 'scroll', sync, { passive: true });
    addEventListener('resize', sync, { passive: true });
    sync();
  }
})();
