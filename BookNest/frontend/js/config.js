// API origin — port must match backend/.env PORT (avoids clashes with Flask, etc. on 5000)
(function () {
  const API_PORT = 5050;
  let host = '127.0.0.1';
  if (typeof location !== 'undefined' && location.protocol !== 'file:' && location.hostname) {
    host = location.hostname;
  }
  window.BOOKNEST_API_BASE = `http://${host}:${API_PORT}`;
})();
