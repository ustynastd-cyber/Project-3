const checkoutForm = document.getElementById("checkoutForm");
const summaryItems = document.getElementById("summaryItems");
const checkoutTotal = document.getElementById("checkoutTotal");
const providerSelection = document.getElementById("providerSelection");

function renderSummary() {
    const cart = getCart();

    if (!summaryItems || !checkoutTotal) {
        return;
    }

    if (cart.length === 0) {
        summaryItems.innerHTML = "<p>Ваш кошик порожній. Додайте товари для оформлення замовлення.</p>";
        checkoutTotal.textContent = formatPrice(0);
        return;
    }

    summaryItems.innerHTML = cart
        .map((item) => `
            <div class="summary-item">
                <span>${item.name} × ${item.quantity}</span>
                <span>${formatPrice(item.price * item.quantity)}</span>
            </div>
        `)
        .join("");

    checkoutTotal.textContent = formatPrice(getCartTotal(cart));
}

function updatePaymentDisplay() {
    const method = document.querySelector("input[name='paymentMethod']:checked").value;
    if (providerSelection) {
        providerSelection.style.display = method === "card" ? "block" : "none";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    updatePaymentDisplay();
    document.querySelectorAll("input[name='paymentMethod']").forEach((input) => {
        input.addEventListener("change", updatePaymentDisplay);
    });
});

checkoutForm?.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("customerName").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const address = document.getElementById("address").value.trim();
    const paymentMethod = document.querySelector("input[name='paymentMethod']:checked").value;
    const provider = paymentMethod === "card" ? document.querySelector("input[name='provider']:checked").value : "Cash on delivery";
    const cart = getCart();

    if (!name || !phone || !address) {
        alert("Заповніть всі поля форми.");
        return;
    }

    if (cart.length === 0) {
        alert("Ваш кошик порожній. Додайте товари для оформлення.");
        return;
    }

    const payload = {
        customerName: name,
        phone,
        address,
        provider,
        paymentMethod,
        items: cart,
        amount: getCartTotal(cart)
    };

    try {
        const response = await fetch(apiUrl("/api/orders"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const result = await response.json();
        if (!response.ok) {
            throw new Error(result.error || "Помилка оформлення замовлення");
        }

        localStorage.removeItem("fashionCart");
        updateCartCount();

        if (paymentMethod === "cash") {
            window.location.href = `confirmation.html?orderId=${encodeURIComponent(result.orderId)}&provider=${encodeURIComponent(provider)}&method=cash`;
        } else {
            window.location.href = `payment.html?provider=${encodeURIComponent(provider)}&orderId=${encodeURIComponent(result.orderId)}&amount=${result.amount}`;
        }
    } catch (error) {
        console.error(error);
        alert("Не вдалося оформити замовлення. Спробуйте ще раз.");
    }
});

renderSummary();
