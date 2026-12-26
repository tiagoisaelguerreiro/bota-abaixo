// Jogos de competição: Braço de Ferro, Batata Quente, Mosca na Sopa, Olhos Trocados e Torre de Copos.

/* ---------- Braço de Ferro ---------- */
function jogaBraco() {
  escolhePar(([a, b], desforra) => {
    let pos = 50, vivo = false, t = 0;
    ecra(`<div class="ferro"><i></i><button aria-label="${nomeDe(a)}"><strong>3</strong><span>${nomeDe(a)}</span></button><button aria-label="${nomeDe(b)}"><strong>3</strong><span>${nomeDe(b)}</span></button></div>`, { cls: 'tudo', nivel: 0 });
    const lados = $$('.ferro button'), i = $('.ferro i'), diz = (x, y = x) => [x, y].forEach((s, k) => { $('strong', lados[k]).textContent = s; });
    const conta = n => {
      if (n) { diz(n); tom(440, .1); return depois(() => conta(n - 1), 700); }
      vivo = true; diz('Toca!'); tom(880, .25, 'square', .15); ciclo(dt => { t += dt; });
    };
    const toca = k => {
      if (!vivo) return;
      // Passados uns segundos cada toque vale mais, para ninguém ficar preso no empate.
      pos += (k ? -1 : 1) * (1.6 + t * .12); i.style.height = pos + '%'; tom(200 + Math.abs(pos - 50) * 9, .04, 'triangle', .12); treme(6);
      if (pos > 8 && pos < 92) return;
      vivo = false; const [v, d] = pos > 50 ? [a, b] : [b, a]; i.style.height = pos > 50 ? '100%' : '0%'; pos > 50 ? diz('Ganhaste!', 'Perdeste') : diz('Perdeste', 'Ganhaste!'); sons.bom(); treme([60, 40, 160]);
      depois(() => resultado({ h: `${nomeDe(v)} ganhou o braço de ferro`, x: `${nomeDe(d)} aguentou ${Math.max(1, Math.round(t))} ${Math.round(t) > 1 ? 'segundos' : 'segundo'}. ${t > 6 ? 'Como deu luta, bebe menos.' : 'Perdeu depressa, leva o castigo grande.'}`, bebem: [t > 6 ? { p: d, l: 1, g: 2 } : { p: d, l: 2 }], desforra }), 1500);
    };
    lados.forEach((l, k) => l.addEventListener('pointerdown', e => { e.preventDefault(); toca(k); }));
    const tecla = e => { const k = ['a', 'l'].indexOf(e.key.toLowerCase()); if (k >= 0 && !e.repeat) toca(k); };
    addEventListener('keydown', tecla); conta(3); fim.push(() => removeEventListener('keydown', tecla));
  });
}

/* ---------- Batata Quente ---------- */
let categorias = [];
function jogaBatata() {
  const ordem = baralha(S.gente); let vez = 0, tema;
  const novo = () => {
    if (!categorias.length) categorias = baralha(CATEGORIAS); tema = categorias.pop();
    ecra(`<p>O tema é</p><h1>${tema[0]}</h1><p>Por exemplo: ${tema[1]}.</p><div class="boneco">${copo(jogo)}</div><p>Começa ${nomeDe(ordem[0])}. Diz uma palavra do tema, carrega no botão e passa o telemóvel. Não vale repetir.</p><button class="b g" id="ja">Começar</button><button class="b cla" id="outro">Outro tema</button>`);
    carrega('#ja', arde); carrega('#outro', novo);
  };
  function arde() {
    const total = entre(16, 24 + ordem.length * 4); let t = 0, tic = 0, n = 0;
    ecra(`<p>${tema[0]}</p><h1 id="quem" role="status"></h1><div class="boneco batata">${copo(jogo)}</div><button class="b g" id="disse"></button><p id="ditas"></p>`, { nivel: 12 });
    const bt = $('#disse'), pinta = () => { $('#quem').textContent = `Fala, ${ordem[vez].nome}!`; bt.textContent = `Já disse, passa a ${ordem[(vez + 1) % ordem.length].nome}`; $('#ditas').textContent = n ? `${n} ${n === 1 ? 'palavra dita' : 'palavras ditas'}` : ''; };
    pinta();
    bt.onclick = () => { if (bt.disabled) return; n++; vez = (vez + 1) % ordem.length; sons.toque(); pinta(); bt.disabled = true; depois(() => { bt.disabled = false; }, 600); };
    ciclo(dt => {
      t += dt; tic -= dt; const f = t / total;
      if (tic < 0) { tom(700, .04, 'square', .1); $('.batata').style.transform = `rotate(${(Math.random() - .5) * (6 + f * 20)}deg) scale(${1 + f * .15})`; tic = .75 - f * .55; }
      if (t >= total) {
        limpa(); bt.disabled = true; sons.pop(); treme([100, 40, 250]); $('#quem').textContent = 'Pum!'; document.documentElement.style.setProperty('--nivel', '75%');
        const p = ordem[vez]; depois(() => resultado({ h: `Rebentou nas mãos de ${nomeDe(p)}`, x: n ? `Disseram ${n} ${n === 1 ? 'palavra' : 'palavras'} antes de rebentar.` : 'Ninguém chegou a dizer uma palavra.', bebem: [{ p, l: 2 }] }), 1300);
      }
    });
  }
  novo();
}

/* ---------- Mosca na Sopa ---------- */
const MOSCA = '<svg viewBox="0 0 60 60" aria-hidden="true"><ellipse cx="17" cy="22" rx="15" ry="9" fill="#dff4fb" stroke="#2b0610" stroke-width="2" transform="rotate(25 17 22)"/><ellipse cx="43" cy="22" rx="15" ry="9" fill="#dff4fb" stroke="#2b0610" stroke-width="2" transform="rotate(-25 43 22)"/><ellipse cx="30" cy="34" rx="12" ry="15" fill="#2b0610"/><circle cx="23" cy="46" r="6" fill="#e8321f"/><circle cx="37" cy="46" r="6" fill="#e8321f"/></svg>';
const VESPA = '<svg viewBox="0 0 60 60" aria-hidden="true"><ellipse cx="17" cy="22" rx="15" ry="8" fill="#fff" stroke="#2b0610" stroke-width="2" transform="rotate(25 17 22)"/><ellipse cx="43" cy="22" rx="15" ry="8" fill="#fff" stroke="#2b0610" stroke-width="2" transform="rotate(-25 43 22)"/><path d="M30 2L36 16H24Z" fill="#2b0610"/><ellipse cx="30" cy="32" rx="13" ry="19" fill="#ffd23f" stroke="#2b0610" stroke-width="3"/><path d="M18 26H42M18 35H42" stroke="#2b0610" stroke-width="6"/><circle cx="25" cy="45" r="3" fill="#2b0610"/><circle cx="35" cy="45" r="3" fill="#2b0610"/></svg>';
function jogaMosca() {
  const DUR = 15;
  turnos({
    dica: `Tens ${DUR} segundos. Toca nas moscas pretas: valem 1 ponto. Não toques nas vespas amarelas: tiram 2.`, fmt: (v, c) => c ? String(v) : `${v} ${v === 1 ? 'ponto' : 'pontos'}`, recorde: true,
    joga: (p, acaba) => {
      let t = DUR, pts = 0, prox = 0, n = 0;
      ecra(`<div class="fila meio"><h2>${nomeDe(p)}</h2><h2 id="pts">0</h2></div><div class="tempo"><i></i></div><div class="sopa"></div>`, { nivel: 6 });
      const sopa = $('.sopa'), barra = $('.tempo i');
      const nasce = () => {
        const v = n++ % 4 === 3, b = document.createElement('button'); b.className = 'bicho'; b.innerHTML = v ? VESPA : MOSCA; b.setAttribute('aria-label', v ? 'Vespa' : 'Mosca');
        b.style.cssText = `left:${entre(14, 86)}%;top:${entre(10, 90)}%;--r:${acaso(360)}deg`; sopa.append(b);
        b.addEventListener('pointerdown', e => {
          e.preventDefault(); if (b.dataset.m) return; b.dataset.m = 1; pts = Math.max(0, pts + (v ? -2 : 1)); $('#pts').textContent = pts; b.classList.add('morto');
          v ? sons.mau() : (tom(180, .08, 'square', .2, 70), ruido(.06, 900, .4)); treme(v ? 120 : 15); depois(() => b.remove(), 140);
        });
        depois(() => b.dataset.m || b.remove(), v ? 1300 : 1000);
      };
      ciclo(dt => {
        t -= dt; prox -= dt; barra.style.transform = `scaleX(${Math.max(0, t / DUR)})`;
        if (prox <= 0 && t > .5) { nasce(); prox = .28 + t / DUR * .25; }
        if (t <= 0) { limpa(); sons.bom(); acaba(pts); }
      });
    },
  });
}

/* ---------- Olhos Trocados ---------- */
const TINTAS = [['Vermelho', '#ff6a5a'], ['Azul', '#6ab4ff'], ['Verde', '#62d862'], ['Amarelo', '#ffd23f']];
function jogaOlhos() {
  const DUR = 20;
  turnos({
    dica: `Tens ${DUR} segundos. Umas vezes tocas na cor das letras, outras vezes na palavra escrita. A ordem está em cima e vai mudando.`, fmt: (v, c) => c ? String(v) : `${v} ${v === 1 ? 'ponto' : 'pontos'}`, recorde: true,
    joga: (p, acaba) => {
      let t = DUR, pts = 0, n = 0, pal, tin, modo, preso = false;
      ecra(`<div class="fila meio"><h2>${nomeDe(p)}</h2><h2 id="pts">0</h2></div><div class="tempo"><i></i></div><p id="ordem" role="status"></p><div class="letreiro"></div><div class="tintas">${TINTAS.map(([nm, c], i) => `<button data-t="${i}" style="--c:${c}">${nm}</button>`).join('')}</div>`);
      const nova = () => {
        const ant = `${pal}${tin}`; do { pal = acaso(4); tin = acaso(4); } while (pal === tin || `${pal}${tin}` === ant);
        const m = Math.floor(n / 4) % 2 ? 'palavra' : 'cor';
        if (m !== modo) { modo = m; $('#ordem').innerHTML = m === 'cor' ? 'Toca na <b>cor das letras</b>' : 'Toca na <b>palavra escrita</b>'; $('#ordem').className = 'ordem ' + m; if (n) tom(660, .15, 'square', .12); }
        const l = $('.letreiro'); l.textContent = TINTAS[pal][0]; l.style.color = TINTAS[tin][1];
      };
      nova();
      $$('[data-t]').forEach(b => b.addEventListener('pointerdown', e => {
        e.preventDefault(); if (preso) return; const ok = +b.dataset.t === (modo === 'cor' ? tin : pal), l = $('.letreiro');
        pts = Math.max(0, pts + (ok ? 1 : -1)); $('#pts').textContent = pts; n++;
        if (ok) { tom(520 + pts * 12, .07); return nova(); }
        sons.mau(); treme(120); preso = true; l.classList.add('treme'); depois(() => { preso = false; l.classList.remove('treme'); nova(); }, 500);
      }));
      const barra = $('.tempo i');
      ciclo(dt => { t -= dt; barra.style.transform = `scaleX(${Math.max(0, t / DUR)})`; if (t <= 0) { limpa(); sons.bom(); acaba(pts); } });
    },
  });
}

/* ---------- Torre de Copos ---------- */
function jogaTorre() {
  const ALT = 34;
  turnos({
    dica: 'Toca no ecrã para largar o bloco em cima da torre. O que ficar de fora cai, e o bloco seguinte é mais estreito. Se falhares a torre, acabou.', fmt: (v, c) => c ? String(v) : `${v} ${v === 1 ? 'bloco' : 'blocos'}`, recorde: true,
    joga: (p, acaba) => {
      let base = { x: 25, w: 50 }, n = 0, x = 0, dir = 1, morto = false;
      ecra(`<div class="fila meio"><h2>${nomeDe(p)}</h2><h2 id="pts">0</h2></div><button class="torre" aria-label="Largar o bloco"><div></div></button>`, { nivel: 5 });
      const area = $('.torre'), pilha = $('.torre div');
      const bloco = (x, w, y, c) => { const i = document.createElement('i'); i.style.cssText = `left:${x}%;width:${w}%;bottom:${y * ALT}px;--c:${c}`; pilha.append(i); return i; };
      bloco(base.x, base.w, 0, '#2b0610'); let vivo = bloco(0, base.w, 1, CORES[0]);
      const larga = () => {
        if (morto) return;
        const de = Math.max(x, base.x), ate = Math.min(x + base.w, base.x + base.w); let w = ate - de;
        if (w <= 0) { morto = true; vivo.classList.add('cai'); sons.mau(); treme([80, 40, 160]); return depois(() => acaba(n), 1000); }
        let nx = de;
        if (base.w - w < 1.8) { nx = base.x; w = base.w; tom(784, .2, 'triangle', .25); tom(1047, .25, 'triangle', .2, 1047, .08); }
        else { const f = bloco(x < base.x ? x : ate, base.w - w, n + 1, CORES[n % CORES.length]); f.classList.add('cai'); depois(() => f.remove(), 800); tom(260 + n * 14, .1, 'triangle', .25); treme(20); }
        vivo.style.left = nx + '%'; vivo.style.width = w + '%'; base = { x: nx, w }; n++; $('#pts').textContent = n;
        const sobe = Math.max(0, (n + 4) * ALT - area.clientHeight * .7); pilha.style.transform = `translateY(${sobe}px)`;
        dir = n % 2 ? -1 : 1; x = dir > 0 ? 0 : 100 - w; vivo = bloco(x, w, n + 1, CORES[n % CORES.length]);
      };
      area.addEventListener('pointerdown', e => { e.preventDefault(); larga(); });
      area.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); larga(); } });
      ciclo(dt => { if (morto) return; x += dir * dt * (48 + n * 3.5); if (x <= 0) { x = 0; dir = 1; } if (x >= 100 - base.w) { x = 100 - base.w; dir = -1; } vivo.style.left = x + '%'; });
    },
  });
}
