/**
 * JELWO eCommerce - Cart System
 * Persists data using localStorage
 */

const SHIPPING_THRESHOLD = 250; // Free shipping threshold in USD ($)
const CURRENCY_SYMBOL = '$';

document.addEventListener('DOMContentLoaded', () => {
    initCart();
});

// Listen for component loading to update count and setup drawer events
document.addEventListener('componentsLoaded', () => {
    updateCartCount();
    setupCartDrawer();
    updateCartUI();
});

/**
 * Initializes the cart system and event listeners
 */
function initCart() {
    updateCartCount();

    // Event Delegation for "Add to Cart" Buttons
    document.removeEventListener('click', handleAddToCartClick); // Prevent double binding
    document.addEventListener('click', handleAddToCartClick);

    // Sync UI on load
    updateCartUI();
}

/**
 * Handle Add to Cart button clicks using event delegation
 */
function handleAddToCartClick(e) {
    const btn = e.target.closest('.add-to-cart-btn');
    if (btn) {
        e.preventDefault();
        const productCard = btn.closest('[data-id]');
        if (productCard) {
            const variantEl = productCard.querySelector('select');
            const variant = variantEl ? variantEl.value : (productCard.dataset.variant || 'Default');
            
            const qtyEl = productCard.querySelector('.qty-val') || productCard.querySelector('.qty-value');
            let quantity = 1;
            if (qtyEl) {
                const parsedQty = parseInt(qtyEl.textContent);
                if (!isNaN(parsedQty)) quantity = parsedQty;
            }

            const product = {
                id: productCard.dataset.id,
                title: productCard.dataset.name,
                price: parseFloat(productCard.dataset.price),
                oldPrice: parseFloat(productCard.dataset.oldPrice || 0),
                image: productCard.dataset.image,
                variant: variant,
                quantity: quantity
            };
            addToCart(product);
        }
    }
}

/**
 * Setup Cart Drawer Event Listeners
 */
function setupCartDrawer() {
    const cartBtn = document.getElementById('cart-btn');
    const closeBtn = document.getElementById('close-cart');
    const overlay = document.getElementById('cart-overlay');

    if (cartBtn) {
        cartBtn.onclick = (e) => {
            e.preventDefault();
            openCartDrawer();
        };
    }

    if (closeBtn) closeBtn.onclick = closeCartDrawer;
    if (overlay) overlay.onclick = closeCartDrawer;
}

function openCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-overlay');
    if (drawer && overlay) {
        overlay.classList.remove('hidden');
        setTimeout(() => overlay.classList.add('opacity-100'), 10);
        drawer.classList.remove('translate-x-full');
        document.body.classList.add('overflow-hidden');
        updateCartUI();
    }
}

function closeCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-overlay');
    if (drawer && overlay) {
        overlay.classList.remove('opacity-100');
        drawer.classList.add('translate-x-full');
        document.body.classList.remove('overflow-hidden');
        setTimeout(() => overlay.classList.add('hidden'), 300);
    }
}

/**
 * Adds a product to the cart
 */
function addToCart(product) {
    let cart = getCart();
    const existingIndex = cart.findIndex(item => item.id === product.id && item.variant === product.variant);

    if (existingIndex !== -1) {
        cart[existingIndex].quantity += 1; 
    } else {
        cart.push({ ...product, quantity: product.quantity || 1 });
    }

    saveCart(cart);
    updateCartCount();
    updateCartUI();
    openCartDrawer();
}

/**
 * Gets cart from localStorage
 */
function getCart() {
    const data = localStorage.getItem('jelwo_cart');
    return data ? JSON.parse(data) : [];
}

/**
 * Saves cart to localStorage
 */
function saveCart(cart) {
    localStorage.setItem('jelwo_cart', JSON.stringify(cart));
}

/**
 * Updates the cart count in the header
 */
function updateCartCount() {
    const cart = getCart();
    const totalQty = cart.reduce((total, item) => total + item.quantity, 0);

    const countEls = [
        document.getElementById('cart-count'),
        document.getElementById('mobile-cart-count')
    ];

    countEls.forEach(el => {
        if (el) {
            if (el.id === 'cart-count') {
                el.textContent = `(${totalQty})`;
            } else {
                el.textContent = totalQty;
                el.classList.toggle('hidden', totalQty === 0);
            }
        }
    });
}

/**
 * Updates both Drawer and Cart Page UI
 */
function updateCartUI() {
    const cart = getCart();
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);

    updateDrawerItems(cart);
    updateSummary(subtotal);

    if (document.getElementById('cart-container')) {
        renderCartPage(cart);
    }
}

/**
 * Renders items in the drawer
 */
function updateDrawerItems(cart) {
    const container = document.getElementById('drawer-cart-items');
    if (!container) return;

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="flex flex-col items-center justify-center h-full text-center py-10">
                <i class="fa-solid fa-bag-shopping text-5xl text-gray-100 mb-4"></i>
                <p class="text-gray-500 font-medium">Your cart is currently empty.</p>
                <button onclick="closeCartDrawer()" class="mt-6 px-8 py-3 bg-black text-white rounded-full text-xs font-bold tracking-widest uppercase hover:bg-[#A77F66] transition-all">Continue Shopping</button>
            </div>
        `;
        return;
    }

    const isSubPage = window.location.pathname.includes('/pages/');
    
    container.innerHTML = cart.map((item, index) => {
        let imgSrc = item.image;
        if (isSubPage && !imgSrc.startsWith('http') && !imgSrc.startsWith('../')) {
            imgSrc = '../' + imgSrc;
        }

        return `
            <div class="flex gap-4 group">
                <div class="w-24 h-24 bg-gray-50 rounded overflow-hidden flex-shrink-0">
                    <img src="${imgSrc}" class="w-full h-full object-contain">
                </div>
                <div class="flex-1">
                    <div class="flex justify-between items-start mb-1">
                        <h3 class="text-sm font-medium text-gray-800 pr-4">${item.title}</h3>
                        <button onclick="removeItem(${index})" class="text-gray-300 hover:text-red-500 transition">
                            <i class="fa-regular fa-trash-can text-sm"></i>
                        </button>
                    </div>
                    <p class="text-[12px] text-gray-400 mb-2">${item.variant}</p>
                    <div class="flex justify-between items-center">
                        <div class="flex items-center border border-gray-100 rounded-md bg-gray-50/50">
                            <button onclick="changeQty(${index}, -1)" class="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-black">-</button>
                            <span class="w-8 text-center text-xs font-semibold">${item.quantity}</span>
                            <button onclick="changeQty(${index}, 1)" class="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-black">+</button>
                        </div>
                        <p class="font-semibold text-gray-900">${CURRENCY_SYMBOL}${ (item.price * item.quantity).toFixed(2) }</p>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Renders the full cart page
 */
function renderCartPage(cart) {
    const container = document.getElementById('cart-container');
    if (!container) return;

    if (cart.length === 0) {
        document.getElementById('cart-empty')?.classList.remove('hidden');
        document.getElementById('cart-grid')?.classList.add('hidden');
        return;
    }

    document.getElementById('cart-empty')?.classList.add('hidden');
    document.getElementById('cart-grid')?.classList.remove('hidden');

    const isSubPage = window.location.pathname.includes('/pages/');

    container.innerHTML = cart.map((item, index) => {
        let imgSrc = item.image;
        if (isSubPage && !imgSrc.startsWith('http') && !imgSrc.startsWith('../')) {
            imgSrc = '../' + imgSrc;
        }

        return `
            <div class="grid grid-cols-3 items-center py-6 border-b border-gray-100">
                <div class="flex gap-4 items-center">
                    <img src="${imgSrc}" class="w-20 h-20 object-contain bg-gray-50">
                    <div>
                        <h3 class="font-medium text-sm md:text-base">${item.title}</h3>
                        <p class="text-sm text-[#A77F66] font-semibold">${CURRENCY_SYMBOL}${item.price.toFixed(2)}</p>
                        <p class="text-xs text-gray-400">Variant: ${item.variant}</p>
                    </div>
                </div>
                <div class="flex justify-center items-center gap-4">
                    <div class="flex items-center border border-gray-200 rounded">
                        <button onclick="changeQty(${index}, -1)" class="px-3 py-1 hover:bg-gray-50">-</button>
                        <span class="px-4 text-sm font-medium">${item.quantity}</span>
                        <button onclick="changeQty(${index}, 1)" class="px-3 py-1 hover:bg-gray-50">+</button>
                    </div>
                    <button onclick="removeItem(${index})" class="text-gray-300 hover:text-red-500 transition">
                        <i class="fa-regular fa-trash-can"></i>
                    </button>
                </div>
                <div class="text-right font-bold text-gray-900">
                    ${CURRENCY_SYMBOL}${ (item.price * item.quantity).toFixed(2) }
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Changes item quantity
 */
window.changeQty = function(index, change) {
    let cart = getCart();
    if (cart[index]) {
        cart[index].quantity += change;
        if (cart[index].quantity < 1) cart[index].quantity = 1;
        saveCart(cart);
        updateCartCount();
        updateCartUI();
    }
};

/**
 * Removes item from cart
 */
window.removeItem = function(index) {
    let cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
    updateCartCount();
    updateCartUI();
};

/**
 * Updates subtotal and shipping progress bar
 */
function updateSummary(subtotal) {
    const drawerSubtotal = document.getElementById('drawer-cart-subtotal');
    const pageSubtotal = document.getElementById('cart-subtotal');
    const formattedSubtotal = `${CURRENCY_SYMBOL}${subtotal.toFixed(2)}`;

    if (drawerSubtotal) drawerSubtotal.textContent = formattedSubtotal;
    if (pageSubtotal) pageSubtotal.textContent = formattedSubtotal;

    updateProgressBar(subtotal);
}

/**
 * Progress Bar Logic
 * Handles multiple instances on the same page (Drawer + Cart Page)
 */
function updateProgressBar(subtotal) {
    const shippingMessages = document.querySelectorAll('#shipping-message');
    const progressBars = document.querySelectorAll('#shipping-progress');
    
    if (shippingMessages.length === 0 && progressBars.length === 0) return;

    let message = "";
    let percentage = Math.min((subtotal / SHIPPING_THRESHOLD) * 100, 100);

    if (subtotal >= SHIPPING_THRESHOLD) {
        message = "You've unlocked FREE SHIPPING! 🚚";
    } else {
        const remaining = SHIPPING_THRESHOLD - subtotal;
        message = `Spend ${CURRENCY_SYMBOL}${remaining.toFixed(2)} more to get free shipping!`;
    }

    // Update all found instances
    shippingMessages.forEach(el => el.innerHTML = message);
    progressBars.forEach(el => el.style.width = `${percentage}%`);
}



