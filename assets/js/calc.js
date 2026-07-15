/* SUTON — калькулятор дохода собственника
   Модели: долгосрок (база) · субаренда (фикс) · управление 75–80% · гарантия + апсайд
   Ставки — ориентиры минского рынка, правятся в MARKET. */
(function () {
  'use strict';

  var MARKET = {
    /* базовая ставка за ночь, BYN, обычный ЖК */
    nightly: { studio: 85, r1: 100, r2: 130, r3: 170 },
    /* типичная долгосрочная аренда, BYN/мес */
    longterm: { studio: 700, r1: 850, r2: 1100, r3: 1400 },
    /* класс жилья — множитель к ночной ставке */
    segment: { std: 1.0, new: 1.15, center: 1.35 },
    /* модели Suton */
    subrentPremium: 1.15,   /* субаренда: платим собственнику долгосрок +15%, фикс */
    opex: 0.30,             /* операционные расходы до раздела: коммуналка, расходники, комиссии площадок */
    mgmtShareLo: 0.75,      /* управление: доля собственника от выручки ПОСЛЕ расходов */
    mgmtShareHi: 0.80,
    upsideShare: 0.40,      /* гарантия+апсайд: доля собственника от превышения над гарантией */
    daysPerMonth: 30.4
  };

  var state = { rooms: 'r1', segment: 'new', occupancy: 0.70, longterm: MARKET.longterm.r1 };

  var $ = function (s) { return document.querySelector(s); };
  var fmt = function (n) { return Math.round(n).toLocaleString('ru-RU'); };

  var els = {
    occ: $('#c-occ'), occVal: $('#c-occ-val'),
    lt: $('#c-lt'), ltVal: $('#c-lt-val'),
    roomsSeg: $('#c-rooms'), segSeg: $('#c-seg'),
    vBase: $('#v-base'), vSub: $('#v-sub'), vMgmt: $('#v-mgmt'), vGar: $('#v-gar'),
    bBase: $('#b-base'), bSub: $('#b-sub'), bMgmt: $('#b-mgmt'), bGar: $('#b-gar'),
    gSub: $('#g-sub'), gMgmt: $('#g-mgmt'), gGar: $('#g-gar'),
    delta: $('#c-delta'), nightly: $('#c-nightly')
  };
  if (!els.occ) return;

  function calc() {
    var nightly = MARKET.nightly[state.rooms] * MARKET.segment[state.segment];
    var gross = nightly * MARKET.daysPerMonth * state.occupancy;
    var net = gross * (1 - MARKET.opex); /* после коммуналки, расходников, комиссий площадок */

    var base = Math.max(0, state.longterm);
    var sub = base * MARKET.subrentPremium;
    var mgmtLo = net * MARKET.mgmtShareLo;
    var mgmtHi = net * MARKET.mgmtShareHi;
    var mgmtMid = (mgmtLo + mgmtHi) / 2;
    var gar = base + Math.max(0, mgmtMid - base) * MARKET.upsideShare;

    els.nightly.textContent = fmt(nightly) + ' BYN/ночь · выручка ~' + fmt(gross) + ' BYN/мес, после расходов ~' + fmt(net);

    els.vBase.textContent = fmt(base) + ' BYN';
    els.vSub.textContent  = fmt(sub) + ' BYN';
    els.vMgmt.textContent = fmt(mgmtLo) + '–' + fmt(mgmtHi) + ' BYN';
    els.vGar.textContent  = fmt(gar) + ' BYN';

    var max = Math.max(base, sub, mgmtHi, gar);
    els.bBase.style.width = (base / max * 100) + '%';
    els.bSub.style.width  = (sub / max * 100) + '%';
    els.bMgmt.style.width = (mgmtMid / max * 100) + '%';
    els.bGar.style.width  = (gar / max * 100) + '%';

    /* значок «оптимально» — на самой доходной модели Suton */
    var models = [
      { el: els.gSub, v: sub },
      { el: els.gMgmt, v: mgmtMid },
      { el: els.gGar, v: gar }
    ];
    var best = models.reduce(function (a, b) { return b.v > a.v ? b : a; });
    models.forEach(function (m) { m.el.classList.toggle('model--hot', m === best); });

    var bestYear = (best.v - base) * 12;
    els.delta.innerHTML = bestYear > 0
      ? 'Против долгосрочной аренды это <strong>+' + fmt(bestYear) + ' BYN в год</strong> при текущих параметрах.'
      : 'При таких параметрах долгосрок сопоставим — честно скажем это и на осмотре.';
  }

  /* Слайдеры */
  els.occ.addEventListener('input', function () {
    state.occupancy = +this.value / 100;
    els.occVal.textContent = this.value + '%';
    calc();
  });
  els.lt.addEventListener('input', function () {
    state.longterm = +this.value;
    els.ltVal.textContent = fmt(+this.value) + ' BYN/мес';
    calc();
  });

  /* Сегменты */
  function segHandler(container, key) {
    container.addEventListener('click', function (e) {
      var btn = e.target.closest('button'); if (!btn) return;
      container.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      btn.setAttribute('aria-pressed', 'true');
      state[key] = btn.dataset.v;
      if (key === 'rooms') {
        /* подтягиваем типичный долгосрок под выбранные комнаты */
        state.longterm = MARKET.longterm[state.rooms];
        els.lt.value = state.longterm;
        els.ltVal.textContent = fmt(state.longterm) + ' BYN/мес';
        els.lt.dispatchEvent(new Event('input'));
      }
      calc();
    });
  }
  segHandler(els.roomsSeg, 'rooms');
  segHandler(els.segSeg, 'segment');

  calc();
})();
