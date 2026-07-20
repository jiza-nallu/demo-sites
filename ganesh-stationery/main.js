// Ganesh Stationery - Shared JS Logic (Cart, Dark Mode, Mobile Nav)

document.addEventListener('DOMContentLoaded', () => {
  // Initialize subsystems
  initDarkMode();
  initMobileNav();
  initCart();
  initContactForm();
  
  // Highlight active link in header based on current file name
  highlightActiveLink();
});

// ==========================================
// 1. Dark/Light Mode Manager
// ==========================================
function initDarkMode() {
  const htmlEl = document.documentElement;
  
  // Determine initial theme
  const savedTheme = localStorage.getItem('theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = savedTheme === 'dark' || (!savedTheme && systemPrefersDark);
  
  if (isDark) {
    htmlEl.classList.add('dark');
  } else {
    htmlEl.classList.remove('dark');
  }

  // Inject a beautiful Dark Mode toggle button into the header trailing icons
  // We locate the flex container in the header trailing area (containing cart/profile buttons)
  const headerTrailing = document.querySelector('header .flex.items-center.gap-4, nav .flex.gap-4, nav .flex.items-center.gap-4');
  if (headerTrailing) {
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'theme-toggle-btn text-primary dark:text-primary-fixed hover:text-secondary dark:hover:text-secondary-fixed-dim transition-colors duration-200 cursor-pointer p-1 rounded-full hover:bg-outline-variant/10';
    toggleBtn.setAttribute('aria-label', 'Toggle Light/Dark Theme');
    toggleBtn.innerHTML = `
      <span class="material-symbols-outlined block text-[24px]">
        ${isDark ? 'light_mode' : 'dark_mode'}
      </span>
    `;
    
    // Insert toggle button before the mobile menu button (if exists) or at the beginning
    const mobileToggle = headerTrailing.querySelector('.md\\:hidden, button[aria-label="menu"]');
    if (mobileToggle) {
      headerTrailing.insertBefore(toggleBtn, mobileToggle);
    } else {
      headerTrailing.prepend(toggleBtn);
    }

    // Toggle theme action
    toggleBtn.addEventListener('click', () => {
      const isCurrentlyDark = htmlEl.classList.toggle('dark');
      localStorage.setItem('theme', isCurrentlyDark ? 'dark' : 'light');
      
      // Update toggle icon
      const icon = toggleBtn.querySelector('.material-symbols-outlined');
      if (icon) {
        icon.textContent = isCurrentlyDark ? 'light_mode' : 'dark_mode';
      }
    });
  }
}

// ==========================================
// 2. Mobile Navigation Drawer
// ==========================================
function initMobileNav() {
  // Inject Mobile Nav overlay and drawer into document if they don't exist
  if (!document.getElementById('mobileNavOverlay')) {
    const overlay = document.createElement('div');
    overlay.id = 'mobileNavOverlay';
    overlay.className = 'mobile-nav-overlay';
    document.body.appendChild(overlay);
  }
  
  if (!document.getElementById('mobileNavDrawer')) {
    const drawer = document.createElement('div');
    drawer.id = 'mobileNavDrawer';
    drawer.className = 'mobile-nav-drawer';
    drawer.innerHTML = `
      <div class="flex justify-between items-center mb-12">
        <span class="font-headline-md text-headline-md font-bold text-primary dark:text-primary-fixed">Ganesh Stationery</span>
        <button class="text-primary dark:text-primary-fixed hover:text-secondary transition-colors cursor-pointer p-1" id="closeMobileNavBtn" aria-label="Close Menu">
          <span class="material-symbols-outlined text-[28px]">close</span>
        </button>
      </div>
      <nav class="flex flex-col gap-6 text-lg font-medium">
        <a href="index.html" class="mobile-nav-link text-on-surface-variant dark:text-on-surface-variant/80 hover:text-secondary transition-colors py-2 border-b border-outline-variant/20">Home</a>
        <a href="about.html" class="mobile-nav-link text-on-surface-variant dark:text-on-surface-variant/80 hover:text-secondary transition-colors py-2 border-b border-outline-variant/20">About Us</a>
        <a href="contact.html" class="mobile-nav-link text-on-surface-variant dark:text-on-surface-variant/80 hover:text-secondary transition-colors py-2 border-b border-outline-variant/20">Contact Us</a>
      </nav>
      <div class="mt-auto pt-8 border-t border-outline-variant/30 flex flex-col gap-2 text-sm text-on-surface-variant/75">
        <span>Salem, Tamil Nadu, India</span>
        <span>+91 95633 24598</span>
        <span>contact@ganeshstationery.in</span>
      </div>
    `;
    document.body.appendChild(drawer);
  }

  const overlay = document.getElementById('mobileNavOverlay');
  const drawer = document.getElementById('mobileNavDrawer');
  const closeBtn = document.getElementById('closeMobileNavBtn');
  
  // Find hamburger menu button on page
  const menuButtons = document.querySelectorAll('button[aria-label="menu"], button.md\\:hidden');
  
  const toggleMobileNav = (open) => {
    if (open) {
      overlay.classList.add('active');
      drawer.classList.add('active');
      document.body.style.overflow = 'hidden';
    } else {
      overlay.classList.remove('active');
      drawer.classList.remove('active');
      document.body.style.overflow = '';
    }
  };

  menuButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      toggleMobileNav(true);
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', () => toggleMobileNav(false));
  if (overlay) overlay.addEventListener('click', () => toggleMobileNav(false));
}

// ==========================================
// 3. Interactive Shopping Cart System
// ==========================================
let cart = [];

function initCart() {
  // Load existing cart items
  try {
    const savedCart = localStorage.getItem('ganesh_cart');
    if (savedCart) cart = JSON.parse(savedCart);
  } catch (e) {
    cart = [];
  }

  // Inject Cart drawer and overlay markup
  if (!document.getElementById('cartOverlay')) {
    const overlay = document.createElement('div');
    overlay.id = 'cartOverlay';
    overlay.className = 'cart-drawer-overlay';
    document.body.appendChild(overlay);
  }

  if (!document.getElementById('cartDrawer')) {
    const drawer = document.createElement('div');
    drawer.id = 'cartDrawer';
    drawer.className = 'cart-drawer';
    drawer.innerHTML = `
      <div class="flex justify-between items-center p-6 border-b border-outline-variant/30">
        <h3 class="font-headline-md text-headline-md text-primary dark:text-primary-fixed font-bold">Shopping Cart</h3>
        <button class="text-primary dark:text-primary-fixed hover:text-secondary transition-colors cursor-pointer p-1" id="closeCartBtn" aria-label="Close Cart">
          <span class="material-symbols-outlined text-[28px]">close</span>
        </button>
      </div>
      <div class="flex-grow overflow-y-auto p-6 space-y-6" id="cartItemsList">
        <!-- Rendered dynamically -->
      </div>
      <div class="p-6 border-t border-outline-variant/30 bg-surface-container-low dark:bg-surface-container-low/50">
        <div class="flex justify-between items-center mb-6">
          <span class="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Subtotal</span>
          <span class="font-headline-md text-headline-md text-primary dark:text-primary-fixed font-bold" id="cartSubtotal">$0.00</span>
        </div>
        <button class="btn-primary w-full py-4 text-center cursor-pointer font-bold tracking-wider" id="checkoutBtn">Proceed to Checkout</button>
      </div>
    `;
    document.body.appendChild(drawer);
  }

  const overlay = document.getElementById('cartOverlay');
  const drawer = document.getElementById('cartDrawer');
  const closeBtn = document.getElementById('closeCartBtn');
  const checkoutBtn = document.getElementById('checkoutBtn');

  // Find all cart triggers (buttons containing shopping_cart icon)
  const cartButtons = [];
  document.querySelectorAll('button').forEach(btn => {
    const hasCartIcon = btn.querySelector('.material-symbols-outlined') && 
                        (btn.querySelector('.material-symbols-outlined').textContent.trim() === 'shopping_cart' || 
                         btn.getAttribute('aria-label') === 'shopping_cart');
    if (hasCartIcon || btn.getAttribute('aria-label') === 'shopping_cart') {
      cartButtons.push(btn);
    }
  });

  const toggleCart = (open) => {
    if (open) {
      renderCartItems();
      overlay.classList.add('active');
      drawer.classList.add('active');
      document.body.style.overflow = 'hidden';
    } else {
      overlay.classList.remove('active');
      drawer.classList.remove('active');
      document.body.style.overflow = '';
    }
  };

  // Wire cart toggle buttons
  cartButtons.forEach(btn => {
    // Add layout relative badge wrapper
    btn.style.position = 'relative';
    
    // Add cart badge if it doesn't exist
    let badge = btn.querySelector('.cart-badge');
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'cart-badge absolute -top-1 -right-1 bg-secondary text-primary text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full scale-0 transition-transform duration-200';
      btn.appendChild(badge);
    }
    
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      toggleCart(true);
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', () => toggleCart(false));
  if (overlay) overlay.addEventListener('click', () => toggleCart(false));
  
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
      }
      alert('Thank you for your order! Checkout simulation successful.');
      cart = [];
      saveCart();
      updateCartBadges();
      toggleCart(false);
    });
  }

  // Wire "Add to Cart" triggers on Product Cards
  document.querySelectorAll('.level-1-card').forEach(card => {
    const addBtn = card.querySelector('button.btn-secondary, button.btn-primary');
    // If it's a card with "Add to Cart" button or "View Details" (we'll make View Details do Add to Cart for simulation)
    if (addBtn) {
      const isAddToCart = addBtn.textContent.trim() === 'Add to Cart' || addBtn.textContent.trim() === 'View Details';
      if (isAddToCart) {
        // Collect card details
        const titleEl = card.querySelector('h3');
        const priceEl = card.querySelector('span.font-label-sm');
        const imgEl = card.querySelector('img');
        
        if (titleEl && priceEl) {
          const title = titleEl.textContent.trim();
          const priceText = priceEl.textContent.trim();
          // Extract numerical price from string, e.g. "$24.00" or "From $45.00" -> 24.0 or 45.0
          const priceVal = parseFloat(priceText.replace(/[^0-9.]/g, ''));
          const image = imgEl ? imgEl.src : '';
          
          // Style the button slightly on hover to give tactile click feedback
          addBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation(); // Avoid triggering card navigation
            
            addToCart({
              id: title.toLowerCase().replace(/\s+/g, '-'),
              title: title,
              price: priceVal,
              image: image,
              quantity: 1
            });
            
            // Temporary button confirmation feedback
            const originalText = addBtn.textContent;
            addBtn.textContent = 'Added!';
            addBtn.style.backgroundColor = 'var(--color-tertiary)';
            addBtn.style.color = 'var(--color-on-tertiary)';
            
            setTimeout(() => {
              addBtn.textContent = originalText;
              addBtn.style.backgroundColor = '';
              addBtn.style.color = '';
            }, 1000);
          });
        }
      }
    }
  });

  // Run initial updates
  updateCartBadges();
}

function addToCart(product) {
  const existingItemIndex = cart.findIndex(item => item.id === product.id);
  if (existingItemIndex > -1) {
    cart[existingItemIndex].quantity += 1;
  } else {
    cart.push(product);
  }
  
  saveCart();
  updateCartBadges();
  
  // Pulse badge
  document.querySelectorAll('.cart-badge').forEach(badge => {
    badge.classList.remove('badge-pulse');
    void badge.offsetWidth; // Trigger reflow to restart animation
    badge.classList.add('badge-pulse');
  });
}

function updateCartBadges() {
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll('.cart-badge').forEach(badge => {
    if (totalCount > 0) {
      badge.textContent = totalCount;
      badge.classList.remove('scale-0');
      badge.classList.add('scale-100');
    } else {
      badge.classList.remove('scale-100');
      badge.classList.add('scale-0');
    }
  });
}

function renderCartItems() {
  const listEl = document.getElementById('cartItemsList');
  const subtotalEl = document.getElementById('cartSubtotal');
  
  if (!listEl) return;
  
  if (cart.length === 0) {
    listEl.innerHTML = `
      <div class="flex flex-col items-center justify-center h-64 text-center text-on-surface-variant/60">
        <span class="material-symbols-outlined text-[64px] mb-4 opacity-50">shopping_bag</span>
        <span class="font-bold block text-primary dark:text-primary-fixed mb-1">Your cart is empty</span>
        <span class="text-sm">Add premium essentials to get started.</span>
      </div>
    `;
    subtotalEl.textContent = '$0.00';
    return;
  }
  
  let listHtml = '';
  let subtotal = 0;
  
  cart.forEach((item, index) => {
    const itemTotal = item.price * item.quantity;
    subtotal += itemTotal;
    
    listHtml += `
      <div class="flex gap-4 items-center border-b border-outline-variant/20 pb-4 last:border-0 last:pb-0">
        <div class="w-16 h-16 rounded overflow-hidden bg-surface-container-high border border-outline-variant/30 flex-shrink-0">
          <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover">
        </div>
        <div class="flex-grow min-w-0">
          <h4 class="font-bold text-primary dark:text-primary-fixed truncate text-sm mb-1">${item.title}</h4>
          <span class="text-xs text-secondary font-bold block mb-2">$${item.price.toFixed(2)}</span>
          <div class="flex items-center gap-2">
            <button onclick="adjustQty('${item.id}', -1)" class="w-6 h-6 rounded border border-outline-variant/50 flex items-center justify-center text-xs hover:bg-surface-container-high transition-colors cursor-pointer" aria-label="Decrease quantity">-</button>
            <span class="text-xs font-bold w-6 text-center">${item.quantity}</span>
            <button onclick="adjustQty('${item.id}', 1)" class="w-6 h-6 rounded border border-outline-variant/50 flex items-center justify-center text-xs hover:bg-surface-container-high transition-colors cursor-pointer" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <div class="flex flex-col items-end gap-2">
          <span class="text-sm font-bold text-primary dark:text-primary-fixed">$${itemTotal.toFixed(2)}</span>
          <button onclick="removeFromCart('${item.id}')" class="text-on-surface-variant/60 hover:text-error transition-colors cursor-pointer p-1" aria-label="Remove item">
            <span class="material-symbols-outlined text-[18px]">delete</span>
          </button>
        </div>
      </div>
    `;
  });
  
  listEl.innerHTML = listHtml;
  subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
}

// Exposed to window for onclick handlers in cart drawer
window.adjustQty = function(id, amount) {
  const index = cart.findIndex(item => item.id === id);
  if (index > -1) {
    cart[index].quantity += amount;
    if (cart[index].quantity <= 0) {
      cart.splice(index, 1);
    }
    saveCart();
    updateCartBadges();
    renderCartItems();
  }
};

window.removeFromCart = function(id) {
  const index = cart.findIndex(item => item.id === id);
  if (index > -1) {
    cart.splice(index, 1);
    saveCart();
    updateCartBadges();
    renderCartItems();
  }
};

function saveCart() {
  localStorage.setItem('ganesh_cart', JSON.stringify(cart));
}

// ==========================================
// 4. Contact Form Validation & Toast Notification
// ==========================================
function initContactForm() {
  const form = document.querySelector('form');
  if (!form) return;

  // Inject toast container
  if (!document.getElementById('successToast')) {
    const toast = document.createElement('div');
    toast.id = 'successToast';
    toast.className = 'toast-success';
    toast.innerHTML = `
      <span class="material-symbols-outlined text-[24px]">check_circle</span>
      <div>
        <span class="font-bold block text-sm">Message Sent!</span>
        <span class="text-xs opacity-90 block">We have received your message and will respond within 24 hours.</span>
      </div>
    `;
    document.body.appendChild(toast);
  }

  const toast = document.getElementById('successToast');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Simple verification
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const messageInput = document.getElementById('message');
    
    let valid = true;

    [nameInput, emailInput, messageInput].forEach(input => {
      if (!input) return;
      if (input.value.trim() === '') {
        input.style.borderColor = 'var(--color-error)';
        valid = false;
      } else {
        input.style.borderColor = '';
      }
    });

    if (emailInput && emailInput.value.trim() !== '') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailInput.value.trim())) {
        emailInput.style.borderColor = 'var(--color-error)';
        valid = false;
      }
    }

    if (valid) {
      // Trigger dynamic toast
      toast.classList.add('active');
      
      // Clear form
      form.reset();
      
      // Remove toast after 4 seconds
      setTimeout(() => {
        toast.classList.remove('active');
      }, 4000);
    }
  });

  // Clear errors on input
  form.querySelectorAll('input, textarea').forEach(input => {
    input.addEventListener('input', () => {
      input.style.borderColor = '';
    });
  });
}

// ==========================================
// 5. Active Link Highlighting
// ==========================================
function highlightActiveLink() {
  // Get filename from window location
  const path = window.location.pathname;
  const page = path.split('/').pop() || 'index.html';
  
  // Highlight links in primary navigation
  document.querySelectorAll('nav a, header nav a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === page || (page === 'index.html' && href === '#') || (page === 'index.html' && href === '/')) {
      link.classList.add('nav-link-active');
      link.classList.remove('text-on-surface-variant', 'dark:text-on-surface-variant');
    } else {
      link.classList.remove('nav-link-active');
    }
  });

  // Highlight links in mobile menu drawer
  document.querySelectorAll('#mobileNavDrawer nav a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === page) {
      link.classList.add('text-secondary', 'font-bold');
      link.classList.remove('text-on-surface-variant');
    }
  });
}
