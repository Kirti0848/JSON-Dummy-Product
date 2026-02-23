let allProducts = [];

// 1. Elements Selection
const productContainer = document.getElementById("product-container");
const minSlider = document.getElementById('min-price-slider');
const maxSlider = document.getElementById('max-price-slider');
const minInput = document.getElementById('min-price-input');
const maxInput = document.getElementById('max-price-input');
const searchInput = document.getElementById('search-input');
const searchWrapper = document.querySelector('.search-wrapper');
const searchTrigger = document.getElementById('search-trigger');
const catLinks = document.querySelectorAll('.cat-link');

// 2. Initial Data Fetch
fetch("https://dummyjson.com/products")
    .then((res) => res.json())
    .then((data) => {
        allProducts = data.products;
        // Initial setup
        updateCartCountUI();
        applyFilters();
    });

// 3. Master Filter Logic (Nothing removed, everything synchronized)
function applyFilters() {
    let filtered = [...allProducts];

    // Filter A: Search (Starts with logic)
    const searchTerm = searchInput.value.toLowerCase().trim();
    if (searchTerm) {
        filtered = filtered.filter(p => p.title.toLowerCase().startsWith(searchTerm));
    }

    // Filter B: Category (URL Hash)
    const hashCat = window.location.hash.replace('#', '') || 'all';
    if (hashCat !== "all") {
        filtered = filtered.filter(p => p.category.toLowerCase() === hashCat.toLowerCase());
    }

    // Filter C: Dual Price Slider
    const minVal = parseFloat(minSlider.value);
    const maxVal = parseFloat(maxSlider.value);
    filtered = filtered.filter(p => p.price >= minVal && p.price <= maxVal);

    // Filter D: Rating (Radio Buttons)
    const selectedRating = document.querySelector('.rating-filter:checked');
    if (selectedRating) {
        filtered = filtered.filter(p => p.rating >= parseFloat(selectedRating.value));
    }

    // Filter E: Discount (Checkboxes)
    const selectedDiscounts = Array.from(document.querySelectorAll('.discount-filter:checked'))
                                   .map(el => parseFloat(el.value));
    if (selectedDiscounts.length > 0) {
        const minDiscount = Math.max(...selectedDiscounts);
        filtered = filtered.filter(p => p.discountPercentage >= minDiscount);
    }

    renderProducts(filtered);
}

// 4. Quantity & Cart Handlers
window.updateQtyUI = (id, delta) => {
    const qtyEl = document.getElementById(`qty-val-${id}`);
    let currentQty = parseInt(qtyEl.innerText);
    currentQty = Math.max(1, currentQty + delta);
    qtyEl.innerText = currentQty;
};

// Refined Handle Add To Cart (Saves and then Redirects)
window.handleAddToCart = (productId) => {
    const product = allProducts.find(p => p.id === productId);
    const quantity = parseInt(document.getElementById(`qty-val-${productId}`).innerText);
    
    let cart = JSON.parse(localStorage.getItem('myStoreCart')) || [];
    
    const existingIndex = cart.findIndex(item => item.id === productId);
    if (existingIndex > -1) {
        cart[existingIndex].quantity = quantity;
    } else {
        cart.push({ ...product, quantity: quantity });
    }
    
    localStorage.setItem('myStoreCart', JSON.stringify(cart));
    
    // Update Navbar count before leaving
    updateCartCountUI();
    
    // Visual feedback
    alert(`${product.title} added to cart!`);
};

// Helper: Sync Navbar Cart Icon
function updateCartCountUI() {
    const cart = JSON.parse(localStorage.getItem('myStoreCart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountEl = document.getElementById('nav-cart-count'); // Ensure this ID exists in HTML
    if (cartCountEl) {
        cartCountEl.innerText = `Cart (${totalItems})`;
    }
}

// 5. Event Listeners
searchTrigger.addEventListener('click', () => {
    searchWrapper.classList.toggle('active');
    if (searchWrapper.classList.contains('active')) searchInput.focus();
});

searchInput.addEventListener('input', applyFilters);

[minSlider, maxSlider].forEach(slider => {
    slider.addEventListener('input', () => {
        if (parseFloat(minSlider.value) > parseFloat(maxSlider.value)) {
            if (slider === minSlider) minSlider.value = maxSlider.value;
            else maxSlider.value = minSlider.value;
        }
        minInput.value = minSlider.value;
        maxInput.value = maxSlider.value;
        applyFilters();
    });
});

catLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.hash = link.getAttribute('data-category');
        catLinks.forEach(item => item.classList.toggle('active', item === link));
        applyFilters();
    });
});

window.addEventListener('hashchange', applyFilters);
document.querySelector('.sidebar').addEventListener('change', applyFilters);

// 6. Final Render Function (Including Ratings, Prices, and Badges)
function renderProducts(products) {
    productContainer.innerHTML = "";
    if (products.length === 0) {
        productContainer.innerHTML = `<p class="no-results">No products match your filters.</p>`;
        return;
    }

    products.forEach((product) => {
        const card = document.createElement("div");
        card.className = "card";
        const originalPrice = Math.round(product.price * 1.4);
        const cartItem = findCartItem(product.id);
        const displayQty = cartItem ? cartItem.qty : 1;
        
        card.innerHTML = `
            <div class="img-wrapper" onclick="window.location.href='details.html?id=${product.id}'">
                <img src="${product.thumbnail}" alt="${product.title}" />
                ${product.rating > 4.5 ? '<span class="badge-bestseller">Bestseller</span>' : ''}
            </div>
            <div class="card-info">
                <p class="brand">${product.brand || 'Generic'}</p>
                <h3 class="title">${product.title}</h3>
                <div class="rating-row">
                    <span class="rating-badge"><span class="star-icon">★</span> ${product.rating}</span>
                </div>
                <div class="price-row">
                    <span class="price">₹${product.price}</span>
                    <span class="old-price">₹${originalPrice}</span>
                    <span class="discount">${product.discountPercentage}% off</span>
                </div>
                <div class="quantity-container">
                    <button class="qty-btn" onclick="updateQtyUI(${product.id}, -1)">-</button>
                    <span id="qty-val-${product.id}" class="qty-display">${displayQty}</span>
                    <button class="qty-btn" onclick="updateQtyUI(${product.id}, 1)">+</button>
                </div>
                <button class="add-to-cart-btn" onclick="handleAddToCart(${product.id})">Add to Cart</button>
            </div>
        `;
        productContainer.appendChild(card);
    });
}

// Helper: Sync Navbar Cart Icon (Unique Item Count Logic)
function updateCartCountUI() {
    const cart = JSON.parse(localStorage.getItem('myStoreCart')) || [];
    
    // Instead of summing quantity, we count the length of the array 
    // This ensures Mascara x10 still shows as "1" in the nav icon
    const uniqueItemsCount = cart.length; 
    
    const cartCountEl = document.getElementById('nav-cart-count');
    if (cartCountEl) {
        cartCountEl.innerText = `Cart (${uniqueItemsCount})`;
    }
}

// Helper: Find cart item from localStorage
function findCartItem(productId){
    const cart = JSON.parse(localStorage.getItem('myStoreCart')) || [];
    const item = cart.find(i => i.id === productId);
    if (item) {
        return { ...item, qty: item.quantity }; // Return with 'qty' property for display
    }
    return null;
}