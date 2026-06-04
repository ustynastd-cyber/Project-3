const analyticsSummary = document.getElementById("analyticsSummary");
const providerChart = document.getElementById("providerChart");
const recentOrders = document.getElementById("recentOrders");

function buildSummaryCard(title, value) {
    return `
        <div class="analytics-card">
            <h3>${title}</h3>
            <p>${value}</p>
        </div>
    `;
}

function buildProviderBar(provider, count, max) {
    const width = max ? Math.round((count / max) * 100) : 0;
    return `
        <div class="provider-bar-row">
            <span>${provider}</span>
            <div class="provider-bar-track">
                <div class="provider-bar-fill" style="width: ${width}%"></div>
            </div>
            <span>${count}</span>
        </div>
    `;
}

function buildOrderRow(order) {
    return `
        <div class="recent-order-row">
            <div>${order.customerName}</div>
            <div>${order.provider}</div>
            <div>${formatPrice(order.amount)}</div>
            <div>${order.status}</div>
        </div>
    `;
}

async function loadAnalytics() {
    try {
        const response = await fetch(apiUrl("/api/orders"));
        if (!response.ok) {
            throw new Error("Не вдалося отримати замовлення");
        }

        const orders = await response.json();
        if (!orders || orders.length === 0) {
            analyticsSummary.innerHTML = buildSummaryCard("Замовлень", "0") + buildSummaryCard("Дохід", "0 грн");
            providerChart.innerHTML = "<p>Поки що немає даних для графіків.</p>";
            recentOrders.innerHTML = "<p>Поки що немає замовлень.</p>";
            return;
        }

        const totalOrders = orders.length;
        const totalRevenue = orders.reduce((sum, order) => sum + order.amount, 0);
        const paidOrders = orders.filter((order) => order.status === "paid").length;

        const providerCounts = orders.reduce((acc, order) => {
            acc[order.provider] = (acc[order.provider] || 0) + 1;
            return acc;
        }, {});

        const providerMax = Math.max(...Object.values(providerCounts));

        analyticsSummary.innerHTML =
            buildSummaryCard("Всього замовлень", totalOrders) +
            buildSummaryCard("Оплачені", paidOrders) +
            buildSummaryCard("Дохід", formatPrice(totalRevenue));

        providerChart.innerHTML = Object.entries(providerCounts)
            .map(([provider, count]) => buildProviderBar(provider, count, providerMax))
            .join("");

        recentOrders.innerHTML = `
            <div class="recent-order-row recent-order-header">
                <strong>Клієнт</strong>
                <strong>Провайдер</strong>
                <strong>Сума</strong>
                <strong>Статус</strong>
            </div>
            ${orders
                .slice(-5)
                .reverse()
                .map((order) => buildOrderRow(order))
                .join("")}
        `;
    } catch (error) {
        console.error(error);
        analyticsSummary.innerHTML = buildSummaryCard("Статистика недоступна", "Перевірте сервер");
        providerChart.innerHTML = "<p>Помилка завантаження графіків.</p>";
        recentOrders.innerHTML = "<p>Не вдалося завантажити замовлення.</p>";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const refreshBtn = document.getElementById("refreshAnalyticsBtn");
    refreshBtn?.addEventListener("click", () => {
        refreshBtn.disabled = true;
        refreshBtn.textContent = "Оновлення...";
        loadAnalytics().finally(() => {
            refreshBtn.disabled = false;
            refreshBtn.textContent = "Оновити";
        });
    });

    loadAnalytics();
});
