/* Portioned on a computer: this small file runs before the app.
   It decides where this visit is kept (only in this tab, or on this computer when the person asked for that), makes sure one tab at a
   time uses the log, picks the language, and then starts the app. Nothing here comes from another website and nothing evaluates text. */
(function(){
'use strict';
var CFG = {"supabaseUrl": "https://rgjdgsgmjarizigextvr.supabase.co", "supabaseAnonKey": "sb_publishable_Y8qcVSJ4p11kmIAEuFSfKA_6lFTE7v0", "webApple": false, "webGoogle": true, "soon": true}, FILES = {"app": "js/app.112309440e78.js", "foods": "data/foods.0270a6de3b6d.json", "words": "lang/food-words.51403ab67cfa.json", "keys": "lang/keys.80fa5f411aef.json", "lang": {"es": "lang/es.ce87f3246f4f.json", "fr": "lang/fr.ac848634acc8.json", "de": "lang/de.695c777f0248.json", "pt-BR": "lang/pt-BR.78f25deba834.json", "it": "lang/it.19b8dfeccfe8.json", "ca": "lang/ca.ea90cd29e94d.json", "nl": "lang/nl.d44cf2a7fd47.json", "da": "lang/da.7498e9da4912.json", "nb": "lang/nb.9530438daef4.json", "sv": "lang/sv.57ec6753e12e.json", "fi": "lang/fi.fa98dd35ec14.json", "pl": "lang/pl.5bc4bb50ab94.json", "cs": "lang/cs.5221816e7da2.json", "sk": "lang/sk.d12513057f9a.json", "sl": "lang/sl.6335d14765bd.json", "hr": "lang/hr.8f87c40be5f0.json", "hu": "lang/hu.e3a71ac8506e.json", "lt": "lang/lt.3bdb9b5c6811.json", "el": "lang/el.5e97b4ef60eb.json", "bg": "lang/bg.105a25150365.json", "ro": "lang/ro.9926419e2707.json", "ru": "lang/ru.457782c18728.json", "uk": "lang/uk.8e118405b4ed.json", "kk": "lang/kk.b43fd6c22dd3.json", "tr": "lang/tr.1d54b3c8a2a7.json", "ar": "lang/ar.ec6d1272a071.json", "ar-EG": "lang/ar-EG.d30bd25497b4.json", "he": "lang/he.db92de6b242c.json", "fa": "lang/fa.14f083321bb2.json", "hi": "lang/hi.8eedc228c0dd.json", "mr": "lang/mr.b2b6fe6248bb.json", "gu": "lang/gu.99ba1e5d463c.json", "pa": "lang/pa.eb0d2b3d2177.json", "bn": "lang/bn.7e587dfa3a0b.json", "or": "lang/or.19a03b3a7d2a.json", "ta": "lang/ta.68406f5355d6.json", "te": "lang/te.69ab55439088.json", "kn": "lang/kn.4eab18d0ee8c.json", "ml": "lang/ml.ba7d95f55e16.json", "ur": "lang/ur.5c224f99d485.json", "zh-Hans": "lang/zh-Hans.1587b8504a96.json", "zh-Hant": "lang/zh-Hant.726edf05bebf.json", "ja": "lang/ja.054c64e65abb.json", "ko": "lang/ko.98dc59c54676.json", "id": "lang/id.b3d715d56541.json", "ms": "lang/ms.a5db574211be.json", "vi": "lang/vi.4fbe29fca924.json", "th": "lang/th.c34daacb5a98.json", "fil": "lang/fil.be0b253d9f87.json", "sw": "lang/sw.0ceb32337c59.json"}};
var P = 'portioned-web:', IDLE = 30 * 60000, AWAY = 15000;
var W = window.PORTIONED_W30 = {keep:false, id:'', db:'portioned', oauth:null, note:'', apple:CFG.webApple !== false, google:CFG.webGoogle !== false, frozen:false, onOut:null, onIdle:null};
window.PORTIONED_WEB = true;
window.CALORIE_PLANNER_CONFIG = {supabaseUrl:CFG.supabaseUrl || '', supabaseAnonKey:CFG.supabaseAnonKey || '', store:true, foodsUrl:FILES.foods};
document.documentElement.classList.add('w30');

/* a page of ours shown inside someone else's page is refused (a static site can't send the header that forbids it) */
if (window.top !== window.self) { document.documentElement.textContent = ''; return; }

function say(title, text, label, run){   /* one plain message before the app is there; words only, never markup */
  var box = document.getElementById('w30s'); if (!box) { box = document.createElement('div'); box.id = 'w30s'; document.body.appendChild(box); }
  box.textContent = ''; box.className = 'w30s msg'; box.setAttribute('role', 'alert');
  var h = document.createElement('h1'), p = document.createElement('p'); h.textContent = word(title); p.textContent = word(text); box.appendChild(h); box.appendChild(p);
  if (label) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn primary'; b.textContent = word(label); b.onclick = run; box.appendChild(b); b.focus(); } }
var WORDS = null;
function word(s){ return (WORDS && WORDS[s]) || s; }
W.say = say;

/* ----- where this visit is kept ----- */
var LS = null, SS = null; try { LS = window.localStorage; SS = window.sessionStorage; LS.setItem(P + 't', '1'); LS.removeItem(P + 't'); SS.setItem(P + 't', '1'); SS.removeItem(P + 't'); } catch(e){ LS = null; }
if (!LS || !window.indexedDB || !window.fetch || !window.TextEncoder || !(window.crypto && window.crypto.subtle)) { say('This browser can’t open Portioned', 'Update it, or allow this site to store data, then reload the page.', 'Reload', function(){ location.reload(); }); return; }
/* before the day it opens for everyone: a short line, unless this browser was let in with /app/#try-it-now */
if (CFG.soon && LS.getItem(P + 'try') !== '1') { if (location.hash === '#try-it-now') { LS.setItem(P + 'try', '1'); history.replaceState(null, '', location.pathname); } else { say('Coming soon', 'Portioned on a computer opens with the next update of the app.', '', null); return; } }
function rand(n){ var a = new Uint8Array(n); crypto.getRandomValues(a); return a; }
function b64(a){ return btoa(String.fromCharCode.apply(null, a)); }
function un64(s){ return Uint8Array.from(atob(s), function(c){ return c.charCodeAt(0); }); }
function hex(a){ return Array.from(a).map(function(b){ return b.toString(16).padStart(2, '0'); }).join(''); }
function hasSession(st){ try { var o = JSON.parse(st.getItem('calorie-planner:auth') || 'null'); return !!(o && o.session); } catch(e){ return false; } }
function dropDb(n){ return new Promise(function(res){ try { var q = indexedDB.deleteDatabase(n); q.onsuccess = q.onerror = q.onblocked = function(){ res(); }; setTimeout(res, 2500); } catch(e){ res(); } }); }
function tabs(){ try { var a = JSON.parse(LS.getItem(P + 'tabs') || '[]'); return Array.isArray(a) ? a.filter(function(x){ return /^[0-9a-f]{16}$/.test(x); }) : []; } catch(e){ return []; } }
function tabsSave(a){ try { if (a.length) LS.setItem(P + 'tabs', JSON.stringify(a.slice(-40))); else LS.removeItem(P + 'tabs'); } catch(e){} }

/* coming back from Google or Apple: take the one-time code out of the address before anything else can see it */
(function(){ var q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1)), g = function(k){ return q.get(k) || h.get(k) || ''; };
  if (g('code') || g('error')) W.oauth = {code:String(g('code')).slice(0, 300), error:String(g('error_description') || g('error')).slice(0, 200)};
  if (location.search || W.oauth || h.get('access_token')) history.replaceState(null, '', location.pathname); })();
W.home = location.origin + location.pathname.replace(/index\.html$/, '');

W.keep = LS.getItem(P + 'keep') === '1';
if (!W.keep) {
  /* only this tab: gone when it is closed. A closed tab that the browser brings back later, or one left alone, starts signed out */
  var now = Date.now(), left = +SS.getItem(P + 'left') || 0, seen = +SS.getItem(P + 'seen') || 0;
  if (hasSession(SS) && ((left && now - left > AWAY) || (seen && now - seen > IDLE))) { var old = SS.getItem(P + 'id'); SS.clear(); if (old) dropDb('portioned-t-' + old); W.note = 'closed'; }
  W.id = SS.getItem(P + 'id') || ''; if (!/^[0-9a-f]{16}$/.test(W.id)) { W.id = hex(rand(8)); SS.setItem(P + 'id', W.id); }
  W.db = 'portioned-t-' + W.id;
  try { Object.defineProperty(window, 'localStorage', {configurable:true, get:function(){ return SS; }}); } catch(e){}
  if (window.localStorage !== SS) { say('This browser can’t open Portioned', 'Update it, or allow this site to store data, then reload the page.', 'Reload', function(){ location.reload(); }); return; }
}
SS.removeItem(P + 'left'); SS.setItem(P + 'seen', String(Date.now()));
{ var n0 = SS.getItem(P + 'note'); if (n0) { W.note = n0; SS.removeItem(P + 'note'); } }
var ST = W.keep ? LS : SS;
/* somebody who signs in here already knows Portioned from the phone: no introduction, no set-up, no first-week cards */
[['calorie-planner:tour', 'web'], ['calorie-planner:setup', 'web'], ['calorie-planner:settour', 'web'], ['portioned:getstarted', '1'], ['portioned:whats-new', '1.3'], ['portioned:widget-card', '1'], ['portioned:share-card', '1'], ['portioned:trial-offer', '1']]
  .concat((["calorie-planner:tour-foods", "calorie-planner:tour-groceries", "calorie-planner:tour-kitchen", "calorie-planner:tour-nutrition", "calorie-planner:tour-plan", "calorie-planner:tour-recipes", "calorie-planner:tour-today", "calorie-planner:tabs-offer", "calorie-planner:plantour"]).map(function(k){ return [k, 'web']; })).forEach(function(x){ try { if (!ST.getItem(x[0])) ST.setItem(x[0], x[1]); } catch(e){} });

/* ----- the large storage. For "only this tab" it is locked with a key that lives in the tab: what a crash leaves behind can't be read ----- */
var KEY = null, DB = null;
async function key(){ if (W.keep) return null; if (KEY) return KEY; var s = SS.getItem(P + 'key'); if (!s) { s = b64(rand(32)); SS.setItem(P + 'key', s); }
  return (KEY = await crypto.subtle.importKey('raw', un64(s), 'AES-GCM', false, ['encrypt', 'decrypt'])); }
W.openDb = function(){ return new Promise(function(res){ try { var q = indexedDB.open(W.db, 1); q.onupgradeneeded = function(){ q.result.createObjectStore('kv'); }; q.onsuccess = function(){ DB = q.result; res(DB); }; q.onerror = q.onblocked = function(){ res(null); }; } catch(e){ res(null); } }); };
W.get = async function(k){ var v = await new Promise(function(res){ try { var q = DB.transaction('kv').objectStore('kv').get(k); q.onsuccess = function(){ res(q.result == null ? null : q.result); }; q.onerror = function(){ res(null); }; } catch(e){ res(null); } });
  if (v == null || typeof v === 'string') return W.keep ? v : null;
  try { return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM', iv:v.iv}, await key(), v.d)); } catch(e){ return null; } };
W.put = async function(k, v){ if (W.frozen) return true; try { if (!W.keep) { var iv = rand(12); v = {iv:iv, d:await crypto.subtle.encrypt({name:'AES-GCM', iv:iv}, await key(), new TextEncoder().encode(String(v)))}; } } catch(e){ return false; }
  return new Promise(function(res){ try { var t = DB.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = function(){ res(true); }; t.onerror = t.onabort = function(){ res(false); }; } catch(e){ res(false); } }); };

/* ----- signing out, on this computer ----- */
var BC = null; try { BC = new BroadcastChannel('portioned-web'); } catch(e){}
W.wipe = async function(note, quiet){ W.frozen = true; if (BC && !quiet) try { BC.postMessage('out'); } catch(e){}
  try { if (DB) { await new Promise(function(res){ var t = DB.transaction('kv', 'readwrite'); t.objectStore('kv').clear(); t.oncomplete = t.onerror = t.onabort = function(){ res(); }; setTimeout(res, 2000); }); DB.close(); } } catch(e){}
  SS.clear(); if (W.keep || !quiet) { var t = tabs(); LS.clear(); tabsSave(t.filter(function(x){ return x !== W.id; })); }
  await dropDb(W.db); if (W.db !== 'portioned') { if (!quiet) await dropDb('portioned'); } await dropDb('portioned-photos');
  if (note) SS.setItem(P + 'note', note);
  location.replace(W.home); };
if (BC) BC.onmessage = function(e){ if (e.data === 'out' && hasSession(ST)) { if (W.onOut) W.onOut(); else W.wipe('', true); } };
/* "Keep me signed in on this computer": this visit moves from the tab to the computer */
W.keepOn = async function(){ W.frozen = true; ['calorie-planner:auth', 'calorie-planner:lang', 'calorie-planner:theme', 'calorie-planner:accent', 'calorie-planner:accentHex'].forEach(function(k){ var v = SS.getItem(k); if (v != null) LS.setItem(k, v); });
  LS.setItem(P + 'keep', '1'); try { if (DB) DB.close(); } catch(e){} await dropDb(W.db); tabsSave(tabs().filter(function(x){ return x !== W.id; })); SS.clear(); location.replace(W.home); };

/* ----- left alone, or closed ----- */
var lastSeen = 0; function here(){ var t = Date.now(); if (t - lastSeen > 20000) { lastSeen = t; try { SS.setItem(P + 'seen', String(t)); } catch(e){} } }
['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function(k){ window.addEventListener(k, here, {passive:true, capture:true}); });
W.idleFor = function(){ return Date.now() - (+SS.getItem(P + 'seen') || Date.now()); };
setInterval(function(){ if (!W.keep && !W.frozen && hasSession(SS) && W.idleFor() > IDLE) { if (W.onIdle) W.onIdle(); else W.wipe('idle', true); } }, 15000);
window.addEventListener('pagehide', function(){ if (!W.keep && !W.frozen) try { SS.setItem(P + 'left', String(Date.now())); } catch(e){} });
window.addEventListener('pageshow', function(e){ if (!e.persisted) return; var t = +SS.getItem(P + 'left') || 0; if (!W.keep && t && Date.now() - t > AWAY && hasSession(SS)) W.wipe('closed', true); else SS.removeItem(P + 'left'); });

/* ----- one tab at a time ----- */
function lock(steal){ return new Promise(function(res){ if (!navigator.locks) return res(true); var got = false;
    navigator.locks.request('portioned-web:' + W.db, steal ? {steal:true} : {ifAvailable:true}, function(l){ if (!l) { res(false); return; } got = true; res(true); return new Promise(function(){}); })
      .catch(function(){ if (got) { W.frozen = true; location.reload(); } else res(false); }); }); }   /* another tab took over: this one lets go of the log */
async function sweep(){ var a = tabs(), held = null; try { held = new Set((await navigator.locks.query()).held.map(function(l){ return l.name; })); } catch(e){}
  if (held) for (var i = 0; i < a.length; i++) if (a[i] !== W.id && !held.has('portioned-web:portioned-t-' + a[i])) { await dropDb('portioned-t-' + a[i]); a[i] = ''; }
  a = a.filter(Boolean); if (!W.keep && a.indexOf(W.id) < 0) a.push(W.id); tabsSave(a); }

/* ----- the language, then the app ----- */
window.PORTIONED_LANGS = [["es", "Español"], ["fr", "Français"], ["de", "Deutsch"], ["pt-BR", "Português (Brasil)"], ["it", "Italiano"], ["ca", "Català"], ["nl", "Nederlands"], ["da", "Dansk"], ["nb", "Norsk bokmål"], ["sv", "Svenska"], ["fi", "Suomi"], ["pl", "Polski"], ["cs", "Čeština"], ["sk", "Slovenčina"], ["sl", "Slovenščina"], ["hr", "Hrvatski"], ["hu", "Magyar"], ["lt", "Lietuvių"], ["el", "Ελληνικά"], ["bg", "Български"], ["ro", "Română"], ["ru", "Русский"], ["uk", "Українська"], ["kk", "Қазақ тілі"], ["tr", "Türkçe"], ["ar", "العربية"], ["ar-EG", "العربية المصرية"], ["he", "עברית"], ["fa", "فارسی"], ["hi", "हिन्दी"], ["mr", "मराठी"], ["gu", "ગુજરાતી"], ["pa", "ਪੰਜਾਬੀ"], ["bn", "বাংলা"], ["or", "ଓଡ଼ିଆ"], ["ta", "தமிழ்"], ["te", "తెలుగు"], ["kn", "ಕನ್ನಡ"], ["ml", "മലയാളം"], ["ur", "اردو"], ["zh-Hans", "简体中文"], ["zh-Hant", "繁體中文"], ["ja", "日本語"], ["ko", "한국어"], ["id", "Bahasa Indonesia"], ["ms", "Bahasa Melayu"], ["vi", "Tiếng Việt"], ["th", "ไทย"], ["fil", "Filipino"], ["sw", "Kiswahili"]];
var LK = {}; window.PORTIONED_LANGS.forEach(function(l){ LK[l[0]] = 1; });
var I18N_HAS = function(k){ return k !== 'en' && !!LK[k]; };
function langAuto(){
  const prefs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || 'en'];
  const ALIAS = {pt:'pt-BR', no:'nb', nn:'nb', iw:'he', in:'id', tl:'fil', zsm:'ms'};   /* v192: Norwegian is nb */
  for (const raw of prefs){ const t = String(raw || '').toLowerCase(), b = t.split('-')[0];
    if (b === 'en') return 'en';
    if (b === 'zh') { const k = /hant|-tw|-hk|-mo/.test(t) ? 'zh-Hant' : 'zh-Hans'; if (I18N_HAS(k)) return k; continue; }
    /* v167: Arabic set to Egypt, or Egyptian Arabic itself, gets Egyptian Arabic */
    if ((b === 'ar' && /^ar-eg\b/.test(t)) || b === 'arz') { if (I18N_HAS('ar-EG')) return 'ar-EG'; }
    const k = ALIAS[b] || b; if (I18N_HAS(k)) return k; }
  return 'en';
}

function langNow(){ var v = ''; try { v = ST.getItem('calorie-planner:lang') || ''; } catch(e){} return v === 'en' || I18N_HAS(v) ? v : langAuto(); }
function data(id, txt){ var s = document.createElement('script'); s.type = 'application/json'; s.id = id; s.textContent = txt; document.body.appendChild(s); }
function text(u){ return fetch(u, {credentials:'omit'}).then(function(r){ if (!r.ok) throw new Error('http ' + r.status); return r.text(); }); }
(async function(){
  var lg = langNow(), rtl = {ar:1, 'ar-EG':1, he:1, fa:1, ur:1};
  try { var w = await Promise.all([text(FILES.words)].concat(lg === 'en' ? [] : [text(FILES.keys), text(FILES.lang[lg])]));
    data('food-words', w[0]); if (lg !== 'en') { data('i18n-keys', w[1]); data('i18n-' + lg, w[2]); document.documentElement.lang = lg; document.documentElement.dir = rtl[lg] ? 'rtl' : 'ltr';
      var ks = JSON.parse(w[1]), t = JSON.parse(w[2]).t; WORDS = {}; ks.forEach(function(k, i){ if (t[i]) WORDS[k] = t[i]; }); }
  } catch(e){ say('Portioned couldn’t load', 'Check your connection, then try again.', 'Try again', function(){ location.reload(); }); return; }
  if (!(await lock(false))) { say('Portioned is open in another tab', 'Use it there, or use it here instead.', 'Use it here', async function(){ this.disabled = true; await lock(true); await new Promise(function(r){ setTimeout(r, 700); }); start(); }); return; }
  start();
})();
async function start(){ try { await sweep(); } catch(e){} var s = document.createElement('script'); s.src = FILES.app; s.onerror = function(){ say('Portioned couldn’t load', 'Check your connection, then try again.', 'Try again', function(){ location.reload(); }); }; document.body.appendChild(s); }
W.started = function(){ var b = document.getElementById('w30s'); if (b) b.remove(); };
})();
