/**
 * MangoKart - Frontend Logic (app.js)
 * 
 * Includes enhanced animations for adding to cart, button shape morphs,
 * shake triggers on header cart badge, and WhatsApp redirection logic.
 */

// --- Constants & State Configuration ---
const OWNER_WHATSAPP_NUMBER = "919052050002";

// Local state to store cart items (persisted via localStorage for multi-page sync)
let cart = JSON.parse(localStorage.getItem('mangokart_cart')) || [];

// --- Page Initialization ---
document.addEventListener("DOMContentLoaded", () => {
    renderCart();
    window.addEventListener("scroll", handleWindowScroll);
});

// --- Helper Functions for Dynamic Pricing ---

/**
 * Returns the price per kg based on the total quantity tier.
 * 1-2 kg = ₹160/kg
 * 3-4 kg = ₹150/kg
 * 5-9 kg = ₹140/kg
 * 10+ kg = ₹135/kg
 * @param {number} totalQty - Total quantity in kg in the cart
 * @returns {number} Price per kg
 */
function getPricePerKg(totalQty) {
    if (totalQty >= 10) return 135;
    if (totalQty >= 5) return 140;
    if (totalQty >= 3) return 150;
    return 160;
}

/**
 * Updates the price displayed on a product card based on quantity selected
 * @param {string} id - Product ID
 * @param {number} quantity - Quantity in kg
 */
function updateCardPriceDisplay(id, quantity) {
    // Individual price displays are removed from variety cards in favor of a static bulk pricing table.
    // Kept as a safe no-op to prevent any errors if invoked.
}

/**
 * Toggles the pricing dropdown for a specific product card
 * @param {string} id - Product ID
 */
function togglePricingDropdown(id) {
    const card = document.getElementById(`card-${id}`);
    if (card) {
        const dropdown = card.querySelector(`.pricing-dropdown`);
        if (dropdown) {
            dropdown.classList.toggle("active");
        }
    }
}

// --- Card Quantity Controllers ---

/**
 * Changes quantity input value on a product card
 * @param {string} id - The variety identifier (e.g., 'banganapalli')
 * @param {number} change - Positive or negative modification amount (+1 or -1)
 */
function changeQty(id, change) {
    const input = document.getElementById(`qty-${id}`);
    if (!input) return;

    let value = parseInt(input.value) || 1;
    value += change;

    // Constraints: Min 1, Max 50 kg per selection
    if (value < 1) value = 1;
    if (value > 50) value = 50;

    input.value = value + " kg";
}

/**
 * Validates manual user keyboard inputs to ensure quantity is numeric and positive
 * @param {HTMLInputElement} input - The input element
 */
function validateQty(input) {
    let value = parseInt(input.value);
    if (isNaN(value) || value < 1) {
        value = 1;
    } else if (value > 50) {
        value = 50;
    }
    input.value = value + " kg";
}

// --- Drawer & Modal UI Controls ---

/**
 * Toggles the sidebar cart drawer open or closed
 * @param {boolean} isOpen - True to show, False to hide
 */
function toggleCartDrawer(isOpen) {
    const drawer = document.getElementById("cartDrawer");
    const overlay = document.getElementById("cartOverlay");

    if (isOpen) {
        drawer.classList.add("active");
        overlay.classList.add("active");
    } else {
        drawer.classList.remove("active");
        overlay.classList.remove("active");
    }
}

/**
 * Toggles the mobile menu drawer open or closed
 * @param {boolean} isOpen - True to open, False to close
 */
function toggleMobileMenu(isOpen) {
    const drawer = document.getElementById("mobileMenuDrawer");
    const overlay = document.getElementById("mobileMenuOverlay");

    if (!drawer || !overlay) return;

    if (isOpen) {
        drawer.classList.add("active");
        overlay.classList.add("active");
    } else {
        drawer.classList.remove("active");
        overlay.classList.remove("active");
    }
}

/**
 * Opens the delivery details form modal
 */
function openCheckoutModal() {
    if (cart.length === 0) {
        alert("Your cart is empty. Please add mangoes before ordering!");
        return;
    }
    // Close cart drawer first
    toggleCartDrawer(false);

    // Show checkout modal
    document.getElementById("checkoutModal").classList.add("active");
}

/**
 * Closes the delivery details form modal
 */
function closeCheckoutModal() {
    document.getElementById("checkoutModal").classList.remove("active");
}

/**
 * Closes the success checkout modal
 */
function closeSuccessModal() {
    document.getElementById("successModal").classList.remove("active");
}

/**
 * Opens the Mango Care Guide lightbox modal
 */
function openCareGuideModal() {
    document.getElementById("careGuideModal").classList.add("active");
}

/**
 * Closes the Mango Care Guide lightbox modal
 * @param {Event} [event] - Optional click event to verify click target
 */
function closeCareGuideModal(event) {
    if (event) {
        // Only close if clicking on the overlay container, not the content
        if (event.target !== event.currentTarget) return;
    }
    document.getElementById("careGuideModal").classList.remove("active");
}

/**
 * Toggles the "Why Choose Us" trust strip dropdown accordion
 */
function toggleWhyChooseUs() {
    const dropdown = document.getElementById("whyChooseUsDropdown");
    const arrow = document.getElementById("trustDropdownArrow");
    const item = document.querySelector(".feature-item.clickable");
    
    if (dropdown) dropdown.classList.toggle("active");
    if (arrow) arrow.classList.toggle("active");
    if (item) item.classList.toggle("active");
}

// --- Cart Logic, Rendering, & Add Animations ---

/**
 * Adds an item to the shopping cart with animations
 * @param {string} id - Product ID
 * @param {string} name - Product Name
 * @param {number} price - Price per kg (default fallback, dynamically updated in renderCart)
 */
function addToCart(id, name, price) {
    const input = document.getElementById(`qty-${id}`);
    const quantity = parseInt(input.value) || 1;

    // Check if the item already exists in the cart
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity += quantity;
        if (existingItem.quantity > 100) existingItem.quantity = 100;
    } else {
        cart.push({
            id: id,
            name: name,
            price: price,
            quantity: quantity
        });
    }

    // Reset card input back to 1 kg
    input.value = "1 kg";

    // Rerender cart values in drawer (calculates total weight and applies correct bulk rate)
    renderCart();

    // Trigger Visual Micro-animations
    triggerAddAnimations(id);
}

/**
 * Triggers bounciness, button state shifts, and shake effects on cart badges
 * @param {string} id - Product ID
 */
function triggerAddAnimations(id) {
    const btn = document.getElementById(`btn-add-${id}`);
    const cartTrigger = document.getElementById("cartTrigger");
    const floatingCart = document.getElementById("floatingCart");

    if (btn) {
        // Morph the button visual style (Pill-shaped green feedback)
        btn.classList.add("adding");
        const originalContent = btn.innerHTML;
        btn.innerHTML = `<span>Added!</span> <i class="fa-solid fa-check"></i>`;

        // Reset button style after 1 second
        setTimeout(() => {
            btn.classList.remove("adding");
            btn.innerHTML = originalContent;
        }, 1000);
    }

    // Shake the header basket badge
    if (cartTrigger) {
        cartTrigger.classList.add("shake-anim");
        setTimeout(() => {
            cartTrigger.classList.remove("shake-anim");
        }, 600);
    }

    // Shake the floating cart badge
    if (floatingCart && floatingCart.classList.contains("visible")) {
        floatingCart.classList.add("shake-anim");
        setTimeout(() => {
            floatingCart.classList.remove("shake-anim");
        }, 600);
    }
}

/**
 * Modifies item quantity inside the cart drawer
 * @param {string} id - Product ID in cart
 * @param {number} change - Change amount
 */
function updateCartItemQty(id, change) {
    const item = cart.find(item => item.id === id);
    if (!item) return;

    item.quantity += change;

    if (item.quantity < 1) {
        removeCartItem(id);
    } else {
        renderCart();
    }
}

/**
 * Removes an item from the cart
 * @param {string} id - Product ID to remove
 */
function removeCartItem(id) {
    cart = cart.filter(item => item.id !== id);
    renderCart();
}

/**
 * Calculates totals and re-renders the cart drawer UI
 */
function renderCart() {
    // 1. Calculate total weight first to find the correct applied price slab
    let totalItemsWeight = 0;
    cart.forEach(item => {
        totalItemsWeight += item.quantity;
    });

    const appliedRate = getPricePerKg(totalItemsWeight);

    // 2. Synchronize all item unit prices to the active bulk pricing slab rate
    cart.forEach(item => {
        item.price = appliedRate;
    });

    // Save current cart state to localStorage
    localStorage.setItem('mangokart_cart', JSON.stringify(cart));

    const container = document.getElementById("cartItemsContainer");
    const headerCount = document.getElementById("cartCount");
    const floatCount = document.getElementById("floatingCartCount");
    const summaryItems = document.getElementById("summaryTotalItems");
    const summaryAmount = document.getElementById("summaryTotalAmount");
    const summaryAppliedRate = document.getElementById("summaryAppliedRate");
    const summarySection = document.getElementById("cartSummarySection");

    let totalCost = 0;
    cart.forEach(item => {
        totalCost += item.price * item.quantity;
    });

    headerCount.innerText = totalItemsWeight;
    floatCount.innerText = totalItemsWeight;

    container.innerHTML = "";

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart-message">
                <i class="fa-solid fa-leaf empty-icon"></i>
                <p>Your cart is empty. Add some delicious mangoes!</p>
            </div>
        `;
        summarySection.style.display = "none";
    } else {
        summarySection.style.display = "block";
        summaryItems.innerText = `${totalItemsWeight} kg`;
        
        if (summaryAppliedRate) {
            summaryAppliedRate.innerText = `₹${appliedRate} / kg`;
        }
        
        summaryAmount.innerText = `₹${totalCost}`;

        cart.forEach(item => {
            const itemElement = document.createElement("div");
            itemElement.classList.add("cart-item");
            
            const itemTotal = item.price * item.quantity;

            itemElement.innerHTML = `
                <div class="cart-item-details">
                    <h4>${item.name} — ${item.quantity} kg</h4>
                    <p>Applied Price: ₹${item.price}/kg</p>
                    <div class="cart-item-qty">
                        <button class="cart-qty-btn" onclick="updateCartItemQty('${item.id}', -1)">-</button>
                        <span><strong>${item.quantity} kg</strong></span>
                        <button class="cart-qty-btn" onclick="updateCartItemQty('${item.id}', 1)">+</button>
                    </div>
                </div>
                <div class="cart-item-price-group">
                    <div class="cart-item-price">₹${itemTotal}</div>
                    <button class="btn-remove-item" onclick="removeCartItem('${item.id}')">
                        <i class="fa-solid fa-trash-can"></i> Remove
                    </button>
                </div>
            `;
            container.appendChild(itemElement);
        });
    }
}

// --- Order Submission & WhatsApp Integration ---

function contactViaWhatsApp(text = "") {
    const phone = OWNER_WHATSAPP_NUMBER;
    const encodedMessage = encodeURIComponent(text);
    const link = `https://wa.me/${phone}${encodedMessage ? '?text=' + encodedMessage : ''}`;
    window.open(link, "_blank");
}

/**
 * Handles checkout form submit, opens WhatsApp in new tab, and displays success popup
 * @param {Event} event - HTML Form Event
 */
function handleCheckoutSubmit(event) {
    event.preventDefault();

    const name = document.getElementById("fullName").value.trim();
    const phone = document.getElementById("phoneNumber").value.trim();
    const address = document.getElementById("address").value.trim();

    let itemsText = "";
    let totalCost = 0;
    let totalWeight = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        totalCost += itemTotal;
        totalWeight += item.quantity;
        itemsText += `${item.name} — ${item.quantity} kg\n`;
    });

    const appliedRate = getPricePerKg(totalWeight);

    const message = 
`*New Order from MangoKart!* 🥭
--------------------------------------
*Customer Details:*
• Name: ${name}
• Phone: ${phone}
• Address: ${address}

*Items Ordered:*
${itemsText}
Total Quantity: ${totalWeight} kg
Applied Rate: ₹${appliedRate}/kg
Final Total: ₹${totalCost}
--------------------------------------
Please confirm my order. Thank you!`;

    // Open WhatsApp directly using the bypassing redirection helper
    contactViaWhatsApp(message);

    // Populate order summary in success dialog
    const summaryBox = document.getElementById("successOrderSummary");
    summaryBox.innerHTML = `
        <p><strong>Deliver To:</strong> ${name}</p>
        <p><strong>Phone:</strong> ${phone}</p>
        <p><strong>Total Quantity:</strong> ${totalWeight} kg</p>
        <p><strong>Applied Rate:</strong> ₹${appliedRate}/kg</p>
        <p><strong>Final Total:</strong> ₹${totalCost} (Pay after delivery)</p>
    `;

    // Clear cart and form fields
    cart = [];
    renderCart();
    document.getElementById("checkoutForm").reset();

    // Swap modals
    closeCheckoutModal();
    document.getElementById("successModal").classList.add("active");
}

// --- Scrolling Aesthetics ---

/**
 * Handles showing the floating cart icon past the hero section
 */
function handleWindowScroll() {
    const header = document.querySelector(".header");
    if (header) {
        if (window.scrollY > 20) {
            header.classList.add("scrolled");
        } else {
            header.classList.remove("scrolled");
        }
    }

    const floatingCart = document.getElementById("floatingCart");
    if (floatingCart) {
        const heroSection = document.getElementById("home");
        if (heroSection) {
            const heroHeight = heroSection.offsetHeight;
            if (window.scrollY > heroHeight - 100) {
                floatingCart.classList.add("visible");
            } else {
                floatingCart.classList.remove("visible");
            }
        } else {
            // Fallback for pages without a hero section (e.g. varieties page)
            if (window.scrollY > 150) {
                floatingCart.classList.add("visible");
            } else {
                floatingCart.classList.remove("visible");
            }
        }
    }

    // Scroll spy logic for active nav links (Home vs About Us)
    const scrollPosition = window.scrollY + 150; // offset for fixed header & tolerance
    const homeSection = document.getElementById("home");
    const aboutSection = document.getElementById("about");
    const navLinks = document.querySelectorAll(".nav-links .nav-link, .mobile-nav-links .mobile-nav-link");

    if (homeSection && aboutSection && navLinks.length > 0) {
        let activeId = "home";
        
        if (scrollPosition >= aboutSection.offsetTop) {
            activeId = "about";
        }
        
        navLinks.forEach(link => {
            const href = link.getAttribute("href");
            // Check if link matches active section
            if (href === `#${activeId}` || href === `index.html#${activeId}`) {
                link.classList.add("active");
            } else {
                link.classList.remove("active");
            }
        });
    }
}
