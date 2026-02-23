function renderCart() {
    const cart = JSON.parse(localStorage.getItem('myStoreCart')) || [];
    const list = document.getElementById('cart-list');
    const totalDisplay = document.getElementById('cart-total');
    let total = 0;

    if (cart.length === 0) {
        list.innerHTML = `
            <div style="text-align:center; padding: 50px 0;">
                <p style="font-size:18px; color:#878787;">Your shopping bag is empty</p>
                <button onclick="window.location.href='index.html'" 
                        style="margin-top:20px; background:#ff3f6c; color:white; border:none; padding:10px 25px; cursor:pointer; font-weight:700; border-radius:4px;">
                    START SHOPPING
                </button>
            </div>`;
        if (totalDisplay) totalDisplay.innerText = "Total Amount: ₹0";
        return;
    }

    list.innerHTML = ""; 
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        list.innerHTML += `
            <div class="cart-item" style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #eee; padding: 15px 0;">
                <img src="${item.thumbnail}" width="70" style="border-radius: 4px;">
                <div style="flex-grow: 1; margin-left: 20px;">
                    <p style="font-weight: 700; color: #282c3f; margin: 0;">${item.title}</p>
                    <div style="display: flex; align-items: center; gap: 10px; margin-top: 5px;">
                        <button onclick="updateCartQty(${index}, -1)" style="cursor:pointer; border:1px solid #ddd; width:25px;">-</button>
                        <span style="font-weight:bold;">${item.quantity}</span>
                        <button onclick="updateCartQty(${index}, 1)" style="cursor:pointer; border:1px solid #ddd; width:25px;">+</button>
                    </div>
                </div>
                <div style="text-align: right;">
                    <p style="font-weight: 700; margin-bottom: 5px;">₹${itemTotal.toFixed(2)}</p>
                    <button onclick="removeFromCart(${index})" style="color: #ff3f6c; background: none; border: none; font-weight: 700; cursor: pointer; font-size: 12px;">REMOVE</button>
                </div>
            </div>
        `;
    });

    if (totalDisplay) totalDisplay.innerText = `Total Amount: ₹${total.toFixed(2)}`;
}

// Logic to update quantity specifically on the Cart Page
window.updateCartQty = function(index, delta) {
    let cart = JSON.parse(localStorage.getItem('myStoreCart')) || [];
    cart[index].quantity = Math.max(1, cart[index].quantity + delta);
    localStorage.setItem('myStoreCart', JSON.stringify(cart));
    renderCart(); 
};

window.removeFromCart = function(index) {
    let cart = JSON.parse(localStorage.getItem('myStoreCart')) || [];
    cart.splice(index, 1);
    localStorage.setItem('myStoreCart', JSON.stringify(cart));
    renderCart();
};

window.clearFullCart = function() {
    if (confirm("Are you sure?")) {
        localStorage.removeItem('myStoreCart'); 
        renderCart(); 
    }
};

document.addEventListener('DOMContentLoaded', renderCart);