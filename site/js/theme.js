// Runs before the page is drawn, so the right colours are there from the first moment.
(function () {
  var set = {};
  try { set = (JSON.parse(localStorage.getItem('aimetro.v1')) || {}).set || {}; } catch (e) {}
  var dark = window.matchMedia('(prefers-color-scheme: dark)');
  window.applyTheme = function (s) {
    set = s || set;
    var d = set.theme === 'dark' || (set.theme !== 'light' && dark.matches);
    document.documentElement.dataset.theme = d ? 'dark' : 'light';
    document.documentElement.style.setProperty('--fs', (set.size || 17) + 'px');
    document.documentElement.classList.toggle('bigtext', (set.size || 17) > 18);
    var m = document.querySelector('meta[name=theme-color]');
    if (m) m.content = d ? '#101317' : '#ffffff';
  };
  applyTheme();
  dark.addEventListener('change', function () { applyTheme(); });
})();
