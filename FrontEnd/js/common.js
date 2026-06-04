const API_BASE = window.location.port === "5000" ? window.location.origin : "http://127.0.0.1:5000";

function apiUrl(path) {
    return `${API_BASE}${path}`;
}

function getCart() {
    return JSON.parse(localStorage.getItem("fashionCart") || "[]");
}

function saveCart(cart) {
    localStorage.setItem("fashionCart", JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    const cartCount = document.getElementById("cartCount");
    if (!cartCount) {
        return;
    }
    const cart = getCart();
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = count;
}

function formatPrice(value) {
    return new Intl.NumberFormat("uk-UA", {
        style: "currency",
        currency: "UAH",
        maximumFractionDigits: 0
    }).format(value);
}

function getCartTotal(cart) {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function getUser() {
    return JSON.parse(localStorage.getItem("fashionUser") || "null");
}

function saveUser(user) {
    localStorage.setItem("fashionUser", JSON.stringify(user));
}

function logout() {
    localStorage.removeItem("fashionUser");
    updateUserStatus();
    window.location.href = "index.html";
}

function updateAdminLink() {
    const adminLink = document.getElementById("adminNavLink");
    if (!adminLink) {
        return;
    }
    adminLink.style.display = "inline-flex";
}

function updateUserStatus() {
    const user = getUser();
    const loginBtn = document.getElementById("loginBtn");
    if (!loginBtn) {
        return;
    }

    if (user && user.name) {
        loginBtn.textContent = `Вийти (${user.name})`;
        loginBtn.onclick = logout;
    } else {
        loginBtn.textContent = "Увійти";
        loginBtn.onclick = () => {
            window.location.href = "login.html";
        };
    }
}

document.addEventListener("DOMContentLoaded", () => {
    updateCartCount();
    updateUserStatus();
    updateAdminLink();
});
