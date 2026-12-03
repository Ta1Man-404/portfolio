import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ================= Данные ================= */
const BOWLS = [
  {
    id: 'banana-choco', name: 'Банан — шоколад', price: 800,
    desc: 'Банан, какао, миндальная паста, кокосовое молоко, клубника, кокосовые чипсы',
    img: 'img/bowl-banana-choco.webp', satellite: 'img/berry-strawberry.webp',
  },
  {
    id: 'blackberry-banana', name: 'Ежевика — банан', price: 700,
    desc: 'Ежевика, банан, кокосовое молоко, клубника, питайя, кокосовые чипсы',
    img: 'img/bowl-blackberry.webp', satellite: 'img/berry-blackberry.webp',
  },
  {
    id: 'pear-avocado', name: 'Груша — авокадо', price: 800,
    desc: 'Груша, авокадо, чёрная смородина, матча, клюква, гранола, миндальное молоко',
    img: 'img/bowl-pear.webp', satellite: 'img/berry-currant.webp',
  },
  {
    id: 'mango-peach', name: 'Манго — персик', price: 600,
    desc: 'Манго, персик, миндальное молоко, банан, кокосовая стружка, голубика, гранола',
    img: 'img/bowl-mango.webp', satellite: 'img/berry-blueberry.webp',
  },
  {
    id: 'blueberry', name: 'Черника — голубика', price: 700,
    desc: 'Черника, голубика, рисовое молоко, банан, гранола, ежевика, семена льна',
    img: 'img/bowl-blueberry.webp', satellite: 'img/berry-blueberry.webp',
  },
  {
    id: 'strawberry-raspberry', name: 'Клубника — малина', price: 800,
    desc: 'Клубника, малина, кокосовое молоко, семена чиа, ягоды асаи, грецкий орех',
    img: 'img/bowl-strawberry.webp', satellite: 'img/berry-raspberry.webp',
  },
];

/* ================= Рендер карточек ================= */
const track = document.getElementById('menuTrack');
const select = document.getElementById('orderBowl');

BOWLS.forEach((b) => {
  const li = document.createElement('li');
  li.className = 'bowl-card';
  li.dataset.id = b.id;

  const planet = document.createElement('div');
  planet.className = 'bowl-card__planet';

  const photo = document.createElement('img');
  photo.className = 'bowl-card__photo';
  photo.src = b.img;
  photo.alt = `Смузи-боул «${b.name}»`;
  photo.width = 200;
  photo.height = 200;
  photo.loading = 'lazy';
  photo.draggable = false;

  const ring = document.createElement('span');
  ring.className = 'bowl-card__ring';
  ring.setAttribute('aria-hidden', 'true');
  const satImg = document.createElement('img');
  satImg.src = b.satellite;
  satImg.alt = '';
  satImg.draggable = false;
  ring.appendChild(satImg);

  planet.append(photo, ring);

  const name = document.createElement('h3');
  name.className = 'bowl-card__name';
  name.textContent = b.name;

  const desc = document.createElement('p');
  desc.className = 'bowl-card__desc';
  desc.textContent = b.desc;

  const footer = document.createElement('div');
  footer.className = 'bowl-card__footer';
  const price = document.createElement('span');
  price.className = 'bowl-card__price';
  price.textContent = `${b.price} ₽`;
  const btn = document.createElement('button');
  btn.className = 'btn btn--gold bowl-card__btn';
  btn.type = 'button';
  btn.textContent = 'Заказать';
  btn.addEventListener('click', () => addToOrder(b.id));
  footer.append(price, btn);

  li.append(planet, name, desc, footer);
  track.appendChild(li);

  const opt = document.createElement('option');
  opt.value = b.id;
  opt.textContent = `${b.name} — ${b.price} ₽`;
  select.appendChild(opt);
});

/* ================= Корзина → орбита заказа ================= */
const cart = [];
const orbitEl = document.getElementById('orderOrbit');
const emptyEl = document.getElementById('orderEmpty');
const infoEl = document.getElementById('orderInfo');
const countEl = document.getElementById('orderCount');
const totalEl = document.getElementById('orderTotal');
const totalState = { shown: 0 };

function cartTotal() {
  return cart.reduce((s, id) => s + BOWLS.find((b) => b.id === id).price, 0);
}

function renderOrbit() {
  orbitEl.textContent = '';
  const n = cart.length;
  cart.forEach((id, i) => {
    const b = BOWLS.find((x) => x.id === id);
    const angle = (360 / n) * i - 90;
    const sat = document.createElement('button');
    sat.type = 'button';
    sat.className = 'orbit-satellite';
    sat.style.setProperty('--a', `${angle}deg`);
    sat.setAttribute('aria-label', `Убрать «${b.name}» из заказа`);
    sat.title = `Убрать «${b.name}»`;
    const img = document.createElement('img');
    img.src = b.img;
    img.alt = '';
    sat.appendChild(img);
    sat.addEventListener('click', () => {
      cart.splice(i, 1);
      renderOrbit();
    });
    orbitEl.appendChild(sat);
    if (!reduceMotion) {
      gsap.fromTo(sat, { scale: 0 }, { scale: 1, duration: 0.5, ease: 'back.out(2)' });
    }
  });

  const total = cartTotal();
  emptyEl.hidden = n > 0;
  infoEl.hidden = n === 0;
  if (n > 0) {
    countEl.textContent = `${n} ${plural(n, 'боул', 'боула', 'боулов')} на орбите`;
    if (reduceMotion) {
      totalEl.textContent = `${total} ₽`;
    } else {
      gsap.to(totalState, {
        shown: total, duration: 0.5, ease: 'power2.out',
        onUpdate: () => { totalEl.textContent = `${Math.round(totalState.shown)} ₽`; },
      });
    }
  } else {
    totalState.shown = 0;
  }
}

function plural(n, one, few, many) {
  const m = n % 10; const h = n % 100;
  if (m === 1 && h !== 11) return one;
  if (m >= 2 && m <= 4 && (h < 12 || h > 14)) return few;
  return many;
}

function addToOrder(id) {
  cart.push(id);
  renderOrbit();
  select.value = id;
  const planet = document.getElementById('orderPlanet');
  planet.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
}

select.addEventListener('change', () => {
  if (select.value) addToOrder(select.value);
});

/* ================= Drag-лента боулов ================= */
const viewport = document.getElementById('menuViewport');
const progressFill = document.getElementById('menuProgress');
let dragX = 0;
let maxScroll = 0;

function measureTrack() {
  maxScroll = Math.max(0, track.scrollWidth - viewport.clientWidth);
  dragX = Math.max(-maxScroll, Math.min(0, dragX));
  applyDrag();
}
function applyDrag() {
  track.style.transform = `translateX(${dragX}px)`;
  const p = maxScroll ? -dragX / maxScroll : 0;
  progressFill.style.width = `${p * 100}%`;
}

let dragging = false;
let startPointerX = 0;
let startDragX = 0;
let lastX = 0;
let lastT = 0;
let velocity = 0;
let inertiaRaf = null;
let moved = false;

viewport.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  cancelInertia();
  dragging = true;
  moved = false;
  startPointerX = e.clientX;
  startDragX = dragX;
  lastX = e.clientX;
  lastT = performance.now();
  velocity = 0;
  viewport.classList.add('is-dragging');
  viewport.setPointerCapture(e.pointerId);
});

viewport.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const dx = e.clientX - startPointerX;
  if (Math.abs(dx) > 4) moved = true;
  dragX = clampSoft(startDragX + dx);
  const now = performance.now();
  const dt = now - lastT;
  if (dt > 0) velocity = ((e.clientX - lastX) / dt) * 16;
  lastX = e.clientX;
  lastT = now;
  applyDrag();
});

function endDrag() {
  if (!dragging) return;
  dragging = false;
  viewport.classList.remove('is-dragging');
  inertia();
}
viewport.addEventListener('pointerup', endDrag);
viewport.addEventListener('pointercancel', endDrag);

/* клик по кнопке карточки не должен срабатывать после drag */
viewport.addEventListener('click', (e) => {
  if (moved) {
    e.preventDefault();
    e.stopPropagation();
    moved = false;
  }
}, true);

function clampSoft(x) {
  if (x > 0) return x * 0.35;
  if (x < -maxScroll) return -maxScroll + (x + maxScroll) * 0.35;
  return x;
}
function clampHard(x) {
  return Math.max(-maxScroll, Math.min(0, x));
}
function cancelInertia() {
  if (inertiaRaf) cancelAnimationFrame(inertiaRaf);
  inertiaRaf = null;
}
function inertia() {
  if (Math.abs(velocity) < 0.3) {
    dragX = clampHard(dragX);
    applyDrag();
    return;
  }
  velocity *= 0.94;
  dragX = clampHard(dragX + velocity);
  applyDrag();
  inertiaRaf = requestAnimationFrame(inertia);
}

function step(dir) {
  cancelInertia();
  const card = track.querySelector('.bowl-card');
  const w = card ? card.offsetWidth + 40 : 360;
  const target = clampHard(dragX + dir * w);
  if (reduceMotion) {
    dragX = target;
    applyDrag();
  } else {
    gsap.to({ x: dragX }, {
      x: target, duration: 0.6, ease: 'power3.out',
      onUpdate() {
        dragX = this.targets()[0].x;
        applyDrag();
      },
    });
  }
}
document.getElementById('menuPrev').addEventListener('click', () => step(1));
document.getElementById('menuNext').addEventListener('click', () => step(-1));
window.addEventListener('resize', measureTrack);
measureTrack();

/* ================= Scramble-заголовки ================= */
const SCRAMBLE_CHARS = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯabcdefghijklmnopqrstuvwxyz0123456789';

function scramble(el) {
  const original = el.dataset.text;
  if (reduceMotion) {
    el.textContent = original;
    return;
  }
  const len = original.length;
  const state = { p: 0 };
  gsap.to(state, {
    p: len,
    duration: Math.min(1.6, 0.5 + len * 0.03),
    ease: 'power2.out',
    onUpdate() {
      const done = Math.floor(state.p);
      let out = original.slice(0, done);
      for (let i = done; i < len; i++) {
        const ch = original[i];
        out += ch === ' ' || ch === '—' ? ch : SCRAMBLE_CHARS[(Math.random() * SCRAMBLE_CHARS.length) | 0];
      }
      el.textContent = out;
    },
    onComplete() { el.textContent = original; },
  });
}

document.querySelectorAll('.scramble').forEach((el) => {
  el.textContent = el.dataset.text;
  ScrollTrigger.create({
    trigger: el,
    start: 'top 85%',
    once: true,
    onEnter: () => scramble(el),
  });
});

/* ================= Blur-to-focus преимущества ================= */
if (!reduceMotion) {
  gsap.utils.toArray('[data-blur]').forEach((el, i) => {
    gsap.fromTo(el,
      { opacity: 0, filter: 'blur(14px)', y: 30 },
      {
        opacity: 1, filter: 'blur(0px)', y: 0,
        duration: 0.9, delay: i * 0.18, ease: 'power2.out',
        immediateRender: false,
        scrollTrigger: { trigger: el.parentElement, start: 'top 80%', once: true },
      });
  });

  /* мягкое появление карточек боулов */
  gsap.fromTo('.bowl-card',
    { opacity: 0, y: 40 },
    {
      opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: 'power2.out',
      immediateRender: false,
      scrollTrigger: { trigger: '#menuViewport', start: 'top 85%', once: true },
    });

  /* появление формы и планеты */
  gsap.fromTo('.order__form',
    { opacity: 0, x: -40 },
    {
      opacity: 1, x: 0, duration: 0.8, ease: 'power2.out', immediateRender: false,
      scrollTrigger: { trigger: '.order__grid', start: 'top 80%', once: true },
    });
  gsap.fromTo('.order__planet',
    { opacity: 0, scale: 0.9 },
    {
      opacity: 1, scale: 1, duration: 0.9, ease: 'back.out(1.4)', immediateRender: false,
      scrollTrigger: { trigger: '.order__grid', start: 'top 80%', once: true },
    });
}

/* ================= Magnetic-кнопки ================= */
if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('.magnetic').forEach((btn) => {
    const xTo = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3.out' });
    const yTo = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3.out' });
    btn.addEventListener('mousemove', (e) => {
      const r = btn.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * 0.25);
      yTo((e.clientY - r.top - r.height / 2) * 0.35);
    });
    btn.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
  });
}

/* ================= Dots scroll-spy ================= */
const dots = document.querySelectorAll('.dots-nav__dot');
const spy = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    dots.forEach((d) => d.classList.toggle('is-active', d.dataset.section === en.target.id));
  });
}, { rootMargin: '-40% 0px -40% 0px' });
['hero', 'advantages', 'menu', 'order'].forEach((id) => {
  const s = document.getElementById(id);
  if (s) spy.observe(s);
});

/* ================= Прогресс скролла ================= */
const progressBar = document.querySelector('.scroll-progress__bar');
let scrollTick = false;
function updateProgress() {
  const h = document.documentElement;
  const max = h.scrollHeight - h.clientHeight;
  const p = max > 0 ? h.scrollTop / max : 0;
  progressBar.style.transform = `scaleX(${p})`;
  scrollTick = false;
}
window.addEventListener('scroll', () => {
  if (!scrollTick) {
    scrollTick = true;
    requestAnimationFrame(updateProgress);
  }
}, { passive: true });
updateProgress();

/* ================= Бургер-меню ================= */
const burger = document.querySelector('.burger-btn');
const mobileMenu = document.getElementById('mobileMenu');

function setMenu(open) {
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  mobileMenu.hidden = !open;
  document.body.style.overflow = open ? 'hidden' : '';
}
burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
mobileMenu.querySelectorAll('.mobile-menu__link').forEach((a) => {
  a.addEventListener('click', () => setMenu(false));
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') setMenu(false);
});

/* ================= Маска телефона ================= */
const phoneInput = document.getElementById('orderPhone');

phoneInput.addEventListener('input', () => {
  let digits = phoneInput.value.replace(/\D/g, '');
  if (digits.startsWith('8')) digits = `7${digits.slice(1)}`;
  if (!digits.startsWith('7')) digits = `7${digits}`;
  digits = digits.slice(0, 11);
  const p = digits.slice(1);
  let out = '+7';
  if (p.length > 0) out += ` (${p.slice(0, 3)}`;
  if (p.length >= 3) out += ')';
  if (p.length > 3) out += ` ${p.slice(3, 6)}`;
  if (p.length > 6) out += `-${p.slice(6, 8)}`;
  if (p.length > 8) out += `-${p.slice(8, 10)}`;
  phoneInput.value = out;
});

/* ================= Валидация и отправка ================= */
const form = document.getElementById('orderForm');
const nameInput = document.getElementById('orderName');
const errorEl = document.getElementById('orderError');
const successEl = document.getElementById('orderSuccess');
const successText = document.getElementById('orderSuccessText');
const coreEl = document.getElementById('orderCore');

function showError(msg) {
  errorEl.textContent = msg;
  errorEl.hidden = false;
}
function clearError() {
  errorEl.textContent = '';
  errorEl.hidden = true;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  clearError();
  nameInput.classList.remove('is-invalid');
  phoneInput.classList.remove('is-invalid');

  if (cart.length === 0) {
    showError('Выберите хотя бы один боул — он появится на орбите.');
    return;
  }
  if (nameInput.value.trim().length < 2) {
    nameInput.classList.add('is-invalid');
    showError('Введите имя (минимум 2 символа).');
    nameInput.focus();
    return;
  }
  const digits = phoneInput.value.replace(/\D/g, '');
  if (digits.length !== 11) {
    phoneInput.classList.add('is-invalid');
    showError('Введите телефон полностью: +7 (___) ___-__-__.');
    phoneInput.focus();
    return;
  }

  const orderNo = `HB-${String(Math.floor(1000 + Math.random() * 9000))}`;
  const total = cartTotal();
  successText.textContent = `Заказ ${orderNo} на ${total} ₽. Перезвоним на ${phoneInput.value} в течение 15 минут.`;
  coreEl.hidden = true;
  orbitEl.hidden = true;
  successEl.hidden = false;
  if (!reduceMotion) {
    gsap.fromTo(successEl, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.6)' });
  }
  form.reset();
});

document.getElementById('orderAgain').addEventListener('click', () => {
  cart.length = 0;
  successEl.hidden = true;
  coreEl.hidden = false;
  orbitEl.hidden = false;
  renderOrbit();
});
