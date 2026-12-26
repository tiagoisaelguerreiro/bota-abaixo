// Estado, sons, desenhos e ecrãs comuns. Os jogos estão em jogos.js.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const acaso = n => Math.floor(Math.random() * n);
const um = a => a[acaso(a.length)];
const entre = (a, b) => a + Math.random() * (b - a);
const baralha = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = acaso(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- estado ---------- */
const CORES = ['#ffd23f', '#5fd0ee', '#ff8fb0', '#a6dc5c', '#c7a2f5', '#ff9d5c', '#7fe0c0', '#f2a0e0', '#ffc09a', '#9db8ff', '#e3e06a', '#ff7f73'];
const MAX = 12;
let S = { gente: [], modo: 'shots', som: true, rondas: 0, vez: {}, rec: {}, prox: 0 };
const zeros = () => ({ goles: 0, shots: 0, sem: 0, dados: 0, castigos: 0 });
const maiuscula = s => s.charAt(0).toLocaleUpperCase('pt') + s.slice(1);
// Dados guardados de outra visita. O que vier estragado é ignorado, para a página abrir sempre.
try {
  const g = JSON.parse(localStorage.getItem('bota-abaixo')), obj = o => o && typeof o === 'object' ? o : {};
  if (g && Array.isArray(g.gente)) {
    S = { ...S, ...g, vez: obj(g.vez), rec: obj(g.rec), rondas: +g.rondas || 0, prox: +g.prox || 0, modo: g.modo === 'goles' ? 'goles' : 'shots' };
    S.gente = g.gente.filter(p => p && typeof p.nome === 'string' && p.nome.trim()).map(({ log, agua, ...p }) => ({ cor: CORES[0], ...zeros(), ...p, nome: maiuscula(p.nome) }));
  }
} catch { }
const lista = a => a.length > 1 ? `${a.slice(0, -1).join(', ')} e ${a.at(-1)}` : a[0];
const guarda = () => { try { localStorage.setItem('bota-abaixo', JSON.stringify(S)); } catch { } };
const outros = p => S.gente.filter(q => q !== p);

/* ---------- doses ----------
   nível 1 = castigo pequeno, 2 = grande; goles fixa um número certo de goles. */
function dose(p, nivel, goles) {
  const shot = S.modo === 'shots' && nivel === 2;
  return { shot, n: shot ? 1 : goles ? goles : S.modo === 'shots' ? 2 : nivel === 2 ? 3 : 1, sem: !!p.semAlcool };
}
const medida = d => (d.shot ? '1 shot' : d.n === 1 ? '1 gole' : d.n + ' goles') + (d.sem ? ' sem álcool' : '');
const medidaNivel = (n, goles) => medida(dose({}, n, goles));
// s = -1 desfaz. Quem joga sem álcool tem uma conta à parte.
function regista(p, d, s = 1) {
  if (d.sem) p.sem += s; else p[d.shot ? 'shots' : 'goles'] += s * d.n;
  guarda();
}

/* ---------- som ---------- */
let ac;
const audio = () => { if (!S.som) return null; try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume().catch(() => { }); return ac; } catch { return null; } };
function tom(f, dur = .12, tipo = 'triangle', vol = .2, ate = f, espera = 0) {
  const a = audio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + espera;
  o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, ate), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur);
}
function ruido(dur = .3, f = 1200, vol = .3) {
  const a = audio(); if (!a) return;
  const b = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = a.createBufferSource(), q = a.createBiquadFilter(), g = a.createGain();
  s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; g.gain.value = vol;
  s.connect(q).connect(g).connect(a.destination); s.start();
}
const sons = {
  toque: () => tom(420, .07, 'triangle', .15, 560),
  gole: () => [0, .14, .28].forEach((e, i) => tom(260 - i * 30, .11, 'sine', .35, 120, e)),
  pop: () => { tom(700, .12, 'square', .2, 90); ruido(.9, 2600, .5); },
  bom: () => [523, 659, 784].forEach((f, i) => tom(f, .16, 'triangle', .2, f, i * .09)),
  mau: () => { tom(220, .5, 'sawtooth', .16, 70); ruido(.25, 500, .3); },
  coracao: () => { tom(80, .12, 'sine', .5, 50); tom(75, .12, 'sine', .4, 45, .18); },
};
const treme = p => { try { navigator.vibrate?.(p); } catch { } };

/* ---------- desenhos ---------- */
let uid = 0;
const olho = (x, y = 84, r = 7) => `<g class="pisca" style="animation-delay:-${(uid * 1.3) % 5}s"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + 1}" cy="${y + 1}" r="${r * .55}" fill="#2b0610"/></g>`;
const traco = (d, w = 4, c = '#2b0610') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const CARAS = {
  normal: () => olho(48) + olho(72) + traco('M52 100Q60 107 68 100'),
  medo: () => olho(47, 82, 9) + olho(73, 82, 9) + traco('M48 103q4-5 8 0t8 0 8 0') + '<path d="M88 66q7 10 0 14q-7-4 0-14" fill="#bdeefc"/>',
  cima: () => `<circle cx="48" cy="83" r="8" fill="#fff"/><circle cx="72" cy="83" r="8" fill="#fff"/><circle cx="49" cy="78" r="4" fill="#2b0610"/><circle cx="71" cy="78" r="4" fill="#2b0610"/><circle cx="60" cy="101" r="5" fill="#2b0610"/>`,
  venda: () => `<path d="M24 73L96 73L94 90L26 90Z" fill="#fff6f0"/><path d="M95 74l17-6-4 11 7 8-20 0z" fill="#e8d5cc"/>` + traco('M46 101Q60 114 74 101'),
  tanga: () => olho(46) + traco('M66 84Q72 79 79 84') + `<path d="M58 87L104 80Q109 84 104 89L58 97Z" fill="#ffb98f"/><path d="M58 92L104 85.500Q108 86 104 89L58 97Z" fill="#e08a5a"/>` + traco('M46 106Q56 113 68 105'),
  mau: () => olho(47, 86) + olho(73, 86) + traco('M37 73L54 80M83 73L66 80', 5) + `<path d="M46 99Q60 116 74 99Z" fill="#2b0610"/><path d="M50 101l4 6 4-6zM62 101l4 6 4-6z" fill="#fff"/>`,
  duro: () => traco('M40 84H55M65 84H80', 6) + traco('M53 102H70') + traco('M69 102l14 5', 3, '#ffe08a'),
  chefe: () => olho(47, 80) + olho(73, 80) + `<path d="M60 94Q48 86 38 97Q50 105 60 98Q70 105 82 97Q72 86 60 94Z" fill="#2b0610"/>`,
  forca: () => traco('M38 74L54 82M82 74L66 82', 5) + olho(47, 88, 6) + olho(73, 88, 6) + `<rect x="46" y="99" width="28" height="11" rx="4" fill="#fff" stroke="#2b0610" stroke-width="3"/><path d="M55 99V110M65 99V110" stroke="#2b0610" stroke-width="2"/>`,
  vesgo: () => `<circle cx="47" cy="83" r="9" fill="#fff"/><circle cx="73" cy="83" r="9" fill="#fff"/><circle cx="52" cy="80" r="4" fill="#2b0610"/><circle cx="68" cy="80" r="4" fill="#2b0610"/>` + traco('M52 104Q60 98 68 104'),
  cores: () => `<circle cx="45" cy="83" r="13" fill="#fff"/><circle cx="75" cy="83" r="13" fill="#fff"/><circle cx="45" cy="83" r="8" fill="#ffd23f"/><circle cx="75" cy="83" r="8" fill="#ff5a4a"/><circle cx="45" cy="83" r="3.5" fill="#2b0610"/><circle cx="75" cy="83" r="3.5" fill="#2b0610"/>` + traco('M50 106q5-5 10 0t10 0'),
  rico: () => olho(47) + olho(73) + `<circle cx="73" cy="84" r="12" fill="none" stroke="#ffd23f" stroke-width="3.500"/>` + traco('M84 90Q90 104 86 116', 2, '#ffd23f') + traco('M50 104Q60 109 68 101'),
  feliz: () => olho(47, 82, 8) + olho(73, 82, 8) + `<path d="M46 96H74Q72 112 60 112Q48 112 46 96Z" fill="#2b0610"/><path d="M52 106Q60 101 68 106Q64 112 60 112Q55 112 52 106Z" fill="#ff8f9d"/>`,
  bruxo: () => olho(47, 85, 8) + olho(73, 85, 8) + traco('M36 74Q46 68 55 76M84 74Q74 68 65 76') + traco('M48 101Q60 111 72 99'),
};
const PROPS = {
  eletrico: ['', `<path d="M60-8V2M46-6H74" stroke="#2b0610" stroke-width="3"/><path d="M24 2H96Q100 2 100 8V30H20V8Q20 2 24 2Z" fill="#ffd23f"/><path d="M78 2H96Q100 2 100 8V30H78Z" fill="#dba51a"/><path d="M27 8H42V20H27ZM46 8H61V20H46ZM65 8H80V20H65ZM84 8H95V20H84Z" fill="#bdeefc"/><path d="M20 23H100V27H20Z" fill="#fff6f0"/><circle cx="38" cy="32" r="5" fill="#2b0610"/><circle cx="82" cy="32" r="5" fill="#2b0610"/>`],
  derby: ['', `<path d="M26 30Q26 0 60 0Q94 0 94 30Z" fill="#1fa7d0"/><path d="M60 0Q94 0 94 30H72Q74 8 60 0Z" fill="#14799a"/><path d="M48 2Q40 14 42 30H56Q56 12 60 0Z" fill="#fff6f0"/><path d="M84 26Q112 24 118 34Q100 36 84 32Z" fill="#2b0610"/><circle cx="60" cy="0" r="4" fill="#ffd23f"/>`],
  cartola: [`<g stroke="#2b0610" stroke-width="2"><rect x="88" y="8" width="30" height="44" rx="5" fill="#fff" transform="rotate(20 103 30)"/></g><path d="M106 22l6 9-9 8-5-10z" fill="#c8152f"/>`, `<path d="M36-6H84L80 24H40Z" fill="#2b0610"/><path d="M39 14H81L80 24H40Z" fill="#ffd23f"/><path d="M20 24H100V31H20Z" fill="#2b0610"/>`],
  bracos: [`<path d="M20 82Q-2 80 0 58Q0 48 8 46M100 82Q122 80 120 58Q120 48 112 46" fill="none" stroke="#ffc9a3" stroke-width="13" stroke-linecap="round"/><circle cx="9" cy="44" r="10" fill="#ffc9a3"/><circle cx="111" cy="44" r="10" fill="#e79d70"/>`, `<path d="M20 58H100L99 68H21Z" fill="#c8152f"/>`],
  pavio: ['', `<path d="M60 30Q58 12 72 8Q82 5 84-2" fill="none" stroke="#2b0610" stroke-width="5" stroke-linecap="round"/><path d="M86-12L90-3L99-5L93 3L99 11L89 8L84 16L82 6L73 4L81-1Z" fill="#ffd23f" transform="translate(0 2) scale(1 .85)"/><path d="M46 24H74V36H46Z" fill="#2b0610"/>`],
  mosca: ['', `<g transform="translate(60 14)"><ellipse cx="-13" cy="-7" rx="13" ry="7" fill="#dff4fb" stroke="#2b0610" stroke-width="2" transform="rotate(24 -13 -7)"/><ellipse cx="13" cy="-7" rx="13" ry="7" fill="#dff4fb" stroke="#2b0610" stroke-width="2" transform="rotate(-24 13 -7)"/><ellipse cy="3" rx="10" ry="12" fill="#2b0610"/><circle cx="-5" cy="11" r="4.500" fill="#e8321f"/><circle cx="5" cy="11" r="4.500" fill="#e8321f"/></g>`],
  pilha: ['', `<g stroke="#fff" stroke-width="3" stroke-linejoin="round"><path d="M36 12H84L80 28H40Z" fill="#ff4f82"/><path d="M42-6H78L75 10H45Z" fill="#ffd23f"/></g>`],
  coroa: ['', `<path d="M26 30L20 2L42 16L60-6L78 16L100 2L94 30Z" fill="#ffd23f"/><path d="M78 16L100 2L94 30H72Z" fill="#dba51a"/><circle cx="60" cy="20" r="5" fill="#c8152f"/><circle cx="40" cy="23" r="3.500" fill="#1fa7d0"/><circle cx="80" cy="23" r="3.500" fill="#1fa7d0"/>`],
  rolha: ['', `<path d="M46 30L48 8H72L74 30Z" fill="#d9a066"/><path d="M62 30L63 8H72L74 30Z" fill="#b87d45"/><path d="M43 1H77V10H43Z" fill="#e8b57c"/><circle cx="26" cy="16" r="4" fill="#fff"/><circle cx="94" cy="10" r="5" fill="#fff"/><circle cx="99" cy="25" r="3" fill="#fff"/>`],
  dedos: ['', `<path d="M50-6H76V24Q76 38 63 38Q50 38 50 24Z" fill="#ffc9a3"/><path d="M66-6H76V24Q76 38 63 38Q70 34 66 20Z" fill="#e79d70"/><path d="M55 20Q63 14 70 20V29Q63 36 55 29Z" fill="#fff0e6"/>`],
  piri: ['', `<path d="M74 34Q100 34 100 4Q112 32 88 44Q76 48 74 34Z" fill="#e8321f"/><path d="M88 44Q110 34 100 4Q114 34 88 44Z" fill="#a8160c"/><path d="M70 38Q72 28 82 32L78 44Z" fill="#6aa51e"/>`],
  duelo: ['', `<path d="M4 30Q60 46 116 30Q104 22 88 24L82 2Q60 10 38 2L32 24Q16 22 4 30Z" fill="#8a4a1f"/><path d="M116 30Q104 22 88 24L82 2Q72 6 64 6L68 38Q96 37 116 30Z" fill="#6b3513"/><path d="M33 20Q60 29 87 20L88 26Q60 35 32 26Z" fill="#ffd23f"/>`],
  chefe: ['', `<path d="M60 120L42 110V132ZM60 120L78 110V132Z" fill="#c8152f"/><circle cx="60" cy="121" r="5" fill="#8c1030"/>`],
  baralho: [`<g stroke="#2b0610" stroke-width="2"><rect x="4" y="4" width="34" height="48" rx="5" fill="#fff" transform="rotate(-24 20 28)"/><rect x="80" y="4" width="34" height="48" rx="5" fill="#ffd23f" transform="rotate(22 97 28)"/></g><path d="M18 16l6 9-4 10-8-8z" fill="#c8152f"/>`,
    `<path d="M30 34Q20 14 32 2Q34 20 46 30ZM90 34Q100 14 88 2Q86 20 74 30Z" fill="#e8321f"/>`],
};
// Copo de shot com cara. nivel 0..1
function copo({ cor = '#e8321f', cara = 'normal', prop, nivel = .8, cls = '' } = {}) {
  const id = 'c' + (++uid), [tras, frente] = PROPS[prop] || ['', ''];
  return `<svg class="${cls}" viewBox="-4 -8 128 156" aria-hidden="true"><defs><clipPath id="${id}"><path d="M21 34H99L89 124H31Z"/></clipPath></defs>
  <ellipse cx="66" cy="143" rx="46" ry="5" fill="#2b061055"/>${tras}
  <path d="M14 28H106L92 144H28Z" fill="#ffffff66"/>
  <g clip-path="url(#${id})"><g class="liq" style="transform:translateY(${(1 - nivel) * 90}px)"><rect x="10" y="34" width="100" height="100" fill="${cor}"/><path d="M76 34H110V134H70Z" fill="#2b061026"/><rect x="10" y="34" width="100" height="6" fill="#ffffff80"/></g></g>
  <path d="M31 124H89L87 144H28Z" fill="#ffffffa6"/><path d="M66 124H89L92 144H64Z" fill="#ffffff66"/>
  <path d="M24 40L31 116" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/>
  <path d="M14 28H106L92 144H28Z" fill="none" stroke="#fff" stroke-width="3.500" stroke-linejoin="round"/>
  ${cara ? CARAS[cara]() : ''}${frente}</svg>`;
}
const ICO = {
  voltar: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  conta: '<svg viewBox="0 0 24 24"><path d="M5 3l2.300 2L9.600 3 12 5l2.400-2 2.300 2L19 3v18l-2.300-2-2.300 2L12 19l-2.400 2-2.300-2L5 21zM9 10h6M9 14h6"/></svg>',
  som: () => `<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/>${S.som ? '<path d="M16.500 9q2 3 0 6M19 6.500q4 5.500 0 11"/>' : '<path d="M17 9.500l5 5M22 9.500l-5 5"/>'}</svg>`,
};
const btSom = () => `<button class="ico" data-ir="som" aria-label="Som" aria-pressed="${S.som}">${ICO.som()}</button>`;
const chip = (p, extra = '') => `<button class="chip" data-p="${S.gente.indexOf(p)}" style="--c:${p.cor}"><i>${esc([...p.nome][0].toUpperCase())}</i>${esc(p.nome)}${extra}</button>`;

/* ---------- motor de ecrãs ---------- */
let fim = [], jogo = null, ocupado = false, travado = 0;
// Ignora toques durante uns instantes, para um toque a dobrar não carregar no que aparece a seguir.
const trava = ms => { travado = Math.max(travado, performance.now() + ms); };
['pointerdown', 'click'].forEach(t => app.addEventListener(t, e => {
  if (performance.now() < travado && !e.target.closest('.topo')) { e.stopPropagation(); e.preventDefault(); }
}, true));
// Mantém o ecrã do telemóvel aceso enquanto se joga.
let vigia = null;
async function acorda() {
  if (vigia || document.visibilityState !== 'visible') return;
  vigia = true;
  try { vigia = await navigator.wakeLock.request('screen'); vigia.addEventListener('release', () => { vigia = null; }); } catch { vigia = null; }
}
document.addEventListener('click', acorda); document.addEventListener('visibilitychange', acorda);
const limpa = () => { const f = fim; fim = []; f.forEach(x => x()); };
const depois = (f, ms) => { const t = setTimeout(f, ms); fim.push(() => clearTimeout(t)); };
function ciclo(f) {
  let on = true, a = performance.now();
  const k = t => { if (!on) return; const dt = Math.min(.1, Math.max(0, (t - a) / 1000)); a = t; f(dt); requestAnimationFrame(k); };
  requestAnimationFrame(k);
  const pára = () => { on = false; };
  fim.push(pára); return pára;
}
function ecra(html, { nivel = 13, cls = 'cena' } = {}) {
  limpa(); if (cls) trava(400);
  document.body.className = jogo ? 'jogo' : 'bar';
  const r = document.documentElement.style;
  r.setProperty('--campo', jogo ? jogo.campo : 'var(--parede)');
  r.setProperty('--licor', jogo ? jogo.cor : '#a30d24');
  r.setProperty('--texto', jogo ? 'var(--tinta)' : 'var(--branco)');
  r.setProperty('--nivel', nivel + '%');
  $('meta[name=theme-color]').content = jogo ? jogo.campo : '#c8152f';
  app.innerHTML = (jogo ? `<header class="topo"><button class="ico" data-ir="bar" aria-label="Voltar ao bar">${ICO.voltar}</button><b>${jogo.nome}</b>${btSom()}</header>` : '') + (cls ? `<section class="${cls}">${html}</section>` : html);
  scrollTo(0, 0); app.focus({ preventScroll: true });
}
// O licor sobe, tapa tudo, e o ecrã seguinte aparece quando desce.
function inunda(f, cor = jogo?.cor || '#a30d24') {
  if (ocupado) return;
  if (calmo) return f();
  ocupado = true; limpa();
  const o = $('#onda'); o.style.visibility = 'visible'; o.style.setProperty('--cor', cor); ruido(.35, 700, .12);
  let feito = false;
  const meio = () => {
    if (feito) return; feito = true;
    ocupado = false; f();
    o.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(115%)' }], { duration: 420, easing: 'cubic-bezier(.5,0,.8,.6)' }).onfinish = () => { if (!ocupado) o.style.visibility = ''; };
  };
  o.animate([{ transform: 'translateY(115%)' }, { transform: 'translateY(0)' }], { duration: 300, easing: 'cubic-bezier(.2,.7,.4,1)' });
  setTimeout(meio, 290);
}
// Botão de premir e largar: rato, dedo ou barra de espaço.
function segura(el, ini, larga) {
  let on = false;
  const a = e => { if (on || el.disabled) return; on = true; e.preventDefault(); el.classList.add('on'); ini(); };
  const b = e => { if (!on) return; on = false; el.classList.remove('on'); larga(e); };
  el.addEventListener('pointerdown', e => { try { el.setPointerCapture(e.pointerId); } catch { } a(e); });
  ['pointerup', 'pointercancel', 'blur'].forEach(t => el.addEventListener(t, b));
  el.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) a(e); } });
  el.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') b(e); });
}
const carrega = (s, f) => $(s, app).addEventListener('click', () => { sons.toque(); f(); });
function passa(p, texto, f) {
  ecra(`<div class="boneco entra">${copo(jogo)}</div><h1>Passa o telemóvel a ${esc(p.nome)}</h1><p>${texto}</p><button class="b g" id="eu">Já o tenho</button>`);
  carrega('#eu', f);
}
// Quem faz de protagonista roda pela mesa.
function rodaVez(id) { const n = S.vez[id] ?? acaso(S.gente.length); S.vez[id] = n + 1; guarda(); return S.gente[n % S.gente.length]; }

/* ---------- mesa, bar, conta ---------- */
let aviso = '';
function mesa() {
  jogo = null;
  const ok = S.gente.length >= 2;
  ecra(`<div class="mesa"><div class="linha">${JOGOS.map(copo).join('')}</div>
  <h1>Bota Abaixo</h1><p>Dezasseis jogos de shots para jogar com um só telemóvel. Quem joga hoje?</p>
  <form id="novo"><input id="nome" maxlength="14" autocomplete="off" enterkeyhint="done" aria-label="Nome do jogador" placeholder="Nome ou alcunha"><button class="b lim">Juntar</button></form>
  <p class="aviso" role="status">${esc(aviso)}</p>
  <div class="papel">${S.gente.length ? `<ul>${S.gente.map((p, i) => `<li style="--c:${p.cor}"><i></i><b>${esc(p.nome)}</b><button data-sem="${i}" aria-pressed="${!!p.semAlcool}">${p.semAlcool ? 'Sem álcool' : 'Com álcool'}</button><button data-tira="${i}" aria-label="Tirar ${esc(p.nome)}">Tirar</button></li>`).join('')}</ul><p class="dica">Quem não bebe álcool toca em “Com álcool” para mudar. Joga na mesma, com outra bebida.</p>` : '<p>A mesa está vazia. Junta pelo menos duas pessoas.</p>'}
  <div class="duas"><button data-modo="shots" aria-pressed="${S.modo === 'shots'}"><b>Com shots</b>Castigo pequeno: 2 goles. Castigo grande: 1 shot.</button><button data-modo="goles" aria-pressed="${S.modo === 'goles'}"><b>Só goles</b>Castigo pequeno: 1 gole. Castigo grande: 3 goles.</button></div></div>
  <button class="b lim" id="abre" ${ok ? '' : 'disabled'}>${ok ? 'Temos todos 18 ou mais, abre o bar' : S.gente.length ? 'Falta mais uma pessoa' : 'Junta duas pessoas para abrir'}</button></div>`, { cls: '' });
  const campo = $('#nome');
  const junta = () => {
    const nome = maiuscula(campo.value.trim().replace(/\s+/g, ' '));
    aviso = !nome ? 'Escreve um nome primeiro.' : S.gente.length >= MAX ? `A mesa leva no máximo ${MAX} pessoas.`
      : S.gente.some(p => p.nome.toLowerCase() === nome.toLowerCase()) ? 'Esse nome já está na mesa.' : '';
    if (aviso) return false;
    S.gente.push({ nome, cor: CORES[S.prox++ % CORES.length], semAlcool: false, ...zeros() }); guarda(); sons.toque(); return true;
  };
  // Redesenha sem perder a posição nem o nome que estava a ser escrito.
  const refaz = nome => { const y = scrollY; mesa(); scrollTo(0, y); $('#nome').value = nome; };
  $('#novo').addEventListener('submit', e => { e.preventDefault(); const v = campo.value; refaz(junta() ? '' : v); $('#nome').focus({ preventScroll: true }); });
  const muda = f => { f(); aviso = ''; guarda(); sons.toque(); refaz(campo.value); };
  $$('[data-sem]').forEach(b => b.onclick = () => muda(() => { const p = S.gente[b.dataset.sem]; p.semAlcool = !p.semAlcool; }));
  $$('[data-tira]').forEach(b => { let desde = 0; b.onclick = () => {
    // Quem já tem conta só sai com um segundo toque.
    if (consumo(S.gente[b.dataset.tira]) !== 'ainda nada') {
      if (!desde) { desde = performance.now() || 1; b.textContent = 'Tirar mesmo?'; return; }
      if (performance.now() - desde < 500) return;
    }
    muda(() => S.gente.splice(b.dataset.tira, 1));
  }; });
  $$('[data-modo]').forEach(b => b.onclick = () => muda(() => { S.modo = b.dataset.modo; }));
  $('#abre').onclick = () => {
    if (campo.value.trim() && !junta()) return refaz(campo.value);
    sons.bom(); inunda(bar);
  };
}

function bar() {
  jogo = null; camp = null;
  ecra(`<header class="topo largo"><h1 class="marca">Bota Abaixo</h1>${btSom()}<button class="ico" data-ir="conta" aria-label="Ver a conta">${ICO.conta}</button></header>
  <div class="abre">
  <div class="fila">${S.gente.map(p => `<span class="chip" style="--c:${p.cor}"><i>${esc([...p.nome][0].toUpperCase())}</i>${esc(p.nome)}</span>`).join('')}<button class="b peq" data-ir="mesa">Mudar jogadores</button></div>
  <div><button class="b lim" data-ir="sorte">Jogo à sorte</button> <button class="b cla" data-ir="camp">Campeonato</button></div></div>
  ${GRUPOS.map(g => `<section class="zona"><h2>${g}</h2><nav class="prat" aria-label="${g}">${JOGOS.filter(j => j.grupo === g).map(j => `<button data-jogo="${j.id}">${copo(j)}<span><b>${j.nome}</b>${j.frase}</span></button>`).join('')}</nav></section>`).join('')}
  <footer class="pe"><p>Ninguém é obrigado a beber: há sempre um desafio em alternativa. Se beberes, não conduzas.</p></footer>`, { cls: '' });
}

function entra(j) {
  jogo = j;
  ecra(`<div class="boneco entra">${copo(j)}</div><h1>${j.nome}</h1><ol class="papel regras">${j.como.map(x => `<li>${x.replace('{pequeno}', medidaNivel(1)).replace('{grande}', medidaNivel(2))}</li>`).join('')}</ol>${camp ? '<p><b>No campeonato é diferente: o último da prova bebe só 1 gole e ninguém escolhe quem bebe.</b></p>' : ''}<button class="b g" id="siga">Começar</button>`);
  carrega('#siga', j.joga);
}
// Passa por todos os jogos antes de repetir algum.
let saco = [];
const sorte = () => {
  camp = null; saco = saco.filter(x => x !== jogo); if (!saco.length) saco = baralha(JOGOS.filter(x => x !== jogo));
  const j = saco.pop(); inunda(() => entra(j), j.cor);
};

function titulos() {
  const t = new Map(S.gente.map(p => [p, []]));
  const maior = (f, nome) => { const m = Math.max(0, ...S.gente.map(f)); const g = S.gente.filter(p => f(p) === m); if (m > 0 && g.length < S.gente.length) g.forEach(p => t.get(p).push(nome)); };
  maior(p => p.shots * 4 + p.goles, 'Esponja da noite');
  maior(p => p.dados, 'Mão pesada'); maior(p => p.castigos, 'Sem medo de nada');
  if (S.rondas > 3) S.gente.filter(p => !p.shots && !p.goles).forEach(p => t.get(p).push('Alma santa'));
  return t;
}
const consumo = p => [[p.shots, 'shot', 'shots'], [p.goles, 'gole', 'goles'], [p.sem, 'bebida sem álcool', 'bebidas sem álcool'], [p.castigos, 'desafio cumprido', 'desafios cumpridos'], [p.dados, 'vez a mandar beber', 'vezes a mandar beber']]
  .filter(x => x[0]).map(([n, s, pl]) => `${n} ${n === 1 ? s : pl}`).join(', ') || 'ainda nada';
function conta() {
  jogo = null;
  const t = titulos();
  ecra(`<header class="topo"><button class="ico" data-ir="bar" aria-label="Voltar ao bar">${ICO.voltar}</button><span class="marca"></span></header>
  <div class="talao"><h1>A conta</h1><p style="text-align:center">${S.rondas} ${S.rondas === 1 ? 'ronda jogada' : 'rondas jogadas'}</p>
  <dl>${S.gente.map(p => `<dt>${esc(p.nome)}</dt><dd>${consumo(p)}${t.get(p).length ? `<br><b>${t.get(p).join(', ')}</b>` : ''}</dd>`).join('')}</dl></div>
  <div class="fila meio" style="margin-top:20px"><button class="b lim" id="copia">Copiar para o grupo</button><button class="b" id="fecha">Começar noite nova</button></div>
  <p class="aviso" role="status" style="text-align:center;margin-top:14px"></p>`, { cls: '' });
  $('#copia').onclick = async () => {
    const txt = `Bota Abaixo, ${S.rondas} ${S.rondas === 1 ? 'ronda' : 'rondas'}\n` + S.gente.map(p => `${p.nome}: ${consumo(p)}${t.get(p).length ? ` (${t.get(p).join(', ')})` : ''}`).join('\n');
    try { await navigator.clipboard.writeText(txt); $('.aviso').textContent = 'Copiado. Cola no grupo.'; } catch { $('.aviso').textContent = 'O browser não deixou copiar. Faz captura de ecrã.'; }
  };
  let certo = 0;
  $('#fecha').onclick = () => {
    const bt = $('#fecha');
    if (!certo) { certo = performance.now() || 1; bt.textContent = 'Pôr a conta a zero? Toca outra vez'; depois(() => { certo = 0; bt.textContent = 'Começar noite nova'; }, 4000); return; }
    if (performance.now() - certo < 700) return;
    S.gente.forEach(p => Object.assign(p, zeros())); S.rondas = 0; guarda(); sons.bom(); conta();
  };
}

/* ---------- fim de ronda ---------- */
let desafios = [];
function novoDesafio(p) {
  if (!desafios.length) desafios = baralha(DESAFIOS);
  const [t, s] = desafios.pop(), outro = um(outros(p));
  return [t.replace(/\{b\}/g, () => esc(outro.nome)), s];
}
const poeDesafio = (r, trocas) => Object.assign(r, { des: novoDesafio(r.p), trocas, corre: false });
// Desenha quem bebe em .bebe, com os botões de beber, trocar por desafio e cumprir.
// r: { p, d: dose, ok: texto quando está tratado, des: desafio, resta/corre: relógio do desafio, solta: pode ser anulado }
const falta1 = r => `Faltam ${Math.max(0, Math.ceil(r.resta))} s. Recomeçar`;
function pintaLinhas(linhas, pinta) {
  trava(300); const av = $('.rodape .aviso'); if (av) av.textContent = '';
  const porBeber = linhas.filter(r => !r.ok && !r.des);
  $('.bebe').innerHTML = linhas.map((r, i) => {
    if (r.ok) return `<div class="feito"><p><b>${esc(r.p.nome)}</b>${r.ok}</p>${r.solta ? `${r.bebeu ? `<button class="b peq cla fio" data-u="${i}">Trocar por desafio</button>` : ''}<button class="b peq cla fio" data-e="${i}">Enganei-me</button>` : ''}</div>`;
    if (r.des) return `<div class="desafio"><p><b>${esc(r.p.nome)}, cumpre</b>${r.des[0]}</p>${r.des[1] ? `<button class="b peq lim" data-s="${i}">${r.corre ? falta1(r) : `Ligar o relógio: ${r.des[1]} s`}</button>` : ''}<button class="b peq" data-c="${i}">Cumpriu</button>${r.trocas ? `<button class="b peq cla fio" data-t="${i}">Outro desafio (só uma vez)</button>` : ''}${r.d ? `<button class="b peq cla fio" data-b="${i}">Desiste e bebe ${medida(r.d)}</button>` : ''}<small>A mesa decide se valeu.${/ronda/.test(r.des[0]) ? ' Uma ronda é um jogo do princípio ao fim. No Baralho, são cinco cartas.' : ''}</small></div>`;
    return `<div><p><b>${esc(r.p.nome)}</b>${medida(r.d)}</p><button class="b peq" data-b="${i}">Bebeu</button><button class="b peq cla fio" data-k="${i}">Trocar por desafio</button></div>`;
  }).join('') + (porBeber.length > 2 ? '<button class="b lim" id="todos">Beberam todos</button>' : '');
  const liga = (nome, f) => $$(`.bebe [data-${nome}]`).forEach(b => b.onclick = () => { f(linhas[b.dataset[nome]]); pinta(); });
  const bebe = r => { regista(r.p, r.d); Object.assign(r, { ok: `Já bebeu ${medida(r.d)}.`, bebeu: true }); };
  liga('b', r => { bebe(r); sons.gole(); treme(40); });
  liga('k', r => { poeDesafio(r, 1); sons.toque(); });
  liga('t', r => { poeDesafio(r, 0); sons.toque(); });
  liga('c', r => { r.p.castigos++; guarda(); r.ok = 'Desafio cumprido. Respeito!'; r.cumpriu = true; sons.bom(); });
  liga('u', r => { regista(r.p, r.d, -1); r.ok = r.bebeu = null; poeDesafio(r, 1); sons.toque(); });
  liga('e', r => { if (r.bebeu) regista(r.p, r.d, -1); if (r.cumpriu) { r.p.castigos--; guarda(); } linhas.splice(linhas.indexOf(r), 1); sons.toque(); });
  if ($('#todos')) $('#todos').onclick = () => { porBeber.forEach(bebe); sons.gole(); treme(40); pinta(); };
  // O relógio continua de onde ia quando a lista é redesenhada.
  $$('.bebe [data-s]').forEach(b => {
    const r = linhas[b.dataset.s];
    const conta = () => {
      let ult = 0; r.corre = true;
      const stop = ciclo(dt => {
        if (!b.isConnected) return stop();
        r.resta -= dt; const s = Math.ceil(r.resta); if (s !== ult) { ult = s; b.textContent = falta1(r); if (s < 6) tom(600, .06); }
        if (r.resta <= 0) { stop(); r.corre = false; b.textContent = 'Acabou o tempo! Repetir'; sons.bom(); treme([100, 60, 200]); }
      });
    };
    // Tocar a meio volta ao início, para quem falhou e tem de recomeçar.
    b.onclick = () => { r.resta = r.des[1]; b.textContent = falta1(r); if (!r.corre) conta(); };
    if (r.corre) conta();
  });
}
const rodape = botoes => `<div class="rodape"><p class="aviso" role="status"></p><div class="fila meio">${botoes}</div></div>`;
// Se ainda faltar registar alguém, o primeiro toque avisa e o segundo segue.
const semFaltas = (linhas, manda, f) => () => {
  const nomes = [...new Set(linhas.filter(r => !r.ok).map(r => r.p.nome))], av = $('.rodape .aviso'), m = manda();
  const t = nomes.length > 3 ? `Falta marcar se ${nomes.length} pessoas já beberam ou cumpriram o desafio. Toca outra vez para seguir na mesma.` : nomes.length ? `Falta marcar se ${lista(nomes)} já ${nomes.length > 1 ? 'beberam ou cumpriram' : 'bebeu ou cumpriu'} o desafio. Toca outra vez para seguir na mesma.`
    : m ? `${m.p.nome} ainda tem de escolher quem bebe. Toca outra vez para seguir na mesma.` : '';
  sons.toque();
  if (t && av.textContent !== t) { av.textContent = t; trava(500); return; }
  f();
};
// desafia: pessoa que, além de beber, tem de cumprir um desafio
// bebem: [{p, l, g}] (g = número certo de goles)   manda: {p, l} ou uma lista deles (essa pessoa escolhe quem bebe)
// desforra: volta a jogar com o mesmo par
function resultado({ h, x = '', bebem = [], manda, desafia, desforra, extra = '' }) {
  S.rondas++; guarda();
  const linhas = bebem.map(b => ({ p: b.p, d: dose(b.p, b.l, b.g) }));
  if (desafia) linhas.push(poeDesafio({ p: desafia }, 1));
  const fila = [].concat(manda || []); let falta = fila.shift();
  const de = jogo.joga, par = desforra && S.gente.length > 2;
  ecra(`<h1 class="entra">${h}</h1>${x ? `<p>${x}</p>` : ''}${extra}<div class="bebe"></div><div id="manda"></div>
  ${rodape(`${desforra ? '<button class="b" id="desforra">Desforra</button>' : ''}${!desforra || par ? `<button class="b${par ? ' cla' : ''}" id="outra">${par ? 'Outro par' : 'Outra ronda'}</button>` : ''}<button class="b lim" id="muda">Jogo à sorte</button>`)}`, { nivel: 24 });
  function pinta() {
    pintaLinhas(linhas, pinta);
    $('#manda').innerHTML = falta ? `<div class="papel"><p style="margin-bottom:10px"><b>${esc(falta.p.nome)}</b> escolhe quem bebe ${medidaNivel(falta.l, falta.g)}:</p><div class="fila meio">${outros(falta.p).map(q => chip(q)).join('')}</div></div>` : '';
    $$('#manda [data-p]').forEach(b => b.onclick = () => { const q = S.gente[b.dataset.p]; falta.p.dados++; guarda(); linhas.push({ p: q, d: dose(q, falta.l, falta.g) }); falta = fila.shift(); sons.bom(); pinta(); });
  }
  pinta();
  const segue = f => semFaltas(linhas, () => falta, f);
  if ($('#outra')) $('#outra').onclick = segue(de === campeonato ? campeonato : () => inunda(de));
  if (desforra) $('#desforra').onclick = segue(() => inunda(desforra));
  $('#muda').onclick = segue(sorte);
}

/* ---------- competição ---------- */
let camp = null;
// Uma pessoa de cada vez joga e faz pontos. joga(p, acaba) chama acaba(valor).
function turnos({ joga, fmt, dica, ...regras }) {
  const ordem = baralha(S.gente), res = []; let i = 0;
  const comeca = () => joga(ordem[i], v => {
    const p = ordem[i++], prox = ordem[i]; res.push({ p, v });
    ecra(`<div class="boneco entra">${copo(jogo)}</div><h1>${nomeDe(p)}: ${fmt(v)}</h1><button class="b g" id="segue" disabled>${prox ? `Sou ${nomeDe(prox)}, começar` : 'Ver a classificação'}</button>`);
    // Pausa curta, para ninguém carregar sem querer com o embalo do jogo.
    depois(() => { $('#segue').disabled = false; }, 800);
    carrega('#segue', prox ? comeca : () => classifica({ res, fmt, ...regras }));
  });
  const rec = S.rec[jogo.id];
  ecra(`<div class="boneco">${copo(jogo)}</div><h1>Começa ${nomeDe(ordem[0])}</h1><p>${dica}</p>${rec ? `<p><b>Recorde da casa: ${fmt(rec.v)}, de ${esc(rec.nome)}</b></p>` : ''}<button class="b g" id="segue">Começar</button>`);
  carrega('#segue', comeca);
}
// menor: ganha o valor mais baixo. recorde: guarda o melhor de sempre. premio: condição para mandar beber.
function classifica({ res, fmt, menor = false, recorde = false, premio = () => true, teto }) {
  res.sort((a, b) => menor ? a.v - b.v : b.v - a.v);
  const bom = res[0].v, mau = res.at(-1).v, igual = bom === mau, caem = res.filter(r => r.v === mau), reis = res.filter(r => r.v === bom);
  const max = teto || Math.max(1, ...res.map(r => r.v)), rec = S.rec[jogo.id]; let nota = '';
  if (recorde && bom > 0 && (!rec || (menor ? bom < rec.v : bom > rec.v))) { S.rec[jogo.id] = { v: bom, nome: reis[0].p.nome }; guarda(); nota = 'Novo recorde da casa!'; sons.bom(); }
  const tabela = `<div class="liga">${res.map(r => `<div><span>${nomeDe(r.p)}</span><i style="width:${Math.max(0, Math.min(100, r.v / max * 100))}%"></i><em>${fmt(r.v, true)}</em></div>`).join('')}</div>`;
  if (camp) return prova(res, tabela, nota);
  if (!igual && reis.length > 1 && premio(bom)) nota += (nota ? ' ' : '') + 'Empate no topo, ninguém manda beber.';
  resultado({
    h: igual ? 'Empate total, bebem todos' : `Em último: ${lista(caem.map(r => nomeDe(r.p)))}`, x: nota, extra: tabela,
    bebem: caem.map(r => ({ p: r.p, l: igual ? 1 : 2 })), manda: !igual && reis.length === 1 && premio(bom) ? { p: reis[0].p, l: 1 } : null,
  });
}
// Mesas grandes jogam menos provas, para não haver esperas.
const nProvas = () => S.gente.length > 6 ? 2 : S.gente.length > 4 ? 3 : 4;
function campeonato() {
  camp = { provas: baralha(JOGOS.filter(j => j.pontua)).slice(0, nProvas()), i: 0, pts: new Map(S.gente.map(p => [p, 0])) };
  inunda(() => entra(camp.provas[0]), camp.provas[0].cor);
}
// Cada pessoa ganha um ponto por cada adversário que ficou atrás.
function prova(res, tabela, nota) {
  res.forEach(r => camp.pts.set(r.p, camp.pts.get(r.p) + res.filter(o => res.indexOf(o) > res.indexOf(r) && o.v !== r.v).length));
  const geral = [...camp.pts].sort((a, b) => b[1] - a[1]), n = ++camp.i, prox = camp.provas[n], topo = Math.max(1, geral[0][1]);
  const quadro = `<div class="liga">${geral.map(([p, v]) => `<div><span>${nomeDe(p)}</span><i style="width:${v / topo * 100}%"></i><em>${v} ${v === 1 ? 'ponto' : 'pontos'}</em></div>`).join('')}</div>`;
  if (prox) {
    const linhas = res.filter(r => r.v === res.at(-1).v).map(r => ({ p: r.p, d: dose(r.p, 1, 1) })), pinta = () => pintaLinhas(linhas, pinta);
    ecra(`<h1>Prova ${n} de ${camp.provas.length}</h1>${nota ? `<p><b>${nota}</b></p>` : ''}${tabela}<div class="bebe"></div><h2>Classificação geral</h2>${quadro}${rodape(`<button class="b" id="segue">A seguir: ${prox.nome}</button>`)}`);
    pinta(); $('#segue').onclick = semFaltas(linhas, () => null, () => inunda(() => entra(prox), prox.cor));
    return;
  }
  camp = null; jogo = CAMP; sons.bom();
  const alto = geral[0][1], baixo = geral.at(-1)[1], reis = geral.filter(g => g[1] === alto), fim = geral.filter(g => g[1] === baixo);
  resultado({
    h: alto === baixo ? 'Campeonato empatado' : `${lista(reis.map(g => nomeDe(g[0])))} ${reis.length > 1 ? 'ganham' : 'ganha'} o campeonato`, x: alto === baixo ? 'Bebem todos, em paz.' : 'Quem ganhou escolhe quem bebe. O último lugar também bebe.',
    extra: `<h2>Última prova</h2>${nota ? `<p><b>${nota}</b></p>` : ''}${tabela}<h2>Classificação final</h2>${quadro}`, bebem: fim.map(g => ({ p: g[0], l: alto === baixo ? 1 : 2 })), manda: alto === baixo ? null : reis.map(g => ({ p: g[0], l: 1 })),
  });
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-ir],[data-jogo]'); if (!b || ocupado) return;
  const { ir, jogo: id } = b.dataset;
  if (id) { sons.toque(); const j = JOGOS.find(x => x.id === id); return inunda(() => entra(j), j.cor); }
  if (ir === 'som') { S.som = !S.som; guarda(); $$('[data-ir=som]').forEach(x => { x.innerHTML = ICO.som(); x.setAttribute('aria-pressed', S.som); }); return sons.toque(); }
  sons.toque();
  if (ir === 'bar' && (camp || $('.carta'))) {
    // Campeonato ou baralho a meio: só sai com um segundo toque.
    const t = $('.topo b'), nome = t.textContent, desde = t.dataset.sai;
    if (!desde) { t.dataset.sai = performance.now(); t.textContent = 'Sair? Toca outra vez'; setTimeout(() => { delete t.dataset.sai; t.textContent = nome; }, 3000); return; }
    if (performance.now() - desde < 500) return;
  }
  if (ir === 'bar') jogo ? inunda(bar) : bar();
  if (ir === 'mesa') mesa();
  if (ir === 'conta') conta();
  if (ir === 'sorte') sorte();
  if (ir === 'camp') inunda(() => entra(CAMP), CAMP.cor);
});
