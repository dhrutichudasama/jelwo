document.addEventListener('DOMContentLoaded', () => {
    /* --- Scripts that don't depend on components --- */
    initSliders();
});

/* --- Listen for components being loaded --- */
document.addEventListener('componentsLoaded', () => {
    initHeaderLogic();
    initVideoModal(); // If modal elements are in components or need to wait
});

function initHeaderLogic() {
    /* 1. Sticky Header */
    const header = document.querySelector('.main-header');
    const scrollThreshold = 100;

    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > scrollThreshold) {
                document.body.classList.add('sticky-active');
            } else {
                document.body.classList.remove('sticky-active');
            }
        });
    }

    /* 2. Mobile Menu Toggle */
    const menuBtns = document.querySelectorAll('.mobile-menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    const overlay = document.getElementById('mobile-menu-overlay');
    const closeBtn = document.getElementById('close-menu-btn');

    function toggleMenu(isOpen) {
        if (isOpen) {
            if (mobileMenu) mobileMenu.classList.remove('-translate-x-full');
            if (overlay) overlay.classList.add('opacity-100', 'pointer-events-auto');
            document.body.classList.add('overflow-hidden');
            
            // Hide all hamburger buttons when sidebar is open
            menuBtns.forEach(btn => {
                btn.classList.add('hidden');
                btn.classList.remove('max-[1019px]:flex');
            });
        } else {
            if (mobileMenu) mobileMenu.classList.add('-translate-x-full');
            if (overlay) overlay.classList.remove('opacity-100', 'pointer-events-auto');
            document.body.classList.remove('overflow-hidden');
            
            // Show hamburger buttons when sidebar is closed
            menuBtns.forEach(btn => {
                btn.classList.remove('hidden');
                btn.classList.add('max-[1019px]:flex');
            });
        }
    }

    menuBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const isOpen = mobileMenu && !mobileMenu.classList.contains('-translate-x-full');
            toggleMenu(!isOpen);
        });
    });

    if (closeBtn) {
        closeBtn.addEventListener('click', () => toggleMenu(false));
    }

    if (overlay) {
        overlay.addEventListener('click', () => toggleMenu(false));
    }

    /* 4. Mobile Dropdowns */
    document.querySelectorAll('.mobile-dropdown-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const content = btn.nextElementSibling;
            if (content) {
                content.classList.toggle('hidden');
                const icon = btn.querySelector('i');
                if (icon) icon.classList.toggle('rotate-180');
            }
        });
    });

    /* Initialize Lucide icons for injected content */
    if (window.lucide) {
        window.lucide.createIcons();
    }
}

function initSliders() {
    /* 3. Hero Slider Init (Swiper.js) */
    if (document.querySelector(".hero-slider")) {
        const swiper = new Swiper(".hero-slider", {
            loop: true,
            speed: 1000,
            effect: "slide",
            navigation: {
                nextEl: ".swiper-button-next",
                prevEl: ".swiper-button-prev",
            },
            autoplay: {
                delay: 4000,
                disableOnInteraction: false,
            },
        });
    }
}

// category sectoin

(function () {
    const track = document.getElementById('category-track');
    const container = document.getElementById('category-slider-container');
    if (!track || !container) return;
    let atEnd = false;

    function getShift() {
        const firstCard = track.querySelector('.category-card');
        if (!firstCard) return 0;

        const cardWidth = firstCard.offsetWidth;
        const gapValue = window.getComputedStyle(track).gap;
        const gap = parseInt(gapValue) || 0;
        const totalItemWidth = cardWidth + gap;

        const visibleWidth = container.offsetWidth;
        const totalItems = track.children.length;

        const visibleCount = Math.round(visibleWidth / totalItemWidth);
        return (totalItems - visibleCount) * totalItemWidth;
    }

    function animateSlider() {
        const shift = getShift();
        if (!atEnd) {
            track.style.transform = `translateX(-${shift}px)`;
        } else {
            track.style.transform = `translateX(0)`;
        }
        atEnd = !atEnd;
    }

    setInterval(animateSlider, 4000);
})();

// play video modal
function initVideoModal() {
    const playBtn = document.getElementById("playBtn");
    const modal = document.getElementById("videoModal");
    const video = document.getElementById("videoPlayer");
    const closeBtn = document.getElementById("closeVideo");
    const header = document.querySelector('.main-header');

    if (!playBtn || !modal || !video || !closeBtn) return;

    playBtn.addEventListener("click", () => {
        modal.classList.remove("hidden");
        modal.classList.add("flex");
        video.play();
        document.body.classList.add("overflow-hidden");
        if (header) header.style.display = "none";
    });

    closeBtn.addEventListener("click", () => {
        modal.classList.add("hidden");
        modal.classList.remove("flex");
        video.pause();
        video.currentTime = 0;
        document.body.classList.remove("overflow-hidden");
        if (header) header.style.display = "block";
    });

    modal.addEventListener("click", (e) => {
        if (e.target === modal) {
            modal.classList.add("hidden");
            modal.classList.remove("flex");
            video.pause();
            video.currentTime = 0;
            document.body.classList.remove("overflow-hidden");
            if (header) header.style.display = "block";
        }
    });
}

// New Jewelry Slider & Countdown
(function() {
    /* --- Countdown Timer --- */
    function updateCountdown() {
        const now = new Date();
        // Use a persistent target date or set a new one for 2 days if expired
        let targetDateStr = localStorage.getItem('jewelry_promo_target');
        let targetDate = targetDateStr ? new Date(targetDateStr) : null;

        if (!targetDate || targetDate <= now) {
            targetDate = new Date(now.getTime() + (2 * 24 * 60 * 60 * 1000));
            localStorage.setItem('jewelry_promo_target', targetDate.toISOString());
        }

        const diff = targetDate - now;

        const d = Math.floor(diff / (1000 * 60 * 60 * 24));
        const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const m = Math.floor((diff / (1000 * 60)) % 60);
        const s = Math.floor((diff / 1000) % 60);

        const timers = document.querySelectorAll('.countdown-timer');
        timers.forEach(timer => {
            const daysEl = timer.querySelector('.days');
            const hoursEl = timer.querySelector('.hours');
            const minsEl = timer.querySelector('.minutes');
            const secsEl = timer.querySelector('.seconds');

            if (daysEl) daysEl.innerText = d.toString().padStart(2, '0');
            if (hoursEl) hoursEl.innerText = h.toString().padStart(2, '0');
            if (minsEl) minsEl.innerText = m.toString().padStart(2, '0');
            if (secsEl) secsEl.innerText = s.toString().padStart(2, '0');
        });
    }
    
    setInterval(updateCountdown, 1000);
    updateCountdown();

    /* --- Auto Slider (Infinite Loop) --- */
    const track = document.getElementById('new-jewelry-track');
    const container = document.getElementById('new-jewelry-slider');
    if (!track || !container) return;

    const originalCards = Array.from(track.children);
    const cardCount = originalCards.length;
    
    // Clone cards for seamless infinite loop
    originalCards.forEach(card => {
        const clone = card.cloneNode(true);
        track.appendChild(clone);
    });

    let currentIndex = 0;
    let isTransitioning = false;

    function moveSlider() {
        if (isTransitioning) return;
        
        currentIndex++;
        const cardWidth = track.firstElementChild.offsetWidth;
        
        track.style.transition = 'transform 1000ms cubic-bezier(0.4, 0, 0.2, 1)';
        track.style.transform = `translateX(-${currentIndex * cardWidth}px)`;

        if (currentIndex >= cardCount) {
            isTransitioning = true;
            setTimeout(() => {
                track.style.transition = 'none';
                currentIndex = 0;
                track.style.transform = `translateX(0)`;
                isTransitioning = false;
            }, 1000); // Duration matches transition
        }
    }

    // Auto play
    let sliderInterval = setInterval(moveSlider, 4000);

    // Pause on hover
    container.addEventListener('mouseenter', () => clearInterval(sliderInterval));
    container.addEventListener('mouseleave', () => sliderInterval = setInterval(moveSlider, 4000));

    // Handle responsive resize correctly
    window.addEventListener('resize', () => {
        track.style.transition = 'none';
        const cardWidth = track.firstElementChild.offsetWidth;
        track.style.transform = `translateX(-${currentIndex * cardWidth}px)`;
    });
})();

// Testimonial slider logic
(function() {
    const track = document.getElementById('testimonial-track');
    const container = document.getElementById('testimonial-slider-container');
    if (!track || !container) return;

    const cards = Array.from(track.children);
    const cardCount = cards.length;
    
    // We want to show 2 cards on desktop, 1 on mobile
    // To make it infinite, we clone the cards
    cards.forEach(card => {
        const clone = card.cloneNode(true);
        track.appendChild(clone);
    });

    let currentIndex = 0;
    let isTransitioning = false;

    function moveSlider() {
        if (isTransitioning) return;
        
        const cardWidth = track.firstElementChild.offsetWidth;
        if (!cardWidth) return;
        
        currentIndex++;
        
        track.style.transition = 'transform 800ms cubic-bezier(0.4, 0, 0.2, 1)';
        track.style.transform = `translateX(-${currentIndex * cardWidth}px)`;

        // Reset to start when reached clones
        if (currentIndex >= cardCount) {
            isTransitioning = true;
            setTimeout(() => {
                track.style.transition = 'none';
                currentIndex = 0;
                track.style.transform = `translateX(0)`;
                isTransitioning = false;
            }, 800);
        }
    }    
})();

/* 6. Watch & Shop Reels Slider */
(function () {
    const track = document.getElementById('reels-track');
    const container = document.getElementById('reels-slider-container');
    const prevBtn = document.getElementById('reel-prev');
    const nextBtn = document.getElementById('reel-next');

    if (!track || !prevBtn || !nextBtn) return;

    const originalCards = Array.from(track.children);
    const originalCount = originalCards.length;

    // Clone all items and append them to support infinite loop
    originalCards.forEach(card => {
        const clone = card.cloneNode(true);
        // Ensure cloned videos also have autoplay properties
        const video = clone.querySelector('video');
        if (video) {
            video.muted = true;
            video.autoplay = true;
            video.playsInline = true;
        }
        track.appendChild(clone);
    });

    let currentIndex = 0;
    let isTransitioning = false;

    function getItemsPerView() {
        if (window.innerWidth >= 1024) return 5; // Desktop
        if (window.innerWidth >= 768) return 3;  // Tablet (MD)
        if (window.innerWidth >= 640) return 2;  // Small Tablet (SM)
        return 1; // Mobile
    }

    function updateSlider(animate = true) {
        const itemsPerView = getItemsPerView();
        const cardWidth = 100 / itemsPerView;

        if (animate) {
            track.style.transition = 'transform 600ms cubic-bezier(0.25, 0.1, 0.25, 1)';
        } else {
            track.style.transition = 'none';
        }

        track.style.transform = `translateX(-${currentIndex * cardWidth}%)`;
    }

    function nextSlide() {
        if (isTransitioning) return;

        currentIndex++;
        updateSlider(true);

        if (currentIndex >= originalCount) {
            isTransitioning = true;
            setTimeout(() => {
                track.style.transition = 'none';
                currentIndex = 0;
                updateSlider(false);
                isTransitioning = false;
            }, 600);
        }
    }

    function prevSlide() {
        if (isTransitioning) return;

        if (currentIndex <= 0) {
            // Snap to the end of the first set (which is equivalent to the end of the clones)
            isTransitioning = true;
            track.style.transition = 'none';
            currentIndex = originalCount;
            updateSlider(false);

            // Trigger reflow
            track.offsetHeight;

            setTimeout(() => {
                isTransitioning = false;
                currentIndex--;
                updateSlider(true);
            }, 10);
        } else {
            currentIndex--;
            updateSlider(true);
        }
    }

    // Event Listeners
    nextBtn.addEventListener('click', nextSlide);
    prevBtn.addEventListener('click', prevSlide);

    // Responsive handling
    window.addEventListener('resize', () => {
        isTransitioning = false;
        updateSlider(false);
    });

    // Initial positioning
    updateSlider(false);
})();

// product-detail.js
function zoomImage(e) {
    const img = document.getElementById("mainImage");
    if (!img) return;
    const rect = img.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const xPercent = (x / rect.width) * 100;
    const yPercent = (y / rect.height) * 100;

    img.style.transform = "scale(2)";
    img.style.transformOrigin = `${xPercent}% ${yPercent}%`;
}

function resetZoom() {
    const img = document.getElementById("mainImage");
    if (!img) return;
    img.style.transform = "scale(1)";
    img.style.transformOrigin = "center";
}

// scroll to top button
const scrollTopBtn = document.getElementById("scrollTopBtn");
if (scrollTopBtn) {
    // Show button on scroll
    window.addEventListener("scroll", () => {
        if (window.scrollY > 300) {
            scrollTopBtn.classList.remove("opacity-0", "invisible");
            scrollTopBtn.classList.add("opacity-100", "visible");
        } else {
            scrollTopBtn.classList.add("opacity-0", "invisible");
            scrollTopBtn.classList.remove("opacity-100", "visible");
        }
    });

    // Scroll to top
    scrollTopBtn.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
}

// product slider
const slider = document.getElementById("productSlider");

let scrollAmount = 0;
const cardWidth = slider.querySelector("div").offsetWidth;

function autoSlide() {
    if (scrollAmount >= slider.scrollWidth - slider.clientWidth) {
        scrollAmount = 0;
    } else {
        scrollAmount += cardWidth;
    }

    slider.scrollTo({
        left: scrollAmount,
        behavior: "smooth"
    });
}

// Auto slide every 5 seconds
setInterval(autoSlide, 5000);
