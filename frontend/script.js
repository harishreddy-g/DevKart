const products = [
    { id: 1, name: "Mechanical Keyboard", price: 4500, stock: 5, category: "Accessories", image: "images/keyboard.jpg" },
    { id: 2, name: "Wireless Mouse", price: 1800, stock: 8, category: "Accessories", image: "images/mouse.jpg" },
    { id: 3, name: "USB-C Hub", price: 2200, stock: 6, category: "Accessories", image: "images/hub.jpg" },
    { id: 4, name: "Monitor", price: 15000, stock: 4, category: "Electronics", image: "images/monitor.jpg" },
    { id: 5, name: "Headphones", price: 3000, stock: 10, category: "Audio", image: "images/headphones.jpg" },
    { id: 6, name: "Laptop", price: 65000, stock: 3, category: "Electronics", image: "images/laptop.jpg" }
];

let cart = loadCart();
let couponApplied = false;

const productGrid = document.querySelector("#product-grid");
const productCount = document.querySelector("#product-count");
const searchInput = document.querySelector("#search");
const categoryInput = document.querySelector("#category");
const sortInput = document.querySelector("#sort");
const maximumPriceInput = document.querySelector("#maximum-price");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartTotal = document.querySelector("#cart-total");
const cartDiscount = document.querySelector("#cart-discount");
const clearCartButton = document.querySelector("#clear-cart");
const couponInput = document.querySelector("#coupon");
const applyCouponButton = document.querySelector("#apply-coupon");
const couponMessage = document.querySelector("#coupon-message");
const cartMessage = document.querySelector("#cart-message");

const formatPrice = price =>
    price.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    });

function loadCart() {
    const savedCart = localStorage.getItem("devkart-cart");

    if (!savedCart) {
        return [];
    }

    try {
        const parsedCart = JSON.parse(savedCart);

        if (!Array.isArray(parsedCart)) {
            return [];
        }

        return parsedCart.reduce((validCart, savedItem) => {
            const product = products.find(item => item.id === savedItem.id);

            if (!product || !Number.isInteger(savedItem.quantity) || savedItem.quantity < 1) {
                return validCart;
            }

            validCart.push({
                ...product,
                quantity: Math.min(savedItem.quantity, product.stock)
            });

            return validCart;
        }, []);
    } catch (error) {
        localStorage.removeItem("devkart-cart");
        return [];
    }
}

function saveCart() {
    localStorage.setItem(
        "devkart-cart",
        JSON.stringify(cart.map(item => ({ id: item.id, quantity: item.quantity })))
    );
}

function renderProducts(productList) {
    productGrid.replaceChildren();
    productCount.textContent = `${productList.length} products found`;

    if (productList.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No products found.";
        productGrid.appendChild(message);
        return;
    }

    productList.forEach(product => {
        const cartItem = cart.find(item => item.id === product.id);
        const cartQuantity = cartItem ? cartItem.quantity : 0;
        const available = product.stock - cartQuantity;

        const card = document.createElement("article");
        card.className = "product-card";

        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.name;

        const info = document.createElement("div");
        info.className = "product-info";

        const name = document.createElement("h3");
        name.textContent = product.name;

        const category = document.createElement("p");
        category.textContent = product.category;

        const price = document.createElement("p");
        price.className = "price";
        price.textContent = formatPrice(product.price);

        const stock = document.createElement("p");
        stock.textContent = product.stock === 0 ? "Out of stock" : `Stock: ${available}`;

        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn add-to-cart";
        button.dataset.id = product.id;
        button.textContent = available <= 0 ? "Out of Stock" : "Add to Cart";
        button.disabled = available <= 0;

        info.append(name, category, price, stock, button);
        card.append(image, info);
        productGrid.appendChild(card);
    });
}

function updateProducts() {
    const search = searchInput.value.trim().toLowerCase();
    const category = categoryInput.value;
    const sort = sortInput.value;
    const maximumPriceValue = maximumPriceInput.value.trim();
    const maximumPrice = maximumPriceValue === "" ? null : Number(maximumPriceValue);

    let filteredProducts = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(search);
        const matchesCategory = category === "all" || product.category === category;
        const matchesPrice =
            maximumPrice === null ||
            (!Number.isNaN(maximumPrice) && product.price <= maximumPrice);

        return matchesSearch && matchesCategory && matchesPrice;
    });

    if (sort === "asc") {
        filteredProducts.sort((a, b) => a.price - b.price);
    } else if (sort === "desc") {
        filteredProducts.sort((a, b) => b.price - a.price);
    }

    renderProducts(filteredProducts);
}

searchInput.addEventListener("input", updateProducts);
categoryInput.addEventListener("change", updateProducts);
sortInput.addEventListener("change", updateProducts);
maximumPriceInput.addEventListener("input", updateProducts);

function setCartMessage(message) {
    cartMessage.textContent = message;
}

function addToCart(productId) {
    const product = products.find(item => item.id === productId);

    if (!product) {
        return;
    }

    const existingItem = cart.find(item => item.id === productId);
    const quantity = existingItem ? existingItem.quantity : 0;

    if (quantity >= product.stock) {
        setCartMessage(`${product.name} is out of stock.`);
        return;
    }

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    setCartMessage("");
    saveCart();
    renderCart();
    updateProducts();
}

productGrid.addEventListener("click", event => {
    const button = event.target.closest(".add-to-cart");

    if (!button || !productGrid.contains(button)) {
        return;
    }

    addToCart(Number(button.dataset.id));
});

function renderCart() {
    cartItems.replaceChildren();

    if (cart.length === 0) {
        const message = document.createElement("p");
        message.textContent = "Your cart is empty.";
        cartItems.appendChild(message);
    }

    cart.forEach(item => {
        const row = document.createElement("div");
        row.className = "cart-item";

        const name = document.createElement("h3");
        name.textContent = item.name;

        const details = document.createElement("p");
        details.textContent = `${formatPrice(item.price)} × ${item.quantity}`;

        const subtotal = document.createElement("p");
        subtotal.textContent = formatPrice(item.price * item.quantity);

        const actions = document.createElement("div");
        actions.className = "cart-actions";

        [
            { action: "decrease", label: "-" },
            { action: "increase", label: "+" },
            { action: "remove", label: "Remove" }
        ].forEach(({ action, label }) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "btn";
            button.dataset.action = action;
            button.dataset.id = item.id;
            button.textContent = label;
            actions.appendChild(button);
        });

        row.append(name, details, subtotal, actions);
        cartItems.appendChild(row);
    });

    const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discount = couponApplied ? totalPrice * 0.10 : 0;

    cartCount.textContent = totalQuantity;
    cartTotal.textContent = formatPrice(totalPrice - discount);
    cartDiscount.textContent = discount > 0
        ? `Discount: ${formatPrice(discount)}`
        : "";

    saveCart();
}

cartItems.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button || !cartItems.contains(button)) {
        return;
    }

    const id = Number(button.dataset.id);
    const action = button.dataset.action;
    const item = cart.find(product => product.id === id);

    if (!item) {
        return;
    }

    if (action === "increase") {
        if (item.quantity >= item.stock) {
            setCartMessage(`${item.name} is out of stock.`);
        } else {
            item.quantity++;
            setCartMessage("");
        }
    } else if (action === "decrease") {
        item.quantity--;
        setCartMessage("");

        if (item.quantity <= 0) {
            cart = cart.filter(product => product.id !== id);
        }
    } else if (action === "remove") {
        cart = cart.filter(product => product.id !== id);
        setCartMessage("");
    }

    renderCart();
    updateProducts();
});

clearCartButton.addEventListener("click", () => {
    cart = [];
    setCartMessage("");
    renderCart();
    updateProducts();
});

applyCouponButton.addEventListener("click", () => {
    if (couponInput.value.trim().toUpperCase() === "DEV10") {
        couponApplied = true;
        couponMessage.textContent = "DEV10 applied: 10% discount.";
    } else {
        couponApplied = false;
        couponMessage.textContent = "Invalid coupon code.";
    }

    renderCart();
});

updateProducts();
renderCart();
