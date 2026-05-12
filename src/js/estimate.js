/* ============================================================
 * estimate.js — wellness/estimate/ ページの 5 ステップフォーム制御
 * ------------------------------------------------------------
 * - 価格データは PROGRAMS / STAY_PER_NIGHT に集約（差し替え容易）
 * - 状態は単一の state オブジェクトで管理
 * - 任意の入力変更で render() を再呼び出し → 全 UI を再描画
 * - 送信は mailto で整形ボディを開く（バックエンド不要・初版）
 *
 * 価格はすべて仮置き（※ 実数値要確認 — 05_remaining_tasks.md）
 * ============================================================ */

// =====================================================
// データ — 治療メニューと価格レンジ
// =====================================================
const PROGRAMS = {
  '01': {
    label: '先端医療リトリート',
    sub:   'Regenerative Medicine',
    desc:  '幹細胞・エクソソーム療法を、北海道の自然環境とともに。',
    treatments: [
      { id: 'exosome',  name: 'エクソソーム療法（1回）',           min:  80000, max: 200000 },
      { id: 'hydrogen', name: '水素療法 BOX（1回）',                min:  30000, max:  60000 },
      { id: 'radon',    name: 'ラドン療法 カプセル/サウナ（1回）',  min:  20000, max:  50000 },
      { id: 'qeeg',     name: 'QEEG 脳波測定 + PBM ケア',           min:  50000, max: 120000 },
      { id: 'stem',     name: '幹細胞培養上清液 点滴（1回）',       min: 100000, max: 300000 },
    ],
  },
  '02': {
    label: 'プレミアム人間ドック',
    sub:   'Comprehensive Health Check',
    desc:  '最新の画像診断機器による一日完結の総合健診。',
    treatments: [
      { id: 'pet-ct',       name: 'PET-CT 検査',                  min: 200000, max: 400000 },
      { id: 'brain-mri',    name: '脳ドック (MRI)',                min:  50000, max: 120000 },
      { id: 'cardio',       name: '循環器精密検査',                min: 100000, max: 250000 },
      { id: 'cancer-early', name: 'がん超早期発見プログラム',      min: 300000, max: 600000 },
      { id: 'opinion',      name: '所見書 多言語翻訳（英・中）',   min:  20000, max:  50000 },
    ],
  },
  '03': {
    label: '温泉と森のリトリート',
    sub:   'Onsen & Forest Bathing',
    desc:  '泉質の異なる名湯巡り、森林浴、ヨガ・瞑想。',
    treatments: [
      { id: 'onsen-tour',  name: '名湯巡り（5日間プラン）',           min: 250000, max: 500000 },
      { id: 'private-villa', name: 'プライベート温泉ヴィラ滞在（1泊）', min: 150000, max: 400000 },
      { id: 'yoga',        name: '専属ヨガ・瞑想インストラクター（1日）', min:  50000, max: 120000 },
      { id: 'aroma',       name: '出張アロマ・指圧（90分）',           min:  30000, max:  80000 },
      { id: 'forest-guide', name: '森林浴プログラム + 専門ガイド（半日）', min:  40000, max: 100000 },
    ],
  },
  '04': {
    label: '美食×健康ガストロノミー',
    sub:   'Wellness Gastronomy',
    desc:  'ミシュラン星付きシェフ、生産者訪問、栄養設計献立。',
    treatments: [
      { id: 'private-dinner', name: 'シェフ貸切ディナー（1晩）',           min:  80000, max: 250000 },
      { id: 'farm-tour',      name: '生産者訪問・収穫体験（1日）',         min:  50000, max: 150000 },
      { id: 'nutrition',      name: '専門栄養士による食事設計 + 滞在指導', min:  80000, max: 200000 },
      { id: 'wine-pairing',   name: 'ソムリエペアリング（1晩）',           min:  30000, max:  80000 },
    ],
  },
};

// 滞在グレード × 1泊 × 1名 の単価レンジ
const STAY_PER_NIGHT = {
  standard: { label: 'スタンダード（高級ホテル相当）', min:  30000, max:  60000 },
  premium:  { label: 'プレミアム（ラグジュアリーシャレー）', min:  80000, max: 150000 },
  luxury:   { label: 'ラグジュアリー（一棟貸しヴィラ）',     min: 200000, max: 400000 },
};

const SEASONS = {
  spring: '春（4–5月）',
  summer: '夏（6–8月）',
  autumn: '秋（9–11月）',
  winter: '冬（12–3月）',
};

const LANGS = {
  ja: '日本語',
  en: 'English',
  zh: '中文',
};

// =====================================================
// 状態
// =====================================================
const state = {
  step: 1,
  programs: new Set(),     // ['01', '03']
  treatments: new Set(),   // ['exosome', 'onsen-tour', ...]
  stay: { nights: 5, people: 2, grade: 'premium', family: false, season: 'autumn' },
  contact: { name: '', country: '', lang: 'ja', email: '', phone: '', message: '' },
};

const TOTAL_STEPS = 5;

// =====================================================
// ユーティリティ
// =====================================================
const yen = (n) => '¥' + Math.round(n).toLocaleString('ja-JP');

function findTreatment(tid) {
  for (const pid of Object.keys(PROGRAMS)) {
    const t = PROGRAMS[pid].treatments.find(x => x.id === tid);
    if (t) return { ...t, pid };
  }
  return null;
}

function calcTotal() {
  let min = 0, max = 0;
  for (const tid of state.treatments) {
    const t = findTreatment(tid);
    if (t) { min += t.min; max += t.max; }
  }
  const stay = STAY_PER_NIGHT[state.stay.grade];
  if (stay) {
    const factor = state.stay.nights * state.stay.people;
    min += stay.min * factor;
    max += stay.max * factor;
  }
  return { min, max };
}

// =====================================================
// 各ステップのレンダラー
// =====================================================
function renderStep1() {
  const grid = document.getElementById('step1-grid');
  grid.innerHTML = '';
  for (const [pid, p] of Object.entries(PROGRAMS)) {
    const checked = state.programs.has(pid);
    const el = document.createElement('label');
    el.className = 'program-toggle' + (checked ? ' checked' : '');
    el.innerHTML = `
      <input type="checkbox" ${checked ? 'checked' : ''}>
      <div class="num">— ${pid}</div>
      <h3>${p.label}</h3>
      <div class="sub-en">${p.sub}</div>
      <div class="desc">${p.desc}</div>
    `;
    el.querySelector('input').addEventListener('change', (e) => {
      if (e.target.checked) state.programs.add(pid);
      else {
        state.programs.delete(pid);
        // プログラム解除に伴い、関連 treatments も外す
        for (const t of PROGRAMS[pid].treatments) state.treatments.delete(t.id);
      }
      el.classList.toggle('checked', e.target.checked);
      updateNav();
    });
    grid.appendChild(el);
  }
}

function renderStep2() {
  const wrap = document.getElementById('step2-treatments');
  wrap.innerHTML = '';
  if (state.programs.size === 0) {
    wrap.innerHTML = '<div class="treatment-empty">前のステップでプログラムを 1 つ以上選択してください。</div>';
    return;
  }
  for (const pid of state.programs) {
    const p = PROGRAMS[pid];
    const group = document.createElement('div');
    group.className = 'treatment-group';
    group.innerHTML = `
      <h3>— ${pid}　${p.label}</h3>
      <div class="sub-en">${p.sub}</div>
      <ul class="treatment-list"></ul>
    `;
    const ul = group.querySelector('ul');
    for (const t of p.treatments) {
      const li = document.createElement('li');
      const checked = state.treatments.has(t.id);
      const label = document.createElement('label');
      label.innerHTML = `
        <input type="checkbox" ${checked ? 'checked' : ''}>
        <span class="name">${t.name}</span>
        <span class="price">${yen(t.min)} 〜 ${yen(t.max)}</span>
      `;
      label.querySelector('input').addEventListener('change', (e) => {
        if (e.target.checked) state.treatments.add(t.id);
        else state.treatments.delete(t.id);
      });
      li.appendChild(label);
      ul.appendChild(li);
    }
    group.appendChild(ul);
    wrap.appendChild(group);
  }
}

function renderStep3() {
  // 既存 input に値を反映
  document.getElementById('field-nights').value = state.stay.nights;
  document.getElementById('field-people').value = state.stay.people;
  document.getElementById('field-family').checked = state.stay.family;

  // ラジオ風ボタンの選択状態
  document.querySelectorAll('.radio-row[data-field="grade"] label').forEach(l => {
    l.classList.toggle('selected', l.dataset.value === state.stay.grade);
  });
  document.querySelectorAll('.radio-row[data-field="season"] label').forEach(l => {
    l.classList.toggle('selected', l.dataset.value === state.stay.season);
  });
}

function renderStep4() {
  document.getElementById('field-name').value = state.contact.name;
  document.getElementById('field-country').value = state.contact.country;
  document.getElementById('field-lang').value = state.contact.lang;
  document.getElementById('field-email').value = state.contact.email;
  document.getElementById('field-phone').value = state.contact.phone;
  document.getElementById('field-message').value = state.contact.message;
}

function renderStep5() {
  const wrap = document.getElementById('step5-summary');
  const { min, max } = calcTotal();
  const programNames = [...state.programs].map(pid => `— ${pid}　${PROGRAMS[pid].label}`).join('<br>') || '（未選択）';
  const treatmentRows = [...state.treatments].map(tid => {
    const t = findTreatment(tid);
    return t ? `<div class="row"><span class="name">${t.name}</span><span class="val">${yen(t.min)} 〜 ${yen(t.max)}</span></div>` : '';
  }).join('') || '<div class="row"><span class="name" style="color:var(--ink-mute)">（治療メニュー未選択）</span></div>';

  const stay = STAY_PER_NIGHT[state.stay.grade];
  const stayMin = stay.min * state.stay.nights * state.stay.people;
  const stayMax = stay.max * state.stay.nights * state.stay.people;

  wrap.innerHTML = `
    <div class="summary-section">
      <h4>選択プログラム</h4>
      <div class="row"><span class="name">${programNames}</span></div>
    </div>

    <div class="summary-section">
      <h4>詳細メニュー</h4>
      ${treatmentRows}
    </div>

    <div class="summary-section">
      <h4>滞在条件</h4>
      <div class="row"><span class="name">滞在日数</span><span class="val">${state.stay.nights} 泊</span></div>
      <div class="row"><span class="name">人数</span><span class="val">${state.stay.people} 名</span></div>
      <div class="row"><span class="name">宿のグレード</span><span class="val">${stay.label}</span></div>
      <div class="row"><span class="name">ご家族同伴</span><span class="val">${state.stay.family ? 'あり' : 'なし'}</span></div>
      <div class="row"><span class="name">ご希望の季節</span><span class="val">${SEASONS[state.stay.season]}</span></div>
      <div class="row"><span class="name">滞在費（参考小計）</span><span class="val">${yen(stayMin)} 〜 ${yen(stayMax)}</span></div>
    </div>

    <div class="summary-section">
      <h4>お客様情報</h4>
      <div class="row"><span class="name">お名前</span><span class="val">${state.contact.name || '—'}</span></div>
      <div class="row"><span class="name">国・地域</span><span class="val">${state.contact.country || '—'}</span></div>
      <div class="row"><span class="name">対応希望言語</span><span class="val">${LANGS[state.contact.lang] || '—'}</span></div>
      <div class="row"><span class="name">メール</span><span class="val">${state.contact.email || '—'}</span></div>
      <div class="row"><span class="name">電話</span><span class="val">${state.contact.phone || '—'}</span></div>
    </div>

    <div class="total-block">
      <div class="label">ESTIMATED TOTAL（参考）</div>
      <div class="amount">${yen(min)}<span class="sep">〜</span>${yen(max)}</div>
      <div class="small">滞在費 + 治療メニュー（医療滞在中の食事 / 移動 / コーディネーション費は別途）</div>
    </div>

    <div class="disclaimer">
      <p>※ 上記は当社が公開している標準レンジに基づく試算であり、最終費用は別途お見積もりとなります。</p>
      <p>※ 医療行為・診療内容・施術費は、提携医療機関（ミラクリニック等）の医師の判断および同機関の料金規定によります。</p>
      <p>※ 航空券・ビザ申請費・コンシェルジュ費・移動費・税は別途いただきます。</p>
      <p>※ 価格は仮置きです。クライアント実費確認後の正式版に差し替えます。</p>
    </div>
  `;
}

// =====================================================
// バリデーション
// =====================================================
function isStepValid(step) {
  switch (step) {
    case 1: return state.programs.size > 0;
    case 2: return true;  // 任意（治療を 1 つも選ばなくても先に進める）
    case 3: return state.stay.nights >= 1 && state.stay.people >= 1;
    case 4: {
      const c = state.contact;
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email);
      return c.name.trim() && emailOk;
    }
    case 5: return true;
    default: return false;
  }
}

// =====================================================
// ナビゲーション
// =====================================================
function showStep(n) {
  state.step = Math.max(1, Math.min(TOTAL_STEPS, n));
  document.querySelectorAll('.step-panel').forEach(p => p.classList.remove('active'));
  document.getElementById(`step-${state.step}`).classList.add('active');

  document.querySelectorAll('.step-pill').forEach((el, i) => {
    el.classList.remove('active', 'done');
    if (i + 1 < state.step) el.classList.add('done');
    if (i + 1 === state.step) el.classList.add('active');
  });

  // ステップ別の再レンダリング
  if (state.step === 2) renderStep2();
  if (state.step === 3) renderStep3();
  if (state.step === 4) renderStep4();
  if (state.step === 5) renderStep5();

  updateNav();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateNav() {
  const prev = document.getElementById('btn-prev');
  const next = document.getElementById('btn-next');
  const submit = document.getElementById('btn-submit');
  const meta = document.getElementById('step-meta');

  prev.disabled = state.step === 1;

  if (state.step === TOTAL_STEPS) {
    next.style.display = 'none';
    submit.style.display = 'inline-block';
  } else {
    next.style.display = 'inline-block';
    submit.style.display = 'none';
    next.disabled = !isStepValid(state.step);
  }

  meta.innerHTML = `<span class="current">${String(state.step).padStart(2, '0')}</span> / ${String(TOTAL_STEPS).padStart(2, '0')}`;
}

// =====================================================
// 送信（mailto 整形）
// =====================================================
function buildEmailBody() {
  const { min, max } = calcTotal();
  const lines = [];
  lines.push('【ウェルネス・医療滞在 概算ご相談】');
  lines.push('');
  lines.push('▼ ご希望プログラム');
  for (const pid of state.programs) lines.push(`  - ${pid} ${PROGRAMS[pid].label}`);
  lines.push('');
  lines.push('▼ 詳細メニュー');
  if (state.treatments.size === 0) {
    lines.push('  （未選択）');
  } else {
    for (const tid of state.treatments) {
      const t = findTreatment(tid);
      if (t) lines.push(`  - ${t.name}: ${yen(t.min)} 〜 ${yen(t.max)}`);
    }
  }
  lines.push('');
  lines.push('▼ 滞在条件');
  lines.push(`  - 滞在日数: ${state.stay.nights} 泊`);
  lines.push(`  - 人数: ${state.stay.people} 名`);
  lines.push(`  - 宿のグレード: ${STAY_PER_NIGHT[state.stay.grade].label}`);
  lines.push(`  - ご家族同伴: ${state.stay.family ? 'あり' : 'なし'}`);
  lines.push(`  - ご希望の季節: ${SEASONS[state.stay.season]}`);
  lines.push('');
  lines.push('▼ 概算金額（参考）');
  lines.push(`  ${yen(min)} 〜 ${yen(max)}`);
  lines.push('');
  lines.push('▼ お客様情報');
  lines.push(`  - お名前: ${state.contact.name}`);
  lines.push(`  - 国・地域: ${state.contact.country}`);
  lines.push(`  - 対応希望言語: ${LANGS[state.contact.lang]}`);
  lines.push(`  - メール: ${state.contact.email}`);
  lines.push(`  - 電話: ${state.contact.phone}`);
  lines.push('');
  if (state.contact.message) {
    lines.push('▼ メッセージ');
    lines.push(state.contact.message);
    lines.push('');
  }
  lines.push('---');
  lines.push('※ 上記は当サイト試算による概算です。最終費用は別途お見積もりとなります。');
  return lines.join('\n');
}

function submitForm() {
  const body = encodeURIComponent(buildEmailBody());
  const subject = encodeURIComponent('【ウェルネス概算ご相談】' + (state.contact.name || '無題'));
  window.location.href = `mailto:info@hokkaido-stt.com?subject=${subject}&body=${body}`;
}

// =====================================================
// 初期化
// =====================================================
document.addEventListener('DOMContentLoaded', () => {
  renderStep1();

  // ステップ 3 のラジオ風ボタン
  document.querySelectorAll('.radio-row').forEach(row => {
    const field = row.dataset.field;
    row.querySelectorAll('label').forEach(l => {
      l.addEventListener('click', () => {
        const v = l.dataset.value;
        if (field === 'grade') state.stay.grade = v;
        if (field === 'season') state.stay.season = v;
        renderStep3();
      });
    });
  });

  // ステップ 3 のテキスト/数値 input
  document.getElementById('field-nights').addEventListener('input', e => state.stay.nights = parseInt(e.target.value, 10) || 0);
  document.getElementById('field-people').addEventListener('input', e => state.stay.people = parseInt(e.target.value, 10) || 0);
  document.getElementById('field-family').addEventListener('change', e => state.stay.family = e.target.checked);

  // ステップ 4 のフィールド
  ['name', 'country', 'lang', 'email', 'phone', 'message'].forEach(k => {
    const el = document.getElementById(`field-${k}`);
    if (!el) return;
    el.addEventListener('input', e => { state.contact[k] = e.target.value; updateNav(); });
  });

  // ナビゲーションボタン
  document.getElementById('btn-prev').addEventListener('click', () => showStep(state.step - 1));
  document.getElementById('btn-next').addEventListener('click', () => {
    if (isStepValid(state.step)) showStep(state.step + 1);
  });
  document.getElementById('btn-submit').addEventListener('click', submitForm);

  // URL クエリ ?program=01 で初期選択
  const params = new URLSearchParams(window.location.search);
  const preselect = params.get('program');
  if (preselect && PROGRAMS[preselect]) {
    state.programs.add(preselect);
    renderStep1();
  }

  showStep(1);
});
