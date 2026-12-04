"use strict";

const componentCount = document.querySelectorAll("[data-js]").length;
const status = document.querySelector("[data-js-status]");

console.log(`Подготовлено компонентов: ${componentCount}`);

if (status) {
  status.textContent = `JavaScript подключен, найдено компонентов: ${componentCount}`;
}

