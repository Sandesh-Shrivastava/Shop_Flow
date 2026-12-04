import { PRODUCTS, COUPONS, INITIAL_CART, INFO_PAGES } from './data.js';

const STORAGE_KEY = 'freshbazar_shop_flow_v1';
const EXPRESS_SHIPPING_FEE = 8.00;

/* --------------------------------------------------------------------------
   State & Persistence
   -------------------------------------------------------------------------- */
const state = {
  route: 'shop',
  activeProductId: PRODUCTS[0].id,
  activeVariant: PRODUCTS[0].defaultVariant,
  activeGalleryIndex: 0,
  detailQty: 1,
  cols: 3,
  filterCategory: 'all',
  maxPrice: 20,
  harvestedTodayOnly: false,
  sortBy: 'featured',
  searchQuery: '',
  cart: [],
  wishlist: [],
  couponCode: null,
  shippingMethod: 'standard',
  customReviews: {}
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      state.cart = INITIAL_CART.map((item) => ({ ...item }));
      return;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.cart)) state.cart = parsed.cart;
    else state.cart = INITIAL_CART.map((item) => ({ ...item }));
    if (Array.isArray(parsed.wishlist)) state.wishlist = parsed.wishlist;
    if (typeof parsed.couponCode === 'string' && COUPONS[parsed.couponCode]) {
      state.couponCode = parsed.couponCode;
    }
    if (parsed.shippingMethod === 'express' || parsed.shippingMethod === 'standard') {
      state.shippingMethod = parsed.shippingMethod;
    }
    if (parsed.customReviews && typeof parsed.customReviews === 'object') {
      state.customReviews = parsed.customReviews;
    }
  } catch {
    state.cart = INITIAL_CART.map((item) => ({ ...item }));
  }
}

function saveState() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        cart: state.cart,
        wishlist: state.wishlist,
        couponCode: state.couponCode,
        shippingMethod: state.shippingMethod,
        customReviews: state.customReviews
      })
    );
  } catch {
    // Storage unavailable (private mode or sandbox restriction)
  }
}

/* --------------------------------------------------------------------------
   DOM References & Helpers
   -------------------------------------------------------------------------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const liveStatus = $('#live-status');
const toastContainer = $('#toast-container');

function formatPrice(amount) {
  return `$${Number(amount).toFixed(2)}`;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function getProductById(id) {
  return PRODUCTS.find((p) => p.id === id) || PRODUCTS[0];
}

function getVariantMultiplier(product, variantLabel) {
  const found = product.variants.find((v) => v.label === variantLabel);
  return found ? found.multiplier : 1;
}

function getUnitPrice(product, variantLabel) {
  return round2(product.price * getVariantMultiplier(product, variantLabel));
}

function getComparePrice(product, variantLabel) {
  if (!product.compareAtPrice) return null;
  return round2(product.compareAtPrice * getVariantMultiplier(product, variantLabel));
}

function getProductReviews(product) {
  const extra = state.customReviews[product.id] || [];
  return [...extra, ...product.reviews];
}

function calculateCartTotals() {
  let itemCount = 0;
  let subtotal = 0;

  for (const line of state.cart) {
    const product = PRODUCTS.find((p) => p.id === line.productId);
    if (!product) continue;
    const unit = getUnitPrice(product, line.variant);
    itemCount += line.quantity;
    subtotal += unit * line.quantity;
  }

  subtotal = round2(subtotal);

  let discount = 0;
  const coupon = state.couponCode ? COUPONS[state.couponCode] : null;
  if (coupon && subtotal > 0) {
    discount =
      coupon.type === 'percent'
        ? round2((subtotal * coupon.value) / 100)
        : Math.min(subtotal, coupon.value);
  }

  const shippingCost =
    subtotal > 0 && state.shippingMethod === 'express' ? EXPRESS_SHIPPING_FEE : 0;
  const total = round2(Math.max(0, subtotal - discount + shippingCost));

  return { itemCount, subtotal, discount, shippingCost, total, coupon };
}

function announce(message) {
  if (!liveStatus) return;
  liveStatus.textContent = '';
  requestAnimationFrame(() => {
    liveStatus.textContent = message;
  });
}

function isPopoverOpen(el) {
  try {
    return Boolean(el && el.matches(':popover-open'));
  } catch {
    return false;
  }
}

function hideOpenPopover(el) {
  if (isPopoverOpen(el) && typeof el.hidePopover === 'function') {
    el.hidePopover();
  }
}

function showToast(message) {
  if (!toastContainer) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 2600);
}

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function createStarRatingEl(rating) {
  const rounded = Math.round(rating);
  const wrap = createEl('div', 'star-rating');
  wrap.setAttribute('aria-label', `${rating.toFixed(1)} out of 5 stars`);
  for (let i = 1; i <= 5; i += 1) {
    const star = createEl('span', i <= rounded ? 'star-filled' : 'star-empty', '\u2605');
    star.setAttribute('aria-hidden', 'true');
    wrap.appendChild(star);
  }
  return wrap;
}

function createHeartSvg() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '17');
  svg.setAttribute('height', '17');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute(
    'd',
    'M12 20.4l-1.35-1.23C5.4 14.4 2 11.32 2 7.5 2 4.42 4.42 2 7.5 2c1.74 0 3.41.81 4.5 2.09C13.09 2.81 14.76 2 16.5 2 19.58 2 22 4.42 22 7.5c0 3.82-3.4 6.9-8.65 11.68L12 20.4z'
  );
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.8');
  path.setAttribute('stroke-linejoin', 'round');
  svg.appendChild(path);
  return svg;
}

function createEyeSvg() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '17');
  svg.setAttribute('height', '17');
  svg.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', 'M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7S2 12 2 12Z');
  p.setAttribute('fill', 'none');
  p.setAttribute('stroke', 'currentColor');
  p.setAttribute('stroke-width', '1.8');
  const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  c.setAttribute('cx', '12');
  c.setAttribute('cy', '12');
  c.setAttribute('r', '3');
  c.setAttribute('fill', 'none');
  c.setAttribute('stroke', 'currentColor');
  c.setAttribute('stroke-width', '1.8');
  svg.append(p, c);
  return svg;
}

function createBagSvg() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '18');
  svg.setAttribute('height', '18');
  svg.setAttribute('aria-hidden', 'true');
  const p1 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p1.setAttribute('d', 'M6 8h12l1.2 12H4.8L6 8Z');
  p1.setAttribute('fill', 'none');
  p1.setAttribute('stroke', 'currentColor');
  p1.setAttribute('stroke-width', '1.8');
  p1.setAttribute('stroke-linejoin', 'round');
  const p2 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p2.setAttribute('d', 'M9 8V6a3 3 0 0 1 6 0v2');
  p2.setAttribute('fill', 'none');
  p2.setAttribute('stroke', 'currentColor');
  p2.setAttribute('stroke-width', '1.8');
  p2.setAttribute('stroke-linecap', 'round');
  svg.append(p1, p2);
  return svg;
}

function createCloseSvg(size = 14) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 20 20');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', 'M5 5l10 10M15 5L5 15');
  p.setAttribute('stroke', 'currentColor');
  p.setAttribute('stroke-width', '1.8');
  p.setAttribute('stroke-linecap', 'round');
  svg.appendChild(p);
  return svg;
}

/* --------------------------------------------------------------------------
   Cart & Wishlist Mutations
   -------------------------------------------------------------------------- */
function addToCart(productId, variant = '1 kg', quantity = 1) {
  const product = getProductById(productId);
  const existing = state.cart.find(
    (item) => item.productId === product.id && item.variant === variant
  );
  if (existing) {
    existing.quantity += quantity;
  } else {
    state.cart.push({ productId: product.id, variant, quantity });
  }
  saveState();
  renderAllCartUI();
  renderProductGrid();
  const msg = `Added ${quantity} × ${product.name} (${variant}) to cart`;
  announce(msg);
  showToast(msg);
}

function updateCartItemQty(productId, variant, delta) {
  const idx = state.cart.findIndex(
    (item) => item.productId === productId && item.variant === variant
  );
  if (idx === -1) return;
  const nextQty = state.cart[idx].quantity + delta;
  if (nextQty <= 0) {
    const product = getProductById(productId);
    state.cart.splice(idx, 1);
    announce(`Removed ${product.name} from cart`);
  } else {
    state.cart[idx].quantity = nextQty;
  }
  saveState();
  renderAllCartUI();
  renderProductGrid();
}

function removeCartItem(productId, variant) {
  const product = getProductById(productId);
  state.cart = state.cart.filter(
    (item) => !(item.productId === productId && item.variant === variant)
  );
  saveState();
  renderAllCartUI();
  renderProductGrid();
  announce(`Removed ${product.name} from cart`);
}

function toggleWishlist(productId) {
  const product = getProductById(productId);
  const idx = state.wishlist.indexOf(product.id);
  if (idx === -1) {
    state.wishlist.push(product.id);
    showToast(`Saved ${product.name} to wishlist`);
    announce(`Saved ${product.name} to wishlist`);
  } else {
    state.wishlist.splice(idx, 1);
    showToast(`Removed ${product.name} from wishlist`);
    announce(`Removed ${product.name} from wishlist`);
  }
  saveState();
  renderHeaderBadges();
  renderProductGrid();
  if (state.route === 'product' && state.activeProductId === product.id) {
    updateDetailWishlistState();
  }
  renderWishlistDialog();
}

/* --------------------------------------------------------------------------
   Navigation & View Routing (with View Transitions API + Focus Routing)
   -------------------------------------------------------------------------- */
const views = {
  shop: $('#view-shop'),
  product: $('#view-product'),
  cart: $('#view-cart'),
  info: $('#view-info')
};

function updateNavCurrentState(route) {
  for (const link of $$('.site-menu .nav-link')) {
    const linkRoute = link.dataset.route;
    const isCurrent =
      (route === 'shop' && linkRoute === 'shop') ||
      (route === linkRoute && ['blog', 'about', 'contact'].includes(route));
    if (isCurrent) {
      link.setAttribute('aria-current', 'page');
      link.classList.add('is-active');
    } else {
      link.removeAttribute('aria-current');
      link.classList.remove('is-active');
    }
  }
}

function applyRouteDOM(route, productId) {
  state.route = route;
  Object.entries(views).forEach(([key, section]) => {
    const isInfoRoute = ['about', 'blog', 'contact'].includes(route);
    if (key === 'info') {
      section.hidden = !isInfoRoute;
    } else {
      section.hidden = key !== route;
    }
  });

  if (route === 'shop') {
    document.title = 'Freshbazar — Fresh Organic Produce';
    renderProductGrid();
  } else if (route === 'product') {
    const product = getProductById(productId || state.activeProductId);
    state.activeProductId = product.id;
    state.activeVariant = product.defaultVariant;
    state.activeGalleryIndex = 0;
    state.detailQty = 1;
    renderProductDetail();
    document.title = `${product.name} | Freshbazar`;
  } else if (route === 'cart') {
    renderCartPage();
    document.title = 'Shopping Cart | Freshbazar';
  } else if (INFO_PAGES[route]) {
    renderInfoPage(route);
    document.title = `${INFO_PAGES[route].title} | Freshbazar`;
  }

  updateNavCurrentState(route);
}

function getHeadingForRoute(route) {
  if (route === 'shop') return $('#shop-heading');
  if (route === 'product') return $('#detail-title');
  if (route === 'cart') return $('#cart-page-title');
  return $('#info-heading');
}

function navigateTo(route, options = {}) {
  const { productId = null, sourceImg = null, updateHash = true } = options;

  if (updateHash) {
    const targetHash =
      route === 'product' ? `#product/${productId || state.activeProductId}` : `#${route}`;
    if (location.hash !== targetHash) {
      history.pushState(null, '', targetHash);
    }
  }

  const runDOMUpdate = () => {
    applyRouteDOM(route, productId);
    if (route === 'product' && sourceImg) {
      const detailMainImg = $('#detail-main-img');
      if (detailMainImg) detailMainImg.style.viewTransitionName = 'hero-product';
    }
  };

  if (sourceImg && document.startViewTransition) {
    sourceImg.style.viewTransitionName = 'hero-product';
  }

  if (!document.startViewTransition) {
    runDOMUpdate();
    window.scrollTo({ top: 0, behavior: 'auto' });
    getHeadingForRoute(route)?.focus();
    return;
  }

  const transition = document.startViewTransition(() => {
    if (sourceImg) sourceImg.style.viewTransitionName = '';
    runDOMUpdate();
  });

  transition.finished.finally(() => {
    $$('[style*="hero-product"]').forEach((el) => {
      el.style.viewTransitionName = '';
    });
    const detailImg = $('#detail-main-img');
    if (detailImg) detailImg.style.viewTransitionName = '';
    window.scrollTo({ top: 0, behavior: 'auto' });
    getHeadingForRoute(route)?.focus();
  });
}

function syncFromHash() {
  const raw = location.hash.replace(/^#/, '');
  if (!raw || raw === 'shop' || raw === 'home') {
    applyRouteDOM('shop');
    return;
  }
  if (raw.startsWith('product/')) {
    const id = raw.slice('product/'.length);
    applyRouteDOM('product', id);
    return;
  }
  if (raw === 'cart') {
    applyRouteDOM('cart');
    return;
  }
  if (INFO_PAGES[raw]) {
    applyRouteDOM(raw);
    return;
  }
  applyRouteDOM('shop');
}

/* --------------------------------------------------------------------------
   Render: Header & Badges
   -------------------------------------------------------------------------- */
function renderHeaderBadges() {
  const { itemCount, total } = calculateCartTotals();
  const cartBadge = $('#header-cart-badge');
  const cartTotal = $('#header-cart-total');
  const cartTrigger = $('#cart-drawer-open');
  const detailCartCount = $('#detail-cart-count');

  if (cartBadge) cartBadge.textContent = String(itemCount);
  if (cartTotal) cartTotal.textContent = formatPrice(total);
  if (cartTrigger) {
    cartTrigger.setAttribute(
      'aria-label',
      `Open shopping cart drawer, ${itemCount} items, ${formatPrice(total)}`
    );
  }
  if (detailCartCount) detailCartCount.textContent = String(itemCount);

  const wishBadge = $('#header-wishlist-badge');
  if (wishBadge) {
    wishBadge.textContent = String(state.wishlist.length);
    wishBadge.hidden = state.wishlist.length === 0;
  }
}

/* --------------------------------------------------------------------------
   Render: Product Catalog Grid (Image 2 Card Anatomy + Image 1 Filters)
   -------------------------------------------------------------------------- */
function getFilteredProducts() {
  const q = state.searchQuery.trim().toLowerCase();
  let items = PRODUCTS.filter((p) => {
    if (state.filterCategory === 'sale' && !p.saleLabel) return false;
    if (
      state.filterCategory !== 'all' &&
      state.filterCategory !== 'sale' &&
      p.category !== state.filterCategory
    ) {
      return false;
    }
    if (p.price > state.maxPrice) return false;
    if (state.harvestedTodayOnly && !p.harvestedToday) return false;
    if (q) {
      const hay = `${p.name} ${p.categoryLabel} ${p.shortDesc}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (state.sortBy === 'price-asc') {
    items = [...items].sort((a, b) => a.price - b.price);
  } else if (state.sortBy === 'price-desc') {
    items = [...items].sort((a, b) => b.price - a.price);
  } else if (state.sortBy === 'rating-desc') {
    items = [...items].sort((a, b) => b.rating - a.rating);
  }

  return items;
}

function buildProductCard(product, index, isRelated = false) {
  const li = createEl('li', 'product-card');
  li.style.viewTransitionName = isRelated ? `rel-${product.id}` : `card-${product.id}`;

  const inWishlist = state.wishlist.includes(product.id);
  const inCart = state.cart.some((item) => item.productId === product.id);
  if (inWishlist) li.classList.add('is-in-wishlist');

  // Media box
  const media = createEl('div', 'product-media');
  if (product.saleLabel) {
    media.appendChild(createEl('span', 'product-badge sale-badge', product.saleLabel));
  }

  // Quick action buttons (Wishlist Heart + Quick View Eye)
  const quickActions = createEl('div', 'card-quick-actions');
  const wishBtn = createEl('button', 'quick-circle-btn');
  wishBtn.type = 'button';
  wishBtn.setAttribute('aria-pressed', String(inWishlist));
  wishBtn.setAttribute('aria-label', inWishlist ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`);
  wishBtn.appendChild(createHeartSvg());
  wishBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  });

  const viewBtn = createEl('button', 'quick-circle-btn');
  viewBtn.type = 'button';
  viewBtn.setAttribute('aria-label', `Quick view ${product.name}`);
  viewBtn.appendChild(createEyeSvg());

  quickActions.append(wishBtn, viewBtn);
  media.appendChild(quickActions);

  const imgTrigger = createEl('button', 'product-image-trigger');
  imgTrigger.type = 'button';
  imgTrigger.setAttribute('aria-label', `View ${product.name} details`);
  const img = document.createElement('img');
  img.src = product.image;
  img.alt = product.name;
  img.width = 400;
  img.height = 300;
  if (index >= 3) img.loading = 'lazy';
  imgTrigger.appendChild(img);
  media.appendChild(imgTrigger);

  const openDetail = () => {
    navigateTo('product', { productId: product.id, sourceImg: img });
  };
  imgTrigger.addEventListener('click', openDetail);
  viewBtn.addEventListener('click', openDetail);

  // Body
  const body = createEl('div', 'product-body');
  const meta = createEl('div', 'product-meta');

  const h = createEl('h2', 'product-title');
  const titleBtn = createEl('button', 'product-title-btn', product.name);
  titleBtn.type = 'button';
  titleBtn.addEventListener('click', openDetail);
  h.appendChild(titleBtn);

  const priceLine = createEl('div', 'product-price-line');
  priceLine.appendChild(createEl('span', 'product-price', formatPrice(product.price)));
  if (product.compareAtPrice) {
    priceLine.appendChild(
      createEl('del', 'product-compare-price', formatPrice(product.compareAtPrice))
    );
  }

  meta.append(h, priceLine, createStarRatingEl(product.rating));

  const cartBtn = createEl('button', `card-cart-btn${inCart ? ' is-in-cart' : ''}`);
  cartBtn.type = 'button';
  cartBtn.setAttribute('aria-label', `Add ${product.name} to cart`);
  cartBtn.appendChild(createBagSvg());
  cartBtn.addEventListener('click', () => {
    addToCart(product.id, product.defaultVariant, 1);
  });

  body.append(meta, cartBtn);
  li.append(media, body);
  return li;
}

function renderProductGrid() {
  const grid = $('#product-grid');
  const emptyState = $('#empty-search-state');
  const summary = $('#shop-result-summary');
  const inlineReset = $('#reset-filters-inline');
  if (!grid) return;

  grid.dataset.cols = String(state.cols);
  const filtered = getFilteredProducts();

  const hasActiveFilter =
    state.filterCategory !== 'all' ||
    state.maxPrice < 20 ||
    state.harvestedTodayOnly ||
    state.searchQuery.trim() !== '';

  if (inlineReset) inlineReset.hidden = !hasActiveFilter;

  if (summary) {
    const querySuffix = state.searchQuery.trim()
      ? ` for "${state.searchQuery.trim()}"`
      : '';
    summary.textContent = `Showing ${filtered.length} fresh ${
      filtered.length === 1 ? 'product' : 'products'
    }${querySuffix}`;
  }

  grid.replaceChildren(...filtered.map((p, idx) => buildProductCard(p, idx, false)));
  if (emptyState) emptyState.hidden = filtered.length > 0;
}

function resetAllFilters() {
  state.filterCategory = 'all';
  state.maxPrice = 20;
  state.harvestedTodayOnly = false;
  state.searchQuery = '';
  state.sortBy = 'featured';

  const searchInput = $('#search-input');
  if (searchInput) searchInput.value = '';
  const priceRange = $('#price-range');
  if (priceRange) priceRange.value = '20';
  const priceLabel = $('#price-range-value');
  if (priceLabel) priceLabel.textContent = '$20.00';
  const organicCheck = $('#organic-only');
  if (organicCheck) organicCheck.checked = false;
  const sortSelect = $('#sort-select');
  if (sortSelect) sortSelect.value = 'featured';

  for (const pill of $$('.filter-pill')) {
    const isAll = pill.dataset.filterCategory === 'all';
    pill.classList.toggle('is-active', isAll);
    pill.setAttribute('aria-pressed', String(isAll));
  }
  renderProductGrid();
}

/* --------------------------------------------------------------------------
   Render: Product Detail Page (Image 1 Top-Right + Tabs)
   -------------------------------------------------------------------------- */
const GALLERY_MODES = [
  { label: 'Studio view', className: '' },
  { label: 'Close-up texture', className: 'is-macro' },
  { label: 'Angled harvest view', className: 'is-angle' },
  { label: 'Farm Harvest Clip', className: 'is-video' }
];

function updateDetailGalleryStage() {
  const product = getProductById(state.activeProductId);
  const stage = $('.detail-stage');
  const mainImg = $('#detail-main-img');
  const videoBanner = $('#detail-video-overlay');
  const mode = GALLERY_MODES[state.activeGalleryIndex] || GALLERY_MODES[0];

  if (!stage || !mainImg) return;
  mainImg.src = product.image;
  mainImg.alt = `${product.name} — ${mode.label}`;

  stage.classList.remove('is-macro', 'is-angle');
  if (mode.className === 'is-macro' || mode.className === 'is-angle') {
    stage.classList.add(mode.className);
  }
  if (videoBanner) videoBanner.hidden = mode.className !== 'is-video';

  for (const btn of $$('#detail-thumbs .thumb-btn')) {
    const idx = Number(btn.dataset.galleryIndex);
    btn.setAttribute('aria-pressed', String(idx === state.activeGalleryIndex));
  }
}

function updateDetailPrice() {
  const product = getProductById(state.activeProductId);
  const unit = getUnitPrice(product, state.activeVariant);
  const compare = getComparePrice(product, state.activeVariant);

  $('#detail-price').textContent = formatPrice(unit);
  const compareEl = $('#detail-compare-price');
  if (compare) {
    compareEl.textContent = formatPrice(compare);
    compareEl.hidden = false;
  } else {
    compareEl.hidden = true;
  }
  $('#detail-unit-note').textContent = `/ ${state.activeVariant}`;
  $('#detail-selected-weight').textContent = state.activeVariant;
}

function updateDetailWishlistState() {
  const btn = $('#detail-wishlist-btn');
  if (!btn) return;
  const saved = state.wishlist.includes(state.activeProductId);
  btn.setAttribute('aria-pressed', String(saved));
  btn.setAttribute('aria-label', saved ? 'Remove from wishlist' : 'Save to wishlist');
}

function renderDetailReviews() {
  const product = getProductById(state.activeProductId);
  const reviews = getProductReviews(product);
  const count = reviews.length;

  $('#detail-reviews-jump').textContent = `(${count} ${count === 1 ? 'Review' : 'Reviews'})`;
  $('#tab-reviews-count').textContent = String(count);

  const list = $('#detail-reviews-list');
  if (!list) return;

  const nodes = reviews.map((rev) => {
    const card = createEl('article', 'review-item');
    const head = createEl('div', 'review-head');
    head.appendChild(createEl('span', 'review-author', rev.author));
    head.appendChild(createStarRatingEl(rev.rating));
    const dateEl = createEl('p', 'cart-product-sub', rev.date);
    const commentEl = createEl('p', '', rev.comment);
    card.append(head, dateEl, commentEl);
    return card;
  });

  list.replaceChildren(...nodes);
}

function renderProductDetail() {
  const product = getProductById(state.activeProductId);
  $('#detail-category-badge').textContent = product.categoryLabel;
  $('#detail-title').textContent = product.name;
  $('#detail-sku').textContent = `SKU: ${product.sku}`;
  $('#detail-summary').textContent = product.shortDesc;

  const saleBadge = $('#detail-sale-badge');
  if (product.saleLabel) {
    saleBadge.textContent = product.saleLabel;
    saleBadge.hidden = false;
  } else {
    saleBadge.hidden = true;
  }

  const starsHost = $('#detail-stars');
  starsHost.replaceWith(createStarRatingEl(product.rating));
  $('.detail-rating-row .star-rating').id = 'detail-stars';

  // Thumbnails (4 views matching Image 1)
  const thumbsHost = $('#detail-thumbs');
  thumbsHost.replaceChildren(
    ...GALLERY_MODES.map((mode, idx) => {
      const btn = createEl('button', `thumb-btn ${mode.className}`);
      btn.type = 'button';
      btn.dataset.galleryIndex = String(idx);
      btn.setAttribute('aria-pressed', String(idx === state.activeGalleryIndex));
      btn.setAttribute('aria-label', `${product.name} ${mode.label}`);

      if (mode.className === 'is-video') {
        const playSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        playSvg.setAttribute('viewBox', '0 0 24 24');
        playSvg.setAttribute('width', '22');
        playSvg.setAttribute('height', '22');
        playSvg.setAttribute('class', 'thumb-video-icon');
        playSvg.setAttribute('aria-hidden', 'true');
        const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
        poly.setAttribute('points', '8,5 19,12 8,19');
        poly.setAttribute('fill', 'currentColor');
        playSvg.appendChild(poly);
        btn.append(playSvg, createEl('span', 'thumb-video-label', 'VIDEO'));
      } else {
        const tImg = document.createElement('img');
        tImg.src = product.image;
        tImg.alt = '';
        tImg.width = 72;
        tImg.height = 72;
        btn.appendChild(tImg);
      }

      btn.addEventListener('click', () => {
        state.activeGalleryIndex = idx;
        updateDetailGalleryStage();
      });
      return btn;
    })
  );

  updateDetailGalleryStage();

  // Pack Weight Radiogroup Swatches
  const weightHost = $('#detail-weight-options');
  weightHost.replaceChildren(
    ...product.variants.map((v) => {
      const btn = createEl('button', 'weight-swatch-btn', v.label);
      btn.type = 'button';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(v.label === state.activeVariant));
      btn.addEventListener('click', () => {
        state.activeVariant = v.label;
        for (const sibling of $$('.weight-swatch-btn', weightHost)) {
          sibling.setAttribute('aria-checked', String(sibling === btn));
        }
        updateDetailPrice();
      });
      return btn;
    })
  );

  updateDetailPrice();
  $('#detail-qty-input').value = String(state.detailQty);
  updateDetailWishlistState();

  // Description & Specs Tabs
  const descBody = $('#detail-description-body');
  descBody.replaceChildren(createEl('p', '', product.longDesc));

  const specsList = $('#detail-specs-list');
  specsList.replaceChildren(
    ...Object.entries(product.specs).map(([k, v]) => {
      const row = createEl('div', 'specs-row');
      row.append(createEl('dt', '', k), createEl('dd', '', v));
      return row;
    })
  );

  renderDetailReviews();
  activateTab($('#tab-desc'));

  // Related products (exclude active)
  const related = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 3);
  $('#related-grid').replaceChildren(
    ...related.map((p, idx) => buildProductCard(p, idx, true))
  );
}

/* --------------------------------------------------------------------------
   Accessible Tabs (Modern Web Guidance `tabs` Pattern)
   -------------------------------------------------------------------------- */
const tabs = $$('.tablist [role="tab"]');
const panels = $$('.product-tabs-section [role="tabpanel"]');

function activateTab(selectedTab, shouldFocus = false) {
  if (!selectedTab) return;
  for (const tab of tabs) {
    const isSelected = tab === selectedTab;
    tab.setAttribute('aria-selected', String(isSelected));
    tab.tabIndex = isSelected ? 0 : -1;
  }
  for (const panel of panels) {
    const matches = panel.getAttribute('aria-labelledby') === selectedTab.id;
    if (matches) {
      panel.removeAttribute('hidden');
      panel.tabIndex = 0;
    } else {
      panel.hidden = 'until-found';
      panel.removeAttribute('tabindex');
    }
  }
  if (shouldFocus) selectedTab.focus();
}

function initTabs() {
  const tablist = $('.tablist');
  if (!tablist) return;

  for (const tab of tabs) {
    tab.addEventListener('click', () => activateTab(tab));
  }

  tablist.addEventListener('keydown', (e) => {
    const idx = tabs.indexOf(document.activeElement);
    if (idx === -1) return;
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabs.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      activateTab(tabs[nextIdx], true);
    }
  });

  // Sync tab selection when find-in-page reveals hidden="until-found" panel
  for (const panel of panels) {
    panel.addEventListener('beforematch', () => {
      const ownerId = panel.getAttribute('aria-labelledby');
      const ownerTab = document.getElementById(ownerId);
      if (ownerTab) activateTab(ownerTab);
    });
  }
}

/* --------------------------------------------------------------------------
   Render: Cart Drawer & Full Cart Page
   -------------------------------------------------------------------------- */
function renderCartDrawer() {
  const { itemCount, subtotal } = calculateCartTotals();
  $('#drawer-count').textContent = String(itemCount);
  $('#drawer-summary-count').textContent = `${itemCount} ${itemCount === 1 ? 'Product' : 'Products'}`;
  $('#drawer-summary-total').textContent = formatPrice(subtotal);

  const list = $('#drawer-items-list');
  const emptyMsg = $('#drawer-empty-msg');
  const checkoutBtn = $('#drawer-checkout-btn');
  const gotoBtn = $('#drawer-goto-cart-btn');

  if (state.cart.length === 0) {
    list.replaceChildren();
    emptyMsg.hidden = false;
    checkoutBtn.disabled = true;
    gotoBtn.disabled = false;
    return;
  }

  emptyMsg.hidden = true;
  checkoutBtn.disabled = false;

  const items = state.cart.map((line) => {
    const product = getProductById(line.productId);
    const unit = getUnitPrice(product, line.variant);

    const li = createEl('li', 'drawer-item');

    const img = document.createElement('img');
    img.src = product.image;
    img.alt = product.name;
    img.className = 'drawer-item-img';
    img.width = 76;
    img.height = 64;

    const info = createEl('div', 'drawer-item-info');
    const nameBtn = createEl('button', 'drawer-item-name', product.name);
    nameBtn.type = 'button';
    nameBtn.addEventListener('click', () => {
      closeDrawer();
      navigateTo('product', { productId: product.id });
    });

    const meta = createEl('div', 'drawer-item-meta');
    meta.append(
      document.createTextNode(`${line.variant} \u00d7 `),
      createEl('strong', '', formatPrice(unit))
    );

    const qtyRow = createEl('div', 'drawer-item-qty');
    const minus = createEl('button', 'drawer-qty-btn', '\u2212');
    minus.type = 'button';
    minus.setAttribute('aria-label', `Decrease quantity of ${product.name}`);
    minus.addEventListener('click', () => updateCartItemQty(product.id, line.variant, -1));

    const val = createEl('span', 'drawer-qty-val', String(line.quantity));

    const plus = createEl('button', 'drawer-qty-btn', '+');
    plus.type = 'button';
    plus.setAttribute('aria-label', `Increase quantity of ${product.name}`);
    plus.addEventListener('click', () => updateCartItemQty(product.id, line.variant, 1));

    qtyRow.append(minus, val, plus);
    info.append(nameBtn, meta, qtyRow);

    const removeBtn = createEl('button', 'remove-circle-btn');
    removeBtn.type = 'button';
    removeBtn.setAttribute('aria-label', `Remove ${product.name} (${line.variant})`);
    removeBtn.appendChild(createCloseSvg(13));
    removeBtn.addEventListener('click', () => removeCartItem(product.id, line.variant));

    li.append(img, info, removeBtn);
    return li;
  });

  list.replaceChildren(...items);
}

function renderCartPage() {
  const { subtotal, discount, total, coupon } = calculateCartTotals();
  const content = $('#cart-page-content');
  const emptyState = $('#cart-empty-state');
  const tbody = $('#cart-table-body');

  if (state.cart.length === 0) {
    content.hidden = true;
    emptyState.hidden = false;
    return;
  }

  content.hidden = false;
  emptyState.hidden = true;

  const rows = state.cart.map((line) => {
    const product = getProductById(line.productId);
    const unit = getUnitPrice(product, line.variant);
    const lineTotal = round2(unit * line.quantity);

    const tr = document.createElement('tr');

    const th = document.createElement('th');
    th.scope = 'row';
    const prodCell = createEl('div', 'cart-product-cell');
    const thumb = document.createElement('img');
    thumb.src = product.image;
    thumb.alt = '';
    thumb.width = 72;
    thumb.height = 72;

    const textCol = createEl('div');
    const nameBtn = createEl('button', 'cart-product-name', product.name);
    nameBtn.type = 'button';
    nameBtn.addEventListener('click', () => navigateTo('product', { productId: product.id }));
    const sub = createEl('div', 'cart-product-sub', `Pack: ${line.variant}`);
    textCol.append(nameBtn, sub);

    prodCell.append(thumb, textCol);
    th.appendChild(prodCell);

    const priceTd = createEl('td', '', formatPrice(unit));
    priceTd.dataset.label = 'Price';

    const qtyTd = document.createElement('td');
    qtyTd.dataset.label = 'Quantity';
    const stepper = createEl('div', 'qty-stepper');
    const minus = createEl('button', 'qty-btn', '\u2212');
    minus.type = 'button';
    minus.setAttribute('aria-label', `Decrease ${product.name} quantity`);
    minus.addEventListener('click', () => updateCartItemQty(product.id, line.variant, -1));

    const qtyInput = document.createElement('input');
    qtyInput.type = 'text';
    qtyInput.readOnly = true;
    qtyInput.value = String(line.quantity);
    qtyInput.setAttribute('aria-label', `${product.name} quantity`);

    const plus = createEl('button', 'qty-btn', '+');
    plus.type = 'button';
    plus.setAttribute('aria-label', `Increase ${product.name} quantity`);
    plus.addEventListener('click', () => updateCartItemQty(product.id, line.variant, 1));

    stepper.append(minus, qtyInput, plus);
    qtyTd.appendChild(stepper);

    const totalTd = createEl('td', 'cart-line-total', formatPrice(lineTotal));
    totalTd.dataset.label = 'Subtotal';

    const removeTd = document.createElement('td');
    const removeBtn = createEl('button', 'remove-circle-btn');
    removeBtn.type = 'button';
    removeBtn.setAttribute('aria-label', `Remove ${product.name}`);
    removeBtn.appendChild(createCloseSvg(14));
    removeBtn.addEventListener('click', () => removeCartItem(product.id, line.variant));
    removeTd.appendChild(removeBtn);

    tr.append(th, priceTd, qtyTd, totalTd, removeTd);
    return tr;
  });

  tbody.replaceChildren(...rows);

  $('#cart-page-subtotal').textContent = formatPrice(subtotal);
  $('#cart-page-total').textContent = formatPrice(total);

  const discountRow = $('#cart-discount-row');
  if (coupon && discount > 0) {
    $('#cart-discount-code').textContent = state.couponCode;
    $('#cart-discount-amount').textContent = `-${formatPrice(discount)}`;
    discountRow.hidden = false;
  } else {
    discountRow.hidden = true;
  }

  for (const radio of $$('input[name="shipping"]')) {
    radio.checked = radio.value === state.shippingMethod;
  }
}

function renderAllCartUI() {
  renderHeaderBadges();
  renderCartDrawer();
  if (state.route === 'cart') {
    renderCartPage();
  }
}

function renderInfoPage(routeKey) {
  const data = INFO_PAGES[routeKey];
  const host = $('#info-content');
  if (!data || !host) return;

  const headBlock = createEl('div', 'section-heading-block');
  const h1 = createEl('h1', 'section-title', data.title);
  h1.id = 'info-heading';
  h1.tabIndex = -1;
  const accent = createEl('div', 'heading-accent');
  accent.setAttribute('aria-hidden', 'true');
  accent.append(
    createEl('span', 'accent-wing'),
    createEl('span', 'accent-core'),
    createEl('span', 'accent-wing')
  );
  const sub = createEl('p', 'result-summary', data.subtitle);
  sub.style.marginTop = '0.85rem';
  headBlock.append(h1, accent, sub);

  const grid = createEl('div', 'info-cards');
  for (const c of data.cards) {
    const card = createEl('article', 'info-card');
    card.append(createEl('h2', '', c.heading), createEl('p', '', c.body));
    grid.appendChild(card);
  }

  host.replaceChildren(headBlock, grid);
}

/* --------------------------------------------------------------------------
   Slide-Over Cart Drawer (Modern Web Guidance `navigation-drawer` Right-Side)
   -------------------------------------------------------------------------- */
const drawer = $('#cart-drawer');
const drawerOpenBtn = $('#cart-drawer-open');
const drawerCloseBtn = $('#cart-drawer-close');
const drawerScroller = $('.Drawer-scroller', drawer);
const drawerSheet = $('.Drawer-sheet', drawer);

let drawerHasEntered = false;
let drawerClosingRequested = false;

async function openDrawer() {
  if (!drawer || drawer.open) return;
  drawerHasEntered = false;
  drawerClosingRequested = false;
  renderCartDrawer();
  drawer.showModal();

  if (!CSS.supports('scroll-initial-target', 'nearest')) {
    drawerScroller.scrollTo({ left: 0, behavior: 'instant' });
  }
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

  drawerScroller.scrollTo({ left: drawerSheet.offsetWidth, behavior: 'auto' });
}

function closeDrawer() {
  if (!drawer || !drawer.open) return;
  drawerClosingRequested = true;
  drawerScroller.scrollTo({ left: 0, behavior: 'auto' });
}

function initCartDrawer() {
  if (!drawer || !drawerScroller || !drawerSheet) return;

  if (!CSS.supports('animation-timeline: scroll()')) {
    drawerScroller.addEventListener('scroll', () => {
      const ratio = Math.min(
        1,
        Math.max(0, drawerScroller.scrollLeft / Math.max(1, drawerSheet.offsetWidth))
      );
      drawer.style.setProperty('--drawer-backdrop', String(ratio));
    });
  }

  const visibleThreshold = 1 / Math.max(1, window.innerWidth);
  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries.at(-1);
      if (!entry || !drawer.open) return;
      if (entry.intersectionRatio >= 0.5) {
        drawerHasEntered = true;
      }
      if (entry.intersectionRatio === 1) {
        drawerOpenBtn?.setAttribute('aria-expanded', 'true');
      }
      if (
        entry.intersectionRatio < visibleThreshold &&
        (drawerHasEntered || drawerClosingRequested)
      ) {
        drawer.close();
        drawerOpenBtn?.setAttribute('aria-expanded', 'false');
      }
    },
    { root: drawer, threshold: [visibleThreshold, 0.5, 1] }
  );
  observer.observe(drawerSheet);

  drawerOpenBtn?.addEventListener('click', openDrawer);
  drawerCloseBtn?.addEventListener('click', closeDrawer);

  drawer.addEventListener('click', (event) => {
    if (!drawerSheet.contains(event.target)) {
      closeDrawer();
    }
  });

  drawer.addEventListener('cancel', (event) => {
    if (event.cancelable) {
      event.preventDefault();
      closeDrawer();
    }
  });

  drawer.addEventListener('close', () => {
    drawerOpenBtn?.setAttribute('aria-expanded', 'false');
  });

  $('#drawer-goto-cart-btn')?.addEventListener('click', () => {
    closeDrawer();
    navigateTo('cart');
  });

  $('#drawer-checkout-btn')?.addEventListener('click', () => {
    closeDrawer();
    openCheckoutDialog();
  });
}

/* --------------------------------------------------------------------------
   Checkout, Wishlist & Lightbox Modals + Light-Dismiss Fallback
   -------------------------------------------------------------------------- */
const checkoutDialog = $('#checkout-dialog');
const wishlistDialog = $('#wishlist-dialog');
const lightboxDialog = $('#lightbox-dialog');

function openCheckoutDialog() {
  const { itemCount, total } = calculateCartTotals();
  if (itemCount === 0) {
    showToast('Add fresh items to your cart first');
    return;
  }
  $('#checkout-form').hidden = false;
  $('#checkout-confirmation').hidden = true;
  $('#co-item-count').textContent = String(itemCount);
  $('#co-order-total').textContent = formatPrice(total);
  checkoutDialog.showModal();
}

function renderWishlistDialog() {
  const list = $('#wishlist-items');
  const empty = $('#wishlist-empty');
  if (!list || !empty) return;

  if (state.wishlist.length === 0) {
    list.replaceChildren();
    empty.hidden = false;
    return;
  }

  empty.hidden = true;
  list.replaceChildren(
    ...state.wishlist.map((id) => {
      const p = getProductById(id);
      const li = createEl('li', 'wishlist-row');

      const img = document.createElement('img');
      img.src = p.image;
      img.alt = p.name;
      img.width = 56;
      img.height = 56;

      const info = createEl('div');
      info.append(
        createEl('strong', '', p.name),
        createEl('div', 'cart-product-sub', formatPrice(p.price))
      );

      const actions = createEl('div', 'wishlist-row-actions');
      const addBtn = createEl('button', 'btn-outline-sm', 'Add to Cart');
      addBtn.type = 'button';
      addBtn.addEventListener('click', () => addToCart(p.id, p.defaultVariant, 1));

      const rmBtn = createEl('button', 'remove-circle-btn');
      rmBtn.type = 'button';
      rmBtn.setAttribute('aria-label', `Remove ${p.name} from wishlist`);
      rmBtn.appendChild(createCloseSvg(13));
      rmBtn.addEventListener('click', () => toggleWishlist(p.id));

      actions.append(addBtn, rmBtn);
      li.append(img, info, actions);
      return li;
    })
  );
}

function initModals() {
  // Light-dismiss fallback for browsers lacking <dialog closedby="any">
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    for (const dialog of $$('dialog[closedby="any"]')) {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = outside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && outside(e, dialog)) dialog.close();
      });
    }
  }

  $('#checkout-close-btn')?.addEventListener('click', () => checkoutDialog.close());
  $('#wishlist-close-btn')?.addEventListener('click', () => wishlistDialog.close());
  $('#lightbox-close-btn')?.addEventListener('click', () => lightboxDialog.close());

  $('#wishlist-trigger')?.addEventListener('click', () => {
    renderWishlistDialog();
    wishlistDialog.showModal();
  });

  $('#detail-expand-btn')?.addEventListener('click', () => {
    const product = getProductById(state.activeProductId);
    $('#lightbox-title').textContent = product.name;
    const img = $('#lightbox-img');
    img.src = product.image;
    img.alt = product.name;
    lightboxDialog.showModal();
  });

  $('#checkout-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const orderId = `FB-${Math.floor(100000 + Math.random() * 900000)}`;
    const customerName = $('#co-name').value.trim() || 'Valued Shopper';
    const { total } = calculateCartTotals();

    state.cart = [];
    state.couponCode = null;
    saveState();
    renderAllCartUI();
    renderProductGrid();

    $('#checkout-form').hidden = true;
    $('#checkout-confirmation').hidden = false;
    $('#confirm-message').textContent =
      `Order ${orderId} for ${customerName} (${formatPrice(total)}) is confirmed! Your fresh harvest will arrive chilled.`;
    announce(`Order ${orderId} confirmed`);
  });

  $('#confirm-done-btn')?.addEventListener('click', () => {
    checkoutDialog.close();
    navigateTo('shop');
  });
}

/* --------------------------------------------------------------------------
   Responsive Site Navigation (`navbar` Guide)
   -------------------------------------------------------------------------- */
function initNavbar() {
  const header = $('#site-header');
  const navBarInner = $('.nav-bar-inner', header);
  const siteMenu = $('#site-menu');
  const dropdownItems = $$('.nav-dropdown', header);
  if (!header || !navBarInner || !siteMenu) return;

  const syncSubmenus = (wide) => {
    for (const item of dropdownItems) {
      const trigger = $('.dropdown-trigger', item);
      const submenu = $('.dropdown-list', item);
      if (!trigger || !submenu) continue;
      if (wide) {
        submenu.setAttribute('popover', 'auto');
        submenu.hidden = false;
      } else {
        submenu.removeAttribute('popover');
        submenu.hidden = true;
      }
      trigger.setAttribute('aria-expanded', 'false');
    }
  };

  let lastMeasuredWidth = 0;

  const updateNavLayout = () => {
    const wasNarrowOpen = !header.classList.contains('is-wide') && isPopoverOpen(siteMenu);
    header.classList.add('is-measuring', 'is-wide');
    siteMenu.removeAttribute('popover');

    const fits = siteMenu.scrollWidth <= navBarInner.clientWidth;
    header.classList.toggle('is-wide', fits);
    if (!fits) {
      siteMenu.setAttribute('popover', 'auto');
    }

    syncSubmenus(fits);

    if (!fits && wasNarrowOpen && typeof siteMenu.showPopover === 'function') {
      try {
        siteMenu.showPopover();
      } catch {
        // Ignore if popover state cannot reopen synchronously
      }
    }

    requestAnimationFrame(() => {
      header.classList.remove('is-measuring');
    });
  };

  for (const item of dropdownItems) {
    const trigger = $('.dropdown-trigger', item);
    const submenu = $('.dropdown-list', item);
    if (!trigger || !submenu) continue;

    let hoverPreview = false;

    trigger.addEventListener('click', (e) => {
      if (!header.classList.contains('is-wide')) {
        const nextHidden = !submenu.hidden;
        submenu.hidden = nextHidden;
        trigger.setAttribute('aria-expanded', String(!nextHidden));
        return;
      }
      if (hoverPreview) {
        hoverPreview = false;
        e.preventDefault();
      }
    });

    submenu.addEventListener('toggle', (e) => {
      if (!header.classList.contains('is-wide')) return;
      const isOpen = e.newState === 'open';
      trigger.setAttribute('aria-expanded', String(isOpen));
      if (!isOpen) hoverPreview = false;

      if (isOpen && !CSS.supports('position-area', 'block-end')) {
        const tRect = trigger.getBoundingClientRect();
        const sRect = submenu.getBoundingClientRect();
        let top = tRect.bottom + 6;
        if (top + sRect.height > window.innerHeight) {
          top = Math.max(8, tRect.top - sRect.height - 6);
        }
        const left = Math.max(8, Math.min(tRect.left, window.innerWidth - sRect.width - 8));
        submenu.style.top = `${top}px`;
        submenu.style.left = `${left}px`;
      }
    });

    item.addEventListener('pointerenter', (e) => {
      if (
        !header.classList.contains('is-wide') ||
        !window.matchMedia('(hover: hover)').matches ||
        e.pointerType === 'touch'
      ) {
        return;
      }
      if (!isPopoverOpen(submenu) && typeof submenu.showPopover === 'function') {
        hoverPreview = true;
        try {
          submenu.showPopover({ source: trigger });
        } catch {
          submenu.showPopover();
        }
      }
    });

    item.addEventListener('pointerleave', () => {
      if (hoverPreview && isPopoverOpen(submenu)) {
        hoverPreview = false;
        submenu.hidePopover();
      }
    });

    item.addEventListener('focusout', (e) => {
      if (
        header.classList.contains('is-wide') &&
        e.relatedTarget &&
        !item.contains(e.relatedTarget) &&
        isPopoverOpen(submenu)
      ) {
        submenu.hidePopover();
      }
    });
  }

  const ro = new ResizeObserver((entries) => {
    const width = entries[0]?.contentRect.width || navBarInner.clientWidth;
    if (header.classList.contains('is-wide') || width > lastMeasuredWidth) {
      lastMeasuredWidth = width;
      updateNavLayout();
    } else {
      lastMeasuredWidth = width;
    }
  });
  ro.observe(navBarInner);
  updateNavLayout();
}

/* --------------------------------------------------------------------------
   Wire Interactive Event Handlers
   -------------------------------------------------------------------------- */
function initEvents() {
  // Route links across header, submenus, and footer
  document.addEventListener('click', (e) => {
    const routeEl = e.target.closest('[data-route]');
    if (!routeEl) return;
    e.preventDefault();
    const route = routeEl.dataset.route;
    const productId = routeEl.dataset.productId || null;
    if (route === 'shop' && routeEl.classList.contains('brand-logo')) {
      resetAllFilters();
    }
    hideOpenPopover($('#site-menu'));
    for (const sub of $$('.dropdown-list')) {
      hideOpenPopover(sub);
    }
    navigateTo(route, { productId });
  });

  // Shop submenu category shortcuts
  for (const btn of $$('#shop-submenu [data-category]')) {
    btn.addEventListener('click', () => {
      state.filterCategory = btn.dataset.category;
      for (const pill of $$('.filter-pill')) {
        const match = pill.dataset.filterCategory === state.filterCategory;
        pill.classList.toggle('is-active', match);
        pill.setAttribute('aria-pressed', String(match));
      }
      hideOpenPopover($('#shop-submenu'));
      hideOpenPopover($('#site-menu'));
      navigateTo('shop');
    });
  }

  $('#nav-checkout-link')?.addEventListener('click', () => {
    hideOpenPopover($('#pages-submenu'));
    hideOpenPopover($('#site-menu'));
    openCheckoutDialog();
  });

  // Search form
  $('#search-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    state.searchQuery = $('#search-input').value;
    navigateTo('shop');
  });

  $('#search-input')?.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    if (state.route === 'shop') renderProductGrid();
  });

  // Column density toggle (Image 1)
  for (const btn of $$('.density-btn')) {
    btn.addEventListener('click', () => {
      state.cols = Number(btn.dataset.cols);
      for (const b of $$('.density-btn')) {
        b.setAttribute('aria-pressed', String(b === btn));
      }
      const grid = $('#product-grid');
      if (grid) {
        if (document.startViewTransition) {
          document.startViewTransition(() => {
            grid.dataset.cols = String(state.cols);
          });
        } else {
          grid.dataset.cols = String(state.cols);
        }
      }
    });
  }

  // Filter toggle & controls
  const filterBtn = $('#filter-toggle-btn');
  const filterPanel = $('#shop-filter-panel');
  filterBtn?.addEventListener('click', () => {
    const nextExpanded = filterPanel.hidden;
    filterPanel.hidden = !nextExpanded;
    filterBtn.setAttribute('aria-expanded', String(nextExpanded));
  });

  for (const pill of $$('.filter-pill')) {
    pill.addEventListener('click', () => {
      state.filterCategory = pill.dataset.filterCategory;
      for (const p of $$('.filter-pill')) {
        p.classList.toggle('is-active', p === pill);
        p.setAttribute('aria-pressed', String(p === pill));
      }
      renderProductGrid();
    });
  }

  $('#price-range')?.addEventListener('input', (e) => {
    state.maxPrice = Number(e.target.value);
    $('#price-range-value').textContent = formatPrice(state.maxPrice);
    renderProductGrid();
  });

  $('#organic-only')?.addEventListener('change', (e) => {
    state.harvestedTodayOnly = e.target.checked;
    renderProductGrid();
  });

  $('#sort-select')?.addEventListener('change', (e) => {
    state.sortBy = e.target.value;
    renderProductGrid();
  });

  $('#filter-reset-btn')?.addEventListener('click', resetAllFilters);
  $('#reset-filters-inline')?.addEventListener('click', resetAllFilters);
  $('#empty-reset-btn')?.addEventListener('click', resetAllFilters);

  // Back buttons
  $('#detail-back-btn')?.addEventListener('click', () => navigateTo('shop'));
  $('#cart-back-btn')?.addEventListener('click', () => navigateTo('shop'));
  $('#info-back-btn')?.addEventListener('click', () => navigateTo('shop'));
  $('#cart-continue-btn')?.addEventListener('click', () => navigateTo('shop'));
  $('#cart-empty-shop-btn')?.addEventListener('click', () => navigateTo('shop'));

  // Detail page interactions
  $('#detail-qty-minus')?.addEventListener('click', () => {
    state.detailQty = Math.max(1, state.detailQty - 1);
    $('#detail-qty-input').value = String(state.detailQty);
  });

  $('#detail-qty-plus')?.addEventListener('click', () => {
    state.detailQty = Math.min(20, state.detailQty + 1);
    $('#detail-qty-input').value = String(state.detailQty);
  });

  $('#detail-add-to-cart')?.addEventListener('click', () => {
    addToCart(state.activeProductId, state.activeVariant, state.detailQty);
  });

  $('#detail-wishlist-btn')?.addEventListener('click', () => {
    toggleWishlist(state.activeProductId);
  });

  $('#detail-cart-shortcut')?.addEventListener('click', () => navigateTo('cart'));

  $('#detail-share-btn')?.addEventListener('click', async () => {
    const product = getProductById(state.activeProductId);
    const shareUrl = `${location.origin}${location.pathname}#product/${product.id}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
      showToast(`Copied link for ${product.name}`);
    } catch {
      showToast(`Ready to share ${product.name}`);
    }
  });

  $('#detail-reviews-jump')?.addEventListener('click', () => {
    const reviewsTab = $('#tab-reviews');
    activateTab(reviewsTab);
    reviewsTab.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  $('#review-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const author = $('#review-author').value.trim();
    const rating = Number($('#review-rating').value);
    const comment = $('#review-comment').value.trim();
    if (!author || !comment) return;

    const existing = state.customReviews[state.activeProductId] || [];
    existing.unshift({ author, rating, date: 'Just now', comment });
    state.customReviews[state.activeProductId] = existing;
    saveState();

    e.target.reset();
    renderDetailReviews();
    showToast('Thank you! Your review has been posted.');
    announce('Review submitted');
  });

  // Cart page controls
  $('#coupon-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = $('#coupon-input').value.trim().toUpperCase();
    const feedback = $('#coupon-feedback');
    if (!code) {
      state.couponCode = null;
      feedback.textContent = 'Coupon cleared.';
      feedback.classList.remove('is-error');
      saveState();
      renderAllCartUI();
      return;
    }
    if (COUPONS[code]) {
      state.couponCode = code;
      feedback.textContent = `Applied ${code}: ${COUPONS[code].label}`;
      feedback.classList.remove('is-error');
      saveState();
      renderAllCartUI();
      showToast(`Coupon ${code} applied`);
    } else {
      feedback.textContent = `Invalid code "${code}". Try FRESH10 or ORGANIC20.`;
      feedback.classList.add('is-error');
    }
  });

  for (const radio of $$('input[name="shipping"]')) {
    radio.addEventListener('change', () => {
      if (radio.checked) {
        state.shippingMethod = radio.value;
        saveState();
        renderAllCartUI();
      }
    });
  }

  $('#cart-clear-btn')?.addEventListener('click', () => {
    state.cart = [];
    state.couponCode = null;
    saveState();
    renderAllCartUI();
    renderProductGrid();
    announce('Shopping cart cleared');
  });

  $('#proceed-checkout-btn')?.addEventListener('click', openCheckoutDialog);

  window.addEventListener('hashchange', syncFromHash);
}

/* --------------------------------------------------------------------------
   Bootstrap
   -------------------------------------------------------------------------- */
function init() {
  loadState();
  initNavbar();
  initTabs();
  initCartDrawer();
  initModals();
  initEvents();
  syncFromHash();
  renderAllCartUI();
}

init();
