const productGrid = document.getElementById("productGrid");
const shopBtn = document.getElementById("shopBtn");

const openProductModal = (productId) => {
  const product = currentProducts.find((item) => item.id === productId);
  if (!product) return;

  const modal = document.getElementById("productModal");
  const mainImage = document.getElementById("modalMainImage");
  const gallery = document.getElementById("modalGallery");

  document.getElementById("modalProductName").textContent = product.name;
  document.getElementById("modalProductDescription").textContent = product.description;
  document.getElementById("modalProductPrice").textContent = `${product.price} грн`;

  mainImage.src = product.gallery?.[0] || product.image;
  mainImage.alt = product.name;

  gallery.innerHTML = (product.gallery || [product.image, product.image, product.image, product.image, product.image])
    .map(
      (img) => `
        <img src="${img}" alt="${product.name}" onclick="setModalImage('${img}')">
      `
    )
    .join("");

  const addBtn = document.getElementById("modalAddToCartBtn");
  addBtn.onclick = () => {
    addToCart(product.id, product.name, product.price, product.image);
    closeProductModal();
  };

  modal.classList.remove("hidden");
}

function setModalImage(src) {
  document.getElementById("modalMainImage").src = src;
}

function closeProductModal() {
  document.getElementById("productModal").classList.add("hidden");
}

window.addEventListener("click"), (event) => {
  if (event.target.id === "productModal") {
    closeProductModal();}
  }
fallbackProducts = [
    {
        id: 1,
        name: "Худі Premium",
        description: "Тепле худі з якісного бавовняного матеріалу.",
        price: 1499,
        image: "https://picsum.photos/400/400?1"
    },
    {
        id: 2,
        name: "Кросівки Air",
        description: "Легкі кросівки для щоденного комфорту.",
        price: 2999,
        image: "https://picsum.photos/400/400?2"
    },
    {
        id: 3,
        name: "Футболка Basic",
        description: "Модна футболка з приємною на дотик тканиною.",
        price: 799,
        image: "https://picsum.photos/400/400?3"
    },
    {
        id: 4,
        name: "Куртка Urban",
        description: "Стильна куртка для прохолодної погоди.",
        price: 3499,
        image: "https://picsum.photos/400/400?4"
    },
        {
        id: 5,
        name: "Куртка Urban",
        description: "Стильна куртка для прохолодної погоди.",
        price: 3499,
        image: "https://picsum.photos/400/400?5"
    },
        {
        id: 6,
        name: "Куртка Urban",
        description: "Стильна куртка для прохолодної погоди.",
        price: 3499,
        image: "https://picsum.photos/400/400?6"
    },
        {
        id: 7,
        name: "Куртка Urban",
        description: "Стильна куртка для прохолодної погоди.",
        price: 3499,
        image: "https://picsum.photos/400/400?7"
    },
        {
        id: 8,
        name: "Куртка Urban",
        description: "Стильна куртка для прохолодної погоди.",
        price: 3499,
        image: "https://picsum.photos/400/400?8"
    },
        {
        id: 9,
        name: "Куртка Urban",
        description: "Стильна куртка для прохолодної погоди.",
        price: 3499,
        image: "https://picsum.photos/400/400?9"
    },
        {
        id: 10,
        name: "Куртка Urban",       
        description: "Стильна куртка для прохолодної погоди.",
        price: 3499,
        image: "https://picsum.photos/400/400?10"
    }
];

async function loadProducts() {
    let products = fallbackProducts;

    try {
        const response = await fetch(apiUrl("/api/products"));
        if (response.ok) {
            products = await response.json();
        }
    } catch (error) {
        console.warn("API unavailable, using local products fallback", error);
    }

    if (!productGrid) {
        return;
    }

    productGrid.innerHTML = products
        .map((product) => {
            return `
                <div class="card">
                    <img src="${product.image}" alt="${product.name}">
                    <div class="card-body">
                        <h3>${product.name}</h3>
                        <p>${product.description}</p>
                        <p class="price">${formatPrice(product.price)}</p>
                        <button class="black" onclick='addToCart(${product.id}, "${product.name}", ${product.price}, "${product.image}")'>Додати в кошик</button>
                    </div>
                </div>
            `;
        })
        .join("");
}

function addToCart(id, name, price, image) {
    const cart = getCart();
    const existing = cart.find((item) => item.id === id);

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ id, name, price, image, quantity: 1 });
    }

    saveCart(cart);
    alert("Товар додано до кошика");
}

if (shopBtn) {
    shopBtn.addEventListener("click", () => {
        const productsSection = document.getElementById("products");
        if (productsSection) {
            productsSection.scrollIntoView({ behavior: "smooth" });
        }
    });
}

window.addEventListener("DOMContentLoaded", loadProducts);