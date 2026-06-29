/* ============================================================
   ZGICC — Main Application Script
   Vanilla JS, No Dependencies
   ============================================================ */

'use strict';

// ============================================================
// STATE
// ============================================================
const state = {
  currentPage: 'home',
  products: [],
  filteredProducts: [],
  activeCategory: 'all',
  searchQuery: '',
  activeFaqCat: 'all',
  mobileNavOpen: false,
};

// ============================================================
// DOM READY
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initBanner();
  initMobileNav();
  loadProducts();
  initScrollAnimations();
  initFAQ();
  initContactForm();
  initFilters();
  navigateTo('home', false);
});

// ============================================================
// NAVIGATION
// ============================================================
function navigateTo(page, scroll = true) {
  // Hide all pages
  document.querySelectorAll('.page-section').forEach(el => el.classList.remove('active'));

  // Show requested page
  const target = document.getElementById(`page-${page}`);
  if (target) {
    target.classList.add('active');
    state.currentPage = page;
  }

  // Update nav links
  document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });

  // Scroll to top
  if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });

  // Close mobile nav
  closeMobileNav();

  // Re-run reveal animations
  setTimeout(() => {
    initScrollAnimations();
    if (page === 'products') renderProducts();
  }, 50);

  // Update URL hash
  history.replaceState(null, null, page === 'home' ? '#' : `#${page}`);
}

// Handle hash on load
window.addEventListener('hashchange', () => {
  const hash = location.hash.replace('#', '');
  if (hash) navigateTo(hash, false);
});

// ============================================================
// NAVBAR
// ============================================================
function initNavbar() {
  const navbar = document.getElementById('navbar');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
  }, { passive: true });
}

function initMobileNav() {
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobile-nav');

  hamburger?.addEventListener('click', () => {
    state.mobileNavOpen = !state.mobileNavOpen;
    mobileNav.classList.toggle('open', state.mobileNavOpen);
    hamburger.setAttribute('aria-expanded', state.mobileNavOpen);
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!hamburger?.contains(e.target) && !mobileNav?.contains(e.target)) {
      closeMobileNav();
    }
  });
}

function closeMobileNav() {
  state.mobileNavOpen = false;
  document.getElementById('mobile-nav')?.classList.remove('open');
  document.getElementById('hamburger')?.setAttribute('aria-expanded', 'false');
}

// ============================================================
// ANNOUNCEMENT BANNER
// ============================================================
function initBanner() {
  const banner = document.getElementById('announcement-banner');
  const closeBtn = document.getElementById('banner-close');

  if (sessionStorage.getItem('banner-closed')) {
    banner?.remove();
    return;
  }

  closeBtn?.addEventListener('click', () => {
    banner.style.maxHeight = banner.scrollHeight + 'px';
    banner.style.transition = 'max-height 0.4s ease, opacity 0.4s ease';
    requestAnimationFrame(() => {
      banner.style.maxHeight = '0';
      banner.style.opacity = '0';
      banner.style.overflow = 'hidden';
    });
    setTimeout(() => banner.remove(), 400);
    sessionStorage.setItem('banner-closed', '1');
  });
}

// ============================================================
// SCROLL ANIMATIONS
// ============================================================
function initScrollAnimations() {
  const reveals = document.querySelectorAll('.reveal:not(.visible)');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  reveals.forEach(el => observer.observe(el));
}

// ============================================================
// PRODUCTS
// ============================================================
async function loadProducts() {
  try {
    const res = await fetch('products.json');
    const data = await res.json();
    state.products = data.products;
    state.filteredProducts = [...state.products];
    if (state.currentPage === 'products') renderProducts();
  } catch (err) {
    console.error('Failed to load products:', err);
    // Fallback: use hardcoded data if JSON fails
    state.products = getFallbackProducts();
    state.filteredProducts = [...state.products];
  }
}

function getFallbackProducts() {
  return [
    { id: 1, name: 'Compressed Earth Blocks', category: 'construction', price: 12.50, unit: 'per piece', description: 'Locally-sourced compressed earth blocks.', badge: 'Bestseller', available: true, image_color: '#8B6914' },
    { id: 2, name: 'Bamboo Construction Panels', category: 'construction', price: 850, unit: 'per panel', description: 'Engineered bamboo panels for sustainable construction.', badge: 'Eco-Certified', available: true, image_color: '#5a8a3c' },
    { id: 3, name: 'Natural Fiber Tote Bag', category: 'fashion', price: 280, unit: 'per piece', description: 'Handwoven tote bags from locally-sourced natural fibers.', badge: 'Handmade', available: true, image_color: '#c9a96e' },
    { id: 4, name: 'Organic Muscovado Sugar', category: 'food', price: 95, unit: 'per 500g', description: 'Pure unrefined muscovado sugar from local farms.', badge: 'Organic', available: true, image_color: '#8B4513' },
    { id: 5, name: 'Bamboo Table Centerpiece', category: 'decor', price: 650, unit: 'per piece', description: 'Artisan-crafted bamboo centerpiece.', badge: 'Artisan', available: true, image_color: '#7baa5e' },
    { id: 6, name: 'Green Gift Box Set', category: 'giveaways', price: 850, unit: 'per box', description: 'Curated eco-friendly products for corporate giveaways.', badge: 'Customizable', available: true, image_color: '#2d7a4e' },
  ];
}

const CATEGORY_EMOJIS = {
  construction: '🏗️',
  fashion: '👜',
  decor: '🎋',
  food: '🌾',
  giveaways: '🎁',
};

const CATEGORY_LABELS = {
  construction: 'Construction',
  fashion: 'Fashion',
  decor: 'Decor',
  food: 'Food',
  giveaways: 'Giveaways',
};

function renderProducts() {
  const grid = document.getElementById('products-grid');
  if (!grid) return;

  // Filter
  let filtered = state.products;
  if (state.activeCategory !== 'all') {
    filtered = filtered.filter(p => p.category === state.activeCategory);
  }
  if (state.searchQuery) {
    const q = state.searchQuery.toLowerCase();
    filtered = filtered.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  }
  state.filteredProducts = filtered;

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 64px 24px; color: var(--gray-400);">
        <div style="font-size: 3rem; margin-bottom: 16px;">🔍</div>
        <h3 style="font-size: 1.25rem; font-weight: 700; color: var(--gray-700); margin-bottom: 8px;">No products found</h3>
        <p>Try adjusting your search or filter.</p>
        <button onclick="clearFilters()" class="btn btn-outline mt-6" style="margin-top: 20px;">Clear Filters</button>
      </div>`;
    return;
  }

  grid.innerHTML = filtered.map(product => `
    <div class="product-card" onclick="openProductModal(${product.id})" tabindex="0" role="button"
      aria-label="View details for ${product.name}" onkeydown="if(event.key==='Enter') openProductModal(${product.id})">
      <div class="product-image" style="background: ${product.image_color}22;">
        ${CATEGORY_EMOJIS[product.category] || '🌿'}
        <div class="product-badge">${product.badge}</div>
      </div>
      <div class="product-info">
        <div class="product-category">${CATEGORY_LABELS[product.category] || product.category}</div>
        <h3 class="product-name">${product.name}</h3>
        <p class="product-desc">${product.description}</p>
        <div class="product-footer">
          <div>
            <div class="product-price">₱${Number(product.price).toLocaleString()}</div>
            <span class="product-unit">${product.unit}</span>
          </div>
          <button class="product-inquiry" onclick="event.stopPropagation(); inquireProduct('${product.name}')">Inquire</button>
        </div>
      </div>
    </div>
  `).join('');

  // Re-run scroll animations
  setTimeout(initScrollAnimations, 50);
}

function openProductModal(id) {
  const product = state.products.find(p => p.id === id);
  if (!product) return;

  const modal = document.getElementById('product-modal');
  const overlay = document.getElementById('modal-overlay');

  modal.querySelector('.modal-image').style.background = `${product.image_color}22`;
  modal.querySelector('.modal-image .emoji').textContent = CATEGORY_EMOJIS[product.category] || '🌿';
  modal.querySelector('.modal-category').textContent = CATEGORY_LABELS[product.category] || product.category;
  modal.querySelector('.modal-title').textContent = product.name;
  modal.querySelector('.modal-price').textContent = `₱${Number(product.price).toLocaleString()} / ${product.unit}`;
  modal.querySelector('.modal-desc').textContent = product.description;
  modal.querySelector('.modal-badge').textContent = product.badge;
  modal.querySelector('.modal-inquire-btn').onclick = () => inquireProduct(product.name);

  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
  document.body.style.overflow = '';
}

window.openProductModal = openProductModal;
window.closeModal = closeModal;

document.getElementById('modal-overlay')?.addEventListener('click', (e) => {
  if (e.target === document.getElementById('modal-overlay')) closeModal();
});

function inquireProduct(name) {
  navigateTo('contact');
  setTimeout(() => {
    const subjectField = document.getElementById('inquiry-subject');
    if (subjectField) subjectField.value = `Product Inquiry: ${name}`;
    const msgField = document.getElementById('inquiry-message');
    if (msgField) msgField.value = `Hello, I am interested in inquiring about "${name}". Please send me more information regarding pricing, availability, and ordering.`;
  }, 300);
}
window.inquireProduct = inquireProduct;

function clearFilters() {
  state.activeCategory = 'all';
  state.searchQuery = '';
  document.getElementById('product-search').value = '';
  document.querySelectorAll('.filter-tab').forEach(t => t.classList.toggle('active', t.dataset.cat === 'all'));
  renderProducts();
}
window.clearFilters = clearFilters;

// ============================================================
// FILTERS
// ============================================================
function initFilters() {
  // Product category filter tabs
  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      state.activeCategory = tab.dataset.cat;
      renderProducts();
    });
  });

  // Product search
  const searchInput = document.getElementById('product-search');
  searchInput?.addEventListener('input', debounce((e) => {
    state.searchQuery = e.target.value.trim();
    renderProducts();
  }, 280));

  // FAQ category filter
  document.querySelectorAll('.faq-cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.faq-cat-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.activeFaqCat = btn.dataset.cat;
      filterFAQ(state.activeFaqCat);
    });
  });
}

// ============================================================
// FAQ ACCORDION
// ============================================================
function initFAQ() {
  document.querySelectorAll('.faq-question').forEach(q => {
    q.addEventListener('click', () => {
      const item = q.closest('.faq-item');
      const isOpen = item.classList.contains('open');

      // Close all
      document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));

      // Toggle clicked
      if (!isOpen) item.classList.add('open');
    });
  });
}

function filterFAQ(cat) {
  document.querySelectorAll('.faq-item').forEach(item => {
    if (cat === 'all' || item.dataset.cat === cat) {
      item.style.display = '';
    } else {
      item.style.display = 'none';
      item.classList.remove('open');
    }
  });
}

// ============================================================
// CONTACT FORM
// ============================================================
function initContactForm() {
  const form = document.getElementById('contact-form');
  const success = document.getElementById('form-success');

  form?.addEventListener('submit', (e) => {
    e.preventDefault();

    // Simulate form submission
    const btn = form.querySelector('[type="submit"]');
    btn.textContent = 'Sending...';
    btn.disabled = true;

    setTimeout(() => {
      form.style.display = 'none';
      success.style.display = 'block';
      setTimeout(() => {
        form.style.display = '';
        success.style.display = 'none';
        form.reset();
        btn.textContent = 'Send Message';
        btn.disabled = false;
      }, 5000);
    }, 1200);
  });
}

// ============================================================
// UTILITY
// ============================================================
function debounce(fn, wait) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

// Expose navigation globally
window.navigateTo = navigateTo;
window.inquireProduct = inquireProduct;
