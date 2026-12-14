
// ==================================
// SUDMARI SHOP
// Управление каталогом и корзиной
// ==================================

// Подключаем Telegram
const tg = window.Telegram?.WebApp;

if (tg) {
    tg.ready();
    tg.expand();
}

// Тестовые товары для проверки приложения
// Позже заменим их на реальные товары магазина

const products = [
    {
        id: 1,
        name: "Аккумулятор для смартфона",
        price: 25,
        icon: "🔋"
    },
    {
        id: 2,
        name: "Аккумулятор для планшета",
        price: 35,
        icon: "📱"
    },
    {
        id: 3,
        name: "Аккумулятор для ноутбука",
        price: 55,
        icon: "💻"
    },
    {
        id: 4,
        name: "Аккумулятор для электроники",
        price: 20,
        icon: "⚡"
    }
];

// Корзина покупателя
let cart = [];

// Находим элементы страницы
const catalog = document.getElementById("catalog");
const searchInput = document.getElementById("searchInput");
const cartItems = document.getElementById("cartItems");
const totalElement = document.getElementById("total");
const orderButton = document.getElementById("orderButton");

// Показываем каталог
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

// Добавляем товар в корзину
function addToCart(productId) {
    const product = products.find(
        item => item.id === productId
    );

    const existingItem = cart.find(
        item => item.id === productId
    );

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    renderCart();

    if (tg) {
        tg.HapticFeedback.impactOccurred("light");
    }
}

// Показываем корзину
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

// Поиск товаров
searchInput.addEventListener("input", () => {
    const query = searchInput.value.toLowerCase().trim();

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(query)
    );

    renderCatalog(filteredProducts);
});

// Оформление заказа
orderButton.addEventListener("click", () => {
    if (cart.length === 0) {
        alert("Сначала добавьте товары в корзину!");
        return;
    }

    const order = {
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

    if (tg) {
        tg.sendData(JSON.stringify(order));
    } else {
        alert(
            "Заказ сформирован!\n" +
            "Сумма: " + order.total.toFixed(2) + " €\n\n" +
            "Отправка заказа будет подключена позже."
        );
    }
});

// Первоначальная загрузка
renderCatalog(products);
renderCart();
