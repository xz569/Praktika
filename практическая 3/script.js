"use strict";

// ---------- Элементы ----------
const form = document.querySelector("#registrationForm");
const submitBtn = document.querySelector("#submitBtn");
const agree = document.querySelector("#agree");
const agreeError = document.querySelector("#agree-error");
const userCard = document.querySelector("#userCard");

const inputs = {
  firstName: document.querySelector("#firstName"),
  lastName: document.querySelector("#lastName"),
  email: document.querySelector("#email"),
  phone: document.querySelector("#phone"),
  password: document.querySelector("#password"),
  confirmPassword: document.querySelector("#confirmPassword")
};

const fields = Object.keys(inputs);

// ---------- Подсказки при фокусе ----------
const HINTS = {
  firstName: "Введите имя: минимум 2 буквы, без цифр и символов",
  lastName: "Введите фамилию: минимум 2 буквы, без цифр и символов",
  email: "Введите корректный email, например name@example.com",
  phone: "Введите телефон в формате +7XXXXXXXXXX",
  password: "Минимум 8 символов, хотя бы одна буква и одна цифра",
  confirmPassword: "Повторите пароль — значения должны совпадать"
};

// ---------- Вспомогательные функции проверки ----------
function isEmpty(value) {
  return value.trim() === "";
}

function isMinLength(value, min) {
  return value.length >= min;
}

function isOnlyLetters(value) {
  return /^[A-Za-zА-Яа-яЁё-]+$/.test(value.trim());
}

function isValidEmail(email) {
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return pattern.test(email.trim());
}

function isValidPhone(phone) {
  return /^\+7\d{10}$/.test(phone.trim());
}

function isStrongPassword(password) {
  return password.length >= 8 && /[A-Za-zА-Яа-яЁё]/.test(password) && /\d/.test(password);
}

function isMatch(value1, value2) {
  return value1 === value2;
}

// ---------- Функции валидации полей ----------
// Каждая возвращает "" (поле корректно) или текст ошибки.
const validators = {
  firstName(input) {
    const value = input.value;
    if (isEmpty(value)) return "Введите имя";
    if (!isMinLength(value.trim(), 2)) return "Имя должно содержать минимум 2 символа";
    if (!isOnlyLetters(value)) return "Имя может содержать только буквы";
    return "";
  },
  lastName(input) {
    const value = input.value;
    if (isEmpty(value)) return "Введите фамилию";
    if (!isMinLength(value.trim(), 2)) return "Фамилия должна содержать минимум 2 символа";
    if (!isOnlyLetters(value)) return "Фамилия может содержать только буквы";
    return "";
  },
  email(input) {
    if (isEmpty(input.value)) return "Введите email";
    if (!isValidEmail(input.value)) return "Некорректный формат email";
    return "";
  },
  phone(input) {
    if (isEmpty(input.value)) return "Введите телефон";
    if (!isValidPhone(input.value)) return "Телефон должен быть в формате +7XXXXXXXXXX";
    return "";
  },
  password(input) {
    const value = input.value;
    if (isEmpty(value)) return "Введите пароль";
    if (!isMinLength(value, 8)) return "Пароль должен содержать минимум 8 символов";
    if (!isStrongPassword(value)) return "Пароль должен содержать хотя бы одну букву и одну цифру";
    return "";
  },
  confirmPassword(input) {
    if (isEmpty(input.value)) return "Подтвердите пароль";
    if (!isMatch(input.value, inputs.password.value)) return "Пароли не совпадают";
    return "";
  }
};

// ---------- Визуальная обратная связь ----------
function showError(input, message) {
  input.classList.add("input--error");
  input.classList.remove("input--success");
  const errorElement = input.nextElementSibling;
  errorElement.textContent = message;
  errorElement.classList.remove("error-message--hint");
  errorElement.style.display = "block";
}

function showSuccess(input) {
  input.classList.remove("input--error");
  input.classList.add("input--success");
  const errorElement = input.nextElementSibling;
  errorElement.textContent = "";
  errorElement.classList.remove("error-message--hint");
  errorElement.style.display = "none";
}

function showHint(input, message) {
  const errorElement = input.nextElementSibling;
  errorElement.textContent = message;
  errorElement.classList.add("error-message--hint");
  errorElement.style.display = "block";
}

function hideMessage(input) {
  const errorElement = input.nextElementSibling;
  errorElement.textContent = "";
  errorElement.style.display = "none";
}

function clearInputState(input) {
  input.classList.remove("input--error", "input--success");
  hideMessage(input);
}

// ---------- Валидация одного поля ----------
function validateField(input) {
  const error = validators[input.name](input);
  if (error) {
    showError(input, error);
    return false;
  }
  showSuccess(input);
  return true;
}

// ---------- Проверка всей формы и состояние кнопки ----------
function checkFormValidity() {
  const allFieldsValid = fields.every((name) => validators[name](inputs[name]) === "");

  if (allFieldsValid && !agree.checked) {
    // Подсказка: пользователь видит, почему кнопка ещё заблокирована
    agreeError.textContent = "Подтвердите согласие, чтобы активировать кнопку";
    agreeError.style.display = "block";
  } else {
    agreeError.textContent = "";
    agreeError.style.display = "none";
  }

  submitBtn.disabled = !(allFieldsValid && agree.checked);
  return allFieldsValid && agree.checked;
}

// ---------- Обработчики событий полей ----------
fields.forEach((name) => {
  const input = inputs[name];

  // focus — показать подсказку
  input.addEventListener("focus", () => {
    showHint(input, HINTS[name]);
  });

  // input — валидация в реальном времени + состояние кнопки
  input.addEventListener("input", () => {
    if (isEmpty(input.value)) {
      clearInputState(input);
    } else {
      validateField(input);
    }
    // при изменении пароля перепроверяем подтверждение
    if (name === "password" && !isEmpty(inputs.confirmPassword.value)) {
      validateField(inputs.confirmPassword);
    }
    checkFormValidity();
  });

  // change — страховка на случай автозаполнения браузера,
  // когда события input может не быть
  input.addEventListener("change", () => {
    if (!isEmpty(input.value)) validateField(input);
    checkFormValidity();
  });

  // blur — итоговая проверка поля
  input.addEventListener("blur", () => {
    validateField(input);
  });
});

agree.addEventListener("change", checkFormValidity);

// ---------- Отправка формы ----------
form.addEventListener("submit", (event) => {
  event.preventDefault(); // предотвращаем стандартную отправку

  // Финальная валидация всех полей
  let firstInvalid = null;
  fields.forEach((name) => {
    const valid = validateField(inputs[name]);
    if (!valid && !firstInvalid) firstInvalid = inputs[name];
  });

  if (!agree.checked) {
    agreeError.textContent = "Необходимо согласие с условиями использования";
    agreeError.style.display = "block";
    if (!firstInvalid) firstInvalid = agree;
  }

  // Если есть ошибки — фокус на первое некорректное поле
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  // Сбор данных формы
  const userData = {
    firstName: inputs.firstName.value.trim(),
    lastName: inputs.lastName.value.trim(),
    email: inputs.email.value.trim(),
    phone: inputs.phone.value.trim()
  };

  console.log("Данные формы:", userData);
  renderUserCard(userData);
});

// ---------- Сводная карточка пользователя ----------
function renderUserCard(data) {
  const title = userCard.querySelector(".user-card__title");
  const list = userCard.querySelector(".user-card__list");

  title.textContent = "Пользователь зарегистрирован";
  list.textContent = "";

  const rows = [
    ["Имя", data.firstName],
    ["Фамилия", data.lastName],
    ["Email", data.email],
    ["Телефон", data.phone]
  ];

  rows.forEach(([label, value]) => {
    const item = document.createElement("li");
    item.className = "user-card__row";

    const term = document.createElement("span");
    term.className = "user-card__label";
    term.textContent = label + ":";

    const desc = document.createElement("span");
    desc.className = "user-card__value";
    desc.textContent = value;

    item.append(term, desc);
    list.append(item);
  });

  userCard.hidden = false;
  userCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
