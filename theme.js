document.addEventListener('DOMContentLoaded', () => {
  const mobileNav = document.getElementById('MobileNav');
  const openNavBtn = document.querySelector('[data-open-nav]');
  const closeNavBtns = document.querySelectorAll('[data-close-nav]');

  if (openNavBtn && mobileNav) openNavBtn.addEventListener('click', () => mobileNav.classList.add('is-open'));
  closeNavBtns.forEach(btn => btn.addEventListener('click', () => mobileNav.classList.remove('is-open')));

  const cartDrawer = document.getElementById('CartDrawer');
  const openCartBtns = document.querySelectorAll('[data-open-cart]');
  const closeCartBtns = document.querySelectorAll('[data-close-cart]');

  openCartBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      if (cartDrawer) {
        e.preventDefault();
        refreshCartDrawer();
        cartDrawer.classList.add('is-open');
      }
    });
  });
  closeCartBtns.forEach(btn => btn.addEventListener('click', () => cartDrawer && cartDrawer.classList.remove('is-open')));

  document.addEventListener('submit', async (e) => {
    const form = e.target.closest('form[data-ajax-cart]');
    if (!form) return;
    e.preventDefault();
    const submitBtn = form.querySelector('[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;
    try {
      const formData = new FormData(form);
      const res = await fetch('/cart/add.js', { method: 'POST', body: formData });
      if (!res.ok) throw new Error('Unable to add item');
      await refreshCartDrawer();
      if (cartDrawer) cartDrawer.classList.add('is-open');
    } catch (err) {
      form.submit();
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  async function refreshCartDrawer() {
    try {
      const res = await fetch('/cart.js');
      const cart = await res.json();
      document.querySelectorAll('[data-cart-count]').forEach(el => { el.textContent = cart.item_count; });
      const body = document.getElementById('CartDrawerBody');
      const subtotalEl = document.getElementById('CartDrawerSubtotal');
      if (subtotalEl) subtotalEl.textContent = formatINR(cart.total_price);
      if (body) {
        if (cart.items.length === 0) {
          body.innerHTML = '<p style="color:var(--color-grey);padding:1.5rem 0;">Your bag is currently empty.</p>';
        } else {
          body.innerHTML = cart.items.map(item => `
            <div style="display:flex;gap:1rem;padding:0.9rem 0;border-bottom:1px solid var(--color-border);">
              <img src="${item.image || ''}" alt="${item.title}" style="width:72px;height:72px;object-fit:cover;border-radius:4px;">
              <div style="flex:1;">
                <a href="${item.url}" style="font-weight:600;font-size:0.92rem;display:block;">${item.product_title}</a>
                ${item.variant_title ? `<span style="font-size:0.8rem;color:var(--color-grey);">${item.variant_title}</span>` : ''}
                <div style="margin-top:0.35rem;font-size:0.88rem;">Qty: ${item.quantity} &middot; ${formatINR(item.final_line_price)}</div>
              </div>
            </div>
          `).join('');
        }
      }
    } catch (e) {
      console.error('Cart refresh error:', e);
    }
  }

  function formatINR(paise) {
    const rupees = (paise / 100).toFixed(2).replace(/\.00$/, '');
    return '₹' + Number(rupees).toLocaleString('en-IN');
  }
});
