/* SUTON — общий скрипт: навигация, появление, мелочи */
(function () {
  'use strict';

  /* Контакты — единая точка правды.
     ⚠️ Заменить на боевые перед стартом рекламы (см. README «Что дальше»). */
  var CONTACT = {
    tg: 'https://t.me/suton_by',
    tgLabel: '@suton_by'
  };
  document.querySelectorAll('[data-tg]').forEach(function (el) {
    el.setAttribute('href', CONTACT.tg);
    if (el.hasAttribute('data-tg-label')) el.textContent = CONTACT.tgLabel;
  });

  /* Бургер-меню */
  var burger = document.querySelector('.burger');
  var nav = document.querySelector('.nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        nav.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* Появление при скролле */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Заливка трека range-слайдеров */
  document.querySelectorAll('input[type="range"]').forEach(function (r) {
    var paint = function () {
      var p = (r.value - r.min) / (r.max - r.min) * 100;
      r.style.setProperty('--fill', p + '%');
    };
    r.addEventListener('input', paint);
    paint();
  });

  /* Год в футере */
  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();

  /* ── Яндекс.Метрика ──────────────────────────────────────────
     YM_ID = номер счётчика. 0 = выключено (код не грузится).
     Создать счётчик: metrika.yandex.ru → «Добавить счётчик» → suton.by,
     вебвизор ВКЛ → вставить номер сюда. Цели создать в интерфейсе
     Метрики с типом «JavaScript-событие» и идентификаторами:
     tel_click · tg_click · calc_use · zayavka_click            */
  var YM_ID = 0;
  if (YM_ID) {
    (function (m, e, t, r, i, k, a) {
      m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
      m[i].l = 1 * new Date();
      k = e.createElement(t); a = e.getElementsByTagName(t)[0];
      k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
    })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');
    ym(YM_ID, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true });
  }
  function goal(name) { if (YM_ID && typeof ym === 'function') ym(YM_ID, 'reachGoal', name); }

  /* Цели: клики по телефону и Telegram (вся страница) */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('tel:') === 0) goal('tel_click');
    else if (a.hasAttribute('data-tg') || href.indexOf('t.me/') !== -1) {
      goal('tg_click');
      if (a.closest('#zayavka')) goal('zayavka_click');
    }
  });

  /* Цель: калькулятор реально использован (первое движение контролов) */
  var calcBox = document.getElementById('calc');
  if (calcBox) {
    var calcFired = false;
    calcBox.addEventListener('input', function () {
      if (!calcFired) { calcFired = true; goal('calc_use'); }
    });
    calcBox.addEventListener('click', function (e) {
      if (!calcFired && e.target.closest('.seg button')) { calcFired = true; goal('calc_use'); }
    });
  }
})();
