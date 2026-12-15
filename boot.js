// Shows the "needs one connection" message only when the first load really
// failed: a file did not load, or the device is offline. A slow first load on a
// phone is not a failure, so the message waits much longer in that case, and it
// hides again as soon as the app starts.
(function () {
  var failed = false;
  window.addEventListener('error', function (e) {
    var t = e && e.target;
    if (t && t !== window && (t.tagName === 'SCRIPT' || t.tagName === 'LINK')) failed = true;
  }, true);
  window.addEventListener('unhandledrejection', function () { failed = true; });

  function show() {
    if (window.__gttBooted) return;
    var el = document.getElementById('boot-fail');
    if (el) el.hidden = false;
  }
  function check(final) {
    if (window.__gttBooted) return;
    if (final || failed || navigator.onLine === false) show();
  }
  window.addEventListener('online', function () {
    if (!window.__gttBooted) location.reload();
  });
  window.addEventListener('load', function () {
    setTimeout(function () { check(false); }, 4000);
    setTimeout(function () { check(false); }, 8000);
    setTimeout(function () { check(true); }, 20000);
  });
})();
