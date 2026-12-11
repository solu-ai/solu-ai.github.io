// 知己 SOLU：東西方四面鏡子（八字、紫微斗數、西洋星盤、生命靈數＋跨系統對照）
// 所有排盤都在瀏覽器執行（engine/solu-engines.js 由 esbuild 打包 engines/*），輸入不會送出。
// 畫面以 DOM 節點組成，不插入 HTML 字串。

const ENGINE_URL = './engine/solu-engines.js';
let lang = localStorage.getItem('solu-lang') === 'en' ? 'en' : 'zh';
let E = null;       // 引擎模組
let state = null;   // { input, birth, charts, errors, profile }

// ───────── 文字 ─────────
const T = {
  zh: {
    manual: '其他地點（手動輸入時區與經緯度）',
    'g.tw': '台灣', 'g.cn': '港澳與中國大陸', 'g.asia': '亞洲', 'g.oc': '大洋洲', 'g.eu': '歐洲', 'g.am': '美洲',
    'e.date': '請輸入 1900 年到今天之間的有效日期。', 'e.time': '請輸入 0–23 時、0–59 分，或選擇「我不知道出生時間」。',
    'e.place': '請選擇出生地點。', 'e.coord': '請填寫時區，以及有效的緯度（−90～90）和經度（−180～180）。',
    'e.ambiguous': '請在上方選擇你出生在重複時段的哪一次。', 'e.nonexistent': '這個時間在當地因為夏令時間開始而被跳過，實際上不存在。請確認出生證明上的時間。',
    'e.engine': '排盤引擎載入失敗，請重新整理頁面再試一次。', 'e.other': '無法計算這筆資料：',
    coreCount: (n, of) => `${n}/${of} 套系統${n >= 2 ? '一致' : '提到'}`, coreSub: '你的核心天賦',
    cNum: (v) => `數字 ${v}`, cDm: (z, el) => `日主 ${z}${el}`, cPalace: (x) => `命宮 ${x}`, cSun: (x) => `太陽 ${x}`, cMoon: (x) => `月亮 ${x}`,
    cPending: '待定', cNeedTime: '需要出生時間', cNeedGender: '需要性別', cBorrowed: '（借遷移宮）',
    fitHead: (f) => `從「${f}」來看，你偏向`,
    workEyebrow: 'Work Compass', workTitle: '你的工作方向', workLede: '把共鳴最強的兩個主題放在一起看，會比單看一個更具體。',
    pairTag: '你的組合', tryJobs: '可以試試的工作', envTitle: '適合你的工作環境', stepsTitle: '這個月就能做的三件小事',
    jobsNote: '這些是可以嘗試的方向，不是唯一答案。真正適不適合，做做看最準。',
    jobsTitle: '適合的工作', growthTitle: '成長提醒',
    eyebrow: 'Four Mirrors', topLabel: (n) => `${n} 套系統共鳴`, noTop: '各有側重',
    heading: '東西方系統在哪裡遇見同一個你', used: (s) => `這次參與對照：${s}`,
    draftTitle: '關於這份解讀', draft: '排盤數據由程式計算，可以拿去和其他軟體對照。主題與解讀文字是 AI 草稿（Claude 為知己撰寫），依各系統通行的象徵聯想用自己的話寫成，不是古籍引文，也尚未經命理或心理專業審核。跨系統相同不代表科學證明，只是值得你留意的線索。',
    resEyebrow: 'Resonance', resTitle: '共鳴主題', resLede: '兩套以上系統都提到的面向。',
    resNone: '這次四套系統沒有明顯交集。這本身也是一種資訊：你可能是很多面向的人。可以看看下面各系統怎麼說，挑出你覺得像你的部分。',
    directions: '可以探索的方向', ask: '問問自己',
    singleEyebrow: 'Another Angle', singleTitle: '另一個角度', singleLede: '只有一套系統特別提到的面向。不同系統看見不同的你，這很正常。',
    onlyBy: (s) => `只有${s}提到`,
    quiet: (s) => `這次比較少被提到的面向：${s}。少被提到不代表你沒有，只是這幾個位置沒有特別強調。`,
    needsTitle: '需要出生時間才能確定的部分', needsLede: '這些項目會隨出生時刻改變。我們沒有替你假設時間，所以它們沒有列入上面的對照。',
    sysEyebrow: 'Four Systems', sysTitle: '你的四種盤',
    raw: '完整排盤資料（對照驗證用）', notCounted: '這套系統這次沒有可以列入對照的項目。',
    verifyEyebrow: 'Verify', verifyTitle: '想要對照驗證？',
    verifyLede: '你可以把上面的排盤資料拿去和其他排盤軟體或老師的結果比對。不同軟體的流派設定不同時，結果可能不一樣，以下是我們用的設定：',
    birthLine: (b) => `出生時刻：${b.date} ${b.timeKnown ? b.time.slice(0, 5) : '（時間未知）'}　${b.timezone}　UTC${fmtOffset(b.offsetMinutes)}${b.isDst ? '（夏令時間）' : ''}${b.utc ? `　＝ ${b.utc.replace('T', ' ').replace('Z', ' UTC')}` : ''}`,
    set: {
      bazi: (r) => `八字：lunar-javascript ${r.engine.library_version}；年柱、月柱以節氣交接（東八區時間）判斷；23:00 後的晚子時算隔天；使用當地鐘錶時間，未換算真太陽時。`,
      ziwei: (r) => `紫微斗數：iztro ${r.engine.library_version}；${r.profile.zh_tw}；以當地鐘錶時間取時辰。`,
      astro: (r) => `西洋星盤：@zodiacs/engine ${r.engine.library_version}，星曆 ${r.ephemeris.name} ${r.ephemeris.version}；回歸黃道；宮位制 ${r.house_system_used ?? r.house_system_requested}。`,
      num: () => '生命靈數：月、日、年各自縮減後相加；11、22 保留不縮減；名字用畢達哥拉斯字母表（Y 依前後字母判斷母音或子音）。',
    },
    uncTitle: '程式偵測到的不確定之處', warnTitle: '提醒',
    again: '重新輸入', home: '回到首頁',
    disclaimer: '四套系統都是象徵性的自我探索工具，不是科學驗證的人格測驗，也不預測未來。這裡的「適合方向」是邀請你嘗試與反思，不是對你能力或命運的判定，也不能取代醫療、心理或職涯專業協助。',
    unavailable: '無法排出', error: '計算時發生錯誤',
    // 八字
    pillar: { year: '年柱', month: '月柱', day: '日柱', hour: '時柱' },
    tenGod: '十神', stem: '天干', branch: '地支', hidden: '藏干', stage: '十二長生', dayMaster: '日主',
    naYin: '納音', elements: '五行表面個數', luck: '大運', luckStart: (s) => `約 ${s.years} 歲 ${s.months} 個月起運（${s.start_solar_date}）`,
    relations: '干支關係', candidates: '可能值',
    el: { wood: '木', fire: '火', earth: '土', metal: '金', water: '水' },
    // 紫微
    zLunar: '農曆', zGanzhi: '四柱干支', zClass: '五行局', zSoul: '命主', zBody: '身主', zHour: '時辰', zBodyPalace: '身宮', zSihua: '生年四化星',
    // 星盤
    aBody: '星體', aSign: '星座', aDeg: '度數', aHouse: '宮位', aRetro: '逆行', aAngles: '上升／天頂', aAspects: '主要相位', aRange: '當天範圍',
    asc: '上升', mc: '天頂',
    // 數字
    nLP: '生命靈數', nBirthday: '生日數', nPY: '個人年', nExp: '表達數', nSoul: '靈魂渴望數', nPers: '人格數', nSteps: '計算',
    nUnsupported: '名字數只適用英文字母，可以改填拼音。',
  },
  en: {
    manual: 'Somewhere else (enter time zone and coordinates)',
    'g.tw': 'Taiwan', 'g.cn': 'Hong Kong, Macau & mainland China', 'g.asia': 'Asia', 'g.oc': 'Oceania', 'g.eu': 'Europe', 'g.am': 'Americas',
    'e.date': 'Please enter a real date between 1900 and today.', 'e.time': 'Please enter hour 0–23 and minute 0–59, or choose "I don\'t know my birth time".',
    'e.place': 'Please choose your place of birth.', 'e.coord': 'Please enter a time zone and valid latitude (−90 to 90) and longitude (−180 to 180).',
    'e.ambiguous': 'Please choose above which of the repeated hours you were born in.', 'e.nonexistent': 'That clock time was skipped locally when daylight saving began, so it never existed. Please check the time on your birth record.',
    'e.engine': 'The chart engine failed to load. Please refresh and try again.', 'e.other': 'Could not calculate this input: ',
    coreCount: (n, of) => (n >= 2 ? `${n}/${of} systems agree` : `${n}/${of} system mentions this`), coreSub: 'Your core gift',
    cNum: (v) => `Number ${v}`, cDm: (z, el) => `Day Master ${z} ${el}`, cPalace: (x) => `Life palace ${x}`, cSun: (x) => `Sun ${x}`, cMoon: (x) => `Moon ${x}`,
    cPending: 'Pending', cNeedTime: 'Needs birth time', cNeedGender: 'Needs gender', cBorrowed: '(borrowed)',
    fitHead: (f) => `Through ${f.toLowerCase()}, you lean towards`,
    workEyebrow: 'Work Compass', workTitle: 'Your work directions', workLede: 'Reading your two strongest themes together is more specific than either alone.',
    pairTag: 'Your combination', tryJobs: 'Jobs worth trying', envTitle: 'Where you may work best', stepsTitle: 'Three small things to try this month',
    jobsNote: 'These are directions to try, not the only answers. Trying is the best way to find out what fits.',
    jobsTitle: 'Jobs that may fit', growthTitle: 'Growth note',
    eyebrow: 'Four Mirrors', topLabel: (n) => `${n} systems agree`, noTop: 'Many sides',
    heading: 'Where East and West meet the same you', used: (s) => `Systems compared this time: ${s}`,
    draftTitle: 'About these readings', draft: 'Chart data is calculated by software and can be checked against other tools. Themes and descriptions are AI drafts written by Claude for SOLU, in our own words from commonly shared symbolism. They are not classical quotations and have not yet been reviewed by practitioners or psychologists. Agreement across systems is not scientific proof, only a clue worth noticing.',
    resEyebrow: 'Resonance', resTitle: 'Shared themes', resLede: 'Themes mentioned by two or more systems.',
    resNone: 'This time the four systems do not clearly overlap. That is information too: you may be someone with many sides. Read what each system says below and keep what feels like you.',
    directions: 'Directions to explore', ask: 'Ask yourself',
    singleEyebrow: 'Another Angle', singleTitle: 'Another angle', singleLede: 'Themes only one system highlights. Different systems seeing different sides of you is normal.',
    onlyBy: (s) => `Only ${s}`,
    quiet: (s) => `Less mentioned this time: ${s}. That does not mean you lack them; these particular placements just do not emphasise them.`,
    needsTitle: 'What needs a birth time', needsLede: 'These depend on the exact moment of birth. We did not assume a time for you, so they are left out of the comparison above.',
    sysEyebrow: 'Four Systems', sysTitle: 'Your four charts',
    raw: 'Full chart data (for checking)', notCounted: 'Nothing from this system could be included in the comparison this time.',
    verifyEyebrow: 'Verify', verifyTitle: 'Want to check the charts?',
    verifyLede: 'You can compare the chart data above with other software or a practitioner. Results can differ when settings differ; these are ours:',
    birthLine: (b) => `Birth moment: ${b.date} ${b.timeKnown ? b.time.slice(0, 5) : '(time unknown)'}  ${b.timezone}  UTC${fmtOffset(b.offsetMinutes)}${b.isDst ? ' (daylight saving)' : ''}${b.utc ? `  = ${b.utc.replace('T', ' ').replace('Z', ' UTC')}` : ''}`,
    set: {
      bazi: (r) => `BaZi: lunar-javascript ${r.engine.library_version}; year and month pillars change at the solar terms (UTC+8); births after 23:00 count as the next day (late Zi hour); local clock time, no true-solar-time correction.`,
      ziwei: (r) => `Zi Wei Dou Shu: iztro ${r.engine.library_version}; San He school (iztro default settings); hour taken from local clock time.`,
      astro: (r) => `Astrology: @zodiacs/engine ${r.engine.library_version}, ephemeris ${r.ephemeris.name} ${r.ephemeris.version}; tropical zodiac; ${r.house_system_used ?? r.house_system_requested} houses.`,
      num: () => 'Numerology: month, day and year reduced separately, then added; 11 and 22 kept; Pythagorean letter table (Y as vowel or consonant by context).',
    },
    uncTitle: 'Uncertainties the software found', warnTitle: 'Notes',
    again: 'Start over', home: 'Back to home',
    disclaimer: 'All four systems are symbolic tools for self-reflection. They are not scientifically validated personality tests and do not predict the future. The "directions" here invite you to try and reflect; they are not verdicts on your abilities or fate, and do not replace medical, psychological or career advice.',
    unavailable: 'Not available', error: 'Calculation error',
    pillar: { year: 'Year', month: 'Month', day: 'Day', hour: 'Hour' },
    tenGod: 'Ten God', stem: 'Stem', branch: 'Branch', hidden: 'Hidden stems', stage: 'Life stage', dayMaster: 'Day Master',
    naYin: 'Na Yin', elements: 'Surface element count', luck: 'Luck cycles', luckStart: (s) => `Starts at about ${s.years} y ${s.months} m (${s.start_solar_date})`,
    relations: 'Stem/branch relations', candidates: 'Possible values',
    el: { wood: 'Wood', fire: 'Fire', earth: 'Earth', metal: 'Metal', water: 'Water' },
    zLunar: 'Lunar date', zGanzhi: 'Four pillars', zClass: 'Element class', zSoul: 'Soul star', zBody: 'Body star', zHour: 'Hour branch', zBodyPalace: 'Body', zSihua: 'Year-stem transformation stars',
    aBody: 'Body', aSign: 'Sign', aDeg: 'Degree', aHouse: 'House', aRetro: 'Rx', aAngles: 'Ascendant / Midheaven', aAspects: 'Major aspects', aRange: 'Range that day',
    asc: 'Asc', mc: 'MC',
    nLP: 'Life Path', nBirthday: 'Birthday', nPY: 'Personal year', nExp: 'Expression', nSoul: 'Soul urge', nPers: 'Personality', nSteps: 'Steps',
    nUnsupported: 'Name numbers use Latin letters only. Try a romanized spelling.',
  },
};
const tr = (k) => T[lang][k] ?? T.zh[k] ?? k;

const BODY_ZH = { Sun: '太陽', Moon: '月亮', Mercury: '水星', Venus: '金星', Mars: '火星', Jupiter: '木星', Saturn: '土星', Uranus: '天王星', Neptune: '海王星', Pluto: '冥王星', Chiron: '凱龍星', 'North Node': '北交點', 'South Node': '南交點' };
const ASPECT = { conjunction: ['合相', 'conjunction'], opposition: ['對分相', 'opposition'], square: ['四分相', 'square'], trine: ['三分相', 'trine'], sextile: ['六分相', 'sextile'] };
const RELATION_ZH = {
  'stem-combination': '天干五合', 'stem-clash': '天干相沖', 'branch-six-combination': '地支六合', 'branch-clash': '地支六沖',
  'branch-three-harmony': '地支三合', 'branch-half-harmony': '地支半合', 'branch-directional': '地支三會', 'branch-harm': '地支六害',
  'branch-punishment': '地支相刑', 'branch-self-punishment': '地支自刑', 'branch-destruction': '地支相破',
};
const FACET = { bazi: ['看天賦與特質', 'Gifts & traits'], ziwei: ['看人生領域', 'Life areas'], astrology: ['看內在與情緒', 'Inner world & emotions'], numerology: ['看成長與方向', 'Growth & direction'] };
const WARN_EN = { 'pre-1970-tz-data': 'Before 1970, IANA time zone and daylight-saving data is only guaranteed for major cities. Please check what clock time was actually used where you were born.' };
const PALACE_ORDER = ['命宮', '兄弟', '夫妻', '子女', '財帛', '疾厄', '遷移', '僕役', '官祿', '田宅', '福德', '父母'];

// ───────── 出生地 ─────────
const CITIES = [
  ['tw', 'taipei', '台北', 'Taipei', 'Asia/Taipei', 25.033, 121.565], ['tw', 'newtaipei', '新北', 'New Taipei', 'Asia/Taipei', 25.012, 121.465],
  ['tw', 'keelung', '基隆', 'Keelung', 'Asia/Taipei', 25.128, 121.742], ['tw', 'taoyuan', '桃園', 'Taoyuan', 'Asia/Taipei', 24.993, 121.301],
  ['tw', 'hsinchu', '新竹', 'Hsinchu', 'Asia/Taipei', 24.804, 120.971], ['tw', 'taichung', '台中', 'Taichung', 'Asia/Taipei', 24.148, 120.674],
  ['tw', 'chiayi', '嘉義', 'Chiayi', 'Asia/Taipei', 23.480, 120.449], ['tw', 'tainan', '台南', 'Tainan', 'Asia/Taipei', 22.999, 120.227],
  ['tw', 'kaohsiung', '高雄', 'Kaohsiung', 'Asia/Taipei', 22.627, 120.301], ['tw', 'pingtung', '屏東', 'Pingtung', 'Asia/Taipei', 22.669, 120.488],
  ['tw', 'yilan', '宜蘭', 'Yilan', 'Asia/Taipei', 24.757, 121.753], ['tw', 'hualien', '花蓮', 'Hualien', 'Asia/Taipei', 23.977, 121.604],
  ['tw', 'taitung', '台東', 'Taitung', 'Asia/Taipei', 22.756, 121.144],
  ['cn', 'hongkong', '香港', 'Hong Kong', 'Asia/Hong_Kong', 22.319, 114.169], ['cn', 'macau', '澳門', 'Macau', 'Asia/Macau', 22.199, 113.544],
  ['cn', 'beijing', '北京', 'Beijing', 'Asia/Shanghai', 39.904, 116.407], ['cn', 'shanghai', '上海', 'Shanghai', 'Asia/Shanghai', 31.230, 121.474],
  ['cn', 'guangzhou', '廣州', 'Guangzhou', 'Asia/Shanghai', 23.129, 113.264], ['cn', 'shenzhen', '深圳', 'Shenzhen', 'Asia/Shanghai', 22.543, 114.058],
  ['cn', 'xiamen', '廈門', 'Xiamen', 'Asia/Shanghai', 24.480, 118.089],
  ['asia', 'singapore', '新加坡', 'Singapore', 'Asia/Singapore', 1.352, 103.820], ['asia', 'kualalumpur', '吉隆坡', 'Kuala Lumpur', 'Asia/Kuala_Lumpur', 3.139, 101.687],
  ['asia', 'tokyo', '東京', 'Tokyo', 'Asia/Tokyo', 35.676, 139.650], ['asia', 'osaka', '大阪', 'Osaka', 'Asia/Tokyo', 34.694, 135.502],
  ['asia', 'seoul', '首爾', 'Seoul', 'Asia/Seoul', 37.567, 126.978], ['asia', 'bangkok', '曼谷', 'Bangkok', 'Asia/Bangkok', 13.756, 100.502],
  ['asia', 'manila', '馬尼拉', 'Manila', 'Asia/Manila', 14.600, 120.984], ['asia', 'jakarta', '雅加達', 'Jakarta', 'Asia/Jakarta', -6.208, 106.846],
  ['oc', 'sydney', '雪梨', 'Sydney', 'Australia/Sydney', -33.869, 151.209], ['oc', 'melbourne', '墨爾本', 'Melbourne', 'Australia/Melbourne', -37.814, 144.963],
  ['oc', 'brisbane', '布里斯本', 'Brisbane', 'Australia/Brisbane', -27.470, 153.026], ['oc', 'auckland', '奧克蘭', 'Auckland', 'Pacific/Auckland', -36.848, 174.763],
  ['eu', 'london', '倫敦', 'London', 'Europe/London', 51.507, -0.128], ['eu', 'paris', '巴黎', 'Paris', 'Europe/Paris', 48.857, 2.352],
  ['eu', 'berlin', '柏林', 'Berlin', 'Europe/Berlin', 52.520, 13.405], ['eu', 'amsterdam', '阿姆斯特丹', 'Amsterdam', 'Europe/Amsterdam', 52.368, 4.904],
  ['am', 'newyork', '紐約', 'New York', 'America/New_York', 40.713, -74.006], ['am', 'boston', '波士頓', 'Boston', 'America/New_York', 42.360, -71.059],
  ['am', 'chicago', '芝加哥', 'Chicago', 'America/Chicago', 41.878, -87.630], ['am', 'houston', '休士頓', 'Houston', 'America/Chicago', 29.760, -95.370],
  ['am', 'losangeles', '洛杉磯', 'Los Angeles', 'America/Los_Angeles', 34.052, -118.244], ['am', 'sanfrancisco', '舊金山', 'San Francisco', 'America/Los_Angeles', 37.775, -122.419],
  ['am', 'seattle', '西雅圖', 'Seattle', 'America/Los_Angeles', 47.606, -122.332], ['am', 'vancouver', '溫哥華', 'Vancouver', 'America/Vancouver', 49.283, -123.121],
  ['am', 'toronto', '多倫多', 'Toronto', 'America/Toronto', 43.653, -79.383],
];

// ───────── 小工具 ─────────
function h(tag, cls, ...kids) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  for (const k of kids.flat()) if (k != null && k !== false) n.append(k instanceof Node ? k : String(k));
  return n;
}
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
function fmtOffset(min) {
  const s = min < 0 ? '−' : '+';
  const a = Math.abs(min);
  return `${s}${Math.floor(a / 60)}${a % 60 ? `:${String(a % 60).padStart(2, '0')}` : ''}`;
}
const fmtDeg = (x) => { const d = Math.floor(x); const m = Math.floor((x - d) * 60); return `${d}°${String(m).padStart(2, '0')}′`; };
const signName = (k) => (k ? E.DRAFTS.astro_sign[k][lang].name : '—');
const sysName = (s) => E.systemName(s, lang);
const themeText = (k) => E.DRAFTS.themes[k][lang];
const L = (o) => (o ? o[lang] ?? o.zh : '');

function table(head, rows, cls = 'data-table') {
  const t = h('table', cls);
  if (head) t.append(h('thead', null, h('tr', null, head.map((x) => h('th', null, x)))));
  t.append(h('tbody', null, rows.map((r) => h('tr', null, r.map((x, i) => h(i === 0 && head ? 'th' : 'td', null, x))))));
  return h('div', 'table-wrap', t);
}
const kvList = (pairs) => h('dl', 'kv-list', pairs.filter(Boolean).map(([k, v]) => h('div', 'kv', h('dt', null, k), h('dd', null, v))));

// ───────── 表單 ─────────
const form = $('[data-form="birth"]');
const steps = $$('[data-step]');
const y = $('#y'); const m = $('#m'); const d = $('#d'); const hh = $('#hh'); const mi = $('#mi');
const citySel = $('[data-city]'); const tzSel = $('[data-tz]');
const unknownBtn = $('[data-unknown-time]');
let gender = '';
let ambiguous = null;
let dayWindow = '';

function go(i) {
  steps.forEach((s, j) => s.classList.toggle('is-active', j === i));
  window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

[[y, 4, m], [m, 2, d], [hh, 2, mi]].forEach(([el, len, next]) => el.addEventListener('input', () => {
  el.value = el.value.replace(/\D/g, '');
  if (el.value.length >= len) next.focus();
}));
[d, mi].forEach((el) => el.addEventListener('input', () => { el.value = el.value.replace(/\D/g, ''); }));

unknownBtn.addEventListener('click', () => {
  const on = unknownBtn.getAttribute('aria-pressed') !== 'true';
  unknownBtn.setAttribute('aria-pressed', String(on));
  $('[data-time-row]').classList.toggle('is-disabled', on);
  hh.disabled = on; mi.disabled = on;
  $('[data-reveal="window"]').classList.toggle('is-open', on);
  hideAmbiguous();
});
$$('[data-gender]').forEach((b) => b.addEventListener('click', () => {
  gender = b.dataset.gender;
  $$('[data-gender]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
}));
$$('[data-window]').forEach((b) => b.addEventListener('click', () => {
  dayWindow = b.dataset.window;
  $$('[data-window]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
}));
$$('[data-ambiguous]').forEach((b) => b.addEventListener('click', () => {
  ambiguous = b.dataset.ambiguous;
  $$('[data-ambiguous]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
}));
function hideAmbiguous() { ambiguous = null; $('[data-reveal="ambiguous"]').classList.remove('is-open'); $$('[data-ambiguous]').forEach((x) => x.setAttribute('aria-pressed', 'false')); }
[y, m, d, hh, mi].forEach((el) => el.addEventListener('change', hideAmbiguous));
citySel.addEventListener('change', () => { $('[data-reveal="manual"]').classList.toggle('is-open', citySel.value === 'manual'); hideAmbiguous(); });

function fillSelects() {
  const keep = citySel.value || 'taipei';
  citySel.replaceChildren();
  for (const g of ['tw', 'cn', 'asia', 'oc', 'eu', 'am']) {
    const og = document.createElement('optgroup');
    og.label = tr(`g.${g}`);
    for (const c of CITIES.filter((x) => x[0] === g)) {
      const o = document.createElement('option');
      o.value = c[1];
      o.textContent = lang === 'en' ? c[3] : c[2];
      og.append(o);
    }
    citySel.append(og);
  }
  const o = document.createElement('option');
  o.value = 'manual'; o.textContent = tr('manual');
  citySel.append(o);
  citySel.value = keep;
  if (!tzSel.options.length) {
    const zones = typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : [...new Set(CITIES.map((c) => c[4]))];
    for (const z of zones) { const op = document.createElement('option'); op.value = z; op.textContent = z; tzSel.append(op); }
    tzSel.value = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Taipei';
  }
}

async function loadEngine() {
  if (!E) E = await import(ENGINE_URL);
  return E;
}

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const err = $('[data-error]');
  const fail = (msg) => { err.textContent = msg; };
  err.textContent = '';

  const yy = Number(y.value); const mm = Number(m.value); const dd = Number(d.value);
  const dt = new Date(Date.UTC(yy, mm - 1, dd));
  if (!(yy >= 1900 && dt.getUTCFullYear() === yy && dt.getUTCMonth() === mm - 1 && dt.getUTCDate() === dd && dt <= new Date())) return fail(tr('e.date'));
  const date = `${yy}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;

  const unknown = unknownBtn.getAttribute('aria-pressed') === 'true';
  let time = null;
  if (!unknown) {
    if (hh.value === '' || mi.value === '') return fail(tr('e.time'));
    const H = Number(hh.value); const M = Number(mi.value);
    if (!(H >= 0 && H <= 23 && M >= 0 && M <= 59)) return fail(tr('e.time'));
    time = `${String(H).padStart(2, '0')}:${String(M).padStart(2, '0')}`;
  }

  let timezone; let latitude; let longitude;
  if (citySel.value === 'manual') {
    timezone = tzSel.value;
    latitude = Number($('#lat').value); longitude = Number($('#lon').value);
    if (!timezone || $('#lat').value.trim() === '' || $('#lon').value.trim() === '' || !(Math.abs(latitude) <= 90) || !(Math.abs(longitude) <= 180)) return fail(tr('e.coord'));
  } else {
    const c = CITIES.find((x) => x[1] === citySel.value);
    if (!c) return fail(tr('e.place'));
    [timezone, latitude, longitude] = [c[4], c[5], c[6]];
  }
  const fullName = $('#fullname').value.trim();

  const submit = $('[data-submit]');
  submit.disabled = true;
  try {
    try { await loadEngine(); } catch { return fail(tr('e.engine')); }
    let birth;
    try {
      birth = E.normalizeBirth({ date, time, timezone, latitude, longitude, ambiguousResolution: ambiguous ?? undefined });
    } catch (e) {
      if (e.code === 'ambiguous-local-time') { $('[data-reveal="ambiguous"]').classList.add('is-open'); return fail(tr('e.ambiguous')); }
      if (e.code === 'nonexistent-local-time') return fail(tr('e.nonexistent'));
      return fail(tr('e.other') + (e.message ?? ''));
    }
    const charts = {}; const errors = {};
    const run = (k, fn) => { try { charts[k] = fn(); } catch (e) { errors[k] = e.message ?? String(e); } };
    run('bazi', () => E.computeBazi(birth, { gender: gender || null }));
    run('ziwei', () => E.computeZiwei(birth, { gender: gender || undefined }));
    run('astrology', () => E.computeAstrology(birth));
    const now = new Date();
    run('numerology', () => E.computeNumerology({ birthDate: date, fullBirthName: fullName || undefined, referenceYear: now.getFullYear(), referenceMonth: now.getMonth() + 1 }));
    const profile = E.buildCrossProfile(charts, { dayWindow: unknown ? dayWindow || null : null });
    state = { input: { date, time, fullName, city: citySel.value, gender }, birth, charts, errors, profile };
    render();
    go(1);
  } finally {
    submit.disabled = false;
  }
});

// ───────── 結果（報告版面） ─────────
const RT = {
  zh: {
    tag: '認識自己・理解自己・成為自己', title: '你的四面鏡子', print: '列印／另存 PDF', redo: '重新輸入',
    meta: (b, g, place) => `${b.date.replaceAll('-', '/')} ${b.timeKnown ? b.time.slice(0, 5) : '時間未知'}${g ? ` · ${g}` : ''}${place ? ` · ${place}` : ''}`,
    gender: { female: '女', male: '男' },
    verdict: (n, of, t) => `${of} 套系統中有 ${n} 套都說：你是「${t}」型的人`,
    verdictOne: (t) => `目前最明顯的面向是「${t}」`,
    verdictNone: '這次可以對照的資料還不夠',
    agree: (list) => `（${list} 一致）`, only: (s) => `（目前只有${s}提到）`,
    coreTitle: '你的核心天賦', coreLede: '每一條代表一個面向：長度是四張盤裡提到它的次數，亮起的標籤是提到它的系統。',
    lvMany: (n, of) => `${n} 套一致・${n}/${of}`, lvOne: (of) => `單一訊號・1/${of}`,
    dot: { numerology: '生命', bazi: '八字', ziwei: '紫微', astrology: '西洋' },
    chartsTitle: '四張盤，各自怎麼說',
    dirTitle: '適合你的方向', dirLede: '從你最明顯的三個面向，整理出可以試試的工作。這是可以嘗試的方向，不是唯一答案。',
    dirMain: (n, of) => `主天賦・${n}/${of}`, dirSub: (n, of) => `輔助天賦・${n}/${of}`,
    pair: (a, b, name) => `你的組合是「${a} × ${b}」，像一位${name}。可以先從這些工作看起：`,
    act: '這個月可以試試', growth: '成長提醒',
    fit: (f) => `從「${f}」來看，你偏向`,
    numH: (v, nick) => `${v} 號人・${nick}`, dmH: (dm, el, nick) => `日主 ${dm}${el}・${nick}`, palaceH: (x) => `命宮 ${x}`,
    astroH: (sun, asc) => `太陽${sun}${asc ? `・上升${asc}` : ''}`,
    elNote: '五行表面個數（天干＋地支本氣），只是個數，不是旺衰判斷。',
    career: '官祿宮・做事風格', borrowed: '命宮沒有主星，依傳統借對宮（遷移宮）的主星來看。',
    pos: { Sun: '太陽', Moon: '月亮', Asc: '上升', MC: '天頂' },
    na: '這張盤這次無法排出：', needsTitle: '需要出生時間才能確定的部分',
    methodTitle: '計算方法與限制', draftTitle: '關於解讀文字',
  },
  en: {
    tag: 'Know yourself · Understand yourself · Become yourself', title: 'Your four mirrors', print: 'Print / save as PDF', redo: 'Start over',
    meta: (b, g, place) => `${b.date} ${b.timeKnown ? b.time.slice(0, 5) : 'time unknown'}${g ? ` · ${g}` : ''}${place ? ` · ${place}` : ''}`,
    gender: { female: 'Female', male: 'Male' },
    verdict: (n, of, t) => `${n} of ${of} systems say you are a "${t}" type`,
    verdictOne: (t) => `Your clearest theme right now is "${t}"`,
    verdictNone: 'Not enough data to compare this time',
    agree: (list) => `(${list} agree)`, only: (s) => `(only ${s} so far)`,
    coreTitle: 'Your core gifts', coreLede: 'Each bar is one theme: its length is how often your four charts mention it; lit tags show which systems do.',
    lvMany: (n, of) => `${n} agree · ${n}/${of}`, lvOne: (of) => `Single signal · 1/${of}`,
    dot: { numerology: 'Num', bazi: 'BaZi', ziwei: 'Zi Wei', astrology: 'Astro' },
    chartsTitle: 'What your four charts say',
    dirTitle: 'Directions that may suit you', dirLede: 'Jobs worth trying, drawn from your three clearest themes. Directions to try, not the only answers.',
    dirMain: (n, of) => `Main gift · ${n}/${of}`, dirSub: (n, of) => `Supporting gift · ${n}/${of}`,
    pair: (a, b, name) => `Your combination is "${a} × ${b}", a ${name}. Start by looking at:`,
    act: 'Try this month', growth: 'Growth note',
    fit: (f) => `Through ${f.toLowerCase()}, you lean towards`,
    numH: (v, nick) => `Number ${v} · ${nick}`, dmH: (dm, el, nick) => `Day Master ${dm} ${el} · ${nick}`, palaceH: (x) => `Life palace: ${x}`,
    astroH: (sun, asc) => `Sun in ${sun}${asc ? ` · ${asc} rising` : ''}`,
    elNote: 'Surface element count (stems + branch main element). A count only, not a strength assessment.',
    career: 'Career palace · working style', borrowed: 'The Life Palace has no major star, so tradition borrows the stars of the opposite (Travel) palace.',
    pos: { Sun: 'Sun', Moon: 'Moon', Asc: 'Ascendant', MC: 'Midheaven' },
    na: 'This chart could not be drawn: ', needsTitle: 'What needs a birth time',
    methodTitle: 'Methods and limits', draftTitle: 'About the descriptions',
  },
};
const rt = (k) => RT[lang][k];
const SEP = () => (lang === 'en' ? ' · ' : '・');
const ELEMENT_OF = { 甲: 'wood', 乙: 'wood', 丙: 'fire', 丁: 'fire', 戊: 'earth', 己: 'earth', 庚: 'metal', 辛: 'metal', 壬: 'water', 癸: 'water' };

// 單一系統的主題傾向：這套盤的確定項目最常指向的主題
function systemFit(ev) {
  if (!ev.length) return null;
  const count = {};
  for (const e of ev) for (const t of e.themes) count[t] = (count[t] ?? 0) + 1;
  const key = E.THEME_KEYS.slice().sort((a, b) => (count[b] ?? 0) - (count[a] ?? 0) || E.THEME_KEYS.indexOf(a) - E.THEME_KEYS.indexOf(b))[0];
  return themeText(key);
}

function jobChips(list) {
  return h('ul', 'chips chips--jobs', list.map((x) => h('li', 'chip chip--job', x)));
}

function sectionHead(title, lede) {
  return h('div', 'rp-head2', h('h2', null, title), lede ? h('p', 'rp-lead', lede) : null);
}

// 四角資料：生命靈數、八字、紫微、星盤的代表位置
function cornerData(s, p, charts) {
  const ev = p.evidence.filter((e) => e.system === s);
  const D = E.DRAFTS;
  let main = tr('cPending'); let sub = tr('cNeedTime');
  if (s === 'numerology' && charts.numerology) {
    const v = charts.numerology.life_path.value;
    main = tr('cNum')(v); sub = D.numerology_number[String(v)]?.[lang].nick ?? '';
  }
  if (s === 'bazi') {
    const dm = ev.find((e) => e.key.startsWith('day_master:'))?.key.split(':')[1];
    if (dm) { main = tr('cDm')(dm, tr('el')[ELEMENT_OF[dm]]); sub = D.bazi_day_master[dm][lang].nick; }
  }
  if (s === 'ziwei') {
    const life = ev.filter((e) => e.key.startsWith('命宮:'));
    if (life.length) {
      const stars = life.map((e) => e.key.split(':')[1]);
      main = tr('cPalace')(stars.map((x) => (lang === 'en' ? D.ziwei_major_star[x].en.name.split(' (')[0] : x)).join(SEP()));
      sub = stars.map((x) => D.ziwei_major_star[x][lang].nick).join(SEP());
    } else if (charts.ziwei?.status === 'unavailable') sub = tr('cNeedGender');
  }
  if (s === 'astrology') {
    const sun = ev.find((e) => e.key.startsWith('Sun:'));
    const moon = ev.find((e) => e.key.startsWith('Moon:'));
    if (sun) main = tr('cSun')(signName(sun.key.split(':')[1]));
    sub = moon ? tr('cMoon')(signName(moon.key.split(':')[1])) : `${tr('cMoon')('')}${tr('cPending')}`;
  }
  return { label: sysName(s), main, sub, missing: !ev.length };
}

// 光球圓盤（SVG）：中央核心天賦，四個象限是四套系統
function wheel(p, charts) {
  const NS = 'http://www.w3.org/2000/svg';
  const s = (tag, attrs = {}, ...kids) => {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    for (const k of kids) n.append(k instanceof Node ? k : document.createTextNode(String(k)));
    return n;
  };
  const stop = (o, c, a = 1) => s('stop', { offset: o, 'stop-color': c, 'stop-opacity': a });
  const core = p.core;
  const title = core ? themeText(core.key).title : tr('noTop');
  const svg = s('svg', { viewBox: '0 0 400 420', role: 'img', 'aria-label': `${tr('coreSub')} ${title}` },
    s('defs', {},
      s('radialGradient', { id: 'rpOrb', cx: '.42', cy: '.38', r: '.7' }, stop(0, '#ff7d8e'), stop(0.45, '#f7a072'), stop(0.8, '#f9d6b0'), stop(1, '#fff6e6')),
      s('radialGradient', { id: 'rpAura', cx: '.5', cy: '.5', r: '.5' }, stop(0.55, '#fff3df', 0.95), stop(0.75, '#ffd9b8', 0.5), stop(1, '#ffd9b8', 0)),
      s('radialGradient', { id: 'rpHalo' }, stop(0, '#fff'), stop(0.35, '#fff', 0.5), stop(1, '#fff', 0)),
      s('filter', { id: 'rpSoft', x: '-20%', y: '-20%', width: '140%', height: '140%' }, s('feGaussianBlur', { stdDeviation: 2.5 })),
      s('filter', { id: 'rpGrain' }, s('feTurbulence', { type: 'fractalNoise', baseFrequency: 1.2, numOctaves: 2 }),
        s('feColorMatrix', { values: '0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .5 -.1' }), s('feComposite', { in2: 'SourceGraphic', operator: 'in' }))),
    s('circle', { cx: 200, cy: 210, r: 175, fill: 'url(#rpAura)' }),
    s('circle', { cx: 200, cy: 210, r: 128, fill: 'url(#rpOrb)', filter: 'url(#rpSoft)' }),
    s('circle', { cx: 200, cy: 210, r: 128, fill: '#fff', filter: 'url(#rpGrain)', opacity: 0.35 }),
    s('circle', { cx: 200, cy: 210, r: 127, fill: 'none', stroke: '#fff', 'stroke-opacity': 0.9, 'stroke-width': 2, filter: 'url(#rpSoft)' }),
    s('circle', { cx: 200, cy: 210, r: 160, fill: 'none', stroke: '#fff', 'stroke-opacity': 0.55 }),
  );
  for (const [x, y, size, op] of [[200, 46, 16, 1], [352, 190, 9, 0.9], [48, 250, 7, 0.8]]) {
    const q = size * 0.1;
    svg.append(s('g', { opacity: op, class: 'rp-spark' },
      s('circle', { cx: x, cy: y, r: size * 1.6, fill: 'url(#rpHalo)' }),
      s('path', { fill: '#fff', d: `M${x} ${y - size}Q${x + q} ${y - q} ${x + size} ${y}Q${x + q} ${y + q} ${x} ${y + size}Q${x - q} ${y + q} ${x - size} ${y}Q${x - q} ${y - q} ${x} ${y - size}Z` })));
  }
  const quad = [['numerology', 96, 50], ['bazi', 304, 50], ['ziwei', 96, 330], ['astrology', 304, 330]];
  for (const [sys, x, y] of quad) {
    const c = cornerData(sys, p, charts);
    const size = c.main.length > 9 ? 13 : c.main.length > 6 ? 15 : 18;
    const muted = c.missing ? 0.55 : 1;
    svg.append(
      s('text', { x, y, 'text-anchor': 'middle', 'font-size': 12, fill: '#94716c', 'letter-spacing': 3, class: 'rp-wt' }, c.label),
      s('text', { x, y: y + 24, 'text-anchor': 'middle', 'font-size': size, fill: '#40282a', 'font-weight': 600, opacity: muted, class: 'rp-wt rp-wt--serif' }, c.main),
      s('text', { x, y: y + 44, 'text-anchor': 'middle', 'font-size': 12, fill: '#94716c', opacity: muted, class: 'rp-wt' }, c.sub),
    );
  }
  svg.append(
    core ? s('text', { x: 200, y: 196, 'text-anchor': 'middle', 'font-size': 12, fill: '#fff', 'letter-spacing': 3, class: 'rp-wt' }, tr('coreCount')(core.systems.length, core.of)) : '',
    s('text', { x: 200, y: 230, 'text-anchor': 'middle', 'font-size': title.length > 6 ? 22 : 30, fill: '#fff', 'font-weight': 600, 'letter-spacing': 2, class: 'rp-wt rp-wt--serif' }, title),
    core ? s('text', { x: 200, y: 254, 'text-anchor': 'middle', 'font-size': 11, fill: '#fff', opacity: 0.9, 'letter-spacing': 4, class: 'rp-wt' }, tr('coreSub')) : '',
  );
  return h('div', 'rp-wheel', svg);
}

function placeLabel() {
  const id = state.input.city;
  if (id === 'manual') return state.birth.timezone;
  const c = CITIES.find((x) => x[1] === id);
  return c ? (lang === 'en' ? c[3] : c[2]) : '';
}

function header(p, charts) {
  const print = h('button', 'rp-btn', rt('print')); print.type = 'button';
  print.addEventListener('click', () => { $$('details.raw').forEach((d) => { d.open = true; }); window.print(); });
  const redo = h('button', 'rp-btn rp-btn--ghost', rt('redo')); redo.type = 'button';
  redo.addEventListener('click', () => go(0));
  return h('header', 'rp-band rp-top',
    h('div', null,
      h('p', 'rp-brand', h('span', 'rp-seal', '知'), lang === 'en' ? 'SOLU · Four Mirrors' : '知己 · 四盤合一'),
      h('p', 'rp-tagline', rt('tag')),
      h('h1', null, rt('title')),
      h('p', 'rp-meta', rt('meta')(state.birth, rt('gender')[state.input.gender], placeLabel())),
      h('div', 'rp-actions', print, redo)),
    wheel(p, charts));
}

function verdict(p) {
  const core = p.core;
  const of = p.systems_contributing.length;
  if (!core) return h('section', 'rp-band rp-verdict', h('div', null, h('h2', null, rt('verdictNone'))));
  const t = themeText(core.key);
  const n = core.systems.length;
  const who = core.systems.map(sysName).join(lang === 'en' ? ', ' : '、');
  return h('section', 'rp-band rp-verdict',
    h('div', 'rp-big', String(n), h('small', null, `/${of}`)),
    h('div', null,
      h('h2', null, n >= 2 ? rt('verdict')(n, of, t.title) : rt('verdictOne')(t.title)),
      h('p', null, `${t.summary}${n >= 2 ? rt('agree')(who) : rt('only')(who)}`)));
}

function coreGifts(p) {
  const of = p.systems_contributing.length;
  const present = p.themes.filter((t) => t.weight > 0);
  const max = Math.max(1, ...p.themes.map((t) => t.weight));
  const top = h('div', 'rp-top3', present.slice(0, 3).map((t) => {
    const tx = themeText(t.key);
    return h('div', 'rp-card rp-t3',
      h('p', 'rp-lv', t.systems.length >= 2 ? rt('lvMany')(t.systems.length, of) : rt('lvOne')(of)),
      h('h3', null, tx.title), h('p', null, tx.summary));
  }));
  const rows = p.themes.map((t) => h('div', `rp-dim${t.systems.length >= 2 ? ' is-hot' : ''}`,
    h('b', null, themeText(t.key).title),
    (() => { const bar = h('div', 'rp-bar'); const i = h('i'); i.style.width = `${Math.round((t.weight / max) * 100)}%`; bar.append(i); return bar; })(),
    h('div', 'rp-dots', E.SYSTEMS.map((s) => h('span', `rp-dot${t.systems.includes(s) ? ' is-on' : ''}`, rt('dot')[s])))));
  return h('section', 'rp-band', sectionHead(rt('coreTitle'), rt('coreLede')), top, h('div', 'rp-dims', rows));
}

function fitBlock(s, ev) {
  const fit = systemFit(ev);
  if (!fit) return null;
  return h('div', 'sys-fit',
    h('p', 'sys-fit__head', rt('fit')(FACET[s][lang === 'en' ? 1 : 0].replace(/^看/, '')), h('b', null, fit.title)),
    jobChips(fit.jobs.slice(0, 5)));
}

function chartCard(s, ev, chart, error) {
  const D = E.DRAFTS;
  const card = h('article', 'rp-card rp-sys');
  const add = (...kids) => card.append(...kids.filter((k) => k != null && k !== false && k !== ''));
  add(h('span', 'rp-tag', `${sysName(s)}${SEP()}${FACET[s][lang === 'en' ? 1 : 0].replace(/^看/, '')}`));
  if (error) { add(h('p', 'rp-na', `${tr('error')}：${error}`)); return card; }
  const reason = chart && (chart.status === 'unavailable' || chart.status === 'partial') ? (lang === 'en' ? chart.reason_en ?? chart.reason_zh_tw : chart.reason_zh_tw) : null;
  const line = (label, text) => h('p', null, h('b', null, label), lang === 'en' ? ': ' : '：', text);

  if (s === 'numerology' && chart) {
    const v = chart.life_path.value;
    const d = D.numerology_number[String(v)];
    const c = chart.life_path.components;
    add(h('h3', null, rt('numH')(v, d?.[lang].nick ?? '')),
      h('p', 'rp-k', `${c.month} + ${c.day} + ${c.year} → ${chart.life_path.steps.join(' → ')}`),
      d ? h('p', null, d[lang].text) : null);
    const exp = ev.find((e) => e.key.startsWith('expression:'));
    if (exp) add(line(L(exp.label), L(exp.text)));
  }

  if (s === 'bazi' && chart) {
    const dmEv = ev.find((e) => e.key.startsWith('day_master:'));
    const dm = dmEv?.key.split(':')[1];
    if (dm) add(h('h3', null, rt('dmH')(dm, tr('el')[ELEMENT_OF[dm]], D.bazi_day_master[dm][lang].nick)));
    const cells = chart.time_known
      ? chart.pillars.map((pl) => ({ pos: pl.position, stem: pl.stem.zh, branch: pl.branch.zh, god: pl.stem.ten_god ? (lang === 'en' ? pl.stem.ten_god.en : pl.stem.ten_god.zh_tw) : tr('dayMaster'), dm: pl.position === 'day' }))
      : ['year', 'month', 'day', 'hour'].map((k) => {
        const x = chart.pillars_partial[k];
        const v = x.certain ? x.value : (k === 'day' && dm ? `${dm}?` : '');
        return { pos: k, stem: v ? v[0] : '—', branch: v && v[1] && v[1] !== '?' ? v[1] : '—', god: k === 'day' ? tr('dayMaster') : '', dm: k === 'day' };
      });
    add(h('div', 'rp-pillars', cells.map((c) => h('div', `rp-pl${c.dm ? ' is-dm' : ''}`,
      h('small', null, tr('pillar')[c.pos]), h('b', null, c.stem), h('b', null, c.branch), h('small', null, c.god)))));
    if (dmEv) add(h('p', null, L(dmEv.text)), dmEv.note ? h('p', 'rp-k', L(dmEv.note)) : null);
    for (const e of ev.filter((x) => x.key.startsWith('ten_god_group:'))) add(line(L(e.title), L(e.text)));
    if (chart.time_known) {
      const counts = chart.element_surface_count.counts;
      const mx = Math.max(1, ...Object.values(counts));
      add(h('div', 'rp-wx-wrap', Object.entries(counts).map(([k, v]) => {
        const bar = h('div', 'rp-bar'); const i = h('i'); i.style.width = `${(v / mx) * 100}%`; bar.append(i);
        return h('div', 'rp-wx', h('span', null, tr('el')[k]), bar, h('span', null, String(v)));
      })), h('p', 'rp-k', rt('elNote')));
    }
  }

  if (s === 'ziwei' && chart?.chart) {
    const life = ev.filter((e) => e.key.startsWith('命宮:'));
    const stars = life.map((e) => e.key.split(':')[1]);
    const c = chart.chart;
    const lifePalace = c.palaces.find((x) => x.name === '命宮');
    add(h('h3', null, rt('palaceH')(stars.map((x) => (lang === 'en' ? D.ziwei_major_star[x].en.name.split(' (')[0] : x)).join(SEP()) || '—')),
      h('p', 'rp-k', `${c.lunar_date}・${c.five_elements_class}・${lang === 'en' ? 'Life palace' : '命宮'} ${lifePalace.stem}${lifePalace.branch}・${tr('zSoul')} ${c.soul_star}・${tr('zBody')} ${c.body_star}`));
    for (const e of life) add(line(e.label[lang === 'en' ? 'en' : 'zh'].replace(/^命宮(（借遷移）)?\s*/, ''), L(e.text).replace(/^[^：:]+[：:]\s*/, '')));
    if (life[0]?.note) add(h('p', 'rp-k', rt('borrowed')));
    const career = ev.filter((e) => e.key.startsWith('官祿:'));
    if (career.length) add(line(rt('career'), career.map((e) => L(e.text)).join(' ')));
  }

  if (s === 'astrology' && chart) {
    const get = (k) => ev.find((e) => e.key.startsWith(`${k}:`))?.key.split(':')[1];
    const sun = get('Sun'); const asc = get('Asc');
    if (sun) add(h('h3', null, rt('astroH')(signName(sun), asc ? signName(asc) : null)));
    const deg = { Sun: chart.bodies.find((b) => b.body === 'Sun')?.degree_in_sign, Moon: chart.bodies.find((b) => b.body === 'Moon')?.degree_in_sign,
      Asc: typeof chart.angles?.asc === 'number' ? chart.angles.asc % 30 : null, MC: typeof chart.angles?.mc === 'number' ? chart.angles.mc % 30 : null };
    for (const k of ['Sun', 'Moon', 'Asc', 'MC']) {
      const e = ev.find((x) => x.key.startsWith(`${k}:`));
      if (!e) continue;
      const sign = e.key.split(':')[1];
      add(line(`${rt('pos')[k]} ${signName(sign)}${chart.time_known && deg[k] != null ? ` ${Math.floor(deg[k])}°` : ''}`, E.DRAFTS.astro_sign[sign][lang].text));
    }
  }

  if (reason) add(h('p', 'rp-na', rt('na') + reason));
  else if (!ev.length) add(h('p', 'rp-na', tr('notCounted')));
  const fit = fitBlock(s, ev);
  if (fit) add(fit);
  const raw = rawData(s, chart);
  if (raw) add(h('details', 'raw', h('summary', null, tr('raw')), raw));
  return card;
}

function directions(p) {
  const of = p.systems_contributing.length;
  const present = p.themes.filter((t) => t.weight > 0).slice(0, 3);
  if (!present.length) return null;
  const sec = h('section', 'rp-band', sectionHead(rt('dirTitle'), rt('dirLede')));
  if (p.pair) {
    const pair = E.DRAFTS.theme_pairs[p.pair.key][lang];
    const [a, b] = p.pair.themes.map((k) => themeText(k).title);
    sec.append(h('div', 'rp-card rp-pair', h('p', null, rt('pair')(a, b, pair.title)), h('h3', null, pair.title), jobChips(pair.jobs)));
  }
  sec.append(h('div', 'rp-dir', present.map((t, i) => {
    const tx = themeText(t.key);
    return h('div', 'rp-card',
      h('span', 'rp-tag', i === 0 ? rt('dirMain')(t.systems.length, of) : rt('dirSub')(t.systems.length, of)),
      h('h3', null, tx.title),
      h('ul', null, tx.jobs.slice(0, 6).map((j) => h('li', null, j))),
      h('p', 'rp-k', tx.work_style),
      h('div', 'rp-act', h('b', null, rt('act')), h('span', null, tx.first_steps[0])),
      h('p', 'rp-k', h('b', null, `${rt('growth')}${lang === 'en' ? ': ' : '：'}`), tx.growth));
  })));
  return sec;
}

function render() {
  const root = $('[data-out="result"]');
  root.className = 'report';
  const { profile: p, birth, charts, errors } = state;
  root.replaceChildren();

  root.append(header(p, charts), verdict(p), coreGifts(p));

  const sys = h('section', 'rp-band', sectionHead(rt('chartsTitle')),
    h('div', 'rp-sysgrid', E.SYSTEMS.map((s) => chartCard(s, p.evidence.filter((e) => e.system === s), charts[s], errors[s]))));
  root.append(sys);
  const dir = directions(p);
  if (dir) root.append(dir);

  if (p.needs_time.length) {
    root.append(h('section', 'rp-band', h('div', 'rp-card rp-needs', h('h3', null, rt('needsTitle')), h('p', 'rp-k', tr('needsLede')),
      h('ul', null, p.needs_time.map((n) => h('li', null, `${sysName(n.system)}${lang === 'en' ? ': ' : '：'}${L(n)}`))))));
  }

  // 計算方法與限制（含對照驗證用的設定）
  const settings = [];
  if (charts.bazi) settings.push(tr('set').bazi(charts.bazi));
  if (charts.ziwei?.engine) settings.push(tr('set').ziwei(charts.ziwei));
  if (charts.astrology) settings.push(tr('set').astro(charts.astrology));
  settings.push(tr('set').num());
  const unc = ['bazi', 'ziwei', 'astrology'].flatMap((s) => (charts[s]?.uncertainties ?? []).map((u) => `${sysName(s)}：${u.detail ?? u.code}`));
  root.append(h('section', 'rp-band rp-method', sectionHead(rt('methodTitle'), tr('verifyLede')),
    h('p', 'mono', tr('birthLine')(birth)),
    h('ul', null, settings.map((x) => h('li', null, x)),
      birth.warnings?.map((w) => h('li', null, lang === 'en' ? WARN_EN[w.code] ?? w.code : w.message)) ?? [],
      unc.map((x) => h('li', null, x)),
      h('li', null, h('b', null, `${rt('draftTitle')}${lang === 'en' ? ': ' : '：'}`), tr('draft'))),
    h('p', 'disclaimer', tr('disclaimer'))));
}

// ───────── 完整排盤資料 ─────────
function rawData(s, r) {
  if (!r) return null;
  if (s === 'bazi') return rawBazi(r);
  if (s === 'ziwei') return r.chart ? rawZiwei(r) : r.time_independent ? kvList([[tr('zSihua'), r.time_independent.year_stem_sihua.join('、')], ['', L({ zh: r.time_independent.note_zh_tw, en: '' })]]) : null;
  if (s === 'astrology') return rawAstro(r);
  if (s === 'numerology') return rawNum(r);
  return null;
}

function rawBazi(r) {
  const wrap = h('div', 'raw__body');
  const elName = (k) => tr('el')[k];
  if (r.time_known) {
    const P = r.pillars;
    wrap.append(table(
      ['', ...P.map((p) => tr('pillar')[p.position])],
      [
        [tr('tenGod'), ...P.map((p) => (p.stem.ten_god ? (lang === 'en' ? p.stem.ten_god.en : p.stem.ten_god.zh_tw) : tr('dayMaster')))],
        [tr('stem'), ...P.map((p) => `${p.stem.zh} ${elName(p.stem.element)}`)],
        [tr('branch'), ...P.map((p) => `${p.branch.zh} ${elName(p.branch.element)}`)],
        [tr('hidden'), ...P.map((p) => p.hidden_stems.map((x) => `${x.zh}${lang === 'en' ? '' : (x.ten_god ? `（${x.ten_god.zh_tw}）` : '')}`).join('\n'))],
        [tr('stage'), ...P.map((p) => (lang === 'en' ? p.life_stage.en : p.life_stage.zh_tw))],
      ], 'data-table pillars'));
    const c = r.element_surface_count.counts;
    wrap.append(kvList([
      [tr('naYin'), Object.entries(r.na_yin ?? {}).map(([k, v]) => `${tr('pillar')[k]} ${v}`).join('　')],
      [tr('elements'), Object.entries(c).map(([k, v]) => `${elName(k)} ${v}`).join('　')],
      r.relations?.length ? [tr('relations'), r.relations.map((x) => `${x.members.join('')} ${lang === 'en' ? x.type : RELATION_ZH[x.type] ?? x.type}`).join('；')] : null,
    ]));
    wrap.append(h('p', 'small', lang === 'en' ? r.element_surface_count.disclaimer_en : r.element_surface_count.disclaimer_zh_tw));
    if (r.luck_cycles?.cycles) {
      wrap.append(h('p', 'raw__sub', `${tr('luck')}　${tr('luckStart')({ ...r.luck_cycles.start_after, start_solar_date: r.luck_cycles.start_solar_date })}`));
      wrap.append(h('ul', 'chips chips--plain', r.luck_cycles.cycles.map((x) => h('li', 'chip', `${x.start_age}–${x.end_age} ${x.ganzhi}`))));
    } else if (r.luck_cycles?.reason_zh_tw) {
      wrap.append(h('p', 'small', `${tr('luck')}：${r.luck_cycles.reason_zh_tw}`));
    }
  } else {
    const pp = r.pillars_partial;
    wrap.append(kvList(['year', 'month', 'day', 'hour'].map((k) => {
      const x = pp[k];
      const v = x.certain ? x.value
        : x.candidates ? `${tr('candidates')}${lang === 'en' ? ': ' : '：'}${x.candidates.map((c) => `${c.value}（${c.local_time_from}–${c.local_time_to}）`).join('、')}`
          : x.reason_zh_tw;
      return [tr('pillar')[k], v];
    })));
  }
  return wrap;
}

function rawZiwei(r) {
  const c = r.chart;
  const wrap = h('div', 'raw__body');
  wrap.append(kvList([
    [tr('zLunar'), c.lunar_date], [tr('zGanzhi'), c.chinese_date], [tr('zHour'), `${c.time_label}（${c.time_range}）`],
    [tr('zClass'), c.five_elements_class], [tr('zSoul'), c.soul_star], [tr('zBody'), c.body_star],
  ]));
  const byName = Object.fromEntries(c.palaces.map((p) => [p.name, p]));
  const grid = h('div', 'palace-grid');
  for (const name of PALACE_ORDER) {
    const p = byName[name];
    if (!p) continue;
    grid.append(h('div', `palace${name === '命宮' ? ' palace--life' : ''}`,
      h('p', 'palace__name', `${name}${p.is_body_palace ? `・${tr('zBodyPalace')}` : ''}`, h('span', null, `${p.stem}${p.branch}`)),
      h('p', 'palace__major', p.major_stars.length ? p.major_stars.map((s) => `${s.name}${s.brightness ? `(${s.brightness})` : ''}${s.mutagen ? `化${s.mutagen}` : ''}`).join(' ') : '—'),
      p.minor_stars.length ? h('p', 'palace__minor', p.minor_stars.map((s) => `${s.name}${s.mutagen ? `化${s.mutagen}` : ''}`).join(' ')) : null,
    ));
  }
  wrap.append(grid);
  return wrap;
}

function rawAstro(r) {
  const wrap = h('div', 'raw__body');
  const name = (b) => (lang === 'en' ? b : BODY_ZH[b] ?? b);
  if (r.time_known) {
    wrap.append(table([tr('aBody'), tr('aSign'), tr('aDeg'), tr('aHouse'), tr('aRetro')],
      r.bodies.map((b) => [name(b.body), signName(b.sign), fmtDeg(b.degree_in_sign), b.house ?? '—', b.retrograde ? 'R' : ''])));
    const a = r.angles;
    wrap.append(kvList([[tr('aAngles'), `${tr('asc')} ${signName(E.signOf(a.asc))} ${fmtDeg(a.asc % 30)}　${tr('mc')} ${signName(E.signOf(a.mc))} ${fmtDeg(a.mc % 30)}`]]));
    const major = r.aspects.filter((x) => ASPECT[x.type]).sort((p, q) => p.orb - q.orb).slice(0, 10);
    if (major.length) {
      wrap.append(h('p', 'raw__sub', tr('aAspects')));
      wrap.append(h('ul', 'chips chips--plain', major.map((x) => h('li', 'chip', `${name(x.a)} ${ASPECT[x.type][lang === 'en' ? 1 : 0]} ${name(x.b)} ${x.orb.toFixed(1)}°`))));
    }
  } else {
    wrap.append(table([tr('aBody'), tr('aSign'), tr('aRange')],
      r.bodies.map((b) => [name(b.body), b.sign_candidates ? b.sign_candidates.map(signName).join(' / ') : signName(b.sign), b.longitude_range ? `${fmtDeg(b.longitude_range[0] % 30)} – ${fmtDeg(b.longitude_range[1] % 30)}` : ''])));
  }
  return wrap;
}

function rawNum(r) {
  const nn = r.name_numbers;
  return h('div', 'raw__body', kvList([
    [tr('nLP'), `${r.life_path.value}`],
    [tr('nSteps'), `${r.life_path.components.month} + ${r.life_path.components.day} + ${r.life_path.components.year} → ${r.life_path.steps.join(' → ')}`],
    [tr('nBirthday'), r.birthday.value],
    r.personal_year ? [tr('nPY'), r.personal_year.value] : null,
    nn?.status === 'ok' ? [tr('nExp'), nn.expression.value] : null,
    nn?.status === 'ok' && nn.soul_urge.value ? [tr('nSoul'), nn.soul_urge.value] : null,
    nn?.status === 'ok' && nn.personality.value ? [tr('nPers'), nn.personality.value] : null,
  ]), nn?.status === 'unsupported-script' ? h('p', 'small', tr('nUnsupported')) : null);
}

// ───────── 語言 ─────────
document.addEventListener('solu:lang', (e) => {
  lang = e.detail;
  fillSelects();
  if (state) render();
});
fillSelects();
