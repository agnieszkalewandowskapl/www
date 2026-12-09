// Mobile top bar: hide while scrolling down, show while scrolling up (CSS only applies it below 1180px).
(() => {
  const nav = document.querySelector('.page__nav');
  if (!nav) return;
  let last = window.scrollY, ticking = false;
  const update = () => {
    const y = Math.max(window.scrollY, 0); // iOS rubber-band reports negative values
    const dy = y - last;
    nav.toggleAttribute('data-scrolled', y > 0);
    if (y < nav.offsetHeight || dy < -4) nav.removeAttribute('data-hidden');
    else if (dy > 4) nav.setAttribute('data-hidden', '');
    if (Math.abs(dy) > 4) last = y;
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
})();
