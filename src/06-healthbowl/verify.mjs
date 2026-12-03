// CDP-проверка 06-healthbowl: секции, drag-лента, орбита заказа, форма
import puppeteer from 'puppeteer-core';

const URL = 'http://localhost:5199/';
const OUT = 'D:/KimiData/kimi/Workspaces/Реализация макетов/m6_out/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'],
});

async function shoot(page, name) {
  await page.screenshot({ path: OUT + name });
  console.log('shot:', name);
}

const errors = [];
const page = await browser.newPage();
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

await page.setViewport({ width: 1440, height: 1000 });
await page.goto(URL, { waitUntil: 'networkidle0' });
await sleep(2800); // scramble + появления
await shoot(page, 'v6-01-hero.png');

const fonts = await page.evaluate(() => [...document.fonts].map((f) => `${f.family} ${f.weight} ${f.status}`));
console.log('fonts:', fonts.join(' | '));

const h1 = await page.evaluate(() => document.getElementById('hero-title').textContent.trim().replace(/\s+/g, ' '));
console.log('H1 после scramble:', h1);

// преимущества
await page.evaluate(() => document.getElementById('advantages').scrollIntoView());
await sleep(1600);
await shoot(page, 'v6-02-adv.png');
const advVisible = await page.evaluate(() =>
  [...document.querySelectorAll('[data-blur]')].map((el) => getComputedStyle(el).opacity));
console.log('opacity преимуществ (ожидаем 1,1,1):', advVisible);

// меню: drag-лента
await page.evaluate(() => document.getElementById('menu').scrollIntoView());
await sleep(1600);
await shoot(page, 'v6-03-menu.png');

// стрелка "следующий"
await page.evaluate(() => document.getElementById('menuNext').click());
await sleep(900);
const afterArrow = await page.evaluate(() => ({
  transform: document.getElementById('menuTrack').style.transform,
  progress: document.getElementById('menuProgress').style.width,
}));
console.log('после стрелки next:', afterArrow);
await shoot(page, 'v6-04-menu-next.png');

// drag мышью: тянем влево на 500px
const vp = await page.evaluate(() => {
  const r = document.getElementById('menuViewport').getBoundingClientRect();
  return { x: r.left + 600, y: r.top + 300 };
});
await page.mouse.move(vp.x, vp.y);
await page.mouse.down();
for (let i = 1; i <= 10; i++) await page.mouse.move(vp.x - i * 50, vp.y);
await page.mouse.up();
await sleep(1000);
const afterDrag = await page.evaluate(() => ({
  transform: document.getElementById('menuTrack').style.transform,
  progress: document.getElementById('menuProgress').style.width,
}));
console.log('после drag:', afterDrag);
await shoot(page, 'v6-05-menu-drag.png');

// добавляем 2 боула в заказ кликами по кнопкам карточек
await page.evaluate(() => document.querySelectorAll('.bowl-card__btn')[0].click());
await sleep(900);
await page.evaluate(() => document.querySelectorAll('.bowl-card__btn')[3].click());
await sleep(1400);
const orderState = await page.evaluate(() => ({
  satellites: document.querySelectorAll('.orbit-satellite').length,
  count: document.getElementById('orderCount').textContent,
  total: document.getElementById('orderTotal').textContent,
  select: document.getElementById('orderBowl').value,
}));
console.log('орбита заказа (ожидаем 2 спутника, 1400 ₽):', orderState);
await shoot(page, 'v6-06-order-orbit.png');

// валидация: submit без имени/телефона
await page.evaluate(() => document.querySelector('.order__form .btn').click());
await sleep(500);
const err1 = await page.evaluate(() => document.getElementById('orderError').textContent);
console.log('ошибка без имени:', err1);

// заполняем и отправляем
await page.type('#orderName', 'Анатолий');
await page.type('#orderPhone', '89261234567');
await sleep(300);
const masked = await page.evaluate(() => document.getElementById('orderPhone').value);
console.log('маска телефона:', masked);
await page.evaluate(() => document.querySelector('.order__form .btn').click());
await sleep(1200);
const success = await page.evaluate(() => ({
  visible: !document.getElementById('orderSuccess').hidden,
  text: document.getElementById('orderSuccessText').textContent,
}));
console.log('экран успеха:', success);
await shoot(page, 'v6-07-success.png');

// dots scroll-spy
const dotActive = await page.evaluate(() =>
  document.querySelector('.dots-nav__dot.is-active')?.dataset.section);
console.log('активная точка (ожидаем order):', dotActive);

// футер
await page.evaluate(() => document.querySelector('.footer').scrollIntoView());
await sleep(800);
await shoot(page, 'v6-08-footer.png');

const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
console.log('h-overflow px (ожидаем 0):', overflow);

// ---------- МОБАЙЛ ----------
const mob = await browser.newPage();
mob.on('pageerror', (e) => errors.push('mob pageerror: ' + e.message));
await mob.setViewport({ width: 390, height: 844 });
await mob.goto(URL, { waitUntil: 'networkidle0' });
await sleep(2500);
await shoot(mob, 'v6-m1-hero.png');
await mob.evaluate(() => document.getElementById('menu').scrollIntoView());
await sleep(1400);
await shoot(mob, 'v6-m2-menu.png');
await mob.tap('.burger-btn');
await sleep(500);
await shoot(mob, 'v6-m3-burger.png');
const burgerAria = await mob.evaluate(() => document.querySelector('.burger-btn').getAttribute('aria-expanded'));
console.log('бургер aria-expanded:', burgerAria);
await mob.tap('.burger-btn');
await sleep(400);
await mob.evaluate(() => document.getElementById('order').scrollIntoView());
await sleep(1200);
await shoot(mob, 'v6-m4-order.png');
const mOverflow = await mob.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
console.log('mobile h-overflow px (ожидаем 0):', mOverflow);

console.log('JS errors:', errors.length ? errors : 'нет');
await browser.close();
