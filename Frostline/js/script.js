const CART_STORAGE_KEY = "frostline-cart";
const products = [
    {
        id: "run-tee",
        name: "Run Club Tee",
        category: "Running",
        tags: ["Shirts"],
        price: 1290,
        sizes: ["S", "M", "L", "XL"],
        art: "art-tee",
        description: "A clean everyday tee for miles, warm-ups, and the moments between."
    },
    {
        id: "tempo-singlet",
        name: "Tempo Singlet",
        category: "Running",
        tags: ["Shirts"],
        price: 1150,
        sizes: ["S", "M", "L", "XL"],
        art: "art-singlet",
        description: "A simple running singlet with the Frostline mark."
    },
    {
        id: "training-shorts",
        name: "Training Shorts",
        category: "Training",
        tags: ["Shorts"],
        price: 1490,
        sizes: ["S", "M", "L", "XL"],
        art: "art-shorts",
        description: "A versatile short for training sessions and active days."
    },
    {
        id: "compression-top",
        name: "Compression Top",
        category: "Compression Wear",
        tags: ["Shirts"],
        price: 1890,
        sizes: ["S", "M", "L", "XL"],
        art: "art-compression",
        description: "A close-fit training layer. Confirm fabric and fit details with the store."
    },
    {
        id: "training-tee",
        name: "Core Training Tee",
        category: "Training",
        tags: ["Shirts"],
        price: 1250,
        sizes: ["S", "M", "L", "XL"],
        art: "art-training",
        description: "A versatile training tee with a minimal Frostline look."
    },
    {
        id: "track-shorts",
        name: "Track Shorts",
        category: "Running",
        tags: ["Shorts"],
        price: 1390,
        sizes: ["S", "M", "L", "XL"],
        art: "art-shorts",
        description: "A straightforward short for running or everyday movement."
    }
];

const formatPrice = (amount) => new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2
}).format(amount);

function readCart() {
    try {
        const savedCart = localStorage.getItem(CART_STORAGE_KEY);
        const parsedCart = savedCart ? JSON.parse(savedCart) : [];
        if (!Array.isArray(parsedCart)) {
            throw new TypeError("Saved cart data is not a list.");
        }

        return parsedCart.filter((item) =>
            item &&
            products.some((product) => product.id === item.productId) &&
            typeof item.size === "string" &&
            Number.isInteger(item.quantity) &&
            item.quantity > 0
        );
    } catch (error) {
        console.error("Could not read the saved Frostline cart.", error);
        return [];
    }
}

let cart = readCart();

function saveCart() {
    try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
        return true;
    } catch (error) {
        console.error("Could not save the Frostline cart.", error);
        return false;
    }
}

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("is-open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });

    navLinks.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("is-open");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open navigation");
        });
    });
}

const shopGrid = document.querySelector("#shop-grid");
const searchInput = document.querySelector("#product-search");
const categoryFilter = document.querySelector("#category-filter");
const priceSort = document.querySelector("#price-sort");
const catalogResult = document.querySelector("#catalog-result");
const catalogEmpty = document.querySelector("#catalog-empty");
const shopStatus = document.querySelector("#shop-status");

function renderShop() {
    if (!shopGrid) {
        return;
    }

    const searchTerm = searchInput.value.trim().toLowerCase();
    const selectedCategory = categoryFilter.value;
    let visibleProducts = products.filter((product) => {
        const matchesSearch = `${product.name} ${product.category} ${product.tags.join(" ")}`.toLowerCase().includes(searchTerm);
        const matchesCategory = selectedCategory === "all" ||
            product.category === selectedCategory ||
            product.tags.includes(selectedCategory);
        return matchesSearch && matchesCategory;
    });

    if (priceSort.value === "low") {
        visibleProducts = visibleProducts.slice().sort((a, b) => a.price - b.price);
    } else if (priceSort.value === "high") {
        visibleProducts = visibleProducts.slice().sort((a, b) => b.price - a.price);
    }

    catalogResult.textContent = `${visibleProducts.length} ${visibleProducts.length === 1 ? "item" : "items"}`;
    catalogEmpty.hidden = visibleProducts.length !== 0;
    shopGrid.innerHTML = visibleProducts.map((product) => `
        <article class="shop-product">
            <div class="product-art ${product.art}" role="img" aria-label="Illustrative product visual for ${product.name}">
                <span class="product-art-label">FROSTLINE / ${product.category}</span>
            </div>
            <div class="product-details">
                <p class="product-category">${product.category}</p>
                <div class="product-name-price">
                    <h3>${product.name}</h3>
                    <span class="product-price">${formatPrice(product.price)}</span>
                </div>
                <p class="product-description">${product.description}</p>
                <div class="product-sizes">
                    <label for="size-${product.id}">Size</label>
                    <select id="size-${product.id}" class="product-size">
                        ${product.sizes.map((size) => `<option value="${size}">${size}</option>`).join("")}
                    </select>
                </div>
                <div class="product-purchase">
                    <label class="product-quantity">
                        <span class="visually-hidden">Quantity for ${product.name}</span>
                        <input class="product-quantity-input" type="number" min="1" max="10" value="1" inputmode="numeric">
                    </label>
                    <button class="add-to-cart" type="button" data-product-id="${product.id}">Add to cart</button>
                </div>
            </div>
        </article>
    `).join("");
}

if (shopGrid) {
    const requestedCategory = new URLSearchParams(window.location.search).get("category");
    const availableCategories = ["Running", "Training", "Compression Wear", "Shirts", "Shorts"];
    if (availableCategories.includes(requestedCategory)) {
        categoryFilter.value = requestedCategory;
    }

    searchInput.addEventListener("input", renderShop);
    categoryFilter.addEventListener("change", renderShop);
    priceSort.addEventListener("change", renderShop);
    shopGrid.addEventListener("click", (event) => {
        const button = event.target.closest(".add-to-cart");
        if (!button) {
            return;
        }

        const product = products.find((item) => item.id === button.dataset.productId);
        const card = button.closest(".shop-product");
        const size = card.querySelector(".product-size").value;
        const quantityInput = card.querySelector(".product-quantity-input");
        const quantity = Number.parseInt(quantityInput.value, 10);
        if (!product || !product.sizes.includes(size) || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
            shopStatus.textContent = "Choose a valid size and quantity (1–10).";
            return;
        }

        const previousCart = cart.map((item) => ({ ...item }));
        const existingItem = cart.find((item) => item.productId === product.id && item.size === size);
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push({ productId: product.id, size, quantity });
        }

        if (!saveCart()) {
            cart = previousCart;
            shopStatus.textContent = "Could not save your cart. Check browser storage settings and try again.";
            return;
        }

        shopStatus.textContent = `${product.name}, size ${size}, added to your cart.`;
        quantityInput.value = "1";
        renderCart();
    });

    renderShop();
}

const cartDrawer = document.querySelector(".cart-drawer");
const cartBackdrop = document.querySelector(".cart-backdrop");
const cartTrigger = document.querySelector(".cart-trigger");
const cartClose = document.querySelector(".cart-close");
const cartItems = document.querySelector(".cart-items");
const cartEmpty = document.querySelector(".cart-empty");
const cartSubtotal = document.querySelector(".cart-subtotal");
const cartHeadingCount = document.querySelector(".cart-heading-count");

function renderCart() {
    if (!cartDrawer) {
        return;
    }

    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    const totalPrice = cart.reduce((total, item) => {
        const product = products.find((entry) => entry.id === item.productId);
        return total + (product ? product.price * item.quantity : 0);
    }, 0);

    document.querySelectorAll(".cart-count").forEach((count) => {
        count.textContent = String(totalItems);
    });
    cartTrigger.setAttribute("aria-label", `Open shopping cart, ${totalItems} ${totalItems === 1 ? "item" : "items"}`);
    cartHeadingCount.textContent = `(${totalItems})`;
    cartSubtotal.textContent = formatPrice(totalPrice);
    cartEmpty.classList.toggle("is-visible", cart.length === 0);
    cartItems.innerHTML = cart.map((item) => {
        const product = products.find((entry) => entry.id === item.productId);
        if (!product) {
            return "";
        }

        return `
            <article class="cart-item">
                <div>
                    <h3>${product.name}</h3>
                    <p>Size ${item.size} · Qty ${item.quantity}</p>
                </div>
                <strong class="cart-item-price">${formatPrice(product.price * item.quantity)}</strong>
                <div class="cart-item-actions">
                    <button type="button" data-cart-action="decrease" data-product-id="${product.id}" data-size="${item.size}" aria-label="Decrease ${product.name} quantity">−</button>
                    <span>${item.quantity}</span>
                    <button type="button" data-cart-action="increase" data-product-id="${product.id}" data-size="${item.size}" aria-label="Increase ${product.name} quantity">+</button>
                    <button class="remove-cart-item" type="button" data-cart-action="remove" data-product-id="${product.id}" data-size="${item.size}">Remove</button>
                </div>
            </article>
        `;
    }).join("");
}

function setCartOpen(isOpen) {
    cartDrawer.classList.toggle("is-open", isOpen);
    cartDrawer.setAttribute("aria-hidden", String(!isOpen));
    cartDrawer.inert = !isOpen;
    cartBackdrop.hidden = !isOpen;
    document.body.classList.toggle("cart-is-open", isOpen);

    if (isOpen) {
        cartClose.focus();
    } else {
        cartTrigger.focus();
    }
}

cartTrigger.addEventListener("click", () => setCartOpen(true));
cartClose.addEventListener("click", () => setCartOpen(false));
cartBackdrop.addEventListener("click", () => setCartOpen(false));
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && cartDrawer.classList.contains("is-open")) {
        setCartOpen(false);
    }
});

cartItems.addEventListener("click", (event) => {
    const button = event.target.closest("[data-cart-action]");
    if (!button) {
        return;
    }

    const { cartAction, productId, size } = button.dataset;
    const itemIndex = cart.findIndex((item) => item.productId === productId && item.size === size);
    if (itemIndex < 0) {
        return;
    }

    if (cartAction === "remove" || (cartAction === "decrease" && cart[itemIndex].quantity === 1)) {
        cart.splice(itemIndex, 1);
    } else if (cartAction === "increase") {
        cart[itemIndex].quantity += 1;
    } else if (cartAction === "decrease") {
        cart[itemIndex].quantity -= 1;
    }

    if (saveCart()) {
        renderCart();
    } else {
        cart = readCart();
        renderCart();
    }
});

renderCart();
cartDrawer.inert = true;
