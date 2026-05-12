// ============================================================
//  main.js  Initialisation (runs after all modules load)
// ============================================================
function initAppView() {
  if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }

  // Always start on Home to keep first load consistent.
  if (window.location.hash) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }

  if (typeof closeCart === 'function') closeCart();
  if (typeof showPage === 'function') showPage('home');
  if (typeof updateCartUI === 'function') updateCartUI();
  if (typeof updateAuthBtn === 'function') updateAuthBtn();
  window.scrollTo(0, 0);
  requestAnimationFrame(() => {
    window.scrollTo(0, 0);
  });
  setTimeout(() => {
    window.scrollTo(0, 0);
  }, 50);
}

window.addEventListener('DOMContentLoaded', initAppView);
window.addEventListener('pageshow', initAppView);
