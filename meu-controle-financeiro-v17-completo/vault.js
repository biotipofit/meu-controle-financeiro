'use strict';
// Cofre local: tudo fica criptografado (AES-GCM 256) no IndexedDB do aparelho.
// A chave dos dados é aleatória e fica "embrulhada" pela senha (PBKDF2-SHA256)
// e, opcionalmente, pela biometria (WebAuthn + extensão PRF). Nada sai do aparelho.
const Vault = (() => {
  const DB = 'dividas-vault', STORE = 'kv', ITER = 600000;
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = (buf) => {
    const u = new Uint8Array(buf); let s = '';
    for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return btoa(s);
  };
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const rnd = (n) => crypto.getRandomValues(new Uint8Array(n));

  function idb() {
    return new Promise((res, rej) => {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE);
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  async function get(k) {
    const db = await idb();
    return new Promise((res, rej) => {
      const q = db.transaction(STORE).objectStore(STORE).get(k);
      q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error);
    });
  }
  async function put(k, v) {
    const db = await idb();
    return new Promise((res, rej) => {
      const t = db.transaction(STORE, 'readwrite');
      t.objectStore(STORE).put(v, k);
      t.oncomplete = () => res(); t.onerror = () => rej(t.error);
    });
  }
  async function del(k) {
    const db = await idb();
    return new Promise((res) => {
      const t = db.transaction(STORE, 'readwrite');
      t.objectStore(STORE).delete(k); t.oncomplete = () => res();
    });
  }

  async function pwKey(password, salt, iter) {
    const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter },
      base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function aesEnc(key, bytes) {
    const iv = rnd(12);
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes);
    return { iv: b64(iv), ct: b64(ct) };
  }
  async function aesDec(key, box) {
    return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.ct)));
  }
  const importData = (raw) => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);

  let dataKey = null, rawKey = null;

  async function exists() { return !!(await get('meta')); }

  async function create(password, initialData) {
    rawKey = rnd(32);
    dataKey = await importData(rawKey);
    const salt = rnd(16);
    const k = await pwKey(password, salt, ITER);
    const meta = { v: 1, salt: b64(salt), iter: ITER, pw: await aesEnc(k, rawKey), fails: 0, until: 0 };
    await put('meta', meta);
    await save(initialData);
  }

  async function unlockPassword(password) {
    const meta = await get('meta');
    if (meta.until && Date.now() < meta.until) {
      throw new Error('Muitas tentativas. Aguarde ' + Math.ceil((meta.until - Date.now()) / 1000) + 's.');
    }
    try {
      const k = await pwKey(password, unb64(meta.salt), meta.iter);
      rawKey = await aesDec(k, meta.pw);
    } catch (e) {
      meta.fails = (meta.fails || 0) + 1;
      if (meta.fails >= 3) meta.until = Date.now() + Math.min(2 ** (meta.fails - 3) * 30000, 3600000);
      await put('meta', meta);
      throw new Error('Senha incorreta.');
    }
    meta.fails = 0; meta.until = 0; await put('meta', meta);
    dataKey = await importData(rawKey);
    return load();
  }

  async function changePassword(oldPw, newPw) {
    const meta = await get('meta');
    const k = await pwKey(oldPw, unb64(meta.salt), meta.iter);
    const raw = await aesDec(k, meta.pw); // lança se errada
    const salt = rnd(16);
    meta.salt = b64(salt); meta.iter = ITER;
    meta.pw = await aesEnc(await pwKey(newPw, salt, ITER), raw);
    await put('meta', meta);
  }

  // ---------- Biometria (WebAuthn PRF) ----------
  async function prfKey(prfOut) {
    const base = await crypto.subtle.importKey('raw', prfOut, 'HKDF', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('dividas-bio'), info: new Uint8Array() },
      base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function bioAvailable() {
    return !!(window.PublicKeyCredential && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable &&
      await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());
  }
  async function bioEnabled() { const m = await get('meta'); return !!(m && m.bio); }
  async function enableBio() {
    if (!rawKey) throw new Error('Desbloqueie primeiro.');
    const prfSalt = rnd(32);
    const cred = await navigator.credentials.create({ publicKey: {
      challenge: rnd(32), rp: { name: 'Meu Controle Financeiro', id: location.hostname },
      user: { id: rnd(16), name: 'dono', displayName: 'Dono do app' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'preferred' },
      extensions: { prf: { eval: { first: prfSalt } } }, timeout: 60000,
    } });
    const ext = cred.getClientExtensionResults();
    if (!ext.prf || ext.prf.enabled === false) throw new Error('Este aparelho/navegador não suporta biometria com criptografia (PRF). Continue usando a senha.');
    let out = ext.prf.results && ext.prf.results.first;
    if (!out) out = await bioAssert(b64(cred.rawId), b64(prfSalt));
    const k = await prfKey(out);
    const meta = await get('meta');
    meta.bio = { id: b64(cred.rawId), salt: b64(prfSalt), box: await aesEnc(k, rawKey) };
    await put('meta', meta);
  }
  async function bioAssert(id, salt) {
    const a = await navigator.credentials.get({ publicKey: {
      challenge: rnd(32), rpId: location.hostname, userVerification: 'required', timeout: 60000,
      allowCredentials: [{ type: 'public-key', id: unb64(id), transports: ['internal'] }],
      extensions: { prf: { eval: { first: unb64(salt) } } },
    } });
    const r = a.getClientExtensionResults();
    if (!r.prf || !r.prf.results) throw new Error('Biometria não retornou a chave.');
    return r.prf.results.first;
  }
  async function unlockBio() {
    const meta = await get('meta');
    const out = await bioAssert(meta.bio.id, meta.bio.salt);
    rawKey = await aesDec(await prfKey(out), meta.bio.box);
    dataKey = await importData(rawKey);
    return load();
  }
  async function disableBio() { const m = await get('meta'); delete m.bio; await put('meta', m); }

  // ---------- Dados ----------
  async function save(data) {
    if (!dataKey) throw new Error('Bloqueado');
    await put('data', await aesEnc(dataKey, enc.encode(JSON.stringify(data))));
  }
  async function load() {
    const box = await get('data');
    return JSON.parse(dec.decode(await aesDec(dataKey, box)));
  }
  // Sessão lembrada: a chave dos dados fica guardada cifrada por uma chave do aparelho
  // NÃO exportável (o navegador nunca entrega os bytes dela), com prazo de validade.
  async function devKey() {
    let k = await get('devkey');
    if (!k) { k = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); await put('devkey', k); }
    return k;
  }
  async function remember(minutes) {
    if (!minutes || !rawKey) return forget();
    await put('sess', { box: await aesEnc(await devKey(), rawKey), exp: Date.now() + minutes * 60000 });
  }
  async function forget() { await del('sess'); await del('devkey'); }
  async function resume() {
    const s = await get('sess');
    if (!s) return null;
    if (Date.now() > s.exp) { await forget(); return null; }
    try { rawKey = await aesDec(await devKey(), s.box); dataKey = await importData(rawKey); return await load(); } catch (e) { await forget(); return null; }
  }
  function lock() { dataKey = null; if (rawKey) rawKey.fill(0); rawKey = null; }
  // Backup = cópia exata do cofre (já criptografado com a senha do app). Só abre com a senha do app.
  async function exportVault() {
    const meta = await get('meta'), data = await get('data');
    return JSON.stringify({ app: 'minhas-dividas', v: 1, kind: 'vault', kdf: 'PBKDF2-SHA256', iter: meta.iter, salt: meta.salt, pw: meta.pw, data, date: new Date().toISOString() });
  }
  // Cópias diárias automáticas dentro do próprio app (últimos 7 dias), criptografadas
  async function snapshot(day) {
    if (!dataKey) return false;
    const list = (await get('snaps')) || [];
    if (list.includes(day)) return false;
    await put('snap:' + day, await get('data'));
    list.push(day); list.sort();
    while (list.length > 7) await del('snap:' + list.shift());
    await put('snaps', list); return true;
  }
  async function listSnaps() { return ((await get('snaps')) || []).slice().reverse(); }
  async function readSnap(day) { const box = await get('snap:' + day); return JSON.parse(dec.decode(await aesDec(dataKey, box))); }
  async function wipe() { lock(); await forget(); await del('meta'); await del('data'); }

  // Arquivo de backup/importação: JSON criptografado com uma senha própria.
  async function sealFile(obj, password) {
    const salt = rnd(16);
    const k = await pwKey(password, salt, ITER);
    const box = await aesEnc(k, enc.encode(JSON.stringify(obj)));
    return JSON.stringify({ app: 'minhas-dividas', v: 1, kdf: 'PBKDF2-SHA256', iter: ITER, salt: b64(salt), ...box });
  }
  async function openFile(text, password) {
    const f = JSON.parse(text);
    if (f.app !== 'minhas-dividas') throw new Error('Arquivo não reconhecido.');
    const k = await pwKey(password, unb64(f.salt), f.iter);
    if (f.kind === 'vault') {
      let raw; try { raw = await aesDec(k, f.pw); } catch (e) { throw new Error('Senha incorreta (use a senha do app de quando o backup foi feito).'); }
      const dk = await importData(raw);
      return { kind: 'backup', data: JSON.parse(dec.decode(await aesDec(dk, f.data))) };
    }
    try { return JSON.parse(dec.decode(await aesDec(k, f))); } catch (e) { throw new Error('Senha do arquivo incorreta.'); }
  }

  return { exists, create, unlockPassword, changePassword, bioAvailable, bioEnabled, enableBio, unlockBio, disableBio,
    save, load, lock, wipe, remember, forget, resume, exportVault, snapshot, listSnaps, readSnap, sealFile, openFile, isUnlocked: () => !!dataKey };
})();
