// Jogos com baralho a sério: Elétrico 28, Grande Prémio dos Ases e Sete e Meio.
const NAIPE = [
  { n: 'Copas', c: '#d3122c', d: 'M12 21C4 14 2 11 2 7.500A5 5 0 0 1 12 6A5 5 0 0 1 22 7.500C22 11 20 14 12 21Z' },
  { n: 'Ouros', c: '#d3122c', d: 'M12 1L20.500 12L12 23L3.500 12Z' },
  { n: 'Espadas', c: '#2b0610', d: 'M12 1C18 8 22 10.500 22 15A4.600 4.600 0 0 1 13.500 17.500L15.500 23H8.500L10.500 17.500A4.600 4.600 0 0 1 2 15C2 10.500 6 8 12 1Z' },
  { n: 'Paus', c: '#2b0610', d: 'M12 1A5 5 0 0 1 16 9A5 5 0 1 1 13.500 17L15.500 23H8.500L10.500 17A5 5 0 1 1 8 9A5 5 0 0 1 12 1Z' },
].map(n => ({ ...n, svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${n.d}" fill="${n.c}"/></svg>` }));
const VALOR = v => ({ 1: 'Ás', 11: 'Valete', 12: 'Dama', 13: 'Rei' })[v] || String(v);
const curto = v => ({ 1: 'A', 11: 'V', 12: 'D', 13: 'R' })[v] || String(v);
const baralho52 = (fica = () => true) => baralha(NAIPE.flatMap((_, n) => Array.from({ length: 13 }, (_, i) => ({ v: i + 1, n })))).filter(fica);
const cartaJ = c => c ? `<div class="jc" style="--n:${NAIPE[c.n].c}" role="img" aria-label="${VALOR(c.v)} de ${NAIPE[c.n].n}"><b>${curto(c.v)}</b>${NAIPE[c.n].svg}</div>` : '<div class="jc costas"></div>';
const viraCarta = () => { ruido(.1, 3200, .3); treme(12); };

/* ---------- Elétrico 28 ---------- */
const PARAGENS = [
  { p: 'Sais e não bebes', q: () => 'A próxima carta é vermelha ou preta?', o: () => [['Vermelha', c => c.n < 2], ['Preta', c => c.n > 1]] },
  { p: 'Sais e mandas goles', q: m => `É maior ou menor do que ${curto(m[0].v)}?`, o: m => [['Maior', c => c.v > m[0].v], ['Menor', c => c.v < m[0].v]] },
  { p: 'Sais e mandas o castigo grande', q: m => { const [a, b] = [m[0].v, m[1].v].sort((x, y) => x - y); return `Fica entre ${curto(a)} e ${curto(b)}, ou fora?`; },
    o: m => { const [a, b] = [m[0].v, m[1].v].sort((x, y) => x - y); return [['Entre', c => c.v > a && c.v < b], ['Fora', c => c.v < a || c.v > b]]; } },
  { p: 'Bebe a mesa toda', q: () => 'Última paragem: qual é o naipe?', o: () => NAIPE.map((n, i) => [n.svg + n.n, c => c.n === i]) },
];
function jogaEletrico() {
  const p = rodaVez('eletrico'), monte = baralho52(), mesaC = []; let parado = false;
  const pinta = (msg, botoes) => {
    ecra(`<h1>${nomeDe(p)} vai no 28</h1><div class="linha28">${PARAGENS.map((s, i) => `<div class="${i < mesaC.length ? 'ja' : i === mesaC.length ? 'agora' : ''}">${cartaJ(mesaC[i])}<small>${s.p}</small></div>`).join('')}</div>
    <p id="diz" role="status"><b>${msg}</b></p><div class="fila meio" id="op">${botoes}</div>`, { nivel: 10 + mesaC.length * 5 });
  };
  const pergunta = () => {
    const s = PARAGENS[mesaC.length], ops = s.o(mesaC);
    pinta(s.q(mesaC), ops.map(([t], i) => `<button class="b ${i % 2 ? 'cla' : ''}" data-o="${i}">${t}</button>`).join(''));
    $$('[data-o]').forEach(b => b.onclick = () => {
      if (parado) return; const c = monte.pop(), certo = ops[b.dataset.o][1](c), n = mesaC.push(c); viraCarta();
      if (!certo) {
        parado = true; pinta('Falhaste a paragem!', ''); sons.mau(); treme([80, 40, 160]);
        return depois(() => resultado({ h: `${nomeDe(p)} caiu do elétrico`, x: `Saiu ${VALOR(c.v)} de ${NAIPE[c.n].n}. ${n > 2 ? 'Quanto mais longe, maior a queda.' : 'Foi logo no início da viagem.'}`, bebem: [{ p, l: n > 2 ? 2 : 1 }] }), 1500);
      }
      sons.bom();
      if (n === 4) { parado = true; pinta('Fim da linha!', ''); return depois(() => resultado({ h: `${nomeDe(p)} chegou ao fim da linha`, x: 'Quatro em quatro. Bebe a mesa toda.', bebem: outros(p).map(q => ({ p: q, l: 1 })) }), 1500); }
      pinta('Certo! Continuas a viagem ou sais já?', `<button class="b" id="mais">Continuar</button><button class="b cla" id="sai">${['Sair sem beber', 'Sair e mandar goles', 'Sair e mandar o castigo grande'][n - 1]}</button>`);
      carrega('#mais', pergunta);
      carrega('#sai', () => resultado({ h: `${nomeDe(p)} saiu na paragem ${n}`, x: n === 1 ? 'Jogou pelo seguro. Ninguém bebe.' : 'Saiu a tempo e com direito a castigar.', manda: n > 1 ? { p, l: n - 1 } : null }));
    });
  };
  pergunta();
}

/* ---------- Grande Prémio dos Ases ---------- */
const PELO = ['#ff5a4a', '#ffd23f', '#2b0610', '#ffffff'];
const cavalo = c => `<svg viewBox="0 0 64 48" aria-hidden="true"><g fill="${c}"><path d="M8 20Q20 13 36 18L46 6L48 1L52 5Q60 9 62 17L58 20L50 16Q48 24 44 29Q30 33 14 29Q8 27 8 20Z"/><path d="M8 20Q0 22 1 34Q6 32 8 27Z"/><path d="M13 27L6 38L9 46H13L11 39L20 30ZM19 29L20 38L16 46H20L25 38L25 29ZM38 29L46 35L44 44H48L51 34L44 26ZM33 30L37 38L33 46H37L42 38L39 28Z"/></g><circle cx="53" cy="10" r="1.500" fill="#2f9e5b"/></svg>`;
function jogaDerby() {
  const META = 7, ap = new Map();
  ecra(`<h1>Façam as apostas</h1><p>Cada pessoa escolhe um cavalo. Podem repetir.</p><div class="votos naipes">${S.gente.map((p, i) => `<div data-v="${i}"><b>${nomeDe(p)}</b>${NAIPE.map((n, k) => `<button data-x="${k}" aria-pressed="false" aria-label="${n.n}">${n.svg}</button>`).join('')}</div>`).join('')}</div><button class="b g" id="parte" disabled>Partida!</button>`);
  $$('.votos div').forEach(l => $$('button', l).forEach(b => b.onclick = () => {
    ap.set(S.gente[l.dataset.v], +b.dataset.x); $$('button', l).forEach(c => c.setAttribute('aria-pressed', c === b)); sons.toque(); $('#parte').disabled = ap.size < S.gente.length;
  }));
  carrega('#parte', () => {
    const pos = [0, 0, 0, 0], obst = [2, 4, 5]; let monte = baralho52(c => c.v > 1);
    ecra(`<h1 id="diz" role="status">Partida!</h1><div class="pista">${NAIPE.map((n, k) => `<div><span class="cav" data-k="${k}">${cavalo(PELO[k])}<i>${n.svg}</i></span><small>${[...ap].filter(a => a[1] === k).map(a => nomeDe(a[0])).join(', ') || 'sem apostas'}</small></div>`).join('')}</div><div class="fila meio" id="saiu">${cartaJ()}</div><p>Cada carta faz avançar o cavalo do seu naipe.</p>`, { nivel: 8 });
    const mexe = () => $$('.cav').forEach(c => { c.style.left = `calc((100% - 66px) * ${pos[c.dataset.k] / META})`; });
    const passo = () => {
      if (obst.length && Math.min(...pos) >= obst[0]) {
        obst.shift(); const c = monte.pop(); pos[c.n]--; $('#saiu').innerHTML = cartaJ(c); $('#diz').textContent = `Obstáculo! ${NAIPE[c.n].n} recua`; sons.mau(); mexe(); return depois(passo, 1300);
      }
      const c = monte.pop(); if (!monte.length) monte = baralho52(x => x.v > 1);
      pos[c.n]++; $('#saiu').innerHTML = cartaJ(c); viraCarta(); [0, .09, .18].forEach(t => tom(150, .05, 'square', .1, 90, t)); mexe();
      const topo = Math.max(...pos), la = pos.filter(x => x === topo).length;
      $('#diz').textContent = pos[c.n] >= META ? `${NAIPE[c.n].n} ganha!` : la > 1 ? 'Taco a taco!' : `${NAIPE[pos.indexOf(topo)].n} vai à frente`;
      if (pos[c.n] < META) return depois(passo, topo >= META - 1 ? 1050 : 750);
      sons.bom(); treme([60, 40, 60, 40, 200]);
      depois(() => {
        const ganha = [...ap].filter(a => a[1] === c.n).map(a => a[0]), pior = Math.min(...[...ap.values()].map(k => pos[k])), perde = [...ap].filter(a => a[1] !== c.n && pos[a[1]] === pior).map(a => a[0]);
        resultado({
          h: `Vitória de ${NAIPE[c.n].n}`, x: `${ganha.length ? `${lista(ganha.map(nomeDe))} ${ganha.length > 1 ? 'acertaram e mandam' : 'acertou e manda'} beber.` : 'Ninguém apostou no vencedor.'} ${perde.length ? 'Bebe quem apostou no cavalo mais atrasado.' : ''}`,
          bebem: perde.map(p => ({ p, l: 2 })), manda: ganha.length < S.gente.length ? ganha.map(p => ({ p, l: 1 })) : null,
        });
      }, 1700);
    };
    depois(passo, 1100);
  });
}

/* ---------- Sete e Meio ---------- */
const meio = v => String(v).replace('.5', ',5');
function jogaSete() {
  let monte = []; const vale = c => c.v > 10 ? .5 : c.v;
  turnos({
    dica: 'Pede cartas até chegares o mais perto possível de 7,5. Se passares, rebentas.',
    fmt: v => v ? meio(v) : 'rebentou', teto: 7.5, premio: v => v > 0,
    joga: (p, acaba) => {
      if (monte.length < 15) monte = baralho52(c => c.v < 8 || c.v > 10);
      const mao = []; const soma = () => mao.reduce((s, c) => s + vale(c), 0);
      const tira = () => {
        mao.push(monte.pop()); viraCarta(); const t = soma(), fimJ = t >= 7.5;
        ecra(`<h1>${nomeDe(p)}: ${meio(t)}</h1><div class="mao">${mao.map(cartaJ).join('')}</div><p id="diz" role="status">${t > 7.5 ? '<b>Rebentou!</b>' : t === 7.5 ? '<b>Sete e meio certinho!</b>' : 'Ás a 7 valem o número. Valete, dama e rei valem meio.'}</p>
        <div class="fila meio">${fimJ ? '' : '<button class="b" id="mais">Mais uma</button><button class="b cla" id="fico">Fico por aqui</button>'}</div>`, { nivel: Math.min(70, 8 + t * 5) });
        if (fimJ) { t > 7.5 ? sons.mau() : sons.bom(); return depois(() => acaba(t > 7.5 ? 0 : t), 1700); }
        carrega('#mais', tira); carrega('#fico', () => acaba(t));
      };
      tira();
    },
  });
}
