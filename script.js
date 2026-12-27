"use strict";

// All prices are in USD. Product illustrations are bundled in assets/.
const products = [
  { id: "men-tee", name: "Everyday Cotton Tee", group: "men", color: "Oat", price: 28, sizes: ["XS", "S", "M", "L", "XL"], description: "A soft, relaxed cotton tee with a clean crew neckline." },
  { id: "men-shirt", name: "Classic Oxford Shirt", group: "men", color: "Blue", price: 64, sizes: ["S", "M", "L", "XL"], description: "A crisp button-down shirt with a comfortable straight fit." },
  { id: "men-jacket", name: "Utility Jacket", group: "men", color: "Olive", price: 128, sizes: ["S", "M", "L", "XL"], description: "A practical cotton layer with a structured collar and roomy pockets." },
  { id: "men-chinos", name: "Relaxed Chinos", group: "men", color: "Sand", price: 84, sizes: ["28", "30", "32", "34", "36"], description: "Easy straight-leg trousers with a clean waistband and side pockets." },
  { id: "women-knit", name: "Ribbed Crewneck", group: "women", color: "Clay", price: 76, sizes: ["XS", "S", "M", "L", "XL"], description: "A soft knit with a relaxed shape and subtly ribbed edges." },
  { id: "women-overshirt", name: "Denim Overshirt", group: "women", color: "Indigo", price: 112, sizes: ["XS", "S", "M", "L", "XL"], description: "An easy denim layer with a button front and chest pocket." },
  { id: "women-skirt", name: "Pleated Midi Skirt", group: "women", color: "Charcoal", price: 72, sizes: ["XS", "S", "M", "L"], description: "A flowing midi skirt with fine pleats and a defined waistband." },
  { id: "women-dress", name: "Everyday Midi Dress", group: "women", color: "Sage", price: 98, sizes: ["XS", "S", "M", "L", "XL"], description: "A sleeveless midi dress with an easy, gently flared silhouette." },
  { id: "kids-hoodie", name: "Cozy Cotton Hoodie", group: "kids", color: "Terracotta", price: 42, sizes: ["4–5Y", "6–7Y", "8–9Y", "10–11Y"], description: "A cozy hooded sweatshirt with a front pocket for everyday adventures." },
  { id: "kids-tee", name: "Playtime Tee", group: "kids", color: "Mist", price: 22, sizes: ["4–5Y", "6–7Y", "8–9Y", "10–11Y"], description: "A lightweight cotton tee with a roomy fit for active days." },
  { id: "kids-shorts", name: "Weekend Shorts", group: "kids", color: "Denim Blue", price: 32, sizes: ["4–5Y", "6–7Y", "8–9Y", "10–11Y"], description: "Comfortable pull-on style shorts with useful side pockets." },
  { id: "kids-knit", name: "Sunshine Sweater", group: "kids", color: "Ochre", price: 38, sizes: ["4–5Y", "6–7Y", "8–9Y", "10–11Y"], description: "A cheerful knit sweater with a soft crewneck and ribbed cuffs." }
];

const $ = (selector) => document.querySelector(selector);
const page = document.body.dataset.page;
const CART_KEY = "thread-field-cart-v1";
const SESSION_KEY = "thread-field-demo-session";
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const productById = (id) => products.find((product) => product.id === id);

let cart = loadCart();
let toastTimer;

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    if (!Array.isArray(saved)) return [];
    return saved
      .filter((line) => {
        const product = line && productById(line.id);
        return product && product.sizes.includes(line.size) &&
          Number.isInteger(line.quantity) && line.quantity > 0 && line.quantity <= 99;
      })
      .map((line) => ({ id: line.id, size: line.size, quantity: line.quantity }));
  } catch (error) {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    return true;
  } catch (error) {
    notify("Browser storage is unavailable. Your cart may not persist.");
    return false;
  }
}

function element(tag, className = "", text = "") {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", "#" + name);
  svg.append(use);
  return svg;
}

function button(text, className, action) {
  const node = element("button", className, text);
  node.type = "button";
  node.addEventListener("click", action);
  return node;
}

function notify(message) {
  const toast = $("#toast");
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.hidden = false;
  toastTimer = setTimeout(() => { toast.hidden = true; }, 4000);
}

function updateCount() {
  const counter = $("#cart-count");
  if (!counter) return;
  counter.textContent = String(cart.reduce((sum, line) => sum + line.quantity, 0));
}

function addToCart(id, size) {
  const product = productById(id);
  if (!product || !product.sizes.includes(size)) return;
  const line = cart.find((item) => item.id === id && item.size === size);
  if (line && line.quantity >= 99) {
    notify("A maximum of 99 items per size is allowed.");
    return;
  }
  if (line) line.quantity += 1;
  else cart.push({ id, size, quantity: 1 });
  const saved = saveCart();
  updateCount();
  $("#product-dialog")?.close();
  if (saved) notify(`${product.name} added to your cart.`);
}

function productCard(product) {
  const card = element("article", "product-card");
  const imageButton = button("", "product-image", () => showProduct(product.id));
  const image = element("img");
  image.src = `assets/${product.id}.svg`;
  image.alt = `${product.name} in ${product.color}`;
  image.loading = "lazy";
  imageButton.setAttribute("aria-label", `View ${product.name}`);
  imageButton.append(image);

  const info = element("div", "product-info");
  const category = element("div", "product-category", `${product.group} / ${product.color}`);
  const titleRow = element("div", "product-title-row");
  const title = element("h3", "", product.name);
  titleRow.append(title, element("strong", "product-price", money.format(product.price)));

  const choose = button("Choose size", "outline-button", () => showProduct(product.id));
  choose.append(icon("arrow"));
  info.append(category, titleRow, choose);
  card.append(imageButton, info);
  return card;
}

function visibleProducts() {
  const group = ["men", "women", "kids"].includes(page) ? page : null;
  let shown = products.filter((product) =>
    group ? product.group === group : ["men-jacket", "women-knit", "kids-hoodie", "women-dress"].includes(product.id)
  );
  const query = $("#product-search")?.value.trim().toLowerCase() || "";
  if (query) {
    shown = shown.filter((product) =>
      `${product.name} ${product.color} ${product.description}`.toLowerCase().includes(query)
    );
  }
  const order = $("#product-sort")?.value;
  return [...shown].sort((a, b) => {
    if (order === "low") return a.price - b.price;
    if (order === "high") return b.price - a.price;
    if (order === "name") return a.name.localeCompare(b.name);
    return 0;
  });
}

function renderProducts() {
  const grid = $("#product-grid");
  if (!grid) return;
  const shown = visibleProducts();
  grid.replaceChildren(...shown.map(productCard));
  const countEl = $("#result-count");
  if (countEl) countEl.textContent = `${shown.length} products`;
  const emptyEl = $("#no-results");
  if (emptyEl) emptyEl.hidden = shown.length !== 0;
}

function showProduct(id) {
  const product = productById(id);
  const dialog = $("#product-dialog");
  const container = $("#detail-content");
  if (!product || !dialog || !container) return;

  const layout = element("div", "detail-layout");
  const image = element("img");
  image.src = `assets/${product.id}.svg`;
  image.alt = `${product.name} in ${product.color}`;

  const copy = element("div", "detail-copy");