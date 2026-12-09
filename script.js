const products = [
  { id: 1,  name: "Fond de teint liquide",      category: "maquillage",  price: 24.9, stock: 10, image: "images/fond-de-teint.jpg",   badge: "Nouveau" },
  { id: 2,  name: "Rouge à lèvres rose nude",   category: "maquillage",  price: 18,   stock: 15, image: "images/rouge-a-levres.jpg",  badge: "" },
  { id: 3,  name: "Palette de fards pastel",    category: "maquillage",  price: 35,   stock: 0,  image: "images/palette.jpg",         badge: "" },
  { id: 4,  name: "Crème hydratante visage",    category: "soins",       price: 29.5, stock: 8,  image: "images/creme.jpg", badge: "Coup de cœur" },
  { id: 5,  name: "Sérum éclat vitamine C",     category: "soins",       price: 42,   stock: 6,  image: "images/serum.jpg",           badge: "" },
  { id: 6,  name: "Masque visage à la rose",    category: "soins",       price: 12.9, stock: 20, image: "images/masque-rose.jpg",     badge: "" },
  { id: 7,  name: "Eau de parfum Rose Poudrée", category: "parfums",     price: 79,   stock: 5,  image: "images/parfum-rose.jpg",     badge: "Coup de cœur" },
  { id: 8,  name: "Brume parfumée vanille",     category: "parfums",     price: 22,   stock: 0,  image: "images/brume-vanille.jpg",   badge: "" },
  { id: 9,  name: "Pince à cheveux nœud",       category: "accessoires", price: 9.9,  stock: 25, image: "images/pince-noeud.jpg",     badge: "Nouveau" },
  { id: 10, name: "Trousse de maquillage",      category: "accessoires", price: 19.9, stock: 7,  image: "images/trousse.jpg",         badge: "" }
];

// Image de remplacement (rose avec un nœud) si une photo est introuvable
const PLACEHOLDER_IMAGE = "data:image/svg+xml," + encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='400' height='500'>" +
  "<rect width='100%' height='100%' fill='#fbe4e8'/>" +
  "<text x='50%' y='50%' font-size='80' text-anchor='middle' dominant-baseline='middle'>🎀</text></svg>"
);

/* ==========================================================
   2. ÉLÉMENTS DU DOM (on les récupère une seule fois)
   ========================================================== */
const productGrid     = document.getElementById("product-grid");
const resultsCount    = document.getElementById("results-count");
const noResults       = document.getElementById("no-results");
const searchInput     = document.getElementById("search-input");
const sortSelect      = document.getElementById("sort-select");
const inStockCheckbox = document.getElementById("in-stock-only");
const resetButton     = document.getElementById("reset-filters");
const categoryFilters = document.getElementById("category-filters");

const cartCount       = document.getElementById("cart-count");
const cartEmpty       = document.getElementById("cart-empty");
const cartList        = document.getElementById("cart-list");
const cartSummary     = document.getElementById("cart-summary");
const cartItemsCount  = document.getElementById("cart-items-count");
const cartTotal       = document.getElementById("cart-total");
const clearCartButton = document.getElementById("clear-cart-btn");

const productTemplate = document.getElementById("product-card-template");
const cartItemTemplate = document.getElementById("cart-item-template");

/* ==========================================================
   3. ÉTAT DE L'APPLICATION
   ========================================================== */
const CART_KEY = "onscreation-panier";   // nom de la sauvegarde dans le LocalStorage

let cart = loadCart();                   // exemple : [ { id: 1, quantity: 2 } ]
let currentCategory = "all";

/* ==========================================================
   4. FONCTIONS UTILES
   ========================================================== */

// Transforme 24.9 en "24,90 DT"
function formatPrice(amount) {
  return amount.toFixed(2).replace(".", ",") + " DT";
}

// Cherche un produit du tableau grâce à son id
function findProduct(id) {
  return products.find(function (product) {
    return product.id === id;
  });
}

// Si une photo ne charge pas, on met l'image de remplacement
function setImage(imageElement, src, altText) {
  imageElement.alt = altText;
  imageElement.addEventListener("error", function () {
    imageElement.src = PLACEHOLDER_IMAGE;
  }, { once: true });
  imageElement.src = src;
}

/* ==========================================================
   5. LOCALSTORAGE : sauvegarde et lecture du panier
   ========================================================== */
function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY));
    if (!Array.isArray(saved)) return [];
    // On garde seulement les produits qui existent encore dans le tableau
    return saved.filter(function (item) {
      return findProduct(item.id) && item.quantity > 0;
    });
  } catch (error) {
    return [];   // si la sauvegarde est abîmée, on repart d'un panier vide
  }
}

/* ==========================================================
   6. FILTRAGE ET TRI DES PRODUITS
   ========================================================== */
function getFilteredProducts() {
  const searchText = searchInput.value.trim().toLowerCase();

  // 1) Filtres : recherche + catégorie + disponibilité
  let result = products.filter(function (product) {
    const matchesSearch = product.name.toLowerCase().includes(searchText) ||
                          product.category.toLowerCase().includes(searchText);
    const matchesCategory = currentCategory === "all" || product.category === currentCategory;
    const matchesStock = !inStockCheckbox.checked || product.stock > 0;
    return matchesSearch && matchesCategory && matchesStock;
  });

  // 2) Tri
  if (sortSelect.value === "price-asc") {
    result.sort(function (a, b) { return a.price - b.price; });
  } else if (sortSelect.value === "price-desc") {
    result.sort(function (a, b) { return b.price - a.price; });
  } else if (sortSelect.value === "name-asc") {
    result.sort(function (a, b) { return a.name.localeCompare(b.name, "fr"); });
  }

  return result;
}

/* ==========================================================
   7. AFFICHAGE DES PRODUITS
   ========================================================== */
function renderProducts() {
  const list = getFilteredProducts();
  productGrid.innerHTML = "";

  list.forEach(function (product) {
    // On copie le modèle HTML <template> puis on le remplit
    const card = productTemplate.content.cloneNode(true);
    const article = card.querySelector(".product-card");
    const button = card.querySelector(".btn--add");

    article.dataset.id = product.id;
    setImage(card.querySelector(".product-card__image"), product.image, product.name);
    card.querySelector(".product-card__category").textContent = product.category;
    card.querySelector(".product-card__name").textContent = product.name;
    card.querySelector(".product-card__price").textContent = formatPrice(product.price);
    card.querySelector(".product-card__badge").textContent = product.badge;

    // Gestion de la rupture de stock
    if (product.stock === 0) {
      article.classList.add("is-out-of-stock");
      card.querySelector(".product-card__badge").textContent = "Rupture de stock";
      button.disabled = true;
      button.textContent = "Indisponible";
    }

    productGrid.appendChild(card);
  });

  // Nombre de résultats + message "aucun produit"
  resultsCount.textContent = list.length + (list.length > 1 ? " produits" : " produit");
  noResults.hidden = list.length > 0;
  updateProductButtons();
}

// Affiche le bouton "Retirer du panier" sur les produits déjà ajoutés
function updateProductButtons() {
  productGrid.querySelectorAll(".product-card").forEach(function (card) {
    const id = Number(card.dataset.id);
    const item = cart.find(function (cartItem) { return cartItem.id === id; });
    const removeButton = card.querySelector(".btn--remove");

    removeButton.hidden = !item;
    if (item) removeButton.textContent = "Retirer du panier (" + item.quantity + ")";
  });
}

/* ==========================================================
   8. GESTION DU PANIER
   ========================================================== */

// Ajouter un produit (ou +1 s'il est déjà dans le panier)
function addToCart(id) {
  const product = findProduct(id);
  const item = cart.find(function (cartItem) { return cartItem.id === id; });

  if (item) {
    if (item.quantity >= product.stock) {
      alert("Stock maximum atteint pour ce produit (" + product.stock + ").");
      return;
    }
    item.quantity++;
  } else {
    cart.push({ id: id, quantity: 1 });
  }

  updateCart();
  bumpCartCount();
}

// Changer la quantité : delta = +1 ou -1
function changeQuantity(id, delta) {
  const item = cart.find(function (cartItem) { return cartItem.id === id; });
  const product = findProduct(id);
  if (!item) return;

  const newQuantity = item.quantity + delta;
  if (newQuantity < 1) {
    removeFromCart(id);          // en dessous de 1 : on retire le produit
    return;
  }
  if (newQuantity > product.stock) return;   // on ne dépasse pas le stock

  item.quantity = newQuantity;
  updateCart();
}

// Supprimer un produit du panier
function removeFromCart(id) {
  cart = cart.filter(function (item) { return item.id !== id; });
  updateCart();
}

// Vider tout le panier
function clearCart() {
  cart = [];
  updateCart();
}

// Sauvegarde + réaffichage
function updateCart() {
  saveCart();
  renderCart();
}

// Petite animation du compteur à chaque ajout
function bumpCartCount() {
  cartCount.classList.remove("bump");
  void cartCount.offsetWidth;        // force le navigateur à relancer l'animation
  cartCount.classList.add("bump");
}

/* ==========================================================
   9. AFFICHAGE DU PANIER + CALCUL DU TOTAL
   ========================================================== */
function renderCart() {
  cartList.innerHTML = "";

  let totalPrice = 0;
  let totalItems = 0;

  cart.forEach(function (item) {
    const product = findProduct(item.id);
    const subtotal = product.price * item.quantity;
    totalPrice += subtotal;
    totalItems += item.quantity;

    const line = cartItemTemplate.content.cloneNode(true);
    line.querySelector(".cart-item").dataset.id = product.id;
    setImage(line.querySelector(".cart-item__image"), product.image, product.name);
    line.querySelector(".cart-item__name").textContent = product.name;
    line.querySelector(".cart-item__unit-price").textContent = formatPrice(product.price);
    line.querySelector(".quantity-value").textContent = item.quantity;
    line.querySelector(".cart-item__subtotal").textContent = formatPrice(subtotal);
    // On désactive "+" quand le stock maximum est atteint
    line.querySelector(".quantity-btn--increase").disabled = item.quantity >= product.stock;

    cartList.appendChild(line);
  });

  // Mise à jour des chiffres
  cartCount.textContent = totalItems;
  cartItemsCount.textContent = totalItems;
  cartTotal.textContent = formatPrice(totalPrice);

  // Panier vide ou non
  const isEmpty = cart.length === 0;
  cartEmpty.hidden = !isEmpty;
  cartSummary.hidden = isEmpty;
  updateProductButtons();
}

/* ==========================================================
   10. ÉVÉNEMENTS (addEventListener)
   ========================================================== */

// Clic sur "Ajouter" dans la grille des produits
productGrid.addEventListener("click", function (event) {
  const card = event.target.closest(".product-card");
  if (!card) return;
  const id = Number(card.dataset.id);

  if (event.target.closest(".btn--add")) addToCart(id);
  if (event.target.closest(".btn--remove")) removeFromCart(id);
});

// Clics dans le panier : +, -, supprimer
cartList.addEventListener("click", function (event) {
  const line = event.target.closest(".cart-item");
  if (!line) return;
  const id = Number(line.dataset.id);

  if (event.target.closest(".quantity-btn--increase")) changeQuantity(id, 1);
  if (event.target.closest(".quantity-btn--decrease")) changeQuantity(id, -1);
  if (event.target.closest(".cart-item__remove")) removeFromCart(id);
});

// Vider le panier
clearCartButton.addEventListener("click", clearCart);

// Filtres : recherche, tri, disponibilité
searchInput.addEventListener("input", renderProducts);
sortSelect.addEventListener("change", renderProducts);
inStockCheckbox.addEventListener("change", renderProducts);

// Filtre par catégorie
categoryFilters.addEventListener("click", function (event) {
  const chip = event.target.closest(".chip");
  if (!chip) return;

  currentCategory = chip.dataset.category;
  categoryFilters.querySelectorAll(".chip").forEach(function (button) {
    button.classList.toggle("is-active", button === chip);
  });
  renderProducts();
});

// Bouton "Réinitialiser"
resetButton.addEventListener("click", function () {
  searchInput.value = "";
  sortSelect.value = "default";
  inStockCheckbox.checked = false;
  currentCategory = "all";
  categoryFilters.querySelectorAll(".chip").forEach(function (button) {
    button.classList.toggle("is-active", button.dataset.category === "all");
  });
  renderProducts();
});

/* ==========================================================
   11. DÉMARRAGE : on affiche tout au chargement de la page
   ========================================================== */
renderProducts();
renderCart();
