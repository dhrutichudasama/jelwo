/**
 * JELWO eCommerce - Wishlist System
 * Persists data using localStorage
 * UI remains identical to product cards in index.html
 */

document.addEventListener('DOMContentLoaded', () => {
    initWishlist();
});

// Listen for component loading to update count (since header is injected)
document.addEventListener('componentsLoaded', () => {
    updateWishlistCount();
    syncHeartIcons();
});

function initWishlist() {
    // 1. Initial count and UI sync
    updateWishlistCount();
    syncHeartIcons();

    // 2. Event Delegation for Wishlist Buttons
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.wishlist-btn');
        if (btn) {
            e.preventDefault();
            const productCard = btn.closest('[data-id]');
            if (productCard) {
                const product = {
                    id: productCard.dataset.id,
                    name: productCard.dataset.name,
                    price: productCard.dataset.price,
                    image: productCard.dataset.image
                };
                toggleWishlist(product, btn);
            }
        }
    });

    // 3. Render wishlist if on wishlist page
    if (document.getElementById('wishlist-container')) {
        renderWishlist();
    }
}

/**
 * Adds or removes a product from the wishlist
 */
function toggleWishlist(product, btn) {
    let wishlist = getWishlist();
    const index = wishlist.findIndex(item => item.id === product.id);

    if (index === -1) {
        // Add to wishlist
        wishlist.push(product);
        if (btn) updateButtonStyle(btn, true);
    } else {
        // Remove from wishlist
        wishlist.splice(index, 1);
        if (btn) updateButtonStyle(btn, false);
    }

    saveWishlist(wishlist);
    updateWishlistCount();
    
    // If on wishlist page and removing, re-render
    if (document.getElementById('wishlist-container')) {
        renderWishlist();
    }
}

/**
 * Gets wishlist from localStorage
 */
function getWishlist() {
    const data = localStorage.getItem('jelwo_wishlist');
    return data ? JSON.parse(data) : [];
}

/**
 * Saves wishlist to localStorage
 */
function saveWishlist(wishlist) {
    localStorage.setItem('jelwo_wishlist', JSON.stringify(wishlist));
}

/**
 * Updates the wishlist count in the header
 */
function updateWishlistCount() {
    const wishlist = getWishlist();
    const count = wishlist.length;

    const countEls = [
        document.getElementById('wishlist-count'),
        document.getElementById('mobile-wishlist-count')
    ];

    countEls.forEach(el => {
        if (el) {
            if (el.id === 'mobile-wishlist-count') {
                el.textContent = count;
                el.classList.toggle('hidden', count === 0);
            } else {
                el.textContent = `(${count})`;
            }
        }
    });
}

/**
 * Updates the heart icon style (Active = Black/Filled)
 */
function updateButtonStyle(btn, isActive) {
    const icon = btn.querySelector('i');
    if (icon) {
        if (isActive) {
            icon.classList.remove('fa-regular');
            icon.classList.add('fa-solid');
            btn.classList.add('bg-black', 'border-black');
            btn.classList.remove('text-white');
            btn.classList.add('text-gold');
        } else {
            icon.classList.remove('fa-solid');
            icon.classList.add('fa-regular');
            btn.classList.remove('bg-black', 'border-black');
            btn.classList.add('text-white');
            btn.classList.remove('text-gold');
        }
    }
}

/**
 * Syncs heart icons on page load based on localStorage
 */
function syncHeartIcons() {
    const wishlist = getWishlist();
    document.querySelectorAll('.wishlist-btn').forEach(btn => {
        const productCard = btn.closest('[data-id]');
        if (productCard) {
            const id = productCard.dataset.id;
            const isInWishlist = wishlist.some(item => item.id === id);
            updateButtonStyle(btn, isInWishlist);
        }
    });
}

/**
 * Renders items on the wishlist page using EXACT same structure as index.html
 */
function renderWishlist() {
    const container = document.getElementById('wishlist-container');
    const emptyState = document.getElementById('wishlist-empty');
    if (!container) return;

    const wishlist = getWishlist();

    if (wishlist.length === 0) {
        container.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');
    
    // Path prefix check
    const isSubPage = window.location.pathname.includes('/pages/');
    const pathPrefix = isSubPage ? '../' : '';

    container.innerHTML = wishlist.map(item => {
        let imgSrc = item.image;
        if (isSubPage && !imgSrc.startsWith('http') && !imgSrc.startsWith('../')) {
            imgSrc = '../' + imgSrc;
        }

        return `
            <div class="w-full sm:w-1/2 lg:w-1/4 flex-shrink-0 px-3 md:px-4" data-id="${item.id}" data-name="${item.name}" data-price="${item.price}" data-image="${item.image}">
                <div class="group/card text-center mb-10">
                    <!-- Image Wrapper -->
                    <div class="bg-[#F8F8F8] p-8 md:p-12 relative overflow-hidden transition-all duration-500">
                        <!-- Product Image -->
                        <img src="${imgSrc}" class="w-full h-[220px] object-contain transition-transform duration-700 group-hover/card:scale-110">

                        <!-- Hover Overlay -->
                        <div class="absolute inset-0 bg-[#BB9D8A]/80 opacity-0 group-hover/card:opacity-100 transition-opacity duration-500 flex items-center justify-center gap-4">
                            <button class="wishlist-btn w-12 h-12 rounded-full border-2 border-white bg-black border-black text-gold flex items-center justify-center transition-all duration-300 transform scale-75 group-hover/card:scale-100">
                                <i class="fa-solid fa-heart text-lg"></i>
                            </button>
                            <button class="w-12 h-12 rounded-full border-2 border-white text-white flex items-center justify-center hover:bg-white hover:text-[#BB9D8A] transition-all duration-300 transform scale-75 group-hover/card:scale-100">
                                <i class="fa-regular fa-eye text-lg"></i>
                            </button>
                        </div>
                    </div>

                    <!-- Static Timer to match UI -->
                    <div class="countdown-timer mt-[-28px] relative z-20 bg-white shadow-[0_10px_30px_rgba(0,0,0,0.08)] inline-flex divide-x divide-gray-100 py-3 px-5 text-center rounded-sm">
                        <div class="px-3"><span class="block text-sm font-bold">00</span><span class="text-[9px] uppercase tracking-wider text-gray-400 font-semibold">Day</span></div>
                        <div class="px-3"><span class="block text-sm font-bold">00</span><span class="text-[9px] uppercase tracking-wider text-gray-400 font-semibold">Hrs</span></div>
                        <div class="px-3"><span class="block text-sm font-bold">00</span><span class="text-[9px] uppercase tracking-wider text-gray-400 font-semibold">Min</span></div>
                        <div class="px-3"><span class="block text-sm font-bold">00</span><span class="text-[9px] uppercase tracking-wider text-gray-400 font-semibold">Sec</span></div>
                    </div>

                    <!-- DETAILS -->
                    <div class="mt-8 px-2 relative h-[110px]">
                        <div class="absolute inset-0 transition-all duration-300 group-hover/card:opacity-0 group-hover/card:-translate-y-2">
                            <p class="text-[10px] tracking-[3px] text-gray-400 uppercase mb-2 font-bold">JEWELRY</p>
                            <h3 class="text-[17px] text-gray-800 font-medium hover:text-[#BB9D8A] transition-colors cursor-pointer mb-3 leading-snug">${item.name}</h3>
                            <div class="flex items-center justify-center gap-3">
                                <span class="text-lg text-[#a77f66] font-semibold">$${item.price}</span>
                            </div>
                        </div>

                        <!-- HOVER CART UI -->
                        <div class="absolute inset-0 opacity-0 translate-y-3 transition-all duration-300 group-hover/card:opacity-100 group-hover/card:translate-y-0 flex flex-col items-center justify-center gap-2">
                            <div class="flex items-center gap-3">
                                <select class="border border-gray-300 text-sm px-4 py-2 focus:outline-none"><option>Gold</option><option>Silver</option></select>
                                <div class="flex items-center border border-gray-300 px-4 py-2">
                                    <button class="px-2 text-sm">-</button><span class="px-2 text-sm">1</span><button class="px-2 text-sm">+</button>
                                </div>
                            </div>
                            <button class="text-[#BB9D8A] text-lg underline hover:text-black transition">Add to Cart</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}
