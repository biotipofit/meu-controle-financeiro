'use strict';
/* Meu Controle Financeiro — app pessoal, 100% local e criptografado. */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = (v) => (v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const MES3 = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const mLabel = (m) => `${MES3[+m.slice(5) - 1]}/${m.slice(2, 4)}`;
const mLong = (m) => `${MESES[+m.slice(5) - 1]} de ${m.slice(0, 4)}`;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const curMonth = () => today().slice(0, 7);
const addMonths = (m, n) => { const d = new Date(+m.slice(0, 4), +m.slice(5) - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const baseDesc = (d) => String(d || '').replace(/\(\s*[\d½¼¾]+\s*\/?\s*\d*\s*\)/g, '').replace(/\d+ª\s*PARC/i, '').replace(/\s+/g, ' ').trim().toUpperCase();
const num = (v) => { const s = String(v ?? '').trim(); const n = parseFloat(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s); return isNaN(n) ? 0 : n; };
const dmy = (d) => (d || '').split('-').reverse().join('/');

// ---------- ícones (traço) ----------
const P = {
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  bank: '<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9 10v8M15 10v8M19 10v8"/><path d="M3 20h18"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/>',
  debt: '<path d="M12 2v20"/><path d="M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  invest: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14a5 5 0 0 1 5 5"/>',
  share: '<path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="M16 6l-4-4-4 4M12 2v14"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 21h16"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
  wallet: '<path d="M20 7H5a2 2 0 0 1 0-4h13v4"/><path d="M3 5v14a2 2 0 0 0 2 2h15V7"/><path d="M16 14h.01"/>',
  finger: '<path d="M12 11v4M8 12a4 4 0 0 1 8 0v3a8 8 0 0 1-1 4"/><path d="M5 13a7 7 0 0 1 14-2"/><path d="M9 20a10 10 0 0 0 1-5"/>',
  chevron: '<path d="M9 6l6 6-6 6"/>',
  doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
};
const ic = (n, s = 22) => `<svg class="i" viewBox="0 0 24 24" style="width:${s}px;height:${s}px">${P[n]}</svg>`;

const BANK_STYLE = {
  'Nubank': ['#8a05be', '#5b0a91'], 'Inter': ['#ff8700', '#e0560a'], 'Mercado Pago': ['#00b1ea', '#0a6cc4'],
  'Itaú': ['#ff7a00', '#c2410c'], 'Itaú Visa': ['#ff7a00', '#c2410c'], 'Itaú Master': ['#ff8a1f', '#b83f0a'],
  'Bradesco': ['#cc092f', '#7a0a26'], 'C&A': ['#2547b8', '#13256b'], 'Renner': ['#e3001b', '#8c0012'], 'Riachuelo': ['#1f5a4c', '#0a2924'],
};
const PALETTE = ['#5b8cff', '#a855f7', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899', '#84cc16', '#f97316', '#14b8a6'];
const bankGrad = (b) => { const s = BANK_STYLE[b]; if (s) return `linear-gradient(135deg,${s[0]},${s[1]})`; let h = 0; for (const c of String(b)) h = (h * 31 + c.charCodeAt(0)) % 360; return `linear-gradient(135deg,hsl(${h} 70% 50%),hsl(${(h + 40) % 360} 70% 32%))`; };
const slug = (b) => String(b).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, 'e').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Logo do banco: se existir logos/<nome>.png ele aparece; se não, ficam as iniciais.
const bIco = (b, extra = '') => `<span class="ico bico" style="background:${bankGrad(b)}${extra}">${esc(initials(b))}<img class="blogo" src="logos/${slug(b)}.png" alt=""></span>`;
document.addEventListener('error', (e) => { if (e.target && e.target.classList && e.target.classList.contains('blogo')) e.target.remove(); }, true);
const bankColor = (b) => (BANK_STYLE[b] ? BANK_STYLE[b][0] : '#5b8cff');
const initials = (s) => String(s).replace(/[^A-Za-zÀ-ú0-9& ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
const pColor = (k) => PALETTE[Math.max(0, allPeople().indexOf(k)) % PALETTE.length];

const DEFAULT_BANKS = [['Nubank', 13, 6], ['Inter', 15, 8], ['Mercado Pago', 10, 3], ['Itaú', 17, 10], ['Itaú Visa', 17, 10], ['Itaú Master', 17, 10], ['Bradesco', 6, 28], ['C&A', 20, 13], ['Renner', 6, 28], ['Riachuelo', 25, 18]];
const DEFAULT_PEOPLE = { EU: 'Eu (Pedro)', MAE: 'Mãe', PAI: 'Pai', IGREJA: 'Igreja' };

let S = null;
let tab = 'inicio';
const UI = { fMonth: '', fBank: '', dSeg: 'minhas', person: 'EU', pYear: '', pMonth: '', qMonth: '' };

function emptyData() {
  return { v: 2, people: Object.fromEntries(Object.entries(DEFAULT_PEOPLE).map(([k, n]) => [k, { name: n }])),
    banks: DEFAULT_BANKS.map(([name, due, close]) => ({ name, due, close })), tx: [], invoices: {}, invReal: {}, settle: {}, rules: [],
    accounts: [], loans: [], contracts: [], fixed: [], investments: [], budget: [], salary: {}, salaryM: {}, income: [], pluggy: { clientId: '', secret: '', items: [], map: {} }, settings: { lockMin: 3, keepMin: 30 } };
}

// ---------- persistência ----------
let saveTimer = null;
function persist() { clearTimeout(saveTimer); saveTimer = setTimeout(() => Vault.save(S).catch((e) => toast('Erro ao salvar: ' + e.message)), 150); }
function toastUndo(msg, snap) {
  const t = $('#toast'); toast(msg, 9000);
  t.innerHTML = `${esc(msg)} <button class="chip" id="undoB" style="margin-left:8px;background:#0b1020;color:#fff">↶ Desfazer</button>`; t.style.pointerEvents = 'auto';
  $('#undoB').onclick = () => { Object.assign(S, JSON.parse(snap)); persist(); t.classList.add('hidden'); render(); toast('Desfeito.'); };
}
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden'); t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; clearTimeout(t._t); t._t = setTimeout(() => t.classList.add('hidden'), ms); }

// ---------- regras de negócio ----------
const pName = (k) => (k == null || k === 'null' ? 'Sem dono' : (S.people[k] && S.people[k].name) || (k.charAt(0) + k.slice(1).toLowerCase()));
const bank = (name) => S.banks.find((b) => b.name === name) || { name, due: 10, close: 3 };
function dueDate(b, m) { return `${m}-${String(Math.min(bank(b).due, 28)).padStart(2, '0')}`; }
// Em qual fatura (mês de vencimento) cai uma compra feita em `date`.
function billMonth(b, date) { const bk = bank(b), after = +date.slice(8, 10) >= bk.close; return addMonths(date.slice(0, 7), (bk.close < bk.due ? 0 : 1) + (after ? 1 : 0)); }
const invKey = (b, m) => `${b}|${m}`;
function invoicePaid(b, m) { const v = S.invoices[invKey(b, m)]; return v != null ? v : dueDate(b, m) < today(); }
const setKey = (p, m) => `${p}|${m}`;
function settled(p, m) { const v = S.settle[setKey(p, m)]; return v != null ? v : m < curMonth(); }
let _ppl = null;
function allPeople() {
  if (_ppl) return _ppl;
  const c = {}; S.tx.forEach((t) => { if (t.person) c[t.person] = (c[t.person] || 0) + 1; });
  Object.keys(S.people).forEach((k) => { if (!(k in c)) c[k] = 0; });
  return (_ppl = Object.keys(c).sort((a, b) => (a === 'EU' ? -1 : b === 'EU' ? 1 : c[b] - c[a] || pName(a).localeCompare(pName(b)))));
}
function years() { return [...new Set(S.tx.map((t) => t.month.slice(0, 4)))].sort(); }
function invoices() { const inv = {}; for (const t of S.tx) { const k = invKey(t.bank, t.month); inv[k] = (inv[k] || 0) + t.amount; } return inv; }
function guessPerson(t) {
  const d = (t.desc || '').toUpperCase();
  for (const r of S.rules) { if (r.match && (!r.bank || r.bank === t.bank) && d.includes(r.match.toUpperCase())) return r.person; }
  const bd = baseDesc(t.desc);
  const sib = S.tx.find((x) => x !== t && x.person && x.bank === t.bank && x.date && x.date === t.date && baseDesc(x.desc) === bd && Math.abs(x.amount - t.amount) < 0.02);
  return sib ? sib.person : null;
}
function suggestions(desc) {
  const bd = baseDesc(desc), c = {};
  S.tx.forEach((x) => { if (x.person && baseDesc(x.desc) === bd) c[x.person] = (c[x.person] || 0) + 1; });
  return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 3).map((e) => e[0]);
}
function openDebt() {
  const inv = invoices(), by = {}; let total = 0;
  for (const [k, v] of Object.entries(inv)) { const [b, m] = k.split('|'); if (v > 0 && !invoicePaid(b, m)) { (by[b] = by[b] || { total: 0, months: [] }).total += v; by[b].months.push(m); total += v; } }
  Object.values(by).forEach((o) => o.months.sort());
  return { by, total, inv };
}

// animação de números
function countUp(root = document) {
  $$('[data-count]', root).forEach((el) => {
    const end = +el.dataset.count, t0 = performance.now(), dur = 700;
    const step = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = brl(end * e); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
const money = (v, cls = '') => `<span class="${cls}" data-count="${(+v || 0).toFixed(2)}">${brl(v)}</span>`;

// ---------- bloqueio e primeiro acesso ----------
const LOGO = '<img class="logo" src="icon-192.png" alt="">';
async function showLock() {
  $('#app').classList.add('hidden'); $('#modal').classList.add('hidden'); $('#tabbar').classList.add('hidden');
  const L = $('#lock'); L.classList.remove('hidden');
  if (!(await Vault.exists())) return onboarding(1);
  const back = await Vault.resume();
  if (back) { S = back; return enterApp(); }
  const bio = await Vault.bioEnabled();
  L.innerHTML = `${LOGO}<h1>Meu Controle Financeiro</h1><p>Seus dados estão criptografados neste aparelho.</p>
    ${bio ? `<button class="btn" id="bio">${ic('finger', 18)} Entrar com biometria</button><p class="mut" style="margin:14px 0 0">ou use a senha</p>` : ''}
    <label>Senha</label><input id="pw" type="password" autocomplete="current-password">
    <button class="btn ${bio ? 'sec' : ''}" id="go">${ic('lock', 18)} Entrar</button>`;
  const go = async () => {
    $('#go').disabled = true;
    try { S = await Vault.unlockPassword($('#pw').value); enterApp(); } catch (e) { toast(e.message); const g = $('#go'); if (g) g.disabled = false; }
  };
  $('#go').onclick = go; $('#pw').onkeydown = (e) => { if (e.key === 'Enter') go(); };
  if (bio) { const b = async () => { try { S = await Vault.unlockBio(); enterApp(); } catch (e) { toast(e.message || 'Biometria cancelada.'); } }; $('#bio').onclick = b; if (!document.hidden) b(); }
}
function onboarding(step) {
  const L = $('#lock'); L.classList.remove('hidden');
  const steps = `<div class="steps">${[1, 2, 3].map((i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>`;
  if (step === 1) {
    L.innerHTML = `${LOGO}<h1>Bem-vindo!</h1>${steps}<p><b>Passo 1 de 3:</b> crie sua senha. Ela criptografa tudo neste aparelho. Se esquecer, ninguém consegue recuperar.</p>
      <label>Nova senha (mín. 8 caracteres)</label><input id="p1" type="password" autocomplete="new-password">
      <label>Repita a senha</label><input id="p2" type="password" autocomplete="new-password">
      <button class="btn" id="mk">Continuar</button>`;
    $('#mk').onclick = async () => {
      const a = $('#p1').value, b = $('#p2').value;
      if (a.length < 8) return toast('Use pelo menos 8 caracteres.');
      if (a !== b) return toast('As senhas não conferem.');
      $('#mk').disabled = true; $('#mk').textContent = 'Criando cofre…';
      S = emptyData(); await Vault.create(a, S); onboarding(2);
    };
  } else if (step === 2) {
    L.innerHTML = `${LOGO}<h1>Seu histórico</h1>${steps}<p><b>Passo 2 de 3:</b> escolha o arquivo <b>importar-historico</b> e digite a senha dele. Todas as suas planilhas entram de uma vez.</p>
      <label>Arquivo</label><input type="file" id="f" accept=".json,application/json">
      <label>Senha do arquivo</label><input id="fp" type="password" autocomplete="off">
      <button class="btn" id="ok">${ic('download', 18)} Importar histórico</button>
      <button class="btn sec" id="skip">Pular por agora</button>`;
    $('#ok').onclick = async () => {
      const f = $('#f').files[0]; if (!f) return toast('Escolha o arquivo.');
      $('#ok').disabled = true; $('#ok').textContent = 'Importando…';
      try { await importObj(await Vault.openFile(await f.text(), $('#fp').value), true); await Vault.save(S); toast(`${S.tx.length} lançamentos importados!`); onboarding(3); }
      catch (e) { toast(e.message); $('#ok').disabled = false; $('#ok').innerHTML = `${ic('download', 18)} Importar histórico`; }
    };
    $('#skip').onclick = () => onboarding(3);
  } else {
    L.innerHTML = `${LOGO}<h1>Entrar mais rápido</h1>${steps}<p><b>Passo 3 de 3:</b> ative a digital ou o rosto para abrir o app. A senha continua valendo.</p>
      <button class="btn" id="bio">${ic('finger', 18)} Ativar biometria</button><button class="btn sec" id="done">Agora não</button>`;
    $('#bio').onclick = async () => { try { await Vault.enableBio(); toast('Biometria ativada!'); enterApp(); } catch (e) { toast(e.message || 'Não foi possível.', 4000); } };
    $('#done').onclick = enterApp;
  }
}
// parcelas da planilha que continuam depois do último mês importado
function extendPlanilha() {
  const pl = S.tx.filter((t) => String(t.src || '').startsWith('planilha') && t.month);
  if (!pl.length) return 0;
  const maxM = pl.reduce((s, t) => (t.month > s ? t.month : s), '');
  const have = new Set(S.tx.map((t) => `${t.bank}|${t.month}|${t.person}|${t.desc}`));
  const last = {};
  pl.forEach((t) => { const r = /^(.*)\((\d+)\/(\d+)\)\s*$/.exec(t.desc || ''); if (!r) return; const k = `${t.bank}|${r[1].trim()}|${t.person}|${r[3]}`, n = +r[2]; if (!last[k] || n > last[k].n) last[k] = { n, N: +r[3], base: r[1].trim(), t }; });
  let added = 0;
  Object.values(last).forEach(({ n, N, base, t }) => {
    for (let i = n + 1; i <= N; i++) {
      const m = addMonths(t.month, i - n); if (m <= maxM) continue;
      const desc = `${base} (${i}/${N})`, key = `${t.bank}|${m}|${t.person}|${desc}`; if (have.has(key)) continue;
      S.tx.push({ id: uid(), bank: t.bank, month: m, date: t.date, desc, person: t.person, amount: t.amount, src: 'planilha-proj' }); have.add(key); added++;
    }
  });
  return added;
}
function migrate() {
  const d = emptyData();
  for (const k of Object.keys(d)) if (S[k] == null) S[k] = d[k];
  for (const b of d.banks) if (!S.banks.find((x) => x.name === b.name)) S.banks.push(b);
  S.tx.forEach((t) => { if (t.bank && !S.banks.find((x) => x.name === t.bank)) S.banks.push({ name: t.bank, due: 10, close: 3 }); });
  // empréstimos antigos viram contratos
  if (dedupeBills()) persist();
  if (!S.settings.projParc) { if (extendPlanilha()) persist(); S.settings.projParc = true; }
  if (S.loans.length) { S.loans.forEach((l) => S.contracts.push({ id: uid(), type: 'Empréstimo', name: l.name, inst: '', total: l.initial, n: 0, parcel: 0, start: '', mine: true, payments: l.payments || [] })); S.loans = []; }
}
function enterApp() { migrate(); Vault.remember(keepMin()); Vault.snapshot(today()).catch(() => {}); $('#lock').classList.add('hidden'); $('#lock').innerHTML = ''; $('#app').classList.remove('hidden'); $('#tabbar').classList.remove('hidden'); resetIdle(); render(); }
const keepMin = () => (S && S.settings && S.settings.keepMin != null ? S.settings.keepMin : 30);
function lockNow(forget) { if (!S) return; if (forget === true) Vault.forget(); Vault.save(S).finally(() => { S = null; Vault.lock(); $('#view').innerHTML = ''; const f = $('.fab'); if (f) f.remove(); showLock(); }); }
let idleT = null, hideT = null;
function resetIdle() { clearTimeout(idleT); if (S) idleT = setTimeout(() => lockNow(true), ((S.settings && S.settings.lockMin) || 3) * 60000); }
['click', 'keydown', 'touchstart', 'scroll'].forEach((e) => document.addEventListener(e, resetIdle, { passive: true }));
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (S) { Vault.remember(keepMin()); Vault.save(S).catch(() => {}); } hideT = setTimeout(lockNow, 30000); } else clearTimeout(hideT); });

// ---------- navegação ----------
const TABS = [['inicio', 'home', 'Início'], ['mes', 'wallet', 'Meu mês'], ['bancos', 'bank', 'Bancos'], ['faturas', 'card', 'Faturas'], ['dividas', 'debt', 'Dívidas'], ['invest', 'invest', 'Investir']];
$('#tabbar').innerHTML = TABS.map(([k, i, l]) => `<button data-tab="${k}"><span class="ti">${ic(i)}</span>${l}</button>`).join('');
$$('#tabbar button').forEach((b) => b.onclick = () => go(b.dataset.tab));
$('#btnBk').innerHTML = ic('download', 20); $('#btnBk').onclick = () => { if (S) backupNow(); };
$('#btnLock').innerHTML = ic('lock', 20); $('#btnSet').innerHTML = ic('gear', 20);
$('#btnLock').onclick = () => lockNow(true); $('#btnSet').onclick = () => go('ajustes');
const SUB = { inicio: 'Visão geral', mes: 'Minhas contas mês a mês', bancos: 'Contas e cartões', faturas: 'Conferência mês a mês', dividas: 'O que devo e quem me deve', invest: 'Seus investimentos', ajustes: 'Ajustes e segurança' };
// Cor do banco: a tela toda assume a cor do banco escolhido.
function themeBank(b) {
  const r = document.documentElement.style;
  if (b) { r.setProperty('--grad', bankGrad(b)); r.setProperty('--ac', bankColor(b)); document.body.classList.add('themed'); document.body.style.setProperty('--tint', bankColor(b)); }
  else { r.removeProperty('--grad'); r.removeProperty('--ac'); document.body.classList.remove('themed'); }
  const mt = $('meta[name=theme-color]'); if (mt) mt.content = b ? bankColor(b) : '#0b1020';
}
function go(t) { tab = t; render(); window.scrollTo({ top: 0 }); }
function render() {
  if (!S) return;
  _ppl = null;
  $$('#tabbar button').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  $('#sub').textContent = SUB[tab] || '';
  $('#btnBk').classList.toggle('bkdone', backupDone()); $('#btnBk').title = backupDone() ? 'Backup de hoje feito ✓ (toque para fazer de novo)' : 'Fazer backup agora';
  const old = $('.fab'); if (old) old.remove();
  themeBank(tab === 'faturas' && UI.fBank ? UI.fBank : null);
  const v = $('#view'); v.classList.remove('view'); void v.offsetWidth; v.classList.add('view');
  ({ inicio: vInicio, mes: vMes, bancos: vBancos, faturas: vFaturas, dividas: vDividas, invest: vInvest, ajustes: vAjustes })[tab]();
  countUp(v);
}
function modal(html, onReady) {
  $('#sheet').innerHTML = html; $('#modal').classList.remove('hidden');
  $('#modal').onclick = (e) => { if (e.target.id === 'modal') closeModal(); };
  if (onReady) onReady($('#sheet')); countUp($('#sheet'));
}
function closeModal() { $('#modal').classList.add('hidden'); $('#sheet').innerHTML = ''; }
const opt = (v, label, sel) => `<option value="${esc(v)}" ${String(v) === String(sel ?? '') ? 'selected' : ''}>${esc(label)}</option>`;
function fab(onclick, label = 'Adicionar') { const f = document.createElement('button'); f.className = 'fab'; f.innerHTML = ic('plus', 26); f.setAttribute('aria-label', label); f.onclick = onclick; document.body.appendChild(f); }
const emptyBox = (em, txt, btn = '') => `<div class="empty"><div class="em">${em}</div>${txt}${btn}</div>`;
const H2 = (t) => `<h2 class="mut" style="font-size:13px;text-transform:uppercase;letter-spacing:.6px;margin:16px 0 4px">${t}</h2>`;

// ---------- gráficos ----------
function barChart(series, cm) {
  const max = Math.max(...series.map((s) => s[1]), 1);
  return `<div class="chart">${series.map(([m, v]) => `<div class="c ${m === cm ? 'cur' : m > cm ? 'fut' : ''}"><small>${v >= 1000 ? (v / 1000).toFixed(1) + 'k' : Math.round(v)}</small><div class="b" style="height:${Math.max(3, (v / max) * 100)}%"></div><small>${MES3[+m.slice(5) - 1]}</small></div>`).join('')}</div>`;
}
function donut(items) {
  const tot = items.reduce((s, x) => s + x[1], 0) || 1, R = 52, C = 2 * Math.PI * R; let off = 0;
  const segs = items.map(([, v, c]) => { const len = (v / tot) * C; const s = `<circle r="${R}" cx="65" cy="65" fill="none" stroke="${c}" stroke-width="18" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 65 65)"/>`; off += len; return s; }).join('');
  return `<div class="donut"><svg viewBox="0 0 130 130"><circle r="${R}" cx="65" cy="65" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="18"/>${segs}</svg>
    <div class="legend">${items.map(([n, v, c]) => `<div><i style="background:${c}"></i><span>${esc(n)}</span><b>${brl(v)}</b></div>`).join('')}</div></div>`;
}


// ---------- contratos (empréstimos, financiamentos, consórcios...) ----------
const CT_TYPES = [['Empréstimo', '#f59e0b'], ['Financiamento', '#ef4444'], ['Consórcio', '#06b6d4'], ['Crediário', '#ec4899'], ['Acordo / renegociação', '#84cc16'], ['Outro', '#a855f7']];
const ctColor = (t) => (CT_TYPES.find((x) => x[0] === t) || CT_TYPES[5])[1];
const ctPaid = (c) => c.payments.reduce((s, p) => s + (+p.amount || 0), 0);
const ctLeft = (c) => Math.max(0, (+c.total || 0) - ctPaid(c));
const ctParcelIn = (c, m) => (c.n > 0 && c.start && m >= c.start && m <= addMonths(c.start, c.n - 1) ? +c.parcel || 0 : 0);
// ---------- meu mês: salário x minhas dívidas ----------
const CARD_LABELS = /^(NUBANK|INTER|MERCADO PAGO|MP|ITA[UÚ]|C&A|RENNER|RIACHUELO|BRADESCO)\b/i;
const incomeOf = (m) => (S.income || []).filter((x) => x.start <= m && (!x.end || m <= x.end));
function salaryOf(m) { return S.salaryM[m] != null ? S.salaryM[m] : S.salary[m.slice(0, 4)] || 0; }
const myShare = (bank, m) => S.tx.reduce((s, t) => s + (t.month === m && t.person === 'EU' && t.bank === bank ? t.amount : 0), 0);
const cardVal = (b) => (b.auto ? myShare(b.card, b.month) : b.amount || 0);
function myMonth(m) {
  let card = 0, others = 0;
  const cardRows = S.budget.filter((b) => b.month === m && b.card);
  for (const t of S.tx) if (t.month === m) { if (t.person === 'EU') card += t.amount; else others += t.amount; }
  if (cardRows.length) {
    const listed = new Set(cardRows.map((b) => b.card));
    card = cardRows.reduce((s, b) => s + cardVal(b), 0);
    for (const t of S.tx) if (t.month === m && t.person === 'EU' && !listed.has(t.bank)) card += t.amount;
  }
  const contracts = S.contracts.filter((c) => c.mine !== false).map((c) => [c, ctParcelIn(c, m)]).filter((x) => x[1] > 0);
  const ctTot = contracts.reduce((s, x) => s + x[1], 0);
  const bills = S.budget.filter((b) => b.month === m && !b.card && !CARD_LABELS.test(b.label)).map((b) => ({ label: b.label, amount: b.amount || 0, src: 'planilha', ref: b }))
    .concat(S.fixed.filter((f) => f.start <= m && (!f.end || m <= f.end)).map((f) => ({ label: f.label, amount: f.amount, src: 'fixa', id: f.id })));
  const billsTot = bills.reduce((s, b) => s + b.amount, 0);
  const inc = incomeOf(m), incTot = inc.reduce((s, x) => s + x.amount, 0);
  const sal = salaryOf(m), spent = card + ctTot + billsTot, gain = sal + incTot;
  return { sal, inc, incTot, gain, card, others, contracts, ctTot, bills, billsTot, spent, left: gain - spent, pct: gain ? Math.min(100, (spent / gain) * 100) : 0 };
}
function myMonthCard(m) {
  const r = myMonth(m), cls = r.left < 0 ? 'bad' : r.pct > 80 ? 'warn' : 'ok';
  return `<div class="card" id="mymonth"><h2>${ic('wallet', 16)} Meu mês × salário
      <span style="margin-left:auto;display:flex;gap:6px"><button class="ibtn" data-mm="-1" style="width:30px;height:30px">‹</button><b style="text-transform:none;letter-spacing:0;color:var(--tx)">${mLabel(m)}</b><button class="ibtn" data-mm="1" style="width:30px;height:30px">›</button></span></h2>
    <div class="grid2"><div class="stat click" id="editSal"><small>Meu salário ✎</small><b>${money(r.sal)}</b></div><div class="stat"><small>${r.left < 0 ? 'Faltou' : 'Sobra'}</small><b class="${cls}">${money(r.left)}</b></div></div>
    <div class="bar ${cls === 'ok' ? '' : 'warn'}"><i style="width:${r.pct.toFixed(1)}%;${cls === 'bad' ? 'background:linear-gradient(90deg,#ff5f7a,#e11d48)' : ''}"></i></div>
    <small class="mut">${r.sal ? `${r.pct.toFixed(0)}% do salário comprometido` : 'Toque em "Meu salário" para informar'}</small>
    <div class="row" style="margin-top:6px"><div class="l">Minha parte nos cartões</div><div class="r">${brl(r.card)}</div></div>
    <div class="row"><div class="l">Empréstimos, financiamentos e consórcios</div><div class="r">${brl(r.ctTot)}</div></div>
    <div class="row click" id="bills"><div class="l">Contas fixas (faculdade, celular...)<small>${r.bills.length} item(ns) · toque para ver/adicionar</small></div><div class="r">${brl(r.billsTot)} ${ic('chevron', 14)}</div></div>
    <div class="row"><div class="l"><b>Total meu</b></div><div class="r"><b>${brl(r.spent)}</b></div></div>
    <div class="row"><div class="l mut">Compras dos outros no meu cartão<small>não entram nessa conta, eles te pagam</small></div><div class="r mut">${brl(r.others)}</div></div></div>`;
}
function bindMyMonth(m, rerender) {
  $$('[data-mm]').forEach((b) => b.onclick = () => { UI.mm = addMonths(m, +b.dataset.mm); rerender(); });
  $('#editSal').onclick = () => salModal(m, rerender);
  $('#bills').onclick = () => billsModal(m, rerender);
}
// Editar uma conta (planilha ou fixa) ou uma entrada, só no mês ou daquele mês em diante
function splitRec(arr, o, m, scope, vals) {
  const E = o.end || '', parts = [];
  if (o.start < m) parts.push({ ...o, end: addMonths(m, -1) });
  if (vals) parts.push({ ...o, ...vals, id: uid(), start: m, end: scope === 'only' ? m : E });
  if (scope === 'only' && (E === '' || E > m)) parts.push({ ...o, id: uid(), start: addMonths(m, 1), end: E });
  const i = arr.indexOf(o); arr.splice(i, 1, ...parts);
}
function editItem(kind, o, m, back) {
  const isInc = kind === 'inc', rec = kind === 'plan' ? S.budget.some((b) => b !== o && b.label === o.label && b.month > m) : !(o.start === m && o.end === m);
  modal(`<h3>Editar ${isInc ? 'entrada' : 'conta'} · ${mLabel(m)}</h3>
    <label>Nome</label><input id="en" value="${esc(o.label)}">
    ${o.card ? `<label>Valor do ${esc(o.card)}</label><div class="chips"><button class="chip ${o.auto ? 'on' : ''}" data-am="1">⟳ Automático: ${brl(myShare(o.card, m))}</button><button class="chip ${o.auto ? '' : 'on'}" data-am="0">Valor fixo</button></div><small class="mut">Automático = soma das suas compras na fatura de ${mLabel(m)}.</small>` : ''}
    <label>Valor${o.card ? ' fixo' : ''}</label><input id="ev" inputmode="decimal" value="${o.amount ? String(o.amount).replace('.', ',') : ''}" placeholder="${isInc ? '0,00' : 'vazio = lembrete'}">
    ${rec ? `<label>Aplicar a mudança</label><div class="chips"><button class="chip on" data-sc="only">Só em ${mLabel(m)}</button><button class="chip" data-sc="fwd">De ${mLabel(m)} em diante</button></div>` : ''}
    <button class="btn" id="es">Salvar</button><button class="btn danger" id="ed">Excluir${rec ? '' : ''}</button>`, (root) => {
    let scope = 'only', autoM = !!o.auto;
    $$('[data-am]', root).forEach((b) => b.onclick = () => { autoM = b.dataset.am === '1'; $$('[data-am]', root).forEach((x) => x.classList.toggle('on', x === b)); });
    $$('[data-sc]', root).forEach((b) => b.onclick = () => { scope = b.dataset.sc; $$('[data-sc]', root).forEach((x) => x.classList.toggle('on', x === b)); $('#ed').textContent = scope === 'fwd' ? `Excluir de ${mLabel(m)} em diante` : 'Excluir só neste mês'; });
    if (rec) $('#ed').textContent = 'Excluir só neste mês';
    const apply = (vals) => {
      const snap = JSON.stringify({ budget: S.budget, fixed: S.fixed, income: S.income });
      if (kind === 'plan') {
        const list = scope === 'fwd' ? S.budget.filter((b) => b.label === o.label && b.month >= m) : [o];
        if (vals) list.forEach((b) => Object.assign(b, vals)); else S.budget = S.budget.filter((b) => !list.includes(b));
      } else splitRec(isInc ? S.income : S.fixed, o, m, scope, vals);
      persist(); closeModal(); if (back) back(); render(); toastUndo(vals ? 'Alterado.' : 'Excluído.', snap);
    };
    $('#es').onclick = () => { const l = $('#en').value.trim().toUpperCase(), v = num($('#ev').value) || 0; if (!l) return toast('Preencha o nome.'); if (o.card && autoM) $('#ev').value = ''; if (isInc && !v) return toast('Informe o valor.'); apply(o.card ? { label: l, amount: v, auto: autoM } : { label: l, amount: v }); };
    $('#ed').onclick = () => apply(null);
  });
}
function salModal(m, rerender) {
  const inc = incomeOf(m);
  modal(`<h3>Entradas · ${mLong(m)}</h3><label>Salário líquido (valor que cai na conta)</label><input id="sv" inputmode="decimal" value="${String(salaryOf(m)).replace('.', ',')}">
    <label><input type="checkbox" id="sall" checked style="width:auto"> Usar esse valor de ${mLabel(m)} em diante</label><button class="btn" id="ok">Salvar salário</button>
    ${H2('Outras entradas')}
    ${inc.map((x) => `<div class="row click" data-ei="${x.id}"><div class="l">${esc(x.label)}<small>${x.end === x.start ? 'só neste mês' : 'todo mês'} · toque para editar</small></div><div class="r">${brl(x.amount)} ✎</div></div>`).join('') || '<p class="mut">Nenhuma.</p>'}
    <label>Nova entrada (freela, aluguel, venda...)</label><div class="grid2"><input id="il" placeholder="Ex.: Freela"><input id="iv" inputmode="decimal" placeholder="Valor"></div>
    <label><input type="checkbox" id="irep" style="width:auto"> Repetir todo mês a partir de ${mLabel(m)}</label><button class="btn sec" id="iadd">${ic('plus', 18)} Adicionar entrada</button>`, () => {
    $('#ok').onclick = () => {
      const v = num($('#sv').value);
      if ($('#sall').checked) { Object.keys(S.salaryM).forEach((k) => { if (k >= m) delete S.salaryM[k]; }); for (let i = 0; i < 120; i++) S.salaryM[addMonths(m, i)] = v; }
      else S.salaryM[m] = v;
      persist(); closeModal(); rerender();
    };
    $$('[data-ei]').forEach((b) => b.onclick = () => editItem('inc', S.income.find((x) => x.id === b.dataset.ei), m, () => salModal(m, rerender)));
    $('#iadd').onclick = () => {
      const l = $('#il').value.trim(), v = num($('#iv').value); if (!l || !v) return toast('Preencha nome e valor.');
      S.income.push({ id: uid(), label: l.toUpperCase(), amount: v, start: m, end: $('#irep').checked ? '' : m }); persist(); salModal(m, rerender); rerender();
    };
  });
}
function billsModal(m, rerender) {
  const r = myMonth(m);
  modal(`<h3>Contas do mês · ${mLong(m)}</h3><p class="mut">Gastos seus que não são cartão nem empréstimo.</p>
    ${r.bills.map((b, i) => `<div class="row click" data-eb="${i}"><div class="l">${esc(b.label)}<small>${b.src === 'fixa' ? 'todo mês' : 'da planilha'} · toque para editar</small></div><div class="r">${b.amount ? brl(b.amount) : '<span class="pill bad">conferir</span>'} ✎</div></div>`).join('') || '<p class="mut">Nenhuma.</p>'}
    <label>Nova conta fixa</label><div class="grid2"><input id="fl" placeholder="Ex.: Faculdade"><input id="fv" inputmode="decimal" placeholder="Valor (vazio = lembrete)"></div>
    <label><input type="checkbox" id="frep" checked style="width:auto"> Repetir todo mês a partir de ${mLabel(m)}</label><button class="btn" id="ok">${ic('plus', 18)} Adicionar</button>`, () => {
    $$('[data-eb]').forEach((el) => el.onclick = () => { const b = r.bills[+el.dataset.eb]; if (b.src === 'fixa') editItem('fixa', S.fixed.find((f) => f.id === b.id), m, () => billsModal(m, rerender)); else editItem('plan', b.ref, m, () => billsModal(m, rerender)); });
    $('#ok').onclick = () => {
      const l = $('#fl').value.trim(), v = num($('#fv').value) || 0; if (!l) return toast('Preencha o nome.');
      S.fixed.push({ id: uid(), label: l.toUpperCase(), amount: v, start: m, end: $('#frep').checked ? '' : m }); persist(); billsModal(m, rerender); rerender();
    };
  });
}
function editContract(c) {
  const x = c || { type: 'Empréstimo', name: '', inst: '', total: '', n: '', parcel: '', start: curMonth(), mine: true, payments: [] };
  const paid = c ? ctPaid(c) : 0;
  modal(`<h3>${c ? esc(c.name) : 'Novo contrato'}</h3>
    ${c ? `<div class="stat"><div class="row" style="border:0"><div class="l">Pago<small>${c.n ? `${c.payments.length} de ${c.n} parcelas` : ''}</small></div><div class="r"><b class="ok">${brl(paid)}</b></div></div><div class="row" style="border:0"><div class="l">Falta</div><div class="r"><b class="warn">${brl(ctLeft(c))}</b></div></div>
      <div class="bar"><i style="width:${c.total ? Math.min(100, paid / c.total * 100) : 0}%"></i></div></div>
      <button class="btn" id="payP">${ic('check', 18)} Pagar parcela${c.parcel ? ' de ' + brl(c.parcel) : ''}</button>` : ''}
    <label>Tipo</label><div class="chips">${CT_TYPES.map(([t]) => `<button class="chip ${t === x.type ? 'on' : ''}" data-ct="${esc(t)}">${esc(t)}</button>`).join('')}</div>
    <label>Nome</label><input id="cn" value="${esc(x.name)}" placeholder="Ex.: Financiamento moto, Consórcio Embracon">
    <label>Banco / empresa</label><input id="ci" value="${esc(x.inst)}" placeholder="Ex.: Itaú">
    <div class="grid2"><div><label>Nº de parcelas</label><input id="cnn" type="number" value="${x.n || ''}"></div><div><label>Valor da parcela</label><input id="cp" inputmode="decimal" value="${x.parcel ? String(x.parcel).replace('.', ',') : ''}"></div></div>
    <div class="grid2"><div><label>1ª parcela (mês)</label><input id="cs" type="month" value="${x.start || ''}"></div><div><label>Valor total</label><input id="ct" inputmode="decimal" value="${x.total ? String(x.total).replace('.', ',') : ''}" placeholder="auto"></div></div>
    <label><input type="checkbox" id="cm" ${x.mine !== false ? 'checked' : ''} style="width:auto"> É dívida minha (entra na conta do meu salário)</label>
    ${c && c.payments.length ? H2('Pagamentos') + c.payments.slice().reverse().map((p) => `<div class="row"><div class="l">${esc(p.note || 'Pagamento')}<small>${dmy(p.date)}</small></div><div class="r">${brl(p.amount)}</div></div>`).join('') : ''}
    <label>Registrar outro valor pago</label><div class="grid2"><input type="date" id="pd" value="${today()}"><input id="pv" inputmode="decimal" placeholder="Valor"></div>
    <button class="btn" id="ok">Salvar</button>${c ? '<button class="btn danger" id="rm">Excluir</button>' : ''}`, (root) => {
    let type = x.type;
    $$('[data-ct]', root).forEach((b) => b.onclick = () => { type = b.dataset.ct; $$('[data-ct]', root).forEach((y) => y.classList.toggle('on', y === b)); });
    const save = () => {
      const o = c || { id: uid(), payments: [] };
      const n = parseInt($('#cnn').value, 10) || 0, parcel = num($('#cp').value);
      Object.assign(o, { type, name: $('#cn').value.trim() || type, inst: $('#ci').value.trim(), n, parcel, start: $('#cs').value, total: $('#ct').value.trim() ? num($('#ct').value) : Math.round(n * parcel * 100) / 100, mine: $('#cm').checked });
      const pv = num($('#pv').value); if (pv) o.payments.push({ date: $('#pd').value, amount: pv, note: 'Pagamento' });
      if (!c) S.contracts.push(o); persist(); return o;
    };
    $('#ok').onclick = () => { save(); closeModal(); render(); };
    const pp = $('#payP'); if (pp) pp.onclick = () => { const o = save(); if (!o.parcel) return toast('Informe o valor da parcela.'); o.payments.push({ date: today(), amount: o.parcel, note: `Parcela ${o.payments.length + 1}${o.n ? '/' + o.n : ''}` }); persist(); toast('Parcela registrada.'); editContract(o); render(); };
    const rm = $('#rm'); if (rm) rm.onclick = () => { if (confirm('Excluir?')) { S.contracts = S.contracts.filter((y) => y !== c); persist(); closeModal(); render(); } };
  });
}

// ---------- INÍCIO (dashboard) ----------
// ---------- backup diário ----------
const backupDone = () => S.settings.lastBackup === today();
async function backupNow() {
  await Vault.save(S);
  const txt = await Vault.exportVault(), name = `backup-meu-controle-${today()}.json`;
  const file = new File([txt], name, { type: 'application/json' });
  let ok = false;
  if (navigator.canShare && navigator.canShare({ files: [file] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
    try { await navigator.share({ files: [file], title: name }); ok = true; } catch (e) { if (e.name === 'AbortError') return; }
  }
  if (!ok) { const el = document.createElement('a'); el.href = URL.createObjectURL(file); el.download = name; el.click(); setTimeout(() => URL.revokeObjectURL(el.href), 5000); }
  S.settings.lastBackup = today(); persist(); render();
  toast(`Pedro, backup de hoje (${dmy(today())}) feito ✓`, 5000);
}
function backupCard() {
  const last = S.settings.lastBackup;
  return backupDone() ? `<div class="card bkok"><div class="row" style="border:0"><span class="ico" style="background:linear-gradient(135deg,#16a34a,#22c55e)">${ic('check', 18)}</span><div class="l"><b>Backup de hoje feito ✓</b><small>${dmy(today())} · arquivo criptografado salvo</small></div></div></div>`
    : `<div class="card bkwarn"><div class="row" style="border:0"><span class="ico" style="background:linear-gradient(135deg,#f59e0b,#ef4444)">💾</span><div class="l"><b>Pedro, faça o backup de hoje</b><small>${last ? 'Último: ' + dmy(last) : 'Nenhum backup feito ainda'}</small></div></div>
      <button class="btn" id="bkNow">💾 Fazer backup agora</button></div>`;
}
async function snapsModal() {
  const L = await Vault.listSnaps();
  modal(`<h3>Cópias automáticas</h3><p class="mut">Todo dia, ao abrir o app, ele guarda uma cópia criptografada aqui dentro (últimos 7 dias). Serve para voltar atrás se você apagar algo sem querer.</p>
    ${L.map((d) => `<div class="row"><div class="l"><b>${dmy(d)}</b><small>cópia do início do dia</small></div><div class="r"><button class="chip" data-snap="${d}">Restaurar</button></div></div>`).join('') || '<p class="mut">Ainda não há cópias.</p>'}`, () => {
    $$('[data-snap]').forEach((b) => b.onclick = async () => {
      if (!confirm(`Voltar todos os dados para como estavam em ${dmy(b.dataset.snap)}? O que você lançou depois disso será perdido.`)) return;
      const snap = JSON.stringify(S); S = await Vault.readSnap(b.dataset.snap); migrate(); persist(); closeModal(); render(); toastUndo(`Dados de ${dmy(b.dataset.snap)} restaurados.`, snap);
    });
  });
}
function vInicio() {
  const V = $('#view');
  if (!S.tx.length && !S.accounts.length) {
    V.innerHTML = `<div class="card">${emptyBox('📥', 'Ainda não há dados. Importe seu histórico para começar.', '<button class="btn" id="imp">Importar histórico</button>')}</div>`;
    $('#imp').onclick = importFlow; return;
  }
  const cm = curMonth(), { by, total: cardDebt, inv } = openDebt();
  setTimeout(() => { const v0 = $('#view'); if (tab === 'inicio' && v0 && !$('#bkSlot')) { v0.insertAdjacentHTML('afterbegin', `<div id="bkSlot">${backupCard()}</div>`); const b = $('#bkNow'); if (b) b.onclick = backupNow; } }, 0);
  const total = cardDebt + S.contracts.filter((c) => c.mine !== false).reduce((a, c) => a + ctLeft(c), 0);
  const saldo = S.accounts.reduce((s, a) => s + (+a.balance || 0), 0);
  const invTot = S.investments.reduce((s, a) => s + (+a.current || 0), 0);
  const series = []; for (let i = -5; i <= 6; i++) { const m = addMonths(cm, i); let v = 0; for (const [k, x] of Object.entries(inv)) if (k.endsWith('|' + m)) v += x; series.push([m, v]); }
  const monthTot = series[5][1];
  const owe = {}; S.tx.forEach((t) => { if (t.month === cm && t.person && t.person !== 'EU') owe[t.person] = (owe[t.person] || 0) + t.amount; });
  const oweList = Object.entries(owe).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const semDono = S.tx.filter((t) => !t.person).length;
  const upcoming = Object.entries(inv).filter(([k]) => k.endsWith('|' + cm) || k.endsWith('|' + addMonths(cm, 1)))
    .map(([k, v]) => { const [b, m] = k.split('|'); return { b, m, v, due: dueDate(b, m), paid: invoicePaid(b, m) }; })
    .filter((x) => !x.paid && x.v > 0).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 4);
  V.innerHTML = `<div class="stagger">
    <div class="hero">${saldo + invTot ? `<small>Saldo líquido (contas + investimentos − dívidas)</small><div class="v">${money(saldo + invTot - total)}</div>` : `<small>Dívida total em aberto (cartões + contratos)</small><div class="v">${money(total)}</div>`}
      <div class="split"><div><small>Em contas</small><b>${money(saldo)}</b></div><div><small>Investido</small><b>${money(invTot)}</b></div><div><small>Dívidas</small><b>${money(total)}</b></div></div></div>
    <div class="quick">
      <button id="qNew"><span class="ico" style="background:linear-gradient(135deg,#5b8cff,#7c4dff)">${ic('plus', 20)}</span>Compra</button>
      <button id="qWho"><span class="ico" style="background:linear-gradient(135deg,#22c55e,#0ea5e9)">${ic('users', 20)}</span>Quem deve</button>
      <button id="qFat"><span class="ico" style="background:linear-gradient(135deg,#f59e0b,#ef4444)">${ic('card', 20)}</span>Faturas</button>
      <button id="qInv"><span class="ico" style="background:linear-gradient(135deg,#ec4899,#a855f7)">${ic('invest', 20)}</span>Investir</button></div>
    ${myMonthCard(UI.mm || cm)}
    ${upcoming.length ? `<div class="card"><h2>${ic('alert', 16)} Próximos vencimentos</h2>${upcoming.map((x) => `<div class="row click press" data-fat="${esc(x.b)}|${x.m}">
      ${bIco(x.b, '')}<div class="l"><b>${esc(x.b)}</b><small>fatura ${mLabel(x.m)} · vence ${dmy(x.due)}</small></div><div class="r"><b>${brl(x.v)}</b></div></div>`).join('')}</div>` : ''}
    <div class="card"><h2>Faturas por mês <button class="more" id="toFat">ver tudo</button></h2>${barChart(series, cm)}
      <div class="row"><div class="l">Total das faturas de ${mLong(cm)}</div><div class="r"><b>${brl(monthTot)}</b></div></div></div>
    ${Object.keys(by).length ? `<div class="card"><h2>Dívida em aberto por banco</h2>${donut(Object.entries(by).sort((a, b) => b[1].total - a[1].total).map(([b, o], i) => [b, o.total, BANK_STYLE[b] ? bankColor(b) : PALETTE[i % PALETTE.length]]))}</div>` : ''}
    <div class="card"><h2>${ic('users', 16)} Quem me deve em ${mLabel(cm)} <button class="more" id="toWho">detalhes</button></h2>
      ${oweList.map(([p, v]) => `<div class="row click press" data-who="${esc(p)}"><span class="ico" style="background:${pColor(p)}">${esc(initials(pName(p)))}</span><div class="l"><b>${esc(pName(p))}</b><small>${settled(p, cm) ? '✓ acertado' : 'pendente'}</small></div><div class="r">${brl(v)}</div></div>`).join('') || '<p class="mut">Ninguém deve nada este mês.</p>'}</div>
    ${semDono ? `<div class="card click press" id="goSem"><h2>${ic('alert', 16)} Compras sem dono</h2>${semDono} compra(s) precisam que você diga quem comprou. Toque para marcar.</div>` : ''}
  </div>`;
  $('#qNew').onclick = () => newTx();
  $('#qWho').onclick = $('#toWho').onclick = () => { UI.dSeg = 'quem'; go('dividas'); };
  $('#qFat').onclick = $('#toFat').onclick = () => go('faturas'); $('#qInv').onclick = () => go('invest');
  $$('[data-fat]').forEach((r) => r.onclick = () => { const [b, m] = r.dataset.fat.split('|'); openInvoice(b, m); });
  $$('[data-who]').forEach((r) => r.onclick = () => { UI.person = r.dataset.who; UI.pYear = cm.slice(0, 4); UI.pMonth = cm.slice(5); UI.dSeg = 'quem'; go('dividas'); });
  const gs = $('#goSem'); if (gs) gs.onclick = () => purchases({ none: true });
  bindMyMonth(UI.mm || cm, () => { const y = window.scrollY; render(); window.scrollTo(0, y); });
}

// ---------- BANCOS ----------
function vBancos() {
  const { by, inv } = openDebt(), cm = curMonth();
  const used = new Set(S.tx.map((t) => t.bank));
  const banks = S.banks.filter((b) => used.has(b.name) || S.accounts.some((a) => a.bank === b.name));
  banks.sort((a, b) => ((by[b.name] || {}).total || 0) - ((by[a.name] || {}).total || 0));
  const saldo = S.accounts.reduce((s, a) => s + (+a.balance || 0), 0);
  $('#view').innerHTML = `<div class="stagger">
    <div class="card"><h2>${ic('wallet', 16)} Saldo em contas</h2><div class="big">${money(saldo)}</div>
      ${S.accounts.map((a, i) => `<div class="row click press" data-acc="${i}">${bIco(a.bank || a.name, '')}<div class="l"><b>${esc(a.name)}</b><small>${a.source === 'pluggy' ? 'Open Finance' : 'manual'} · ${dmy((a.updated || '').slice(0, 10))}</small></div><div class="r"><b>${brl(+a.balance)}</b></div></div>`).join('') || '<p class="mut">Cadastre suas contas para ver o saldo.</p>'}
      <button class="btn sec" id="addAcc">${ic('plus', 18)} Adicionar conta</button></div>
    ${banks.map((b) => { const o = by[b.name], cur = inv[invKey(b.name, cm)] || 0; return `<div class="ccard click" data-bk="${esc(b.name)}" style="background:${bankGrad(b.name)}">
      <div class="hd"><span class="nm" style="display:flex;align-items:center;gap:10px">${bIco(b.name, ';width:36px;height:36px;background:#fff;color:' + bankColor(b.name))}${esc(b.name)}</span><span class="chip"></span></div>
      <div class="amt">${brl(o ? o.total : 0)}</div><div class="meta"><span>em aberto${o ? ` · até ${mLabel(o.months[o.months.length - 1])}` : ''}</span><span>fatura ${mLabel(cm)}: ${brl(cur)}</span></div>
      <div class="meta"><span>vence dia ${b.due} · fecha dia ${b.close}</span><span>${o ? o.months.length + ' fatura(s)' : 'em dia ✓'}</span></div></div>`; }).join('')}
  </div>`;
  $$('[data-bk]').forEach((c) => c.onclick = () => { UI.fBank = c.dataset.bk; go('faturas'); });
  $$('[data-acc]').forEach((r) => r.onclick = () => editAccount(S.accounts[+r.dataset.acc]));
  $('#addAcc').onclick = () => editAccount(null);
}
function editAccount(a) {
  modal(`<h3>${a ? esc(a.name) : 'Nova conta'}</h3><label>Nome</label><input id="an" value="${esc(a ? a.name : '')}" placeholder="Ex.: Nubank conta">
    <label>Banco</label><select id="abk">${opt('', '—', a && a.bank)}${S.banks.map((b) => opt(b.name, b.name, a && a.bank)).join('')}</select>
    <label>Saldo atual</label><input id="ab" inputmode="decimal" value="${a ? String(a.balance).replace('.', ',') : ''}">
    <button class="btn" id="ok">Salvar</button>${a ? '<button class="btn danger" id="rm">Remover</button>' : ''}`, () => {
    $('#ok').onclick = () => { const o = a || { id: uid(), source: 'manual' }; Object.assign(o, { name: $('#an').value || 'Conta', bank: $('#abk').value, balance: num($('#ab').value), updated: new Date().toISOString() }); if (!a) S.accounts.push(o); persist(); closeModal(); render(); };
    const rm = $('#rm'); if (rm) rm.onclick = () => { S.accounts = S.accounts.filter((x) => x !== a); persist(); closeModal(); render(); };
  });
}

// ---------- FATURAS ----------
function vFaturas() {
  const inv = invoices(), cm = curMonth();
  const ms = [...new Set(Object.keys(inv).map((k) => k.split('|')[1]))].sort();
  const m = UI.fMonth || cm;
  const list = Object.entries(inv).filter(([k]) => k.endsWith('|' + m) && (!UI.fBank || k.startsWith(UI.fBank + '|'))).map(([k, v]) => ({ b: k.split('|')[0], v })).sort((a, b) => b.v - a.v);
  const tot = list.reduce((s, x) => s + x.v, 0);
  const bks = [...new Set(Object.keys(inv).map((k) => k.split('|')[0]))].sort();
  $('#view').innerHTML = `
    <div class="mscroll" id="ms">${ms.map((x) => `<button class="mchip ${x === m ? 'on' : ''}" data-m="${x}">${mLabel(x)}</button>`).join('')}</div>
    <div class="mscroll">${['', ...bks].map((b) => `<button class="mchip ${b === UI.fBank ? 'on' : ''}" data-fb="${esc(b)}">${b ? esc(b) : 'Todos os bancos'}</button>`).join('')}</div>
    <div class="stagger">
    ${UI.fBank ? `<div class="hero" style="background:${bankGrad(UI.fBank)}"><div class="row" style="border:0;padding:0">${bIco(UI.fBank, ';width:52px;height:52px;background:#fff;color:' + bankColor(UI.fBank))}<div class="l"><b style="font-size:20px">${esc(UI.fBank)}</b><small>vence dia ${bank(UI.fBank).due} · fecha dia ${bank(UI.fBank).close}</small></div></div>
      <small>Fatura de ${mLong(m)}</small><div class="v" style="margin-bottom:0">${money(tot)}</div></div>` : `<div class="card"><h2>Total das faturas · ${mLong(m)}</h2><div class="big">${money(tot)}</div><small class="mut">Toque numa fatura para ver os lançamentos e conferir com o valor do banco.</small></div>`}
    <button class="btn sec" id="pdf" style="margin:0 0 14px">${ic('doc', 18)} Gerar PDF deste mês</button>
    ${list.map(({ b, v }) => { const k = invKey(b, m), paid = invoicePaid(b, m), real = S.invReal[k], diff = real != null ? Math.round((real - v) * 100) / 100 : null;
      return `<div class="card click press" data-inv="${esc(b)}"><div class="row" style="border:0">${bIco(b, '')}
        <div class="l"><b>${esc(b)}</b><small>vence ${dmy(dueDate(b, m))}</small></div><div class="r"><b style="font-size:19px">${brl(v)}</b><br>
        <span class="pill ${paid ? 'ok' : 'warn'}">${paid ? '✓ paga' : 'em aberto'}</span></div></div>
        ${real != null ? `<div class="row" style="border-top:1px solid var(--bd)"><div class="l mut">No app do banco: ${brl(real)}</div><div class="r">${Math.abs(diff) < 0.01 ? '<span class="pill ok">✓ confere</span>' : `<span class="pill bad">diferença ${brl(diff)}</span>`}</div></div>` : ''}</div>`; }).join('') || emptyBox('🧾', 'Nenhuma fatura neste mês.')}
    </div>`;
  const sel = $('#ms .on'); if (sel) sel.scrollIntoView({ inline: 'center', block: 'nearest' });
  $$('[data-m]').forEach((b) => b.onclick = () => { UI.fMonth = b.dataset.m; render(); });
  $$('[data-fb]').forEach((b) => b.onclick = () => { UI.fBank = b.dataset.fb; render(); });
  $('#pdf').onclick = () => pdfModal(m);
  $$('[data-inv]').forEach((c) => c.onclick = () => openInvoice(c.dataset.inv, m));
  fab(() => newTx(), 'Nova compra');
}
function openInvoice(b, m) {
  const k = invKey(b, m), items = S.tx.filter((t) => t.bank === b && t.month === m).sort((x, y) => (x.date || '').localeCompare(y.date || ''));
  const tot = items.reduce((s, t) => s + t.amount, 0), paid = invoicePaid(b, m);
  const per = {}; items.forEach((t) => { per[t.person] = (per[t.person] || 0) + t.amount; });
  modal(`<div class="hero" style="background:${bankGrad(b)};margin-top:4px"><div class="row" style="border:0;padding:0">${bIco(b, ';width:48px;height:48px;background:#fff;color:' + bankColor(b))}<div class="l"><b style="font-size:19px">${esc(b)}</b><small>${mLong(m)} · vence ${dmy(dueDate(b, m))} · ${items.length} lançamento(s)</small></div></div></div>
    <div class="stat"><div class="row" style="border:0"><div class="l"><b>Total da fatura</b></div><div class="r big">${money(tot)}</div></div>
      <label>Conferir: valor que aparece no app do banco</label><div class="grid2"><input id="real" inputmode="decimal" value="${S.invReal[k] != null ? String(S.invReal[k]).replace('.', ',') : ''}" placeholder="0,00"><button class="btn sm sec" id="chk">Conferir</button></div></div>
    <button class="btn ${paid ? 'sec' : ''}" id="pay">${paid ? 'Marcar como não paga' : `${ic('check', 18)} Marcar fatura como paga`}</button>
    ${H2('Por pessoa')}
    ${Object.entries(per).sort((a, b) => b[1] - a[1]).map(([p, v]) => `<div class="row"><span class="ico" style="background:${pColor(p)};width:30px;height:30px;font-size:11px">${esc(initials(pName(p)))}</span><div class="l">${esc(pName(p))}</div><div class="r">${brl(v)}</div></div>`).join('')}
    ${H2('Lançamentos')}
    ${items.map((t) => `<div class="row click" data-tx="${t.id}"><div class="l">${esc(t.desc)}<small>${dmy(t.date)}</small></div><div class="r">${brl(t.amount)}<br><span class="tag ${t.person ? '' : 'none'}">${esc(pName(t.person))}</span></div></div>`).join('')}
    <button class="btn sec" id="add">${ic('plus', 18)} Lançar compra nesta fatura</button>`, () => {
    $('#chk').onclick = () => { const v = $('#real').value.trim(); if (v === '') delete S.invReal[k]; else S.invReal[k] = num(v); persist(); const d = S.invReal[k] != null ? Math.round((S.invReal[k] - tot) * 100) / 100 : null; toast(d == null ? 'Removido.' : Math.abs(d) < 0.01 ? '✓ Confere com o banco!' : `Diferença de ${brl(d)}`); render(); openInvoice(b, m); };
    $('#pay').onclick = () => { S.invoices[k] = !paid; persist(); closeModal(); render(); toast(!paid ? 'Fatura marcada como paga.' : 'Fatura reaberta.'); };
    $$('[data-tx]').forEach((r) => r.onclick = () => editTx(S.tx.find((t) => t.id === r.dataset.tx), () => openInvoice(b, m)));
    $('#add').onclick = () => newTx({ bank: b, month: m, back: () => openInvoice(b, m) });
  });
}

// ---------- MEU MÊS (estilo planilha "Minhas dívidas") ----------
const mDiff = (a, b) => (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5) - +a.slice(5));
function myItems(m) {
  const r = myMonth(m), rows = [];
  const manualCards = S.budget.some((b) => b.month === m && b.card);
  S.budget.filter((b) => b.month === m && (b.card || !CARD_LABELS.test(b.label))).forEach((b) => rows.push(b.card ? { label: b.label, amount: cardVal(b), kind: 'cartao', bank: b.card, ek: 'plan', ref: b, manual: true, auto: !!b.auto } : { label: b.label, amount: b.amount || 0, kind: b.amount ? 'conta' : 'alerta', ek: 'plan', ref: b }));
  S.fixed.filter((f) => f.start <= m && (!f.end || m <= f.end)).forEach((f) => rows.push({ label: f.label, amount: f.amount || 0, kind: f.amount ? 'conta' : 'alerta', ek: 'fixa', ref: f }));
  const per = {}; S.tx.forEach((t) => { if (t.month === m && t.person === 'EU') per[t.bank] = (per[t.bank] || 0) + t.amount; });
  const listedB = new Set(S.budget.filter((b) => b.month === m && b.card).map((b) => b.card));
  Object.entries(per).filter(([b]) => !manualCards || !listedB.has(b)).sort((a, b) => b[1] - a[1]).forEach(([b, v]) => rows.push({ label: b, amount: v, kind: 'cartao', bank: b }));
  r.contracts.forEach(([c, v]) => rows.push({ label: `${c.name}${c.n ? ` (${mDiff(c.start, m) + 1}/${c.n})` : ''}`, amount: v, kind: 'contrato', id: c.id }));
  return { r, rows };
}
function restoreYear(y) {
  modal(`<h3>Restaurar contas de ${y}</h3><p class="mut">Volta as contas de ${y} exatamente como estão na planilha (dízimo, faculdade, parcelas etc.). Suas compras de cartão, contas que você criou no app e entradas não são mexidas.</p>
    <label>Arquivo importar-historico</label><input type="file" id="rf" accept=".json,application/json"><label>Senha do arquivo</label><input id="rp" type="password" autocomplete="off">
    <button class="btn" id="rgo">Restaurar ${y}</button>`, () => {
    $('#rgo').onclick = async () => {
      const f = $('#rf').files[0]; if (!f) return toast('Escolha o arquivo.');
      $('#rgo').disabled = true;
      try {
        const obj = await Vault.openFile(await f.text(), $('#rp').value);
        if (obj.kind !== 'planilhas') throw new Error('Use o arquivo importar-historico.');
        const snap = JSON.stringify({ budget: S.budget, fixed: S.fixed, income: S.income, salary: S.salary });
        const items = (obj.budget || []).filter((b) => b.month.startsWith(y));
        S.budget = S.budget.filter((b) => !b.month.startsWith(y)).concat(items.map((b) => ({ ...b }))); dedupeBills();
        if (obj.salary && obj.salary[y] != null) S.salary[y] = obj.salary[y];
        persist(); closeModal(); render(); toastUndo(`${items.length} contas de ${y} restauradas.`, snap);
      } catch (e) { toast(e.message); $('#rgo').disabled = false; }
    };
  });
}
let EDREF = [];
function vMes() {
  EDREF = [];
  const cm = curMonth();
  const ys = [...new Set([...years(), ...S.budget.map((b) => b.month.slice(0, 4)), cm.slice(0, 4)])].sort();
  const y = UI.mesY || cm.slice(0, 4);
  const months = Array.from({ length: 12 }, (_, i) => `${y}-${String(i + 1).padStart(2, '0')}`);
  const all = months.map((m) => ({ m, ...myItems(m) }));
  const yearSpent = all.reduce((s, x) => s + x.r.spent, 0), yearLeft = all.reduce((s, x) => s + x.r.left, 0);
  const neg = all.filter((x) => x.r.sal && x.r.left < 0).length;
  const row = (it, m) => {
    if (it.kind === 'cartao' && it.manual) return `<div class="mi click" data-mie="${EDREF.push([it.ek, it.ref, m]) - 1}"><span class="mdot" style="background:${bankColor(it.bank)}"></span>${bIco(it.bank, ';width:20px;height:20px;border-radius:6px;font-size:8px')}<span class="ml">${esc(it.label)}<small>${it.auto ? '⟳ automático (pelas compras)' : 'valor fixo'}</small></span><b>${brl(it.amount)}</b></div>`;
    if (it.kind === 'cartao') return `<div class="mi click" data-mic="${esc(it.bank)}|${m}"><span class="mdot" style="background:${bankColor(it.bank)}"></span>${bIco(it.bank, ';width:20px;height:20px;border-radius:6px;font-size:8px')}<span class="ml">${esc(it.label)}<small>minha parte</small></span><b>${brl(it.amount)}</b></div>`;
    const ed = it.ek ? ` click" data-mie="${EDREF.push([it.ek, it.ref, m]) - 1}` : '';
    if (it.kind === 'alerta') return `<div class="mi alert${ed}"><span class="ml">⚠ ${esc(it.label)}</span><b>conferir</b></div>`;
    return `<div class="mi${it.kind === 'contrato' ? ' ct' : ''}${ed}"><span class="ml">${esc(it.label)}${it.kind === 'contrato' ? '<small>contrato</small>' : ''}</span><b>${brl(it.amount)}</b></div>`;
  };
  $('#view').innerHTML = `
    <div class="mscroll">${ys.map((x) => `<button class="mchip ${x === y ? 'on' : ''}" data-my="${x}">${x}</button>`).join('')}</div>
    <div class="stagger">
    <div class="card"><h2>${ic('wallet', 16)} Minhas dívidas ${y}</h2>
      <div class="grid2"><div class="stat"><small>Gastos no ano</small><b>${money(yearSpent)}</b></div><div class="stat"><small>Sobrou no ano</small><b class="${yearLeft < 0 ? 'bad' : 'ok'}">${money(yearLeft)}</b></div></div>
      <small class="mut">${neg ? `${neg} mês(es) no vermelho. ` : ''}Toque num item para editar ou excluir.</small>
      <button class="btn sm" id="mpdf" style="margin-top:10px">${ic('doc', 16)} Gerar PDF</button>
      ${S.budget.some((b) => b.card && b.month.startsWith(y)) ? `<button class="btn sm sec" id="mauto" style="margin-top:8px">${S.budget.some((b) => b.card && b.month.startsWith(y) && !b.auto) ? `⟳ Bancos de ${y} pelas compras (valor atualizado)` : `Voltar bancos de ${y} aos valores da planilha`}</button>` : ''}
      <button class="btn sm sec" id="mdup" style="margin-top:8px">🔎 Procurar duplicados</button>
      <button class="btn sm sec" id="mimp" style="margin-top:8px">${ic('download', 16)} Importar arquivo do Meu mês</button>
      <button class="btn sm sec" id="mrest" style="margin-top:8px">${ic('download', 16)} Restaurar contas da planilha de ${y}</button></div>
    <div class="mgrid">
    ${all.map(({ m, r, rows }) => `<div class="card mcard ${m === cm ? 'now' : ''}" id="mc-${m}">
      <div class="mh"><b>${esc(MESES[+m.slice(5) - 1])}</b><span class="click" data-msal="${m}">Salário ${brl(r.sal)} ✎</span></div>
      ${rows.map((it) => row(it, m)).join('') || '<p class="mut" style="margin:8px 0">Nada lançado.</p>'}
      <div class="mcalc ${r.left < 0 ? 'bad' : 'good'}">
        <div class="mt"><span>Salário</span><b>${brl(r.sal)}</b></div>
        ${r.inc.map((x) => `<div class="mt click" data-msal="${m}"><span>+ ${esc(x.label)}</span><b>${brl(x.amount)}</b></div>`).join('')}
        <div class="mt minus"><span>− Total de gastos</span><b>${brl(r.spent)}</b></div>
        <div class="mt res ${r.left < 0 ? 'neg' : 'pos'}"><span>= ${r.left < 0 ? 'Faltou' : 'Valor que sobrou'}</span><b>${brl(r.left)}</b></div>
      </div>
      <button class="btn sm sec" data-madd="${m}">${ic('plus', 16)} Contas do mês</button></div>`).join('')}
    </div></div>`;
  const now = $('#mc-' + cm); if (now && y === cm.slice(0, 4)) setTimeout(() => now.scrollIntoView({ block: 'center' }), 50);
  $$('[data-my]').forEach((b) => b.onclick = () => { UI.mesY = b.dataset.my; render(); });
  $$('[data-mie]').forEach((r) => r.onclick = () => { const [k, o, m] = EDREF[+r.dataset.mie]; editItem(k, o, m); });
  $('#mrest').onclick = () => restoreYear(y);
  $('#mdup').onclick = dupModal;
  $('#mpdf').onclick = () => pdfMesModal(y);
  if ($('#mauto')) $('#mauto').onclick = () => {
    const rows = S.budget.filter((b) => b.card && b.month.startsWith(y));
    if (!rows.length) return toast('Os bancos de ' + y + ' já são automáticos.');
    const snap = JSON.stringify({ budget: S.budget, fixed: S.fixed, income: S.income });
    const on = rows.some((b) => !b.auto); rows.forEach((b) => { b.auto = on; });
    persist(); render(); toastUndo(on ? `Bancos de ${y} agora pelas compras.` : `Bancos de ${y} voltaram aos valores fixos.`, snap);
  };
  $('#mimp').onclick = importFlow;
  $$('[data-madd]').forEach((b) => b.onclick = () => billsModal(b.dataset.madd, render));
  $$('[data-mic]').forEach((r) => r.onclick = () => { const [b, m] = r.dataset.mic.split('|'); purchases({ bank: b, month: m, person: 'EU' }); });
  $$('[data-msal]').forEach((s) => s.onclick = () => { const m = s.dataset.msal; UI.mm = m; salModal(m, render); });
}
// ---------- PDF (impressão local) ----------
function pdfReport(m, bankF, detail) {
  const inv = invoices();
  const bks = Object.keys(inv).filter((k) => k.endsWith('|' + m)).map((k) => k.split('|')[0]).filter((b) => !bankF || b === bankF);
  const data = bks.map((b) => {
    const items = S.tx.filter((t) => t.bank === b && t.month === m).sort((x, y) => (x.date || '').localeCompare(y.date || ''));
    const per = {}; items.forEach((t) => { const p = t.person || ''; per[p] = (per[p] || 0) + t.amount; });
    return { b, items, per, tot: items.reduce((s, t) => s + t.amount, 0), paid: invoicePaid(b, m) };
  }).sort((a, b) => b.tot - a.tot);
  const pTot = (p) => data.reduce((s, d) => s + (d.per[p] || 0), 0);
  const people = [...new Set(data.flatMap((d) => Object.keys(d.per)))].sort((a, b) => (a === 'EU' ? -1 : b === 'EU' ? 1 : pTot(b) - pTot(a)));
  const grand = data.reduce((s, d) => s + d.tot, 0);
  const open = data.filter((d) => !d.paid).reduce((s, d) => s + d.tot, 0);
  const mine = pTot('EU'), others = grand - mine;
  const pct = (v, t) => (t ? (v / t * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%' : '0%');
  const logo = (b, s = 26) => `<span class="rl" style="width:${s}px;height:${s}px;background:${bankColor(b)}">${esc(initials(b))}<img src="logos/${slug(b)}.png" alt="" class="blogo"></span>`;
  const now = new Date(), gen = `${now.toLocaleDateString('pt-BR')} às ${now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
  const status = (p) => `<span class="st ${p ? 'ok' : 'op'}">${p ? 'Paga' : 'Em aberto'}</span>`;
  const html = `
  <header class="rh"><div class="rb"><img src="icon-192.png" alt=""><div><div class="rk">Meu Controle Financeiro</div><h1>Relatório de Faturas</h1></div></div>
    <div class="rp"><div class="rk">Competência</div><b>${esc(mLong(m).charAt(0).toUpperCase() + mLong(m).slice(1))}</b><small>${bankF ? esc(bankF) : 'Todos os cartões'}</small></div></header>
  <div class="kp">
    <div><span>Total das faturas</span><b>${brl(grand)}</b><small>${data.length} fatura(s)</small></div>
    <div><span>Em aberto</span><b>${brl(open)}</b><small>${data.filter((d) => !d.paid).length} a pagar</small></div>
    <div><span>Minha parte</span><b>${brl(mine)}</b><small>${pct(mine, grand)} do total</small></div>
    <div><span>Parte de terceiros</span><b>${brl(others)}</b><small>${people.filter((p) => p !== 'EU').length} pessoa(s)</small></div>
  </div>
  <h2><i>1</i>Resumo por fatura</h2>
  <table class="t"><thead><tr><th>Cartão</th><th>Vencimento</th><th>Situação</th><th class="n">Lançamentos</th><th class="n">Valor</th></tr></thead><tbody>
  ${data.map((d) => `<tr><td><div class="bn">${logo(d.b)}<b>${esc(d.b)}</b></div></td><td>${dmy(dueDate(d.b, m))}</td><td>${status(d.paid)}</td><td class="n">${d.items.length}</td><td class="n"><b>${brl(d.tot)}</b></td></tr>`).join('')}
  </tbody><tfoot><tr><td colspan="4">Total do mês</td><td class="n">${brl(grand)}</td></tr></tfoot></table>
  <h2><i>2</i>Gastos por pessoa em cada fatura</h2>
  <table class="t mx"><thead><tr><th>Pessoa</th>${data.map((d) => `<th class="n">${esc(d.b)}</th>`).join('')}<th class="n tot">Total</th><th class="n">%</th></tr></thead><tbody>
  ${people.map((p) => `<tr><td><b>${esc(pName(p))}</b></td>${data.map((d) => `<td class="n ${d.per[p] ? '' : 'z'}">${d.per[p] ? brl(d.per[p]) : '—'}</td>`).join('')}<td class="n tot"><b>${brl(pTot(p))}</b></td><td class="n">${pct(pTot(p), grand)}</td></tr>`).join('')}
  </tbody><tfoot><tr><td>Total</td>${data.map((d) => `<td class="n">${brl(d.tot)}</td>`).join('')}<td class="n tot">${brl(grand)}</td><td class="n">100%</td></tr></tfoot></table>
  <h2 class="brk"><i>3</i>Detalhamento por cartão</h2>
  ${data.map((d) => `<section class="bc" style="--c:${bankColor(d.b)}">
    <div class="bh">${logo(d.b, 34)}<div class="bt"><b>${esc(d.b)}</b><small>Fatura ${esc(mLong(m))} · vencimento ${dmy(dueDate(d.b, m))}</small></div><div class="bv">${status(d.paid)}<b>${brl(d.tot)}</b></div></div>
    <table class="t pp"><thead><tr><th>Pessoa</th><th>Participação</th><th class="n">%</th><th class="n">Valor</th></tr></thead><tbody>
    ${Object.entries(d.per).sort((a, b) => b[1] - a[1]).map(([p, v]) => `<tr><td><b>${esc(pName(p))}</b></td><td class="pbar"><span style="width:${d.tot ? Math.max(1, v / d.tot * 100) : 0}%"></span></td><td class="n">${pct(v, d.tot)}</td><td class="n"><b>${brl(v)}</b></td></tr>`).join('')}
    </tbody></table>
    ${detail ? `<table class="t it"><thead><tr><th>Data</th><th>Descrição</th><th>Pessoa</th><th class="n">Valor</th></tr></thead><tbody>
      ${d.items.map((t) => `<tr><td>${dmy(t.date)}</td><td>${esc(t.desc)}</td><td>${esc(pName(t.person))}</td><td class="n">${brl(t.amount)}</td></tr>`).join('')}</tbody></table>` : ''}
  </section>`).join('')}
  <footer class="rf">Gerado em ${gen} · Relatório gerado no próprio aparelho, sem envio de dados.</footer>`;
  printHTML(html, `Relatorio-Faturas-${m}${bankF ? '-' + slug(bankF) : ''}`);
}
function printHTML(html, name) {
  const el = $('#print'); el.innerHTML = html;
  const title = document.title; document.title = name;
  document.body.classList.add('printing');
  const done = () => { document.body.classList.remove('printing'); el.innerHTML = ''; document.title = title; window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  setTimeout(() => window.print(), 400);
}
function pdfPerson(p, y, mo) {
  const items = S.tx.filter((t) => t.person === p && (!y || t.month.startsWith(y)) && (!mo || t.month.slice(5) === mo))
    .sort((a, b) => a.month.localeCompare(b.month) || a.bank.localeCompare(b.bank) || (a.date || '').localeCompare(b.date || ''));
  const ms = [...new Set(items.map((t) => t.month))], bks = [...new Set(items.map((t) => t.bank))].sort();
  const cell = {}; items.forEach((t) => { const k = t.month + '|' + t.bank; cell[k] = (cell[k] || 0) + t.amount; });
  const mTot = (m) => items.filter((t) => t.month === m).reduce((s, t) => s + t.amount, 0);
  const bTot = (b) => items.filter((t) => t.bank === b).reduce((s, t) => s + t.amount, 0);
  const tot = items.reduce((s, t) => s + t.amount, 0), ok = ms.filter((m) => settled(p, m)).reduce((s, m) => s + mTot(m), 0);
  const per = mo ? `${MESES[+mo - 1]} de ${y || 'todos os anos'}` : y ? `Ano de ${y}` : 'Todo o histórico';
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const logo = (b, s = 22) => `<span class="rl" style="width:${s}px;height:${s}px;background:${bankColor(b)}">${esc(initials(b))}<img class="blogo" src="logos/${slug(b)}.png" alt=""></span>`;
  const st = (m) => `<span class="st ${settled(p, m) ? 'ok' : 'op'}">${settled(p, m) ? 'Acertado' : 'Pendente'}</span>`;
  const now = new Date(), gen = `${now.toLocaleDateString('pt-BR')} às ${now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
  const html = `
  <header class="rh"><div class="rb"><img src="icon-192.png" alt=""><div><div class="rk">Meu Controle Financeiro · Extrato individual</div><h1>${esc(pName(p))}</h1></div></div>
    <div class="rp"><div class="rk">Período</div><b>${esc(cap(per))}</b><small>Compras feitas nos meus cartões</small></div></header>
  <div class="kp">
    <div><span>Total no período</span><b>${brl(tot)}</b><small>${ms.length} fatura(s)/mês</small></div>
    <div><span>Falta acertar</span><b>${brl(tot - ok)}</b><small>${ms.filter((m) => !settled(p, m)).length} mês(es) pendente(s)</small></div>
    <div><span>Já acertado</span><b>${brl(ok)}</b><small>${pct2(ok, tot)} do total</small></div>
    <div><span>Lançamentos</span><b>${items.length}</b><small>em ${bks.length} cartão(ões)</small></div>
  </div>
  <h2><i>1</i>Resumo por mês e cartão</h2>
  <table class="t mx"><thead><tr><th>Fatura</th>${bks.map((b) => `<th class="n">${esc(b)}</th>`).join('')}<th class="n tot">Total</th><th>Situação</th></tr></thead><tbody>
  ${ms.map((m) => `<tr><td><b>${esc(cap(mLong(m)))}</b></td>${bks.map((b) => `<td class="n ${cell[m + '|' + b] ? '' : 'z'}">${cell[m + '|' + b] ? brl(cell[m + '|' + b]) : '—'}</td>`).join('')}<td class="n tot"><b>${brl(mTot(m))}</b></td><td>${st(m)}</td></tr>`).join('')}
  </tbody><tfoot><tr><td>Total</td>${bks.map((b) => `<td class="n">${brl(bTot(b))}</td>`).join('')}<td class="n tot">${brl(tot)}</td><td></td></tr></tfoot></table>
  <h2><i>2</i>Compras e parcelas</h2>
  ${ms.map((m) => `<section class="bc" style="--c:#27357a">
    <div class="bh"><div class="bt"><b>${esc(cap(mLong(m)))}</b><small>${items.filter((t) => t.month === m).length} lançamento(s)</small></div><div class="bv">${st(m)}<b>${brl(mTot(m))}</b></div></div>
    <table class="t it"><thead><tr><th>Cartão</th><th>Data da compra</th><th>Descrição</th><th class="n">Valor</th></tr></thead><tbody>
    ${items.filter((t) => t.month === m).map((t) => `<tr><td><div class="bn">${logo(t.bank, 18)}${esc(t.bank)}</div></td><td>${dmy(t.date)}</td><td>${esc(t.desc)}</td><td class="n">${brl(t.amount)}</td></tr>`).join('')}
    </tbody></table></section>`).join('') || '<p>Nenhuma compra neste período.</p>'}
  <footer class="rf">Gerado em ${gen} · Relatório gerado no próprio aparelho, sem envio de dados.</footer>`;
  printHTML(html, `Extrato-${slug(pName(p))}-${y || 'tudo'}${mo ? '-' + mo : ''}`);
}
const pct2 = (v, t) => (t ? (v / t * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%' : '0%');
function pdfMes(y, mo) {
  const months = (mo ? [mo] : Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'))).map((x) => `${y}-${x}`);
  const all = months.map((m) => ({ m, ...myItems(m) }));
  const gain = all.reduce((s, x) => s + x.r.gain, 0), spent = all.reduce((s, x) => s + x.r.spent, 0), left = gain - spent;
  const neg = all.filter((x) => x.r.left < 0).length;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const now = new Date(), gen = `${now.toLocaleDateString('pt-BR')} às ${now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
  const row = (it) => {
    if (it.kind === 'cartao') return `<tr class="cc" style="--c:${bankColor(it.bank)}"><td>${esc(it.label)}</td><td class="n">${brl(it.amount)}</td></tr>`;
    if (it.kind === 'alerta') return `<tr class="al"><td>⚠ ${esc(it.label)}</td><td class="n">conferir</td></tr>`;
    return `<tr><td>${esc(it.label)}</td><td class="n">${brl(it.amount)}</td></tr>`;
  };
  const block = ({ m, r, rows }) => `<div class="mb">
    <div class="mbh">${esc(MESES[+m.slice(5) - 1].toUpperCase())}</div>
    <table class="mbt"><tbody>${rows.map(row).join('')}</tbody></table>
    <div class="mbc"><div><span>Salário</span><b>${brl(r.sal)}</b></div>${r.inc.map((x) => `<div><span>+ ${esc(x.label)}</span><b>${brl(x.amount)}</b></div>`).join('')}
      <div><span>− Total de gastos</span><b class="rd">${brl(r.spent)}</b></div>
      <div class="res ${r.left < 0 ? 'bad' : 'good'}"><span>${r.left < 0 ? 'Faltou' : 'Sobrou'}</span><b>${brl(r.left)}</b></div></div></div>`;
  const html = `
  <header class="rh"><div class="rb"><img src="icon-192.png" alt=""><div><div class="rk">Meu Controle Financeiro</div><h1>Minhas Dívidas</h1></div></div>
    <div class="rp"><div class="rk">Período</div><b>${mo ? esc(cap(mLong(months[0]))) : 'Ano de ' + y}</b><small>Salário × contas do mês</small></div></header>
  <div class="kp">
    <div><span>Entradas</span><b>${brl(gain)}</b><small>salário + outras entradas</small></div>
    <div><span>Total de gastos</span><b>${brl(spent)}</b><small>${pct2(spent, gain)} das entradas</small></div>
    <div><span>${left < 0 ? 'Faltou' : 'Sobrou'} no período</span><b style="color:${left < 0 ? '#d61f3d' : '#15803d'}">${brl(left)}</b><small>${months.length} mês(es)</small></div>
    <div><span>Meses no vermelho</span><b style="color:${neg ? '#d61f3d' : '#15803d'}">${neg}</b><small>de ${months.length}</small></div>
  </div>
  ${mo ? '' : `<h2><i>1</i>Resumo do ano</h2>
  <table class="t mx"><thead><tr><th>Mês</th><th class="n">Entradas</th><th class="n">Gastos</th><th class="n tot">Sobrou / faltou</th></tr></thead><tbody>
  ${all.map(({ m, r }) => `<tr><td><b>${esc(cap(MESES[+m.slice(5) - 1]))}</b></td><td class="n">${brl(r.gain)}</td><td class="n">${brl(r.spent)}</td><td class="n tot"><b style="color:${r.left < 0 ? '#d61f3d' : '#15803d'}">${brl(r.left)}</b></td></tr>`).join('')}
  </tbody><tfoot><tr><td>Total</td><td class="n">${brl(gain)}</td><td class="n">${brl(spent)}</td><td class="n tot">${brl(left)}</td></tr></tfoot></table>
  <h2 class="brk"><i>2</i>Mês a mês</h2>`}
  <div class="mg ${mo ? 'one' : ''}">${all.map(block).join('')}</div>
  <footer class="rf">Gerado em ${gen} · Relatório gerado no próprio aparelho, sem envio de dados.</footer>`;
  printHTML(html, `Minhas-Dividas-${y}${mo ? '-' + mo : ''}`);
}
function pdfMesModal(y) {
  modal(`<h2 style="margin-top:4px">${ic('doc', 20)} PDF do Meu mês</h2>
    <label>O que gerar</label><select id="pmm"><option value="">Ano inteiro de ${y}</option>${MESES.map((n, i) => `<option value="${String(i + 1).padStart(2, '0')}">Só ${n} de ${y}</option>`).join('')}</select>
    <p class="mut" style="font-size:13px">Vai abrir a tela de impressão. Escolha <b>“Salvar como PDF”</b>. Tudo é feito no seu aparelho.</p>
    <button class="btn" id="pgo">Gerar PDF</button>`, () => { $('#pgo').onclick = () => { const v = $('#pmm').value; closeModal(); pdfMes(y, v); }; });
}
function pdfModal(m) {
  const ms = [...new Set(Object.keys(invoices()).map((k) => k.split('|')[1]))].sort().reverse();
  const bks = [...new Set(Object.keys(invoices()).map((k) => k.split('|')[0]))].sort();
  modal(`<h2 style="margin-top:4px">${ic('doc', 20)} Gerar PDF das faturas</h2>
    <label>Mês da fatura</label><select id="pm">${ms.map((x) => `<option value="${x}" ${x === m ? 'selected' : ''}>${esc(mLong(x))}</option>`).join('')}</select>
    <label>Cartão</label><select id="pb"><option value="">Todos os cartões</option>${bks.map((b) => `<option ${b === UI.fBank ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select>
    <label>Pessoa</label><select id="pp"><option value="">Todas as pessoas (relatório das faturas)</option>${allPeople().map((k) => `<option value="${esc(k)}">${esc(pName(k))} (extrato só dela)</option>`).join('')}</select>
    <label><input type="checkbox" id="pd" style="width:auto"> Incluir a lista de compras de cada fatura</label>
    <p class="mut" style="font-size:13px">Vai abrir a tela de impressão. Escolha <b>“Salvar como PDF”</b> como impressora. Tudo é feito no seu aparelho, nada é enviado para fora.</p>
    <button class="btn" id="go">Gerar PDF</button>`, () => {
    $('#go').onclick = () => { const mm = $('#pm').value, bb = $('#pb').value, dd = $('#pd').checked, pp = $('#pp').value; closeModal(); if (pp) pdfPerson(pp, mm.slice(0, 4), mm.slice(5)); else pdfReport(mm, bb, dd); };
  });
}

// ---------- DÍVIDAS ----------
function vDividas() {
  const seg = `<div class="seg"><button data-seg="minhas" class="${UI.dSeg === 'minhas' ? 'on' : ''}">Minhas</button><button data-seg="quem" class="${UI.dSeg === 'quem' ? 'on' : ''}">Quem me deve</button><button data-seg="quadro" class="${UI.dSeg === 'quadro' ? 'on' : ''}">Quadro</button></div>`;
  if (UI.dSeg === 'quem') vQuem(seg); else if (UI.dSeg === 'quadro') vQuadro(seg); else vMinhas(seg);
  $$('[data-seg]').forEach((b) => b.onclick = () => { UI.dSeg = b.dataset.seg; render(); });
}
function vMinhas(seg) {
  const { by, total, inv } = openDebt(), y = curMonth().slice(0, 4);
  let paidY = 0, totY = 0; for (const [k, v] of Object.entries(inv)) { const [b, m] = k.split('|'); if (m.startsWith(y)) { totY += v; if (invoicePaid(b, m)) paidY += v; } }
  const loansOpen = S.contracts.reduce((s, c) => s + ctLeft(c), 0);
  $('#view').innerHTML = `${seg}<div class="stagger">
    <div class="hero" style="background:linear-gradient(135deg,#ff5f7a,#a855f7)"><small>Total que falta pagar</small><div class="v">${money(total + loansOpen)}</div>
      <div class="split"><div><small>Cartões</small><b>${money(total)}</b></div><div><small>Empréstimos e afins</small><b>${money(loansOpen)}</b></div></div></div>
    <div class="card"><h2>${y}: pago × falta</h2><div class="grid2"><div class="stat"><small>Já pago</small><b class="ok">${money(paidY)}</b></div><div class="stat"><small>Falta pagar</small><b class="warn">${money(totY - paidY)}</b></div></div>
      <div class="bar"><i style="width:${totY ? (paidY / totY * 100).toFixed(1) : 0}%"></i></div></div>
    <div class="card"><h2>Cartões em aberto</h2>${Object.entries(by).sort((a, b) => b[1].total - a[1].total).map(([b, o]) => `<div class="row click press" data-bk="${esc(b)}">${bIco(b, '')}
      <div class="l"><b>${esc(b)}</b><small>${o.months.length} fatura(s) · ${mLabel(o.months[0])} a ${mLabel(o.months[o.months.length - 1])}</small></div><div class="r"><b>${brl(o.total)}</b></div></div>`).join('') || '<p class="mut">Tudo pago 🎉</p>'}</div>
    <div class="card"><h2>Empréstimos, financiamentos e consórcios</h2>${S.contracts.map((c, i) => { const p = ctPaid(c), pct = c.total ? Math.min(100, (p / c.total) * 100) : 100, nxt = c.n && c.start ? addMonths(c.start, Math.min(c.payments.length, c.n - 1)) : ''; return `<div class="click press" data-ctr="${i}" style="padding:10px 0;border-bottom:1px solid var(--bd)">
      <div class="row" style="border:0;padding:0"><span class="ico" style="background:${ctColor(c.type)}">${ic('debt', 18)}</span><div class="l"><b>${esc(c.name)}</b><small>${esc(c.type)}${c.inst ? ' · ' + esc(c.inst) : ''}${c.n ? ` · ${c.payments.length}/${c.n} parcelas` : ''}${c.parcel ? ' de ' + brl(c.parcel) : ''}${c.mine === false ? ' · não é minha' : ''}</small></div><div class="r">${ctLeft(c) > 0.009 ? `<span class="pill warn">falta ${brl(ctLeft(c))}</span>` : '<span class="pill ok">quitado</span>'}${nxt && ctLeft(c) > 0.009 ? `<br><small class="mut">próx.: ${mLabel(nxt)}</small>` : ''}</div></div>
      <div class="bar ${pct < 100 ? 'warn' : ''}"><i style="width:${pct}%"></i></div></div>`; }).join('') || '<p class="mut">Nenhum contrato cadastrado.</p>'}
      <button class="btn sec" id="addLoan">${ic('plus', 18)} Empréstimo, financiamento ou consórcio</button></div></div>`;
  $$('[data-bk]').forEach((r) => r.onclick = () => { UI.fBank = r.dataset.bk; UI.fMonth = by[r.dataset.bk].months[0]; go('faturas'); });
  $$('[data-ctr]').forEach((r) => r.onclick = () => editContract(S.contracts[+r.dataset.ctr]));
  $('#addLoan').onclick = () => editContract(null);
}
function personMonths(p, y, mo) {
  const res = {};
  for (const t of S.tx) {
    if (t.person !== p || (y && !t.month.startsWith(y)) || (mo && t.month.slice(5) !== mo)) continue;
    const r = (res[t.month] = res[t.month] || { total: 0, banks: {} }); r.total += t.amount; r.banks[t.bank] = (r.banks[t.bank] || 0) + t.amount;
  }
  return res;
}
function shareText(p, data, ms) {
  let s = `${pName(p)}: resumo do que deve no meu cartão\n`, tot = 0;
  for (const m of ms) {
    const r = data[m]; tot += r.total;
    s += `\n${mLong(m)}${settled(p, m) ? ' (acertado)' : ''}\n`;
    for (const [b, v] of Object.entries(r.banks).sort()) s += `  ${b}: ${brl(v)}\n`;
    s += `  Total do mês: ${brl(r.total)}\n`;
  }
  if (ms.length > 1) s += `\nTotal do período: ${brl(tot)}\n`;
  return s;
}
function vQuem(seg) {
  const ppl = allPeople(), ys = years();
  if (!UI.pYear) UI.pYear = curMonth().slice(0, 4);
  const p = UI.person, data = personMonths(p, UI.pYear, UI.pMonth), ms = Object.keys(data).sort();
  let tot = 0, ok = 0; ms.forEach((m) => { tot += data[m].total; if (settled(p, m)) ok += data[m].total; });
  $('#view').innerHTML = `${seg}
    <div class="mscroll" id="pps">${ppl.map((k) => `<button class="mchip ${k === p ? 'on' : ''}" data-pp="${esc(k)}">${esc(pName(k))}</button>`).join('')}<button class="mchip" id="newP">+ Pessoa</button></div>
    <div class="filters"><select id="py">${opt('', 'Todos os anos', UI.pYear)}${ys.map((y) => opt(y, y, UI.pYear)).join('')}</select>
      <select id="pm">${opt('', 'Todos os meses', UI.pMonth)}${MESES.map((n, i) => opt(String(i + 1).padStart(2, '0'), n, UI.pMonth)).join('')}</select></div>
    <div class="stagger">
    <div class="card"><div class="row" style="border:0"><span class="ico" style="background:${pColor(p)};width:48px;height:48px">${esc(initials(pName(p)))}</span><div class="l"><b style="font-size:18px">${esc(pName(p))}</b><small>${UI.pMonth ? MESES[+UI.pMonth - 1] + ' de ' : ''}${UI.pYear || 'todos os anos'}</small></div><button class="ibtn" id="editP">${ic('gear', 18)}</button></div>
      <div class="grid2"><div class="stat"><small>Total no período</small><b>${money(tot)}</b></div><div class="stat"><small>Falta acertar</small><b class="warn">${money(tot - ok)}</b></div></div>
      <button class="btn" id="share">${ic('share', 18)} Enviar resumo para ${esc(pName(p))}</button>
      <button class="btn sec" id="ppdf" style="margin-top:8px">${ic('doc', 18)} Gerar PDF de ${esc(pName(p))}</button></div>
    ${ms.map((m) => { const r = data[m], st = settled(p, m); return `<div class="card"><div class="row"><div class="l"><b>${mLong(m)}</b></div><div class="r"><button class="chip ${st ? 'paid' : ''}" data-set="${m}">${st ? '✓ acertado' : 'marcar acertado'}</button></div></div>
      ${Object.entries(r.banks).sort().map(([b, v]) => `<div class="row click" data-pb="${esc(b)}|${m}">${bIco(b, ';width:32px;height:32px;font-size:11px')}<div class="l">${esc(b)}</div><div class="r">${brl(v)} ${ic('chevron', 14)}</div></div>`).join('')}
      <div class="row"><div class="l"><b>Total do mês</b></div><div class="r"><b>${brl(r.total)}</b></div></div></div>`; }).join('') || emptyBox('🙌', 'Nada neste período.')}</div>`;
  const sel = $('#pps .on'); if (sel) sel.scrollIntoView({ inline: 'center', block: 'nearest' });
  $$('[data-pp]').forEach((b) => b.onclick = () => { UI.person = b.dataset.pp; render(); });
  $('#newP').onclick = () => editPerson(null);
  $('#editP').onclick = () => editPerson(p);
  $('#ppdf').onclick = () => pdfPerson(p, UI.pYear, UI.pMonth);
  $('#py').onchange = (e) => { UI.pYear = e.target.value; render(); };
  $('#pm').onchange = (e) => { UI.pMonth = e.target.value; render(); };
  $$('[data-set]').forEach((b) => b.onclick = () => { const m = b.dataset.set; S.settle[setKey(p, m)] = !settled(p, m); persist(); render(); });
  $$('[data-pb]').forEach((r) => r.onclick = () => { const [b, m] = r.dataset.pb.split('|'); purchases({ bank: b, month: m, person: p }); });
  $('#share').onclick = () => {
    const pend = ms.filter((m) => !settled(p, m)), txt = shareText(p, data, pend.length && pend.length < ms.length ? pend : ms);
    modal(`<h3>Resumo para ${esc(pName(p))}</h3><pre class="share">${esc(txt)}</pre>
      <button class="btn" id="sh">${ic('share', 18)} Compartilhar (WhatsApp etc.)</button><button class="btn sec" id="cp">Copiar texto</button>
      <p class="mut">Mostra só os meses pendentes; se não houver, o período inteiro filtrado.</p>`, () => {
      $('#sh').onclick = () => { if (navigator.share) navigator.share({ text: txt }).catch(() => {}); else toast('Use Copiar.'); };
      $('#cp').onclick = () => navigator.clipboard.writeText(txt).then(() => toast('Copiado.'));
    });
  };
}
function vQuadro(seg) {
  const m = UI.qMonth || curMonth(), txs = S.tx.filter((t) => t.month === m);
  const bs = [...new Set(txs.map((t) => t.bank))].sort(), grid = {}, colT = {};
  txs.forEach((t) => { const p = t.person || 'null'; grid[p] = grid[p] || {}; grid[p][t.bank] = (grid[p][t.bank] || 0) + t.amount; colT[t.bank] = (colT[t.bank] || 0) + t.amount; });
  const f = (v) => (v ? v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '');
  const all = Object.values(colT).reduce((s, v) => s + v, 0);
  $('#view').innerHTML = `${seg}<div class="filters"><input type="month" id="qm" value="${m}"></div>
    <div class="card scroll"><h2>${mLong(m)} · em R$ · ✓ = acertado</h2><table><tr><th>Pessoa</th>${bs.map((b) => `<th>${esc(b)}</th>`).join('')}<th>Total</th></tr>
    ${Object.keys(grid).sort((a, b) => (a === 'EU' ? -1 : b === 'EU' ? 1 : pName(a).localeCompare(pName(b)))).map((p) => { const k = p === 'null' ? null : p, t = Object.values(grid[p]).reduce((s, v) => s + v, 0); return `<tr class="click" data-qp="${esc(p)}"><td>${esc(pName(k))} ${k && settled(k, m) ? '✓' : ''}</td>${bs.map((b) => `<td>${f(grid[p][b])}</td>`).join('')}<td><b>${f(t)}</b></td></tr>`; }).join('')}
    <tr><td><b>Total fatura</b></td>${bs.map((b) => `<td><b>${f(colT[b])}</b></td>`).join('')}<td><b>${f(all)}</b></td></tr></table></div>`;
  $('#qm').onchange = (e) => { UI.qMonth = e.target.value; render(); };
  $$('[data-qp]').forEach((r) => r.onclick = () => { if (r.dataset.qp === 'null') return purchases({ none: true, month: m }); UI.person = r.dataset.qp; UI.pYear = m.slice(0, 4); UI.pMonth = m.slice(5); UI.dSeg = 'quem'; render(); });
}

// ---------- pessoas ----------
function editPerson(k) {
  const n = k ? S.tx.filter((t) => t.person === k).length : 0;
  modal(`<h3>${k ? esc(pName(k)) : 'Nova pessoa'}</h3><p class="mut">${k ? `${n} compra(s) no histórico.` : 'Quem costuma comprar no seu cartão. Ela passa a aparecer para escolher nos lançamentos.'}</p>
    <label>Nome</label><input id="pn" value="${esc(k ? pName(k) : '')}" placeholder="Ex.: Rafa">
    ${k ? `<label>Juntar com outra pessoa (move todas as compras)</label><select id="pj">${opt('', '— não juntar —', '')}${allPeople().filter((x) => x !== k).map((x) => opt(x, pName(x), '')).join('')}</select>` : ''}
    <button class="btn" id="ok">Salvar</button>${k && k !== 'EU' && !n ? '<button class="btn danger" id="rm">Excluir pessoa</button>' : ''}`, () => {
    $('#ok').onclick = () => {
      const name = $('#pn').value.trim(); if (!name) return toast('Digite um nome.');
      let key = k;
      if (!key) { key = name.toUpperCase(); if (S.people[key] || S.tx.some((t) => t.person === key)) return toast('Essa pessoa já existe.'); }
      S.people[key] = { ...(S.people[key] || {}), name };
      const j = $('#pj') && $('#pj').value;
      if (j && confirm(`Mover todas as compras de ${pName(key)} para ${pName(j)}?`)) { S.tx.forEach((t) => { if (t.person === key) t.person = j; }); S.rules.forEach((x) => { if (x.person === key) x.person = j; }); delete S.people[key]; UI.person = j; }
      else UI.person = key;
      persist(); closeModal(); render(); toast('Pessoa salva.');
    };
    const rm = $('#rm'); if (rm) rm.onclick = () => { delete S.people[k]; UI.person = 'EU'; persist(); closeModal(); render(); };
  });
}

// ---------- compras ----------
function purchases(f = {}) {
  let q = '';
  const draw = () => {
    const list = S.tx.filter((t) => (!f.bank || t.bank === f.bank) && (!f.month || t.month === f.month) && (!f.person || t.person === f.person) && (!f.none || !t.person) && (!q || (t.desc || '').toUpperCase().includes(q.toUpperCase())))
      .sort((a, b) => (b.month + (b.date || '')).localeCompare(a.month + (a.date || '')));
    const tot = list.reduce((s, t) => s + t.amount, 0);
    $('#plist').innerHTML = `<div class="row"><div class="l">${list.length} compra(s)</div><div class="r"><b>${brl(tot)}</b></div></div>` +
      list.slice(0, 200).map((t) => `<div class="row click" data-tx="${t.id}"><div class="l">${esc(t.desc)}<small>${esc(t.bank)} · fatura ${mLabel(t.month)} · ${dmy(t.date)}</small></div><div class="r">${brl(t.amount)}<br><span class="tag ${t.person ? '' : 'none'}">${esc(pName(t.person))}</span></div></div>`).join('');
    $$('#plist [data-tx]').forEach((r) => r.onclick = () => editTx(S.tx.find((t) => t.id === r.dataset.tx), () => purchases(f)));
  };
  const title = f.none ? 'Compras sem dono' : [f.person && pName(f.person), f.bank, f.month && mLabel(f.month)].filter(Boolean).join(' · ') || 'Compras';
  modal(`<h3>${esc(title)}</h3><input id="q" placeholder="Buscar descrição"><div id="plist"></div>`, () => { $('#q').oninput = (e) => { q = e.target.value; draw(); }; draw(); });
}
function personChips(sel, desc) {
  const sug = desc ? suggestions(desc) : [];
  const ppl = [...new Set([...sug, ...allPeople()])];
  return `${sug.length ? '<small class="mut">Sugestões pelo histórico primeiro</small>' : ''}<div class="chips">${ppl.map((k) => `<button class="chip ${k === sel ? 'on' : ''}" data-pc="${esc(k)}">${esc(pName(k))}</button>`).join('')}<button class="chip" data-pc="__new">+ nova pessoa</button></div>`;
}
function bindChips(root, cb) {
  const pick = (k) => { $$('[data-pc]', root).forEach((x) => x.classList.toggle('on', x.dataset.pc === k)); cb(k); };
  $$('[data-pc]', root).forEach((b) => b.onclick = () => {
    if (b.dataset.pc !== '__new') return pick(b.dataset.pc);
    const n = prompt('Nome da pessoa'); if (!n || !n.trim()) return;
    const k = n.trim().toUpperCase(); if (!S.people[k]) S.people[k] = { name: n.trim() }; _ppl = null;
    const nb = document.createElement('button'); nb.className = 'chip'; nb.dataset.pc = k; nb.textContent = n.trim(); nb.onclick = () => pick(k); b.before(nb); pick(k);
  });
}
function siblings(t) { const bd = baseDesc(t.desc); return S.tx.filter((x) => x.bank === t.bank && baseDesc(x.desc) === bd && x.date === t.date && Math.abs(x.amount - t.amount) < 0.02); }
function editTx(t, back) {
  let person = t.person; const sib = siblings(t);
  modal(`<h3>${esc(t.desc)}</h3><p class="mut">${esc(t.bank)} · fatura ${mLabel(t.month)} · <b>${brl(t.amount)}</b>${t.src ? ' · ' + esc(t.src) : ''}</p>
    <label>Quem comprou?</label>${personChips(person, t.desc)}
    ${sib.length > 1 ? `<label><input type="checkbox" id="allp" checked style="width:auto"> Aplicar às ${sib.length} parcelas desta compra</label>` : ''}
    <label><input type="checkbox" id="mkrule" style="width:auto"> Sempre que aparecer "${esc(baseDesc(t.desc))}", marcar esta pessoa</label>
    <details><summary class="mut">Editar detalhes</summary>
      <label>Descrição</label><input id="ed" value="${esc(t.desc)}"><label>Valor</label><input id="ev" inputmode="decimal" value="${String(t.amount).replace('.', ',')}">
      <label>Fatura (mês)</label><input type="month" id="em" value="${t.month}"><label>Banco</label><select id="eb">${S.banks.map((b) => opt(b.name, b.name, t.bank)).join('')}</select></details>
    <button class="btn" id="sv">Salvar</button><button class="btn danger" id="dl">Excluir compra</button>`, (root) => {
    bindChips(root, (k) => { person = k; });
    $('#sv').onclick = () => {
      ($('#allp') && $('#allp').checked ? sib : [t]).forEach((x) => { x.person = person; });
      t.desc = $('#ed').value; t.amount = num($('#ev').value); t.month = $('#em').value || t.month; t.bank = $('#eb').value;
      if ($('#mkrule').checked && person) { S.rules.push({ id: uid(), match: baseDesc(t.desc), person, bank: '' }); toast('Regra criada.'); }
      persist(); render(); if (back) back(); else closeModal();
    };
    $('#dl').onclick = () => { if (confirm('Excluir esta compra?')) { S.tx = S.tx.filter((x) => x !== t); persist(); render(); if (back) back(); else closeModal(); } };
  });
}
function newTx(pre = {}) {
  let person = 'EU', touched = false;
  const b0 = pre.bank || S.banks[0].name;
  modal(`<h3>Nova compra no cartão</h3>
    <label>Descrição</label><input id="nd" placeholder="Ex.: MAGAZINE LUIZA">
    <label>Cartão</label><select id="nb">${S.banks.map((b) => opt(b.name, b.name, b0)).join('')}</select>
    <label>Data da compra</label><input type="date" id="ndt" value="${today()}">
    <div class="grid2"><div><label>Valor total</label><input id="nv" inputmode="decimal" placeholder="0,00"></div><div><label>Parcelas</label><input id="nn" type="number" min="1" max="48" value="1"></div></div>
    <label>Primeira fatura</label><input type="month" id="nm">
    <label>Quem comprou?</label>${personChips(person, '')}
    <button class="btn" id="ns">${ic('plus', 18)} Lançar e continuar</button>
    <div id="nlist"></div><button class="btn sec hidden" id="ndone">${ic('check', 18)} Concluir</button>`, (root) => {
    let cnt = 0;
    const upd = () => { $('#nm').value = pre.month && !touched ? pre.month : billMonth($('#nb').value, $('#ndt').value || today()); };
    upd(); $('#nb').onchange = () => { touched = true; upd(); }; $('#ndt').onchange = () => { touched = true; upd(); };
    $('#nd').onchange = () => { const g = guessPerson({ desc: $('#nd').value, bank: $('#nb').value }); if (g) { person = g; $$('[data-pc]', root).forEach((x) => x.classList.toggle('on', x.dataset.pc === g)); } };
    bindChips(root, (k) => { person = k; });
    $('#ns').onclick = () => {
      const d = $('#nd').value.trim().toUpperCase(), n = Math.max(1, parseInt($('#nn').value, 10) || 1), tot = num($('#nv').value);
      if (!d || !tot) return toast('Preencha descrição e valor.');
      const parc = Math.round((tot / n) * 100) / 100;
      for (let i = 0; i < n; i++) S.tx.push({ id: uid(), bank: $('#nb').value, month: addMonths($('#nm').value, i), date: $('#ndt').value, desc: n > 1 ? `${d} (${i + 1}/${n})` : d, person, amount: i === n - 1 ? Math.round((tot - parc * (n - 1)) * 100) / 100 : parc, src: 'manual' });
      persist(); render(); cnt++;
      toast(`${n > 1 ? `${n} parcelas lançadas` : 'Compra lançada'} ✓ · ${cnt} nesta sessão`);
      $('#nd').value = ''; $('#nv').value = ''; $('#nn').value = '1'; $('#nd').focus();
      $('#nlist').insertAdjacentHTML('afterbegin', `<div class="row"><div class="l">${esc(d)}<small>${esc(pName(person))} · ${esc($('#nb').value)}</small></div><div class="r">${brl(tot)}${n > 1 ? `<br><small>${n}x</small>` : ''}</div></div>`);
      $('#ndone').classList.remove('hidden');
    };
    $('#ndone').onclick = () => { closeModal(); if (pre.back) pre.back(); };
  });
}

// ---------- INVESTIMENTOS ----------
const INV_TYPES = ['Poupança', 'CDB / Renda fixa', 'Tesouro Direto', 'Ações', 'FIIs', 'Cripto', 'Previdência', 'Outros'];
function vInvest() {
  const L = S.investments, ap = L.reduce((s, x) => s + (+x.applied || 0), 0), cur = L.reduce((s, x) => s + (+x.current || 0), 0), gain = cur - ap;
  const byT = {}; L.forEach((x) => { byT[x.type] = (byT[x.type] || 0) + (+x.current || 0); });
  $('#view').innerHTML = `<div class="stagger">
    <div class="hero" style="background:linear-gradient(135deg,#0ea5e9,#22c55e)"><small>Total investido hoje</small><div class="v">${money(cur)}</div>
      <div class="split"><div><small>Aplicado</small><b>${money(ap)}</b></div><div><small>Rendimento</small><b>${gain >= 0 ? '+' : ''}${brl(gain)}${ap ? ` (${((gain / ap) * 100).toFixed(1)}%)` : ''}</b></div></div></div>
    ${L.length ? `<div class="card"><h2>Distribuição</h2>${donut(Object.entries(byT).sort((a, b) => b[1] - a[1]).map(([t, v], i) => [t, v, PALETTE[i % PALETTE.length]]))}</div>` : ''}
    <div class="card"><h2>Seus investimentos</h2>${L.map((x, i) => { const g = (+x.current || 0) - (+x.applied || 0); return `<div class="row click press" data-iv="${i}"><span class="ico" style="background:${PALETTE[Math.max(0, INV_TYPES.indexOf(x.type)) % PALETTE.length]}">${ic('invest', 18)}</span>
      <div class="l"><b>${esc(x.name)}</b><small>${esc(x.type)}${x.inst ? ' · ' + esc(x.inst) : ''} · ${dmy((x.updated || '').slice(0, 10))}</small></div><div class="r"><b>${brl(+x.current)}</b><br><small class="${g >= 0 ? 'ok' : 'bad'}">${g >= 0 ? '+' : ''}${brl(g)}</small></div></div>`; }).join('') || emptyBox('🌱', 'Nenhum investimento ainda. Toque no + para adicionar.')}</div></div>`;
  $$('[data-iv]').forEach((r) => r.onclick = () => editInvest(L[+r.dataset.iv]));
  fab(() => editInvest(null), 'Novo investimento');
}
function editInvest(x) {
  modal(`<h3>${x ? esc(x.name) : 'Novo investimento'}</h3>
    <label>Nome</label><input id="in" value="${esc(x ? x.name : '')}" placeholder="Ex.: CDB Inter 110%">
    <label>Tipo</label><select id="it">${INV_TYPES.map((t) => opt(t, t, x ? x.type : 'CDB / Renda fixa')).join('')}</select>
    <label>Instituição</label><select id="ii">${opt('', '—', x && x.inst)}${S.banks.map((b) => opt(b.name, b.name, x && x.inst)).join('')}</select>
    <div class="grid2"><div><label>Valor aplicado</label><input id="ia" inputmode="decimal" value="${x ? String(x.applied).replace('.', ',') : ''}"></div><div><label>Valor atual</label><input id="ic" inputmode="decimal" value="${x ? String(x.current).replace('.', ',') : ''}"></div></div>
    <button class="btn" id="ok">Salvar</button>${x ? '<button class="btn danger" id="rm">Excluir</button>' : ''}`, () => {
    $('#ok').onclick = () => { const o = x || { id: uid() }; const ap = num($('#ia').value); Object.assign(o, { name: $('#in').value || 'Investimento', type: $('#it').value, inst: $('#ii').value, applied: ap, current: $('#ic').value.trim() ? num($('#ic').value) : ap, updated: new Date().toISOString() }); if (!x) S.investments.push(o); persist(); closeModal(); render(); };
    const rm = $('#rm'); if (rm) rm.onclick = () => { if (confirm('Excluir?')) { S.investments = S.investments.filter((y) => y !== x); persist(); closeModal(); render(); } };
  });
}

// ---------- OPEN FINANCE (Meu Pluggy) — somente leitura ----------
async function pluggySync() {
  const PL = S.pluggy;
  if (!PL.clientId || !PL.secret || !PL.items.length) return toast('Configure o Open Finance em Ajustes.');
  toast('Sincronizando…', 10000);
  try {
    const api = 'https://api.pluggy.ai';
    const auth = await fetch(api + '/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientId: PL.clientId, clientSecret: PL.secret }) });
    if (!auth.ok) throw new Error('Falha na autenticação (' + auth.status + ')');
    const H = { 'X-API-KEY': (await auth.json()).apiKey };
    let nAcc = 0, nTx = 0, nInv = 0; const from = addMonths(curMonth(), -2) + '-01';
    for (const item of PL.items) {
      const ar = await fetch(`${api}/accounts?itemId=${encodeURIComponent(item)}`, { headers: H });
      if (!ar.ok) throw new Error('Erro ao ler contas (' + ar.status + ')');
      for (const a of (await ar.json()).results || []) {
        const nm = `${a.marketingName || a.name}${a.number ? ' ' + String(a.number).slice(-4) : ''}`;
        if (a.type === 'BANK') {
          let acc = S.accounts.find((x) => x.pluggyId === a.id);
          if (!acc) { acc = { id: uid(), pluggyId: a.id, source: 'pluggy' }; S.accounts.push(acc); }
          Object.assign(acc, { name: nm, balance: a.balance, updated: new Date().toISOString() }); nAcc++;
        } else if (a.type === 'CREDIT') {
          let bk = PL.map[a.id];
          if (!bk) { bk = (S.banks.find((b) => nm.toUpperCase().includes(b.name.toUpperCase().split(' ')[0])) || {}).name || nm; PL.map[a.id] = bk; }
          if (!S.banks.find((b) => b.name === bk)) S.banks.push({ name: bk, due: 10, close: 3 });
          let page = 1, pages = 1;
          while (page <= pages) {
            const tr = await fetch(`${api}/transactions?accountId=${a.id}&from=${from}&pageSize=500&page=${page}`, { headers: H });
            if (!tr.ok) throw new Error('Erro ao ler transações (' + tr.status + ')');
            const j = await tr.json(); pages = j.totalPages || 1; page++;
            for (const t of j.results || []) {
              if (t.type === 'CREDIT' || S.tx.some((x) => x.pluggyId === t.id)) continue;
              const md = t.creditCardMetadata || {}, date = String(t.date).slice(0, 10), amt = Math.abs(t.amount), month = billMonth(bk, date);
              const desc = (t.description || '').toUpperCase() + (md.totalInstallments > 1 ? ` (${md.installmentNumber}/${md.totalInstallments})` : '');
              const dup = S.tx.find((x) => !x.pluggyId && x.bank === bk && x.month === month && Math.abs(x.amount - amt) < 0.02 && baseDesc(x.desc).slice(0, 6) === baseDesc(desc).slice(0, 6));
              if (dup) { dup.pluggyId = t.id; continue; }
              const nt = { id: uid(), pluggyId: t.id, bank: bk, month, date, desc, amount: amt, person: null, src: 'open finance' };
              nt.person = guessPerson(nt); S.tx.push(nt); nTx++;
            }
          }
        }
      }
      const ir = await fetch(`${api}/investments?itemId=${encodeURIComponent(item)}`, { headers: H });
      if (ir.ok) for (const v of (await ir.json()).results || []) {
        let o = S.investments.find((x) => x.pluggyId === v.id);
        if (!o) { o = { id: uid(), pluggyId: v.id }; S.investments.push(o); }
        Object.assign(o, { name: v.name, type: ({ FIXED_INCOME: 'CDB / Renda fixa', EQUITY: 'Ações', SECURITY: 'Previdência', MUTUAL_FUND: 'Outros', ETF: 'Ações' })[v.type] || 'Outros', applied: v.amountOriginal || v.balance, current: v.balance, updated: new Date().toISOString() }); nInv++;
      }
    }
    PL.last = new Date().toISOString(); persist(); render();
    toast(`Pronto: ${nAcc} conta(s), ${nTx} compra(s) nova(s), ${nInv} investimento(s).`, 5000);
  } catch (e) {
    toast('Open Finance: ' + (e.message === 'Failed to fetch' ? 'o navegador bloqueou a conexão com a Pluggy.' : e.message), 7000);
  }
}

// ---------- AJUSTES ----------
async function vAjustes() {
  const bioOk = await Vault.bioAvailable(), bioOn = await Vault.bioEnabled(), PL = S.pluggy;
  $('#view').innerHTML = `<div class="stagger">
    <div class="card"><h2>${ic('users', 16)} Pessoas que usam seu cartão</h2>
      ${allPeople().map((k) => `<div class="row click press" data-pp="${esc(k)}"><span class="ico" style="background:${pColor(k)}">${esc(initials(pName(k)))}</span><div class="l"><b>${esc(pName(k))}</b><small>${S.tx.filter((t) => t.person === k).length} compras</small></div><div class="r mut">${ic('chevron', 16)}</div></div>`).join('')}
      <button class="btn sec" id="addP">${ic('plus', 18)} Adicionar pessoa</button></div>
    <div class="card"><h2>Regras automáticas</h2><p class="mut">Se a descrição contém o texto, a compra vai para a pessoa (compras novas, manuais ou do Open Finance).</p>
      ${S.rules.map((r) => `<div class="row"><div class="l">"${esc(r.match)}"<small>${r.bank ? esc(r.bank) : 'qualquer cartão'}</small></div><div class="r">${esc(pName(r.person))} <button class="chip" data-rr="${r.id}">✕</button></div></div>`).join('') || '<p class="mut">Nenhuma regra.</p>'}
      <button class="btn sec" id="addRule">${ic('plus', 18)} Nova regra</button><button class="btn sec" id="learn">💡 Sugerir regras pelo histórico</button><button class="btn sec" id="applyR">Aplicar regras nas compras sem dono</button></div>
    <div class="card"><h2>Cartões (vencimento e fechamento)</h2>${S.banks.map((b, i) => `<div class="row click press" data-bk="${i}">${bIco(b.name, '')}<div class="l"><b>${esc(b.name)}</b></div><div class="r mut">vence ${b.due} · fecha ${b.close}</div></div>`).join('')}
      <button class="btn sec" id="addBank">${ic('plus', 18)} Cartão</button></div>
    <div class="card"><h2>${ic('lock', 16)} Segurança</h2>
      ${bioOk ? `<button class="btn ${bioOn ? 'sec' : ''}" id="bio">${ic('finger', 18)} ${bioOn ? 'Desativar biometria' : 'Ativar biometria'}</button>` : '<p class="mut">Biometria não disponível neste navegador.</p>'}
      <label>Ao sair do app, continuar desbloqueado por</label><select id="kp">${[[0, 'Nada (sempre pedir senha/biometria)'], [5, '5 minutos'], [30, '30 minutos'], [60, '1 hora'], [240, '4 horas'], [1440, '1 dia']].map(([n, l]) => opt(n, l, keepMin())).join('')}</select>
      <small class="mut">O cadeado lá em cima sempre bloqueia na hora.</small>
      <label>Bloquear com o app aberto e parado há</label><select id="lk">${[1, 2, 3, 5, 10, 30].map((n) => opt(n, n + ' min', S.settings.lockMin)).join('')}</select>
      <button class="btn sec" id="cpw">Trocar senha</button></div>
    <div class="card"><h2>Importar e backup</h2><button class="btn" id="imp">${ic('download', 18)} Importar arquivo</button><button class="btn" id="bk2">💾 Fazer backup de hoje</button><small class="mut">${S.settings.lastBackup ? 'Último backup: ' + dmy(S.settings.lastBackup) : 'Nenhum backup feito ainda'} · abre com a senha do app</small><button class="btn sec" id="snaps">🕘 Cópias automáticas (7 dias)</button><button class="btn sec" id="exp">Backup com outra senha</button><button class="btn sec" id="dups">🔎 Procurar duplicados</button></div>
    <div class="card"><h2>Open Finance (Meu Pluggy) · somente leitura</h2>
      <p class="mut">Grátis para uso pessoal. Nenhuma senha de banco fica no app; aqui ficam só as chaves de leitura, criptografadas.</p>
      <label>Client ID</label><input id="pc" value="${esc(PL.clientId)}" autocomplete="off"><label>Client Secret</label><input id="ps" type="password" value="${esc(PL.secret)}" autocomplete="off">
      <label>IDs das conexões (item IDs), um por linha</label><textarea id="pi" rows="3">${esc(PL.items.join('\n'))}</textarea>
      <button class="btn sec" id="psv">Salvar chaves</button>${PL.clientId ? '<button class="btn" id="psync">🔄 Sincronizar agora</button>' : ''}
      ${PL.last ? `<p class="mut">Última sincronização: ${new Date(PL.last).toLocaleString('pt-BR')}</p>` : ''}</div>
    <div class="card"><h2>Zona de perigo</h2><button class="btn danger" id="wipe">Apagar todos os dados deste aparelho</button></div>
    <p class="mut" style="text-align:center">Meu Controle Financeiro · dados só neste aparelho · ${S.tx.length} lançamentos</p></div>`;
  $$('[data-pp]').forEach((r) => r.onclick = () => editPerson(r.dataset.pp)); $('#addP').onclick = () => editPerson(null);
  $('#imp').onclick = importFlow;
  $('#dups').onclick = dupModal;
  $('#bk2').onclick = backupNow; $('#snaps').onclick = snapsModal;
  $('#exp').onclick = () => modal(`<h3>Backup criptografado</h3><p class="mut">Escolha uma senha para o arquivo. Sem ela o arquivo é ilegível.</p><label>Senha do backup</label><input id="bp" type="password"><button class="btn" id="ok">Gerar arquivo</button>`, () => {
    $('#ok').onclick = async () => {
      const pw = $('#bp').value; if (pw.length < 8) return toast('Use pelo menos 8 caracteres.');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([await Vault.sealFile({ kind: 'backup', data: S }, pw)], { type: 'application/json' }));
      a.download = `backup-financeiro-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); closeModal();
    };
  });
  const bb = $('#bio'); if (bb) bb.onclick = async () => { try { if (bioOn) { await Vault.disableBio(); toast('Biometria desativada.'); } else { await Vault.enableBio(); toast('Biometria ativada.'); } render(); } catch (e) { toast(e.message || 'Não foi possível.'); } };
  $('#kp').onchange = (e) => { S.settings.keepMin = +e.target.value; persist(); Vault.remember(keepMin()); toast('Salvo.'); };
  $('#lk').onchange = (e) => { S.settings.lockMin = +e.target.value; persist(); resetIdle(); };
  $('#cpw').onclick = () => modal(`<h3>Trocar senha</h3><label>Senha atual</label><input id="o" type="password"><label>Nova senha</label><input id="n1" type="password"><label>Repita</label><input id="n2" type="password"><button class="btn" id="ok">Trocar</button>`, () => {
    $('#ok').onclick = async () => { if ($('#n1').value.length < 8 || $('#n1').value !== $('#n2').value) return toast('Nova senha inválida ou diferente.'); try { await Vault.changePassword($('#o').value, $('#n1').value); closeModal(); toast('Senha trocada.'); } catch (e) { toast('Senha atual incorreta.'); } };
  });
  $$('[data-rr]').forEach((b) => b.onclick = () => { S.rules = S.rules.filter((r) => r.id !== b.dataset.rr); persist(); render(); });
  $('#addRule').onclick = () => { let person = 'EU';
    modal(`<h3>Nova regra</h3><label>Se a descrição contém</label><input id="rm" placeholder="Ex.: UBER"><label>Só no cartão (opcional)</label><select id="rb">${opt('', 'Qualquer', '')}${S.banks.map((b) => opt(b.name, b.name, '')).join('')}</select><label>Vai para</label>${personChips(person, '')}<button class="btn" id="ok">Salvar</button>`, (root) => {
      bindChips(root, (k) => { person = k; });
      $('#ok').onclick = () => { const m = $('#rm').value.trim(); if (!m) return; S.rules.push({ id: uid(), match: m.toUpperCase(), person, bank: $('#rb').value }); persist(); closeModal(); render(); };
    }); };
  $('#learn').onclick = () => {
    const c = {}; S.tx.forEach((t) => { if (!t.person) return; const k = baseDesc(t.desc); if (k.length < 3) return; (c[k] = c[k] || {})[t.person] = (c[k][t.person] || 0) + 1; });
    const sug = Object.entries(c).map(([k, o]) => { const tot = Object.values(o).reduce((s, v) => s + v, 0); const [p, n] = Object.entries(o).sort((a, b) => b[1] - a[1])[0]; return { k, p, n, tot }; })
      .filter((x) => x.tot >= 4 && x.n / x.tot >= 0.9 && !S.rules.some((r) => r.match === x.k)).sort((a, b) => b.tot - a.tot).slice(0, 40);
    modal(`<h3>Regras sugeridas</h3><p class="mut">Descrições que quase sempre foram da mesma pessoa. (As que variam, como UBER, ficam de fora.)</p>
      ${sug.map((x, i) => `<label class="row"><span class="l"><input type="checkbox" data-sg="${i}" checked style="width:auto"> "${esc(x.k)}"</span><span class="r">${esc(pName(x.p))} <small class="mut">${x.n}/${x.tot}</small></span></label>`).join('') || '<p>Nenhuma sugestão nova.</p>'}
      <button class="btn" id="ok">Criar selecionadas</button>`, () => { $('#ok').onclick = () => { $$('[data-sg]').forEach((cb) => { if (cb.checked) { const x = sug[+cb.dataset.sg]; S.rules.push({ id: uid(), match: x.k, person: x.p, bank: '' }); } }); persist(); closeModal(); render(); }; });
  };
  $('#applyR').onclick = () => { let n = 0; S.tx.forEach((t) => { if (!t.person) { const g = guessPerson(t); if (g) { t.person = g; n++; } } }); persist(); toast(`${n} compra(s) marcadas.`); };
  $$('[data-bk]').forEach((r) => r.onclick = () => { const b = S.banks[+r.dataset.bk];
    modal(`<h3>${esc(b.name)}</h3><div class="grid2"><div><label>Vence dia</label><input id="bd" type="number" value="${b.due}"></div><div><label>Fecha dia</label><input id="bc" type="number" value="${b.close}"></div></div><p class="mut">O fechamento define em qual fatura cai uma compra nova.</p><button class="btn" id="ok">Salvar</button>`, () => {
      $('#ok').onclick = () => { b.due = +$('#bd').value || b.due; b.close = +$('#bc').value || b.close; persist(); closeModal(); render(); }; }); });
  $('#addBank').onclick = () => modal(`<h3>Novo cartão</h3><label>Nome</label><input id="bn"><div class="grid2"><div><label>Vence dia</label><input id="bd" type="number" value="10"></div><div><label>Fecha dia</label><input id="bc" type="number" value="3"></div></div><button class="btn" id="ok">Salvar</button>`, () => {
    $('#ok').onclick = () => { const n = $('#bn').value.trim(); if (n) S.banks.push({ name: n, due: +$('#bd').value, close: +$('#bc').value }); persist(); closeModal(); render(); }; });
  $('#psv').onclick = () => { PL.clientId = $('#pc').value.trim(); PL.secret = $('#ps').value.trim(); PL.items = $('#pi').value.split(/\s+/).filter(Boolean); persist(); toast('Chaves salvas (criptografadas).'); render(); };
  const ps = $('#psync'); if (ps) ps.onclick = pluggySync;
  $('#wipe').onclick = async () => { if (!confirm('Isso apaga TODOS os dados deste aparelho. Fez backup?')) return; if (prompt('Digite APAGAR para confirmar') !== 'APAGAR') return; await Vault.wipe(); S = null; showLock(); };
}

// ---------- duplicados ----------
// Contas/entradas: duplicado nunca é legítimo, então limpa sozinho ao abrir.
function dedupeBills() {
  let n = 0;
  const seen = new Set();
  S.budget = S.budget.filter((b) => { const k = b.month + '|' + String(b.label).trim().toUpperCase(); if (seen.has(k)) { n++; return false; } seen.add(k); return true; });
  // conta da planilha que você recriou à mão no mesmo mês: fica só a sua
  S.budget = S.budget.filter((b) => { const L = String(b.label).trim().toUpperCase(); const dup = S.fixed.some((f) => String(f.label).trim().toUpperCase() === L && f.start <= b.month && (!f.end || b.month <= f.end)); if (dup) n++; return !dup; });
  for (const key of ['fixed', 'income']) {
    const s2 = new Set();
    S[key] = (S[key] || []).filter((f) => { const k = [String(f.label).trim().toUpperCase(), f.amount, f.start, f.end || ''].join('|'); if (s2.has(k)) { n++; return false; } s2.add(k); return true; });
  }
  return n;
}
// Compras idênticas (mesmo cartão, mês, data, descrição, pessoa e valor) lançadas à mão ou importadas duas vezes
function txDupGroups() {
  const g = {};
  S.tx.forEach((t) => { const k = [t.bank, t.month, t.date || '', t.desc, t.person || '', t.amount, String(t.src || '').startsWith('planilha') ? 'P' : 'M'].join('|'); (g[k] = g[k] || []).push(t); });
  return Object.values(g).filter((x) => x.length > 1);
}
function dupModal() {
  const nb = dedupeBills(); if (nb) persist();
  const groups = txDupGroups(), extra = groups.reduce((s, x) => s + x.length - 1, 0);
  modal(`<h3>Procurar duplicados</h3>
    <p>${nb ? `✓ ${nb} conta(s) repetida(s) em "Meu mês" foram removidas.` : '✓ Nenhuma conta repetida em "Meu mês".'}</p>
    ${extra ? `<p><b>${extra} compra(s) de cartão aparecem repetidas</b> (mesmo cartão, data, descrição, pessoa e valor). Algumas podem ser compras de verdade feitas 2 vezes; confira antes:</p>
      <div style="max-height:38vh;overflow:auto">${groups.map((x) => `<div class="row"><div class="l">${esc(x[0].desc)}<small>${esc(x[0].bank)} · fatura ${mLabel(x[0].month)} · ${esc(pName(x[0].person))}</small></div><div class="r">${x.length}× ${brl(x[0].amount)}</div></div>`).join('')}</div>
      <button class="btn danger" id="dgo">Deixar só 1 de cada</button>` : '<p>✓ Nenhuma compra repetida.</p>'}`, () => {
    const b = $('#dgo'); if (b) b.onclick = () => {
      const snap = JSON.stringify({ tx: S.tx }); const rm = new Set(); groups.forEach((x) => x.slice(1).forEach((t) => rm.add(t)));
      S.tx = S.tx.filter((t) => !rm.has(t)); persist(); closeModal(); render(); toastUndo(`${rm.size} compra(s) repetida(s) removida(s).`, snap);
    };
  });
}
// ---------- importação ----------
// Arquivo "Meu mês": apaga as contas do ano e coloca exatamente as do arquivo (não mexe em compras de cartão)
function importMeuMes(obj) {
  const y = String(obj.year), first = y + '-01', last = y + '-12';
  S.budget = S.budget.filter((b) => !b.month.startsWith(y)).concat(obj.items.map((b) => ({ ...b })));
  const keep = [];
  for (const f of S.fixed) {
    const E = f.end || '';
    if (E && E < first) { keep.push(f); continue; }
    if (f.start > last) { keep.push(f); continue; }
    if (f.start < first) keep.push({ ...f, end: addMonths(first, -1) });
    if (E === '' || E > last) keep.push({ ...f, id: uid(), start: addMonths(last, 1), end: E });
  }
  S.fixed = keep;
  if (obj.salary != null) { S.salary[y] = obj.salary; Object.keys(S.salaryM).forEach((k) => { if (k.startsWith(y)) S.salaryM[k] = obj.salary; }); }
  UI.mesY = y;
}
async function importObj(obj, replace) {
  if (obj.kind === 'backup') { S = obj.data; migrate(); return; }
  if (obj.kind === 'meumes') return importMeuMes(obj);
  if (obj.kind !== 'planilhas') throw new Error('Formato desconhecido.');
  // compras da planilha: sempre substitui (importar 2x não duplica)
  S.tx = S.tx.filter((t) => !String(t.src || '').startsWith('planilha'));
  if (replace) S.budget = [];
  for (const t of obj.transactions) S.tx.push({ id: uid(), ...t });
  const have = new Set(S.budget.map((b) => b.month + '|' + b.label));
  S.budget.push(...(obj.budget || []).filter((b) => !have.has(b.month + '|' + b.label))); Object.assign(S.salary, obj.salary || {});
  for (const l of obj.loans || []) if (!S.contracts.some((x) => x.name === l.name)) S.contracts.push({ id: uid(), type: 'Empréstimo', name: l.name, inst: '', total: l.initial, n: 0, parcel: 0, start: '', mine: true, payments: l.payments || [] });
  for (const [k, n] of Object.entries(obj.people || {})) if (!S.people[k]) S.people[k] = { name: n };
  for (const b of obj.banks || []) { const e = S.banks.find((x) => x.name === b.name); if (e) Object.assign(e, b); else S.banks.push(b); }
  extendPlanilha(); migrate();
}
function importFlow() {
  modal(`<h3>Importar arquivo</h3><p class="mut">Arquivo de histórico das planilhas, do Meu mês ou backup do app (backup diário: use a senha do app).</p>
    <input type="file" id="f" accept=".json,application/json"><label>Senha do arquivo</label><input id="fp" type="password">
    <label><input type="checkbox" id="rep" style="width:auto"> Também refazer as contas de "Meu mês" como na planilha (apaga as edições delas)</label>
    <button class="btn" id="ok">Importar</button>`, () => {
    $('#ok').onclick = async () => {
      const f = $('#f').files[0]; if (!f) return toast('Escolha o arquivo.');
      $('#ok').disabled = true; $('#ok').textContent = 'Abrindo…';
      try {
        const obj = await Vault.openFile(await f.text(), $('#fp').value);
        if (obj.kind === 'backup' && !confirm('Restaurar backup? Isso substitui todos os dados atuais.')) { $('#ok').disabled = false; return; }
        await importObj(obj, $('#rep').checked); await Vault.save(S); closeModal(); if (obj.kind === 'meumes') { go('mes'); toast(`Meu mês ${obj.year} atualizado: ${obj.items.length} contas.`, 4000); } else { go('inicio'); toast(`Importado: ${S.tx.length} lançamentos.`, 4000); }
      } catch (e) { toast(e.message); const o = $('#ok'); if (o) { o.disabled = false; o.textContent = 'Importar'; } }
    };
  });
}

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
showLock();
