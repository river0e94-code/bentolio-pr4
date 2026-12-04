"use strict";

// Меню открывается по кнопке и закрывается по ссылке, Escape или клику снаружи.
function initMenu() {
  const menu = document.querySelector('[data-js="menu"]');
  const button = menu.querySelector("[data-menu-toggle]");
  const panel = menu.querySelector("nav");

  function setOpen(isOpen) {
    menu.classList.toggle("is-open", isOpen);
    panel.hidden = !isOpen;
    button.setAttribute("aria-expanded", String(isOpen));
  }

  button.addEventListener("click", () => setOpen(panel.hidden));

  panel.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      setOpen(false);
    }
  });

  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target)) {
      setOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) {
      setOpen(false);
      button.focus();
    }
  });
}

// Одна вкладка и соответствующая ей панель видны одновременно.
function initTabs() {
  const component = document.querySelector('[data-js="tabs"]');
  const tabs = Array.from(component.querySelectorAll("[data-tab]"));

  function selectTab(selectedTab) {
    tabs.forEach((tab) => {
      const isActive = tab === selectedTab;
      const panel = document.getElementById(tab.getAttribute("aria-controls"));
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
      tab.tabIndex = isActive ? 0 : -1;
      panel.hidden = !isActive;
    });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (event) => {
      const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
      if (!keys.includes(event.key)) {
        return;
      }

      event.preventDefault();
      let nextIndex = index;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = tabs.length - 1;
      selectTab(tabs[nextIndex]);
      tabs[nextIndex].focus();
    });
  });
}

// При открытии одного проекта остальные закрываются.
function initAccordion() {
  const accordion = document.querySelector('[data-js="accordion"]');
  const buttons = accordion.querySelectorAll("[data-accordion-toggle]");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const shouldOpen = button.getAttribute("aria-expanded") !== "true";
      buttons.forEach((item) => {
        const isOpen = item === button && shouldOpen;
        const panel = document.getElementById(item.getAttribute("aria-controls"));
        item.closest(".project").classList.toggle("is-open", isOpen);
        item.setAttribute("aria-expanded", String(isOpen));
        panel.hidden = !isOpen;
      });
    });
  });
}

// Остаток от деления обеспечивает циклический переход между слайдами.
function initSlider() {
  const slider = document.querySelector('[data-js="slider"]');
  const slides = slider.querySelectorAll("[data-slide]");
  const counter = slider.querySelector("[data-slide-count]");
  let currentIndex = 0;

  function showSlide(index) {
    currentIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === currentIndex;
      slide.classList.toggle("is-active", isActive);
      slide.hidden = !isActive;
    });
    counter.textContent = `${currentIndex + 1} / ${slides.length}`;
  }

  slider.querySelector("[data-slide-previous]")
    .addEventListener("click", () => showSlide(currentIndex - 1));
  slider.querySelector("[data-slide-next]")
    .addEventListener("click", () => showSlide(currentIndex + 1));
  showSlide(0);
}

// Нативный dialog удерживает фокус внутри окна и поддерживает Escape.
function initModal() {
  const dialog = document.querySelector('[data-js="modal"]');
  const openButtons = document.querySelectorAll("[data-modal-open]");
  let openingButton = null;

  openButtons.forEach((button) => {
    button.addEventListener("click", () => {
      openingButton = button;
      dialog.showModal();
    });
  });

  dialog.querySelector("[data-modal-close]")
    .addEventListener("click", () => dialog.close());

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      const bounds = dialog.getBoundingClientRect();
      const outside = event.clientX < bounds.left || event.clientX > bounds.right
        || event.clientY < bounds.top || event.clientY > bounds.bottom;
      if (outside) dialog.close();
    }
  });

  dialog.addEventListener("close", () => openingButton?.focus());
}

// По условию достаточно закрывать уведомление в текущем просмотре страницы.
function initCookies() {
  const notice = document.querySelector('[data-js="cookies"]');
  notice.querySelector("[data-cookie-accept]").addEventListener("click", () => {
    notice.hidden = true;
  });
}

// Все поля проверяются до вывода результата.
function initForm() {
  const form = document.querySelector('[data-js="form"]');
  const status = form.querySelector("[data-form-status]");

  function setError(fieldName, message) {
    const field = form.elements.namedItem(fieldName);
    form.querySelector(`[data-error="${fieldName}"]`).textContent = message;
    field.setAttribute("aria-invalid", String(Boolean(message)));
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = form.elements.namedItem("name");
    const email = form.elements.namedItem("email");
    const message = form.elements.namedItem("message");
    const consent = form.elements.namedItem("consent");

    name.value = name.value.trim();
    email.value = email.value.trim();
    message.value = message.value.trim();

    setError("name", name.value ? "" : "Please enter your name.");
    setError("email", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)
      && !email.validity.typeMismatch ? "" : "Enter an email such as name@example.com.");
    setError("message", message.value ? "" : "Please describe your idea.");
    setError("consent", consent.checked ? "" : "Please confirm your consent.");

    const invalidField = form.querySelector('[aria-invalid="true"]');
    status.classList.toggle("is-success", !invalidField);
    status.textContent = invalidField
      ? "Please check the highlighted fields."
      : "All fields are valid. This demo does not send messages.";
    invalidField?.focus();
  });

  form.addEventListener("input", (event) => {
    if (event.target.name) {
      setError(event.target.name, "");
      status.textContent = "";
      status.classList.remove("is-success");
    }
  });
}

initMenu();
initTabs();
initAccordion();
initSlider();
initModal();
initCookies();
initForm();

const componentCount = document.querySelectorAll("[data-js]").length;
console.log(`Подключено компонентов: ${componentCount}`);
document.querySelector("[data-js-status]").textContent =
  `JavaScript подключён · компонентов: ${componentCount}`;
