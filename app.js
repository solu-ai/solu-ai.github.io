// 知己 SOLU 前端：雙語切換與生命靈數流程。四面鏡子頁另見 explore.js（監聽 solu:lang 事件）。
(() => {
  'use strict';

  const EN = {
    'hero.eyebrow': 'Soul + You',
    'hero.title': 'The most important relationship in your life<br>is the one with <em>yourself</em>.',
    'hero.tagline': 'Know yourself · Understand yourself · Become yourself',
    'hero.cta': 'Start free · Four Mirrors', 'hero.cta2': 'Just my Life Path',
    'hero.more': 'About SOLU',
    'systems.eyebrow': 'Four Lenses',
    'systems.title': 'Four ways of seeing yourself',
    'systems.lede': 'Each system is calculated by independent software. You decide which descriptions feel like you.',
    'sys.num.tag': 'Numerology', 'sys.num.name': 'Numerology', 'sys.num.desc': 'Growth & direction: numbers drawn from your birth date and name, about your rhythm and direction of growth.',
    'sys.bazi.tag': 'BaZi', 'sys.bazi.name': 'BaZi · Four Pillars', 'sys.bazi.desc': 'Gifts & traits: the stems and branches of your birth moment, about your innate traits and the flow of five elements.',
    'sys.ziwei.tag': 'Zi Wei Dou Shu', 'sys.ziwei.name': 'Zi Wei Dou Shu', 'sys.ziwei.desc': 'Life areas: twelve palaces and their stars, about work, relationships, money and other areas of life.',
    'sys.astro.tag': 'Astrology', 'sys.astro.name': 'Western Astrology', 'sys.astro.desc': 'Inner world & emotions: planetary positions at your birth, about your inner needs and emotional patterns.',
    'facet.bazi': 'BaZi', 'facet.bazi.d': 'Gifts & traits', 'facet.ziwei': 'Zi Wei', 'facet.ziwei.d': 'Life areas',
    'facet.astro': 'Astrology', 'facet.astro.d': 'Inner world', 'facet.num': 'Numerology', 'facet.num.d': 'Growth & direction',
    'facets.aria': 'Four facets of SOLU: BaZi for gifts and traits, Zi Wei Dou Shu for life areas, Western astrology for inner world and emotions, numerology for growth and direction',
    'x.start.aria': 'Start entering your birth details',
    'facets.down': 'Read about the four facets',
    'pr.eyebrow': 'Our Promise', 'pr.title': 'What SOLU promises',
    'pr.1.t': 'No fear, no fatalism', 'pr.1.d': 'Traditional systems offer symbols and questions, not verdicts about your future.',
    'pr.2.t': 'Charts are calculated, not guessed', 'pr.2.d': 'AI never calculates your chart. Where something is uncertain, we tell you.',
    'pr.3.t': "Don't know your birth time? That's fine", 'pr.3.d': "We never assume a time for you. We only show what can be known.",
    'pr.4.t': 'Your data stays yours', 'pr.4.d': 'Your journal and reflections are never used to train models without your consent.',
    'ft.1': 'Self-discovery', 'ft.2': 'Reflection', 'ft.3': 'Growth',
    'ft.note': 'SOLU offers symbolic tools for self-reflection. It is not scientific prediction and does not replace medical or psychological care.',
    'n.intro.eyebrow': 'Life Path', 'n.intro.title': 'Begin with a single number',
    'n.intro.lede': 'Your Life Path only needs your birthday. Treat it as a mirror: notice what feels like you, and what does not.',
    'n.start': 'Begin', 'n.privacy': 'What you enter is used only for this calculation and is not stored.',
    'n.back': 'Back', 'n.next': 'Next',
    'n.date.title': 'When is your birthday?', 'n.date.hint': 'Use the Gregorian date on your official documents.',
    'n.year': 'Year', 'n.month': 'Month', 'n.day': 'Day', 'n.year.ph': 'Year', 'n.month.ph': 'Month', 'n.day.ph': 'Day',
    'n.name.title': 'Would you like to add your name?', 'n.name.hint': 'Your name adds three more numbers. You can skip this.',
    'n.name.skip': 'Just my birthday for now', 'n.name.add': 'Add my name in Latin letters', 'n.name.label': 'Name',
    'n.name.note': 'This letter table only works with Latin letters. For a Chinese name, use your passport or usual romanization.',
    'n.see': 'Show my numbers',
    'n.r.eyebrow': 'Your Life Path', 'n.r.label': 'Life Path', 'n.r.master': 'Master number: not reduced further',
    'n.r.how': "How it's counted", 'n.r.how.t': 'How it is calculated',
    'n.r.how.note': 'Month, day and year are each reduced, then added. 11 and 22 are kept as they are.',
    'n.r.more': 'More numbers', 'n.r.more.t': 'Your other numbers',
    'n.r.meaning': 'Meaning', 'n.r.meaning.t': 'What this number may mean',
    'n.r.meaning.d': "SOLU's editors are still writing and reviewing these interpretations. They will appear here once approved. We would rather not describe you with unreviewed text.",
    'n.q.eyebrow': 'Reflect', 'n.q.title': 'Three questions for yourself',
    'n.q.lede': 'No one else will read this. Your words stay on this screen and are never sent or saved.',
    'n.q.1': 'When did you last feel, "this is so me"?',
    'n.q.2': 'What would you love to start, but keep waiting until you feel "ready"?',
    'n.q.3': 'If tomorrow you trusted yourself a little more, what is one small thing you would do first?',
    'n.q.a1': 'Answer 1', 'n.q.a2': 'Answer 2', 'n.q.a3': 'Answer 3',
    'n.s.eyebrow': 'Share', 'n.s.title': 'Your trait card', 'n.s.aria': 'Share card preview',
    'n.again': 'Calculate again', 'n.home': 'Back to home',
    'n.disclaimer': 'Numerology is a symbolic tool for self-reflection. It is not a scientifically validated personality test and does not predict the future. Although it borrows the name of Pythagoras, the earliest English book we found describing this method was published in 1908.',
    'o.birthday': 'Birthday number', 'o.personalYear': 'Personal year', 'o.expression': 'Expression', 'o.soul': 'Soul urge', 'o.personality': 'Personality',
    'o.unsupported': 'Name numbers use Latin letters only. Try the romanized spelling of your name.',
    'x.eyebrow': 'Four Mirrors', 'x.title': 'Four mirrors, East and West',
    'x.lede': 'Enter your birth details. All four charts are drawn together to show where Eastern and Western systems point to the same you, and which kinds of work you might try.',
    'x.f.date': 'Date of birth (Gregorian)', 'x.f.time': 'Time of birth (local clock time)', 'x.f.hour': 'Hour', 'x.f.minute': 'Minute',
    'x.f.hour.ph': 'Hour 0–23', 'x.f.minute.ph': 'Min', 'x.f.unknown': "I don't know my birth time",
    'x.f.time.hint': "That's fine. We never assume a time for you; we only show what can be known.",
    'x.f.window': 'The BaZi day pillar changes at 11 pm. Do you know whether you were born before 11 pm?',
    'x.f.before23': 'Before 11 pm', 'x.f.after23': 'After 11 pm', 'x.f.nowindow': 'Not sure',
    'x.f.place': 'Place of birth', 'x.f.tz': 'Time zone', 'x.f.lat': 'Latitude (north +)', 'x.f.lon': 'Longitude (east +)',
    'x.f.place.hint': 'Used for the time zone and coordinates. The Ascendant and houses need it.',
    'x.f.gender': 'Gender (optional)', 'x.f.female': 'Female', 'x.f.male': 'Male', 'x.f.nogender': 'Prefer not to say',
    'x.f.gender.hint': 'Traditionally, the direction of BaZi luck cycles and Zi Wei decades depends on gender. You can skip this, but the Zi Wei chart cannot be drawn without it.',
    'x.f.name': 'Full birth name in Latin letters (optional)', 'x.f.name.hint': 'Used for the numerology Expression number. For a Chinese name, use your passport or usual romanization.',
    'x.f.ambiguous': 'This clock time happened twice locally because daylight saving ended. Which one were you born in?',
    'x.f.earlier': 'The first (daylight time)', 'x.f.later': 'The second (standard time)',
    'x.submit': 'See me in four mirrors', 'x.privacy': 'Everything is calculated in your browser. Nothing you enter is sent to any server.',
    'e.date': 'Please enter a real date between 1900 and today.', 'e.choice': 'Please choose one option.', 'e.name': 'Please enter a name, or choose to skip.', 'e.server': 'Something went wrong. Please try again.',
  };
  const ZH = {
    'o.birthday': '生日數', 'o.personalYear': '個人年', 'o.expression': '表達數', 'o.soul': '靈魂渴望數', 'o.personality': '人格數',
    'o.unsupported': '名字數只適用英文字母，可以改填名字的拼音。',
    'e.date': '請輸入 1900 年到今天之間的有效日期。', 'e.choice': '請選擇一個選項。', 'e.name': '請輸入名字，或選擇先只看生日。', 'e.server': '暫時無法計算，請稍後再試。',
  };

  // ───────── i18n ─────────
  const originals = new Map();
  let lang = localStorage.getItem('solu-lang') === 'en' ? 'en' : 'zh';
  const t = (key) => (lang === 'en' ? EN[key] : ZH[key] ?? originals.get(key)) ?? key;

  function applyLang() {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-Hant-TW';
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.dataset.i18n;
      if (!originals.has(k)) originals.set(k, el.textContent);
      el.textContent = lang === 'en' ? EN[k] ?? originals.get(k) : originals.get(k);
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const k = el.dataset.i18nHtml;
      if (!originals.has(k)) originals.set(k, el.innerHTML);
      el.innerHTML = lang === 'en' ? EN[k] ?? originals.get(k) : originals.get(k); // 字串皆為本檔常數
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const k = el.dataset.i18nPlaceholder;
      if (!originals.has(k)) originals.set(k, el.placeholder);
      el.placeholder = lang === 'en' ? EN[k] ?? originals.get(k) : originals.get(k);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const k = el.dataset.i18nAria;
      if (!originals.has(k)) originals.set(k, el.getAttribute('aria-label'));
      el.setAttribute('aria-label', lang === 'en' ? EN[k] ?? originals.get(k) : originals.get(k));
    });
    document.querySelectorAll('[data-lang-toggle]').forEach((b) => { b.textContent = lang === 'en' ? '中文' : 'EN'; });
    if (lastResult) renderResult(lastResult);
    document.dispatchEvent(new CustomEvent('solu:lang', { detail: lang }));
  }
  document.querySelectorAll('[data-lang-toggle]').forEach((b) => b.addEventListener('click', () => {
    lang = lang === 'en' ? 'zh' : 'en';
    localStorage.setItem('solu-lang', lang);
    applyLang();
  }));

  // ───────── 生命靈數流程 ─────────
  let lastResult = null;
  if (document.body.dataset.page !== 'numerology') { applyLang(); return; }

  const steps = [...document.querySelectorAll('[data-step]')];
  const bar = document.querySelector('[data-progress]');
  const PROGRESS = [0, 34, 68, 100];
  let current = 0;
  let birthDate = null;
  let nameChoice = null;

  function go(i) {
    steps[current].classList.remove('is-active');
    current = i;
    steps[i].classList.add('is-active');
    bar.style.width = `${PROGRESS[i]}%`;
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    const focusable = steps[i].querySelector('input, .choice, h1, h2');
    if (focusable) focusable.focus({ preventScroll: true });
  }
  document.querySelectorAll('[data-next]').forEach((b) => b.addEventListener('click', () => go(current + 1)));
  document.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', () => go(current - 1)));

  // 生日：數字欄位自動跳下一格
  const y = document.getElementById('y');
  const m = document.getElementById('m');
  const d = document.getElementById('d');
  [[y, 4, m], [m, 2, d]].forEach(([el, len, next]) => el.addEventListener('input', () => {
    el.value = el.value.replace(/\D/g, '');
    if (el.value.length >= len) next.focus();
  }));
  d.addEventListener('input', () => { d.value = d.value.replace(/\D/g, ''); });

  document.querySelector('[data-form="date"]').addEventListener('submit', (e) => {
    e.preventDefault();
    const err = document.querySelector('[data-error="date"]');
    const yy = Number(y.value); const mm = Number(m.value); const dd = Number(d.value);
    const dt = new Date(Date.UTC(yy, mm - 1, dd));
    const valid = yy >= 1900 && dt.getUTCFullYear() === yy && dt.getUTCMonth() === mm - 1 && dt.getUTCDate() === dd && dt <= new Date();
    if (!valid) { err.textContent = t('e.date'); return; }
    err.textContent = '';
    birthDate = `${yy}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
    go(2);
  });

  const submit = document.querySelector('[data-submit]');
  const reveal = document.querySelector('[data-reveal="name"]');
  const nameInput = document.getElementById('fullname');
  document.querySelectorAll('[data-choice]').forEach((btn) => btn.addEventListener('click', () => {
    document.querySelectorAll('[data-choice]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    nameChoice = btn.dataset.choice;
    reveal.classList.toggle('is-open', nameChoice === 'name');
    submit.disabled = false;
    if (nameChoice === 'name') nameInput.focus();
  }));

  document.querySelector('[data-form="name"]').addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = document.querySelector('[data-error="name"]');
    if (!nameChoice) { err.textContent = t('e.choice'); return; }
    const name = nameChoice === 'name' ? nameInput.value.trim() : '';
    if (nameChoice === 'name' && !name) { err.textContent = t('e.name'); return; }
    err.textContent = '';
    submit.disabled = true;
    try {
      lastResult = await calculate(birthDate, name);
      renderResult(lastResult);
      go(3);
    } catch {
      err.textContent = t('e.server');
    } finally {
      submit.disabled = false;
    }
  });

  document.querySelector('[data-restart]').addEventListener('click', () => {
    lastResult = null;
    document.querySelectorAll('textarea').forEach((x) => { x.value = ''; });
    go(1);
  });

  // 靜態網站（GitHub Pages）沒有伺服器：改在瀏覽器以同一個引擎計算，輸入不會離開使用者的裝置。
  // 有伺服器時（node web/server.mjs）呼叫 /api/numerology。
  const STATIC = document.documentElement.dataset.mode === 'static';
  async function calculate(date, fullName) {
    if (STATIC) {
      const { computeNumerology } = await import('./engine/numerology.mjs');
      const now = new Date();
      const r = computeNumerology({ birthDate: date, fullBirthName: fullName || undefined, referenceYear: now.getFullYear(), referenceMonth: now.getMonth() + 1 });
      return { life_path: r.life_path, birthday: r.birthday, name_numbers: r.name_numbers, personal_year: r.personal_year };
    }
    const res = await fetch('/api/numerology', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ birthDate: date, name: fullName }) });
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  }

  function el(tag, text, cls) {
    const n = document.createElement(tag);
    if (text != null) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }

  function renderResult(r) {
    document.querySelectorAll('[data-out="lp"]').forEach((n) => { n.textContent = r.life_path.value; });
    document.querySelector('[data-out="master-badge"]').hidden = !r.life_path.is_master;

    // 計算過程：月 + 日 + 年 = 總和 → 結果（以 DOM 組成，不插入 HTML 字串）
    const calc = document.querySelector('[data-out="calc"]');
    calc.replaceChildren();
    const [yy, mm, dd] = birthDate.split('-');
    const c = r.life_path.components;
    const part = (label, raw, val) => {
      const s = el('span');
      s.append(`${label} ${Number(raw)}`);
      if (Number(raw) !== val) s.append(' → ', el('b', String(val)));
      return s;
    };
    calc.append(
      part(lang === 'en' ? 'M' : '月', mm, c.month), ' + ',
      part(lang === 'en' ? 'D' : '日', dd, c.day), ' + ',
      part(lang === 'en' ? 'Y' : '年', yy, c.year), el('br'),
      `= ${r.life_path.steps.join(' → ')}`,
    );

    const dl = document.querySelector('[data-out="others"]');
    dl.replaceChildren();
    const row = (k, v) => { const w = el('div', null, 'kv'); w.append(el('dt', t(k)), el('dd', String(v))); dl.append(w); };
    row('o.birthday', r.birthday.value);
    if (r.personal_year) row('o.personalYear', `${r.personal_year.value}`);
    if (r.name_numbers?.status === 'ok') {
      row('o.expression', r.name_numbers.expression.value);
      if (r.name_numbers.soul_urge.value) row('o.soul', r.name_numbers.soul_urge.value);
      if (r.name_numbers.personality.value) row('o.personality', r.name_numbers.personality.value);
    } else if (r.name_numbers?.status === 'unsupported-script') {
      dl.append(el('p', t('o.unsupported'), 'small'));
    }
  }

  applyLang();
})();
