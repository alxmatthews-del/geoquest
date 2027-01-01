/* Written answers: write or type it, mark it like an examiner, then see a full-mark answer with the reasons in yellow. */
(function () {
  const G = window.G, { $, $$, T, esc } = G, { show, top, on, n1 } = G.ui;
  const TICK = { P: ['I made a clear point', 'I made a second point'], D: ['I said what it leads to', 'I did that for a second point too'], O: ['I gave the overall pattern'], N: ['I gave numbers or places from the figure'], A: ['I said what doesn’t fit'], F: ['I used something from the figure', 'I used a second thing from the figure'], E: ['I used a real fact about a named place', 'I used a second real fact'], C: ['I compared both, with “whereas”', 'I made a second comparison'], J: ['I decided, and gave a reason'] };
  const SP = ['Most of my spelling is right', 'I used full sentences', 'I used the right key words'];
  const SEE = { D: /\b(this means|which means|so that|so|because|therefore|as a result|this leads to|leads to)\b/i, J: /\b(overall|in conclusion|to conclude)\b/i, C: /\b(whereas|while|compared (?:with|to)|but)\b/i, N: /\d[\d,.]*/, F: /\b(figure|table|graph|map|diagram|shows)\b/i, E: /\b(japan|nepal|malaysia|sarawak|thar|epping|dorset|swanage|studland|severn|tewkesbury|bewdley|cergy|fluvia)\b/i };
  /* the list of things to tick, from the pieces of the full-mark answer */
  G.ticksOf = q => { const n = {}, L = []; q.a.forEach(x => { const k = n[x[1]] = (n[x[1]] || 0) + 1, t = TICK[x[1]][k - 1]; if (t && k <= (q.m === 6 && x[1] === 'P' ? 1 : 2)) L.push([x[1] + k, q.own && x[1] === 'E' ? 'I used my own results or question' : t]); }); return L; };
  /* about how many marks. It follows how AQA marks: short answers get a mark for each point, longer ones go up in levels */
  /* about how many words a full answer needs. A much shorter one can't be given top marks, whatever is ticked */
  const NEED = { 2: 8, 3: 14, 4: 24, 6: 45, 9: 80 }, words = s => (s || '').trim().split(/\s+/).filter(Boolean).length; G.tooShort = (q, s) => words(s) > 0 && words(s) < NEED[q.m] ? NEED[q.m] : 0;
  G.markOf = (q, on1) => {
    const has = k => on1.includes(k), cnt = s => on1.filter(k => s.includes(k[0])).length, all = G.ticksOf(q), pts = cnt('PFECONA'), d = cnt('D') , needs = 'FEJ'.split('').filter(k => all.some(x => x[0][0] === k)), met = needs.filter(k => has(k + 1) || has(k + 2)).length, full = met === needs.length;
    if (!on1.length) return 0; if (on1.length >= all.length && full && d) return q.m;
    if (q.m <= 4) return Math.min(q.m, all.some(x => x[0][0] === 'D') && !d ? Math.min(pts, Math.max(1, q.m / 2 | 0)) : on1.length);
    if (q.m === 6) return d === 0 ? Math.min(2, pts + cnt('J')) : d === 1 ? (full ? 4 : 3) : !full ? 4 : on1.length >= all.length ? 6 : 5;
    return d === 0 ? Math.min(3, pts) : d === 1 ? 4 + (full ? 1 : 0) + (pts > 2 ? 1 : 0) : !full ? 5 + (pts > 2 ? 1 : 0) : 7 + (cnt('P') > 1 ? 1 : 0) + (cnt('E') > 1 || pts > 3 ? 1 : 0);
  };
  const doc = (q, st) => 'q' + q.id + (st.w = st.w || Date.now().toString(36));
  G.writeBox = (q, st) => { const t = q.own ? st.own : st.v; return `${q.mine ? G.fieldNotes(q) : ''}<label class="wr"><span>Your answer</span><textarea rows="${Math.min(12, q.m + 4)}" placeholder="Write here">${t ? esc(t) : ''}</textarea></label><div class="pen"><button type="button" class="lnk" data-a="pen">${st.pen ? 'Open my writing' : 'Use my Pencil'}</button></div>`; };
  G.bindWrite = (e, q, st, ready) => {
    const t = $('.wr textarea', e); t.oninput = () => { const v = t.value.trim(); if (q.own) { st.own = v ? t.value : undefined; ready(v ? 1 : undefined); } else ready(v ? t.value : undefined); if (!v && st.pen) $('[data-a=check]', e).disabled = false; };
    on(e, { pen: () => { st.pen = 1; G.save(); const d = doc(q, st), go = $('[data-a=check]', e); G.save(); if (go) go.disabled = false; G.ink.pad(d, `<p><b>${T(G.qPlain(q.q))}</b></p>`); } });
    if (q.mine) G.bindNotes(e, q);
  };
  G.marking = (c, st, q, dots) => {
    const L = G.ticksOf(q), tk = st.tk = st.tk || [], sp = st.sp = st.sp || [], txt = q.own ? st.own || '' : typeof st.v === 'string' ? st.v : '', total = q.m + (q.sp ? 3 : 0), few = st.pen ? 0 : G.tooShort(q, txt), now = () => few ? Math.min(G.markOf(q, tk), Math.floor(q.m / 2)) : G.markOf(q, tk) + (q.sp && tk.length ? sp.length : 0), last = c.q.every(x => x.done);
    const seen = k => { const m = SEE[k[0]] && k[1] === '1' && txt.match(SEE[k[0]]); return m ? `<small>I can see “${esc(m[0])}” in yours.</small>` : ''; };
    const mine = `<section class="card mytext"><h2>What I wrote</h2>${txt ? `<p>${esc(txt)}</p>` : ''}<div class="shot"></div></section>`;
    const miss = L.find(x => !tk.includes(x[0])), seg = miss && q.a.filter(x => x[1] === miss[0][0])[miss[0][1] - 1];
    const e = show('qn mk', top(esc(c.name), 'stop') + dots + `<div class="qwrap"><div class="qbody">${G.qBody(q, { hl: st.hl === 'show' ? 'show' : 0 })}${mine}</div><div class="qans">${st.done ? `<section class="fb ${st.ok ? 'y' : 'n'}" role="status"><h2>About ${st.mk} of ${total} marks</h2>${few ? `<p>Your answer is short. Full answers here are about ${few} words or more.</p>` : ''}${miss ? `<p>To get more: ${miss[1].replace(/^I /, '').replace(/^(\w+)/, w => ({ made: 'make', said: 'say', gave: 'give', used: 'use', compared: 'compare', decided: 'decide', did: 'do' }[w] || w)).replace(', and gave', ', and give')}.</p>` : few ? '' : '<p>You did everything on the list.</p>'}</section>
      <section class="model"><h2>${q.own ? 'The shape of a full answer' : 'A full-mark answer'}</h2>${q.a.map(x => `<p class="${x === seg ? 'need' : ''}"><mark>${x[0]}</mark><small>${x[2]}</small></p>`).join('')}${q.x.length ? `<details><summary>Other points that get marks</summary><ul>${q.x.map(x => `<li>${x}</li>`).join('')}</ul></details>` : ''}</section>` : `<section class="tk"><h2>Mark it like an examiner</h2><p class="say">Read what you wrote. Tap what you can find in it.</p>${L.map(x => `<button type="button" class="tick" data-t="${x[0]}" aria-pressed="${tk.includes(x[0])}"><i>${G.ICON.tick}</i><span>${x[1]}${seen(x[0])}</span></button>`).join('')}${q.sp ? '<h2>Spelling and key words: 3 marks</h2>' + SP.map((x, i) => `<button type="button" class="tick" data-s="${i}" aria-pressed="${sp.includes(i)}"><i>${G.ICON.tick}</i><span>${x}</span></button>`).join('') : ''}<p class="sum" role="status"></p></section>`}
      <div class="help">${st.done ? '<button type="button" class="lnk" data-a="again">Answer it again</button><button type="button" class="lnk" data-a="teach">Teach me how</button>' : '<button type="button" class="lnk" data-a="edit">Change my answer</button>'}</div><div class="foot"><button type="button" class="btn main" data-a="${st.done ? 'next' : 'fin'}">${st.done ? (last ? 'Finish' : 'Next') : 'Show me a full-mark answer'}</button></div></div></div>`);
    const sum = () => { const s = $('.sum', e); if (s) s.innerHTML = `About <b>${now()} of ${total}</b> marks${few ? `. It’s short, so it can’t get more yet. Aim for about ${few} words.` : ''}`; }; sum();
    $$('.tick', e).forEach(b => b.onclick = () => { const A = b.dataset.t ? tk : sp, k = b.dataset.t || +b.dataset.s, i = A.indexOf(k); i < 0 ? A.push(k) : A.splice(i, 1); b.setAttribute('aria-pressed', i < 0); G.snd('tick'); G.save(); sum(); });
    $$('.dots button', e).forEach(b => b.onclick = () => { c.at = +b.dataset.n; G.save(); G.run(); });
    if (st.pen && st.w) G.ink.shot(doc(q, st)).then(u => { const s = $('.shot', e); if (u && s) { u.setAttribute('role', 'img'); u.setAttribute('aria-label', 'My Pencil writing'); s.appendChild(u); } });
    on(e, { stop: G.home, edit: () => { st.mkg = 0; G.save(); G.run(); }, teach: () => G.teach(q, G.run), again: () => G.redo(c, st), next: () => G.next(c),
      fin: () => { st.mk = now(); st.ok = st.mk >= total * .65 ? 1 : 0; st.done = 1; st.mkg = 0; G.logAnswer(q, st.ok, q.own ? '' : txt, st.hint || st.taught, Object.assign({ mk: st.mk }, q.own ? { own: txt } : {})); G.save(); G.snd(st.ok ? 'ok' : 'tick'); G.run(); } });
  };
})();
