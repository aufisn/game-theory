// If the app's modules could not load (for example the very first load was
// cut off by a lost connection), show a message and retry when back online.
(function () {
  function check() {
    if (window.__gttBooted) return;
    var el = document.getElementById('boot-fail');
    if (el) el.hidden = false;
    window.addEventListener('online', function () {
      location.reload();
    });
  }
  window.addEventListener('load', function () {
    setTimeout(check, 3000);
  });
})();
