/* ============================================
   WHALE'S WATCH — MAIN JAVASCRIPT
   ============================================ */

'use strict';

/* ---- UTILITIES ---- */
const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];

/* ---- CURRENT PAGE ---- */
const PAGE = document.body.dataset.page || 'home';

/* ============================================
   LOADING SCREEN
   ============================================ */
function initLoading() {
  const loader = $('#loading-screen');
  if (!loader) return;
  setTimeout(() => {
    loader.classList.add('hidden');
  }, 1800);
}

/* ============================================
   SCROLL PROGRESS BAR
   ============================================ */
function initScrollProgress() {
  const bar = $('#scroll-progress');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const total = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = total > 0 ? (scrolled / total * 100) + '%' : '0%';
  }, { passive: true });
}

/* ============================================
   STICKY NAVBAR
   ============================================ */
function initNavbar() {
  const nav = $('#navbar');
  if (!nav) return;

  // Scroll effect
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  // Active link
  const links = $$('.nav-links a');
  links.forEach(a => {
    if (a.href === location.href || a.dataset.page === PAGE) {
      a.classList.add('active');
    }
  });

  // Mobile toggle
  const toggle = $('#nav-toggle');
  const navLinks = $('#nav-links-list');
  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      toggle.classList.toggle('active');
    });
    // Close on link click
    $$('.nav-links a', navLinks).forEach(a => {
      a.addEventListener('click', () => navLinks.classList.remove('open'));
    });
  }
}

/* ============================================
   CART & WISHLIST STATE
   ============================================ */
const Store = {
  cart: JSON.parse(localStorage.getItem('ww_cart') || '[]'),
  wishlist: JSON.parse(localStorage.getItem('ww_wishlist') || '[]'),
  save() {
    localStorage.setItem('ww_cart', JSON.stringify(this.cart));
    localStorage.setItem('ww_wishlist', JSON.stringify(this.wishlist));
    this.updateBadges();
  },
  updateBadges() {
    const cartBadge = $('#cart-badge');
    const wishBadge = $('#wish-badge');
    if (cartBadge) cartBadge.textContent = this.cart.reduce((a, i) => a + i.qty, 0);
    if (wishBadge) wishBadge.textContent = this.wishlist.length;
  },
  addToCart(product, qty = 1) {
    const existing = this.cart.find(i => i.id === product.id);
    if (existing) existing.qty += qty;
    else this.cart.push({ ...product, qty });
    this.save();
    showToast(`🛒 ${product.name} added to cart!`, 'cart');
  },
  toggleWishlist(product) {
    const idx = this.wishlist.findIndex(i => i.id === product.id);
    if (idx >= 0) {
      this.wishlist.splice(idx, 1);
      showToast(`💔 Removed from wishlist`, 'remove');
      return false;
    } else {
      this.wishlist.push(product);
      showToast(`❤️ Added to wishlist!`, 'wish');
      return true;
    }
  },
  isWishlisted(id) {
    return this.wishlist.some(i => i.id === id);
  }
};

/* ============================================
   TOAST NOTIFICATIONS
   ============================================ */
function showToast(message, type = 'info', duration = 3500) {
  const container = $('#toast-container');
  if (!container) return;
  const icons = { cart: '🛒', wish: '❤️', remove: '💔', success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span class="toast-icon">${icons[type] || '🔔'}</span><span class="toast-text">${message}</span>`;
  container.appendChild(toast);
  toast.addEventListener('click', () => removeToast(toast));
  setTimeout(() => removeToast(toast), duration);
}

function removeToast(toast) {
  toast.classList.add('removing');
  setTimeout(() => toast.remove(), 300);
}

/* ============================================
   BACK TO TOP
   ============================================ */
function initBackToTop() {
  const btn = $('#back-to-top');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 500);
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ============================================
   SCROLL REVEAL ANIMATIONS
   ============================================ */
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('revealed');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  $$('.reveal, .reveal-left, .reveal-right').forEach(el => observer.observe(el));
}

/* ============================================
   ANIMATED COUNTERS
   ============================================ */
function initCounters() {
  const counters = $$('.achievement-num[data-target]');
  if (!counters.length) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseFloat(el.dataset.target);
      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';
      const duration = 2000;
      const start = performance.now();
      const animate = (now) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = eased * target;
        el.textContent = prefix + (Number.isInteger(target) ? Math.floor(value).toLocaleString() : value.toFixed(1)) + suffix;
        if (progress < 1) requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => observer.observe(c));
}

/* ============================================
   HERO WATCH ANIMATION
   ============================================ */
function initHeroAnimation() {
  if (PAGE !== 'home') return;
  const center = $('.watch-center');
  const left = $('.watch-left');
  const right = $('.watch-right');
  if (!center || !left || !right) return;

  // Phase 1: Center watch appears
  setTimeout(() => {
    center.style.opacity = '1';
    center.style.transform = 'translate(-50%,-50%) scale(1)';
  }, 500);

  // Phase 2: Split into three
  setTimeout(() => {
    center.style.transform = 'translate(-50%,-50%) scale(0.88)';
    center.style.filter = 'drop-shadow(0 0 40px rgba(201,168,76,0.5))';
    left.style.opacity = '1';
    right.style.opacity = '1';
  }, 2000);

  // Floating animation
  const floatWatches = () => {
    const t = Date.now() / 1000;
    if (center) center.style.transform = `translate(-50%,-50%) scale(0.88) translateY(${Math.sin(t * 0.6) * 8}px)`;
    if (left)   left.style.transform   = `translateY(calc(-50% + ${Math.sin(t * 0.5 + 1) * 10}px)) scale(0.75) rotate(-8deg)`;
    if (right)  right.style.transform  = `translateY(calc(-50% + ${Math.sin(t * 0.7 + 2) * 10}px)) scale(0.75) rotate(8deg)`;
    requestAnimationFrame(floatWatches);
  };
  setTimeout(floatWatches, 2500);
}

/* ============================================
   ORDER NOW SCROLL
   ============================================ */
function initOrderNow() {
  const btn = $('#order-now-btn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const section = $('#featured-products');
    if (section) section.scrollIntoView({ behavior: 'smooth' });
  });
}

/* ============================================
   PRODUCT MODAL
   ============================================ */
const productData = [
  {
    id: 'w01', brand: 'Rolex', name: 'Submariner Date', price: '₹12,50,000',
    img: 'images/watch_01.jpg', rating: 5, reviews: 284,
    desc: 'The definitive dive watch. Gold case with black ceramic bezel.',
    specs: {
      'Movement': 'Cal. 3235 Automatic', 'Case': '41mm Gold Oystersteel',
      'Water Resistance': '300m / 1000ft', 'Bezel': 'Black Cerachrom',
      'Bracelet': 'Oyster, Gold', 'Crystal': 'Sapphire',
      'Power Reserve': '70 hours', 'Functions': 'Hours, Minutes, Seconds, Date'
    },
    features: ['Superlative Chronometer certified', 'Glidelock clasp system', 'Triplock triple waterproofness system'],
    material: '18ct Yellow Gold + Oystersteel', warranty: '5 Years International'
  },
  {
    id: 'w02', brand: 'Omega', name: 'Seamaster 300M', price: '₹5,80,000',
    img: 'images/watch_02.jpg', rating: 5, reviews: 196,
    desc: 'Iconic dive watch with co-axial movement and sapphire crystal.',
    specs: {
      'Movement': 'Cal. 8806 Co-Axial', 'Case': '42mm Stainless Steel',
      'Water Resistance': '300m', 'Bezel': 'Blue Ceramic',
      'Bracelet': 'Titanium Mesh', 'Crystal': 'Anti-reflective Sapphire',
      'Power Reserve': '55 hours', 'Functions': 'GMT, Date, Seconds'
    },
    features: ['METAS Master Chronometer Certified', 'Magnetic resistance to 15,000 gauss', 'Helium escape valve'],
    material: 'Grade 2 Titanium + Stainless Steel', warranty: '5 Years International'
  },
  {
    id: 'w03', brand: 'Patek Philippe', name: 'Calatrava 5226G', price: '₹28,00,000',
    img: 'images/watch_03.jpg', rating: 5, reviews: 112,
    desc: 'The pinnacle of dress watchmaking. Rose gold with silk-satin strap.',
    specs: {
      'Movement': 'Cal. 26-330 S C IRM', 'Case': '39mm 18K White Gold',
      'Water Resistance': '30m', 'Bezel': 'Polished White Gold',
      'Strap': 'Shiny Havana Alligator', 'Crystal': 'Sapphire',
      'Power Reserve': '35-45 hours', 'Functions': 'Hours, Minutes, Seconds, Date'
    },
    features: ['Gyromax balance wheel', 'Spiromax balance spring', 'Geneva Seal certified'],
    material: '18K White Gold + Alligator Leather', warranty: '24 Months International'
  },
  {
    id: 'w04', brand: 'TAG Heuer', name: 'Carrera Chronograph', price: '₹3,20,000',
    img: 'images/watch_04.jpg', rating: 4.8, reviews: 321,
    desc: 'Racing DNA with avant-garde chronograph design.',
    specs: {
      'Movement': 'Calibre Heuer 02', 'Case': '44mm Black PVD Steel',
      'Water Resistance': '100m', 'Bezel': 'Tachymeter Scale',
      'Bracelet': 'Alligator Leather', 'Crystal': 'Sapphire',
      'Power Reserve': '80 hours', 'Functions': 'Chronograph, Date'
    },
    features: ['Column-wheel chronograph', 'Vertical clutch', 'Flyback function'],
    material: 'Black PVD Coated Steel', warranty: '3 Years International'
  },
  {
    id: 'w05', brand: 'Tissot', name: 'Gentleman Powermatic 80', price: '₹52,000',
    img: 'images/watch_05.jpg', rating: 4.7, reviews: 445,
    desc: 'Swiss elegance at its finest. Slim, sophisticated, and precise.',
    specs: {
      'Movement': 'ETA Powermatic 80', 'Case': '40mm Stainless Steel',
      'Water Resistance': '100m', 'Bezel': 'Polished Steel',
      'Bracelet': 'Stainless Steel', 'Crystal': 'Sapphire',
      'Power Reserve': '80 hours', 'Functions': 'Hours, Minutes, Seconds, Date'
    },
    features: ['Silicon balance spring', 'Anti-magnetic properties', 'COSC certified'],
    material: 'Brushed + Polished Stainless Steel', warranty: '2 Years International'
  },
  {
    id: 'w06', brand: 'Casio', name: 'G-Shock MTG-B3000', price: '₹89,000',
    img: 'images/watch_01.jpg', rating: 4.9, reviews: 678,
    desc: 'Premium titanium hybrid G-Shock with Bluetooth and triple sensor.',
    specs: {
      'Movement': 'Tough Solar + Bluetooth', 'Case': '56mm Carbon / Titanium',
      'Water Resistance': '200m', 'Bezel': 'Layered Band Structure',
      'Bracelet': 'Resin + Metal', 'Crystal': 'Mineral Glass',
      'Battery': 'Tough Solar', 'Functions': 'Shock Resist, GPS Sync, Thermometer'
    },
    features: ['Triple G Resist structure', 'Bluetooth time calibration', 'Tide & Moon graph'],
    material: 'Carbon Core Guard + Titanium', warranty: '2 Years International'
  },
  {
    id: 'w07', brand: 'Seiko', name: 'Prospex LX SNR029', price: '₹2,40,000',
    img: 'images/watch_02.jpg', rating: 4.8, reviews: 193,
    desc: 'Prestige solar diver with Grand Seiko quality finishing.',
    specs: {
      'Movement': '8X82 Solar', 'Case': '44.8mm Titanium',
      'Water Resistance': '200m', 'Bezel': 'Titanium with Sapphire',
      'Bracelet': 'Titanium', 'Crystal': 'Sapphire',
      'Power Reserve': '6 months', 'Functions': 'Diver, Date, GMT'
    },
    features: ['Lumibrite luminous coating', 'Diashield coating', 'Screw down crown'],
    material: 'Titanium with Lumibrite', warranty: '3 Years International'
  },
  {
    id: 'w08', brand: 'Citizen', name: 'Promaster Sky Eco-Drive', price: '₹68,000',
    img: 'images/watch_03.jpg', rating: 4.7, reviews: 287,
    desc: 'Light-powered perpetual calendar with GPS satellite sync.',
    specs: {
      'Movement': 'H851 Eco-Drive GPS', 'Case': '46mm Titanium',
      'Water Resistance': '100m', 'Bezel': 'Titanium Pusher',
      'Bracelet': 'Titanium', 'Crystal': 'Sapphire',
      'Battery': 'Eco-Drive Solar', 'Functions': 'GPS Sync, Perpetual Calendar'
    },
    features: ['GPS satellite timekeeping', 'Eco-Drive light technology', '620,000 location data'],
    material: 'Super Titanium', warranty: '3 Years International'
  },
  {
    id: 'w09', brand: 'Armani Exchange', name: 'Cayde AX2101', price: '₹18,500',
    img: 'images/watch_04.jpg', rating: 4.5, reviews: 892,
    desc: 'Urban luxury with a bold black IP case and chronograph function.',
    specs: {
      'Movement': 'Quartz Chronograph', 'Case': '46mm Black IP Steel',
      'Water Resistance': '50m', 'Bezel': 'Black IP',
      'Bracelet': 'Black Stainless Steel', 'Crystal': 'Mineral',
      'Battery': 'CR2025', 'Functions': 'Chronograph, Date, 24h'
    },
    features: ['Pushers lock at 2/4/10 o\'clock', 'Screw-back case', 'Milan design'],
    material: 'Black IP Stainless Steel', warranty: '2 Years International'
  },
  {
    id: 'w10', brand: 'Tommy Hilfiger', name: 'Classic TH1791120', price: '₹12,000',
    img: 'images/watch_05.jpg', rating: 4.4, reviews: 1241,
    desc: 'American classic with preppy style and versatile stainless steel case.',
    specs: {
      'Movement': 'Quartz', 'Case': '44mm Stainless Steel',
      'Water Resistance': '50m', 'Bezel': 'Blue Sunray',
      'Bracelet': 'Stainless Steel', 'Crystal': 'Mineral',
      'Battery': 'SR626SW', 'Functions': 'Hours, Minutes, Date'
    },
    features: ['Bold blue dial', 'Three-hand quartz movement', 'Fold-over clasp'],
    material: 'Stainless Steel', warranty: '2 Years International'
  },
  {
    id: 'w11', brand: 'Fossil', name: 'Machine Chronograph', price: '₹14,500',
    img: 'images/watch_01.jpg', rating: 4.5, reviews: 763,
    desc: 'Rugged chronograph with a statement dial and robust construction.',
    specs: {
      'Movement': 'Quartz Chronograph', 'Case': '45mm Stainless Steel',
      'Water Resistance': '50m', 'Bezel': 'Tachymeter',
      'Bracelet': 'Stainless Steel', 'Crystal': 'Mineral',
      'Battery': 'CR2025', 'Functions': 'Chronograph, Date'
    },
    features: ['Guilloche pattern dial', 'Pushers at 2 and 4 o\'clock', 'Fold-over clasp'],
    material: 'Polished/Brushed Stainless Steel', warranty: '2 Years International'
  },
  {
    id: 'w12', brand: 'Rolex', name: 'Datejust 41', price: '₹8,90,000',
    img: 'images/watch_02.jpg', rating: 5, reviews: 198,
    desc: 'Timeless elegance with the iconic cyclops date lens.',
    specs: {
      'Movement': 'Cal. 3235 Automatic', 'Case': '41mm Oystersteel',
      'Water Resistance': '100m', 'Bezel': 'Domed Smooth',
      'Bracelet': 'Jubilee', 'Crystal': 'Sapphire with Cyclops',
      'Power Reserve': '70 hours', 'Functions': 'Hours, Minutes, Seconds, Date'
    },
    features: ['Cyclops date magnification', 'Jubilee bracelet', 'Superlative Chronometer'],
    material: 'Oystersteel', warranty: '5 Years International'
  },
  {
    id: 'w13', brand: 'Omega', name: 'Constellation 41mm', price: '₹4,20,000',
    img: 'images/watch_03.jpg', rating: 4.9, reviews: 156,
    desc: 'Co-Axial precision in an elegant integrated bracelet design.',
    specs: {
      'Movement': 'Cal. 8700 Co-Axial', 'Case': '41mm Steel/Gold',
      'Water Resistance': '100m', 'Bezel': 'Claws Design',
      'Bracelet': 'Integrated Steel/Gold', 'Crystal': 'Sapphire',
      'Power Reserve': '60 hours', 'Functions': 'Date, Seconds'
    },
    features: ['METAS Certified', 'Tungsten Rotor', 'Co-Axial escapement'],
    material: 'Stainless Steel + Sedna Gold', warranty: '5 Years International'
  },
  {
    id: 'w14', brand: 'TAG Heuer', name: 'Monaco Calibre 12', price: '₹5,60,000',
    img: 'images/watch_04.jpg', rating: 4.8, reviews: 97,
    desc: 'The legendary square chronograph that changed watchmaking.',
    specs: {
      'Movement': 'Calibre 12 Automatic', 'Case': '39mm x 39mm Steel',
      'Water Resistance': '100m', 'Bezel': 'Square Polished',
      'Bracelet': 'Navy Blue Leather', 'Crystal': 'Sapphire',
      'Power Reserve': '40 hours', 'Functions': 'Chronograph, Date'
    },
    features: ['Iconic square case design', 'Left-hand crown', 'Steve McQueen heritage'],
    material: 'Brushed/Polished Stainless Steel', warranty: '3 Years International'
  },
  {
    id: 'w15', brand: 'Seiko', name: 'Presage Sharp Edge', price: '₹1,80,000',
    img: 'images/watch_05.jpg', rating: 4.7, reviews: 241,
    desc: 'Japanese craftsmanship meets Arita porcelain dial artistry.',
    specs: {
      'Movement': '6R55 Automatic', 'Case': '40.2mm Stainless Steel',
      'Water Resistance': '100m', 'Bezel': 'Polished',
      'Bracelet': 'Stainless Steel', 'Crystal': 'Sapphire',
      'Power Reserve': '72 hours', 'Functions': 'Date, Reserve Indicator'
    },
    features: ['Arita porcelain dial', 'Sharp Edge design concept', '24 jewels'],
    material: 'Stainless Steel with Porcelain Dial', warranty: '2 Years International'
  },
  {
    id: 'w16', brand: 'Citizen', name: 'Attesa ACT-Line', price: '₹1,12,000',
    img: 'images/watch_01.jpg', rating: 4.6, reviews: 178,
    desc: 'Super-titanium construction with perpetual chronograph.',
    specs: {
      'Movement': 'H870 Eco-Drive Perpetual', 'Case': '43mm Super Titanium',
      'Water Resistance': '100m', 'Bezel': 'Super Titanium',
      'Bracelet': 'Super Titanium', 'Crystal': 'Sapphire',
      'Battery': 'Eco-Drive Solar', 'Functions': 'Perpetual Calendar, Chronograph'
    },
    features: ['Duratect surface treatment', 'Integrated chronograph', 'Multi-frequency radio calibration'],
    material: 'Super Titanium (5x harder steel)', warranty: '3 Years International'
  },
  {
    id: 'w17', brand: 'Fossil', name: 'Neutra Chronograph', price: '₹11,500',
    img: 'images/watch_02.jpg', rating: 4.4, reviews: 532,
    desc: 'Clean-dial minimalism with sub-dial chronograph complications.',
    specs: {
      'Movement': 'Quartz Chronograph', 'Case': '44mm Stainless Steel',
      'Water Resistance': '50m', 'Bezel': 'Flat Polished',
      'Bracelet': 'Brown Leather', 'Crystal': 'Mineral',
      'Battery': 'SR626SW', 'Functions': 'Chronograph, Date'
    },
    features: ['Minimalist white dial', 'Brown leather strap', 'Gold tone accents'],
    material: 'Stainless Steel + Leather', warranty: '2 Years International'
  },
  {
    id: 'w18', brand: 'Armani Exchange', name: 'Leonardo AX2198', price: '₹22,000',
    img: 'images/watch_03.jpg', rating: 4.5, reviews: 614,
    desc: 'Italian luxury aesthetic with connected smartwatch capabilities.',
    specs: {
      'Movement': 'Fossil Q Hybrid', 'Case': '46mm Rose Gold Steel',
      'Water Resistance': '50m', 'Bezel': 'Rose Gold IP',
      'Bracelet': 'Rose Gold Stainless Steel', 'Crystal': 'Mineral',
      'Battery': 'CR2025', 'Functions': 'Activity, Notification, Sleep Track'
    },
    features: ['Never Fully Charge concept', 'Customizable functions', 'Analog hybrid smart'],
    material: 'Rose Gold IP Stainless Steel', warranty: '2 Years International'
  },
  {
    id: 'w19', brand: 'Tommy Hilfiger', name: 'Multieye TH1791633', price: '₹15,500',
    img: 'images/watch_04.jpg', rating: 4.4, reviews: 389,
    desc: 'Bold multi-eye dial with navy blue strap for the modern man.',
    specs: {
      'Movement': 'Quartz Multi-function', 'Case': '46mm Stainless Steel',
      'Water Resistance': '50m', 'Bezel': 'Polished',
      'Bracelet': 'Navy Canvas', 'Crystal': 'Mineral',
      'Battery': 'SR626SW', 'Functions': 'GMT, Chronograph, Date'
    },
    features: ['Canvas NATO strap', 'Triple window date', 'American flag logo'],
    material: 'Stainless Steel + Canvas', warranty: '2 Years International'
  },
  {
    id: 'w20', brand: 'Casio', name: 'Edifice EFR-570', price: '₹25,000',
    img: 'images/watch_05.jpg', rating: 4.6, reviews: 743,
    desc: 'Racing-inspired chronograph with brilliant carbon fiber accents.',
    specs: {
      'Movement': 'Quartz Chronograph', 'Case': '50mm Steel',
      'Water Resistance': '100m', 'Bezel': 'Tachymeter IP',
      'Bracelet': 'Stainless Steel', 'Crystal': 'Mineral',
      'Battery': 'CR2016', 'Functions': '1/100s Chronograph, World Time, Alarm'
    },
    features: ['World time 39 zones', '1/100 second stopwatch', 'Carbon fiber pattern'],
    material: 'Stainless Steel + Carbon Fiber Resin', warranty: '2 Years International'
  }
];

/* ============================================
   PRODUCT MODAL LOGIC
   ============================================ */
function initModal() {
  const overlay = $('#product-modal');
  if (!overlay) return;
  const closeBtn = overlay.querySelector('.modal-close');
  closeBtn && closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
}

function openModal(id) {
  const p = productData.find(x => x.id === id);
  if (!p) return;
  const overlay = $('#product-modal');
  if (!overlay) return;

  const imgEl = overlay.querySelector('.modal-img');
  const brandEl = overlay.querySelector('.modal-brand');
  const nameEl = overlay.querySelector('.modal-name');
  const priceEl = overlay.querySelector('.modal-price');
  const specsBody = overlay.querySelector('.spec-table');
  const featList = overlay.querySelector('.modal-features-list');

  if (imgEl) imgEl.src = p.img;
  if (brandEl) brandEl.textContent = p.brand;
  if (nameEl) nameEl.textContent = p.name;
  if (priceEl) priceEl.textContent = p.price;

  if (specsBody) {
    specsBody.innerHTML = Object.entries(p.specs).map(([k, v]) =>
      `<tr><td>${k}</td><td>${v}</td></tr>`
    ).join('');
  }

  if (featList) {
    featList.innerHTML = p.features.map(f => `<li>✦ ${f}</li>`).join('');
  }

  // Material & Warranty
  const matEl = overlay.querySelector('.modal-material');
  const warEl = overlay.querySelector('.modal-warranty');
  if (matEl) matEl.textContent = p.material;
  if (warEl) warEl.textContent = p.warranty;

  // Add to cart button
  const cartBtn = overlay.querySelector('.modal-add-cart');
  if (cartBtn) {
    cartBtn.onclick = () => { Store.addToCart({ id: p.id, name: `${p.brand} ${p.name}`, price: p.price }); };
  }

  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const overlay = $('#product-modal');
  if (!overlay) return;
  overlay.classList.remove('open');
  document.body.style.overflow = '';
}

/* ============================================
   RENDER FEATURED PRODUCTS (Home Page)
   ============================================ */
function renderFeaturedProducts() {
  const grid = $('#featured-products-grid');
  if (!grid) return;
  const featured = productData.slice(0, 6);
  grid.innerHTML = featured.map(p => `
    <div class="product-card reveal">
      <div class="product-img-wrap">
        <button class="show-more-btn" onclick="openModal('${p.id}')">Show More</button>
        <button class="product-wishlist ${Store.isWishlisted(p.id) ? 'active' : ''}" data-id="${p.id}" onclick="handleWishlist(this,'${p.id}')">
          ${Store.isWishlisted(p.id) ? '❤️' : '🤍'}
        </button>
        <img src="${p.img}" alt="${p.brand} ${p.name}" loading="lazy">
      </div>
      <div class="product-info">
        <div class="product-brand">${p.brand}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-rating">
          <span class="stars">${'★'.repeat(Math.floor(p.rating))}${p.rating % 1 ? '½' : ''}</span>
          <span class="rating-count">(${p.reviews})</span>
        </div>
        <div class="product-desc">${p.desc}</div>
        <div class="product-footer">
          <span class="product-price">${p.price}</span>
          <button class="buy-now-btn" onclick="Store.addToCart({id:'${p.id}',name:'${p.brand} ${p.name}',price:'${p.price}'})">Buy Now</button>
        </div>
      </div>
    </div>
  `).join('');
  initScrollReveal();
}

/* ============================================
   RENDER CATALOG (Products Page)
   ============================================ */
function renderCatalog(filter = 'all') {
  const grid = $('#catalog-grid');
  if (!grid) return;
  let products = productData;
  if (filter !== 'all') {
    products = productData.filter(p => p.brand.toLowerCase() === filter.toLowerCase());
  }
  grid.innerHTML = products.map(p => `
    <div class="catalog-card reveal" data-brand="${p.brand.toLowerCase()}">
      <div class="catalog-img-wrap">
        <button class="show-more-btn" onclick="openModal('${p.id}')">Show More</button>
        <img src="${p.img}" alt="${p.brand} ${p.name}" loading="lazy">
      </div>
      <div class="catalog-info">
        <div class="catalog-brand">${p.brand}</div>
        <div class="catalog-name">${p.name}</div>
        <div class="qty-selector">
          <button class="qty-btn" onclick="changeQty(this,-1)">−</button>
          <span class="qty-display">1</span>
          <button class="qty-btn" onclick="changeQty(this,1)">+</button>
        </div>
        <div class="catalog-footer">
          <span class="catalog-price">${p.price}</span>
          <button class="add-cart-btn" onclick="addFromCatalog(this,'${p.id}')">Add to Cart</button>
        </div>
      </div>
    </div>
  `).join('');
  initScrollReveal();
}

function changeQty(btn, delta) {
  const selector = btn.parentElement;
  const display = selector.querySelector('.qty-display');
  let qty = parseInt(display.textContent) + delta;
  if (qty < 1) qty = 1;
  if (qty > 99) qty = 99;
  display.textContent = qty;
}

function addFromCatalog(btn, id) {
  const selector = btn.closest('.catalog-info').querySelector('.qty-display');
  const qty = parseInt(selector ? selector.textContent : '1');
  const p = productData.find(x => x.id === id);
  if (p) Store.addToCart({ id: p.id, name: `${p.brand} ${p.name}`, price: p.price }, qty);
}

/* ============================================
   WISHLIST TOGGLE
   ============================================ */
function handleWishlist(btn, id) {
  const p = productData.find(x => x.id === id);
  if (!p) return;
  const added = Store.toggleWishlist({ id: p.id, name: `${p.brand} ${p.name}` });
  btn.innerHTML = added ? '❤️' : '🤍';
  btn.classList.toggle('active', added);
}

/* ============================================
   PRODUCT FILTERS
   ============================================ */
function initFilters() {
  const filterBtns = $$('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderCatalog(btn.dataset.filter);
    });
  });
}

/* ============================================
   CONTACT FORM
   ============================================ */
function initContactForm() {
  const form = $('#contact-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('.form-submit');
    btn.textContent = 'Sending...';
    btn.disabled = true;
    setTimeout(() => {
      showToast('✅ Message sent successfully! We\'ll respond within 24 hours.', 'success', 5000);
      form.reset();
      btn.innerHTML = '<span>Send Message</span><span>✉️</span>';
      btn.disabled = false;
    }, 1500);
  });
}

/* ============================================
   AUTH FORMS
   ============================================ */
function initAuthForms() {
  const signinForm = $('#signin-form');
  const signupForm = $('#signup-form');

  if (signinForm) {
    signinForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = signinForm.querySelector('button[type=submit]');
      btn.textContent = 'Signing In...';
      btn.disabled = true;
      setTimeout(() => {
        showToast('✅ Welcome back to Whale\'s Watch!', 'success');
        setTimeout(() => window.location.href = 'index.html', 1500);
      }, 1200);
    });
  }

  if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const pass = $('#signup-password').value;
      const confirm = $('#signup-confirm').value;
      if (pass !== confirm) {
        showToast('❌ Passwords do not match!', 'error');
        return;
      }
      const btn = signupForm.querySelector('button[type=submit]');
      btn.textContent = 'Creating Account...';
      btn.disabled = true;
      setTimeout(() => {
        showToast('✅ Account created! Welcome to Whale\'s Watch!', 'success');
        setTimeout(() => window.location.href = 'index.html', 1500);
      }, 1500);
    });
  }
}

/* ============================================
   BACKGROUND PARTICLE EFFECT
   ============================================ */
function initParticles() {
  const canvas = $('#bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const COLORS = ['rgba(201,168,76,', 'rgba(0,102,255,', 'rgba(124,58,237,'];
  for (let i = 0; i < 60; i++) {
    particles.push({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1.5 + 0.3,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      c: COLORS[Math.floor(Math.random() * COLORS.length)],
      a: Math.random() * 0.5 + 0.1
    });
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.c + p.a + ')';
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  draw();
}

/* ============================================
   ANIMATED GRADIENT BACKGROUND
   ============================================ */
function initAnimatedBg() {
  const heroBg = $('.hero-bg');
  if (!heroBg) return;
  let t = 0;
  function animateBg() {
    t += 0.003;
    const x = 50 + Math.sin(t) * 10;
    const y = Math.cos(t * 0.7) * 5;
    heroBg.style.background = `
      radial-gradient(ellipse at ${x}% ${5 + y}%, rgba(201,168,76,0.09) 0%, transparent 65%),
      radial-gradient(ellipse at ${80 + Math.sin(t*1.3)*5}% 50%, rgba(0,102,255,0.06) 0%, transparent 55%),
      radial-gradient(ellipse at ${20 + Math.cos(t*0.9)*5}% 80%, rgba(124,58,237,0.05) 0%, transparent 55%)
    `;
    requestAnimationFrame(animateBg);
  }
  animateBg();
}

/* ============================================
   PAGE TRANSITION
   ============================================ */
function initPageTransitions() {
  const overlay = $('#page-transition');
  if (!overlay) return;

  // Fade in on load
  overlay.classList.add('leaving');
  setTimeout(() => overlay.style.display = 'none', 500);

  // Intercept navigation
  document.querySelectorAll('a[href$=".html"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href || href.startsWith('http') || href.startsWith('#')) return;
      e.preventDefault();
      overlay.style.display = 'block';
      overlay.classList.remove('leaving');
      overlay.classList.add('entering');
      setTimeout(() => window.location.href = href, 400);
    });
  });
}

/* ============================================
   INIT ALL
   ============================================ */
document.addEventListener('DOMContentLoaded', () => {
  initLoading();
  initScrollProgress();
  initNavbar();
  initScrollReveal();
  initBackToTop();
  initCounters();
  initModal();
  initParticles();
  initAnimatedBg();
  initPageTransitions();
  Store.updateBadges();

  if (PAGE === 'home') {
    initHeroAnimation();
    initOrderNow();
    renderFeaturedProducts();
  }
  if (PAGE === 'products') {
    renderCatalog();
    initFilters();
  }
  if (PAGE === 'contact') {
    initContactForm();
  }
  if (PAGE === 'signin' || PAGE === 'signup') {
    initAuthForms();
  }
});

// Expose global functions
window.openModal = openModal;
window.handleWishlist = handleWishlist;
window.changeQty = changeQty;
window.addFromCatalog = addFromCatalog;
window.Store = Store;
window.showToast = showToast;
