// Jogos de mesa e a lista de todos os jogos (JOGOS). Cada um tem o desenho (cor, cara, prop), as regras e joga().
const nomeDe = p => esc(p.nome);

/* ---------- A Rolha ---------- */
const garrafa = () => `<svg class="garrafa" viewBox="0 0 160 330" aria-hidden="true"><ellipse cx="84" cy="322" rx="66" ry="7" fill="#2b061044"/>
<g class="rolha"><path d="M66 44L68 14H94L96 44Z" fill="#d9a066"/><path d="M84 44L85 14H94L96 44Z" fill="#b87d45"/><path d="M62 4H100V17H62Z" fill="#e8b57c"/></g>
<path d="M62 38H98V104Q98 126 122 146Q140 162 140 188V304Q140 322 122 322H38Q20 322 20 304V188Q20 162 38 146Q62 126 62 104Z" fill="#2f7d3a"/>
<path d="M84 38H98V104Q98 126 122 146Q140 162 140 188V304Q140 322 122 322H96Q112 300 112 270V190Q112 160 96 142Q84 128 84 104Z" fill="#1f5a2b"/>
<path d="M58 38H102V92Q80 102 58 92Z" fill="#ffd23f"/><path d="M84 38H102V92Q94 96 84 97Z" fill="#dba51a"/>
<path d="M20 200H140V288H20Z" fill="#fff6f0"/><path d="M112 200H140V288H112Z" fill="#ecd6cb"/><path d="M34 178V192" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>
<g transform="translate(20 150)">${CARAS.medo()}</g></svg>`;
function jogaRolha() {
  const ordem = baralha(S.gente), pts = new Map(ordem.map(p => [p, 0]));
  const limite = entre(3, 6 + ordem.length * 2);
  let press = 0, vez = 0, turno = 0, pára, bolha = 0;
  ecra(`<p id="quem" role="status"></p>${garrafa()}<button class="b g segura" id="bomba">Segura para agitar</button><div class="fila meio pontos" id="pts"></div>`, { nivel: 14 });
  const g = $('.garrafa'), bt = $('#bomba');
  const pinta = () => {
    $('#quem').innerHTML = `<b style="font:400 30px/1.1 var(--titulo)">${turno ? `Passa a ${nomeDe(ordem[vez])}` : `Começa ${nomeDe(ordem[vez])}`}</b>`;
    $('#pts').innerHTML = ordem.map(p => `<span class="chip" style="--c:${p.cor}"><i>${Math.floor(pts.get(p))}</i>${nomeDe(p)}</span>`).join('');
  };
  pinta();
  segura(bt, () => {
    const p = ordem[vez]; bt.textContent = 'Larga para passar'; turno = 0;
    pára = ciclo(dt => {
      press += dt; turno += dt; bolha -= dt; pts.set(p, pts.get(p) + dt * 10);
      const f = Math.min(1, press / 14);
      g.style.transform = `rotate(${(Math.random() - .5) * (5 + f * 22)}deg) translateY(${(Math.random() - .5) * 8}px)`;
      $('#pts').children[vez].firstChild.textContent = Math.floor(pts.get(p));
      if (bolha < 0) { tom(200 + press * 45 + acaso(60), .06, 'sine', .22, 500 + press * 60); treme(12); bolha = .16 - f * .09; }
      if (press >= limite) rebenta(p);
    });
  }, () => {
    if (press >= limite) return;
    pára?.(); g.style.transform = ''; bt.textContent = 'Segura para agitar';
    if (turno < .6) { $('#quem').textContent = 'Isso não foi nada. Agita a sério!'; return; }
    vez = (vez + 1) % ordem.length; pinta();
  });
  function rebenta(p) {
    limpa(); bt.disabled = true; g.style.transform = ''; $('.rolha').classList.add('vai');
    $('#quem').innerHTML = '<b style="font:400 44px/1 var(--titulo)">Pum!</b>';
    document.documentElement.style.setProperty('--nivel', '78%'); sons.pop(); treme([80, 40, 200]);
    const rico = ordem.filter(q => q !== p).sort((a, b) => pts.get(b) - pts.get(a))[0];
    depois(() => resultado({
      h: `Rebentou na mão de ${nomeDe(p)}`, bebem: [{ p, l: 2 }],
      x: pts.get(rico) ? `${nomeDe(rico)} foi quem mais arriscou sem rebentar: ${Math.floor(pts.get(rico))} pontos.` : 'Rebentou antes de mais alguém arriscar.',
      manda: pts.get(rico) ? { p: rico, l: 1 } : null,
    }), 1300);
  }
}

/* ---------- Dedos na Mesa ---------- */
function jogaDedos() {
  ecra(`<div class="dedos"><div role="status"><h2>Todos com um dedo aqui</h2><p>No telemóvel, segurem. Com rato, um clique por pessoa.</p></div></div>`, { nivel: 8 });
  const area = $('.dedos'), msg = $('.dedos div'), d = new Map(); let fase = 'espera', temp, n = 0;
  const poe = (id, e) => {
    const r = area.getBoundingClientRect(), i = d.get(id) || document.createElement('i');
    i.style.left = e.clientX - r.left + 'px'; i.style.top = e.clientY - r.top + 'px';
    if (!d.has(id)) { i.style.setProperty('--c', CORES[n++ % CORES.length]); area.append(i); d.set(id, i); tom(300 + d.size * 70, .1); treme(15); }
  };
  const arma = () => {
    clearTimeout(temp);
    msg.innerHTML = d.size > 1 ? `<h2>${d.size} dedos. Quietos…</h2>` : '<h2>Falta mais gente</h2><p>São precisos pelo menos dois dedos.</p>';
    if (d.size > 1) { temp = setTimeout(gira, 2200); fim.push(() => clearTimeout(temp)); }
  };
  area.addEventListener('pointerdown', e => {
    if (fase !== 'espera') return; e.preventDefault();
    try { if (e.pointerType !== 'mouse') area.setPointerCapture(e.pointerId); } catch { }
    poe(e.pointerType === 'mouse' ? 'm' + n : e.pointerId, e); arma();
  });
  area.addEventListener('pointermove', e => { if (d.has(e.pointerId) && fase !== 'fim') poe(e.pointerId, e); });
  const sai = e => {
    if (!d.has(e.pointerId)) return;
    if (fase === 'gira') return escolhe(e.pointerId, true);
    if (fase === 'espera') { d.get(e.pointerId).remove(); d.delete(e.pointerId); arma(); }
  };
  area.addEventListener('pointerup', sai);
  area.addEventListener('pointercancel', e => {
    if (fase === 'fim' || !d.has(e.pointerId)) return;
    d.forEach(i => i.remove()); d.clear(); clearTimeout(temp); fase = 'espera';
    msg.innerHTML = '<h2>O telemóvel largou os dedos</h2><p>Alguns só aceitam cinco ao mesmo tempo. Tentem outra vez.</p>';
  });
  area.addEventListener('contextmenu', e => e.preventDefault());
  function gira() {
    fase = 'gira'; msg.innerHTML = '<h2>Quem levantar, perde</h2>';
    const ids = [...d.keys()], alvo = acaso(ids.length), voltas = ids.length * Math.ceil(12 / ids.length) + alvo; let k = 0;
    const passo = () => {
      if (fase !== 'gira') return;
      ids.forEach((id, i) => d.get(id).classList.toggle('luz', i === k % ids.length)); tom(380 + (k % ids.length) * 60, .06, 'square', .08); treme(8);
      if (k++ === voltas) return depois(() => fase === 'gira' && escolhe(ids[alvo]), 350);
      depois(passo, 70 + (k / voltas) ** 3 * 330);
    };
    passo();
  }
  function escolhe(id, fugiu) {
    fase = 'fim'; sons.mau(); treme([60, 40, 160]);
    d.forEach((i, k) => i.className = k === id ? 'eleito' : 'fora');
    const sina = fugiu ? 'bebe' : um(['bebe', 'bebe', 'bebe', 'manda', 'manda', 'par', 'salvo']);
    const txt = { bebe: fugiu ? 'Fugiu, bebe!' : 'Este dedo bebe', manda: 'Este dedo manda beber', par: 'Este dedo arrasta alguém', salvo: 'Este dedo safou-se, bebem os outros' }[sina];
    area.classList.add('fim'); msg.innerHTML = `<h2>${txt}</h2>`;
    // Os nomes só aparecem depois de toda a gente ver o dedo escolhido, porque encolhem a área.
    depois(() => {
      area.insertAdjacentHTML('afterend', `<p><b>De quem é o dedo?</b></p><div class="fila meio" id="dono">${S.gente.map(p => chip(p)).join('')}</div>`);
    $$('#dono [data-p]').forEach(b => b.onclick = () => {
      const p = S.gente[b.dataset.p], par = um(outros(p));
      resultado({
        bebe: { h: `${nomeDe(p)}, foi o teu dedo`, x: fugiu ? 'Levantar o dedo a meio também conta.' : '', bebem: [{ p, l: 2 }] },
        manda: { h: `${nomeDe(p)} manda`, manda: { p, l: 2 } },
        par: { h: `${nomeDe(p)} leva ${nomeDe(par)}`, x: 'A sorte escolheu a companhia.', bebem: [{ p, l: 1 }, { p: par, l: 1 }] },
        salvo: { h: `${nomeDe(p)} safou-se`, bebem: outros(p).map(q => ({ p: q, l: 1 })) },
      }[sina]);
    });
    }, 1600);
  }
}

/* ---------- Barman Cego ---------- */
function jogaCego() {
  const ordem = baralha(S.gente), res = []; let i = 0;
  const vez = () => {
    const p = ordem[i], meta = entre(.62, .92), vel = entre(.24, .36); let n = 0, pára, osc, ganho, deitou = false;
    // O interior do copo vai de y=34 a y=124 num desenho de 156 de altura que começa em -8.
    const y = 100 * (8 + 124 - meta * 90) / 156;
    ecra(`<h1>${nomeDe(p)} serve</h1><p id="diz" role="status">Enche até à linha. A meio, o pano tapa tudo.${S.som ? '' : ' Liga o som em cima, que ajuda.'}</p>
    <div class="serve">${copo({ ...jogo, cara: null, prop: null, nivel: 0 })}<div class="pano"></div><div class="meta" style="top:${y}%"></div></div>
    <button class="b g segura" id="serve">Segura para servir</button>`, { nivel: 10 });
    const liq = $('.serve .liq'), bt = $('#serve');
    const cala = () => { try { ganho?.gain.setTargetAtTime(.0001, ac.currentTime, .03); osc?.stop(ac.currentTime + .2); } catch { } osc = null; };
    fim.push(cala);
    const acaba = () => {
      if (deitou) return; deitou = true; pára?.(); cala(); bt.disabled = true;
      $('#diz').textContent = 'Tira o pano…';
      depois(() => {
        $('.serve').classList.remove('tapa');
        const erro = n >= 1 ? 100 : Math.round(Math.abs(n - meta) * 100); res.push({ p, erro });
        $('#diz').innerHTML = `<b>${erro === 100 ? 'Entornou tudo!' : erro <= 2 ? 'Perfeito, mão de mestre!' : `Falhou a linha por ${erro}%, ${n > meta ? 'a mais' : 'a menos'}.`}</b>`;
        erro <= 2 ? sons.bom() : erro > 15 ? sons.mau() : sons.toque();
        bt.outerHTML = `<button class="b g" id="segue">${++i < ordem.length ? `Passa a ${nomeDe(ordem[i])}` : 'Ver quem bebe'}</button>`;
        carrega('#segue', i < ordem.length ? vez : acabou);
      }, 700);
    };
    segura(bt, () => {
      if (deitou) return; bt.textContent = 'Larga na linha'; const a = audio();
      if (a) { osc = a.createOscillator(); ganho = a.createGain(); osc.type = 'triangle'; ganho.gain.value = .12; osc.connect(ganho).connect(a.destination); osc.start(); }
      pára = ciclo(dt => {
        n += dt * vel; liq.style.transform = `translateY(${(1 - Math.min(1, n)) * 90}px)`;
        if (osc) osc.frequency.value = 180 + n * 420 + Math.random() * 30;
        if (n > .4) $('.serve').classList.add('tapa');
        if (n >= 1) acaba();
      });
    }, e => {
      if (deitou) return;
      if (n >= .08 && e.type !== 'pointercancel' && e.type !== 'blur') return acaba();
      // Toque curto ou chamada a meio: não conta, serve outra vez.
      pára?.(); cala(); n = 0; liq.style.transform = 'translateY(90px)'; $('.serve').classList.remove('tapa');
      bt.textContent = 'Segura para servir'; $('#diz').textContent = 'Essa não contou. Segura e enche até à linha.';
    });
  };
  const acabou = () => classifica({ res: res.map(r => ({ p: r.p, v: r.erro })), menor: true, teto: 100, premio: v => v <= 3, fmt: v => v === 100 ? 'entornou' : v + '%' });
  vez();
}

/* ---------- Tanga ---------- */
let temas = [];
function jogaTanga() {
  const p = rodaVez('tanga'); let verdade, tema;
  const segredo = () => {
    verdade = Math.random() < .5; if (!temas.length) temas = baralha(TEMAS); tema = temas.pop();
    ecra(`<h1>${nomeDe(p)}, segredo teu</h1><div class="papel segredo" id="seg"><p>Tapa o ecrã e segura no botão para ler.</p></div>
    <button class="b g segura" id="ver">Segura para ver</button><button class="b cla" id="ja" disabled>Já decorei, começa a história</button><button class="b peq cla" id="outro" disabled>Não tenho história, outro tema</button>`);
    segura($('#ver'), () => { $('#seg').innerHTML = `<p>${tema}</p><h2>${verdade ? 'Conta a verdade' : 'Inventa tudo'}</h2>`; $('#ja').disabled = $('#outro').disabled = false; }, () => { $('#seg').innerHTML = '<p>Segredo guardado.</p>'; });
    carrega('#ja', conta1); carrega('#outro', segredo);
  };
  passa(p, 'Só essa pessoa pode ver o próximo ecrã.', segredo);
  function conta1() {
    ecra(`<p>${nomeDe(p)} conta à mesa:</p><h1>${tema}</h1><div class="boneco">${copo(jogo)}</div><div class="tempo"><i></i></div><p>45 segundos. Podem fazer perguntas e desconfiar de tudo.</p><button class="b g" id="vota">Votar já</button>`);
    let t = 45; const barra = $('.tempo i'); let ult = 6;
    ciclo(dt => { t -= dt; barra.style.transform = `scaleX(${Math.max(0, t / 45)})`; if (t < ult - 1 && t > 0) { ult = Math.ceil(t); tom(500, .06); } if (t <= 0) { sons.mau(); vota(); } });
    carrega('#vota', vota);
  }
  function vota() {
    const v = new Map();
    ecra(`<h1>Verdade ou tanga?</h1><p>Cada pessoa vota no que ${nomeDe(p)} contou.</p><div class="votos">${outros(p).map(q => `<div data-v="${S.gente.indexOf(q)}"><b>${nomeDe(q)}</b><button data-x="1" aria-pressed="false">Verdade</button><button data-x="" aria-pressed="false">Tanga</button></div>`).join('')}</div><button class="b g" id="rev" disabled>Revelar</button>`);
    $$('.votos div').forEach(l => $$('button', l).forEach(b => b.onclick = () => {
      v.set(S.gente[l.dataset.v], !!b.dataset.x); $$('button', l).forEach(c => c.setAttribute('aria-pressed', c === b)); sons.toque(); $('#rev').disabled = v.size < outros(p).length;
    }));
    carrega('#rev', () => {
      const cairam = [...v].filter(([, x]) => x !== verdade).map(([q]) => q); cairam.length ? sons.mau() : sons.bom();
      resultado({
        h: verdade ? 'Era tudo verdade' : 'Era tanga!',
        x: !cairam.length ? `Ninguém caiu. ${nomeDe(p)} paga.` : cairam.length === v.size ? `${nomeDe(p)} enganou a mesa toda${v.size > 1 ? ' e ainda manda beber' : ''}.` : 'Quem se enganou, bebe.',
        bebem: cairam.length ? cairam.map(q => ({ p: q, l: 1 })) : [{ p, l: 2 }], manda: cairam.length === v.size && v.size > 1 ? { p, l: 2 } : null,
      });
    });
  }
}

/* ---------- Piri-Piri ---------- */
function jogaPiri() {
  const mau = rodaVez('piri'), vitimas = baralha(outros(mau)), n = vitimas.length + 1; let veneno, i = 0, preso = false;
  const copos = () => `<div class="copos">${Array.from({ length: n }, (_, k) => `<button data-c="${k}" aria-label="Copo ${k + 1}">${copo({ cor: '#ff9d5c', cara: 'normal' })}</button>`).join('')}</div>`;
  passa(mau, 'Vais esconder o piri-piri. A mesa que feche os olhos.', () => {
    ecra(`<h1>Onde vai o piri-piri?</h1><p>Toca no copo que queres armadilhar. Ninguém pode ver.</p>${copos()}`);
    $$('[data-c]').forEach(b => b.onclick = () => { veneno = +b.dataset.c; sons.toque(); mostra(); });
  });
  const vez = () => { $('#quem').innerHTML = `${nomeDe(vitimas[i])} escolhe um copo`; };
  function mostra() {
    ecra(`<h1 id="quem" role="status"></h1><p>${nomeDe(mau)} sabe onde está. Podem interrogar, mas não há obrigação de dizer a verdade.</p>${copos()}`); vez();
    $$('[data-c]').forEach(b => b.onclick = () => {
      if (preso) return; preso = true; b.classList.add('treme'); sons.coracao(); depois(sons.coracao, 550); treme([30, 400, 30]);
      depois(() => {
        preso = false; b.classList.remove('treme'); b.disabled = true;
        const p = vitimas[i];
        if (+b.dataset.c === veneno) {
          b.innerHTML = copo(jogo); b.style.opacity = 1; preso = true; sons.mau(); treme([200, 60, 200]);
          $('#quem').textContent = 'Piri-piri!'; document.documentElement.style.setProperty('--nivel', '60%');
          return depois(() => resultado({ h: `${nomeDe(p)} apanhou o piri-piri`, x: `${nomeDe(mau)} esconde bem e ri-se por último.`, bebem: [{ p, l: 2 }] }), 1200);
        }
        b.innerHTML = copo({ cor: '#ff9d5c', nivel: 0, cara: 'normal' }); sons.bom();
        if (++i < vitimas.length) return vez();
        preso = true; $$('[data-c]')[veneno].innerHTML = copo(jogo); $('#quem').textContent = 'Ninguém o apanhou!';
        depois(() => resultado({ h: `${nomeDe(mau)} bebe o próprio veneno`, x: 'A mesa inteira escapou.', bebem: [{ p: mau, l: 2 }] }), 1600);
      }, 1150);
    });
  }
}

/* ---------- Duelo ---------- */
// Sorteia duas pessoas para jogos de um contra um. par: repete essas duas. evita: não repete esse par.
function escolhePar(luta, par, evita = []) {
  let [a, b] = par || baralha(S.gente);
  while (evita.includes(a) && evita.includes(b)) [a, b] = baralha(S.gente);
  ecra(`<h1>${nomeDe(a)} contra ${nomeDe(b)}</h1><div class="boneco">${copo(jogo)}</div><p>Pousem o telemóvel entre os dois. ${nomeDe(a)} fica com a metade de cima, ${nomeDe(b)} com a de baixo. No computador: teclas A e L.</p><button class="b g" id="ja">Prontos</button>${S.gente.length > 2 ? '<button class="b cla" id="troca">Sortear outros</button>' : ''}`);
  carrega('#ja', () => luta([a, b], () => escolhePar(luta, [a, b]))); if ($('#troca')) carrega('#troca', () => escolhePar(luta, null, [a, b]));
}
function jogaDuelo() {
  escolhePar(([a, b], desforra) => {
    const pts = [0, 0]; let estado, ficha = 0;
    ecra(`<button><strong></strong><span></span></button><button><strong></strong><span></span></button>`, { cls: 'duelo', nivel: 0 });
    const lados = $$('.duelo button'), diz = (x, y = x) => [x, y].forEach((t, i) => $('strong', lados[i]).textContent = t);
    const placar = () => [a, b].forEach((p, i) => $('span', lados[i]).textContent = `${p.nome}: ${pts[i]} de 2`);
    const ronda = () => {
      const f = ++ficha; estado = 'espera'; lados.forEach(l => l.className = ''); diz('…'); placar();
      const truques = baralha(FALSAS).slice(0, acaso(5));
      const segue = () => {
        if (f !== ficha) return;
        if (truques.length) { diz(truques.pop()); tom(330, .05); depois(() => { if (f === ficha) { diz('…'); depois(segue, entre(350, 1200)); } }, entre(550, 900)); }
        else { estado = 'ja'; diz('Bebe!'); tom(880, .1, 'square', .15); treme(30); }
      };
      depois(segue, entre(1100, 2600));
    };
    const toca = i => {
      if (estado !== 'espera' && estado !== 'ja') return;
      const falsa = estado === 'espera', g = falsa ? 1 - i : i; estado = 'fim'; ficha++; pts[g]++;
      lados[g].className = 'sim'; lados[1 - g].className = 'nao'; falsa ? sons.mau() : sons.bom(); treme(60);
      const t = falsa ? ['Boa!', 'Cedo demais'] : ['Boa!', 'Tarde']; g === 0 ? diz(...t) : diz(t[1], t[0]); placar();
      depois(() => pts[g] < 2 ? ronda() : (() => { const [v, d] = g ? [b, a] : [a, b]; resultado({ h: `${nomeDe(v)} ganhou o duelo`, x: `Ficou ${pts[g]} a ${pts[1 - g]}.`, bebem: [{ p: d, l: 2 }], desforra }); })(), 1500);
    };
    lados.forEach((l, i) => l.addEventListener('pointerdown', e => { e.preventDefault(); toca(i); }));
    const tecla = e => { const i = ['a', 'l'].indexOf(e.key.toLowerCase()); if (i >= 0 && !e.repeat) toca(i); };
    addEventListener('keydown', tecla); ronda(); fim.push(() => removeEventListener('keydown', tecla));
  });
}

/* ---------- Ó Chefe! ---------- */
const BEBIDAS = [
  { n: 'Imperial', c: '#ffd23f', f: 262, s: '<path d="M14 18H42V58H14Z" fill="#f7b500"/><path d="M42 26H53V48H42" fill="none" stroke="#2b0610" stroke-width="4"/><path d="M10 20Q8 8 20 10Q28 0 37 9Q48 8 45 22H10Z" fill="#fff" stroke="#2b0610" stroke-width="3"/><path d="M14 22V58H42V22" fill="none" stroke="#2b0610" stroke-width="3"/>' },
  { n: 'Ginja', c: '#ff8f9d', f: 330, s: '<path d="M12 22H48L43 56H17Z" fill="#8c1030" stroke="#2b0610" stroke-width="3"/><circle cx="25" cy="44" r="7" fill="#e8321f"/><circle cx="36" cy="46" r="6" fill="#e8321f"/><path d="M25 38Q28 12 40 8" fill="none" stroke="#2b0610" stroke-width="3"/>' },
  { n: 'Vinho', c: '#d9a0f0', f: 392, s: '<path d="M15 6H45Q50 34 30 36Q10 34 15 6Z" fill="#fff" stroke="#2b0610" stroke-width="3"/><path d="M15 18H45Q44 34 30 34Q16 34 15 18Z" fill="#7a1fa0"/><path d="M30 36V56M18 57H42" stroke="#2b0610" stroke-width="4"/>' },
  { n: 'Café', c: '#e0b18a', f: 440, s: '<path d="M10 24H44V38Q44 52 27 52Q10 52 10 38Z" fill="#6b3513" stroke="#2b0610" stroke-width="3"/><path d="M44 28Q56 28 52 38Q50 43 43 42" fill="none" stroke="#2b0610" stroke-width="3"/><path d="M6 57H48M20 17Q16 12 20 6M32 17Q28 12 32 6" fill="none" stroke="#2b0610" stroke-width="3"/>' },
  { n: 'Água', c: '#8fdcf5', f: 523, s: '<path d="M24 4H36V14Q44 18 44 28V58H16V28Q16 18 24 14Z" fill="#5fd0ee" stroke="#2b0610" stroke-width="3"/><path d="M16 32H44V46H16Z" fill="#fff" stroke="#2b0610" stroke-width="3"/>' },
  { n: 'Medronho', c: '#a6dc5c', f: 587, s: '<path d="M25 4H35V22L46 34V58H14V34L25 22Z" fill="#a6dc5c" stroke="#2b0610" stroke-width="3"/><circle cx="30" cy="44" r="8" fill="#e8321f"/><path d="M25 36Q30 30 36 35" stroke="#2b0610" stroke-width="3" fill="none"/>' },
].map(b => ({ ...b, svg: `<svg viewBox="0 0 60 62" aria-hidden="true">${b.s}</svg>` }));
function jogaChefe() {
  const ordem = baralha(S.gente), seq = []; let vez = 0, pos = 0, t = 0, total = 1, corre = false, fora = false;
  ecra(`<h1 id="quem" role="status"></h1><p id="diz"></p><p id="risco" style="font-weight:800"></p><div class="bolas"></div><div class="tempo"><i></i></div><div class="menu">${BEBIDAS.map((b, i) => `<button data-d="${i}" style="--c:${b.c}">${b.svg}${b.n}</button>`).join('')}</div>`);
  // Quanto mais longe a mesa chegar, menor o castigo de quem falha.
  const castigo = p => seq.length < 4 ? { p, l: 2 } : { p, l: 1, g: seq.length < 7 ? 2 : 1 };
  const pinta = () => {
    const k = castigo(); $('#risco').textContent = seq.length ? `Falhar agora custa ${medidaNivel(k.l, k.g)}.` : '';
    $('#quem').textContent = `Vez de ${ordem[vez].nome}`;
    $('#diz').textContent = !seq.length ? 'Faz o primeiro pedido.' : pos < seq.length ? `Repete ${seq.length === 1 ? 'o pedido' : `os ${seq.length} pedidos`} e junta um novo.` : 'Certo! Agora junta um pedido teu.';
    $('.bolas').innerHTML = seq.map((_, i) => `<i class="${i < pos ? 'x' : ''}"></i>`).join('');
  };
  pinta();
  const barra = $('.tempo i');
  ciclo(dt => { if (!corre) return; t -= dt; barra.style.transform = `scaleX(${Math.max(0, t / total)})`; if (t <= 0) perde('Acabou o tempo.'); });
  $$('[data-d]').forEach(b => b.onclick = () => {
    if (fora) return; const i = +b.dataset.d; tom(BEBIDAS[i].f, .18, 'triangle', .25); treme(15);
    b.classList.add('on'); depois(() => b.classList.remove('on'), 160);
    if (!corre && seq.length) { corre = true; total = t = 4 + seq.length * 1.5; }
    if (pos < seq.length) { if (seq[pos] !== i) return perde(`Pediu ${BEBIDAS[i].n}, mas era ${BEBIDAS[seq[pos]].n}.`); pos++; return pinta(); }
    if (i === seq.at(-1)) { $('#diz').textContent = `${BEBIDAS[i].n} foi o último pedido. Escolhe outra bebida.`; return; }
    seq.push(i); pos = 0; corre = false; barra.style.transform = ''; vez = (vez + 1) % ordem.length; trava(600); pinta();
  });
  function perde(x) {
    if (fora) return; fora = true; corre = false; sons.mau(); const p = ordem[vez];
    $('#quem').textContent = 'Ó chefe, enganou-se!';
    depois(() => resultado({ h: `${nomeDe(p)} trocou o pedido`, x: `${x} A mesa chegou ${seq.length === 1 ? 'a 1 pedido' : `aos ${seq.length} pedidos`}:`, extra: `<div class="pedido">${seq.map(i => BEBIDAS[i].svg).join('')}</div>`, bebem: [castigo(p)] }), 900);
  }
}

/* ---------- Baralho Maldito ---------- */
const CORTIPO = { Regra: ['#4a0716'], Maldição: ['#8b1fa0'], Votação: ['#1fa7d0', '#03202a'], Rapidinha: ['#ffd23f', '#2b0610'], Duelo: ['#b8571b'], Todos: ['#c8152f'], Desafio: ['#6aa51e', '#0f1c02'] };
let monte = [];
function jogaBaralho() {
  // Votações e afins precisam de três pessoas.
  const serve = c => S.gente.length > 2 || !(c.t === 'Votação' || c.m); monte = monte.filter(serve);
  let regras = [], n = 0;
  const tira = salta => {
    if (!salta) { regras.forEach(r => r.falta--); regras = regras.filter(r => r.falta > 0); n++; }
    if (!monte.length) monte = baralha(CARTAS.filter(serve));
    const c = monte.pop();
    const { x, q, s: seg = PADRAO[c.t]?.x && !c.x ? PADRAO[c.t].s : 0 } = { ...PADRAO[c.t], s: undefined, ...c };
    const [a, b] = baralha(S.gente), poe = t => t.replace(/\{a\}/g, () => nomeDe(a)).replace(/\{b\}/g, () => nomeDe(b)), h = poe(c.h);
    const velhas = [...regras]; if (c.r) regras.push({ h, x: poe(x), falta: c.r + 1, d: c.d });
    const [cor, ci = '#fff'] = CORTIPO[c.t], linhas = [];
    ecra(`<article class="carta" style="--ct:${cor};--ci:${ci}"><header><b>${c.t}</b><small>${TIPOS[c.t]}</small></header><h2>${h}</h2><p>${poe(x)}</p>${c.e ? `<p class="ex">Exemplo: ${poe(c.e)}</p>` : ''}
    ${c.d ? `<div class="paga"><small>Bebe</small><b>${maiuscula(poe(q))}</b><small>${medidaNivel(c.d)}${c.r ? `. Vale durante ${c.r} cartas` : ''}</small></div>` : ''}</article>
    ${seg ? `<button class="b lim g" id="relogio">Ligar o relógio de ${seg} segundos</button>` : ''}
    <div class="fila meio"><button class="b" id="prox">Próxima carta</button>${c.d ? '<button class="b cla" id="salta">Trocar esta</button>' : ''}</div>
    ${c.d || velhas.length ? `<div class="papel" id="quem"><p id="fonte" role="status"></p><div class="fila meio">${S.gente.map(p => chip(p)).join('')}</div></div><div class="bebe"></div>` : ''}
    ${velhas.length ? `<div class="activas"><b>Continuam a valer</b>${velhas.map((r, i) => `<div><p><b>${r.h}: ${r.x}</b><span>${r.falta === 1 ? 'última carta' : `mais ${r.falta} cartas`}</span></p><button data-q="${i}">Quebrou</button></div>`).join('')}</div>` : ''}`, { nivel: 10 });
    viraCarta();
    if (seg) {
      const bt = $('#relogio'); let t = 0, ult, on = false;
      const pára = () => { on = false; bt.textContent = c.t === 'Rapidinha' ? 'Acabou o tempo! Recomeçar' : 'Conseguiu! Recomeçar'; c.t === 'Rapidinha' ? sons.mau() : sons.bom(); treme(200); };
      bt.onclick = () => { if (on && c.t !== 'Rapidinha') return; t = seg; ult = seg + 1; if (!on) { on = true; const stop = ciclo(dt => { t -= dt; const r = Math.ceil(t); if (t <= 0) { stop(); return pára(); } if (r !== ult) { ult = r; bt.textContent = c.t === 'Rapidinha' ? `${r}. Já disse, próxima pessoa` : `Faltam ${r} segundos`; if (r < 6) tom(600, .05); } }); } };
    }
    // O castigo vem da carta aberta ou, depois de tocar em "Quebrou", da regra antiga.
    let fonte = c.d ? { d: c.d } : velhas[0];
    const diz = () => { $('#fonte').innerHTML = fonte.h ? `Quem quebrou <b>${fonte.h}</b>? Bebe ${medidaNivel(fonte.d)}.` : 'Quem bebeu? Toca no nome para pôr na conta.'; };
    const pinta = () => { pintaLinhas(linhas, pinta); $$('#quem [data-p]').forEach(k => { const on = linhas.some(r => r.p === S.gente[k.dataset.p]); k.classList.toggle('on', on); k.setAttribute('aria-pressed', on); }); };
    if (fonte) diz();
    $$('[data-q]').forEach(b => b.onclick = () => { fonte = velhas[b.dataset.q]; diz(); sons.toque(); $('#quem').scrollIntoView({ block: 'center', behavior: calmo ? 'auto' : 'smooth' }); });
    $$('#quem [data-p]').forEach(k => k.onclick = () => {
      const p = S.gente[k.dataset.p], d = dose(p, fonte.d); regista(p, d); linhas.push({ p, d, ok: `Bebeu ${medida(d)}.`, bebeu: true, solta: true });
      if (c.d) { fonte = { d: c.d }; diz(); }
      sons.gole(); treme(30); pinta();
    });
    carrega('#prox', () => { if (n % 5 === 0) S.rondas++; guarda(); tira(); });
    if (c.d) carrega('#salta', () => { regras = velhas; tira(true); });
  };
  tira();
}

const GRUPOS = ['Jogos de cartas', 'Competição', 'Para a mesa toda'];
const JOGOS = [
  { id: 'rolha', grupo: 'Para a mesa toda', nome: 'A Rolha', frase: 'Agita, arrisca e passa antes que rebente', cor: '#f7b500', campo: '#ffe594', cara: 'medo', prop: 'rolha', joga: jogaRolha,
    como: ['Segura no botão para agitar a garrafa e ganhar pontos.', 'Larga quando te faltar a coragem e passa o telemóvel.', 'Se rebentar na tua mão, bebes. Quem mais arriscou sem rebentar manda alguém beber.'] },
  { id: 'dedos', grupo: 'Para a mesa toda', nome: 'Dedos na Mesa', frase: 'Todos tocam no ecrã, a sorte escolhe um', cor: '#ff4f82', campo: '#ffc2d3', cara: 'cima', prop: 'dedos', joga: jogaDedos,
    como: ['Toda a gente pousa um dedo no ecrã ao mesmo tempo. Alguns telemóveis só aceitam cinco.', 'Aguentem quietos enquanto a sorte roda.', 'O dedo escolhido pode beber, mandar beber, arrastar alguém ou safar-se. Quem levantar o dedo a meio perde logo.'] },
  { id: 'cego', grupo: 'Competição', pontua: true, nome: 'Barman Cego', frase: 'Serve até à linha com o copo tapado', cor: '#1fa7d0', campo: '#bcebf8', cara: 'venda', prop: 'cego', joga: jogaCego,
    como: ['Segura para servir e larga quando o licor chegar à linha.', 'A meio do copo, um pano tapa tudo. Guia-te pelo som.', 'A pior mão bebe. A melhor manda beber, se ficar a 3% ou menos e sem empate.'] },
  { id: 'tanga', grupo: 'Para a mesa toda', nome: 'Tanga', frase: 'Conta uma história, a mesa que adivinhe', cor: '#8b4fd0', campo: '#dfcdf7', cara: 'tanga', prop: 'tanga', joga: jogaTanga,
    como: ['O telemóvel diz-te em segredo se contas a verdade ou se inventas.', 'Tens 45 segundos para convencer a mesa.', 'Quem votar mal bebe. Se ninguém cair, bebes tu.'] },
  { id: 'piri', grupo: 'Para a mesa toda', nome: 'Piri-Piri', frase: 'Um copo está armadilhado e alguém sabe', cor: '#e8321f', campo: '#ffbfa8', cara: 'mau', prop: 'piri', joga: jogaPiri,
    como: ['Uma pessoa esconde o piri-piri virtual num dos copos.', 'O resto da mesa escolhe um copo de cada vez, com direito a interrogatório. Sobra sempre um.', 'Quem o apanhar bebe. Se escaparem todos, bebe quem o escondeu.'] },
  { id: 'duelo', grupo: 'Competição', nome: 'Duelo', frase: 'Dois dedos, uma palavra, zero piedade', cor: '#b8571b', campo: '#f6cf9f', cara: 'duro', prop: 'duelo', joga: jogaDuelo,
    como: ['Duas pessoas, uma em cada ponta do telemóvel.', 'Toca só quando aparecer “Bebe!”. “Bebé!” e “Bife!” são armadilhas.', 'Quem ganhar duas vezes vence. Quem perder, bebe.'] },
  { id: 'chefe', grupo: 'Competição', nome: 'Ó Chefe!', frase: 'Decora os pedidos e junta mais um', cor: '#6aa51e', campo: '#d5edac', cara: 'chefe', prop: 'chefe', joga: jogaChefe,
    como: ['Repete todos os pedidos pela ordem certa e junta um teu, diferente do último.', 'Olha bem para o que os outros carregam: ninguém te vai lembrar.', 'Quem se enganar ou ficar sem tempo bebe. Quanto mais pedidos a mesa aguentar, menor é o castigo.'] },
  { id: 'baralho', grupo: 'Jogos de cartas', nome: 'Baralho Maldito', frase: 'Regras, maldições e votações sem fim', cor: '#8c1030', campo: '#f3b3bd', cara: 'bruxo', prop: 'baralho', joga: jogaBaralho,
    como: ['Tira uma carta e lê-a em voz alta. Diz sempre o que fazer e quem bebe.', 'As regras e maldições continuam a valer durante várias cartas e ficam escritas em baixo.', 'Toca no nome de quem bebeu. Se foi por uma regra antiga, toca primeiro em “Quebrou”. Quem não quiser beber troca por um desafio.'] },
  { id: 'eletrico', grupo: 'Jogos de cartas', nome: 'Elétrico 28', frase: 'Quanto mais longe fores, menos bebes', cor: '#ffcf1f', campo: '#cfe8fb', cara: 'feliz', prop: 'eletrico', joga: jogaEletrico,
    como: ['Começas numa paragem que vale um castigo grande. Adivinha a próxima carta para subir.', 'Quanto mais longe fores, menor é a consequência. Na última paragem és tu que mandas beber.', 'Se falhares, desces uma paragem, para uma pior. Podes sair quando quiseres e ficas com a consequência dessa paragem.', 'Tens seis bilhetes, um por tentativa. O ás vale 1, e carta igual conta como falhar.'] },
  { id: 'derby', grupo: 'Jogos de cartas', nome: 'Corrida de Ases', frase: 'Apostem num cavalo e gritem por ele', cor: '#2f9e5b', campo: '#c6ecd3', cara: 'feliz', prop: 'derby', joga: jogaDerby,
    como: ['Há quatro cavalos, um por naipe. Cada pessoa aposta num.', 'As cartas saem sozinhas e fazem avançar o cavalo do naipe. Os obstáculos fazem recuar.', 'O 1.º lugar manda beber e o 2.º safa-se. O 3.º bebe pouco e o 4.º leva o castigo grande.'] },
  { id: 'sete', grupo: 'Jogos de cartas', pontua: true, nome: 'Sete e Meio', frase: 'O clássico: chega perto, não rebentes', cor: '#d0246c', campo: '#fac9dc', cara: 'rico', prop: 'cartola', joga: jogaSete,
    como: ['Pede cartas, uma a uma, para chegar o mais perto possível de 7,5.', 'Do ás ao 7 valem o número. Valete, dama e rei valem meio ponto.', 'Se passares de 7,5, rebentas. A pior mão bebe e a melhor manda beber.'] },
  { id: 'braco', grupo: 'Competição', nome: 'Braço de Ferro', frase: 'Quem toca mais depressa empurra o outro', cor: '#ff7a1a', campo: '#ffdcbc', cara: 'forca', prop: 'bracos', joga: jogaBraco,
    como: ['Duas pessoas, uma em cada ponta do telemóvel.', 'Toquem na vossa metade o mais depressa que conseguirem.', 'Quem empurrar a cor até ao lado do outro ganha. Quem perder bebe, mas menos se aguentar mais de 6 segundos.'] },
  { id: 'batata', grupo: 'Competição', nome: 'Batata Quente', frase: 'Diz uma palavra e passa antes do pum', cor: '#a8713a', campo: '#f0dabd', cara: 'medo', prop: 'pavio', joga: jogaBatata,
    como: ['Sai um tema, por exemplo “frutas”.', 'Diz uma palavra do tema, carrega no botão e passa o telemóvel. Não vale repetir.', 'Ninguém sabe quando rebenta. Quem o tiver na mão bebe.'] },
  { id: 'mosca', grupo: 'Competição', pontua: true, nome: 'Mosca na Sopa', frase: '15 segundos a esmagar moscas, sem vespas', cor: '#8a9a1f', campo: '#e6ebb4', cara: 'vesgo', prop: 'mosca', joga: jogaMosca,
    como: ['Cada mosca esmagada vale 1 ponto.', 'As vespas amarelas às riscas tiram 2 pontos.', 'Jogam todos, um de cada vez. O último lugar bebe e o primeiro manda beber.'] },
  { id: 'olhos', grupo: 'Competição', pontua: true, nome: 'Olhos Trocados', frase: 'Lê-se “azul”, mas está a verde', cor: '#4a5be0', campo: '#cfd5fc', cara: 'cores', prop: 'olhos', joga: jogaOlhos,
    como: ['Aparece o nome de uma cor, escrito com outra cor.', 'Se a ordem for “cor das letras”, ignora a palavra. Se for “palavra escrita”, ignora a cor.', 'Certo vale 1 ponto, errado tira 1. O último lugar bebe e o primeiro manda beber.'] },
  { id: 'torre', grupo: 'Competição', pontua: true, nome: 'Torre de Copos', frase: 'Empilha com calma, se ainda conseguires', cor: '#14a38b', campo: '#bdeee4', cara: 'cima', prop: 'pilha', joga: jogaTorre,
    como: ['Um andar passa de um lado para o outro. Toca no ecrã para o largar.', 'O que ficar de fora cai, e a torre fica mais estreita.', 'Quando falhares, acabou. A torre mais baixa bebe e a mais alta manda beber.'] },
];

const CAMP = { nome: 'Campeonato', cor: '#f2b705', campo: '#ffeeb0', cara: 'feliz', prop: 'coroa', joga: campeonato,
  como: ['Duas a quatro provas sorteadas, conforme o tamanho da mesa. Jogam todos, uma pessoa de cada vez.', 'Em cada prova ganhas um ponto por cada adversário que ficar atrás de ti.', 'O último de cada prova bebe um gole. No fim, o último lugar leva o castigo grande e quem ganhar manda beber.'] };

S.gente.length >= 2 ? bar() : mesa();
