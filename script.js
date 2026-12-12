'use strict';

(function () {
  function startTopUpPage() {
    const params = new URLSearchParams(window.location.search);
    const gameName = params.get('game');

    if (
      typeof data === 'undefined' ||
      typeof themes === 'undefined' ||
      typeof paymentMethods === 'undefined'
    ) {
      console.error('Missing data.js configuration.');
      alert('Game data could not be loaded.');
      window.location.replace('index.html');
      return;
    }

    if (!gameName || !Object.prototype.hasOwnProperty.call(data, gameName)) {
      window.location.replace('index.html');
      return;
    }

    // Only logged-in users can open this page.
    let user = null;
    try { user = localStorage.getItem('levelup_user'); } catch (e) {}
    if (!user) {
      window.location.replace('index.html?next=' + encodeURIComponent(gameName));
      return;
    }

    const info = data[gameName];

    const theme = themes[gameName] || {
      title: gameName.toUpperCase(),
      accent: '#38bdf8',
      icon: '&#128142;'
    };

    const methodNames = Object.keys(paymentMethods);

    if (!info || !Array.isArray(info.packages) || methodNames.length === 0) {
      alert('This game is not configured correctly.');
      window.location.replace('index.html');
      return;
    }

    const $ = id => document.getElementById(id);

    const packagesEl = $('packages');
    const paymentsEl = $('payments');
    const playerIdEl = $('playerId');
    const payPriceEls = Object.create(null);
    const stockEls = [];

    const state = {
      pay: methodNames[0]
    };

    if (!packagesEl || !paymentsEl || !playerIdEl || !$('buyBtn')) {
      console.error('Missing required HTML elements.');
      return;
    }

    function readCart() {
      try {
        const saved = JSON.parse(localStorage.getItem('pete_cart') || '[]');

        return Array.isArray(saved)
          ? saved.filter(item => item && typeof item === 'object')
          : [];

      } catch (e) {
        return [];
      }
    }

    // Only display items belonging to the selected game.
    let cart = readCart().filter(item => item.game === gameName);

    function slug(name) {
      return String(name)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    }

    function money(value) {
      const amount = Number(value);

      return 'PHP ' +
        (Number.isFinite(amount) ? amount : 0).toFixed(2);
    }

    function totalFor(price, rate) {
      return Number(price) * (1 + Number(rate || 0));
    }

    function saveCart() {
      try {
        const otherGames = readCart().filter(
          item => item.game !== gameName
        );

        localStorage.setItem(
          'pete_cart',
          JSON.stringify(otherGames.concat(cart))
        );

      } catch (e) {
        console.warn('Could not save cart:', e);
      }

      renderCart();
    }

    // STOCK (remaining amounts are saved in localStorage)

    function readStock() {
      try {
        const s = JSON.parse(localStorage.getItem('pete_stock') || '{}');
        return s && typeof s === 'object' ? s : {};
      } catch (e) {
        return {};
      }
    }

    function stockAt(i) {
      const saved = readStock()[gameName];
      if (Array.isArray(saved) && Number.isFinite(Number(saved[i]))) {
        return Number(saved[i]);
      }
      const base = (typeof stock !== 'undefined' && stock[gameName]) ? stock[gameName][i] : 10;
      return Number.isFinite(Number(base)) ? Number(base) : 10;
    }

    function setStock(i, value) {
      const all = readStock();
      const arr = info.packages.map(function (_, k) { return stockAt(k); });
      arr[i] = Math.max(0, value);
      all[gameName] = arr;
      try { localStorage.setItem('pete_stock', JSON.stringify(all)); } catch (e) {}
    }

    function packageIndex(amount, price) {
      return info.packages.findIndex(function (p) {
        return Number(p[0]) === Number(amount) && Number(p[1]) === Number(price);
      });
    }

    function inCart(amount, price) {
      return cart.reduce(function (n, item) {
        return item.amount === Number(amount) && item.price === Number(price)
          ? n + (Number(item.qty) || 1) : n;
      }, 0);
    }

    function refreshStock() {
      stockEls.forEach(function (s) {
        const left = stockAt(s.i);
        const free = left - inCart(s.amount, s.price);
        s.small.textContent = left <= 0 ? 'Sold out' : left <= 5 ? 'Only ' + left + ' left' : left + ' in stock';
        s.small.style.color = left <= 0 ? '#dc2626' : left <= 5 ? '#d97706' : '#64748b';
        s.button.disabled = free <= 0;
        s.button.textContent = left <= 0 ? 'Sold out' : free <= 0 ? 'Max in cart' : 'Add to Cart';
        s.button.style.opacity = free <= 0 ? '0.5' : '1';
        s.button.style.cursor = free <= 0 ? 'not-allowed' : 'pointer';
      });
    }

    function addToCart(amount, price, bonus) {
      const idx = packageIndex(amount, price);
      if (idx >= 0 && inCart(amount, price) >= stockAt(idx)) return;

      // Stack: same package increases quantity instead of adding a new line.
      const existing = cart.find(function (i) {
        return i.amount === Number(amount) && i.price === Number(price);
      });

      if (existing) {
        existing.qty = Math.min((Number(existing.qty) || 1) + 1, 99);
      } else {
        cart.push({
          game: gameName,
          amount: Number(amount),
          price: Number(price),
          bonus: Number(bonus || 0),
          currency: info.currency || 'Credits',
          qty: 1
        });
      }

      saveCart();
    }

    function changeQty(index, delta) {
      const item = cart[index];
      if (!item) return;
      const next = (Number(item.qty) || 1) + delta;
      if (next < 1) { removeFromCart(index); return; }
      const idx = packageIndex(item.amount, item.price);
      const limit = idx >= 0 ? stockAt(idx) : 99;
      item.qty = Math.min(next, limit, 99);
      saveCart();
    }

    function removeFromCart(index) {
      if (!Number.isInteger(index) || index < 0 || index >= cart.length) {
        return;
      }

      cart.splice(index, 1);
      saveCart();
    }

    document.title = gameName + ' Top Up';

    $('title').textContent = 'TOPUP ' +
      (theme.title || gameName.toUpperCase());

    $('gameIcon').innerHTML = theme.icon || '&#128142;';

    // Use the same currency image as the packages (falls back to the emoji above).
    (function () {
      const headImg = new Image();
      headImg.alt = (info.currency || 'Currency') + ' icon';
      headImg.style.cssText = 'width:42px;height:42px;object-fit:contain;display:block;';
      headImg.addEventListener('load', function () {
        $('gameIcon').replaceChildren(headImg);
      });
      headImg.src = 'images/currency-' + slug(gameName) + '.png';
    })();

    // Background: a glow in the game's accent color, then the game's own image on top if it exists.
    // Put the image at images/bg-<game-name>.jpg (.jpeg, .png and .webp also work), e.g. images/bg-valorant.jpg
    function paintBackground(imageUrl) {
      document.body.style.background =
        'radial-gradient(circle at 50% 35%, ' +
        (theme.accent || '#38bdf8') +
        '33, rgba(0,0,0,0) 60%) fixed, ' +
        'radial-gradient(circle, rgba(5,10,25,0) 0%, rgba(2,4,12,0.35) 100%) fixed, ' +
        (imageUrl ? 'url("' + imageUrl + '") center / cover fixed, ' : '') +
        '#0b1020';
    }

    paintBackground(null);

    (function findBackground(exts) {
      if (!exts.length) return;
      const url = 'images/bg-' + slug(gameName) + '.' + exts[0];
      const probe = new Image();
      probe.addEventListener('load', function () { paintBackground(url); });
      probe.addEventListener('error', function () { findBackground(exts.slice(1)); });
      probe.src = url;
    })(['jpg', 'jpeg', 'png', 'webp']);

    // DISPLAY GAME PACKAGES

    info.packages.forEach(function (p, i) {
      if (!Array.isArray(p) || p.length < 2) return;

      const amount = Number(p[0]);
      const price = Number(p[1]);

      if (!Number.isFinite(amount) || !Number.isFinite(price)) return;

      const bonus = Number(theme.bonus && theme.bonus[i] || 0);

      const div = document.createElement('div');
      div.className = 'option';

      const icon = document.createElement('span');
      icon.className = 'icon';
      icon.innerHTML = theme.icon || '&#128142;';

      const title = document.createElement('strong');
      title.textContent =
        amount.toLocaleString() + ' ' + (info.currency || 'Credits');

      div.append(icon, title);

      if (bonus > 0) {
        const bonusEl = document.createElement('small');
        bonusEl.className = 'bonus';
        bonusEl.textContent = '+' + bonus.toLocaleString() + ' bonus';

        div.appendChild(bonusEl);
      }

      const priceEl = document.createElement('b');
      priceEl.textContent = money(price);

      div.appendChild(priceEl);

      const stockSmall = document.createElement('small');
      div.appendChild(stockSmall);

      const button = document.createElement('button');
      button.type = 'button';

      button.style.cssText =
        'margin-top:8px;padding:6px;font-size:11px;' +
        'background:#0284c7;color:#ffffff;' +
        'border:none;border-radius:4px;cursor:pointer;';

      button.textContent = 'Add to Cart';

      button.addEventListener('click', function (e) {
        e.stopPropagation();
        addToCart(amount, price, bonus);
      });

      div.appendChild(button);
      stockEls.push({ small: stockSmall, button: button, amount: amount, price: price, i: i });

      // Currency image with fallback icon.
      const img = document.createElement('img');

      img.alt = '';

      img.addEventListener('load', function () {
        icon.replaceChildren(img);
      });

      img.addEventListener('error', function () {
        img.remove();
      });

      img.src = 'images/currency-' + slug(gameName) + '.png';

      packagesEl.appendChild(div);
    });

    // DISPLAY PAYMENT METHODS

    methodNames.forEach(function (name, index) {
      const rate = Number(paymentMethods[name]);

      const div = document.createElement('div');
      div.className = 'option';

      const title = document.createElement('strong');
      title.textContent = name;

      const fee = document.createElement('small');

      fee.textContent =
        (Number.isFinite(rate) ? Math.round(rate * 1000) / 10 : 0) +
        '% fee';

      const price = document.createElement('b');
      price.className = 'pay-price';

      // Payment logo: images/payments/<name>.png (or .svg / .webp). Hidden if the file is missing.
      const logo = document.createElement('span');
      logo.style.cssText = 'display:none;height:30px;margin-bottom:8px;line-height:30px;font-size:24px;';

      (function findLogo(exts) {
        if (!exts.length) {
          if (name === 'Credit Card') {
            logo.textContent = '\uD83D\uDCB3';
            logo.style.display = 'block';
          }
          return;
        }

        const logoImg = new Image();
        logoImg.alt = name + ' logo';
        logoImg.style.cssText = 'max-width:80%;max-height:30px;object-fit:contain;vertical-align:middle;';

        logoImg.addEventListener('load', function () {
          logo.replaceChildren(logoImg);
          logo.style.display = 'block';
        });

        logoImg.addEventListener('error', function () {
          findLogo(exts.slice(1));
        });

        logoImg.src = 'images/payments/' + slug(name) + '.' + exts[0];
      })(['png', 'svg', 'webp']);

      div.append(logo, title, fee, price);

      div.addEventListener('click', function () {
        Array.from(paymentsEl.children).forEach(function (el) {
          el.classList.remove('selected');
        });

        div.classList.add('selected');

        state.pay = name;

        updateSummary();
      });

      payPriceEls[name] = price;

      if (index === 0) {
        div.classList.add('selected');
      }

      paymentsEl.appendChild(div);
    });

    // RENDER SHOPPING CART

    function renderCart() {
      const cartEl = $('cartItems');

      if (!cartEl) return;

      cartEl.replaceChildren();

      if (cart.length === 0) {
        const empty = document.createElement('p');

        empty.style.cssText =
          'font-size:12px;color:#94a3b8;margin-bottom:8px;';

        empty.textContent =
          'Cart is empty. Select a package above.';

        cartEl.appendChild(empty);

      } else {

        cart.forEach(function (item, index) {
          const row = document.createElement('div');

          row.style.cssText =
            'display:flex;justify-content:space-between;' +
            'gap:8px;font-size:12px;margin-bottom:6px;color:#0f172a;';

          const itemName = document.createElement('span');

          itemName.textContent =
            Number(item.amount).toLocaleString() +
            ' ' + (item.currency || info.currency || 'Credits');

          const right = document.createElement('span');

          const qty = Number(item.qty) || 1;

          function qtyBtn(label, delta, aria) {
            const b = document.createElement('button');
            b.type = 'button';
            b.textContent = label;
            b.setAttribute('aria-label', aria);
            b.style.cssText = 'width:22px;height:22px;padding:0;margin:0 4px;border:1px solid #cbd5e1;border-radius:4px;background:#fff;color:#0f172a;cursor:pointer;font-size:14px;';
            b.addEventListener('click', function () { changeQty(index, delta); });
            return b;
          }

          right.append(qtyBtn('\u2212', -1, 'Decrease quantity'));
          right.append(String(qty));
          right.append(qtyBtn('+', 1, 'Increase quantity'));
          right.append(money(Number(item.price) * qty) + ' ');

          const remove = document.createElement('button');

          remove.type = 'button';
          remove.textContent = '×';
          remove.setAttribute('aria-label', 'Remove item');

          remove.style.cssText =
            'width:auto;padding:0;background:none;' +
            'border:none;color:#dc2626;cursor:pointer;font-size:16px;';

          remove.addEventListener('click', function () {
            removeFromCart(index);
          });

          right.appendChild(remove);
          row.append(itemName, right);

          cartEl.appendChild(row);
        });
      }

      refreshStock();

      const topBadge = $('topCartCount');
      if (topBadge) {
        const all = readCart().reduce(function (n, i) { return n + (Number(i.qty) || 1); }, 0);
        topBadge.textContent = all;
        topBadge.style.display = all > 0 ? 'inline-block' : 'none';
      }

      if ($('sumPackage')) {
        $('sumPackage').textContent = cart.reduce(function (n, i) { return n + (Number(i.qty) || 1); }, 0) + ' item(s)';
      }

      updateSummary();
    }

    // UPDATE ORDER SUMMARY

    function updateSummary() {
      const cartTotal = cart.reduce(function (sum, item) {
        return sum + Number(item.price || 0) * (Number(item.qty) || 1);
      }, 0);

      methodNames.forEach(function (name) {
        if (payPriceEls[name]) {
          payPriceEls[name].textContent = money(
            totalFor(cartTotal, paymentMethods[name])
          );
        }
      });

      $('sumGame').textContent = gameName;

      $('sumId').textContent =
        playerIdEl.value.trim() || 'Not entered';

      const finalTotal = cartTotal > 0
        ? totalFor(cartTotal, paymentMethods[state.pay])
        : 0;

      $('sumFee').textContent = money(finalTotal - cartTotal);
      $('sumTotal').textContent = money(finalTotal);
      $('sumPay').textContent = state.pay;
    }

    // RECEIPT ROW CREATION

    function appendReceiptRow(container, label, value, isItems) {
      const row = document.createElement('p');

      const left = document.createElement('span');
      left.textContent = label;

      const right = document.createElement('b');

      if (isItems && Array.isArray(value)) {

        value.forEach(function (item, index) {
          if (index > 0) {
            right.appendChild(document.createElement('br'));
          }

          right.appendChild(
            document.createTextNode(
              Number(item.amount).toLocaleString() +
              ' ' + (item.currency || info.currency || 'Credits') +
              ' \u00d7 ' + (Number(item.qty) || 1)
            )
          );
        });

      } else {
        right.textContent = String(value);
      }

      row.append(left, right);
      container.appendChild(row);
    }

    // PLAYER ID INPUT

    playerIdEl.addEventListener('input', updateSummary);

    // CONFIRM TOP-UP

    $('buyBtn').addEventListener('click', function () {
      const error = $('error');
      const message = $('message');

      const playerId = playerIdEl.value.trim();

      
message.style.display = 'none';
error.style.display = 'none';

if (!playerId) {
  error.textContent = 'Please enter your Player ID first.';
  error.style.display = 'block';
  playerIdEl.focus();
  return;
}

if (!/^[A-Za-z0-9_#. -]{3,30}$/.test(playerId)) {
  error.textContent = 'Enter a valid Player ID (3-30 characters).';
  error.style.display = 'block';
  playerIdEl.focus();
  return;
}

if (cart.length === 0) {
  error.textContent = 'Your cart is empty. Add a package first.';
  error.style.display = 'block';
  return;
}

if (!cart.every(function(item) {
  return item.game === gameName &&
    Number.isFinite(Number(item.amount)) &&
    Number(item.amount) > 0 &&
    Number.isFinite(Number(item.price)) &&
    Number(item.price) > 0;
})) {
  error.textContent = 'Your cart contains invalid items. Please review your packages.';
  error.style.display = 'block';
  return;
}

const overStock = cart.find(function (item) {
  const idx = packageIndex(item.amount, item.price);
  return idx >= 0 && (Number(item.qty) || 1) > stockAt(idx);
});

if (overStock) {
  error.textContent = 'Not enough stock for ' + Number(overStock.amount).toLocaleString() + ' ' + (overStock.currency || info.currency) + '. Please lower the quantity.';
  error.style.display = 'block';
  return;
}

if (!Object.prototype.hasOwnProperty.call(paymentMethods, state.pay)) {
  error.textContent = 'Please select a valid payment method.';
  error.style.display = 'block';
  return;
}

if (!Number.isFinite(Number(paymentMethods[state.pay])) ||
    Number(paymentMethods[state.pay]) < 0) {
  error.textContent = 'Invalid payment fee. Please select another payment method.';
  error.style.display = 'block';
  return;
}


      const cartTotal = cart.reduce(function (sum, item) {
        return sum + Number(item.price || 0) * (Number(item.qty) || 1);
      }, 0);

      const total = totalFor(
        cartTotal,
        paymentMethods[state.pay]
      );

      const orderNo =
        'ORD' + Math.floor(Math.random() * 900000 + 100000);

      const receiptLines = $('rcLines');

      receiptLines.replaceChildren();

      appendReceiptRow(receiptLines, 'Order no.', orderNo);

      appendReceiptRow(
        receiptLines,
        'Date',
        new Date().toLocaleString()
      );

      appendReceiptRow(receiptLines, 'Game', gameName);

      appendReceiptRow(
  receiptLines,
  'Player ID',
  playerId
);

const serverId = $('serverId').value.trim();

const region = $('region').value;

appendReceiptRow(
  receiptLines,
  'Server ID',
  serverId || 'Not provided'
);

appendReceiptRow(
  receiptLines,
  'Region',
  region || 'Not selected'
);

      appendReceiptRow(
        receiptLines,
        'Items',
        cart,
        true
      );

      appendReceiptRow(
        receiptLines,
        'Subtotal',
        money(cartTotal)
      );

      appendReceiptRow(
        receiptLines,
        'Fee (' + state.pay + ')',
        money(total - cartTotal)
      );

      appendReceiptRow(
        receiptLines,
        'Payment',
        state.pay
      );

      $('rcTotal').textContent = money(total);

      $('receiptBg').classList.add('open');

      // Subtract the purchased quantities from stock.
      cart.forEach(function (item) {
        const idx = packageIndex(item.amount, item.price);
        if (idx >= 0) setStock(idx, stockAt(idx) - (Number(item.qty) || 1));
      });

      // Clear cart after confirmation.
      cart = [];

      saveCart();
    });

    // CLOSE RECEIPT

    const closeReceipt = $('rcClose');

    if (closeReceipt) {
      closeReceipt.addEventListener('click', function () {
        $('receiptBg').classList.remove('open');
      });
    }

    window.removeFromCart = removeFromCart;

    renderCart();
  }

  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded',
      startTopUpPage
    );
  } else {
    startTopUpPage();
  }

})();