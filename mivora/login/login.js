const loginView = document.getElementById("loginView");
const registerView = document.getElementById("registerView");

const showRegister = document.getElementById("showRegister");
const showLogin = document.getElementById("showLogin");

const HOME_URL = "../index/index.html";

// Cambiar entre inicio de sesión y registro
function setView(view) {
  const registering = view === "register";

  loginView.hidden = registering;
  registerView.hidden = !registering;

  history.replaceState(
    null,
    "",
    registering ? "#registro" : "#login"
  );
}

showRegister?.addEventListener("click", () => {
  setView("register");
});

showLogin?.addEventListener("click", () => {
  setView("login");
});

// Abrir el registro si la URL termina en #registro
if (window.location.hash === "#registro") {
  setView("register");
}

// Mostrar y ocultar contraseñas
document.querySelectorAll("[data-toggle]").forEach(button => {

  button.addEventListener("click", () => {

    const input = document.getElementById(
      button.dataset.toggle
    );

    if (!input) return;

    input.type =
      input.type === "password"
        ? "text"
        : "password";

    button.textContent =
      input.type === "password"
        ? "Ver"
        : "Ocultar";

  });

});

// Mensajes
function showMessage(id, message, success = false) {

  const element = document.getElementById(id);

  if (!element) return;

  element.textContent = message;
  element.classList.toggle("success", success);

}

// REGISTRO DE DEMOSTRACIÓN
document.getElementById("registerForm")
  ?.addEventListener("submit", event => {

    event.preventDefault();

    const name = document
      .getElementById("fullName")
      .value.trim();

    const email = document
      .getElementById("registerEmail")
      .value.trim()
      .toLowerCase();

    const password = document
      .getElementById("registerPassword")
      .value;

    if (password.length < 8) {

      showMessage(
        "registerMessage",
        "La contraseña debe tener al menos 8 caracteres."
      );

      return;
    }

    // Esta versión guarda una sesión de prueba,
    // no una cuenta real ni una contraseña.
    localStorage.setItem(
      "mivoraDemoUser",
      JSON.stringify({
        name,
        email
      })
    );

    showMessage(
      "registerMessage",
      "¡Registro de demostración listo! Entrando a MIVORA…",
      true
    );

    setTimeout(() => {
      window.location.href = HOME_URL;
    }, 1100);

  });

// INICIO DE SESIÓN DE DEMOSTRACIÓN
document.getElementById("loginForm")
  ?.addEventListener("submit", event => {

    event.preventDefault();

    const email = document
      .getElementById("email")
      .value.trim()
      .toLowerCase();

    const password = document
      .getElementById("password")
      .value;

    if (!email || !password) {

      showMessage(
        "loginMessage",
        "Completa tu correo y contraseña."
      );

      return;
    }

    // Acceso de prueba: todavía no verifica
    // usuarios contra una base de datos.
    localStorage.setItem(
      "mivoraDemoUser",
      JSON.stringify({
        email
      })
    );

    showMessage(
      "loginMessage",
      "Acceso de demostración correcto. Entrando…",
      true
    );

    setTimeout(() => {
      window.location.href = HOME_URL;
    }, 900);

  });

// RECUPERAR CONTRASEÑA
document.getElementById("forgotPassword")
  ?.addEventListener("click", () => {

    showMessage(
      "loginMessage",
      "La recuperación estará disponible cuando conectemos la autenticación segura."
    );

  });