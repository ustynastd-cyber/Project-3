const cartItems = document.getElementById("cartItems");
const cartTotalField = document.getElementById("cartTotal");
const checkoutBtn = document.getElementById("checkoutBtn");

function renderCart() {
    const cart = getCart();

    if (!cartItems) {
        return;
    }

    if (cart.length === 0) {
        cartItems.innerHTML = `<div class="empty-cart"><h2>Кошик порожній</h2><p>Додайте товар з каталогу.</p><button class="black" onclick="location.href='index.html'">Повернутися до магазину</button></div>`;
        cartTotalField.textContent = formatPrice(0);
        return;
    }

    cartItems.innerHTML = cart
        .map((item) => {
            return `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}">
                    <div class="cart-item-info">
                        <h3>${item.name}</h3>
                        <p>${formatPrice(item.price)} × ${item.quantity}</p>
                        <div class="quantity-controls">
                            <button class="quantity-btn" data-action="decrease" data-id="${item.id}">-</button>
                            <span>${item.quantity}</span>
                            <button class="quantity-btn" data-action="increase" data-id="${item.id}">+</button>
                        </div>
                        <button class="remove-btn" data-id="${item.id}">Видалити</button>
                    </div>
                    <div class="cart-item-price">${formatPrice(item.price * item.quantity)}</div>
                </div>
            `;
        })
        .join("");

    cartTotalField.textContent = formatPrice(getCartTotal(cart));
}

function updateCartItem(id, change) {
    const cart = getCart();
    const item = cart.find((item) => item.id === Number(id));
    if (!item) {
        return;
    }

    item.quantity += change;
    if (item.quantity < 1) {
        const index = cart.indexOf(item);
        cart.splice(index, 1);
    }

    saveCart(cart);
    renderCart();
}

function removeCartItem(id) {
    const cart = getCart().filter((item) => item.id !== Number(id));
    saveCart(cart);
    renderCart();
}

cartItems?.addEventListener("click", (event) => {
    const target = event.target;
    const action = target.dataset.action;
    const id = target.dataset.id;

    if (action === "decrease") {
        updateCartItem(id, -1);
    }

    if (action === "increase") {
        updateCartItem(id, 1);
    }

    if (target.classList.contains("remove-btn")) {
        removeCartItem(id);
    }
});

checkoutBtn?.addEventListener("click", () => {
    const cart = getCart();
    if (cart.length === 0) {
        alert("Ваш кошик порожній. Додайте товар перед оформленням.");
        return;
    }
    window.location.href = "checkout.html";
});

renderCart();
