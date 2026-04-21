/* ============================================
   20for7Pets – Main JavaScript
   Cart, Wishlist, Filters, Interactions
   ============================================ */

// ===== STATE =====
let cart = JSON.parse(localStorage.getItem('20for7pets_cart') || '[]');
let wishlist = JSON.parse(localStorage.getItem('20for7pets_wishlist') || '[]');

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    initHeader();
    initSearch();
    initMobileMenu();
    initCart();
    initWishlist();
    initFilters();
    initProductThumbs();
    initVariants();
    initQuantity();
    initFAQ();
    initNewsletter();
    initTimer();
    initBackToTop();
    initCookieBanner();
    initScrollAnimations();
    updateCartUI();
    updateWishlistUI();
});

// ===== HEADER =====
function initHeader() {
    const header = document.getElementById('mainHeader');
    window.addEventListener('scroll', () => {
        header.classList.toggle('scrolled', window.scrollY > 50);
    });
}

// ===== SEARCH =====
function initSearch() {
    const toggle = document.getElementById('searchToggle');
    const overlay = document.getElementById('searchOverlay');
    const close = document.getElementById('searchClose');
    const input = document.getElementById('searchInput');
    if (!toggle) return;
    toggle.addEventListener('click', () => { overlay.classList.add('active'); setTimeout(() => input.focus(), 300); });
    close.addEventListener('click', () => overlay.classList.remove('active'));
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.classList.remove('active'); });
    document.querySelectorAll('.search-tag').forEach(tag => {
        tag.addEventListener('click', () => { input.value = tag.textContent; input.focus(); });
    });
}

// ===== MOBILE MENU =====
function initMobileMenu() {
    const btn = document.getElementById('mobileMenuBtn');
    const overlay = document.getElementById('mobileNavOverlay');
    const close = document.getElementById('mobileCloseBtn');
    if (!btn) return;
    btn.addEventListener('click', () => overlay.classList.add('active'));
    close.addEventListener('click', () => overlay.classList.remove('active'));
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.classList.remove('active'); });
    document.querySelectorAll('.mobile-dropdown-toggle').forEach(toggle => {
        toggle.addEventListener('click', (e) => {
            e.preventDefault();
            const menu = toggle.nextElementSibling;
            menu.classList.toggle('active');
            toggle.querySelector('i').style.transform = menu.classList.contains('active') ? 'rotate(180deg)' : '';
        });
    });
}

// ===== CART =====
function initCart() {
    const cartBtn = document.getElementById('cartBtn');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartClose = document.getElementById('cartClose');
    if (!cartBtn) return;
    cartBtn.addEventListener('click', openCart);
    cartOverlay.addEventListener('click', closeCart);
    cartClose.addEventListener('click', closeCart);
    // Add to cart buttons (product grid)
    document.querySelectorAll('.btn-add-cart').forEach(btn => {
        btn.addEventListener('click', () => addToCart(btn.dataset.id, btn.dataset.name, parseFloat(btn.dataset.price), btn.dataset.img));
    });
    // Main featured product
    const mainBtn = document.querySelector('.add-to-cart-main');
    if (mainBtn) {
        mainBtn.addEventListener('click', () => {
            const qty = parseInt(document.getElementById('featuredQty').value) || 1;
            addToCart(mainBtn.dataset.id, mainBtn.dataset.name, parseFloat(mainBtn.dataset.price), mainBtn.dataset.img, qty);
        });
    }
}

function openCart() {
    document.getElementById('cartSidebar').classList.add('active');
    document.getElementById('cartOverlay').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    document.getElementById('cartSidebar').classList.remove('active');
    document.getElementById('cartOverlay').classList.remove('active');
    document.body.style.overflow = '';
}

function addToCart(id, name, price, img, qty = 1) {
    const existing = cart.find(item => item.id === id);
    if (existing) {
        existing.qty += qty;
    } else {
        cart.push({ id, name, price, img, qty });
    }
    saveCart();
    updateCartUI();
    openCart();
    showToast('🛒', `${name}`, 'wurde zum Warenkorb hinzugefügt');
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCartUI();
}

function updateCartItemQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (item) {
        item.qty += delta;
        if (item.qty <= 0) { removeFromCart(id); return; }
        saveCart();
        updateCartUI();
    }
}

function saveCart() {
    localStorage.setItem('20for7pets_cart', JSON.stringify(cart));
}

function updateCartUI() {
    const countEl = document.getElementById('cartCount');
    const itemsEl = document.getElementById('cartItems');
    const emptyEl = document.getElementById('cartEmpty');
    const footerEl = document.getElementById('cartFooter');
    if (!countEl) return;
    const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);
    countEl.textContent = totalItems;
    if (cart.length === 0) {
        emptyEl.style.display = '';
        footerEl.style.display = 'none';
        itemsEl.innerHTML = '';
        return;
    }
    emptyEl.style.display = 'none';
    footerEl.style.display = '';
    itemsEl.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-img"><img src="${item.img}" alt="${item.name}"></div>
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">${item.price.toFixed(2).replace('.', ',')} €</div>
                <div class="cart-item-qty">
                    <button onclick="updateCartItemQty('${item.id}', -1)">−</button>
                    <span>${item.qty}</span>
                    <button onclick="updateCartItemQty('${item.id}', 1)">+</button>
                </div>
                <button class="cart-item-remove" onclick="removeFromCart('${item.id}')">Entfernen</button>
            </div>
        </div>
    `).join('');
    const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    const shipping = subtotal >= 49 ? 0 : 4.99;
    document.getElementById('cartSubtotal').textContent = subtotal.toFixed(2).replace('.', ',') + ' €';
    document.getElementById('cartShipping').textContent = shipping === 0 ? 'Kostenlos 🎉' : shipping.toFixed(2).replace('.', ',') + ' €';
    document.getElementById('cartTotal').textContent = (subtotal + shipping).toFixed(2).replace('.', ',') + ' €';
    const progress = Math.min((subtotal / 49) * 100, 100);
    document.getElementById('cartProgressFill').style.width = progress + '%';
    const remaining = Math.max(49 - subtotal, 0);
    document.getElementById('cartProgressText').innerHTML = remaining > 0
        ? `Noch <strong>${remaining.toFixed(2).replace('.', ',')} €</strong> bis zum kostenlosen Versand!`
        : '<strong>🎉 Kostenloser Versand für dich!</strong>';
}

function addBundleToCart(btn) {
    addToCart(btn.dataset.id, btn.dataset.name, parseFloat(btn.dataset.price), 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=150&h=150&fit=crop');
}

// ===== WISHLIST =====
function initWishlist() {
    document.querySelectorAll('.wishlist-toggle').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(btn.dataset.id, btn);
        });
    });
    // Update UI on load
    document.querySelectorAll('.wishlist-toggle').forEach(btn => {
        if (wishlist.includes(btn.dataset.id)) {
            btn.classList.add('active');
            const icon = btn.querySelector('i');
            if (icon) { icon.classList.remove('far'); icon.classList.add('fas'); }
        }
    });
}

function toggleWishlist(id, btn) {
    if (wishlist.includes(id)) {
        wishlist = wishlist.filter(w => w !== id);
        btn.classList.remove('active');
        const icon = btn.querySelector('i');
        if (icon) { icon.classList.remove('fas'); icon.classList.add('far'); }
    } else {
        wishlist.push(id);
        btn.classList.add('active');
        const icon = btn.querySelector('i');
        if (icon) { icon.classList.remove('far'); icon.classList.add('fas'); }
        showToast('❤️', 'Zur Wunschliste hinzugefügt', 'Du kannst sie jederzeit ansehen');
    }
    localStorage.setItem('20for7pets_wishlist', JSON.stringify(wishlist));
    updateWishlistUI();
}

function updateWishlistUI() {
    const countEl = document.getElementById('wishlistCount');
    if (countEl) countEl.textContent = wishlist.length;
}

// ===== FILTERS =====
function initFilters() {
    const tabs = document.querySelectorAll('.filter-tab');
    const cards = document.querySelectorAll('.product-card');
    const sortSelect = document.getElementById('sortSelect');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const filter = tab.dataset.filter;
            cards.forEach(card => {
                if (filter === 'alle' || card.dataset.category === filter) {
                    card.classList.remove('hidden');
                    card.style.animation = 'fadeInUp 0.4s ease forwards';
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });
    if (sortSelect) {
        sortSelect.addEventListener('change', () => {
            const grid = document.getElementById('productsGrid');
            const arr = Array.from(grid.querySelectorAll('.product-card:not(.hidden)'));
            const val = sortSelect.value;
            arr.sort((a, b) => {
                switch (val) {
                    case 'preis-auf': return parseFloat(a.dataset.price) - parseFloat(b.dataset.price);
                    case 'preis-ab': return parseFloat(b.dataset.price) - parseFloat(a.dataset.price);
                    case 'neu': return b.dataset.date.localeCompare(a.dataset.date);
                    case 'bewertung': return parseFloat(b.dataset.rating) - parseFloat(a.dataset.rating);
                    default: return 0;
                }
            });
            arr.forEach(card => grid.appendChild(card));
        });
    }
}

// ===== PRODUCT THUMBS =====
function initProductThumbs() {
    const thumbs = document.querySelectorAll('.featured-thumbs .thumb');
    const mainImg = document.getElementById('featuredMainImg');
    if (!mainImg) return;
    thumbs.forEach(thumb => {
        thumb.addEventListener('click', () => {
            thumbs.forEach(t => t.classList.remove('active'));
            thumb.classList.add('active');
            mainImg.src = thumb.dataset.img;
        });
    });
}

// ===== VARIANTS =====
function initVariants() {
    document.querySelectorAll('.variant-options').forEach(group => {
        const buttons = group.querySelectorAll('.variant-btn, .color-btn');
        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                buttons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
    });
}

// ===== QUANTITY =====
function initQuantity() {
    document.querySelectorAll('.qty-minus').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = btn.parentElement.querySelector('.qty-input');
            const val = parseInt(input.value);
            if (val > 1) input.value = val - 1;
        });
    });
    document.querySelectorAll('.qty-plus').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = btn.parentElement.querySelector('.qty-input');
            const val = parseInt(input.value);
            if (val < 10) input.value = val + 1;
        });
    });
}

// ===== FAQ =====
function initFAQ() {
    document.querySelectorAll('.faq-question').forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.parentElement;
            const wasActive = item.classList.contains('active');
            document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));
            if (!wasActive) item.classList.add('active');
        });
    });
}

// ===== NEWSLETTER =====
function initNewsletter() {
    const form = document.getElementById('newsletterForm');
    const success = document.getElementById('newsletterSuccess');
    if (!form) return;
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        form.style.display = 'none';
        success.style.display = '';
        showToast('📬', 'Newsletter abonniert!', 'Dein 10%-Code ist unterwegs');
    });
}

// ===== COUNTDOWN TIMER =====
function initTimer() {
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 7);
    endDate.setHours(23, 59, 59);
    function update() {
        const now = new Date();
        const diff = endDate - now;
        if (diff <= 0) return;
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((diff % (1000 * 60)) / 1000);
        const dEl = document.getElementById('timerDays');
        const hEl = document.getElementById('timerHours');
        const mEl = document.getElementById('timerMins');
        const sEl = document.getElementById('timerSecs');
        if (dEl) dEl.textContent = String(days).padStart(2, '0');
        if (hEl) hEl.textContent = String(hours).padStart(2, '0');
        if (mEl) mEl.textContent = String(mins).padStart(2, '0');
        if (sEl) sEl.textContent = String(secs).padStart(2, '0');
    }
    update();
    setInterval(update, 1000);
}

// ===== BACK TO TOP =====
function initBackToTop() {
    const btn = document.getElementById('backToTop');
    if (!btn) return;
    window.addEventListener('scroll', () => { btn.classList.toggle('visible', window.scrollY > 500); });
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ===== COOKIE BANNER =====
function initCookieBanner() {
    const banner = document.getElementById('cookieBanner');
    if (!banner) return;
    if (!localStorage.getItem('20for7pets_cookies')) {
        setTimeout(() => banner.classList.add('visible'), 2000);
    }
}

function acceptCookies(type) {
    localStorage.setItem('20for7pets_cookies', type);
    document.getElementById('cookieBanner').classList.remove('visible');
}

// ===== TOY FINDER =====
const finderAnswers = {};
function finderSelect(step, value) {
    finderAnswers[step] = value;
    const currentStep = document.getElementById(`finderStep${step}`);
    currentStep.classList.remove('active');
    if (step < 3) {
        const nextStep = document.getElementById(`finderStep${step + 1}`);
        nextStep.classList.add('active');
    } else {
        showFinderResult();
    }
}

function showFinderResult() {
    const result = document.getElementById('finderResult');
    const rec = document.getElementById('finderRecommendation');
    result.style.display = '';
    const recommendations = {
        'kauen-stark': { name: 'KönigsBall – Unzerstörbarer Spielball', price: '24,99 €', desc: 'Perfekt für kraftvolle Kauer! Aus extrem robustem Naturkautschuk.' },
        'kauen-normal': { name: 'KönigsBall – Unzerstörbarer Spielball', price: '24,99 €', desc: 'Robust genug für normale Kauer und toll zum Apportieren.' },
        'kauen-sanft': { name: 'KnisterFuchs – Kuschel-Plüschtier', price: '19,99 €', desc: 'Weich und sanft – ideal für vorsichtige Spieler.' },
        'apportieren-stark': { name: 'KönigsBall – Unzerstörbarer Spielball', price: '24,99 €', desc: 'Springt unberechenbar und hält auch starken Kiefern stand!' },
        'apportieren-normal': { name: 'DenkSpiel Pro – Intelligenzspielzeug', price: '34,99 €', desc: 'Kombiniere Apportieren mit Denkspaß – für mentale Fitness.' },
        'apportieren-sanft': { name: 'DenkSpiel Pro – Intelligenzspielzeug', price: '34,99 €', desc: 'Sanftes Spielen mit intelligentem Anspruch.' },
        'kuscheln-stark': { name: 'CloudNest Kuschelhöhle', price: '59,99 €', desc: 'Ein Rückzugsort zum Kuscheln – extra robust für kräftige Hunde.' },
        'kuscheln-normal': { name: 'KnisterFuchs – Kuschel-Plüschtier', price: '19,99 €', desc: 'Perfekt zum Kuscheln und sanften Spielen.' },
        'kuscheln-sanft': { name: 'CloudNest Kuschelhöhle', price: '59,99 €', desc: 'Die kuscheligste Höhle für sanfte Seelen.' }
    };
    const key = `${finderAnswers[2]}-${finderAnswers[3]}`;
    const product = recommendations[key] || recommendations['kauen-normal'];
    rec.innerHTML = `<strong>${product.name}</strong><p style="margin:8px 0;color:#5a5e6a">${product.desc}</p><span style="font-size:1.2rem;font-weight:700;color:#3aa8a1">${product.price}</span>`;
}

function resetFinder() {
    document.getElementById('finderResult').style.display = 'none';
    document.getElementById('finderStep1').classList.add('active');
    document.getElementById('finderStep2').classList.remove('active');
    document.getElementById('finderStep3').classList.remove('active');
}

// ===== TOAST NOTIFICATION =====
function showToast(icon, title, text) {
    let toast = document.querySelector('.toast-notification');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast-notification';
        document.body.appendChild(toast);
    }
    toast.innerHTML = `<span class="toast-icon">${icon}</span><div class="toast-text"><strong>${title}</strong><span>${text}</span></div>`;
    toast.classList.remove('visible');
    void toast.offsetWidth;
    toast.classList.add('visible');
    setTimeout(() => toast.classList.remove('visible'), 3500);
}

// ===== SCROLL ANIMATIONS =====
function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.product-card, .bundle-card, .why-card, .review-card, .category-card, .tier-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}
