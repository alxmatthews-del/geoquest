/* The screens: home, choosing, a question, "Teach me how", My questions and settings.
   One main button on each. Everything is saved after each step, so closing the game loses nothing. */
(function () {
  const G = window.G, { h, $, $$, T, esc } = G, app = document.getElementById('app'), P = () => G.S.prac;
  const show = (cls, html) => { G.unpop(); app.innerHTML = ''; const e = h(`<main class="scr ${cls}">${html}</main>`); app.appendChild(e); window.scrollTo(0, 0); return e; };
  const top = (title, back) => `<header class="top"><button type="button" class="ib" data-a="${back || 'home'}" aria-label="${back === 'stop' ? 'Stop and save' : 'Home'}">${back === 'stop' ? G.ICON.x : G.ICON.home}</button><h1>${title}</h1></header>`;
  const on = (r, m) => Object.keys(m).forEach(k => $$(`[data-a=${k}]`, r).forEach(b => { b.onclick = () => m[k](b); }));
  const n1 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

  /* ---------------- home ---------------- */
  const daysTo = d => Math.round((Date.UTC(...d) / 864e5) - G.day());
  G.home = function () {
    const next = G.MOCKS.map(m => [m, daysTo(m.d)]).find(x => x[1] >= 0), due = G.due().length, cur = P().cur, tries = Object.keys(P().log).length;
    const main = cur ? ['go', 'Carry on', `Question ${cur.at + 1} of ${cur.q.length}`] : due ? ['due', 'Try these again', `${n1(due, 'question')} to fix`] : ['mix', 'Start', '6 mixed questions'];
    const e = show('home', `<div class="sky" aria-hidden="true">${G.scene()}</div><div class="logo"><h1>GeoQuest</h1><button type="button" class="ib" data-a="set" aria-label="Settings">${G.ICON.cog}</button></div>
      ${next ? `<section class="card mock"><b>${next[1] === 0 ? 'Today' : n1(next[1], 'day')}</b><span>${next[1] === 0 ? '' : 'until '}${next[0].name}</span></section>` : ''}
      <button type="button" class="btn main big" data-a="${main[0]}"><b>${main[1]}</b><small>${main[2]}</small></button>
      <div class="two"><button type="button" class="card tap" data-a="pick"><b>Topic Practice</b><span>Choose what to practise</span></button>${tries ? `<button type="button" class="card tap" data-a="mine"><b>My questions</b><span>${tries} answered</span></button>` : ''}</div>`);
    on(e, { set: G.settings, pick: () => G.pick(), mine: G.mine, go: G.run, due: () => G.begin(G.due().slice(0, 6), 'Try these again'), mix: () => G.begin(choose(G.ids({}), 6), 'Mixed questions') });
  };
  /* weaker and unseen ones first, never the same one twice in a row */
  const choose = (ids, n) => { const r = G.rng(G.seed()), L = P().log, w = id => { const t = (L[id] || {}).tries; return !t ? 1 : t[t.length - 1].ok ? 2 : 0; }; const s = r.shuffle(ids).sort((a, b) => w(a) - w(b)), out = s.slice(0, n), many = s.filter(id => G.META[id].many); while (out.length < n && many.length) { const id = r.pick(many); if (many.length > 1 && id === out[out.length - 1]) continue; out.push(id); } return r.shuffle(out); };

  /* ---------------- choosing ---------------- */
  G.pick = function (t) {
    const f = P().f = Object.assign({ t: '', u: '', m: 0, lv: [] }, P().f, t !== undefined ? { t, u: '', m: 0 } : {}), B = G.builtTopics(); if (f.t && !B.some(x => x.id === f.t)) f.t = '';
    if (!f.t && B.length === 1) f.t = B[0].id; const topic = G.topicOf(f.t), base = G.ids({ t: f.t, u: f.u }), ms = Array.from(new Set(base.map(id => G.META[id].m))).sort((a, b) => a - b); if (f.m && !ms.includes(f.m)) f.m = 0;
    const got = G.ids(f), seg = (k, L, now) => `<div class="chips">${L.map(([v, n]) => `<button type="button" class="chip" data-f="${k}" data-v="${v}" aria-pressed="${now(v)}">${n}</button>`).join('')}</div>`;
    const e = show('pick', top('Topic Practice') + `<section><h2>Topic</h2>${seg('t', B.map(x => [x.id, x.name]), v => v === f.t)}</section>${topic ? `<section><h2>Smaller topic</h2>${seg('u', [['', 'All']].concat(Object.keys(topic.subs).filter(u => G.ids({ t: f.t, u }).length).map(u => [u, topic.subs[u]])), v => v === f.u)}</section>` : ''}${ms.length > 1 ? `<section><h2>Marks</h2>${seg('m', [[0, 'Any']].concat(ms.map(m => [m, n1(m, 'mark')])), v => v === f.m)}</section>` : ''}<section><h2>How hard</h2>${seg('lv', G.LEVELS.filter(l => base.some(id => G.META[id].lv === l[0])), v => f.lv.includes(v))}</section><div class="foot">${got.length ? '<button type="button" class="btn main" data-a="start">Start 6 questions</button>' : '<p class="say">No questions match. Turn one choice off.</p>'}</div>`);
    $$('.chip', e).forEach(b => b.onclick = () => { const k = b.dataset.f, v = b.dataset.v, y = window.scrollY; if (k === 't') { f.t = v; f.u = ''; } else if (k === 'u') f.u = v; else if (k === 'm') f.m = +v; else f.lv = f.lv.includes(+v) ? f.lv.filter(x => x !== +v) : f.lv.concat(+v); G.snd('tick'); G.save(); G.pick(); window.scrollTo(0, y); });
    on(e, { home: G.home, start: () => G.begin(choose(got, 6), topic ? G.subName(f.t, f.u) : 'Mixed questions') });
  };

  /* ---------------- a set of questions ---------------- */
  G.begin = function (ids, name) { P().cur = { name, at: 0, q: ids.map(id => ({ id, s: G.seed() })) }; G.save(); G.run(); };
  const optHTML = (q, st) => q.opts.map((o, i) => `<button type="button" class="opt ${q.pics ? 'pic' : ''} ${st.done ? (o[2] ? 'good' : i === st.v ? 'bad' : '') : ''}" data-i="${i}" ${st.done ? 'disabled' : ''} aria-pressed="${st.v === i}"><i>${'ABCD'[i]}</i><span>${o[0]}</span></button>`).join('');
  const body = q => `<p class="tag"><span>GeoQuest question</span><span>${esc(G.subName(q.t, q.u))}</span></p><p class="stem">${T(q.stem)}</p>${q.fig ? `<div class="fig">${q.fig}</div>` : ''}<p class="ask">${T(q.q)} <small>[${n1(q.m, 'mark')}]</small></p>`;
  const answer = q => q.kind === 'mc' ? (q.pics ? 'Option ' + 'ABCD'[q.opts.findIndex(o => o[2])] : q.ansText) : `${G.num(q.ans)}${q.unit === '%' || q.unit === '°C' ? '' : ' '}${q.unit}`;
  G.run = function () {
    const c = P().cur; if (!c) return G.home(); if (c.at >= c.q.length) return finish(c); const st = c.q[c.at], q = G.question(st.id, st.s); if (!q) { c.q.splice(c.at, 1); G.save(); return G.run(); }
    const dots = `<nav class="dots" aria-label="Questions">${c.q.map((x, i) => `<button type="button" data-n="${i}" class="${x.done ? (x.ok ? 'y' : 'n') : ''}" ${i === c.at ? 'aria-current="true"' : ''} ${!x.done && i !== c.at && i > c.q.findIndex(z => !z.done) ? 'disabled' : ''} aria-label="Question ${i + 1}">${i + 1}</button>`).join('')}</nav>`;
    const inp = q.kind === 'mc' ? `<div class="opts">${optHTML(q, st)}</div>` : `<label class="num"><span>Your answer</span><input inputmode="decimal" autocomplete="off" value="${st.v === undefined ? '' : st.v}" ${st.done ? 'disabled' : ''}><b>${q.unit}</b></label>`;
    let fb = ''; if (st.done) { const w = st.ok ? null : G.whyWrong(q, st.v); fb = `<section class="fb ${st.ok ? 'y' : 'n'}" role="status"><h2>${st.ok ? G.ICON.tick + ' Right' : G.ICON.look + ' Not yet'}</h2>${st.ok ? '' : `<p>${T(w.did)} ${T(w.fix || '')}</p>`}<p>Answer: <b>${answer(q)}</b></p></section>`; }
    const e = show('qn', top(esc(c.name), 'stop') + dots + `<div class="qwrap"><div class="qbody">${body(q)}</div><div class="qans">${inp}${st.hint && !st.done ? `<p class="hint">${T(q.hint)}</p>` : ''}${fb}<div class="help">${st.done ? '' : '<button type="button" class="lnk" data-a="hint">Give me a hint</button>'}<button type="button" class="lnk" data-a="teach">Teach me how</button>${st.done ? '<button type="button" class="lnk" data-a="again">Answer it again</button>' : ''}</div><div class="foot"><button type="button" class="btn main" data-a="${st.done ? 'next' : 'check'}" ${!st.done && st.v === undefined ? 'disabled' : ''}>${st.done ? (c.q.every(x => x.done) ? 'Finish' : 'Next') : 'Check'}</button></div></div></div>`);
    const go = $('[data-a=check]', e), ready = v => { st.v = v; G.save(); if (go) go.disabled = v === undefined; };
    $$('.opt', e).forEach(b => b.onclick = () => { ready(+b.dataset.i); $$('.opt', e).forEach(x => x.setAttribute('aria-pressed', x === b)); G.snd('tick'); });
    const f = $('.num input', e); if (f) { const read = () => { const s = f.value.replace(/[, %°]/g, '').replace('−', '-'), v = parseFloat(s); return /^-?\d*\.?\d+$|^-?\d+\.$/.test(s) ? v : undefined; }; f.oninput = () => ready(read()); f.onkeydown = k => { if (k.key === 'Enter' && go && !go.disabled) go.click(); }; }
    $$('.dots button', e).forEach(b => b.onclick = () => { c.at = +b.dataset.n; G.save(); G.run(); });
    on(e, { stop: G.home, hint: () => { st.hint = 1; G.save(); G.run(); }, teach: () => { if (!st.done) st.taught = 1; G.save(); G.teach(q, G.run); },
      check: () => { st.ok = G.mark(q, st.v) ? 1 : 0; st.done = 1; G.logAnswer(q, st.ok, st.v, st.hint || st.taught); if (!st.ok && !st.back) c.q.push({ id: q.id, s: G.META[q.id].many ? G.seed() : q.seed, back: 1 }); G.save(); G.snd(st.ok ? 'ok' : 'no'); G.run(); },
      again: () => { c.q[c.at] = { id: st.id, s: st.s, back: 1 }; G.save(); G.run(); }, next: () => { const i = c.q.findIndex(x => !x.done); c.at = i < 0 ? c.q.length : i; G.save(); G.run(); } });
  };
  function finish(c) { const first = c.q.filter(x => !x.back), ok = first.filter(x => x.ok).length, e = show('end', `<div class="card done"><h1>Done</h1><p>You got <b>${ok} of ${first.length}</b> right first time.</p>${ok < first.length ? '<p>The others will come back tomorrow.</p>' : ''}</div><div class="foot"><button type="button" class="btn main" data-a="home">Home</button><button type="button" class="lnk" data-a="mine">See my questions</button></div>`); P().cur = null; G.save(); on(e, { home: G.home, mine: G.mine }); }

  /* ---------------- "Teach me how": my question, one step at a time, then a new one ---------------- */
  G.teach = function (q, back) {
    let i = 0; const draw = () => { const last = i === q.steps.length - 1, e = show('teach', `<header class="top"><button type="button" class="ib" data-a="back" aria-label="Back to the question">${G.ICON.x}</button><h1>Teach me how</h1><span class="count">Step ${i + 1} of ${q.steps.length}</span></header><div class="qwrap"><div class="qbody">${body(q)}</div><div class="qans"><ol class="steps">${q.steps.slice(0, i + 1).map((s, k) => `<li class="${k === i ? 'now' : ''}"><b>${T(s[0])}</b>${k === i ? `<p>${T(s[1])}</p>` : ''}<p class="out">${s[2].startsWith('<svg') ? `<span class="fig">${s[2]}</span>` : T(s[2])}</p></li>`).join('')}</ol><div class="foot"><button type="button" class="btn main" data-a="${last ? 'try' : 'on'}">${last ? (q.many ? 'Now try a new one' : 'Back to my question') : 'Next step'}</button>${i ? '<button type="button" class="lnk" data-a="prev">Step back</button>' : ''}</div></div></div>`);
      on(e, { back, on: () => { i++; draw(); }, prev: () => { i--; draw(); }, try: () => { const c = P().cur; if (!q.many || !c) return back(); let s; do s = G.seed(); while (s === q.seed); c.q.splice(c.at + 1, 0, { id: q.id, s, back: 1 }); if (!c.q[c.at].done) c.q.splice(c.at, 1); else c.at++; G.save(); G.run(); } }); const l = $('.now', e); if (l && i) l.scrollIntoView({ block: 'nearest' }); }; draw();
  };

  /* ---------------- My questions: both tries kept ---------------- */
  G.mine = function () {
    const L = P().log, ids = Object.keys(L).filter(id => G.META[id]).sort((a, b) => L[b].tries[L[b].tries.length - 1].d - L[a].tries[L[a].tries.length - 1].d), said = (q, v) => q.kind === 'mc' ? (q.pics ? 'Option ' + 'ABCD'[v] : (q.opts[v] || [''])[0]) : G.num(v) + ' ' + q.unit;
    const e = show('mine', top('My questions') + (ids.length ? '' : '<p class="say">Answer a question and it will show here.</p>') + ids.map(id => { const t = L[id].tries, m = G.META[id]; return `<section class="card"><h2>${esc(m.name || G.subName(m.t, m.u))}</h2>${t.slice(-2).map((x, i, a) => `<p class="try ${x.ok ? 'y' : 'n'}">${a.length > 1 ? (i ? 'Latest try' : 'Try before') : 'Your try'}: <b>${esc(said(G.question(id, x.s), x.v))}</b> ${x.ok ? 'Right' : 'Not yet'}</p>`).join('')}<button type="button" class="btn" data-a="redo" data-id="${id}" data-s="${t[t.length - 1].s}">Answer it again</button></section>`; }).join(''));
    on(e, { home: G.home, redo: b => { P().cur = { name: 'My questions', at: 0, q: [{ id: b.dataset.id, s: +b.dataset.s, back: 0 }] }; G.save(); G.run(); } });
  };

  /* ---------------- settings ---------------- */
  G.settings = function () {
    const sw = (k, n, v) => `<label class="sw"><span>${n}</span><input type="checkbox" role="switch" data-k="${k}" ${v ? 'checked' : ''}></label>`, S = G.S.set;
    const e = show('set', top('Settings') + `<section class="card">${G.look.pick()}</section><section class="card">${sw('sound', 'Sound', S.sound)}${sw('calm', 'Calm motion', S.calm)}${sw('big', 'Bigger words', S.big)}</section><section class="card"><h2>On my mock</h2>${G.builtTopics().map(t => sw('m:' + t.id, t.name, G.S.mock[t.id])).join('')}</section>${G.app && G.app.how() ? `<section class="card">${G.app.how()}</section>` : ''}<section class="card"><h2>Save code</h2><p>Copy this to move your progress to another device.</p><textarea class="code" readonly aria-label="Your save code">${G.exportCode()}</textarea><button type="button" class="btn" data-a="copy">Copy my code</button><textarea class="code in" placeholder="Paste a code here" aria-label="Paste a save code"></textarea><button type="button" class="btn" data-a="load">Load this code</button></section>`);
    $$('[data-k]', e).forEach(b => b.onchange = () => { const k = b.dataset.k; if (k.startsWith('m:')) G.S.mock[k.slice(2)] = b.checked; else if (k === 'sound') G.setSound(b.checked); else S[k] = b.checked; document.documentElement.classList.toggle('big', !!S.big); G.save(); });
    on(e, { home: G.home, copy: async () => { try { await navigator.clipboard.writeText($('.code', e).value); G.toast('Copied'); } catch (x) { $('.code', e).select(); G.toast('Press Copy on your keyboard'); } }, load: () => { if (G.importCode($('.in', e).value)) { G.toast('Your progress is loaded'); G.settings(); } else G.toast('That code isn’t complete. Copy all of it.'); } }); G.look.bind(); if (G.app && G.app.bind) G.app.bind();
  };
  /* the island on the home screen: sea, volcano, river and forest */
  G.scene = () => `<svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMax slice"><circle cx="322" cy="38" r="17" fill="var(--sun)"/><path d="M40 132q40-34 88-40l34-58q8-8 18 0l38 60q60 2 128 38z" fill="var(--g-land)"/><path d="M138 76l24-42q8-8 18 0l27 42q-34 12-69 0z" fill="var(--g-rock)"/><path d="M171 74q14 14-4 24t18 34" fill="none" stroke="var(--g-sea)" stroke-width="6" stroke-linecap="round"/><g fill="var(--g-tree)"><path d="M236 116l10-26 10 26zM254 120l11-30 11 30zM275 122l9-24 9 24zM92 122l9-22 9 22z"/></g><path d="M0 130q25-7 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0V150H0z" fill="var(--g-sea)"/></svg>`;
  G.load(); document.documentElement.classList.toggle('big', !!G.S.set.big); G.look.start(); G.home();
})();
