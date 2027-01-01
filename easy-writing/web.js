/* 쉬운 글쓰기 — 웹판(GitHub Pages) 전용
   - 내 AI 키: Claude·제미나이·챗GPT. 키는 이 기기에만 저장(서버로 보내지 않음, 그 AI 회사에만 보냄)
   - 기기 저장: IndexedDB 우선(같은 주소의 다른 앱과 작은 저장 칸을 나눠 쓰지 않게), localStorage는 덤
   - 내려받기: Word·그림 카드 파일을 브라우저 다운로드로
   이 파일이 모든 준비를 마친 뒤 app.js를 불러옴 */
(function () {
'use strict';
const EW = window.EW;
const DBN = 'easywrite', ST = 'kv', KEYS = 'easywrite.keys';
const cache = {};
let idb = null;

/* ---------- 기기 저장 ---------- */
function openIdb() {
  return new Promise(res => {
    try {
      const rq = indexedDB.open(DBN, 1);
      rq.onupgradeneeded = () => { try { rq.result.createObjectStore(ST); } catch (e) { /* 있음 */ } };
      rq.onsuccess = () => res(rq.result);
      rq.onerror = () => res(null);
      rq.onblocked = () => res(null);
    } catch (e) { res(null); }
  });
}
function idbAll(db) {
  return new Promise(res => {
    try {
      const out = {}, tx = db.transaction(ST, 'readonly'), os = tx.objectStore(ST);
      const rq = os.openCursor();
      rq.onsuccess = () => { const c = rq.result; if (c) { out[c.key] = c.value; c.continue(); } else res(out); };
      rq.onerror = () => res(out);
    } catch (e) { res({}); }
  });
}
function idbPut(k, v) {
  if (!idb) return;
  try { const tx = idb.transaction(ST, 'readwrite'); if (v == null) tx.objectStore(ST).delete(k); else tx.objectStore(ST).put(v, k); } catch (e) { /* 못 함 */ }
}
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsPut(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* 저장 칸이 꽉 참: IndexedDB에는 있음 */ } }
function get(k) { return k in cache ? cache[k] : null; }
function put(k, v) { cache[k] = v; idbPut(k, v); lsPut(k, v); }

/* ---------- 내 AI 키 ---------- */
function keys() { try { return JSON.parse(get(KEYS) || '{}') || {}; } catch (e) { return {}; } }
function key(ai) { return (keys()[ai] || '').trim(); }
function setKey(ai, v) { const k = keys(); if (v) k[ai] = v; else delete k[ai]; put(KEYS, JSON.stringify(k)); SAMPLES = {}; }
function mask(ai) { const k = key(ai); return k ? '(…' + k.slice(-4) + ')' : ''; }
function looksOk(ai, v) {
  if (!v || /\s/.test(v) || v.length < 20) return false;
  if (ai === 'claude') return /^sk-ant-/.test(v);
  if (ai === 'chatgpt') return /^sk-/.test(v);
  return true;
}
const KEY_URL = { claude: 'https://platform.claude.com/settings/keys', gemini: 'https://aistudio.google.com/apikey', chatgpt: 'https://platform.openai.com/api-keys' };
function keyUrl(ai) { return KEY_URL[ai] || KEY_URL.gemini; }

/* ---------- AI 부르기 ---------- */
const err = (code, extra) => Object.assign(new Error(code), { code }, extra || {});
function jsonOf(text) {
  let s = String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  try { return JSON.parse(s); } catch (e) { /* 아래 */ }
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a >= 0 && b > a) { try { return JSON.parse(s.slice(a, b + 1)); } catch (e) { /* 아래 */ } }
  throw err('invalid_json', { text });
}
async function readErr(r) { let j = null; try { j = await r.json(); } catch (e) { /* 없음 */ } return j && j.error ? j.error : {}; }

/* Claude: Anthropic SDK (브라우저에서 바로 부름) */
let AnthropicP = null;
async function callClaude(k, prompt, signal) {
  if (!AnthropicP) AnthropicP = import('https://esm.sh/@anthropic-ai/sdk').then(m => m.default || m.Anthropic);
  const Anthropic = await AnthropicP;
  const client = new Anthropic({ apiKey: k, dangerouslyAllowBrowser: true, maxRetries: 1 });
  let r;
  try {
    r = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 16000,
      output_config: { effort: 'low' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      messages: [{ role: 'user', content: prompt }]
    }, { signal });
  } catch (e) {
    if (signal && signal.aborted) throw err('cancelled');
    const st = e && e.status, msg = String((e && e.message) || '');
    if (st === 401 || st === 403) throw err('bad_key');
    if (st === 429) throw err('rate_limited');
    if (st === 400 && /credit|billing|balance/i.test(msg)) throw err('no_credit');
    throw err('failed');
  }
  if (r.stop_reason === 'refusal') throw err('refused');
  return r.content.filter(b => b.type === 'text').map(b => b.text).join('').trim();
}
/* 모델 이름은 때때로 바뀌고 끝남(2026-12: gpt-5-mini 12/11 종료, gemini-2.5-flash 404).
   먼저 아래 후보를 차례로 쓰고, 모두 「모델 없음」이면 그 키로 쓸 수 있는 모델 목록에서 골라 씀 */
const isModelErr = (st, msg, code) => st === 404 || code === 'model_not_found' || (st === 400 && /model/i.test(msg) && !/api.?key/i.test(msg));
/* 제미나이 (무료 키) */
const GEM_MODELS = ['gemini-flash-latest', 'gemini-3.6-flash', 'gemini-3.5-flash-lite'];
async function gemList(k, signal) {
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': k }, signal });
    if (!r.ok) return [];
    const j = await r.json();
    return (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent') && /flash/i.test(m.name) && !/(image|tts|audio|live|embed|preview)/i.test(m.name))
      .map(m => String(m.name).replace(/^models\//, ''));
  } catch (e) { return []; }
}
async function gemOnce(k, m, prompt, signal, json) {
  let r;
  try {
    r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + m + ':generateContent', {
      method: 'POST', signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: json ? { responseMimeType: 'application/json' } : {} })
    });
  } catch (e) { if (signal && signal.aborted) throw err('cancelled'); throw err('failed'); }
  if (!r.ok) {
    const e = await readErr(r), msg = String(e.message || '') + ' ' + String(e.status || '');
    if (r.status === 429) throw err('rate_limited');
    if (r.status === 401 || r.status === 403 || /API.?key|API_KEY_INVALID|PERMISSION_DENIED/i.test(msg)) throw err('bad_key');
    if (isModelErr(r.status, msg, '')) return null;
    throw err('failed');
  }
  const j = await r.json();
  const c = j && j.candidates && j.candidates[0];
  const t = c && c.content && Array.isArray(c.content.parts) ? c.content.parts.map(p => p.text || '').join('').trim() : '';
  if (!t) throw err('refused');
  return t;
}
let gemOk = null;
async function callGemini(k, prompt, signal, json) {
  const tried = [];
  for (const m of (gemOk ? [gemOk] : []).concat(GEM_MODELS)) {
    if (tried.includes(m)) continue; tried.push(m);
    const t = await gemOnce(k, m, prompt, signal, json); if (t != null) { gemOk = m; return t; }
  }
  for (const m of (await gemList(k, signal)).filter(x => !tried.includes(x)).slice(0, 3)) {
    const t = await gemOnce(k, m, prompt, signal, json); if (t != null) { gemOk = m; return t; }
  }
  throw err('failed');
}
/* 챗GPT: Responses API (새 모델은 이쪽) */
const GPT_MODELS = ['gpt-6-luna', 'gpt-6.1-terra', 'gpt-4o-mini'];
async function gptList(k, signal) {
  try {
    const r = await fetch('https://api.openai.com/v1/models', { headers: { Authorization: 'Bearer ' + k }, signal });
    if (!r.ok) return [];
    const j = await r.json();
    const ids = (j.data || []).map(m => String(m.id)).filter(id => /^gpt-/.test(id) && !/(audio|realtime|transcribe|tts|image|search|codex|instruct|\d{4}-\d\d-\d\d)/.test(id));
    return ids.sort((a, b) => (/mini|luna|nano/.test(b) - /mini|luna|nano/.test(a)) || b.localeCompare(a));
  } catch (e) { return []; }
}
async function gptOnce(k, m, prompt, signal) {
  let r;
  try {
    r = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST', signal,
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + k },
      body: JSON.stringify({ model: m, input: prompt })
    });
  } catch (e) { if (signal && signal.aborted) throw err('cancelled'); throw err('failed'); }
  if (!r.ok) {
    const e = await readErr(r), code = String(e.code || ''), msg = String(e.message || '');
    if (r.status === 401 || r.status === 403) throw err('bad_key');
    if (r.status === 429) throw err(code === 'insufficient_quota' ? 'no_credit' : 'rate_limited');
    if (isModelErr(r.status, msg, code)) return null;
    throw err('failed');
  }
  const j = await r.json();
  let t = typeof j.output_text === 'string' ? j.output_text : '';
  if (!t && Array.isArray(j.output)) t = j.output.filter(o => o && o.type === 'message').flatMap(o => o.content || []).filter(c => c && (c.type === 'output_text' || c.type === 'text')).map(c => c.text || '').join('');
  t = String(t || '').trim();
  if (!t) throw err('refused');
  return t;
}
let gptOk = null;
async function callGpt(k, prompt, signal) {
  const tried = [];
  for (const m of (gptOk ? [gptOk] : []).concat(GPT_MODELS)) {
    if (tried.includes(m)) continue; tried.push(m);
    const t = await gptOnce(k, m, prompt, signal); if (t != null) { gptOk = m; return t; }
  }
  for (const m of (await gptList(k, signal)).filter(x => !tried.includes(x)).slice(0, 3)) {
    const t = await gptOnce(k, m, prompt, signal); if (t != null) { gptOk = m; return t; }
  }
  throw err('failed');
}
const CALL = { claude: callClaude, gemini: callGemini, chatgpt: callGpt };
let SAMPLES = {};
function sample(ai) {
  if (SAMPLES[ai]) return SAMPLES[ai];
  const call = CALL[ai] || callClaude;
  const f = async (prompt, o) => ({ text: await call(key(ai), prompt, o && o.signal, false), truncated: false });
  f.json = async (prompt, o) => jsonOf(await call(key(ai), prompt, o && o.signal, true));
  SAMPLES[ai] = f; return f;
}

/* ---------- 내려받기 ---------- */
const downloads = {
  save: async ({ filename, data }) => {
    const blob = data instanceof Blob ? data : new Blob([data]);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = filename; a.rel = 'noopener';
    document.body.append(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }
};

/* ---------- 화면 글자 ---------- */
const TX = {
  ko: {
    key_title: '내 {ai} 키', key_have: '{ai} 키가 이 기기에 있습니다', key_none: '키를 넣으면 버튼 한 번으로 {ai}가 사정에 꼭 맞는 초안을 씁니다. 키가 없어도 미리 넣어 둔 인사말과 틀로 초안이 바로 나옵니다.',
    key_ph: '여기에 키를 붙여 넣으세요', key_save: '키 저장', key_del: '키 지우기', key_how: '키 받는 방법',
    key_saved: '키를 저장했습니다. 이제 버튼 한 번으로 초안이 나옵니다.', key_deleted: '키를 지웠습니다',
    key_bad: '키가 맞지 않습니다. 설정에서 키를 다시 넣어 주세요. 이번에는 미리 넣어 둔 초안으로 씁니다.',
    key_bad_form: '키 모양이 맞지 않습니다. 처음부터 끝까지 빠짐없이 붙여 넣어 주세요.',
    key_credit: '이 키에 남은 금액이 없습니다. 그 회사 누리집에서 결제 카드나 금액을 넣어 주세요. 이번에는 복사 방법으로 씁니다.',
    key_copy: '복사 방법으로 씁니다.',
    key_safe: '키는 이 휴대폰·컴퓨터에만 저장되고, 글을 쓸 때 그 AI 회사에만 보내집니다. 다른 사람에게 키를 보여 주지 마세요.',
    kg_open: '{ai} 키 받는 곳 열기', kg_back: '← 설정으로',
    kg_intro_claude: 'Claude 키는 카드를 등록하고 금액을 넣어야 쓸 수 있습니다. 쓴 만큼 돈이 나갑니다(초안 한 번에 몇십 원 정도).',
    kg_intro_gemini: '제미나이 키는 구글 계정만 있으면 무료로 받을 수 있습니다. 가장 쉽습니다.',
    kg_intro_chatgpt: '챗GPT 키는 카드를 등록하고 금액을 넣어야 쓸 수 있습니다. 챗GPT 유료 구독과는 따로입니다.',
    kg_claude: '아래 「Claude 키 받는 곳 열기」를 누릅니다.\n이메일이나 구글 계정으로 로그인합니다(처음이면 가입).\nBilling(결제)에서 카드를 넣고 금액(예: 5달러)을 충전합니다.\nAPI Keys에서 「Create Key」(키 만들기)를 누르고 이름을 적습니다.\n나온 키(sk-ant-로 시작)를 복사합니다. 한 번만 보이니 바로 복사하세요.\n이 앱 ☰ → 설정 → 「쓰는 AI」에서 Claude를 고르고, 키 칸에 붙여 넣고 「키 저장」을 누릅니다.',
    kg_gemini: '아래 「제미나이 키 받는 곳 열기」를 누릅니다.\n구글 계정으로 로그인합니다.\n「Create API key」(API 키 만들기)를 누릅니다. 처음이면 약관 동의를 묻습니다.\n나온 키(AIza로 시작하는 긴 글자)를 복사합니다.\n이 앱 ☰ → 설정 → 「쓰는 AI」에서 제미나이를 고르고, 키 칸에 붙여 넣고 「키 저장」을 누릅니다.',
    kg_chatgpt: '아래 「챗GPT 키 받는 곳 열기」를 누릅니다.\n챗GPT 계정으로 로그인합니다.\nBilling(결제)에서 카드를 넣고 금액(예: 5달러)을 충전합니다.\nAPI keys에서 「Create new secret key」(새 키 만들기)를 누릅니다.\n나온 키(sk-로 시작)를 복사합니다. 한 번만 보이니 바로 복사하세요.\n이 앱 ☰ → 설정 → 「쓰는 AI」에서 챗GPT를 고르고, 키 칸에 붙여 넣고 「키 저장」을 누릅니다.'
  },
  en: {
    key_title: 'My {ai} key', key_have: 'A {ai} key is saved on this device', key_none: 'With a key, {ai} writes drafts that fit your situation at one tap. Without one, ready-made greetings and templates still give you a draft right away.',
    key_ph: 'Paste your key here', key_save: 'Save key', key_del: 'Delete key', key_how: 'How to get a key',
    key_saved: 'Key saved. Drafts now come at one tap.', key_deleted: 'Key deleted',
    key_bad: 'The key did not work. Enter it again in Settings. Using a ready-made draft this time.',
    key_bad_form: 'That does not look like a key. Paste the whole key, start to end.',
    key_credit: 'This key has no credit left. Add a card or credit on that company\u2019s site. Using the copy method this time.',
    key_copy: 'Using the copy method.',
    key_safe: 'The key stays on this phone or computer and is sent only to that AI company when you write. Do not show it to others.',
    kg_open: 'Open the {ai} key page', kg_back: '\u2190 Back to Settings',
    kg_intro_claude: 'A Claude key needs a card and some credit. You pay for what you use (a short letter costs very little).',
    kg_intro_gemini: 'A Gemini key is free with a Google account. This is the easiest.',
    kg_intro_chatgpt: 'A ChatGPT key needs a card and some credit. It is separate from a ChatGPT subscription.',
    kg_claude: 'Tap \u201cOpen the Claude key page\u201d below.\nSign in with email or Google (sign up if new).\nIn Billing, add a card and some credit (for example $5).\nIn API Keys, tap \u201cCreate Key\u201d and give it a name.\nCopy the key (starts with sk-ant-). It is shown only once.\nIn this app: \u2630 \u2192 Settings \u2192 AI: pick Claude, paste the key, tap \u201cSave key\u201d.',
    kg_gemini: 'Tap \u201cOpen the Gemini key page\u201d below.\nSign in with your Google account.\nTap \u201cCreate API key\u201d. The first time, it asks you to accept the terms.\nCopy the key (a long code starting with AIza).\nIn this app: \u2630 \u2192 Settings \u2192 AI: pick Gemini, paste the key, tap \u201cSave key\u201d.',
    kg_chatgpt: 'Tap \u201cOpen the ChatGPT key page\u201d below.\nSign in with your ChatGPT account.\nIn Billing, add a card and some credit (for example $5).\nIn API keys, tap \u201cCreate new secret key\u201d.\nCopy the key (starts with sk-). It is shown only once.\nIn this app: \u2630 \u2192 Settings \u2192 AI: pick ChatGPT, paste the key, tap \u201cSave key\u201d.'
  },
  ja: { key_title: '自分の{ai}キー', key_have: '{ai}キーはこの端末にあります', key_none: 'キーを入れると、ボタン一つで{ai}が下書きを書きます。キーがなければ、これまでどおりコピーして貼り付ける方法で使えます。', key_ph: 'ここにキーを貼り付けてください', key_save: 'キーを保存', key_del: 'キーを消す', key_how: 'キーの取り方', key_saved: 'キーを保存しました', key_deleted: 'キーを消しました', key_bad: 'キーが合いません。設定でもう一度入れてください。今回はコピーする方法で使います。', key_bad_form: 'キーの形が合いません。最初から最後まで貼り付けてください。', key_credit: 'このキーの残高がありません。今回はコピーする方法で使います。', key_copy: 'コピーする方法で使います。', key_safe: 'キーはこの端末だけに保存され、書くときにそのAI会社だけに送られます。', kg_open: '{ai}のキーのページを開く', kg_back: '← 設定へ' },
  zh: { key_title: '我的{ai}密钥', key_have: '此设备已保存{ai}密钥', key_none: '填入密钥后，按一下按钮{ai}就会写草稿。没有密钥也可以像现在这样复制粘贴使用。', key_ph: '在这里粘贴密钥', key_save: '保存密钥', key_del: '删除密钥', key_how: '如何获取密钥', key_saved: '密钥已保存', key_deleted: '密钥已删除', key_bad: '密钥无效。请在设置中重新填写。这次使用复制的方法。', key_bad_form: '密钥格式不对。请完整粘贴。', key_credit: '此密钥没有余额。这次使用复制的方法。', key_copy: '使用复制的方法。', key_safe: '密钥只保存在这台设备上，写作时只发送给该AI公司。', kg_open: '打开{ai}密钥页面', kg_back: '← 返回设置' },
  es: { key_title: 'Mi clave de {ai}', key_have: 'Hay una clave de {ai} en este dispositivo', key_none: 'Con una clave, {ai} escribe borradores con un toque. Sin clave, sigue funcionando copiar y pegar.', key_ph: 'Pegue aquí su clave', key_save: 'Guardar clave', key_del: 'Borrar clave', key_how: 'Cómo obtener una clave', key_saved: 'Clave guardada', key_deleted: 'Clave borrada', key_bad: 'La clave no funcionó. Vuelva a ponerla en Ajustes. Esta vez se usa copiar y pegar.', key_bad_form: 'No parece una clave. Pegue la clave completa.', key_credit: 'Esta clave no tiene saldo. Esta vez se usa copiar y pegar.', key_copy: 'Se usa copiar y pegar.', key_safe: 'La clave queda solo en este dispositivo y solo se envía a esa empresa de IA al escribir.', kg_open: 'Abrir la página de claves de {ai}', kg_back: '← Volver a Ajustes' },
  de: { key_title: 'Mein {ai}-Schlüssel', key_have: 'Ein {ai}-Schlüssel ist auf diesem Gerät gespeichert', key_none: 'Mit einem Schlüssel schreibt {ai} Entwürfe mit einem Tipp. Ohne Schlüssel geht weiter Kopieren und Einfügen.', key_ph: 'Schlüssel hier einfügen', key_save: 'Schlüssel speichern', key_del: 'Schlüssel löschen', key_how: 'So bekommen Sie einen Schlüssel', key_saved: 'Schlüssel gespeichert', key_deleted: 'Schlüssel gelöscht', key_bad: 'Der Schlüssel hat nicht funktioniert. Bitte in den Einstellungen neu eingeben. Diesmal wird kopiert.', key_bad_form: 'Das sieht nicht wie ein Schlüssel aus. Bitte vollständig einfügen.', key_credit: 'Dieser Schlüssel hat kein Guthaben. Diesmal wird kopiert.', key_copy: 'Es wird kopiert und eingefügt.', key_safe: 'Der Schlüssel bleibt auf diesem Gerät und geht beim Schreiben nur an diese KI-Firma.', kg_open: '{ai}-Schlüsselseite öffnen', kg_back: '← Zu den Einstellungen' },
  fr: { key_title: 'Ma clé {ai}', key_have: 'Une clé {ai} est enregistrée sur cet appareil', key_none: 'Avec une clé, {ai} écrit les brouillons d\u2019un seul geste. Sans clé, le copier-coller marche toujours.', key_ph: 'Collez votre clé ici', key_save: 'Enregistrer la clé', key_del: 'Effacer la clé', key_how: 'Comment obtenir une clé', key_saved: 'Clé enregistrée', key_deleted: 'Clé effacée', key_bad: 'La clé n\u2019a pas marché. Saisissez-la de nouveau dans Réglages. Cette fois, copier-coller.', key_bad_form: 'Cela ne ressemble pas à une clé. Collez-la en entier.', key_credit: 'Cette clé n\u2019a plus de crédit. Cette fois, copier-coller.', key_copy: 'On utilise le copier-coller.', key_safe: 'La clé reste sur cet appareil et n\u2019est envoyée qu\u2019à cette société d\u2019IA quand vous écrivez.', kg_open: 'Ouvrir la page des clés {ai}', kg_back: '← Retour aux Réglages' },
  hi: { key_title: 'मेरी {ai} कुंजी', key_have: 'इस डिवाइस पर {ai} कुंजी है', key_none: 'कुंजी डालने पर एक बटन से {ai} मसौदा लिखता है। कुंजी न हो तो कॉपी-पेस्ट वाला तरीका चलता रहेगा।', key_ph: 'यहाँ कुंजी चिपकाएँ', key_save: 'कुंजी सहेजें', key_del: 'कुंजी मिटाएँ', key_how: 'कुंजी कैसे लें', key_saved: 'कुंजी सहेज ली', key_deleted: 'कुंजी मिटा दी', key_bad: 'कुंजी काम नहीं कर रही। सेटिंग्स में फिर डालें। इस बार कॉपी वाला तरीका।', key_bad_form: 'यह कुंजी जैसी नहीं दिखती। पूरी कुंजी चिपकाएँ।', key_credit: 'इस कुंजी में राशि नहीं बची। इस बार कॉपी वाला तरीका।', key_copy: 'कॉपी वाला तरीका चलेगा।', key_safe: 'कुंजी सिर्फ़ इसी डिवाइस पर रहती है और लिखते समय सिर्फ़ उसी AI कंपनी को जाती है।', kg_open: '{ai} कुंजी पेज खोलें', kg_back: '← सेटिंग्स पर' }
};
if (EW && EW.T) {
  Object.keys(TX).forEach(l => { if (EW.T[l]) Object.assign(EW.T[l], TX[l]); });
  /* 웹판: 「Claude가 쓰는 중」 대신 「AI가 쓰는 중」, 저장 안내도 이 기기 기준 */
  Object.keys(EW.T).forEach(l => { const T = EW.T[l]; if (T.working) T.working = T.working.replace(/Claude/g, 'AI'); });
}

/* 개역개정 구절: true면 웹판 앱 안의 한국어 구절을 숨김. 2026-12-20 목사님 선택 「그대로 지금 올리기」로 false */
const HIDE_KRV = false;
if (HIDE_KRV && EW) {
  const krv = x => /개역개정/.test(typeof x === 'string' ? x : JSON.stringify(x || ''));
  if (Array.isArray(EW.PHRASES)) EW.PHRASES = EW.PHRASES.filter(p => !(p.cat === 'verse' && krv(p.src)));
  if (Array.isArray(EW.CARDS)) EW.CARDS.forEach(c => { if (c.faith && Array.isArray(c.faith.ko)) c.faith.ko = c.faith.ko.filter(x => !krv(x)); });
  if (EW.T) Object.keys(EW.T).forEach(l => { if (EW.T[l].krv_note) EW.T[l].krv_note = ''; });
}
window.EW_WEB = { get, put, key, setKey, mask, looksOk, keyUrl, sample, downloads };

/* ---------- 준비가 끝나면 app.js ---------- */
function boot() {
  const s = document.createElement('script');
  s.src = 'app.js?v=' + (window.EW_WEB_VER || '1');
  document.body.append(s);
}
(async () => {
  [KEYS, 'easywrite.v1'].forEach(k => { const v = lsGet(k); if (v != null) cache[k] = v; });
  idb = await openIdb();
  if (idb) {
    const all = await idbAll(idb);
    Object.keys(all).forEach(k => { if (typeof all[k] === 'string') cache[k] = all[k]; });
    /* localStorage에만 있던 것은 IndexedDB로 옮겨 둠 */
    [KEYS, 'easywrite.v1'].forEach(k => { if (!(k in all) && cache[k] != null) idbPut(k, cache[k]); });
  }
  boot();
})();
})();
