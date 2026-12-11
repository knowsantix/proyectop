
/* =========================================
   MIVORA — APLICACIÓN PRINCIPAL
========================================= */

document.addEventListener("DOMContentLoaded", () => {

  /* PRODUCTOS DE DEMOSTRACIÓN */

  const products = [
    {
      id: 1,
      name: "Audífonos inalámbricos",
      category: "Tecnología",
      price: 189900,
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85",
      tag: "DESTACADO"
    },
    {
      id: 2,
      name: "Reloj minimalista",
      category: "Moda",
      price: 249900,
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=85",
      tag: "DISEÑO"
    },
    {
      id: 3,
      name: "Tenis urbanos",
      category: "Moda",
      price: 219900,
      image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85",
      tag: "POPULAR"
    },
    {
      id: 4,
      name: "Cuidado personal",
      category: "Cuidado",
      price: 89900,
      image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=700&q=85",
      tag: "ESENCIAL"
    },
    {
      id: 5,
      name: "Bolso de diseño",
      category: "Moda",
      price: 159900,
      image: "https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&w=700&q=85",
      tag: "NUEVO"
    },
    {
      id: 6,
      name: "Cámara instantánea",
      category: "Tecnología",
      price: 329900,
      image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=700&q=85",
      tag: "DESTACADO"
    },
    {
      id: 7,
      name: "Lámpara decorativa",
      category: "Hogar",
      price: 129900,
      image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=700&q=85",
      tag: "HOGAR"
    },
    {
      id: 8,
      name: "Gafas de sol",
      category: "Moda",
      price: 119900,
      image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=700&q=85",
      tag: "ESTILO"
    }
  ];

  let cart = [];
  let favorites = new Set();
  let activeFilter = "Todos";

  const productGrid = document.querySelector("#productGrid");
  const productTotal = document.querySelector("#productTotal");
  const cartItems = document.querySelector("#cartItems");
  const cartCount = document.querySelector("#cartCount");
  const favoriteCount = document.querySelector("#favoriteCount");
  const cartSubtotal = document.querySelector("#cartSubtotal");

  /* UTILIDADES */

  function money(value) {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }).format(value);
  }

  function toast(message) {
    const element = document.querySelector("#toast");
    if (!element) return;

    element.textContent = message;
    element.classList.add("show");

    clearTimeout(toast.timer);

    toast.timer = setTimeout(() => {
      element.classList.remove("show");
    }, 2600);
  }

  function isLoggedIn() {
    return Boolean(localStorage.getItem("mivoraDemoUser"));
  }

  function requireLogin() {
    if (!isLoggedIn()) {
      toast("Inicia sesión para continuar.");

      setTimeout(() => {
        window.location.href = "../login/login.html";
      }, 900);

      return false;
    }

    return true;
  }

  /* RENDERIZAR PRODUCTOS */

  function renderProducts() {
    if (!productGrid) return;

    const filtered = products.filter(product => {
      return activeFilter === "Todos" ||
        product.category === activeFilter;
    });

    productTotal.textContent =
      `${filtered.length} productos`;

    if (!filtered.length) {
      productGrid.innerHTML =
        `<div class="no-products">No encontramos productos en esta categoría.</div>`;
      return;
    }

    productGrid.innerHTML = filtered.map(product => {
      const favorite = favorites.has(product.id);

      return `
        <article class="product-card">

          <div class="product-image-wrap">
            <img
              src="${product.image}"
              alt="${product.name}"
              loading="lazy"
            >

            <span class="product-tag">${product.tag}</span>

            <button
              class="product-favorite ${favorite ? "active" : ""}"
              data-favorite="${product.id}"
              aria-label="Añadir a favoritos"
            >
              ${favorite ? "♥" : "♡"}
            </button>
          </div>

          <div class="product-info">
            <span class="product-category">${product.category}</span>

            <h3>${product.name}</h3>

            <div class="product-bottom">
              <span class="product-price">${money(product.price)}</span>

              <button
                class="add-cart"
                data-add="${product.id}"
              >
                Añadir +
              </button>
            </div>
          </div>

        </article>
      `;
    }).join("");
  }

  /* FILTROS */

  document.querySelectorAll(".filter-button").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".filter-button").forEach(item => {
        item.classList.remove("active");
      });

      button.classList.add("active");
      activeFilter = button.dataset.filter;

      renderProducts();
    });
  });

  /* FAVORITOS */

  function updateFavorites() {
    if (favoriteCount) {
      favoriteCount.textContent = favorites.size;
    }
  }

  function toggleFavorite(id) {
    if (!requireLogin()) return;

    if (favorites.has(id)) {
      favorites.delete(id);
      toast("Producto eliminado de favoritos.");
    } else {
      favorites.add(id);
      toast("Producto añadido a favoritos.");
    }

    updateFavorites();
    renderProducts();
  }

  /* CARRITO */

  function updateCartCount() {
    const total = cart.reduce((sum, item) => {
      return sum + item.quantity;
    }, 0);

    if (cartCount) {
      cartCount.textContent = total;
    }
  }

  function addToCart(id) {
    if (!requireLogin()) return;

    const product = products.find(item => item.id === id);
    if (!product) return;

    const existing = cart.find(item => item.id === id);

    if (existing) {
      existing.quantity++;
    } else {
      cart.push({
        ...product,
        quantity: 1
      });
    }

    renderCart();
    updateCartCount();
    toast("Producto añadido al carrito.");
  }

  function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);

    renderCart();
    updateCartCount();
    toast("Producto eliminado.");
  }

  function renderCart() {
    if (!cartItems) return;

    if (!cart.length) {
      cartItems.innerHTML =
        `<p class="empty-cart">Tu carrito está esperando algo especial.</p>`;

      if (cartSubtotal) {
        cartSubtotal.textContent = money(0);
      }

      return;
    }

    cartItems.innerHTML = cart.map(item => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}">

        <div>
          <h4>${item.name}</h4>
          <p>${item.quantity} × ${money(item.price)}</p>
        </div>

        <button
          class="cart-remove"
          data-remove="${item.id}"
        >
          Quitar
        </button>
      </div>
    `).join("");

    const total = cart.reduce((sum, item) => {
      return sum + item.price * item.quantity;
    }, 0);

    if (cartSubtotal) {
      cartSubtotal.textContent = money(total);
    }
  }

  /* EVENTOS DE PRODUCTOS */

  productGrid?.addEventListener("click", event => {
    const addButton = event.target.closest("[data-add]");
    const favoriteButton = event.target.closest("[data-favorite]");

    if (addButton) {
      addToCart(Number(addButton.dataset.add));
    }

    if (favoriteButton) {
      toggleFavorite(Number(favoriteButton.dataset.favorite));
    }
  });

  cartItems?.addEventListener("click", event => {
    const removeButton = event.target.closest("[data-remove]");

    if (removeButton) {
      removeFromCart(Number(removeButton.dataset.remove));
    }
  });

  /* ABRIR Y CERRAR CARRITO */

  const cartDrawer = document.querySelector("#cartDrawer");
  const drawerBackdrop = document.querySelector("#drawerBackdrop");

  function openCart() {
    if (!requireLogin()) return;

    cartDrawer?.classList.add("open");
    drawerBackdrop?.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeCart() {
    cartDrawer?.classList.remove("open");
    drawerBackdrop?.classList.remove("open");
    document.body.style.overflow = "";
  }

  document.querySelector("#cartToggle")?.addEventListener("click", openCart);
  document.querySelector("#cartClose")?.addEventListener("click", closeCart);
  drawerBackdrop?.addEventListener("click", closeCart);

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeCart();
      closeSearch();
    }
  });

  /* FINALIZAR COMPRA */

  document.querySelector("#checkoutButton")?.addEventListener("click", () => {
    if (!cart.length) {
      toast("Tu carrito está vacío.");
      return;
    }

    toast("La compra estará disponible próximamente.");
  });

  /* FAVORITOS DEL HEADER */

  document.querySelector("#favoriteToggle")?.addEventListener("click", () => {
    if (!requireLogin()) return;

    const favoriteProducts = products.filter(product => {
      return favorites.has(product.id);
    });

    if (!favoriteProducts.length) {
      toast("Todavía no tienes favoritos.");
      return;
    }

    activeFilter = "Todos";

    document.querySelectorAll(".filter-button").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.filter === "Todos"
      );
    });

    renderProducts();

    document.querySelector("#productos")?.scrollIntoView({
      behavior: "smooth"
    });

    toast(`Tienes ${favoriteProducts.length} favoritos guardados.`);
  });

  /* BÚSQUEDA */

  const searchPanel = document.querySelector("#searchPanel");
  const searchInput = document.querySelector("#siteSearch");

  function openSearch() {
    searchPanel?.classList.add("open");
    setTimeout(() => searchInput?.focus(), 250);
  }

  function closeSearch() {
    searchPanel?.classList.remove("open");
  }

  document.querySelector("#searchToggle")?.addEventListener("click", openSearch);
  document.querySelector("#searchClose")?.addEventListener("click", closeSearch);

  searchInput?.addEventListener("keydown", event => {
    if (event.key !== "Enter") return;

    const query = searchInput.value.trim().toLowerCase();

    if (!query) return;

    const result = products.find(product => {
      return product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
    });

    activeFilter = "Todos";

    document.querySelectorAll(".filter-button").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.filter === "Todos"
      );
    });

    renderProducts();

    document.querySelector("#productos")?.scrollIntoView({
      behavior: "smooth"
    });

    if (result) {
      toast(`Encontramos: ${result.name}`);
    } else {
      toast("No encontramos ese producto en esta selección.");
    }

    closeSearch();
  });

  /* MENÚ MÓVIL */

  const menuToggle = document.querySelector("#menuToggle");
  const mainNav = document.querySelector("#mainNav");

  menuToggle?.addEventListener("click", () => {
    mainNav?.classList.toggle("open");
  });

  mainNav?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
    });
  });

  /* HEADER AL HACER SCROLL */

  const header = document.querySelector("#header");

  window.addEventListener("scroll", () => {
    header?.classList.toggle("scrolled", window.scrollY > 30);
  }, { passive: true });

  /* CARRUSEL 3D */

  const carousel = document.querySelector("#showcaseCarousel");

  if (carousel) {
    const cards = [...carousel.querySelectorAll(".showcase-card")];
    const previous = document.querySelector("#showcasePrev");
    const next = document.querySelector("#showcaseNext");
    const counter = document.querySelector("#showcaseCurrent");

    let current = 0;
    let startX = 0;

    function updateCarousel() {
      const total = cards.length;
      const mobile = window.innerWidth <= 700;
      const spacing = mobile ? 155 : 225;

      cards.forEach((card, index) => {
        let offset = index - current;

        if (offset > total / 2) offset -= total;
        if (offset < -total / 2) offset += total;

        const distance = Math.abs(offset);
        const x = offset * spacing;
        const z = distance === 0 ? 100 : -distance * 100;
        const rotation = offset * -18;
        const scale = distance === 0
          ? 1
          : Math.max(.72, 1 - distance * .12);

        card.style.transform = `
          translate(-50%, -50%)
          translateX(${x}px)
          translateZ(${z}px)
          rotateY(${rotation}deg)
          scale(${scale})
        `;

        card.style.opacity = distance > 2
          ? "0"
          : distance === 0 ? "1" : ".55";

        card.style.filter = distance === 0
          ? "brightness(1)"
          : "brightness(.65)";

        card.style.zIndex = String(10 - distance);
        card.style.pointerEvents = distance > 1 ? "none" : "auto";
      });

      if (counter) {
        counter.textContent = String(current + 1).padStart(2, "0");
      }
    }

    function goNext() {
      current = (current + 1) % cards.length;
      updateCarousel();
    }

    function goPrevious() {
      current = (current - 1 + cards.length) % cards.length;
      updateCarousel();
    }

    next?.addEventListener("click", goNext);
    previous?.addEventListener("click", goPrevious);

    carousel.addEventListener("touchstart", event => {
      startX = event.touches[0].clientX;
    }, { passive: true });

    carousel.addEventListener("touchend", event => {
      const difference = event.changedTouches[0].clientX - startX;

      if (Math.abs(difference) > 45) {
        difference < 0 ? goNext() : goPrevious();
      }
    }, { passive: true });

    window.addEventListener("resize", updateCarousel);

    updateCarousel();
  }

  /* APARICIÓN DE ELEMENTOS */

  const revealElements = document.querySelectorAll(
    ".product-card, .manifesto-content, .business-copy"
  );

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: .12
    });

    revealElements.forEach(element => {
      element.classList.add("reveal");
      revealObserver.observe(element);
    });
  }

  /* ENTRADA DEL HERO */

  if (window.gsap && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    gsap.from(".hero-kicker", {
      opacity: 0,
      y: 20,
      duration: .8,
      delay: .2
    });

    gsap.from(".hero-content h1", {
      opacity: 0,
      y: 35,
      duration: 1,
      delay: .35,
      ease: "power3.out"
    });

    gsap.from(".hero-content > p, .hero-buttons", {
      opacity: 0,
      y: 20,
      duration: .8,
      delay: .65,
      stagger: .15
    });

    gsap.from(".floating-product", {
      opacity: 0,
      scale: .8,
      duration: 1,
      delay: .5,
      stagger: .2,
      ease: "power3.out"
    });
  }

  /* LOADER */

  const loader = document.querySelector("#pageLoader");

  window.addEventListener("load", () => {
    setTimeout(() => {
      loader?.classList.add("loaded");
    }, 500);
  });

  // Respaldo si alguna imagen o recurso tarda demasiado.
  setTimeout(() => {
    loader?.classList.add("loaded");
  }, 3000);

  /* INICIALIZACIÓN */

  renderProducts();
  renderCart();
  updateCartCount();
  updateFavorites();

});
/* =========================================
   MIVORA — CINEMATIC LOADER ENGINE
========================================= */

(() => {
  const loader = document.getElementById("pageLoader");
  if (!loader) return;

  const progress = document.getElementById("loaderProgress");
  const percentage = document.getElementById("loaderPercentage");
  const particlesContainer = document.getElementById("loaderParticles");

  let currentProgress = 0;
  let startedAt = 0;
  let pageLoaded = document.readyState === "complete";
  let animationFrame;

  // Crear partículas ambientales
  if (particlesContainer) {
    for (let i = 0; i < 45; i++) {
      const particle = document.createElement("span");
      particle.className = "loader-particle";

      particle.style.left = `${Math.random() * 100}%`;
      particle.style.animationDuration = `${5 + Math.random() * 9}s`;
      particle.style.animationDelay = `${Math.random() * 8}s`;
      particle.style.opacity = `${0.2 + Math.random() * 0.7}`;
      particle.style.transform = `scale(${0.5 + Math.random()})`;

      particlesContainer.appendChild(particle);
    }
  }

  window.addEventListener("load", () => {
    pageLoaded = true;
  }, { once: true });

  function updateProgress(value) {
    currentProgress = Math.min(100, Math.max(0, value));

    if (progress) {
      progress.style.width = `${currentProgress}%`;
    }

    if (percentage) {
      percentage.textContent = `${Math.floor(currentProgress)
        .toString()
        .padStart(2, "0")}%`;
    }
  }

  function animateLoader(timestamp) {
    if (!startedAt) startedAt = timestamp;

    const elapsed = timestamp - startedAt;

    // Avance progresivo, sin fingir que la página ya terminó de cargar.
    const target = Math.min(92, (elapsed / 2400) * 92);

    if (currentProgress < target) {
      updateProgress(Math.min(target, currentProgress + 0.7));
    }

    if (pageLoaded && elapsed >= 2200) {
      finishLoader();
      return;
    }

    animationFrame = requestAnimationFrame(animateLoader);
  }

  function finishLoader() {
    cancelAnimationFrame(animationFrame);

    updateProgress(100);

    loader.classList.add("loader-complete");

    if (window.gsap) {
      gsap.to(".loader-content", {
        scale: 1.08,
        opacity: 0,
        y: -25,
        duration: 0.65,
        ease: "power3.in"
      });

      gsap.to(loader, {
        clipPath: "inset(0 0 100% 0)",
        duration: 1.15,
        delay: 0.35,
        ease: "power4.inOut",
        onComplete: () => {
          loader.classList.add("loader-hidden");
          loader.style.display = "none";
        }
      });
    } else {
      loader.classList.add("loader-hidden");

      setTimeout(() => {
        loader.style.display = "none";
      }, 1100);
    }
  }

  requestAnimationFrame(animateLoader);
})();