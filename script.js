const products = [
  {
    id: 1,
    name: "Laptop",
    price: 450000,
    description: "A dependable laptop for study and everyday work.",
    icon: "💻"
  },
  {
    id: 2,
    name: "Phone",
    price: 250000,
    description: "A handy smartphone for staying connected.",
    icon: "📱"
  },
  {
    id: 3,
    name: "Tablet",
    price: 180000,
    description: "A portable screen for reading and browsing.",
    icon: "📲"
  },
  {
    id: 4,
    name: "Headphones",
    price: 50000,
    description: "Comfortable headphones for music and videos.",
    icon: "🎧"
  },
  {
    id: 5,
    name: "Keyboard",
    price: 35000,
    description: "A practical keyboard for your desk setup.",
    icon: "⌨️"
  },
  {
    id: 6,
    name: "Mouse",
    price: 18000,
    description: "A simple mouse for accurate navigation.",
    icon: "🖱️"
  }
];

const productList = document.getElementById("productList");
const searchInput = document.getElementById("searchInput");
const searchMessage = document.getElementById("searchMessage");
const cartList = document.getElementById("cartList");
const cartTotal = document.getElementById("cartTotal");
const cartCount = document.getElementById("cartCount");
const emptyCart = document.getElementById("emptyCart");
const cartMessage = document.getElementById("cartMessage");
const clearCartButton = document.getElementById("clearCartButton");

function loadCart() {
  try {
    const savedCart = JSON.parse(localStorage.getItem("myBrandCart"));
    if (!Array.isArray(savedCart)) return [];

    // Keep only valid cart entries that match a product in this store.
    return savedCart.filter(function(entry) {
      return entry &&
        Number.isInteger(entry.cartItemId) &&
        products.some(function(product) {
          return product.id === entry.productId;
        });
    });
  } catch (error) {
    return [];
  }
}

let cart = loadCart();
let nextCartItemId = Date.now();

function formatPrice(amount) {
  return "₦" + amount.toLocaleString("en-NG");
}

function saveCart() {
  try {
    localStorage.setItem("myBrandCart", JSON.stringify(cart));
    cartMessage.textContent = "Your cart is saved on this device.";
  } catch (error) {
    cartMessage.textContent = "The cart could not be saved in this browser.";
  }
}

function displayProducts(items) {
  productList.replaceChildren();

  if (items.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty-state";
    emptyMessage.textContent = "No products match your search.";
    productList.appendChild(emptyMessage);
    return;
  }

  const fragment = document.createDocumentFragment();

  items.forEach(function(product) {
    const card = document.createElement("article");
    card.className = "product-card";

    const icon = document.createElement("div");
    icon.className = "product-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = product.icon;

    const name = document.createElement("h3");
    name.textContent = product.name;

    const description = document.createElement("p");
    description.className = "product-description";
    description.textContent = product.description;

    const bottom = document.createElement("div");
    bottom.className = "product-bottom";

    const price = document.createElement("span");
    price.className = "product-price";
    price.textContent = formatPrice(product.price);

    const addButton = document.createElement("button");
    addButton.className = "button";
    addButton.type = "button";
    addButton.textContent = "Add to cart";
    addButton.addEventListener("click", function() {
      addToCart(product.id);
    });

    bottom.append(price, addButton);
    card.append(icon, name, description, bottom);
    fragment.appendChild(card);
  });

  productList.appendChild(fragment);
}

function addToCart(productId) {
  const product = products.find(function(item) {
    return item.id === productId;
  });

  if (!product) return;

  // Each cart entry gets its own ID, so duplicate products can be removed individually.
  cart.push({
    cartItemId: nextCartItemId++,
    productId: product.id
  });

  saveCart();
  displayCart();
  cartMessage.textContent = product.name + " added to your cart.";
}

function removeFromCart(cartItemId) {
  cart = cart.filter(function(item) {
    return item.cartItemId !== cartItemId;
  });

  saveCart();
  displayCart();
  cartMessage.textContent = "Item removed from your cart.";
}

function displayCart() {
  cartList.replaceChildren();

  let total = 0;
  const fragment = document.createDocumentFragment();

  cart.forEach(function(cartItem) {
    const product = products.find(function(item) {
      return item.id === cartItem.productId;
    });

    if (!product) return;

    total += product.price;

    const listItem = document.createElement("li");
    listItem.className = "cart-item";

    const info = document.createElement("div");
    info.className = "cart-item-info";

    const name = document.createElement("span");
    name.className = "cart-item-name";
    name.textContent = product.name;

    const price = document.createElement("span");
    price.className = "cart-item-price";
    price.textContent = formatPrice(product.price);

    info.append(name, price);

    const removeButton = document.createElement("button");
    removeButton.className = "button button-remove";
    removeButton.type = "button";
    removeButton.textContent = "Remove";
    removeButton.setAttribute("aria-label", "Remove " + product.name + " from cart");
    removeButton.addEventListener("click", function() {
      removeFromCart(cartItem.cartItemId);
    });

    listItem.append(info, removeButton);
    fragment.appendChild(listItem);
  });

  cartList.appendChild(fragment);
  cartTotal.textContent = formatPrice(total);
  cartCount.textContent = String(cart.length);
  emptyCart.hidden = cart.length !== 0;
  clearCartButton.disabled = cart.length === 0;
}

searchInput.addEventListener("input", function() {
  const searchTerm = searchInput.value.trim().toLowerCase();

  const filteredProducts = products.filter(function(product) {
    return product.name.toLowerCase().includes(searchTerm) ||
      product.description.toLowerCase().includes(searchTerm);
  });

  displayProducts(filteredProducts);
  searchMessage.textContent = searchTerm
    ? filteredProducts.length + " product(s) found."
    : "";
});

clearCartButton.addEventListener("click", function() {
  cart = [];
  saveCart();
  displayCart();
  cartMessage.textContent = "Your cart has been cleared.";
});

// Show products and any previously saved cart when the page opens.
displayProducts(products);
displayCart();
