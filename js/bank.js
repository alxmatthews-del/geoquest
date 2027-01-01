/* One shape for every question, whatever topic it comes from.
   META[id] = { t: topic, u: smaller topic, lv: 1 to 4, m: marks }.   G.question(id, seed) gives the question itself. */
(function () {
  const G = window.G, META = G.META = {}, FROM = {};
  /* a content file adds its questions here. make(seed) gives the question */
  G.addQ = (id, meta, make) => { if (META[id]) throw new Error('two questions called ' + id); META[id] = meta; FROM[id] = make; };
  Object.values(G.SKILL).forEach(k => { const m = k.make(G.rng(1)).m; G.addQ('s:' + k.id, { t: 'skills', u: k.sub, lv: k.lv, m, name: k.name, many: 1 }, seed => k.make(G.rng(seed))); });
  G.question = (id, seed) => META[id] ? Object.assign({ id, seed }, META[id], FROM[id](seed)) : null;
  G.LEVELS = [[1, 'Easy'], [2, 'Medium'], [3, 'Hard'], [4, 'Catch me out']];
  G.ids = f => Object.keys(META).filter(id => { const m = META[id]; return (!f.t || m.t === f.t) && (!f.u || m.u === f.u) && (!f.m || m.m === f.m) && (!f.lv || !f.lv.length || f.lv.includes(m.lv)) && (f.t || G.S.mock[m.t]); });
  G.builtTopics = () => G.TOPICS.filter(t => Object.values(META).some(m => m.t === t.id));
  /* is this answer right? val is the number typed, or the place of the option tapped */
  G.mark = (q, val) => q.hand ? G.hand.mark(q, val) : q.kind === 'mc' ? !!(q.opts[val] && q.opts[val][2]) : Math.abs(val - q.ans) <= (q.tol || 0) + 1e-6;
  /* what went wrong, why it seems right, and what to change */
  G.whyWrong = (q, val) => { if (q.hand) return G.hand.why(q, val); if (q.kind === 'mc') return { did: q.opts[val][1], fix: '' }; const w = (q.wrong || []).find(x => Math.abs(x[0] - val) <= Math.max(.06, (q.tol || 0) / 2)); return w ? { did: w[1], fix: w[2] } : { did: 'That’s not the number.', fix: q.hint }; };
  /* a question I got wrong comes back in this set, then after 1, 3 and 7 days */
  const GAP = [1, 3, 7];
  G.logAnswer = (q, ok, val, helped, more) => {
    const L = G.S.prac.log, e = L[q.id] = L[q.id] || { tries: [], step: -1, due: 0 }, d = G.day();
    e.tries.push(Object.assign({ s: q.seed, v: val, ok: ok ? 1 : 0, h: helped ? 1 : 0, d }, more)); if (e.tries.length > 6) e.tries.splice(1, 1);
    if (!ok) { e.step = 0; e.due = d + GAP[0]; } else if (e.step >= 0 && d >= e.due) { e.step++; if (e.step >= GAP.length) { e.step = -1; e.due = 0; } else e.due = d + GAP[e.step]; }
    G.S.prac.n++; G.save();
  };
  G.due = () => Object.keys(G.S.prac.log).filter(id => META[id] && G.S.prac.log[id].due && G.S.prac.log[id].due <= G.day());
})();
