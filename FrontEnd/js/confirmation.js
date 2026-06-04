const orderInfo = document.getElementById("orderInfo");

function getQueryParam(key) {
    return new URLSearchParams(window.location.search).get(key);
}

const orderId = getQueryParam("orderId");
const provider = getQueryParam("provider");
const method = getQueryParam("method");
const status = getQueryParam("status") || "успішно";

if (orderInfo) {
    if (!orderId) {
        orderInfo.textContent = "Замовлення не знайдено. Перейдіть до магазину, щоб зробити нову покупку.";
    } else {
        const paymentMessage = method === "cash"
            ? "Оплата готівкою при отриманні буде підтверджена кур'єром." 
            : `Оплата через <strong>${provider}</strong> ${status}.`;

        orderInfo.innerHTML = `Ваше замовлення <strong>#${orderId}</strong> успішно оброблено. ${paymentMessage} Ми вже готуємо доставку.`;
    }
}
