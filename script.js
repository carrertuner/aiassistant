/* ═══════════════════════════════════════════
   KARTIFY — script.js
   Shopping cart logic with localStorage sync
   ═══════════════════════════════════════════ */

"use strict";

/* ──────────────────────────────────────────
   PRODUCT DATA
   Each product: id, name, category, price,
   badge (optional), image URL
   ────────────────────────────────────────── */
const PRODUCTS = [
  {
    id: 1,
    name: "Wireless Noise-Cancelling Headphones",
    category: "Audio",
    price: 7999,
    badge: "Bestseller",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80",
  },
  {
    id: 2,
    name: "Minimal Mechanical Keyboard",
    category: "Peripherals",
    price: 5499,
    badge: "New",
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80",
  },
  {
    id: 3,
    name: "Smart Fitness Watch",
    category: "Wearables",
    price: 12499,
    badge: null,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80",
  },
  {
    id: 4,
    name: "Portable Bluetooth Speaker",
    category: "Audio",
    price: 3299,
    badge: "Sale",
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80",
  },
  {
    id: 5,
    name: "USB-C Hub — 7-in-1",
    category: "Accessories",
    price: 2199,
    badge: null,
    image: "https://images.unsplash.com/photo-1618410320928-25228d811631?w=600&q=80",
  },
  {
    id: 6,
    name: "Ergonomic Desk Lamp",
    category: "Workspace",
    price: 1899,
    badge: "New",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&q=80",
  },
];

/* ──────────────────────────────────────────
   STATE — loaded from localStorage on start
   ────────────────────────────────────────── */
let cart = loadCart();

/* ──────────────────────────────────────────
   DOM REFERENCES
   ────────────────────────────────────────── */
const productsGrid = document.getElementById("productsGrid");
const cartSidebar  = document.getElementById("cartSidebar");
const cartItems    = document.getElementById("cartItems");
const cartEmpty    = document.getElementById("cartEmpty");
const cartFooter   = document.getElementById("cartFooter");
const cartTotal    = document.getElementById("cartTotal");
const cartCount    = document.getElementById("cartCount");
const cartToggle   = document.getElementById("cartToggle");
const closeCart    = document.getElementById("closeCart");
const overlay      = document.getElementById("overlay");
const toast        = document.getElementById("toast");

/* ──────────────────────────────────────────
   INIT — render products & cart on page load
   ────────────────────────────────────────── */
function init() {
  renderProducts();
  renderCart();
}

/* ──────────────────────────────────────────
   RENDER PRODUCTS
   Builds a card for each product in PRODUCTS
   and injects into the products grid
   ────────────────────────────────────────── */
function renderProducts() {
  productsGrid.innerHTML = PRODUCTS.map((p) => `
    <article class="product-card" data-id="${p.id}">
      <div class="product-img-wrap">
        <img
          src="${p.image}"
          alt="${p.name}"
          loading="lazy"
        />
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ""}
      </div>
      <div class="product-info">
        <span class="product-category">${p.category}</span>
        <h2 class="product-name">${p.name}</h2>
        <div class="product-price">₹${p.price.toLocaleString("en-IN")}</div>
        <button
          class="btn-add"
          onclick="addToCart(${p.id})"
          aria-label="Add ${p.name} to cart"
        >
          Add to Cart
        </button>
      </div>
    </article>
  `).join("");
}

/* ──────────────────────────────────────────
   ADD TO CART
   If item already in cart → increment qty
   Otherwise → add with qty 1
   ────────────────────────────────────────── */
function addToCart(productId) {
  const product   = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const existing  = cart.find((item) => item.id === productId);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveCart();
  renderCart();
  showToast(`✓  ${product.name.split(" ").slice(0, 3).join(" ")} added`);
  bumpCount();
}

/* ──────────────────────────────────────────
   REMOVE FROM CART
   Removes a cart item entirely by product id
   ────────────────────────────────────────── */
function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveCart();
  renderCart();
}

/* ──────────────────────────────────────────
   CHANGE QUANTITY
   delta = +1 or -1
   Removes item if qty drops to 0
   ────────────────────────────────────────── */
function changeQty(productId, delta) {
  const item = cart.find((i) => i.id === productId);
  if (!item) return;

  item.qty += delta;

  if (item.qty <= 0) {
    removeFromCart(productId);
    return;
  }

  saveCart();
  renderCart();
}

/* ──────────────────────────────────────────
   RENDER CART
   Rebuilds the cart sidebar contents
   and updates total + count badge
   ────────────────────────────────────────── */
function renderCart() {
  // Update item count badge
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCount.textContent = totalQty;

  // Empty state
  if (cart.length === 0) {
    cartItems.innerHTML = "";
    cartItems.appendChild(cartEmpty);
    cartFooter.style.display = "none";
    return;
  }

  // Remove empty placeholder if present
  if (cartEmpty.parentNode === cartItems) {
    cartItems.removeChild(cartEmpty);
  }

  // Build cart item HTML
  cartItems.innerHTML = cart.map((item) => `
    <div class="cart-item" data-id="${item.id}">
      <img
        class="cart-item-img"
        src="${item.image}"
        alt="${item.name}"
        loading="lazy"
      />
      <div class="cart-item-details">
        <span class="cart-item-name" title="${item.name}">${item.name}</span>
        <span class="cart-item-price">₹${(item.price * item.qty).toLocaleString("en-IN")}</span>
        <div class="qty-controls">
          <button
            class="qty-btn"
            onclick="changeQty(${item.id}, -1)"
            aria-label="Decrease quantity"
          >−</button>
          <span class="qty-value">${item.qty}</span>
          <button
            class="qty-btn"
            onclick="changeQty(${item.id}, +1)"
            aria-label="Increase quantity"
          >+</button>
        </div>
      </div>
      <button
        class="btn-remove"
        onclick="removeFromCart(${item.id})"
        aria-label="Remove ${item.name} from cart"
        title="Remove"
      >✕</button>
    </div>
  `).join("");

  // Update total
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  cartTotal.textContent = `₹${total.toLocaleString("en-IN")}`;
  cartFooter.style.display = "block";
}

/* ──────────────────────────────────────────
   CART OPEN / CLOSE
   ────────────────────────────────────────── */
function openCart() {
  cartSidebar.classList.add("open");
  overlay.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeCartPanel() {
  cartSidebar.classList.remove("open");
  overlay.classList.remove("active");
  document.body.style.overflow = "";
}

cartToggle.addEventListener("click", openCart);
closeCart.addEventListener("click",  closeCartPanel);
overlay.addEventListener("click",    closeCartPanel);

/* Close on Escape key */
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeCartPanel();
});

/* ──────────────────────────────────────────
   TOAST NOTIFICATION
   Shows a short message, then hides it
   ────────────────────────────────────────── */
let toastTimer = null;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2400);
}

/* ──────────────────────────────────────────
   COUNT BADGE BUMP ANIMATION
   ────────────────────────────────────────── */
function bumpCount() {
  cartCount.classList.remove("bump");
  // Force reflow to restart animation
  void cartCount.offsetWidth;
  cartCount.classList.add("bump");
  setTimeout(() => cartCount.classList.remove("bump"), 300);
}

/* ──────────────────────────────────────────
   LOCAL STORAGE HELPERS
   saveCart  — serialise cart array to JSON
   loadCart  — deserialise; fallback to []
   ────────────────────────────────────────── */
function saveCart() {
  try {
    localStorage.setItem("kartify_cart", JSON.stringify(cart));
  } catch (e) {
    console.warn("localStorage unavailable:", e);
  }
}

function loadCart() {
  try {
    const data = localStorage.getItem("kartify_cart");
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.warn("Failed to load cart from localStorage:", e);
    return [];
  }
}

/* ── Start the app ── */
init();
