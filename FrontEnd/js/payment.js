const paymentProvider = document.getElementById("paymentProvider");
const paymentAmount = document.getElementById("paymentAmount");
const paymentOrderId = document.getElementById("paymentOrderId");
const paymentTitle = document.getElementById("paymentTitle");
const paymentText = document.getElementById("paymentText");
const confirmPaymentBtn = document.getElementById("confirmPaymentBtn");

function getQueryParam(key) {
    return new URLSearchParams(window.location.search).get(key);
}

const provider = getQueryParam("provider") || "LiqPay";
const orderId = getQueryParam("orderId");
const amount = getQueryParam("amount") || "0";

if (paymentProvider) paymentProvider.textContent = provider;
if (paymentAmount) paymentAmount.textContent = formatPrice(Number(amount));
if (paymentOrderId) paymentOrderId.textContent = orderId || "-";
if (paymentTitle) paymentTitle.textContent = `Оплата через ${provider}`;
if (paymentText) paymentText.textContent = `Натисніть кнопку, щоб перейти до підтвердження платежу через ${provider}. Це демонстрація реального процесу оплати.`;

confirmPaymentBtn?.addEventListener("click", async () => {
    if (!orderId) {
        alert("Неможливо підтвердити оплату. Поверніться до оформлення.");
        return;
    }

    try {
        const response = await fetch(apiUrl("/api/payment"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId, provider })
        });

        if (!response.ok) {
            throw new Error("Не вдалося обробити оплату");
        }

        window.location.href = `confirmation.html?orderId=${encodeURIComponent(orderId)}&provider=${encodeURIComponent(provider)}&status=успішно`;
    } catch (error) {
        console.error(error);
        alert("Не вдалося підтвердити оплату. Спробуйте ще раз.");
    }
});
