/* ============ HEADER SCROLL ============ */
const header = document.getElementById('header');
const onScroll = () => {
    if (window.scrollY > 20) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ============ BURGER MENU ============ */
const burger = document.getElementById('burger');
const nav = document.getElementById('nav');

burger.addEventListener('click', () => {
    burger.classList.toggle('active');
    nav.classList.toggle('active');
    document.body.classList.toggle('lock');
});

// Закрытие меню по клику на ссылку
nav.querySelectorAll('.nav__link').forEach(link => {
    link.addEventListener('click', () => {
        burger.classList.remove('active');
        nav.classList.remove('active');
        document.body.classList.remove('lock');
    });
});

/* ============ MODAL ============ */
const modal = document.getElementById('modal');
const openModalBtns = document.querySelectorAll('[data-open-modal]');
const closeModalBtns = document.querySelectorAll('[data-close-modal]');

const openModal = () => {
    modal.removeAttribute('hidden');
    document.body.classList.add('lock');
};

const closeModal = () => {
    modal.setAttribute('hidden', '');
    document.body.classList.remove('lock');
    form.reset();
    clearErrors();
};

// Инициализация: гарантируем что модалка скрыта
modal.setAttribute('hidden', '');

openModalBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        openModal();
    });
});

closeModalBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        closeModal();
    });
});

// Закрытие по клику на overlay
modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target.classList.contains('modal__overlay')) {
        closeModal();
    }
});

// Закрытие по Esc
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hasAttribute('hidden')) {
        closeModal();
    }
});

/* ============ FORM VALIDATION ============ */
const form = document.getElementById('bookingForm');
const toast = document.getElementById('toast');

// Инициализация: гарантируем что toast скрыт
toast.setAttribute('hidden', '');

const showError = (field, message) => {
    const fieldEl = form.querySelector(`[name="${field}"]`).closest('.form__field');
    fieldEl.classList.add('error');
    const errorEl = form.querySelector(`[data-error="${field}"]`);
    if (errorEl) errorEl.textContent = message;
};

const clearError = (field) => {
    const fieldEl = form.querySelector(`[name="${field}"]`);
    if (!fieldEl) return;
    fieldEl.closest('.form__field').classList.remove('error');
    const errorEl = form.querySelector(`[data-error="${field}"]`);
    if (errorEl) errorEl.textContent = '';
};

const clearErrors = () => {
    form.querySelectorAll('.form__field').forEach(f => f.classList.remove('error'));
    form.querySelectorAll('.form__error').forEach(e => e.textContent = '');
};

// Валидация телефона: должен содержать минимум 10 цифр
const validatePhone = (value) => {
    const digits = value.replace(/\D/g, '');
    // Принимаем 10 цифр (без кода страны) или 11 цифр (с кодом 7/8)
    if (digits.length === 11 && (digits[0] === '7' || digits[0] === '8')) return true;
    if (digits.length === 10) return true;
    return false;
};

// Маска для телефона
const phoneInput = document.getElementById('phone');
phoneInput.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, '');

    // Нормализуем: если начинается с 8, меняем на 7
    if (value.startsWith('8')) value = '7' + value.slice(1);
    if (!value.startsWith('7') && value.length > 0) value = '7' + value;

    // Ограничиваем до 11 цифр
    value = value.slice(0, 11);

    let formatted = '';
    if (value.length > 0) formatted = '+7';
    if (value.length > 1) formatted += ' (' + value.slice(1, 4);
    if (value.length >= 5) formatted += ') ' + value.slice(4, 7);
    if (value.length >= 8) formatted += '-' + value.slice(7, 9);
    if (value.length >= 10) formatted += '-' + value.slice(9, 11);

    e.target.value = formatted;
    clearError('phone');
});

document.getElementById('name').addEventListener('input', () => clearError('name'));

form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors();

    const name = form.name.value.trim();
    const phone = form.phone.value.trim();
    let isValid = true;

    if (name.length < 2) {
        showError('name', 'Введите имя (минимум 2 символа)');
        isValid = false;
    }

    if (!validatePhone(phone)) {
        showError('phone', 'Введите корректный номер телефона (10–11 цифр)');
        isValid = false;
    }

    if (!isValid) return;

    // Имитация отправки
    const submitBtn = form.querySelector('.form__submit');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Отправка...';
    submitBtn.disabled = true;

    setTimeout(() => {
        closeModal();
        showToast();
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }, 900);
});

const showToast = () => {
    toast.removeAttribute('hidden');
    setTimeout(() => {
        toast.setAttribute('hidden', '');
    }, 4000);
};

/* ============ CALCULATOR ============ */
const calcLines = document.getElementById('calcLines');
const totalAmount = document.getElementById('totalAmount');
const oldPriceRow = document.getElementById('oldPriceRow');
const oldPrice = document.getElementById('oldPrice');
const discountBadge = document.getElementById('discountBadge');

const classMultipliers = {
    sedan: 1.0,
    crossover: 1.2,
    suv: 1.4
};

const serviceNames = {
    ceramic: 'Керамическое покрытие',
    polish: 'Абразивная полировка',
    cleaning: 'Химчистка салона',
    film: 'Оклейка плёнкой'
};

const formatPrice = (n) => {
    return new Intl.NumberFormat('ru-RU').format(Math.round(n)) + ' ₽';
};

const calculateTotal = () => {
    const selectedClass = document.querySelector('input[name="carClass"]:checked').value;
    const multiplier = classMultipliers[selectedClass];
    const selectedServices = Array.from(document.querySelectorAll('input[name="service"]:checked'));

    calcLines.innerHTML = '';

    if (selectedServices.length === 0) {
        calcLines.innerHTML = '<div class="calc__empty">Выберите хотя бы одну услугу</div>';
        totalAmount.textContent = '0 ₽';
        oldPriceRow.hidden = true;
        discountBadge.hidden = true;
        return;
    }

    let baseSum = 0;
    selectedServices.forEach(input => {
        const price = parseFloat(input.dataset.price);
        const adjustedPrice = price * multiplier;
        baseSum += adjustedPrice;

        const line = document.createElement('div');
        line.className = 'calc__line';
        line.innerHTML = `
            <span class="calc__line-name">${serviceNames[input.value]}</span>
            <span class="calc__line-price">${formatPrice(adjustedPrice)}</span>
        `;
        calcLines.appendChild(line);
    });

    // Скидка 10% при выборе от 2 услуг
    const hasDiscount = selectedServices.length >= 2;
    const finalSum = hasDiscount ? baseSum * 0.9 : baseSum;

    totalAmount.textContent = formatPrice(finalSum);

    if (hasDiscount) {
        discountBadge.hidden = false;
        oldPriceRow.hidden = false;
        oldPrice.textContent = formatPrice(baseSum);
    } else {
        discountBadge.hidden = true;
        oldPriceRow.hidden = true;
    }
};

// Слушатели на все элементы калькулятора
document.querySelectorAll('input[name="carClass"], input[name="service"]').forEach(input => {
    input.addEventListener('change', calculateTotal);
});

// Инициализация
calculateTotal();

/* ============ SCROLL ANIMATIONS ============ */
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Добавляем класс fade-up к секциям
document.querySelectorAll('.service-card, .feature-card, .stat, .about__card').forEach(el => {
    el.classList.add('fade-up');
    observer.observe(el);
});

/* ============ SMOOTH SCROLL ============ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            e.preventDefault();
            const offset = header.offsetHeight + 10;
            const top = target.getBoundingClientRect().top + window.scrollY - offset;
            window.scrollTo({ top, behavior: 'smooth' });
        }
    });
});

/* ============ PREVENT ZOOM ON DOUBLE TAP (iOS) ============ */
let lastTouchEnd = 0;
document.addEventListener('touchend', (e) => {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
        e.preventDefault();
    }
    lastTouchEnd = now;
}, { passive: false });

console.log('%c APEX DETAILING ', 'background: #c6ff3d; color: #000; font-weight: bold; padding: 6px 12px; border-radius: 4px;', 'Premium Car Care Studio');
// === ОТПРАВКА ЗАЯВКИ В TELEGRAM ===
document.addEventListener('submit', function(e) {
  const form = e.target;
  if (!form || form.tagName !== 'FORM') return;

  const inputs = form.querySelectorAll('input');
  let name = 'Не указано';
  let phone = 'Не указан';

  inputs.forEach(function(inp) {
    const val = inp.value.trim();
    if (!val) return;
    if (inp.type === 'tel' || inp.id.toLowerCase().includes('phone') ||  inp.name.toLowerCase().includes('phone')) {
      phone = val;
    } else if (inp.type === 'text') {
      name = val;
    }
  });

  if (phone === 'Не указан') return;

  const carBtn = document.querySelector('.car-btn.active, [data-car].active, input[name="car"]:checked');
  const carClass = carBtn ? (carBtn.textContent.trim() || carBtn.value) : 'Не выбран';

  const checkedServices = Array.from(document.querySelectorAll('input[type="checkbox"]:checked'))
    .map(function(cb) {
      const label = cb.closest('label');
      return label ? label.innerText.split('\n')[0].trim() : cb.value;
    })
    .filter(Boolean);

  const totalEl = document.querySelector('#totalPrice, #total-price, .total-price, [id*="total"]');
  const totalSum = totalEl ? totalEl.textContent.trim() : 'Не рассчитано';

  const message =
    '🔥 Новая заявка — APEX DETAILING\n' +
    '👤 Имя: ' + name + '\n' +
    '📞 Телефон: ' + phone + '\n' +
    '🚗 Класс авто: ' + carClass + '\n' +
    '🛠 Услуги: ' + (checkedServices.length ? checkedServices.join(', ') : 'Без выбора в калькуляторе') + '\n' +
    '💰 Итого: ' + totalSum;

  const token = '9293809301:AAE4EMUkpz9Kgdb-GwZNujod2fbifjj5sOo';
  const apiUrl = 'https://' + 'api.telegram.org/bot' + token + '/sendMessage';

  fetch(apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: '1172910963',
      text: message
    })
  }).catch(function(err) {
    console.error('Ошибка Telegram:', err);
  });
}, true);
