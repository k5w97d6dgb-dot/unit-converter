/* 단위 변환기 — 100% 브라우저 로컬 처리. 서버 전송·저장 없음. */
(function () {
  'use strict';

  /* 1평은 400/121㎡(약 3.305785㎡). 1㎡는 정확히 0.3025평입니다. */
  var PYEONG = 400 / 121;

  var CATEGORIES = [
    {
      id: 'length',
      name: '길이',
      note: '1인치 = 25.4mm, 1피트 = 0.3048m, 1마일 = 1,609.344m처럼 국제협약으로 정해진 값을 그대로 씁니다.',
      defaultFrom: 'm',
      defaultTo: 'cm',
      units: [
        { id: 'mm', name: '밀리미터', sym: 'mm', factor: 0.001 },
        { id: 'cm', name: '센티미터', sym: 'cm', factor: 0.01 },
        { id: 'm', name: '미터', sym: 'm', factor: 1 },
        { id: 'km', name: '킬로미터', sym: 'km', factor: 1000 },
        { id: 'in', name: '인치', sym: 'inch', factor: 0.0254 },
        { id: 'ft', name: '피트', sym: 'ft', factor: 0.3048 },
        { id: 'yd', name: '야드', sym: 'yd', factor: 0.9144 },
        { id: 'mi', name: '마일', sym: 'mile', factor: 1609.344 }
      ]
    },
    {
      id: 'weight',
      name: '무게',
      note: '고기 1근은 600g으로 계산합니다. 채소·건고추 등은 400g을 1근으로 부르는 경우가 있어 실제 거래와 다를 수 있습니다.',
      defaultFrom: 'kg',
      defaultTo: 'g',
      units: [
        { id: 'mg', name: '밀리그램', sym: 'mg', factor: 0.000001 },
        { id: 'g', name: '그램', sym: 'g', factor: 0.001 },
        { id: 'kg', name: '킬로그램', sym: 'kg', factor: 1 },
        { id: 't', name: '톤', sym: 't', factor: 1000 },
        { id: 'oz', name: '온스', sym: 'oz', factor: 0.028349523125 },
        { id: 'lb', name: '파운드', sym: 'lb', factor: 0.45359237 },
        { id: 'geun', name: '근 (600g)', sym: '근', factor: 0.6 }
      ]
    },
    {
      id: 'area',
      name: '넓이',
      note: '1평 = 400/121㎡ ≈ 3.305785㎡, 1㎡ = 0.3025평입니다. 아파트 84㎡(전용면적)는 약 25.4평입니다.',
      defaultFrom: 'pyeong',
      defaultTo: 'm2',
      units: [
        { id: 'm2', name: '제곱미터', sym: '㎡', factor: 1 },
        { id: 'pyeong', name: '평', sym: '평', factor: PYEONG },
        { id: 'ha', name: '헥타르', sym: 'ha', factor: 10000 },
        { id: 'km2', name: '제곱킬로미터', sym: '㎢', factor: 1000000 },
        { id: 'ft2', name: '제곱피트', sym: 'ft²', factor: 0.09290304 },
        { id: 'acre', name: '에이커', sym: 'acre', factor: 4046.8564224 }
      ]
    },
    {
      id: 'temperature',
      name: '온도',
      note: '물이 어는 0°C는 32°F이자 273.15K입니다. 섭씨 → 화씨는 °C × 9 ÷ 5 + 32, 켈빈은 °C + 273.15로 계산합니다.',
      defaultFrom: 'c',
      defaultTo: 'f',
      temperature: true,
      units: [
        { id: 'c', name: '섭씨', sym: '°C' },
        { id: 'f', name: '화씨', sym: '°F' },
        { id: 'k', name: '켈빈', sym: 'K' }
      ]
    },
    {
      id: 'data',
      name: '데이터',
      note: '같은 KB라도 2진(1,024B)과 10진(1,000B) 기준이 다릅니다. 윈도우는 2진, 저장장치 제조사 표기는 대개 10진입니다.',
      defaultFrom: 'gb',
      defaultTo: 'mb',
      data: true,
      units: [
        { id: 'b', name: '바이트', sym: 'B', power: 0 },
        { id: 'kb', name: '킬로바이트', sym: 'KB', power: 1 },
        { id: 'mb', name: '메가바이트', sym: 'MB', power: 2 },
        { id: 'gb', name: '기가바이트', sym: 'GB', power: 3 },
        { id: 'tb', name: '테라바이트', sym: 'TB', power: 4 }
      ]
    },
    {
      id: 'speed',
      name: '속도',
      note: '1노트는 1시간에 1해리(1,852m)를 가는 속도로, 약 0.5144m/s입니다. 1m/s = 3.6km/h입니다.',
      defaultFrom: 'kmh',
      defaultTo: 'ms',
      units: [
        { id: 'ms', name: '미터/초', sym: 'm/s', factor: 1 },
        { id: 'kmh', name: '킬로미터/시', sym: 'km/h', factor: 1 / 3.6 },
        { id: 'mph', name: '마일/시', sym: 'mph', factor: 0.44704 },
        { id: 'knot', name: '노트', sym: 'knot', factor: 1852 / 3600 }
      ]
    }
  ];

  /* ---------- 데이터 ---------- */
  function categoryById(id) {
    for (var i = 0; i < CATEGORIES.length; i++) {
      if (CATEGORIES[i].id === id) return CATEGORIES[i];
    }
    return null;
  }

  function normalizeDataBase(value) {
    return Number(value) === 1000 ? 1000 : 1024;
  }

  /* 데이터 카테고리는 2진/10진 선택에 따라 배수를 다시 계산합니다. */
  function unitsOf(categoryId, dataBase) {
    var cat = categoryById(categoryId);
    if (!cat) return [];
    if (!cat.data) return cat.units;
    var base = normalizeDataBase(dataBase);
    return cat.units.map(function (unit) {
      return { id: unit.id, name: unit.name, sym: unit.sym, factor: Math.pow(base, unit.power) };
    });
  }

  function unitById(units, id) {
    for (var i = 0; i < units.length; i++) {
      if (units[i].id === id) return units[i];
    }
    return null;
  }

  function toCelsius(value, unitId) {
    if (unitId === 'f') return (value - 32) * 5 / 9;
    if (unitId === 'k') return value - 273.15;
    return value;
  }

  function fromCelsius(celsius, unitId) {
    if (unitId === 'f') return celsius * 9 / 5 + 32;
    if (unitId === 'k') return celsius + 273.15;
    return celsius;
  }

  function convertTemperature(value, fromId, toId) {
    var valid = { c: 1, f: 1, k: 1 };
    if (!valid[fromId] || !valid[toId]) return NaN;
    return fromCelsius(toCelsius(value, fromId), toId);
  }

  function convert(categoryId, value, fromId, toId, dataBase) {
    var cat = categoryById(categoryId);
    if (!cat || !isFinite(value)) return NaN;
    if (cat.temperature) return convertTemperature(value, fromId, toId);
    var units = unitsOf(categoryId, dataBase);
    var from = unitById(units, fromId);
    var to = unitById(units, toId);
    if (!from || !to) return NaN;
    return value * from.factor / to.factor;
  }

  /* 같은 값을 카테고리의 모든 단위로 한 번에 보여 줍니다. */
  function convertAll(categoryId, value, fromId, dataBase) {
    var units = unitsOf(categoryId, dataBase);
    return units.map(function (unit) {
      return { id: unit.id, name: unit.name, sym: unit.sym, value: convert(categoryId, value, fromId, unit.id, dataBase) };
    });
  }

  /* ---------- 숫자 ---------- */
  function parseNumber(raw) {
    if (raw == null) return NaN;
    var text = String(raw)
      .replace(/,/g, '')
      .replace(/\s/g, '')
      .replace(/−/g, '-');
    if (text === '' || text === '-' || text === '.' || text === '-.') return NaN;
    var n = Number(text);
    return isFinite(n) ? n : NaN;
  }

  function groupThousands(text) {
    var negative = text.charAt(0) === '-';
    if (negative) text = text.slice(1);
    var parts = text.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (negative ? '-' : '') + parts.join('.');
  }

  function formatNumber(n) {
    if (!isFinite(n)) return '';
    if (n === 0) return '0';
    var abs = Math.abs(n);
    var text;
    if (abs >= 1e12 || abs < 1e-6) {
      text = n.toExponential(6)
        .replace(/(\.\d*?)0+e/, '$1e')
        .replace(/\.e/, 'e');
      return text;
    }
    text = String(parseFloat(n.toPrecision(10)));
    return groupThousands(text);
  }

  /* ---------- 화면 ---------- */
  var byId = function (id) { return document.getElementById(id); };
  var state = { category: 'length', from: 'm', to: 'cm', dataBase: 1024 };

  function currentUnits() { return unitsOf(state.category, state.dataBase); }

  function fillSelect(select, units) {
    if (!select) return;
    select.textContent = '';
    units.forEach(function (unit) {
      var option = document.createElement('option');
      option.value = unit.id;
      option.textContent = unit.name + ' (' + unit.sym + ')';
      select.appendChild(option);
    });
  }

  function updateChips() {
    var chips = document.querySelectorAll('[data-cat]');
    for (var i = 0; i < chips.length; i++) {
      var chip = chips[i];
      chip.setAttribute('aria-pressed', chip.getAttribute('data-cat') === state.category ? 'true' : 'false');
    }
  }

  function syncSelects() {
    var fromSelect = byId('fromUnit');
    var toSelect = byId('toUnit');
    fillSelect(fromSelect, currentUnits());
    fillSelect(toSelect, currentUnits());
    if (fromSelect) fromSelect.value = state.from;
    if (toSelect) toSelect.value = state.to;
    var baseWrap = byId('dataBaseWrap');
    var cat = categoryById(state.category);
    if (baseWrap) baseWrap.hidden = !(cat && cat.data);
    var baseSelect = byId('dataBase');
    if (baseSelect) baseSelect.value = String(state.dataBase);
  }

  function renderTable(value, units) {
    var body = byId('convTableBody');
    if (!body) return;
    body.textContent = '';
    units.forEach(function (unit) {
      var row = document.createElement('tr');
      if (unit.id === state.from) row.className = 'is-source';
      if (unit.id === state.to) row.className = (row.className ? row.className + ' ' : '') + 'is-target';
      var nameCell = document.createElement('th');
      nameCell.setAttribute('scope', 'row');
      nameCell.textContent = unit.name + ' (' + unit.sym + ')';
      var valueCell = document.createElement('td');
      valueCell.textContent = formatNumber(convert(state.category, value, state.from, unit.id, state.dataBase));
      row.appendChild(nameCell);
      row.appendChild(valueCell);
      body.appendChild(row);
    });
  }

  function render() {
    var cat = categoryById(state.category);
    var units = currentUnits();
    var fromUnit = unitById(units, state.from) || units[0];
    var toUnit = unitById(units, state.to) || units[1] || units[0];
    var note = byId('catNote');
    if (note && cat) note.textContent = cat.note;

    var raw = byId('convValue');
    var value = parseNumber(raw ? raw.value : '');
    var output = byId('convResult');
    if (!output) return;

    if (isNaN(value)) {
      output.classList.add('is-idle');
      output.textContent = '값을 입력하면 바로 변환됩니다';
      var emptyBody = byId('convTableBody');
      if (emptyBody) emptyBody.textContent = '';
      return;
    }

    var result = convert(state.category, value, fromUnit.id, toUnit.id, state.dataBase);
    output.classList.remove('is-idle');
    output.textContent = '';
    var main = document.createElement('span');
    main.className = 'strong';
    main.textContent = formatNumber(result) + ' ' + toUnit.sym;
    output.appendChild(main);
    var sub = document.createElement('span');
    sub.className = 'sub';
    sub.textContent = formatNumber(value) + ' ' + fromUnit.sym + ' = ' + formatNumber(result) + ' ' + toUnit.sym;
    output.appendChild(sub);
    renderTable(value, units);
  }

  function setCategory(categoryId) {
    var cat = categoryById(categoryId);
    if (!cat) return;
    state.category = cat.id;
    state.from = cat.defaultFrom;
    state.to = cat.defaultTo;
    updateChips();
    syncSelects();
    render();
  }

  function swapUnits() {
    var from = state.from;
    state.from = state.to;
    state.to = from;
    var fromSelect = byId('fromUnit');
    var toSelect = byId('toUnit');
    if (fromSelect) fromSelect.value = state.from;
    if (toSelect) toSelect.value = state.to;
    render();
  }

  /* ---------- 테마 ---------- */
  function setTheme(theme) {
    if (theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else if (theme === 'light') document.documentElement.setAttribute('data-theme', 'light');
    else document.documentElement.removeAttribute('data-theme');
    var toggle = byId('themeToggle');
    if (toggle) {
      var isDark = theme === 'dark';
      toggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      toggle.setAttribute('aria-label', isDark ? '라이트 모드로 전환' : '다크 모드로 전환');
    }
  }

  /* ---------- 초기화 ---------- */
  function init() {
    var chips = document.querySelectorAll('[data-cat]');
    for (var i = 0; i < chips.length; i++) {
      (function (chip) {
        chip.addEventListener('click', function () { setCategory(chip.getAttribute('data-cat')); });
      })(chips[i]);
    }

    var fromSelect = byId('fromUnit');
    var toSelect = byId('toUnit');
    var valueInput = byId('convValue');
    var swapBtn = byId('swapBtn');
    var baseSelect = byId('dataBase');
    var themeToggle = byId('themeToggle');

    if (fromSelect) fromSelect.addEventListener('change', function () { state.from = fromSelect.value; render(); });
    if (toSelect) toSelect.addEventListener('change', function () { state.to = toSelect.value; render(); });
    if (valueInput) valueInput.addEventListener('input', render);
    if (swapBtn) swapBtn.addEventListener('click', swapUnits);
    if (baseSelect) {
      baseSelect.addEventListener('change', function () {
        state.dataBase = normalizeDataBase(baseSelect.value);
        render();
      });
    }
    if (themeToggle) {
      themeToggle.addEventListener('click', function () {
        var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        setTheme(isDark ? 'light' : 'dark');
      });
    }

    var yearEl = byId('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    setCategory(state.category);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  /* 테스트용 노출 (화면에는 영향 없음) */
  window.UnitConverter = {
    categories: CATEGORIES,
    pyeongFactor: PYEONG,
    unitsOf: unitsOf,
    convert: convert,
    convertAll: convertAll,
    parseNumber: parseNumber,
    formatNumber: formatNumber,
    setCategory: setCategory,
    swapUnits: swapUnits,
    setTheme: setTheme,
    state: state
  };
})();
