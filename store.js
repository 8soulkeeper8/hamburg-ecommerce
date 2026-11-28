(function () {
  const rates = { USD: 1, RUB: 92, EUR: 0.92, JPY: 150 };
  const signs = { USD: '$', RUB: '₽', EUR: '€', JPY: '¥' };
  const products = [
    { id: 'double-drive', name: 'Double Drive Burger', price: 7, category: 'Burgers', image: 'img/card-hotsale/hotsale1.png', description: 'Two juicy beef patties, cheddar, crispy bacon and fresh lettuce.' },
    { id: 'cheeseburger', name: 'Cheeseburger', price: 3, category: 'Burgers', image: 'img/card-hotsale/hotsale2.png', description: 'A classic beef patty with melted cheese, tomato and house sauce.' },
    { id: 'double-cheese', name: 'Double Cheese', price: 5, category: 'Burgers', image: 'img/burgercombo/classiccombo.png', description: 'Double beef, double cheese, tucked in a toasted bun.' },
    { id: 'hawaii-royal', name: 'Hawaii Royal', price: 4, category: 'Burgers', image: 'img/burgercombo/caesarcombo.png', description: 'Chicken, sweet pineapple, cheese and crisp greens.' },
    { id: 'drive-burger', name: 'Drive Burger', price: 4.5, category: 'Burgers', image: 'img/burgercombo/blackcombo.png', description: 'Beef, caramelized onions and smoky house sauce.' },
    { id: 'chicago-classic', name: 'Chicago Classic Combo', price: 8, category: 'Combos', image: 'img/burgercombo/classiccombo.png', description: 'A Chicago burger with fries and a cold drink.' },
    { id: 'hamburger', name: 'Hamburger', price: 10, category: 'Burgers', image: 'img/card-hotsale/hotsale3.png', description: 'A generous beef patty with pickles and fresh onion.' },
    { id: 'cheese-chicago', name: 'Cheese Chicago', price: 4, category: 'Burgers', image: 'img/burgercombo/caesarcombo.png', description: 'Creamy cheese sauce, crisp vegetables and a toasted bun.' },
    { id: 'special-chicago', name: 'Special Chicago Combo', price: 12, category: 'Combos', image: 'img/burgercombo/blackcombo.png', description: 'Our signature double-cheese burger meal.' },
    { id: 'hot-burg', name: 'Hot-Burg', price: 15, category: 'Spicy', image: 'img/card-hotsale/hotsale1.png', description: 'Jalapeños, hot peppers and a punchy spicy sauce.' },
    { id: 'triple-hot', name: 'Triple Hot', price: 3.5, category: 'Spicy', image: 'img/card-hotsale/hotsale2.png', description: 'Three layers of heat for serious spice lovers.' },
    { id: 'omelet-big', name: 'Omelet Big-Burg', price: 6, category: 'Breakfast', image: 'img/card-hotsale/hotsale3.png', description: 'Egg, bacon and cheese for a hearty start.' }
  ];
  const readCart = () => { try { return JSON.parse(localStorage.getItem('hs23-cart')) || []; } catch (_) { return []; } };
  const writeCart = cart => { localStorage.setItem('hs23-cart', JSON.stringify(cart)); updateBadges(); document.dispatchEvent(new Event('hs23-cart-change')); };
  const currency = () => localStorage.getItem('hs23-currency') || 'USD';
  const money = amount => `${(amount * (rates[currency()] || 1)).toFixed(currency() === 'JPY' ? 0 : 2)} ${signs[currency()] || '$'}`;
  function updateBadges() { document.querySelectorAll('[data-cart-count]').forEach(node => node.textContent = readCart().reduce((sum, item) => sum + item.qty, 0)); }
  function setupNotifications() {
    document.querySelectorAll('[data-notifications]').forEach(button => button.addEventListener('click', event => {
      event.preventDefault();
      document.querySelector('#notification-panel')?.classList.toggle('notification-panel-visible');
    }));
    document.querySelectorAll('[data-close-notifications]').forEach(button => button.addEventListener('click', () => document.querySelector('#notification-panel')?.classList.remove('notification-panel-visible')));
  }
  function showNotification(message) {
    const panel = document.querySelector('#notification-panel');
    if (!panel) return;
    const text = panel.querySelector('[data-notification-text]');
    if (text) text.textContent = message;
    panel.classList.add('notification-panel-visible');
    window.setTimeout(() => panel.classList.remove('notification-panel-visible'), 3200);
  }
  function setQty(id, qty) {
    const cart = readCart(); const found = cart.find(item => item.id === id);
    if (found) found.qty = qty; else if (qty > 0) { const product = products.find(item => item.id === id); if (product) cart.push({ ...product, qty }); }
    writeCart(cart.filter(item => item.qty > 0));
    if (qty > 0) showNotification('Item added to your basket');
  }
  function renderMenu() {
    const grid = document.querySelector('#menu-grid'); if (!grid) return;
    grid.classList.add('is-filtering');
    const term = (document.querySelector('#menu-search')?.value || '').trim().toLowerCase();
    const category = document.querySelector('#menu-category')?.value || 'All';
    const cart = readCart();
    const visible = products.filter(p => (category === 'All' || p.category === category) && `${p.name} ${p.description}`.toLowerCase().includes(term));
    grid.innerHTML = visible.length ? visible.map(p => {
      const qty = cart.find(item => item.id === p.id)?.qty || 0;
      return `<article class="product-card"><div class="product-image"><img src="${p.image}" alt="${p.name}" loading="lazy"><span class="product-tag">${p.category}</span></div><div class="product-info"><h3>${p.name}</h3><p>${p.description}</p><div class="product-bottom"><strong data-usd="${p.price}">${money(p.price)}</strong><div class="qty-control"><button data-minus="${p.id}" aria-label="Remove one ${p.name}">−</button><span>${qty}</span><button data-plus="${p.id}" aria-label="Add one ${p.name}">+</button></div></div></div></article>`;
    }).join('') : '<p class="no-results">No items found. Try another search or category.</p>';
    grid.querySelectorAll('[data-plus]').forEach(button => button.addEventListener('click', () => { const id = button.dataset.plus; const current = readCart().find(item => item.id === id)?.qty || 0; setQty(id, current + 1); renderMenu(); }));
    grid.querySelectorAll('[data-minus]').forEach(button => button.addEventListener('click', () => { const id = button.dataset.minus; const current = readCart().find(item => item.id === id)?.qty || 0; setQty(id, current - 1); renderMenu(); }));
    requestAnimationFrame(() => grid.classList.remove('is-filtering'));
  }
  function initCartPage() {
    const root = document.querySelector('#cart-content'); if (!root) return;
    const render = () => {
      const cart = readCart();
      if (!cart.length) { root.innerHTML = '<div class="cart-empty"><h2>Your basket is empty</h2><p>Find your next favourite in the menu.</p><a class="cart-action" href="menu.html">Browse menu</a></div>'; return; }
      const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
      root.innerHTML = `<div class="cart-layout"><div class="cart-list">${cart.map(item => `<article class="cart-line"><img src="${item.image}" alt="${item.name}"><div><h3>${item.name}</h3><p>${money(item.price)} each</p><div class="qty-control"><button data-minus="${item.id}">−</button><span>${item.qty}</span><button data-plus="${item.id}">+</button></div></div><strong>${money(item.price * item.qty)}</strong></article>`).join('')}</div><aside class="cart-summary"><h2>Order summary</h2><p><span>Subtotal</span><strong>${money(total)}</strong></p><p><span>Delivery</span><strong>Free</strong></p><hr><p class="cart-total"><span>Total</span><strong>${money(total)}</strong></p><button class="cart-action" id="place-order">Place order</button></aside></div>`;
      root.querySelectorAll('[data-plus]').forEach(button => button.onclick = () => { const id = button.dataset.plus; const item = readCart().find(row => row.id === id); setQty(id, (item?.qty || 0) + 1); render(); });
      root.querySelectorAll('[data-minus]').forEach(button => button.onclick = () => { const id = button.dataset.minus; const item = readCart().find(row => row.id === id); setQty(id, (item?.qty || 0) - 1); render(); });
      document.querySelector('#place-order').onclick = () => { alert('Thanks! Checkout is in demo mode.'); writeCart([]); render(); };
    };
    render(); document.addEventListener('hs23-cart-change', render);
  }
  document.addEventListener('DOMContentLoaded', () => {
    const selector = document.querySelector('#currency');
    if (selector) { selector.value = currency(); selector.onchange = () => { localStorage.setItem('hs23-currency', selector.value); document.querySelectorAll('[data-usd]').forEach(el => el.textContent = money(Number(el.dataset.usd))); renderMenu(); initCartPage(); }; }
    document.querySelectorAll('[data-cart-count]').forEach(el => el.textContent = readCart().reduce((sum, item) => sum + item.qty, 0));
    document.querySelector('#menu-search')?.addEventListener('input', renderMenu);
    document.querySelector('#menu-category')?.addEventListener('change', renderMenu);
    setupNotifications();
    renderMenu(); initCartPage();
  });
  window.HS23 = { products, readCart, writeCart, setQty, money, renderMenu };
})();
