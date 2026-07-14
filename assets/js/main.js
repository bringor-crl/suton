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
})();
