// 生命靈數（畢達哥拉斯系統）計算引擎：自行實作，規則全部寫在這裡與 knowledge/rules/numerology-rules.json。
//
// 「畢達哥拉斯數字學」之名借用畢達哥拉斯。目前查到最早的英文文本是 Balliett 1908（The Philosophy of Numbers，US PD），
// 書中未給出古典出處；「此系統與歷史上的畢達哥拉斯無直接傳承」的學術出處尚待確認（docs/research/western-sources-notes.md）。
// 報告不得宣稱此系統源自古希臘。
//
// 預設規則的出處：
// - 元件縮減法：Balliett 1908 範例「January 17, 1872 → 1 + 8 + 9 = 18 = 9」。
// - 大師數 11、22：Balliett 1908「The unlimited numbers of freedom are 8, 9, 11; to these is added 22」。
//   33 在已讀文獻中未出現，為後來的慣例，只作為選項，不是預設。
//
// 姓名處理：
// - 只對拉丁字母計算。重音字母先去除變音符號（é→e），德文 ß→ss，æ→ae，ø→o 等。
// - 中文、日文、韓文、西里爾等非拉丁文字「不直接套用」字母表，回傳 unsupported-script。
//   使用者可另行提供羅馬拼音（例如護照拼音），報告須標示「依據某拼音系統，屬約定選擇」。
// - 字母 Y 的母音／子音判定各派不同，由 yRule 選項決定並記錄於結果。

export const ENGINE_VERSION = 'numerology-0.1.0';

export const LETTER_VALUES = Object.freeze(
  Object.fromEntries('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch, i) => [ch, (i % 9) + 1])),
);
const BASE_VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);
export const MASTER_NUMBERS = Object.freeze([11, 22]);
export const MASTER_NUMBERS_WITH_33 = Object.freeze([11, 22, 33]);

export const DEFAULT_OPTIONS = Object.freeze({
  /** 'component'：月、日、年各自縮減後相加再縮減（常見做法）；'digit-sum'：所有數字直接相加 */
  lifePathMethod: 'component',
  /** 縮減時保留的大師數 */
  masterNumbers: MASTER_NUMBERS,
  /** 各元件（月、日、年）縮減時是否保留大師數 */
  keepMastersInComponents: true,
  /** 'consonant'：Y 一律子音；'vowel'：Y 一律母音；'contextual'：Y 前後都不是母音時視為母音 */
  yRule: 'contextual',
  /** 個人年、個人月是否保留大師數 */
  keepMastersInPersonalCycles: false,
});

export function digitSum(n) {
  return String(Math.abs(n)).split('').reduce((a, d) => a + Number(d), 0);
}

/** 縮減到個位數，遇到 masters 中的數停止。回傳最終值與每一步。 */
export function reduce(n, masters = MASTER_NUMBERS) {
  const steps = [n];
  let cur = n;
  while (cur > 9 && !masters.includes(cur)) {
    cur = digitSum(cur);
    steps.push(cur);
  }
  return { value: cur, steps, is_master: masters.includes(cur) };
}

const toSingle = (n) => reduce(n, []).value;

/** 拉丁化名字；含非拉丁文字時回傳 null 與文字種類。 */
export function normalizeLatinName(name) {
  const special = { ß: 'ss', æ: 'ae', Æ: 'AE', œ: 'oe', Œ: 'OE', ø: 'o', Ø: 'O', đ: 'd', Đ: 'D', ł: 'l', Ł: 'L', þ: 'th', Þ: 'TH' };
  const replaced = [...name].map((c) => special[c] ?? c).join('');
  const stripped = replaced.normalize('NFD').replace(/\p{M}/gu, '');
  const nonLatin = [...stripped].filter((c) => /\p{L}/u.test(c) && !/[A-Za-z]/.test(c));
  if (nonLatin.length) {
    const scripts = new Set(nonLatin.map(detectScript));
    return { ok: false, scripts: [...scripts] };
  }
  return { ok: true, letters: stripped.toUpperCase().replace(/[^A-Z\s'-]/g, '') };
}

function detectScript(c) {
  if (/\p{Script=Han}/u.test(c)) return 'Han';
  if (/\p{Script=Hiragana}|\p{Script=Katakana}/u.test(c)) return 'Kana';
  if (/\p{Script=Hangul}/u.test(c)) return 'Hangul';
  if (/\p{Script=Cyrillic}/u.test(c)) return 'Cyrillic';
  if (/\p{Script=Greek}/u.test(c)) return 'Greek';
  if (/\p{Script=Arabic}/u.test(c)) return 'Arabic';
  if (/\p{Script=Hebrew}/u.test(c)) return 'Hebrew';
  if (/\p{Script=Thai}/u.test(c)) return 'Thai';
  return 'Other';
}

/** 逐字母分類為母音或子音（依 yRule）。 */
export function classifyLetters(latinUpper, yRule) {
  const out = [];
  for (const word of latinUpper.split(/[\s'-]+/).filter(Boolean)) {
    const chars = [...word];
    chars.forEach((ch, i) => {
      let vowel = BASE_VOWELS.has(ch);
      if (ch === 'Y') {
        if (yRule === 'vowel') vowel = true;
        else if (yRule === 'consonant') vowel = false;
        else {
          const prev = chars[i - 1];
          const next = chars[i + 1];
          vowel = !(prev && BASE_VOWELS.has(prev)) && !(next && BASE_VOWELS.has(next));
        }
      }
      out.push({ ch, value: LETTER_VALUES[ch], vowel });
    });
  }
  return out;
}

function nameNumbers(name, opts) {
  const n = normalizeLatinName(name);
  if (!n.ok) {
    return {
      status: 'unsupported-script',
      scripts: n.scripts,
      reason_zh_tw: '畢達哥拉斯字母表只適用拉丁字母；中文等非拉丁文字姓名不直接套用。可另提供羅馬拼音，並註明拼音系統。',
      reason_en: 'The Pythagorean letter table applies to Latin letters only. Provide a romanized name and its romanization system.',
    };
  }
  const letters = classifyLetters(n.letters, opts.yRule);
  if (!letters.length) return { status: 'empty-name' };
  const sum = (arr) => arr.reduce((a, l) => a + l.value, 0);
  const vowels = letters.filter((l) => l.vowel);
  const cons = letters.filter((l) => !l.vowel);
  return {
    status: 'ok',
    normalized: n.letters,
    y_rule: opts.yRule,
    expression: { raw_sum: sum(letters), ...reduce(sum(letters), opts.masterNumbers) },
    soul_urge: vowels.length ? { raw_sum: sum(vowels), ...reduce(sum(vowels), opts.masterNumbers) } : { status: 'no-vowels' },
    personality: cons.length ? { raw_sum: sum(cons), ...reduce(sum(cons), opts.masterNumbers) } : { status: 'no-consonants' },
  };
}

function lifePath(y, m, d, opts) {
  if (opts.lifePathMethod === 'digit-sum') {
    const total = digitSum(y) + digitSum(m) + digitSum(d);
    return { method: 'digit-sum', raw_sum: total, ...reduce(total, opts.masterNumbers) };
  }
  const keep = opts.keepMastersInComponents ? opts.masterNumbers : [];
  const cm = reduce(m, keep).value;
  const cd = reduce(d, keep).value;
  const cy = reduce(digitSum(y), keep).value;
  const total = cm + cd + cy;
  return { method: 'component', components: { month: cm, day: cd, year: cy }, raw_sum: total, ...reduce(total, opts.masterNumbers) };
}

/**
 * @param {object} input
 * @param {string} input.birthDate YYYY-MM-DD（公曆）
 * @param {string} [input.fullBirthName] 出生證明上的全名（拉丁字母）
 * @param {string} [input.romanizationSystem] 若姓名是由非拉丁文字轉寫，記錄所用拼音系統
 * @param {number} [input.referenceYear] 個人年
 * @param {number} [input.referenceMonth] 個人月（1–12）
 * @param {object} [options]
 */
export function computeNumerology(input, options = {}) {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.birthDate ?? '');
  if (!m) throw new Error('birthDate 必須是 YYYY-MM-DD');
  const [y, mo, d] = m.slice(1).map(Number);

  const lp = lifePath(y, mo, d, opts);
  const out = {
    engine: { name: ENGINE_VERSION },
    system: 'pythagorean',
    options: { ...opts, masterNumbers: [...opts.masterNumbers] },
    life_path: lp,
    birthday: { raw: d, ...reduce(d, opts.masterNumbers) },
  };

  if (input.fullBirthName) {
    const names = nameNumbers(input.fullBirthName, opts);
    out.name_numbers = { ...names, romanization_system: input.romanizationSystem ?? null };
    if (names.status === 'ok') {
      const mat = lp.value + names.expression.value;
      out.maturity = { raw_sum: mat, ...reduce(mat, opts.masterNumbers) };
    }
  } else {
    out.name_numbers = { status: 'not-provided' };
  }

  // 頂點與挑戰：元件一律縮到 1–9（不保留大師數，常見做法）
  const sm = toSingle(mo);
  const sd = toSingle(d);
  const sy = toSingle(digitSum(y));
  const p1 = reduce(sm + sd, opts.masterNumbers).value;
  const p2 = reduce(sd + sy, opts.masterNumbers).value;
  const p3 = reduce(toSingle(p1) + toSingle(p2), opts.masterNumbers).value;
  const p4 = reduce(sm + sy, opts.masterNumbers).value;
  const firstEnd = 36 - toSingle(lp.value);
  out.pinnacles = [
    { n: 1, value: p1, age_from: 0, age_to: firstEnd },
    { n: 2, value: p2, age_from: firstEnd + 1, age_to: firstEnd + 9 },
    { n: 3, value: p3, age_from: firstEnd + 10, age_to: firstEnd + 18 },
    { n: 4, value: p4, age_from: firstEnd + 19, age_to: null },
  ];
  out.pinnacles_rule = '第一頂點結束年齡 = 36 − 生命靈數（大師數先縮成個位）；其後每段 9 年。';
  const c1 = Math.abs(sm - sd);
  const c2 = Math.abs(sd - sy);
  out.challenges = [
    { n: 1, value: c1 }, { n: 2, value: c2 }, { n: 3, value: Math.abs(c1 - c2) }, { n: 4, value: Math.abs(sm - sy) },
  ];

  if (input.referenceYear) {
    const keep = opts.keepMastersInPersonalCycles ? opts.masterNumbers : [];
    const py = reduce(sm + sd + toSingle(digitSum(input.referenceYear)), keep);
    out.personal_year = { year: input.referenceYear, ...py };
    if (input.referenceMonth) {
      out.personal_month = { year: input.referenceYear, month: input.referenceMonth, ...reduce(toSingle(py.value) + input.referenceMonth, keep) };
    }
  }
  return out;
}
