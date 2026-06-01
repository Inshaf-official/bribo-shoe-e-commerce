const fs = require('fs');

const headFonts = `  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap" rel="stylesheet"/>
  <link rel="stylesheet" href="style.css"/>`;

const newNav = `<!-- ═══ NAV ═══ -->
<nav>
  <div class="nav-inner">
    <a class="brand-logo" href="index.html">
      <img src="fotor-20250910234550.png" alt="Bribo logo"/>
      BRIBO.SHOP
    </a>
    <div class="nav-links">
      <a href="index.html">Home</a>
      <a href="products.html">Products</a>
      <a href="about.html">About</a>
      <a href="contact.html">Contact</a>
      <a id="whBtn" class="nav-wa" href="https://wa.me/918891529943" target="_blank" rel="noopener">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5a11.5 11.5 0 0 0-9.9 17.6L.5 23.5l5.6-1.9A11.5 11.5 0 1 0 12 .5Zm6.7 16.7c-.3.9-1.7 1.6-2.4 1.6-.6 0-1.3.2-4.4-1.2-3.7-1.6-6-5.6-6.2-5.9-.2-.3-1.5-2-1.5-3.8s1-2.7 1.4-3.1c.3-.4.8-.6 1.1-.6h.8c.3 0 .6 0 .8.6.3.7 1.1 2.6 1.2 2.8.1.3.2.6 0 1-.2.4-.3.6-.6 1-.3.3-.6.6-.2 1.1.4.6 1.7 2.7 3.7 3.6 2 .9 2 .6 2.4.3.4-.3 1-.9 1.3-1.2.3-.4.6-.3 1-.2.4.1 2.5 1.2 2.9 1.4.4.3.7.4.8.6.1.2.1 1.1-.2 2Z"/></svg>
        WhatsApp
      </a>
      <button class="btn-nav-cart" id="cartBtn">
        Cart
        <span class="cart-badge" id="cartCount">0</span>
      </button>
    </div>
  </div>
</nav>`;

const newCart = `<!-- ═══ OVERLAY ═══ -->
<div class="drawer-overlay" id="drawerOverlay"></div>

<!-- ═══ CART DRAWER ═══ -->
<div class="cart-drawer" id="cartDrawer" aria-hidden="true" aria-label="Shopping cart">
  <div class="drawer-head">
    <span class="drawer-title">YOUR BAG</span>
    <button class="drawer-close" id="closeCart" aria-label="Close cart">✕</button>
  </div>
  <div class="drawer-body" id="cartItems">
    <div class="cart-empty">Your bag is empty.</div>
  </div>
  <div class="drawer-foot">
    <div class="drawer-total-row">
      <span>Total</span>
      <strong id="cartTotal">₹0</strong>
    </div>
    <button class="btn-drawer-wa" id="checkoutBtn">
      <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5a11.5 11.5 0 0 0-9.9 17.6L.5 23.5l5.6-1.9A11.5 11.5 0 1 0 12 .5Zm6.7 16.7c-.3.9-1.7 1.6-2.4 1.6-.6 0-1.3.2-4.4-1.2-3.7-1.6-6-5.6-6.2-5.9-.2-.3-1.5-2-1.5-3.8s1-2.7 1.4-3.1c.3-.4.8-.6 1.1-.6h.8c.3 0 .6 0 .8.6.3.7 1.1 2.6 1.2 2.8.1.3.2.6 0 1-.2.4-.3.6-.6 1-.3.3-.6.6-.2 1.1.4.6 1.7 2.7 3.7 3.6 2 .9 2 .6 2.4.3.4-.3 1-.9 1.3-1.2.3-.4.6-.3 1-.2.4.1 2.5 1.2 2.9 1.4.4.3.7.4.8.6.1.2.1 1.1-.2 2Z"/></svg>
      Order via WhatsApp
    </button>
    <button class="btn-drawer-clear" id="clearCartBtn">Clear Cart</button>
  </div>
</div>`;

const newFooter = `<!-- ═══ FOOTER ═══ -->
<footer class="footer">
  <div class="footer-inner">
    <div>
      <div class="footer-brand">
        <img src="fotor-20250910234550.png" alt=""/>
        BRIBO.SHOP
      </div>
      <p class="footer-desc">Premium sneakers delivered across India. Authenticity guaranteed on every pair.</p>
      <span class="footer-badge">PAN-India Delivery</span>
    </div>
    <div class="footer-col">
      <strong>Explore</strong>
      <a href="index.html">Home</a>
      <a href="products.html">Products</a>
      <a href="about.html">About</a>
      <a href="contact.html">Contact</a>
    </div>
    <div class="footer-col">
      <strong>Social</strong>
      <a href="https://www.instagram.com/bribo.online?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==" target="_blank" rel="noopener">Instagram</a>
      <a href="https://facebook.com/yourhandle" target="_blank" rel="noopener">Facebook</a>
      <a href="https://wa.me/918891529943" target="_blank" rel="noopener">WhatsApp</a>
    </div>
  </div>
  <div class="footer-copy">
    <span>© 2025 BRIBO.SHOP · All rights reserved</span>
    <span>Made with care in Kerala</span>
  </div>
</footer>`;

['index.html', 'products.html', 'about.html', 'contact.html'].forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/<link rel="stylesheet" href="style\.css"\s*\/?>/, headFonts);
  content = content.replace(/<nav>[\s\S]*?<\/nav>/, newNav);
  content = content.replace(/<div id="cartDrawer"[\s\S]*?<\/div>\s*<\/div>/, newCart);
  content = content.replace(/<footer class="footer">[\s\S]*?<\/footer>/, newFooter);
  fs.writeFileSync(file, content);
});
