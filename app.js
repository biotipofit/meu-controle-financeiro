'use strict';
/* Meu Controle Financeiro — app pessoal, 100% local. */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = (v) => (v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const MES3 = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const mLabel = (m) => `${MES3[+m.slice(5) - 1]}/${m.slice(2, 4)}`;
const mLong = (m) => `${MESES[+m.slice(5) - 1]} de ${m.slice(0, 4)}`;
const today = () => new Date().toISOString().slice(0, 10);
const curMonth = () => today().slice(0, 7);
const addMonths = (m, n) => { const d = new Date(+m.slice(0, 4), +m.slice(5) - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const baseDesc = (d) => String(d || '').replace(/\(\s*[\d½¼¾]+\s*\/?\s*\d*\s*\)/g, '').replace(/\d+ª\s*PARC/i, '').replace(/\s+/g, ' ').trim().toUpperCase();
const num = (v) => { const n = parseFloat(String(v).replace(/\./g, '').replace(',', '.')); return isNaN(n) ? 0 : n; };

const DEFAULT_BANKS = [
  ['Nubank', 13], ['Inter', 15], ['Mercado Pago', 10], ['Itaú', 17], ['Itaú Visa', 17], ['Itaú Master', 17],
  ['Bradesco', 6], ['C&A', 20], ['Renner', 6], ['Riachuelo', 25],
];
const DEFAULT_NAMES = { EU: 'Eu (Pedro)', MAE: 'Mãe', PAI: 'Pai', IGREJA: 'Igreja', '***': '***' };

let S = null;              // dados descriptografados (só em memória enquanto desbloqueado)
let tab = 'resumo';
const UI = { pYear: '', pMonth: '', person: 'EU', cBank: '', cMonth: '', cPerson: '', cText: '', qMonth: '', pSeg: 'pessoa', bMonth: '' };

function emptyData() {
  return { v: 1, people: {}, banks: DEFAULT_BANKS.map(([name, due]) => ({ name, due, close: ((due + 22) % 30) || 30 })),
    tx: [], invoices: {}, settle: {}, rules: [], accounts: [], loans: [], budget: [], salary: {}, pluggy: { clientId: '', secret: '', items: [], map: {} },
    settings: { lockMin: 3 } };
}

// ---------- persistência ----------
let saveTimer = null;
function persist() { clearTimeout(saveTimer); saveTimer = setTimeout(() => Vault.save(S).catch((e) => toast('Erro ao salvar: ' + e.message)), 150); }
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.add('hidden'), ms); }

// ---------- regras de negócio ----------
const pName = (k) => (k == null ? 'Sem dono' : (S.people[k] && S.people[k].name) || DEFAULT_NAMES[k] || (k.charAt(0) + k.slice(1).toLowerCase()));
const bank = (name) => S.banks.find((b) => b.name === name) || { name, due: 10, close: 3 };
function dueDate(b, m) { const d = Math.min(bank(b).due, 28); return `${m}-${String(d).padStart(2, '0')}`; }
// Em qual fatura (mês de vencimento) cai uma compra feita em `date`.
function billMonth(b, date) {
  const bk = bank(b), m = date.slice(0, 7), after = +date.slice(8, 10) >= bk.close;
  const base = bk.close < bk.due ? 0 : 1; // fecha no mesmo mês do vencimento, ou no mês anterior
  return addMonths(m, base + (after ? 1 : 0));
}
const invKey = (b, m) => `${b}|${m}`;
function invoicePaid(b, m) { const v = S.invoices[invKey(b, m)]; return v != null ? v : dueDate(b, m) < today(); }
const setKey = (p, m) => `${p}|${m}`;
function settled(p, m) { const v = S.settle[setKey(p, m)]; return v != null ? v : m < curMonth(); }
function allPeople() {
  const c = {}; S.tx.forEach((t) => { if (t.person) c[t.person] = (c[t.person] || 0) + 1; });
  Object.keys(S.people).forEach((k) => { if (!(k in c)) c[k] = 0; });
  return Object.keys(c).sort((a, b) => (a === 'EU' ? -1 : b === 'EU' ? 1 : c[b] - c[a]));
}
function months() { return [...new Set(S.tx.map((t) => t.month))].sort(); }
function years() { return [...new Set(S.tx.map((t) => t.month.slice(0, 4)))].sort(); }
function invoices() {
  const inv = {};
  for (const t of S.tx) { const k = invKey(t.bank, t.month); inv[k] = (inv[k] || 0) + t.amount; }
  return inv;
}
function guessPerson(t) {
  const d = (t.desc || '').toUpperCase();
  for (const r of S.rules) {
    if (!r.match) continue;
    if (r.bank && r.bank !== t.bank) continue;
    if (d.includes(r.match.toUpperCase())) return r.person;
  }
  const bd = baseDesc(t.desc);
  const sib = S.tx.find((x) => x !== t && x.person && x.bank === t.bank && x.date && x.date === t.date && baseDesc(x.desc) === bd && Math.abs(x.amount - t.amount) < 0.02);
  return sib ? sib.person : null;
}
function suggestions(desc) {
  const bd = baseDesc(desc), c = {};
  S.tx.forEach((x) => { if (x.person && baseDesc(x.desc) === bd) c[x.person] = (c[x.person] || 0) + 1; });
  return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 3).map((e) => e[0]);
}

// ---------- tela de bloqueio ----------
async function showLock() {
  $('#app').classList.add('hidden'); $('#modal').classList.add('hidden');
  const L = $('#lock'); L.classList.remove('hidden');
  if (!(await Vault.exists())) {
    L.innerHTML = `<h1>🔐 Meu Controle Financeiro</h1><p>Primeiro acesso. Crie uma senha forte: ela criptografa todos os dados neste aparelho. Ninguém (nem eu) consegue recuperar se você esquecer, então guarde bem.</p>
      <label>Nova senha (mín. 8 caracteres)</label><input id="p1" type="password" autocomplete="new-password">
      <label>Repita a senha</label><input id="p2" type="password" autocomplete="new-password">
      <button class="btn" id="mk">Criar cofre</button>`;
    $('#mk').onclick = async () => {
      const a = $('#p1').value, b = $('#p2').value;
      if (a.length < 8) return toast('Use pelo menos 8 caracteres.');
      if (a !== b) return toast('As senhas não conferem.');
      $('#mk').disabled = true; $('#mk').textContent = 'Criando…';
      S = emptyData(); await Vault.create(a, S); enterApp(); tab = 'ajustes'; render();
      toast('Cofre criado. Agora importe seus dados em Ajustes › Importar.', 5000);
    };
    return;
  }
  const bio = await Vault.bioEnabled();
  L.innerHTML = `<h1>🔒 Meu Controle Financeiro</h1><p>Dados criptografados neste aparelho.</p>
    <label>Senha</label><input id="pw" type="password" autocomplete="current-password">
    <button class="btn" id="go">Entrar</button>
    ${bio ? '<button class="btn sec" id="bio">Entrar com biometria</button>' : ''}`;
  const go = async () => {
    $('#go').disabled = true;
    try { S = await Vault.unlockPassword($('#pw').value); enterApp(); } catch (e) { toast(e.message); } finally { const g = $('#go'); if (g) g.disabled = false; }
  };
  $('#go').onclick = go; $('#pw').onkeydown = (e) => { if (e.key === 'Enter') go(); };
  if (bio) {
    const b = async () => { try { S = await Vault.unlockBio(); enterApp(); } catch (e) { toast(e.message || 'Biometria cancelada.'); } };
    $('#bio').onclick = b;
  }
}
function migrate() {
  const d = emptyData();
  for (const k of Object.keys(d)) if (S[k] == null) S[k] = d[k];
  for (const b of d.banks) if (!S.banks.find((x) => x.name === b.name)) S.banks.push(b);
  S.tx.forEach((t) => { if (t.bank && !S.banks.find((x) => x.name === t.bank)) S.banks.push({ name: t.bank, due: 10, close: 3 }); });
}
function enterApp() { migrate(); $('#lock').classList.add('hidden'); $('#lock').innerHTML = ''; $('#app').classList.remove('hidden'); resetIdle(); render(); }
function lockNow() { if (!S) return; Vault.save(S).finally(() => { S = null; Vault.lock(); $('#view').innerHTML = ''; showLock(); }); }

// bloqueio automático
let idleT = null, hideT = null;
function resetIdle() { clearTimeout(idleT); if (S) idleT = setTimeout(lockNow, ((S.settings && S.settings.lockMin) || 3) * 60000); }
['click', 'keydown', 'touchstart', 'scroll'].forEach((e) => document.addEventListener(e, resetIdle, { passive: true }));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hideT = setTimeout(lockNow, 30000); } else clearTimeout(hideT);
});

// ---------- navegação ----------
$$('.tabs button').forEach((b) => b.onclick = () => { tab = b.dataset.tab; render(); window.scrollTo(0, 0); });
$('#btnLock').onclick = lockNow;
const TITLES = { resumo: 'Resumo', pessoas: 'Quem deve quanto', compras: 'Compras no cartão', contas: 'Contas e empréstimos', ajustes: 'Ajustes' };
function render() {
  if (!S) return;
  $$('.tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  $('#title').textContent = TITLES[tab];
  const old = $('.fab'); if (old) old.remove();
  ({ resumo: vResumo, pessoas: vPessoas, compras: vCompras, contas: vContas, ajustes: vAjustes })[tab]();
}
function modal(html, onReady) {
  $('#sheet').innerHTML = html; $('#modal').classList.remove('hidden');
  $('#modal').onclick = (e) => { if (e.target.id === 'modal') closeModal(); };
  if (onReady) onReady($('#sheet'));
}
function closeModal() { $('#modal').classList.add('hidden'); $('#sheet').innerHTML = ''; }
const opt = (v, label, sel) => `<option value="${esc(v)}" ${String(v) === String(sel) ? 'selected' : ''}>${esc(label)}</option>`;

// ---------- RESUMO ----------
function vResumo() {
  if (!S.tx.length && !S.accounts.length) {
    $('#view').innerHTML = `<div class="card"><h2>Sem dados ainda</h2><p>Vá em <b>Ajustes › Importar arquivo</b> e escolha o arquivo de importação com o seu histórico.</p></div>`;
    return;
  }
  const inv = invoices(), cm = curMonth(), y = cm.slice(0, 4);
  const saldo = S.accounts.reduce((s, a) => s + (+a.balance || 0), 0);
  const byBank = {}; let open = 0;
  for (const [k, v] of Object.entries(inv)) {
    const [b, m] = k.split('|');
    if (!invoicePaid(b, m) && v > 0) { byBank[b] = byBank[b] || { total: 0, next: null, nextV: 0 }; byBank[b].total += v; open += v; if (!byBank[b].next || m < byBank[b].next) { byBank[b].next = m; byBank[b].nextV = v; } }
  }
  let paidY = 0, totY = 0;
  for (const [k, v] of Object.entries(inv)) { const [b, m] = k.split('|'); if (m.startsWith(y)) { totY += v; if (invoicePaid(b, m)) paidY += v; } }
  const semDono = S.tx.filter((t) => !t.person).length;
  const bm = UI.bMonth || cm;
  const bItems = S.budget.filter((x) => x.month === bm);
  const bTot = bItems.reduce((s, x) => s + (x.amount || 0), 0), sal = S.salary[bm.slice(0, 4)] || 0;
  const banksRows = Object.entries(byBank).sort((a, b) => b[1].total - a[1].total).map(([b, o]) =>
    `<div class="row click" data-bank="${esc(b)}"><div class="l">${esc(b)}<small>Próxima: ${mLabel(o.next)} (vence dia ${bank(b).due}) · ${brl(o.nextV)}</small></div><div class="r"><b>${brl(o.total)}</b></div></div>`).join('');
  const monthInv = Object.entries(inv).filter(([k]) => k.endsWith('|' + cm)).map(([k, v]) => {
    const b = k.split('|')[0], p = invoicePaid(b, cm);
    return `<div class="row"><div class="l">${esc(b)}<small>vence ${dueDate(b, cm).split('-').reverse().join('/')}</small></div><div class="r">${brl(v)} <button class="chip ${p ? 'on' : ''}" data-inv="${esc(k)}">${p ? '✓ paga' : 'marcar paga'}</button></div></div>`;
  }).join('');
  $('#view').innerHTML = `
    <div class="grid2">
      <div class="card"><h2>Saldo nas contas</h2><div class="big">${brl(saldo)}</div><small class="mut">${S.accounts.length} conta(s)</small></div>
      <div class="card"><h2>Dívida em aberto</h2><div class="big bad">${brl(open)}</div><small class="mut">faturas não pagas</small></div>
    </div>
    <div class="card"><h2>${y}: pago × falta</h2>
      <div class="grid2"><div class="stat"><small>Já pago</small><b class="ok">${brl(paidY)}</b></div><div class="stat"><small>Falta pagar</small><b class="warn">${brl(totY - paidY)}</b></div></div>
      <div class="bar"><i style="width:${totY ? (paidY / totY * 100).toFixed(1) : 0}%"></i></div></div>
    <div class="card"><h2>Faturas de ${mLong(cm)}</h2>${monthInv || '<p class="mut">Nenhuma fatura neste mês.</p>'}</div>
    <div class="card"><h2>Dívida total por banco (em aberto)</h2>${banksRows || '<p class="mut">Tudo pago 🎉</p>'}</div>
    ${semDono ? `<div class="card click" id="goSem"><h2>⚠️ Compras sem dono</h2>${semDono} compra(s) precisam que você diga quem comprou. Toque para marcar.</div>` : ''}
    <div class="card"><h2>Meu orçamento</h2>
      <div class="filters"><input type="month" id="bm" value="${bm}"></div>
      <div class="row"><div class="l">Salário ${bm.slice(0, 4)}</div><div class="r">${brl(sal)}</div></div>
      ${bItems.map((x) => `<div class="row"><div class="l">${esc(x.label)}</div><div class="r">${x.amount == null ? '<span class="mut">—</span>' : brl(x.amount)}</div></div>`).join('')}
      <div class="row"><div class="l"><b>Sobra</b></div><div class="r"><b class="${sal - bTot < 0 ? 'bad' : 'ok'}">${brl(sal - bTot)}</b></div></div>
      <button class="btn sec" id="addBud">+ Item no orçamento</button></div>`;
  $$('[data-inv]').forEach((b) => b.onclick = () => { const k = b.dataset.inv; const [bk, m] = k.split('|'); S.invoices[k] = !invoicePaid(bk, m); persist(); render(); });
  $$('[data-bank]').forEach((r) => r.onclick = () => { UI.cBank = r.dataset.bank; UI.cMonth = byBank[r.dataset.bank].next; UI.cPerson = ''; tab = 'compras'; render(); });
  const gs = $('#goSem'); if (gs) gs.onclick = () => { UI.cPerson = '__none'; UI.cBank = ''; UI.cMonth = ''; tab = 'compras'; render(); };
  $('#bm').onchange = (e) => { UI.bMonth = e.target.value; render(); };
  $('#addBud').onclick = () => modal(`<h3>Item no orçamento de ${mLabel(bm)}</h3><label>Descrição</label><input id="bl"><label>Valor</label><input id="bv" inputmode="decimal">
      <label>Salário de ${bm.slice(0, 4)}</label><input id="bs" inputmode="decimal" value="${sal || ''}"><button class="btn" id="ok">Salvar</button>`, () => {
    $('#ok').onclick = () => { const l = $('#bl').value.trim(); if (l) S.budget.push({ month: bm, label: l, amount: num($('#bv').value) }); S.salary[bm.slice(0, 4)] = num($('#bs').value); persist(); closeModal(); render(); };
  });
}

// ---------- PESSOAS ----------
function personMonths(p, y, mo) {
  const res = {};
  for (const t of S.tx) {
    if (t.person !== p) continue;
    if (y && !t.month.startsWith(y)) continue;
    if (mo && t.month.slice(5) !== mo) continue;
    const r = (res[t.month] = res[t.month] || { total: 0, banks: {} });
    r.total += t.amount; r.banks[t.bank] = (r.banks[t.bank] || 0) + t.amount;
  }
  return res;
}
function shareText(p, data, ms) {
  let s = `${pName(p)}: resumo do que deve no meu cartão\n`;
  let tot = 0;
  for (const m of ms) {
    const r = data[m]; tot += r.total;
    s += `\n${mLong(m)}${settled(p, m) ? ' (acertado)' : ''}\n`;
    for (const [b, v] of Object.entries(r.banks).sort()) s += `  ${b}: ${brl(v)}\n`;
    s += `  Total do mês: ${brl(r.total)}\n`;
  }
  if (ms.length > 1) s += `\nTotal do período: ${brl(tot)}\n`;
  return s;
}
function vPessoas() {
  const ppl = allPeople(), ys = years();
  if (!UI.pYear) UI.pYear = curMonth().slice(0, 4);
  const seg = `<div class="seg"><button data-seg="pessoa" class="${UI.pSeg === 'pessoa' ? 'on' : ''}">Por pessoa</button><button data-seg="quadro" class="${UI.pSeg === 'quadro' ? 'on' : ''}">Quadro do mês</button></div>`;
  if (UI.pSeg === 'quadro') {
    const m = UI.qMonth || curMonth();
    const bs = [...new Set(S.tx.filter((t) => t.month === m).map((t) => t.bank))].sort();
    const grid = {}; const colT = {};
    S.tx.filter((t) => t.month === m).forEach((t) => { const p = t.person || null; grid[p] = grid[p] || {}; grid[p][t.bank] = (grid[p][t.bank] || 0) + t.amount; colT[t.bank] = (colT[t.bank] || 0) + t.amount; });
    const rows = Object.keys(grid).sort((a, b) => (a === 'EU' ? -1 : b === 'EU' ? 1 : a.localeCompare(b))).map((p) => {
      const k = p === 'null' ? null : p; const tot = Object.values(grid[p]).reduce((s, v) => s + v, 0);
      return `<tr class="click" data-qp="${esc(p)}"><td>${esc(pName(k))} ${k && settled(k, m) ? '✓' : ''}</td>${bs.map((b) => `<td>${grid[p][b] ? brl(grid[p][b]).replace('R$', '').trim() : ''}</td>`).join('')}<td><b>${brl(tot).replace('R$', '').trim()}</b></td></tr>`;
    }).join('');
    const all = Object.values(colT).reduce((s, v) => s + v, 0);
    $('#view').innerHTML = `${seg}<div class="filters"><input type="month" id="qm" value="${m}"></div>
      <div class="card scroll"><h2>${mLong(m)} — valores em R$ (✓ = acertado)</h2><table><tr><th>Pessoa</th>${bs.map((b) => `<th>${esc(b)}</th>`).join('')}<th>Total</th></tr>${rows}
      <tr><td><b>Total</b></td>${bs.map((b) => `<td><b>${brl(colT[b]).replace('R$', '').trim()}</b></td>`).join('')}<td><b>${brl(all).replace('R$', '').trim()}</b></td></tr></table></div>`;
    $('#qm').onchange = (e) => { UI.qMonth = e.target.value; render(); };
    $$('[data-qp]').forEach((r) => r.onclick = () => { if (r.dataset.qp === 'null') return; UI.person = r.dataset.qp; UI.pYear = m.slice(0, 4); UI.pMonth = m.slice(5); UI.pSeg = 'pessoa'; render(); });
  } else {
    const p = UI.person;
    const data = personMonths(p, UI.pYear, UI.pMonth);
    const ms = Object.keys(data).sort();
    let tot = 0, ok = 0;
    ms.forEach((m) => { tot += data[m].total; if (settled(p, m)) ok += data[m].total; });
    const cards = ms.map((m) => {
      const r = data[m], st = settled(p, m);
      return `<div class="card"><div class="row"><div class="l"><b>${mLong(m)}</b></div><div class="r"><button class="chip ${st ? 'on' : ''}" data-set="${m}">${st ? '✓ acertado' : 'pendente'}</button></div></div>
        ${Object.entries(r.banks).sort().map(([b, v]) => `<div class="row click" data-pb="${esc(b)}|${m}"><div class="l">${esc(b)}</div><div class="r">${brl(v)} ›</div></div>`).join('')}
        <div class="row"><div class="l"><b>Total do mês</b></div><div class="r"><b>${brl(r.total)}</b></div></div></div>`;
    }).join('');
    $('#view').innerHTML = `${seg}
      <div class="filters"><select id="pp">${ppl.map((k) => opt(k, pName(k), p)).join('')}</select>
      <select id="py">${opt('', 'Todos os anos', UI.pYear)}${ys.map((y) => opt(y, y, UI.pYear)).join('')}</select>
      <select id="pm">${opt('', 'Todos os meses', UI.pMonth)}${MESES.map((n, i) => opt(String(i + 1).padStart(2, '0'), n, UI.pMonth)).join('')}</select></div>
      <div class="card"><h2>${esc(pName(p))} — período filtrado</h2>
        <div class="grid2"><div class="stat"><small>Total</small><b>${brl(tot)}</b></div><div class="stat"><small>Falta acertar</small><b class="warn">${brl(tot - ok)}</b></div></div>
        <button class="btn" id="share">📤 Enviar resumo para ${esc(pName(p))}</button></div>
      ${cards || '<p class="mut">Nada neste período.</p>'}`;
    $('#pp').onchange = (e) => { UI.person = e.target.value; render(); };
    $('#py').onchange = (e) => { UI.pYear = e.target.value; render(); };
    $('#pm').onchange = (e) => { UI.pMonth = e.target.value; render(); };
    $$('[data-set]').forEach((b) => b.onclick = () => { const m = b.dataset.set; S.settle[setKey(p, m)] = !settled(p, m); persist(); render(); });
    $$('[data-pb]').forEach((r) => r.onclick = () => { const [b, m] = r.dataset.pb.split('|'); UI.cBank = b; UI.cMonth = m; UI.cPerson = p; UI.cText = ''; tab = 'compras'; render(); });
    $('#share').onclick = () => {
      const pend = ms.filter((m) => !settled(p, m));
      const txt = shareText(p, data, pend.length && pend.length < ms.length ? pend : ms);
      modal(`<h3>Resumo para ${esc(pName(p))}</h3><pre class="share">${esc(txt)}</pre>
        <button class="btn" id="sh">Compartilhar (WhatsApp etc.)</button><button class="btn sec" id="cp">Copiar texto</button>
        <p class="mut">Mostra só os meses pendentes; se não houver, mostra o período inteiro filtrado.</p>`, () => {
        $('#sh').onclick = () => { if (navigator.share) navigator.share({ text: txt }).catch(() => {}); else toast('Compartilhar não disponível; use Copiar.'); };
        $('#cp').onclick = () => navigator.clipboard.writeText(txt).then(() => toast('Copiado.'));
      });
    };
  }
  $$('[data-seg]').forEach((b) => b.onclick = () => { UI.pSeg = b.dataset.seg; render(); });
}

// ---------- COMPRAS ----------
function vCompras() {
  const ppl = allPeople();
  let list = S.tx.filter((t) => (!UI.cBank || t.bank === UI.cBank) && (!UI.cMonth || t.month === UI.cMonth) &&
    (!UI.cPerson || (UI.cPerson === '__none' ? !t.person : t.person === UI.cPerson)) &&
    (!UI.cText || (t.desc || '').toUpperCase().includes(UI.cText.toUpperCase())));
  list.sort((a, b) => (b.month + (b.date || '')).localeCompare(a.month + (a.date || '')));
  const total = list.reduce((s, t) => s + t.amount, 0), shown = list.slice(0, 300);
  $('#view').innerHTML = `<div class="filters">
      <select id="cb">${opt('', 'Todos os bancos', UI.cBank)}${S.banks.map((b) => opt(b.name, b.name, UI.cBank)).join('')}</select>
      <input type="month" id="cm" value="${UI.cMonth}">
      <select id="cp">${opt('', 'Todas as pessoas', UI.cPerson)}${opt('__none', '⚠️ Sem dono', UI.cPerson)}${ppl.map((k) => opt(k, pName(k), UI.cPerson)).join('')}</select>
      <input id="ct" placeholder="Buscar descrição" value="${esc(UI.cText)}"></div>
    <div class="card"><div class="row"><div class="l">${list.length} compra(s)${UI.cMonth ? ' na fatura de ' + mLabel(UI.cMonth) : ''}</div><div class="r"><b>${brl(total)}</b></div></div>
    ${UI.cMonth || UI.cBank || UI.cPerson || UI.cText ? '<button class="btn sec sm" id="clr">Limpar filtros</button>' : ''}</div>
    <div class="card">${shown.map((t) => `<div class="row click" data-tx="${t.id}"><div class="l">${esc(t.desc)}<small>${esc(t.bank)} · fatura ${mLabel(t.month)}${t.date ? ' · ' + t.date.split('-').reverse().join('/') : ''}</small></div>
      <div class="r">${brl(t.amount)}<br><span class="tag ${t.person ? '' : 'none'}">${esc(pName(t.person))}</span></div></div>`).join('') || '<p class="mut">Nenhuma compra.</p>'}
    ${list.length > 300 ? `<p class="mut">Mostrando 300 de ${list.length}. Use os filtros.</p>` : ''}</div>`;
  $('#cb').onchange = (e) => { UI.cBank = e.target.value; render(); };
  $('#cm').onchange = (e) => { UI.cMonth = e.target.value; render(); };
  $('#cp').onchange = (e) => { UI.cPerson = e.target.value; render(); };
  $('#ct').onchange = (e) => { UI.cText = e.target.value; render(); };
  const c = $('#clr'); if (c) c.onclick = () => { UI.cBank = UI.cMonth = UI.cPerson = UI.cText = ''; render(); };
  $$('[data-tx]').forEach((r) => r.onclick = () => editTx(S.tx.find((t) => t.id === r.dataset.tx)));
  const fab = document.createElement('button'); fab.className = 'fab'; fab.textContent = '+'; fab.setAttribute('aria-label', 'Nova compra');
  fab.onclick = newTx; document.body.appendChild(fab);
}
function personChips(sel, desc) {
  const sug = desc ? suggestions(desc) : [];
  const ppl = [...new Set([...sug, ...allPeople()])];
  return `${sug.length ? '<small class="mut">Sugestões pelo histórico primeiro</small>' : ''}<div class="chips">${ppl.map((k) => `<button class="chip ${k === sel ? 'on' : ''}" data-pc="${esc(k)}">${esc(pName(k))}</button>`).join('')}
    <button class="chip" data-pc="__new">+ nova pessoa</button></div>`;
}
function bindChips(root, cb) {
  $$('[data-pc]', root).forEach((b) => b.onclick = () => {
    let k = b.dataset.pc;
    if (k === '__new') { const n = prompt('Nome da pessoa'); if (!n) return; k = n.trim().toUpperCase(); S.people[k] = { name: n.trim() }; }
    $$('[data-pc]', root).forEach((x) => x.classList.toggle('on', x.dataset.pc === k));
    cb(k);
  });
}
function siblings(t) { const bd = baseDesc(t.desc); return S.tx.filter((x) => x.bank === t.bank && baseDesc(x.desc) === bd && x.date === t.date && Math.abs(x.amount - t.amount) < 0.02); }
function editTx(t) {
  let person = t.person;
  const sib = siblings(t);
  modal(`<h3>${esc(t.desc)}</h3><p class="mut">${esc(t.bank)} · fatura ${mLabel(t.month)} · ${brl(t.amount)}${t.src ? ' · ' + esc(t.src) : ''}</p>
    <label>Quem comprou?</label>${personChips(person, t.desc)}
    ${sib.length > 1 ? `<label><input type="checkbox" id="allp" checked style="width:auto"> Aplicar às ${sib.length} parcelas desta compra</label>` : ''}
    <label><input type="checkbox" id="mkrule" style="width:auto"> Criar regra: compras com "${esc(baseDesc(t.desc))}" vão para esta pessoa</label>
    <details><summary class="mut">Editar detalhes</summary>
      <label>Descrição</label><input id="ed" value="${esc(t.desc)}"><label>Valor</label><input id="ev" inputmode="decimal" value="${String(t.amount).replace('.', ',')}">
      <label>Fatura (mês)</label><input type="month" id="em" value="${t.month}"><label>Banco</label><select id="eb">${S.banks.map((b) => opt(b.name, b.name, t.bank)).join('')}</select></details>
    <button class="btn" id="sv">Salvar</button><button class="btn danger" id="dl">Excluir compra</button>`, (root) => {
    bindChips(root, (k) => { person = k; });
    $('#sv').onclick = () => {
      const all = $('#allp') && $('#allp').checked;
      (all ? sib : [t]).forEach((x) => { x.person = person; });
      t.desc = $('#ed').value; t.amount = num($('#ev').value); t.month = $('#em').value || t.month; t.bank = $('#eb').value;
      if ($('#mkrule').checked && person) { S.rules.push({ id: uid(), match: baseDesc(t.desc), person, bank: '' }); toast('Regra criada.'); }
      persist(); closeModal(); render();
    };
    $('#dl').onclick = () => { if (confirm('Excluir esta compra?')) { S.tx = S.tx.filter((x) => x !== t); persist(); closeModal(); render(); } };
  });
}
function newTx() {
  let person = UI.cPerson && UI.cPerson !== '__none' ? UI.cPerson : 'EU';
  const b0 = UI.cBank || S.banks[0].name;
  modal(`<h3>Nova compra</h3>
    <label>Descrição</label><input id="nd" placeholder="Ex.: MAGAZINE LUIZA">
    <label>Banco / cartão</label><select id="nb">${S.banks.map((b) => opt(b.name, b.name, b0)).join('')}</select>
    <label>Data da compra</label><input type="date" id="ndt" value="${today()}">
    <div class="grid2"><div><label>Valor total</label><input id="nv" inputmode="decimal"></div><div><label>Parcelas</label><input id="nn" type="number" min="1" max="48" value="1"></div></div>
    <label>Primeira fatura</label><input type="month" id="nm">
    <label>Quem comprou?</label>${personChips(person, '')}
    <button class="btn" id="ns">Adicionar</button>`, (root) => {
    const upd = () => { $('#nm').value = billMonth($('#nb').value, $('#ndt').value || today()); };
    upd(); $('#nb').onchange = upd; $('#ndt').onchange = upd;
    $('#nd').onchange = () => { const g = guessPerson({ desc: $('#nd').value, bank: $('#nb').value }); if (g) { person = g; $$('[data-pc]', root).forEach((x) => x.classList.toggle('on', x.dataset.pc === g)); } };
    bindChips(root, (k) => { person = k; });
    $('#ns').onclick = () => {
      const d = $('#nd').value.trim().toUpperCase(), n = Math.max(1, parseInt($('#nn').value, 10) || 1), tot = num($('#nv').value);
      if (!d || !tot) return toast('Preencha descrição e valor.');
      const parc = Math.round((tot / n) * 100) / 100;
      for (let i = 0; i < n; i++) {
        const amt = i === n - 1 ? Math.round((tot - parc * (n - 1)) * 100) / 100 : parc;
        S.tx.push({ id: uid(), bank: $('#nb').value, month: addMonths($('#nm').value, i), date: $('#ndt').value, desc: n > 1 ? `${d} (${i + 1}/${n})` : d, person, amount: amt, src: 'manual' });
      }
      persist(); closeModal(); render(); toast(n > 1 ? `${n} parcelas lançadas.` : 'Compra lançada.');
    };
  });
}

// ---------- CONTAS ----------
function vContas() {
  $('#view').innerHTML = `<div class="card"><h2>Saldo por conta</h2>
      ${S.accounts.map((a, i) => `<div class="row click" data-acc="${i}"><div class="l">${esc(a.name)}<small>${a.source === 'pluggy' ? 'Open Finance' : 'manual'} · atualizado ${esc((a.updated || '').slice(0, 10).split('-').reverse().join('/'))}</small></div><div class="r"><b>${brl(+a.balance)}</b></div></div>`).join('') || '<p class="mut">Nenhuma conta cadastrada.</p>'}
      <button class="btn sec" id="addAcc">+ Conta (saldo manual)</button>
      ${S.pluggy.clientId ? '<button class="btn" id="sync">🔄 Atualizar pelo Open Finance</button>' : ''}</div>
    <div class="card"><h2>Empréstimos e dívidas avulsas</h2>
      ${S.loans.map((l, i) => { const paid = l.payments.reduce((s, p) => s + p.amount, 0); return `<div class="row click" data-loan="${i}"><div class="l">${esc(l.name)}<small>pago ${brl(paid)} de ${brl(l.initial)}</small></div><div class="r"><b class="${l.initial - paid > 0 ? 'warn' : 'ok'}">${l.initial - paid > 0 ? 'falta ' + brl(l.initial - paid) : 'quitado'}</b></div></div>`; }).join('') || '<p class="mut">Nenhum.</p>'}
      <button class="btn sec" id="addLoan">+ Empréstimo/dívida</button></div>`;
  $$('[data-acc]').forEach((r) => r.onclick = () => {
    const a = S.accounts[+r.dataset.acc];
    modal(`<h3>${esc(a.name)}</h3><label>Saldo</label><input id="ab" inputmode="decimal" value="${String(a.balance).replace('.', ',')}">
      <button class="btn" id="ok">Salvar</button><button class="btn danger" id="rm">Remover conta</button>`, () => {
      $('#ok').onclick = () => { a.balance = num($('#ab').value); a.updated = new Date().toISOString(); persist(); closeModal(); render(); };
      $('#rm').onclick = () => { S.accounts.splice(+r.dataset.acc, 1); persist(); closeModal(); render(); };
    });
  });
  $('#addAcc').onclick = () => modal(`<h3>Nova conta</h3><label>Nome (ex.: Nubank conta)</label><input id="an"><label>Saldo atual</label><input id="ab" inputmode="decimal">
    <button class="btn" id="ok">Salvar</button>`, () => { $('#ok').onclick = () => { S.accounts.push({ id: uid(), name: $('#an').value || 'Conta', balance: num($('#ab').value), source: 'manual', updated: new Date().toISOString() }); persist(); closeModal(); render(); }; });
  const sy = $('#sync'); if (sy) sy.onclick = pluggySync;
  $$('[data-loan]').forEach((r) => r.onclick = () => {
    const l = S.loans[+r.dataset.loan];
    modal(`<h3>${esc(l.name)}</h3><p>Valor inicial ${brl(l.initial)}</p>
      ${l.payments.map((p) => `<div class="row"><div class="l">${esc(p.note || 'Pagamento')}<small>${esc((p.date || '').split('-').reverse().join('/'))}</small></div><div class="r">${brl(p.amount)}</div></div>`).join('')}
      <label>Novo pagamento</label><div class="grid2"><input type="date" id="ld" value="${today()}"><input id="lv" inputmode="decimal" placeholder="Valor"></div>
      <button class="btn" id="ok">Registrar pagamento</button><button class="btn danger" id="rm">Excluir</button>`, () => {
      $('#ok').onclick = () => { const v = num($('#lv').value); if (v) l.payments.push({ date: $('#ld').value, amount: v, note: 'Pagamento' }); persist(); closeModal(); render(); };
      $('#rm').onclick = () => { if (confirm('Excluir?')) { S.loans.splice(+r.dataset.loan, 1); persist(); closeModal(); render(); } };
    });
  });
  $('#addLoan').onclick = () => modal(`<h3>Novo empréstimo/dívida</h3><label>Nome</label><input id="ln"><label>Valor total</label><input id="lv" inputmode="decimal"><button class="btn" id="ok">Salvar</button>`, () => {
    $('#ok').onclick = () => { S.loans.push({ name: $('#ln').value || 'Dívida', initial: num($('#lv').value), payments: [] }); persist(); closeModal(); render(); };
  });
}

// ---------- OPEN FINANCE (Meu Pluggy) — somente leitura ----------
async function pluggySync() {
  const P = S.pluggy;
  if (!P.clientId || !P.secret || !P.items.length) return toast('Configure o Open Finance em Ajustes.');
  toast('Sincronizando…', 10000);
  try {
    const api = 'https://api.pluggy.ai';
    const auth = await fetch(api + '/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientId: P.clientId, clientSecret: P.secret }) });
    if (!auth.ok) throw new Error('Falha na autenticação (' + auth.status + ')');
    const { apiKey } = await auth.json();
    const H = { 'X-API-KEY': apiKey };
    let nAcc = 0, nTx = 0;
    const from = addMonths(curMonth(), -2) + '-01';
    for (const item of P.items) {
      const ar = await fetch(`${api}/accounts?itemId=${encodeURIComponent(item)}`, { headers: H });
      if (!ar.ok) throw new Error('Erro ao ler contas (' + ar.status + ')');
      const accs = (await ar.json()).results || [];
      for (const a of accs) {
        const nm = `${a.marketingName || a.name}${a.number ? ' ' + String(a.number).slice(-4) : ''}`;
        if (a.type === 'BANK') {
          let acc = S.accounts.find((x) => x.pluggyId === a.id);
          if (!acc) { acc = { id: uid(), pluggyId: a.id, source: 'pluggy' }; S.accounts.push(acc); }
          Object.assign(acc, { name: nm, balance: a.balance, updated: new Date().toISOString() }); nAcc++;
        } else if (a.type === 'CREDIT') {
          let bk = P.map[a.id];
          if (!bk) { bk = S.banks.find((b) => nm.toUpperCase().includes(b.name.toUpperCase().split(' ')[0]))?.name || nm; P.map[a.id] = bk; }
          if (!S.banks.find((b) => b.name === bk)) S.banks.push({ name: bk, due: 10, close: 3 });
          let page = 1, pages = 1;
          while (page <= pages) {
            const tr = await fetch(`${api}/transactions?accountId=${a.id}&from=${from}&pageSize=500&page=${page}`, { headers: H });
            if (!tr.ok) throw new Error('Erro ao ler transações (' + tr.status + ')');
            const j = await tr.json(); pages = j.totalPages || 1; page++;
            for (const t of j.results || []) {
              if (t.type === 'CREDIT' || S.tx.some((x) => x.pluggyId === t.id)) continue; // pagamentos/estornos e duplicadas
              const md = t.creditCardMetadata || {}, date = String(t.date).slice(0, 10), amt = Math.abs(t.amount);
              let month = billMonth(bk, date);
              const desc = (t.description || '').toUpperCase() + (md.totalInstallments > 1 ? ` (${md.installmentNumber}/${md.totalInstallments})` : '');
              const dup = S.tx.find((x) => !x.pluggyId && x.bank === bk && x.month === month && Math.abs(x.amount - amt) < 0.02 && baseDesc(x.desc).slice(0, 6) === baseDesc(desc).slice(0, 6));
              if (dup) { dup.pluggyId = t.id; continue; }
              const nt = { id: uid(), pluggyId: t.id, bank: bk, month, date, desc, amount: amt, person: null, src: 'open finance' };
              nt.person = guessPerson(nt); S.tx.push(nt); nTx++;
            }
          }
        }
      }
    }
    P.last = new Date().toISOString(); persist(); render();
    toast(`Pronto: ${nAcc} conta(s) atualizada(s), ${nTx} compra(s) nova(s).`, 5000);
  } catch (e) {
    toast('Open Finance: ' + (e.message === 'Failed to fetch' ? 'o navegador bloqueou a conexão com a Pluggy (veja Ajustes).' : e.message), 7000);
  }
}

// ---------- AJUSTES ----------
async function vAjustes() {
  const bioOk = await Vault.bioAvailable(), bioOn = await Vault.bioEnabled();
  const P = S.pluggy;
  $('#view').innerHTML = `
    <div class="card"><h2>Importar / backup</h2>
      <p class="mut">Arquivos são sempre criptografados com uma senha. O de importação das planilhas usa a mesma senha das planilhas.</p>
      <button class="btn" id="imp">📥 Importar arquivo</button>
      <button class="btn sec" id="exp">💾 Fazer backup criptografado</button></div>
    <div class="card"><h2>Segurança</h2>
      ${bioOk ? `<button class="btn ${bioOn ? 'sec' : ''}" id="bio">${bioOn ? 'Desativar biometria' : '👆 Ativar biometria (digital/rosto)'}</button>` : '<p class="mut">Biometria não disponível neste navegador.</p>'}
      <label>Bloquear após inatividade (min)</label><select id="lk">${[1, 2, 3, 5, 10].map((n) => opt(n, n + ' min', S.settings.lockMin)).join('')}</select>
      <button class="btn sec" id="cpw">Trocar senha</button></div>
    <div class="card"><h2>Regras automáticas (quem comprou)</h2>
      <p class="mut">Se a descrição contém o texto, a compra vai para a pessoa. Valem para compras novas (manuais ou Open Finance).</p>
      ${S.rules.map((r) => `<div class="row"><div class="l">"${esc(r.match)}"${r.bank ? ' · ' + esc(r.bank) : ''}</div><div class="r">${esc(pName(r.person))} <button class="chip" data-rr="${r.id}">✕</button></div></div>`).join('') || '<p class="mut">Nenhuma regra.</p>'}
      <button class="btn sec" id="addRule">+ Nova regra</button>
      <button class="btn sec" id="learn">💡 Sugerir regras pelo histórico</button>
      <button class="btn sec" id="applyR">Aplicar regras nas compras sem dono</button></div>
    <div class="card"><h2>Pessoas</h2>${allPeople().map((k) => `<div class="row click" data-pp="${esc(k)}"><div class="l">${esc(pName(k))}</div><div class="r mut">${S.tx.filter((t) => t.person === k).length} compras ›</div></div>`).join('')}</div>
    <div class="card"><h2>Cartões (vencimento e fechamento)</h2>${S.banks.map((b, i) => `<div class="row click" data-bk="${i}"><div class="l">${esc(b.name)}</div><div class="r mut">vence dia ${b.due} · fecha dia ${b.close} ›</div></div>`).join('')}
      <button class="btn sec" id="addBank">+ Cartão</button></div>
    <div class="card"><h2>Open Finance (Meu Pluggy) — somente leitura</h2>
      <p class="mut">Gratuito para uso pessoal. Nenhuma senha de banco fica no app: a autorização é feita no app do banco, dentro do Meu Pluggy. Aqui ficam só as chaves de leitura, criptografadas.</p>
      <label>Client ID</label><input id="pc" value="${esc(P.clientId)}" autocomplete="off">
      <label>Client Secret</label><input id="ps" type="password" value="${esc(P.secret)}" autocomplete="off">
      <label>IDs das conexões (item IDs), um por linha</label><textarea id="pi" rows="3">${esc(P.items.join('\n'))}</textarea>
      <button class="btn sec" id="psv">Salvar chaves</button>
      ${P.clientId ? '<button class="btn" id="psync">🔄 Sincronizar agora</button>' : ''}
      ${P.last ? `<p class="mut">Última sincronização: ${new Date(P.last).toLocaleString('pt-BR')}</p>` : ''}</div>
    <div class="card"><h2>Zona de perigo</h2><button class="btn danger" id="wipe">Apagar todos os dados deste aparelho</button></div>
    <p class="mut" style="text-align:center">Meu Controle Financeiro · dados só neste aparelho · ${S.tx.length} compras</p>`;
  $('#imp').onclick = importFlow;
  $('#exp').onclick = () => modal(`<h3>Backup criptografado</h3><p class="mut">Escolha uma senha para o arquivo (pode ser a mesma do app). Guarde o arquivo onde quiser: sem a senha ele é ilegível.</p>
    <label>Senha do backup</label><input id="bp" type="password"><button class="btn" id="ok">Gerar arquivo</button>`, () => {
    $('#ok').onclick = async () => {
      const pw = $('#bp').value; if (pw.length < 6) return toast('Senha muito curta.');
      const txt = await Vault.sealFile({ kind: 'backup', data: S }, pw);
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' }));
      a.download = `backup-financeiro-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); closeModal();
    };
  });
  const bb = $('#bio'); if (bb) bb.onclick = async () => {
    try { if (bioOn) { await Vault.disableBio(); toast('Biometria desativada.'); } else { await Vault.enableBio(); toast('Biometria ativada.'); } render(); } catch (e) { toast(e.message || 'Não foi possível.'); }
  };
  $('#lk').onchange = (e) => { S.settings.lockMin = +e.target.value; persist(); resetIdle(); };
  $('#cpw').onclick = () => modal(`<h3>Trocar senha</h3><label>Senha atual</label><input id="o" type="password"><label>Nova senha</label><input id="n1" type="password"><label>Repita</label><input id="n2" type="password"><button class="btn" id="ok">Trocar</button>`, () => {
    $('#ok').onclick = async () => {
      if ($('#n1').value.length < 8 || $('#n1').value !== $('#n2').value) return toast('Nova senha inválida ou diferente.');
      try { await Vault.changePassword($('#o').value, $('#n1').value); closeModal(); toast('Senha trocada.'); } catch (e) { toast('Senha atual incorreta.'); }
    };
  });
  $$('[data-rr]').forEach((b) => b.onclick = () => { S.rules = S.rules.filter((r) => r.id !== b.dataset.rr); persist(); render(); });
  $('#addRule').onclick = () => {
    let person = 'EU';
    modal(`<h3>Nova regra</h3><label>Se a descrição contém</label><input id="rm" placeholder="Ex.: UBER"><label>Só no cartão (opcional)</label><select id="rb">${opt('', 'Qualquer', '')}${S.banks.map((b) => opt(b.name, b.name, '')).join('')}</select>
      <label>Vai para</label>${personChips(person, '')}<button class="btn" id="ok">Salvar</button>`, (root) => {
      bindChips(root, (k) => { person = k; });
      $('#ok').onclick = () => { const m = $('#rm').value.trim(); if (!m) return; S.rules.push({ id: uid(), match: m.toUpperCase(), person, bank: $('#rb').value }); persist(); closeModal(); render(); };
    });
  };
  $('#learn').onclick = () => {
    const c = {};
    S.tx.forEach((t) => { if (!t.person) return; const k = baseDesc(t.desc); if (k.length < 3) return; (c[k] = c[k] || {})[t.person] = (c[k][t.person] || 0) + 1; });
    const sug = Object.entries(c).map(([k, o]) => { const tot = Object.values(o).reduce((s, v) => s + v, 0); const [p, n] = Object.entries(o).sort((a, b) => b[1] - a[1])[0]; return { k, p, n, tot }; })
      .filter((x) => x.tot >= 4 && x.n / x.tot >= 0.9 && !S.rules.some((r) => r.match === x.k)).sort((a, b) => b.tot - a.tot).slice(0, 40);
    modal(`<h3>Regras sugeridas</h3><p class="mut">Descrições que quase sempre foram da mesma pessoa. Marque as que quer criar. (Compras que variam, como UBER, ficam de fora.)</p>
      ${sug.map((x, i) => `<label class="row"><span class="l"><input type="checkbox" data-sg="${i}" checked style="width:auto"> "${esc(x.k)}"</span><span class="r">${esc(pName(x.p))} <small class="mut">${x.n}/${x.tot}</small></span></label>`).join('') || '<p>Nenhuma sugestão nova.</p>'}
      <button class="btn" id="ok">Criar selecionadas</button>`, () => {
      $('#ok').onclick = () => { $$('[data-sg]').forEach((cb) => { if (cb.checked) { const x = sug[+cb.dataset.sg]; S.rules.push({ id: uid(), match: x.k, person: x.p, bank: '' }); } }); persist(); closeModal(); render(); };
    });
  };
  $('#applyR').onclick = () => { let n = 0; S.tx.forEach((t) => { if (!t.person) { const g = guessPerson(t); if (g) { t.person = g; n++; } } }); persist(); toast(`${n} compra(s) marcadas.`); };
  $$('[data-pp]').forEach((r) => r.onclick = () => {
    const k = r.dataset.pp;
    modal(`<h3>${esc(pName(k))}</h3><label>Nome exibido</label><input id="pn" value="${esc(pName(k))}">
      <label>Juntar com outra pessoa (move todas as compras)</label><select id="pj">${opt('', '— não juntar —', '')}${allPeople().filter((x) => x !== k).map((x) => opt(x, pName(x), '')).join('')}</select>
      <button class="btn" id="ok">Salvar</button>`, () => {
      $('#ok').onclick = () => {
        S.people[k] = { ...(S.people[k] || {}), name: $('#pn').value.trim() || k };
        const j = $('#pj').value;
        if (j && confirm(`Mover todas as compras de ${pName(k)} para ${pName(j)}?`)) { S.tx.forEach((t) => { if (t.person === k) t.person = j; }); S.rules.forEach((x) => { if (x.person === k) x.person = j; }); delete S.people[k]; }
        persist(); closeModal(); render();
      };
    });
  });
  $$('[data-bk]').forEach((r) => r.onclick = () => {
    const b = S.banks[+r.dataset.bk];
    modal(`<h3>${esc(b.name)}</h3><div class="grid2"><div><label>Vence dia</label><input id="bd" type="number" value="${b.due}"></div><div><label>Fecha dia</label><input id="bc" type="number" value="${b.close}"></div></div>
      <p class="mut">O fechamento define em qual fatura cai uma compra nova.</p><button class="btn" id="ok">Salvar</button>`, () => {
      $('#ok').onclick = () => { b.due = +$('#bd').value || b.due; b.close = +$('#bc').value || b.close; persist(); closeModal(); render(); };
    });
  });
  $('#addBank').onclick = () => modal(`<h3>Novo cartão</h3><label>Nome</label><input id="bn"><div class="grid2"><div><label>Vence dia</label><input id="bd" type="number" value="10"></div><div><label>Fecha dia</label><input id="bc" type="number" value="3"></div></div><button class="btn" id="ok">Salvar</button>`, () => {
    $('#ok').onclick = () => { const n = $('#bn').value.trim(); if (n) S.banks.push({ name: n, due: +$('#bd').value, close: +$('#bc').value }); persist(); closeModal(); render(); };
  });
  $('#psv').onclick = () => { P.clientId = $('#pc').value.trim(); P.secret = $('#ps').value.trim(); P.items = $('#pi').value.split(/\s+/).filter(Boolean); persist(); toast('Chaves salvas (criptografadas).'); render(); };
  const ps = $('#psync'); if (ps) ps.onclick = pluggySync;
  $('#wipe').onclick = async () => {
    if (!confirm('Isso apaga TODOS os dados deste aparelho. Fez backup?')) return;
    if (prompt('Digite APAGAR para confirmar') !== 'APAGAR') return;
    await Vault.wipe(); S = null; showLock();
  };
}

function importFlow() {
  modal(`<h3>Importar arquivo</h3><p class="mut">Arquivo de importação das planilhas ou backup do app.</p>
    <input type="file" id="f" accept=".json,application/json"><label>Senha do arquivo</label><input id="fp" type="password">
    <label><input type="checkbox" id="rep" checked style="width:auto"> Substituir dados vindos de planilhas (mantém o que você lançou à mão e o Open Finance)</label>
    <button class="btn" id="ok">Importar</button>`, () => {
    $('#ok').onclick = async () => {
      const f = $('#f').files[0]; if (!f) return toast('Escolha o arquivo.');
      $('#ok').disabled = true; $('#ok').textContent = 'Abrindo…';
      try {
        const obj = await Vault.openFile(await f.text(), $('#fp').value);
        if (obj.kind === 'backup') {
          if (!confirm('Restaurar backup? Isso substitui todos os dados atuais.')) return;
          S = obj.data; migrate();
        } else if (obj.kind === 'planilhas') {
          if ($('#rep').checked) S.tx = S.tx.filter((t) => !String(t.src || '').startsWith('planilha'));
          for (const t of obj.transactions) S.tx.push({ id: uid(), ...t });
          if ($('#rep').checked) S.budget = [];
          S.budget.push(...obj.budget);
          Object.assign(S.salary, obj.salary || {});
          for (const l of obj.loans || []) if (!S.loans.some((x) => x.name === l.name)) S.loans.push(l);
          for (const [k, n] of Object.entries(obj.people || {})) if (!S.people[k]) S.people[k] = { name: n };
          for (const b of obj.banks || []) { const e = S.banks.find((x) => x.name === b.name); if (e) Object.assign(e, b); else S.banks.push(b); }
          migrate();
        } else throw new Error('Formato desconhecido.');
        await Vault.save(S); closeModal(); tab = 'resumo'; render();
        toast(`Importado: ${S.tx.length} compras no total.`, 4000);
      } catch (e) { toast(e.message); const o = $('#ok'); if (o) { o.disabled = false; o.textContent = 'Importar'; } }
    };
  });
}

// ---------- início ----------
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
showLock();
