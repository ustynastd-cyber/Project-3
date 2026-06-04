const adminProductsContainer = document.getElementById("adminProducts");
const addProductForm = document.getElementById("addProductForm");
const adminMessage = document.getElementById("adminMessage");

function showAdminMessage(text, isError = false) {
    if (!adminMessage) {
        return;
    }
    adminMessage.textContent = text;
    adminMessage.style.color = isError ? "#c00" : "#128a0f";
    setTimeout(() => {
        if (adminMessage) {
            adminMessage.textContent = "";
        }
    }, 4000);
}

function buildAdminProductRow(product) {
    return `
        <div class="admin-product-card" data-id="${product.id}">
            <div class="product-preview">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="product-edit-fields">
                <div class="form-group">
                    <label>Назва</label>
                    <input type="text" class="edit-name" value="${product.name}">
                </div>
                <div class="form-group">
                    <label>Опис</label>
                    <textarea class="edit-description" rows="2">${product.description}</textarea>
                </div>
                <div class="form-group">
                    <label>Ціна</label>
                    <input type="number" class="edit-price" value="${product.price}" min="0">
                </div>
                <div class="form-group">
                    <label>Фото URL</label>
                    <input type="url" class="edit-image" value="${product.image}">
                </div>
            </div>
            <div class="admin-product-actions">
                <button class="black update-product-btn">Оновити</button>
                <button class="delete-product-btn">Видалити</button>
            </div>
        </div>
    `;
}

async function loadAdminProducts() {
    try {
        const response = await fetch(apiUrl("/api/products"));
        if (!response.ok) {
            throw new Error("Не вдалося завантажити товари");
        }

        const products = await response.json();
        renderAdminProducts(products);
    } catch (error) {
        console.error(error);
        if (adminProductsContainer) {
            adminProductsContainer.innerHTML = "<p>Помилка завантаження товарів. Спробуйте пізніше.</p>";
        }
    }
}

function renderAdminProducts(products) {
    if (!adminProductsContainer) {
        return;
    }

    if (!products || products.length === 0) {
        adminProductsContainer.innerHTML = "<p>Поки що немає товарів. Додайте новий товар у формі вище.</p>";
        return;
    }

    adminProductsContainer.innerHTML = products.map(buildAdminProductRow).join("");
    attachAdminProductEvents();
}

function attachAdminProductEvents() {
    document.querySelectorAll(".update-product-btn").forEach((button) => {
        button.addEventListener("click", async (event) => {
            const productCard = event.target.closest(".admin-product-card");
            if (!productCard) {
                return;
            }

            const id = productCard.dataset.id;
            const name = productCard.querySelector(".edit-name").value.trim();
            const description = productCard.querySelector(".edit-description").value.trim();
            const price = Number(productCard.querySelector(".edit-price").value);
            const image = productCard.querySelector(".edit-image").value.trim();

            if (!name || !description || !image || !price) {
                showAdminMessage("Всі поля продукту мають бути заповнені", true);
                return;
            }

            try {
                const response = await fetch(apiUrl(`/api/products/${id}`), {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name, description, price, image })
                });

                if (!response.ok) {
                    const error = await response.json();
                    throw new Error(error.error || "Не вдалося оновити товар");
                }

                showAdminMessage("Товар оновлено");
                loadAdminProducts();
            } catch (error) {
                console.error(error);
                showAdminMessage("Помилка при оновленні товару", true);
            }
        });
    });

    document.querySelectorAll(".delete-product-btn").forEach((button) => {
        button.addEventListener("click", async (event) => {
            const productCard = event.target.closest(".admin-product-card");
            if (!productCard) {
                return;
            }

            const id = productCard.dataset.id;
            const confirmed = confirm("Ви справді хочете видалити цей товар?");
            if (!confirmed) {
                return;
            }

            try {
                const response = await fetch(apiUrl(`/api/products/${id}`), {
                    method: "DELETE"
                });

                if (!response.ok) {
                    const error = await response.json();
                    throw new Error(error.error || "Не вдалося видалити товар");
                }

                showAdminMessage("Товар видалено");
                loadAdminProducts();
            } catch (error) {
                console.error(error);
                showAdminMessage("Помилка при видаленні товару", true);
            }
        });
    });
}

addProductForm?.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("productName").value.trim();
    const description = document.getElementById("productDescription").value.trim();
    const rawPrice = document.getElementById("productPrice").value.trim();
    const normalizedPrice = rawPrice.replace(/,/g, ".").replace(/\s+/g, "");
    const price = Number(normalizedPrice);
    const image = document.getElementById("productImage").value.trim();

    if (!name || !description || !image || !rawPrice) {
        showAdminMessage("Заповніть усі поля форми", true);
        return;
    }

    if (!Number.isFinite(price) || price <= 0) {
        showAdminMessage("Ціна має бути додатним числом", true);
        return;
    }

    try {
        const response = await fetch(apiUrl("/api/products"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, description, price, image })
        });

        const result = await response.json();
        if (!response.ok) {
            throw new Error(result.error || "Не вдалося додати товар");
        }

        showAdminMessage("Новий товар додано");
        addProductForm.reset();
        loadAdminProducts();
    } catch (error) {
        console.error(error);
        showAdminMessage(error.message || "Помилка при додаванні товару", true);
    }
});

window.addEventListener("DOMContentLoaded", loadAdminProducts);
