// store/cart.js
// Cart state management backed by localStorage, shared across all static
// store pages. Depends on window.Products (products.js) for price lookups
// in getCartTotal(), so HTML pages must load products.js before cart.js.
// Also owns the header cart-count badge so screen scripts don't each need
// to reimplement badge refresh logic.

(function () {
  var STORAGE_KEY = 'store_cart';

  function getCart() {
    var raw;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
    } catch (err) {
      return [];
    }
    if (!raw) {
      return [];
    }
    try {
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed;
    } catch (err) {
      return [];
    }
  }

  function saveCart(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (err) {
      // localStorage unavailable (private mode / quota) - fail silently,
      // matching the read-side's tolerant try/catch behavior.
    }
    updateBadge();
  }

  function addToCart(id, qty) {
    var items = getCart();
    var existing = items.filter(function (item) {
      return item.id === id;
    })[0];
    if (existing) {
      existing.qty += qty;
    } else {
      items.push({ id: id, qty: qty });
    }
    saveCart(items);
  }

  function updateQty(id, qty) {
    var items = getCart();
    if (qty <= 0) {
      items = items.filter(function (item) {
        return item.id !== id;
      });
    } else {
      var existing = items.filter(function (item) {
        return item.id === id;
      })[0];
      if (existing) {
        existing.qty = qty;
      }
    }
    saveCart(items);
  }

  function removeFromCart(id) {
    var items = getCart().filter(function (item) {
      return item.id !== id;
    });
    saveCart(items);
  }

  function getCartTotal() {
    var items = getCart();
    var total = 0;
    for (var i = 0; i < items.length; i++) {
      var product = window.Products && window.Products.getById(items[i].id);
      if (product) {
        total += product.price * items[i].qty;
      }
    }
    return total;
  }

  function clearCart() {
    saveCart([]);
  }

  function updateBadge() {
    var badge = document.getElementById('store-cart-count');
    if (!badge) {
      return;
    }
    var items = getCart();
    var count = items.reduce(function (sum, item) {
      return sum + item.qty;
    }, 0);
    badge.textContent = String(count);
    if (count > 0) {
      badge.removeAttribute('hidden');
    } else {
      badge.setAttribute('hidden', '');
    }
  }

  window.Cart = {
    getCart: getCart,
    saveCart: saveCart,
    addToCart: addToCart,
    updateQty: updateQty,
    removeFromCart: removeFromCart,
    getCartTotal: getCartTotal,
    clearCart: clearCart,
    updateBadge: updateBadge
  };

  document.addEventListener('DOMContentLoaded', updateBadge);
})();
