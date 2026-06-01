
// ====== Config ======
const WHATSAPP_NUMBER = "918891529943"; // TODO: replace with your WhatsApp number without +

// ====== Product Data ======
const PRODUCTS = [
  {
    id: "classic-wood",
    name: "NIKE SB DUNK PUPPET SNAKE",
    brand: "Nike",
    price: 2099,
    originalPrice: 2599,
    sizes: ["40", "41", "42", "43", "44", "45"],
    images: ["dunkog.jpg", "dunk1.jpg", "dunk2.jpg"],
    image: "dunkog.jpg",
    tags: ["nike sb dunk","kerala"],
    desc: "Premium 10A quality. Step into timeless style with these Dunks."
  },
  {
    id: "black-modern",
    name: "NEW BALANCE 550 UNC",
    brand: "New Balance",
    price: 1749,
    originalPrice: 2199,
    sizes: ["41", "42", "43", "44", "45"],
    images: ["nb550.jpg", "shoe 1 nb.jpg", "nbs2.jpg"],
    image: "nb550.jpg",
    tags: ["new balance 550","black","minimal"],
    desc: "Step into timeless style and ultimate comfort with the New Balance 550 in White Sky Blue. Premium leather upper with breathable mesh accents."
  },
  {
    id: "gold-premium",
    name: "ADIDAS ORIGINALS SAMBA BASIC WHITE",
    brand: "Adidas",
    price: 1199,
    originalPrice: 1599,
    sizes: ["36", "37", "38", "39", "40", "41", "42", "43", "44"],
    images: ["samba1.jpg", "samba2.jpg"],
    image: "samba1.jpg",
    tags: ["samba","premium","gift"],
    desc: "Rich white finish, perfect for gifting. Unisex samba classic silhouette."
  },
  {
    id: "collage-6",
    name: "NEW BALANCE 9060 WORKWEAR",
    brand: "New Balance",
    price: 2449,
    originalPrice: 2999,
    sizes: ["40", "41", "42", "43", "44", "45"],
    images: ["nz2.jpg", "nz1.jpg"],
    image: "nz2.jpg",
    tags: ["new balance","multi"],
    desc: "New balance 9060 workwear. Futuristic design meets ultimate comfort."
  },
  {
    id: "name-art",
    name: "NIKE SB DUNK OIL AURA GREEN",
    brand: "Nike",
    price: 2200,
    originalPrice: 2800,
    sizes: ["40", "41", "42", "43", "44", "45"],
    images: ["nikemen1.jpg", "nikemen2.jpg"],
    image: "nikemen1.jpg",
    tags: ["nike dunk","custom","gift"],
    desc: "NIKE SB DUNK OIL AURA GREEN. Free shipping. Highly sought after colorway."
  },
  {
    id: "sports-star",
    name: "AIR JORDANS RETRO 1 HIGH BUBBLE GUM",
    brand: "Jordan",
    price: 1899,
    originalPrice: 2499,
    sizes: ["UK3", "UK4", "UK5", "UK6"],
    images: ["air1pink.jpg", "jordan girls.jpg"],
    image: "air1pink.jpg",
    tags: ["sports","football","kerala"],
    desc: "AIR JORDANS RETRO 1 HIGH BUBBLE GUM. UK(INDIA) SIZE ONLY. MAKE SURE TO CHECK BEFORE ORDERING."
  },
  {
    id: "wedding",
    name: "AIR JORDANS 6 JUMPMAN MVP BLACK OREO",
    brand: "Jordan",
    price: 2100,
    originalPrice: 2799,
    sizes: ["40", "41", "42", "43"],
    images: ["nikejordan black.jpg"],
    image: "nikejordan black.jpg",
    tags: ["AIR JORDAN","gift","premium"],
    desc: "AIR JORDANS 6 JUMPMAN MVP BLACK OREO. The size is euro check before ordering."
  },
  {
    id: "kids",
    name: "NIKE CORTEZ HAWKINS",
    brand: "Nike",
    price: 1499,
    originalPrice: 1999,
    sizes: ["UK-7", "UK-8", "UK-9", "UK-10"],
    images: ["cortez.jpg"],
    image: "cortez.jpg",
    tags: ["nike","cortez","fun"],
    desc: "NIKE CORTEZ HAWKINS. Green and White coloured classic."
  }
];

// ====== Utilities ======
const qs  = (s, el=document) => el.querySelector(s);
const qsa = (s, el=document) => [...el.querySelectorAll(s)];

function formatINR(n){ return "₹" + n.toLocaleString("en-IN") }

function getCart(){
  try { return JSON.parse(localStorage.getItem("cart")||"[]") } catch(e){ return [] }
}
function setCart(items){
  localStorage.setItem("cart", JSON.stringify(items));
  updateCartCount();
}

function updateCartCount(){
  const count = getCart().reduce((a,b)=>a + (b.qty||1),0);
  const el = qs("#cartCount");
  if(el) el.textContent = count;
}

function addToCart(item){
  const cart = getCart();
  const idx = cart.findIndex(x=>x.id===item.id && x.size===item.size);
  if(idx>-1) cart[idx].qty += item.qty || 1;
  else cart.push({...item, qty:item.qty||1});
  setCart(cart);
  openCart();
}

function removeFromCart(index){
  const cart = getCart();
  cart.splice(index,1);
  setCart(cart);
  renderCart();
}

function clearCart(){
  setCart([]);
  renderCart();
}

// ====== WhatsApp Integration ======
// Note: WhatsApp links cannot auto-attach images. We include the product image URL in the message.
// For real image preview, host images publicly and put full URLs here.
function waEncode(text){ return encodeURIComponent(text) }
function getWAUrl(message){
  return `https://wa.me/918891529943?text=${waEncode(message)}`;
}

// ====== Cart Drawer ======
function openCart(){ 
  qs("#cartDrawer")?.classList.add("open"); 
  qs("#drawerOverlay")?.classList.add("open");
  qs("#cartDrawer")?.setAttribute("aria-hidden","false"); 
  renderCart(); 
}
function closeCart(){ 
  qs("#cartDrawer")?.classList.remove("open"); 
  qs("#drawerOverlay")?.classList.remove("open");
  qs("#cartDrawer")?.setAttribute("aria-hidden","true"); 
}

function renderCart(){
  const itemsEl = qs("#cartItems");
  if(!itemsEl) return;
  const cart = getCart();
  itemsEl.innerHTML = "";
  let total = 0;
  
  if (cart.length === 0) {
    itemsEl.innerHTML = '<div class="cart-empty" style="text-align:center;padding:48px 20px;color:gray;">Your bag is empty.</div>';
  } else {
    cart.forEach((it, i)=>{
      const price = it.price * it.qty;
      total += price;
      const row = document.createElement("div");
      row.className = "cart-line cart-item";
      row.style.cssText = "display:flex;gap:12px;margin-bottom:12px;align-items:center;padding:10px;border-radius:11px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.1);";
      row.innerHTML = `
        <div class="cart-img" style="width:58px;height:58px;flex-shrink:0;border-radius:7px;overflow:hidden;">
          <img src="${it.image}" alt="${it.name}" style="width:100%;height:100%;object-fit:cover;">
        </div>
        <div class="cart-info" style="flex:1;">
          <strong style="display:block;font-size:13px;font-weight:500;">${it.name}</strong>
          <small style="font-size:11px;color:gray;">Size ${it.size} &nbsp;·&nbsp; Qty 
            <button class="btn" style="padding:0 5px;background:transparent;border:1px solid gray;color:inherit;cursor:pointer;" data-qdec="${i}">-</button> 
            ${it.qty} 
            <button class="btn" style="padding:0 5px;background:transparent;border:1px solid gray;color:inherit;cursor:pointer;" data-qinc="${i}">+</button>
          </small>
          <div class="price" style="font-size:13px;margin-top:5px;font-weight:bold;">${formatINR(price)}</div>
        </div>
        <button class="cart-remove btn danger" data-remove="${i}" style="background:transparent;border:none;color:gray;font-size:18px;cursor:pointer;" aria-label="Remove item">✕</button>
      `;
      itemsEl.appendChild(row);
    });
  }
  
  const totalEl = qs("#cartTotal");
  if(totalEl) totalEl.textContent = `${formatINR(total)}`;

  // Bind qty buttons
  qsa("[data-qdec]").forEach(b=> b.addEventListener("click", e=>{
    const idx = +b.getAttribute("data-qdec");
    const cart = getCart();
    cart[idx].qty = Math.max(1, (cart[idx].qty||1)-1);
    setCart(cart); renderCart();
  }));
  qsa("[data-qinc]").forEach(b=> b.addEventListener("click", e=>{
    const idx = +b.getAttribute("data-qinc");
    const cart = getCart();
    cart[idx].qty = (cart[idx].qty||1)+1;
    setCart(cart); renderCart();
  }));
  qsa("[data-remove]").forEach(b=> b.addEventListener("click", e=> removeFromCart(+b.getAttribute("data-remove")) ));
}

document.addEventListener("click", (e)=>{
  if(e.target.id==="cartBtn" || e.target.closest("#cartBtn")) openCart();
  if(e.target.id==="closeCart" || e.target.closest("#closeCart")) closeCart();
  if(e.target.id==="drawerOverlay") closeCart();
});

qs("#clearCartBtn")?.addEventListener("click", clearCart);
qs("#checkoutBtn")?.addEventListener("click", ()=>{
  const cart = getCart();
  if(!cart.length) return alert("Your cart is empty.");
  const lines = cart.map(it=>`• ${it.name} (${it.size}) x${it.qty} — ${formatINR(it.price)} each`);
  const total = cart.reduce((a,b)=>a + b.price*b.qty,0);
  const msg = `Hi! I want to order the following:\n${lines.join("\n")}\nTotal: ${formatINR(total)}\nShipping: Kerala ➝ PAN-India\nCart images: host your images publicly and replace image paths.`;
  window.open(getWAUrl(msg), "_blank");
});

// Header WhatsApp quick button
qs("#whBtn")?.addEventListener("click", (e)=>{
  e.preventDefault();
  const msg = "Hi! I want to know more about shoes details (sizes , colour, how to order).";
  window.open(getWAUrl(msg), "_blank");
})

// Contact form
function openWhatsAppQuick(){
  const name = qs("#name")?.value?.trim() || "Customer";
  const phone = qs("#phone")?.value?.trim() || "";
  const message = qs("#msg")?.value?.trim() || "I'd like a order from your website.";
  const msg = `Hello, I'm ${name}. ${message} My contact: ${phone}`;
  window.open(getWAUrl(msg), "_blank");
}

// ====== Renderers ======
function productCard(p){
  return `
  <a class="card" href="product.html?id=${p.id}" data-anim="rise" style="text-decoration:none;">
    <img src="${p.image}" alt="${p.name}" loading="lazy">
    <div class="body">
      <div class="badge">From ${formatINR(p.price)}</div>
      <div style="margin-top:8px">
        <strong>${p.name}</strong>
      </div>
    </div>
  </a>`
}

function renderProductsGrid(containerId, list){
  const el = qs(containerId);
  if(!el) return;
  el.innerHTML = list.map(productCard).join("");
  
  if (typeof io !== 'undefined') {
    qsa("[data-anim='rise']", el).forEach((card, index) => {
      card.style.transform = "translateY(24px)";
      card.style.opacity = "0";
      card.style.transition = `all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${index * 0.05}s`;
      io.observe(card);
    });
  }
}

function renderTrending(){
  renderProductsGrid("#trendingGrid", PRODUCTS.slice(0,4));
}

function renderAllProducts(){
  renderProductsGrid("#productsGrid", PRODUCTS);
}

// Custom size dropdown logic
function initCustomSelect() {
  const wrapper = qs("#customSizeFilter");
  if (!wrapper) return;
  const trigger = qs(".custom-select-trigger", wrapper);
  const options = qs(".custom-select-options", wrapper);
  const realSelect = qs("#sizeFilter", wrapper);
  const valDisplay = qs(".custom-select-value", wrapper);
  
  // Toggle dropdown
  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    wrapper.classList.toggle("open");
  });
  
  // Close when clicking outside
  document.addEventListener("click", (e) => {
    if (!wrapper.contains(e.target)) {
      wrapper.classList.remove("open");
    }
  });
  
  // Handle option click
  options.addEventListener("click", (e) => {
    const opt = e.target.closest(".custom-option");
    if (!opt) return;
    
    // Update active class
    options.querySelectorAll(".custom-option").forEach(o => o.classList.remove("selected"));
    opt.classList.add("selected");
    
    // Update display text
    valDisplay.textContent = opt.textContent;
    
    // Update real select & dispatch change
    realSelect.value = opt.dataset.value;
    realSelect.dispatchEvent(new Event("change"));
    
    // Close dropdown
    wrapper.classList.remove("open");
  });
}

// Filters on products page
function bindProductFilters(){
  const search = qs("#searchInput");
  const sizeF = qs("#sizeFilter");
  const grid = qs("#productsGrid");
  if(!grid || !search || !sizeF) return;
  function apply(){
    const q = search.value.toLowerCase();
    const size = sizeF.value;
    const list = PRODUCTS.filter(p=>{
      const matchesQ = p.name.toLowerCase().includes(q) || p.tags.some(t=>t.includes(q));
      const matchesSize = !size || p.sizes.includes(size);
      return matchesQ && matchesSize;
    });
    renderProductsGrid("#productsGrid", list);
  }
  search.addEventListener("input", apply);
  sizeF.addEventListener("change", apply);
  apply();
}

// Product detail page
function renderProductDetail(){
  const c = qs("#productContainer");
  if(!c) return;
  
  // Detect if this is the new premium dark UI
  const isDarkUI = !!qs(".product-name", c);
  
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  const p = PRODUCTS.find(x=>x.id===id) || PRODUCTS[0];

  if (isDarkUI) {
    // Populate Dark UI directly
    document.title = `BRIBO-SHOP · ${p.name}`;
    qs(".product-brand", c).textContent = p.brand;
    qs(".product-name", c).innerHTML = p.name.replace(" ", "<br/>");
    qs(".product-sub", c).textContent = p.desc;
    qs(".price-main", c).textContent = p.price.toLocaleString("en-IN");
    if(p.originalPrice) {
      qs(".price-original", c).textContent = formatINR(p.originalPrice);
      qs(".price-pill", c).textContent = `Save ${formatINR(p.originalPrice - p.price)}`;
    } else {
      qs(".price-original", c).style.display = "none";
      qs(".price-pill", c).style.display = "none";
    }
    
    // Breadcrumb
    const bc = qs(".breadcrumb");
    if(bc) bc.lastElementChild.textContent = p.name;
    
    // Images
    const mainImg = document.getElementById("mainImg");
    if(mainImg) {
      mainImg.src = p.image;
      mainImg.alt = p.name;
    }
    
    const thumbsRow = document.getElementById("thumbsRow");
    if(thumbsRow) {
      thumbsRow.innerHTML = p.images.map((img, i) => `
        <div class="thumb ${i===0 ? 'active' : ''}" data-src="${img}">
          <img src="${img}" alt="View ${i+1}"/>
        </div>
      `).join("");
      
      // Re-bind thumbs
      thumbsRow.addEventListener('click', e => {
        const thumb = e.target.closest('.thumb');
        if (!thumb) return;
        thumbsRow.querySelectorAll('.thumb').forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
        const src = thumb.dataset.src;
        if (src && mainImg) mainImg.src = src;
      });
    }
    
    // Sizes
    const sizeGrid = document.getElementById("sizeGrid");
    if(sizeGrid) {
      sizeGrid.innerHTML = p.sizes.map(s => `
        <button class="size-chip" aria-label="Size ${s}">${s}</button>
      `).join("");
      
      let selectedSize = null;
      sizeGrid.addEventListener('click', e => {
        const chip = e.target.closest('.size-chip');
        if(!chip || chip.classList.contains('disabled')) return;
        sizeGrid.querySelectorAll('.size-chip.active').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        selectedSize = chip.textContent;
      });
      
      // Re-bind Quantity
      let qty = 1;
      const qtyVal = document.getElementById('qtyVal');
      const qtyDec = document.getElementById('qtyDec');
      const qtyInc = document.getElementById('qtyInc');
      
      // Remove old listeners by cloning
      if (qtyDec) {
        const newDec = qtyDec.cloneNode(true);
        qtyDec.parentNode.replaceChild(newDec, qtyDec);
        newDec.addEventListener('click', () => { if(qty > 1) { qty--; qtyVal.textContent = qty; } });
      }
      if (qtyInc) {
        const newInc = qtyInc.cloneNode(true);
        qtyInc.parentNode.replaceChild(newInc, qtyInc);
        newInc.addEventListener('click', () => { if(qty < 10) { qty++; qtyVal.textContent = qty; } });
      }
      
      // Re-bind Add to Cart
      const addToCartBtn = document.getElementById('addToCartBtn');
      if (addToCartBtn) {
        const newAdd = addToCartBtn.cloneNode(true);
        addToCartBtn.parentNode.replaceChild(newAdd, addToCartBtn);
        newAdd.addEventListener('click', () => {
          if (!selectedSize) return alert('Please select a size first');
          addToCart({ id: p.id, name: p.name, image: p.image, size: selectedSize, price: p.price, qty });
          // Open cart handled by addToCart
        });
      }
      
      // Re-bind WA order
      const waOrderBtn = document.getElementById('waOrderBtn');
      if (waOrderBtn) {
        const newWa = waOrderBtn.cloneNode(true);
        waOrderBtn.parentNode.replaceChild(newWa, waOrderBtn);
        newWa.addEventListener('click', () => {
          if (!selectedSize) return alert('Please select a size first');
          const total = p.price * qty;
          const msg = `Hi BRIBO.SHOP! I'd like to order:\n\n• ${p.name}\n  Size: ${selectedSize}\n  Qty: ${qty}\n  Price: ${formatINR(total)}\n\nPlease confirm availability.`;
          window.open(getWAUrl(msg), '_blank');
        });
      }
    }

    return; // Don't do the old render
  }

  // Old layout render
  const sizeOptions = p.sizes.map((s)=>`<option value="${s}">${s}</option>`).join("");
  c.innerHTML = `
    <div class="grid">
      <div style="grid-column:span 6">
        <div class="card"><img src="${p.image}" alt="${p.name}"><div class="body"><div class="muted">${p.desc}</div></div></div>
      </div>
      <div style="grid-column:span 6;display:grid;gap:12px">
        <h2>${p.name}</h2>
        <label for="sizeSel">Choose size</label>
        <select id="sizeSel">${sizeOptions}</select>
        <div id="priceRow" class="price">${formatINR(p.price)}</div>
        <div style="display:flex;gap:10px">
          <button id="addToCartBtn" class="btn primary">Add to cart</button>
          <button id="buyWhatsAppBtn" class="btn">Order via WhatsApp</button>
        </div>
      </div>
    </div>
  `;
  const sizeSel = qs("#sizeSel", c);
  
  qs("#addToCartBtn", c).addEventListener("click", ()=>{
    const s = sizeSel.value;
    addToCart({ id:p.id, name:p.name, image:p.image, size:s, price:p.price });
  });

  qs("#buyWhatsAppBtn", c).addEventListener("click", ()=>{
    const s = sizeSel.value;
    const msg = `Hi! I'd like to order: ${p.name} (${s}) — ${formatINR(p.price)}. Image: https://yourdomain.com/${p.image}`;
    window.open(getWAUrl(msg), "_blank");
  });
}

// ====== Premium scroll reveal ======
const io = new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.add("is-revealed");
      if (entry.target.hasAttribute("data-anim")) {
        entry.target.style.transform = "translateY(0)";
        entry.target.style.opacity = "1";
      }
      io.unobserve(entry.target);
    }
  });
},{threshold:0.1, rootMargin: "0px 0px -50px 0px"});

window.addEventListener("DOMContentLoaded", ()=>{
  // Add base reveal classes to major sections automatically
  qsa(".section, .hero, .footer-inner").forEach(el => {
    if(!el.classList.contains("reveal-up")) {
      el.classList.add("reveal-up");
    }
  });
  
  qsa(".reveal-up, .reveal-fade").forEach(el=>{
    io.observe(el);
  });

  // Page-specific renders
  renderTrending();
  renderAllProducts();
  initCustomSelect();
  bindProductFilters();
  renderProductDetail();
  updateCartCount();
});
