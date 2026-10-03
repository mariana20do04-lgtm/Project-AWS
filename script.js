const storageKey = "portfolio-github-style-content";
const themeKey = "portfolio-github-style-theme";

const editableElements = [...document.querySelectorAll("[data-editable]")];
const editableLinks = [...document.querySelectorAll("[data-editable-link]")];
const editButton = document.querySelector("[data-edit-toggle]");
const themeButton = document.querySelector("[data-theme-toggle]");
const resetButton = document.querySelector("[data-reset-content]");
const toast = document.querySelector("[data-toast]");
const navToggle = document.querySelector(".nav-toggle");
const menu = document.querySelector("[data-menu]");

const originalContent = {
  text: Object.fromEntries(editableElements.map((element) => [element.dataset.editable, element.textContent])),
  links: Object.fromEntries(editableLinks.map((element) => [element.dataset.editableLink, element.href]))
};

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function loadContent() {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
  if (!saved) return;

  editableElements.forEach((element) => {
    const key = element.dataset.editable;
    if (saved.text && saved.text[key]) {
      element.textContent = saved.text[key];
    }
  });

  editableLinks.forEach((element) => {
    const key = element.dataset.editableLink;
    if (saved.links && saved.links[key]) {
      element.href = saved.links[key];
    }
  });
}

function saveContent() {
  const text = Object.fromEntries(editableElements.map((element) => [element.dataset.editable, element.textContent.trim()]));
  const links = Object.fromEntries(editableLinks.map((element) => [element.dataset.editableLink, element.href]));
  localStorage.setItem(storageKey, JSON.stringify({ text, links }));
}

function setEditMode(active) {
  document.body.classList.toggle("edit-mode", active);
  editButton.classList.toggle("active", active);
  editButton.textContent = active ? "Salvar" : "Editar";

  editableElements.forEach((element) => {
    element.contentEditable = String(active);
    element.spellcheck = active;
  });

  if (active) {
    showToast("Modo edição ativado. Clique em qualquer texto destacado.");
  } else {
    saveContent();
    showToast("Alterações salvas neste navegador.");
  }
}

function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  localStorage.setItem(themeKey, theme);
}

loadContent();
applyTheme(localStorage.getItem(themeKey) || "light");

editButton.addEventListener("click", () => {
  setEditMode(!document.body.classList.contains("edit-mode"));
});

editableElements.forEach((element) => {
  element.addEventListener("blur", saveContent);
  element.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      element.blur();
    }
  });
});

themeButton.addEventListener("click", () => {
  const nextTheme = document.body.classList.contains("dark") ? "light" : "dark";
  applyTheme(nextTheme);
});

resetButton.addEventListener("click", () => {
  localStorage.removeItem(storageKey);
  editableElements.forEach((element) => {
    element.textContent = originalContent.text[element.dataset.editable];
  });
  editableLinks.forEach((element) => {
    element.href = originalContent.links[element.dataset.editableLink];
  });
  showToast("Textos originais restaurados.");
});

navToggle.addEventListener("click", () => {
  const open = menu.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(open));
});

menu.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    menu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }
});
