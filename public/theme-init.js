// Applies the saved theme before Angular boots to avoid a light flash (ThemeService takes over afterwards).
// Kept as a same-origin external file (not an inline <script>) so it is allowed by the
// `script-src 'self'` Content-Security-Policy configured in firebase.json.
(function () {
  try {
    var pref = localStorage.getItem('theme-preference');
    var dark = pref === 'dark' || (pref !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  } catch (e) {}
})();
