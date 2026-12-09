// Mobile top bar: hide while scrolling down, show while scrolling up (CSS only applies it below 1180px).
(() => {
  const nav = document.querySelector('.page__nav');
  if (!nav) return;
  let last = window.scrollY;
  // No rAF debounce: toggle in the scroll event itself so the compositor transition starts in the same frame.
  addEventListener('scroll', () => {
    const y = Math.max(window.scrollY, 0); // iOS rubber-band reports negative values
    const dy = y - last;
    nav.toggleAttribute('data-scrolled', y > 0);
    if (y <= 8 || dy < -3) nav.removeAttribute('data-hidden');
    else if (dy > 3) nav.setAttribute('data-hidden', '');
    if (Math.abs(dy) > 3) last = y;
  }, { passive: true });
})();
