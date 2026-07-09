// store/toast.js
// Shared toast notification component for store pages. Injects its own
// markup on load so individual HTML pages don't need to hand-author it.
// Exposes a single top-level `showToast(message)` function (no namespace,
// per spec).

(function () {
  var toastEl = null;
  var hideTimer = null;

  function ensureToastEl() {
    if (toastEl) {
      return toastEl;
    }
    toastEl = document.createElement('div');
    toastEl.id = 'store-toast';
    toastEl.className = 'store-toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('hidden', '');
    document.body.appendChild(toastEl);
    return toastEl;
  }

  window.showToast = function showToast(message) {
    var el = ensureToastEl();
    el.textContent = message;
    el.removeAttribute('hidden');
    // Force reflow so the appended is-visible class transition reliably
    // triggers even when the toast was just re-shown mid-animation.
    void el.offsetWidth;
    el.classList.add('is-visible');

    if (hideTimer) {
      clearTimeout(hideTimer);
    }
    hideTimer = setTimeout(function () {
      el.classList.remove('is-visible');
      el.setAttribute('hidden', '');
      hideTimer = null;
    }, 2000);
  };

  document.addEventListener('DOMContentLoaded', ensureToastEl);
})();
