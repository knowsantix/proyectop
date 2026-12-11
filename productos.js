document.addEventListener("DOMContentLoaded", () => {

  // ELEMENTOS PRINCIPALES
  const grid = document.getElementById("productGrid");
  const cards = [...document.querySelectorAll(".product-card")];
  const searchInput = document.getElementById("searchInput");
  const sortSelect = document.getElementById("sortSelect");
  const categoryButtons = document.querySelectorAll(".category-tile");
  const productCount = document.getElementById("productCount");
  const resultsLabel = document.getElementById("resultsLabel");
  const emptyState = document.getElementById("emptyState");
  const toast = document.getElementById("toast");

  let selectedCategory = "Todos";
  let currentModalProduct = null;
  let cart = [];
  let favorites = new Set();
  let toastTimer;

  const money = value =>
    new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }).format(value);

  // MENSAJES PEQUEÑOS
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2200);
  }

  // BUSCAR Y FILTRAR
  function filterProducts() {
    const search = searchInput.value.trim().toLowerCase();

    let visible = cards.filter(card => {
      const name = card.dataset.name.toLowerCase();
      const brand = card.dataset.brand.toLowerCase();
      const category = card.dataset.category;

      const matchesSearch =
        name.includes(search) || brand.includes(search);

      const matchesCategory =
        selectedCategory === "Todos" ||
        category === selectedCategory;

      return matchesSearch && matchesCategory;
    });

    const sort = sortSelect.value;

    if (sort === "low") {
      visible.sort((a, b) =>
        Number(a.dataset.price) - Number(b.dataset.price)
      );
    }

    if (sort === "high") {
      visible.sort((a, b) =>
        Number(b.dataset.price) - Number(a.dataset.price)
      );
    }

    if (sort === "name") {
      visible.sort((a, b) =>
        a.dataset.name.localeCompare(b.dataset.name, "es")
      );
    }

    cards.forEach(card => card.classList.add("hidden"));

    visible.forEach(card => {
      card.classList.remove("hidden");
      grid.appendChild(card);
    });

    productCount.textContent = visible.length;

    resultsLabel.textContent =
      selectedCategory === "Todos"
        ? `Mostrando ${visible.length} de ${cards.length} productos`
        : `Categoría: ${selectedCategory} · ${visible.length} productos`;

    emptyState.classList.toggle("visible", visible.length === 0);
  }

  // CATEGORÍAS
  categoryButtons.forEach(button => {
    button.addEventListener("click", () => {
      categoryButtons.forEach(item => item.classList.remove("active"));

      button.classList.add("active");
      selectedCategory = button.dataset.category;

      filterProducts();

      document.getElementById("catalogo").scrollIntoView({
        behavior: "smooth"
      });
    });
  });

  // BUSCADOR
  searchInput.addEventListener("input", filterProducts);

  // ATAJO DE TECLADO PARA BUSCAR
  document.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      searchInput.focus();
    }

    if (event.key === "Escape") {
      closeQuickModal();
      closeCart();
    }
  });

  // ORDENAR
  sortSelect.addEventListener("change", filterProducts);

  // LIMPIAR FILTROS
  function resetFilters() {
    searchInput.value = "";
    sortSelect.value = "featured";
    selectedCategory = "Todos";

    categoryButtons.forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.category === "Todos"
      );
    });

    filterProducts();
  }

  document.getElementById("resetFilters").addEventListener("click", resetFilters);
  document.getElementById("emptyReset").addEventListener("click", resetFilters);

  // FAVORITOS
  function updateFavorites() {
    document.getElementById("favoriteCount").textContent = favorites.size;
  }

  cards.forEach(card => {
    const button = card.querySelector(".heart-button");

    button.addEventListener("click", () => {
      const name = card.dataset.name;

      if (favorites.has(name)) {
        favorites.delete(name);
        button.classList.remove("favorited");
        button.textContent = "♡";
        showToast("Quitaste " + name + " de favoritos");
      } else {
        favorites.add(name);
        button.classList.add("favorited");
        button.textContent = "♥";
        showToast(name + " añadido a favoritos");
      }

      updateFavorites();
    });
  });

  // MOSTRAR SOLO FAVORITOS
  document.getElementById("showFavorites").addEventListener("click", () => {
    selectedCategory = "Todos";
    searchInput.value = "";

    categoryButtons.forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.category === "Todos"
      );
    });

    cards.forEach(card => {
      card.classList.toggle(
        "hidden",
        !favorites.has(card.dataset.name)
      );
    });

    const total = favorites.size;
    productCount.textContent = total;
    resultsLabel.textContent = `Tus favoritos · ${total} productos`;

    emptyState.classList.toggle("visible", total === 0);

    document.getElementById("catalogo").scrollIntoView({
      behavior: "smooth"
    });
  });

  // VISTA RÁPIDA
  const quickModal = document.getElementById("quickModal");

  function openQuickModal(card) {
    currentModalProduct = card;

    document.getElementById("modalImage").src = card.dataset.image;
    document.getElementById("modalImage").alt = card.dataset.name;
    document.getElementById("modalBrand").textContent = card.dataset.brand;
    document.getElementById("modalName").textContent = card.dataset.name;
    document.getElementById("modalDescription").textContent =
      card.dataset.description;
    document.getElementById("modalPrice").textContent =
      money(Number(card.dataset.price));
    document.getElementById("modalCode").textContent =
      "Referencia: " + card.dataset.code;

    quickModal.classList.add("open");
    document.body.classList.add("locked");
  }

  function closeQuickModal() {
    quickModal.classList.remove("open");

    if (!document.getElementById("cartDrawer").classList.contains("open")) {
      document.body.classList.remove("locked");
    }
  }

  cards.forEach(card => {
    card.querySelector(".quick-button").addEventListener("click", () => {
      openQuickModal(card);
    });

    card.querySelector(".product-image img").addEventListener("click", () => {
      openQuickModal(card);
    });
  });

  document.querySelectorAll('[data-close="quickModal"]').forEach(button => {
    button.addEventListener("click", closeQuickModal);
  });

  quickModal.addEventListener("click", event => {
    if (event.target === quickModal) closeQuickModal();
  });

  // CARRITO
  const cartDrawer = document.getElementById("cartDrawer");
  const drawerOverlay = document.getElementById("drawerOverlay");

  function openCart() {
    cartDrawer.classList.add("open");
    drawerOverlay.classList.add("open");
    document.body.classList.add("locked");
  }

  function closeCart() {
    cartDrawer.classList.remove("open");
    drawerOverlay.classList.remove("open");

    if (!quickModal.classList.contains("open")) {
      document.body.classList.remove("locked");
    }
  }

  document.getElementById("openCart").addEventListener("click", openCart);
  document.getElementById("closeCart").addEventListener("click", closeCart);
  drawerOverlay.addEventListener("click", closeCart);

  function addToCart(card) {
    const name = card.dataset.name;
    const existing = cart.find(item => item.name === name);

    if (existing) {
      existing.quantity++;
    } else {
      cart.push({
        name: name,
        price: Number(card.dataset.price),
        image: card.dataset.image,
        quantity: 1
      });
    }

    updateCart();
    showToast(name + " añadido a tu bolsa");
  }

  // BOTONES AÑADIR
  cards.forEach(card => {
    card.querySelector(".add-button").addEventListener("click", () => {
      addToCart(card);
    });
  });

  // AÑADIR DESDE VISTA RÁPIDA
  document.getElementById("modalAdd").addEventListener("click", () => {
    if (!currentModalProduct) return;

    addToCart(currentModalProduct);
    closeQuickModal();
    openCart();
  });

  // ACTUALIZAR CARRITO
  function updateCart() {
    const cartItems = document.getElementById("cartItems");
    const totalQuantity = cart.reduce(
      (sum, item) => sum + item.quantity, 0
    );

    const totalPrice = cart.reduce(
      (sum, item) => sum + item.price * item.quantity, 0
    );

    document.getElementById("cartCount").textContent = totalQuantity;
    document.getElementById("drawerCount").textContent =
      `(${totalQuantity})`;
    document.getElementById("cartTotal").textContent = money(totalPrice);

    if (cart.length === 0) {
      cartItems.innerHTML = `
        <div class="cart-empty">
          <span>◇</span>
          <h3>Tu bolsa está vacía</h3>
          <p>Descubre algo que te guste y agrégalo aquí.</p>
        </div>
      `;
      return;
    }

    cartItems.innerHTML = cart.map((item, index) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}">
        <div>
          <h4>${item.name}</h4>
          <p>${money(item.price)}</p>
          <div class="quantity-control">
            <button data-action="minus" data-index="${index}">−</button>
            <span>${item.quantity}</span>
            <button data-action="plus" data-index="${index}">+</button>
          </div>
        </div>
        <button class="remove-item" data-action="remove" data-index="${index}" aria-label="Eliminar">×</button>
      </div>
    `).join("");
  }

  // CAMBIAR CANTIDADES Y ELIMINAR
  document.getElementById("cartItems").addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const index = Number(button.dataset.index);
    const action = button.dataset.action;

    if (!cart[index]) return;

    if (action === "plus") {
      cart[index].quantity++;
    }

    if (action === "minus") {
      cart[index].quantity--;

      if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
      }
    }

    if (action === "remove") {
      cart.splice(index, 1);
    }

    updateCart();
  });

  // BOTÓN DE CONTINUAR
  document.getElementById("checkoutButton").addEventListener("click", () => {
    if (cart.length === 0) {
      showToast("Primero agrega un producto a tu bolsa");
      return;
    }

    showToast("El carrito es una demostración. Aún no hay pagos habilitados.");
  });

  // MENÚ PARA CELULAR
  const mobileMenu = document.getElementById("mobileMenu");
  const nav = document.getElementById("nav");

  mobileMenu.addEventListener("click", () => {
    nav.classList.toggle("open");
    mobileMenu.textContent = nav.classList.contains("open") ? "×" : "☰";
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      mobileMenu.textContent = "☰";
    });
  });

  // ANIMACIONES AL DESPLAZARSE
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".reveal").forEach(element => {
    observer.observe(element);
  });

  // INICIAR
  filterProducts();
  updateCart();
});