"use strict";

document.addEventListener("DOMContentLoaded", () => {
  setupNavigation();
  setupDynamicText();
  setupScrollReveals();
  setupProductFilters();
  setupSelectionButtons();
  setupContactForm();
});

function setupNavigation() {
  const button = document.querySelector(".menu-button");
  const nav = document.querySelector(".primary-nav");
  if (!button || !nav) return;

  const closeMenu = () => {
    button.setAttribute("aria-expanded", "false");
    button.querySelector(".sr-only").textContent = "Open navigation menu";
    nav.classList.remove("open");
    document.body.classList.remove("menu-open");
  };

  button.addEventListener("click", () => {
    const opening = button.getAttribute("aria-expanded") !== "true";
    button.setAttribute("aria-expanded", String(opening));
    button.querySelector(".sr-only").textContent = opening ? "Close navigation menu" : "Open navigation menu";
    nav.classList.toggle("open", opening);
    document.body.classList.toggle("menu-open", opening);
  });
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => event.key === "Escape" && closeMenu());
}

function setupDynamicText() {
  const greeting = document.querySelector("#greeting");
  const clock = document.querySelector("#clock");
  const hour = new Date().getHours();
  const salutation = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  if (greeting) greeting.textContent = `${salutation}. What will you make today?`;

  const updateClock = () => {
    if (!clock) return;
    clock.dateTime = new Date().toISOString();
    clock.textContent = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date());
  };
  updateClock();
  if (clock) window.setInterval(updateClock, 60000);
  document.querySelectorAll(".current-year").forEach(item => item.textContent = new Date().getFullYear());
  updateSelectionCount();
}

function setupScrollReveals() {
  const items = document.querySelectorAll(".reveal-on-scroll");
  if (!items.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    items.forEach(item => item.classList.add("visible"));
    return;
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  items.forEach(item => observer.observe(item));
}

function setupProductFilters() {
  const filters = document.querySelectorAll(".filter-button");
  const products = document.querySelectorAll(".product-card");
  filters.forEach(button => button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filters.forEach(item => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    products.forEach(product => product.hidden = filter !== "all" && product.dataset.category !== filter);
  }));
}

function getSelection() {
  try { return JSON.parse(localStorage.getItem("rambo-tech-selection")) || []; }
  catch { return []; }
}

function updateSelectionCount() {
  const count = document.querySelector("#cart-count");
  if (count) count.textContent = getSelection().length;
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2800);
}

function setupSelectionButtons() {
  document.querySelectorAll(".buy-button").forEach(button => {
    const product = button.dataset.product;
    const refreshButton = () => {
      const added = getSelection().includes(product);
      button.classList.toggle("added", added);
      button.innerHTML = added ? 'Added to selection <span aria-hidden="true">✓</span>' : 'Add to selection <span aria-hidden="true">+</span>';
    };
    refreshButton();
    button.addEventListener("click", () => {
      const selection = getSelection();
      const index = selection.indexOf(product);
      if (index >= 0) {
        selection.splice(index, 1);
        showToast(`${product} removed from your selection.`);
      } else {
        selection.push(product);
        showToast(`${product} added. Great choice.`);
      }
      localStorage.setItem("rambo-tech-selection", JSON.stringify(selection));
      updateSelectionCount();
      refreshButton();
    });
  });
}

function setupContactForm() {
  const form = document.querySelector("#contactForm");
  if (!form) return;
  const fields = [...form.querySelectorAll("input, select, textarea")];

  const setError = (field, message) => {
    field.setAttribute("aria-invalid", String(Boolean(message)));
    const error = document.querySelector(`#${field.id}-error`);
    if (error) error.textContent = message;
    return !message;
  };

  const validate = field => {
    const value = field.type === "checkbox" ? field.checked : field.value.trim();
    if (field.required && !value) return setError(field, "This field is required.");
    if (field.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return setError(field, "Enter a valid email address.");
    if (field.id === "message" && value.length < 10) return setError(field, "Please add at least 10 characters.");
    return setError(field, "");
  };

  fields.forEach(field => {
    field.addEventListener("blur", () => validate(field));
    field.addEventListener("input", () => field.getAttribute("aria-invalid") === "true" && validate(field));
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const valid = fields.map(validate).every(Boolean);
    if (!valid) {
      form.querySelector('[aria-invalid="true"]').focus();
      return;
    }
    const name = form.elements.name.value.trim().split(" ")[0];
    const message = document.querySelector("#formMessage");
    message.textContent = `Thanks, ${name}. Your message is ready and our team will reply within one business day.`;
    message.classList.add("show");
    form.reset();
    fields.forEach(field => field.setAttribute("aria-invalid", "false"));
    message.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
}
