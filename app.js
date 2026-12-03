const products = [
  {
    id: "bosque",
    name: "Bosque de altura",
    category: "cafe",
    categoryLabel: "Café en grano",
    origin: "Colombia · Huila",
    notes: "Chocolate, mandarina y miel",
    price: 14200,
    badge: "Favorito",
    image: "https://images.unsplash.com/photo-1559525839-b184a4d698c7?auto=format&fit=crop&w=700&q=80",
    alt: "Bolsa de café de especialidad sobre una mesa"
  },
  {
    id: "manana",
    name: "Mañana tranquila",
    category: "molido",
    categoryLabel: "Café molido",
    origin: "Brasil · Cerrado",
    notes: "Avellana, cacao y caramelo",
    price: 11800,
    badge: "Suave",
    image: "https://images.unsplash.com/photo-1611854779393-1b2da9d400fe?auto=format&fit=crop&w=700&q=80",
    alt: "Café recién preparado en una taza"
  },
  {
    id: "siesta",
    name: "La hora de la siesta",
    category: "cafe",
    categoryLabel: "Café en grano",
    origin: "Perú · Cajamarca",
    notes: "Durazno, panela y jazmín",
    price: 15600,
    badge: "Edición limitada",
    image: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=700&q=80",
    alt: "Granos de café tostados y café servido"
  },
  {
    id: "filtro",
    name: "Filtro de todos los días",
    category: "accesorios",
    categoryLabel: "Accesorios",
    origin: "Cerámica artesanal",
    notes: "Un ritual lindo, todos los días",
    price: 18900,
    badge: "Hecho a mano",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=80",
    alt: "Método de filtrado manual de café"
  }
];

const currency = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0
});
const cartStorageKey = "cafe-pausa-cart";
const productGrid = document.querySelector(".product-grid");
const cartDrawer = document.querySelector(".cart-drawer");
const cartOverlay = document.querySelector(".cart-overlay");
const cartItems = document.querySelector(".cart-items");
const cartFooter = document.querySelector(".cart-footer");
const cartEmpty = document.querySelector(".cart-empty");
const toast = document.querySelector(".toast");
const searchField = document.querySelector(".search-field");
const searchInput = searchField.querySelector("input");
const emptyState = document.querySelector(".empty-state");
let selectedCategory = "todos";
let toastTimer;
let cart = loadCart();

function loadCart() {
  try {
    const stored = JSON.parse(localStorage.getItem(cartStorageKey) || "[]");
    if (!Array.isArray(stored)) return [];
    return stored.filter((item) =>
      products.some((product) => product.id === item.id) &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0
    );
  } catch (error) {
    console.error("No se pudo leer el carrito guardado.", error);
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(cartStorageKey, JSON.stringify(cart));
  } catch (error) {
    console.error("No se pudo guardar el carrito.", error);
    showToast("No pudimos guardar tu carrito en este navegador.");
  }
}

function renderProducts() {
  const searchTerm = searchInput.value.trim().toLocaleLowerCase("es");
  const visibleProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === "todos" || product.category === selectedCategory;
    const searchable = `${product.name} ${product.origin} ${product.notes} ${product.categoryLabel}`.toLocaleLowerCase("es");
    return matchesCategory && searchable.includes(searchTerm);
  });

  productGrid.innerHTML = visibleProducts.map((product) => `
    <article class="product-card">
      <div class="product-image-wrap">
        <img class="product-image" src="${product.image}" alt="${product.alt}" loading="lazy" />
        <span class="product-badge">${product.badge}</span>
        <button class="quick-add" type="button" data-add="${product.id}">Sumar a mi pausa&nbsp; +</button>
      </div>
      <div class="product-info">
        <div class="product-meta"><span>${product.categoryLabel}</span><span>${product.origin.split(" · ")[0]}</span></div>
        <h3 class="product-name">${product.name}</h3>
        <p class="product-description">${product.notes}</p>
        <span class="product-price">${currency.format(product.price)}</span>
        <button class="mobile-add" type="button" data-add="${product.id}" aria-label="Sumar ${product.name} al carrito">+ Sumar</button>
      </div>
    </article>
  `).join("");
  emptyState.hidden = visibleProducts.length > 0;
  productGrid.hidden = visibleProducts.length === 0;
}

function renderCart() {
  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
  document.querySelector(".cart-count").textContent = itemCount;
  document.querySelector(".drawer-count").textContent = `(${itemCount})`;
  cartEmpty.style.display = itemCount ? "none" : "flex";
  cartFooter.hidden = itemCount === 0;
  cartItems.innerHTML = cart.map((item) => {
    const product = products.find((entry) => entry.id === item.id);
    return `
      <article class="cart-line">
        <img src="${product.image}" alt="" />
        <div>
          <h3>${product.name}</h3>
          <p>${product.categoryLabel} · ${product.origin}</p>
          <div class="quantity-control" aria-label="Cantidad de ${product.name}">
            <button type="button" data-quantity="${product.id}" data-change="-1" aria-label="Quitar una unidad">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-quantity="${product.id}" data-change="1" aria-label="Agregar una unidad">+</button>
          </div>
        </div>
        <span class="cart-line-price">${currency.format(product.price * item.quantity)}</span>
      </article>
    `;
  }).join("");

  const subtotal = cart.reduce((total, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return total + product.price * item.quantity;
  }, 0);
  document.querySelector(".subtotal strong").textContent = currency.format(subtotal);
  const remaining = Math.max(45000 - subtotal, 0);
  document.querySelector(".shipping-note").textContent = remaining
    ? `Te faltan ${currency.format(remaining)} para tener envío gratis.`
    : "¡Listo! Tu pedido tiene envío gratis.";
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2400);
}

function addToCart(id) {
  const item = cart.find((entry) => entry.id === id);
  if (item) item.quantity += 1;
  else cart.push({ id, quantity: 1 });
  saveCart();
  renderCart();
  showToast(`${products.find((product) => product.id === id).name} se sumó a tu pausa.`);
}

function changeQuantity(id, amount) {
  cart = cart
    .map((item) => item.id === id ? { ...item, quantity: item.quantity + amount } : item)
    .filter((item) => item.quantity > 0);
  saveCart();
  renderCart();
}

function setCartOpen(isOpen) {
  cartDrawer.classList.toggle("is-open", isOpen);
  cartDrawer.setAttribute("aria-hidden", String(!isOpen));
  cartOverlay.hidden = !isOpen;
  document.body.classList.toggle("cart-open", isOpen);
  if (isOpen) document.querySelector(".close-cart").focus();
}

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(button.dataset.add);
});
cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-quantity]");
  if (button) changeQuantity(button.dataset.quantity, Number(button.dataset.change));
});
document.querySelectorAll(".category-tab").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".category-tab.active").classList.remove("active");
    button.classList.add("active");
    selectedCategory = button.dataset.category;
    renderProducts();
  });
});
document.querySelector(".search-toggle").addEventListener("click", () => {
  searchField.hidden = !searchField.hidden;
  if (!searchField.hidden) searchInput.focus();
});
searchInput.addEventListener("input", renderProducts);
document.querySelector(".cart-button").addEventListener("click", () => setCartOpen(true));
document.querySelector(".close-cart").addEventListener("click", () => setCartOpen(false));
document.querySelector(".continue-shopping").addEventListener("click", () => setCartOpen(false));
cartOverlay.addEventListener("click", () => setCartOpen(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setCartOpen(false);
});
document.querySelector(".checkout-button").addEventListener("click", () => {
  showToast("¡Gracias! Próximamente vas a poder finalizar tu compra.");
});
const menuToggle = document.querySelector(".menu-toggle");
menuToggle.addEventListener("click", () => {
  const isOpen = document.querySelector(".main-nav").classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
document.querySelectorAll(".main-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelector(".main-nav").classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

renderProducts();
renderCart();
