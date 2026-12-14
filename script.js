
// ==================================
// SUDMARI SHOP
// Каталог, корзина и оформление заказа
// ==================================

const tg = window.Telegram?.WebApp;
alert("Telegram WebApp: " + (tg ? "ПОДКЛЮЧЕН" : "НЕ ПОДКЛЮЧЕН"));

if (tg) {
    tg.ready();
    tg.expand();
}

const products = [
    { id: 1, name: "Аккумулятор для смартфона", price: 25, icon: "🔋" },
    { id: 2, name: "Аккумулятор для планшета", price: 35, icon: "📱" },
    { id: 3, name: "Аккумулятор для ноутбука", price: 55, icon: "💻" },
    { id: 4, name: "Аккумулятор для электроники", price: 20, icon: "⚡" }
];

let cart = [];

const catalog = document.getElementById("catalog");
const searchInput = document.getElementById("searchInput");
const cartItems = document.getElementById("cartItems");
const totalElement = document.getElementById("total");
const orderButton = document.getElementById("orderButton");

// Создаём форму доставки
const checkoutForm = document.createElement("div");
checkoutForm.id = "checkoutForm";
checkoutForm.style.cssText = `
    display: grid;
    gap: 10px;
    margin-top: 16px;
`;

function createField(labelText, placeholder, name, multiline = false) {
    const label = document.createElement("label");
    label.textContent = labelText;
    label.style.cssText = "display:grid;gap:6px;";

    const field = multiline
        ? document.createElement("textarea")
        : document.createElement("input");

    field.name = name;
    field.placeholder = placeholder;
    field.required = true;
    field.style.cssText = `
        box-sizing: border-box;
        width: 100%;
        padding: 12px;
        border-radius: 10px;
        border: 1px solid #8B5CF6;
        background: #17151F;
        color: white;
        font: inherit;
    `;

    if (multiline) {
        field.rows = 3;
    }

    label.appendChild(field);
    checkoutForm.appendChild(label);

    return field;
}

const customerName = createField(
    "Ваше имя",
    "Как к вам обращаться?",
    "customerName"
);

const customerContact = createField(
    "Телефон или Telegram",
    "+31... или @username",
    "customerContact"
);

const deliveryAddress = createField(
    "Адрес доставки",
    "Улица, дом, квартира, город, индекс, страна",
    "deliveryAddress",
    true
);

const orderComment = document.createElement("textarea");
orderComment.name = "comment";
orderComment.placeholder = "Комментарий к заказу (необязательно)";
orderComment.rows = 2;
orderComment.style.cssText = `
    box-sizing: border-box;
    width: 100%;
    padding: 12px;
    border-radius: 10px;
    border: 1px solid #8B5CF6;
    background: #17151F;
    color: white;
    font: inherit;
`;
checkoutForm.appendChild(orderComment);

const statusMessage = document.createElement("p");
statusMessage.style.color = "#A855F7";
checkoutForm.appendChild(statusMessage);

orderButton.insertAdjacentElement("afterend", checkoutForm);

// Каталог
function renderCatalog(items) {
    catalog.innerHTML = "";

    if (items.length === 0) {
        catalog.textContent = "Товары не найдены.";
        return;
    }

    items.forEach(product => {
        const card = document.createElement("div");
        card.className = "product";

        const icon = document.createElement("div");
        icon.className = "product-icon";
        icon.textContent = product.icon;

        const name = document.createElement("h3");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.textContent = product.price + " €";

        const button = document.createElement("button");
        button.textContent = "Добавить в корзину";

        button.addEventListener("click", () => {
            addToCart(product.id);
        });

        card.append(icon, name, price, button);
        catalog.appendChild(card);
    });
}

// Корзина
function addToCart(productId) {
    const product = products.find(item => item.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    renderCart();

    if (tg) {
        tg.HapticFeedback?.impactOccurred("light");
    }
}

function renderCart() {
    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.textContent = "Корзина пока пустая";
    } else {
        cart.forEach(item => {
            const row = document.createElement("p");
            row.textContent =
                item.icon + " " +
                item.name + " × " +
                item.quantity + " = " +
                (item.price * item.quantity) + " €";

            cartItems.appendChild(row);
        });
    }

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    totalElement.textContent = total.toFixed(2) + " €";
}

// Поиск
searchInput.addEventListener("input", () => {
    const query = searchInput.value.toLowerCase().trim();

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(query)
    );

    renderCatalog(filteredProducts);
});

// Отправка заказа
orderButton.addEventListener("click", () => {
    if (cart.length === 0) {
        alert("Сначала добавьте товары в корзину!");
        return;
    }

    if (!customerName.value.trim() ||
        !customerContact.value.trim() ||
        !deliveryAddress.value.trim()) {
        statusMessage.textContent =
            "Заполните имя, контакт и адрес доставки.";
        return;
    }

    if (!tg) {
        statusMessage.textContent =
            "Откройте магазин через Telegram, чтобы отправить заказ.";
        return;
    }

    const order = {
        type: "sudmari_order",
        customer: {
            name: customerName.value.trim(),
            contact: customerContact.value.trim(),
            address: deliveryAddress.value.trim()
        },
        comment: orderComment.value.trim(),
        items: cart.map(item => ({
            id: item.id,
            name: item.name,
            quantity: item.quantity,
            price: item.price
        })),
        total: cart.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        )
    };

    try {
        tg.sendData(JSON.stringify(order));
        cart = [];
        renderCart();
        statusMessage.textContent = "Заказ отправлен!";
    } catch (error) {
        statusMessage.textContent =
            "Не удалось отправить заказ. Попробуйте ещё раз.";
    }
});

// Запуск
renderCatalog(products);
renderCart();


