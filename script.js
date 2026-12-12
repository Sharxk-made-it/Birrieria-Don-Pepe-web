const BUSINESS = {
  whatsapp: "523411188602",
  phone: "341 118 8602",
  minimum: 100
};

const PRODUCTS = {
  taco: { name: "Taco", price: 80 },
  "plato-chico": { name: "Plato chico", price: 110 },
  "plato-grande": { name: "Plato grande", price: 130 },
  "frijoles-chicos": { name: "Frijoles pequeños", price: 25 },
  "frijoles-medio": { name: "Frijoles medio litro", price: 50 }
};

const cart = {};
const money = value => value.toLocaleString("es-MX", {
  style: "currency", currency: "MXN", maximumFractionDigits: 0
});
const whatsappUrl = message =>
  `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(message)}`;

const cartBackdrop = document.getElementById("cartBackdrop");
const cartItems = document.getElementById("cartItems");
const cartFooter = document.getElementById("cartFooter");

function getCartRows() {
  return Object.entries(cart)
    .filter(([, quantity]) => quantity > 0)
    .map(([id, quantity]) => ({ id, ...PRODUCTS[id], quantity }));
}

function updateCartCount() {
  const count = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  document.getElementById("cartCount").textContent = count;
}

function changeQuantity(id, amount) {
  cart[id] = (cart[id] || 0) + amount;
  if (cart[id] <= 0) delete cart[id];
  updateCartCount();
  renderCart();
}

function renderCart() {
  const rows = getCartRows();
  const total = rows.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const missing = Math.max(0, BUSINESS.minimum - total);

  if (!rows.length) {
    cartItems.innerHTML = `<div class="empty-cart"><div style="font-size:35px">♧</div><h3>Tu pedido está vacío</h3><p>Agrega algo rico del menú para comenzar.</p><button class="button button-primary" id="browseMenu">Explorar menú</button></div>`;
    cartFooter.innerHTML = "";
    document.getElementById("browseMenu").addEventListener("click", () => {
      closeCart();
      document.getElementById("menu").scrollIntoView({ behavior: "smooth" });
    });
    return;
  }

  cartItems.innerHTML = rows.map(item => `
    <div class="cart-row">
      <div><strong>${item.name}</strong><small>${money(item.price)} c/u</small></div>
      <div class="quantity">
        <button data-minus="${item.id}" aria-label="Quitar uno">−</button>
        <b>${item.quantity}</b>
        <button data-plus="${item.id}" aria-label="Agregar uno">+</button>
      </div>
      <span class="line-total">${money(item.price * item.quantity)}</span>
    </div>
  `).join("");

  cartItems.querySelectorAll("[data-minus]").forEach(button =>
    button.addEventListener("click", () => changeQuantity(button.dataset.minus, -1)));
  cartItems.querySelectorAll("[data-plus]").forEach(button =>
    button.addEventListener("click", () => changeQuantity(button.dataset.plus, 1)));

  cartFooter.innerHTML = `
    <div class="cart-total"><span>Total del pedido</span><b>${money(total)}</b></div>
    ${missing > 0
      ? `<div class="cart-warning">Te faltan <b>${money(missing)}</b> para alcanzar el mínimo de $100 para llevar.</div>`
      : `<div class="cart-success">✓ ¡Listo! Alcanzaste el mínimo para llevar.</div>`}
    <button class="button button-primary" id="checkoutButton" ${missing > 0 ? "disabled" : ""}>Apartar por WhatsApp ↗</button>
    <p class="cart-note">El pedido queda sujeto a confirmación del negocio.</p>
  `;

  document.getElementById("checkoutButton").addEventListener("click", sendOrder);
}

function openCart() {
  renderCart();
  cartBackdrop.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartBackdrop.hidden = true;
  document.body.style.overflow = "";
}

function sendOrder() {
  const rows = getCartRows();
  const total = rows.reduce((sum, item) => sum + item.price * item.quantity, 0);
  if (!rows.length || total < BUSINESS.minimum) return;

  const details = rows.map(item =>
    `• ${item.quantity} × ${item.name} — ${money(item.price * item.quantity)}`
  ).join("\n");

  const message = `Hola, Birriería DON PEPE. Quisiera apartar este pedido para llevar:\n\n${details}\n\nTotal: ${money(total)}\n¿Podrían confirmarme disponibilidad y tiempo de preparación?`;
  window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
}

document.querySelectorAll("[data-add]").forEach(button => {
  button.addEventListener("click", () => {
    changeQuantity(button.dataset.add, 1);
    button.textContent = "Agregado ✓";
    window.setTimeout(() => {
      button.innerHTML = 'Agregar al pedido <span>＋</span>';
    }, 900);
  });
});

document.getElementById("openCart").addEventListener("click", openCart);
document.getElementById("openCart2").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", event => {
  if (event.target === cartBackdrop) closeCart();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !cartBackdrop.hidden) closeCart();
});

document.getElementById("eventForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const selected = form.getAll("items");
  const message = [
    "Hola, quisiera información para un evento.",
    `Nombre: ${form.get("name") || "Por confirmar"}`,
    `Tipo: ${form.get("type") || "Por confirmar"}`,
    `Fecha: ${form.get("date") || "Por confirmar"}`,
    `Invitados: ${form.get("guests") || "Por confirmar"}`,
    "",
    "Me interesa cotizar:",
    selected.length ? selected.map(item => `• ${item}`).join("\n") : "Quisiera asesoría sobre las opciones.",
    "",
    `Comentarios: ${form.get("notes") || "Ninguno"}`,
    "Quisiera información sobre disponibilidad y costos. ¡Gracias!"
  ].join("\n");

  window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
});

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.textContent = isOpen ? "×" : "☰";
});
mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  mainNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.textContent = "☰";
}));

document.getElementById("year").textContent = new Date().getFullYear();
updateCartCount();
