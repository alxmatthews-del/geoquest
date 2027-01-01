/* My own exam papers. They stay on this device, in a store of their own: nothing is sent anywhere, and nothing goes in the save code.
   The PDF reader (pdf.js, in lib/) only loads when it is needed. */
(function () {
  const G = window.G, DB = 'geoquest-papers', V = 1; /* change V when js/split.js changes: papers already added are then sorted again */
  const P = G.papersKit = { set: {}, ok: true }, memF = new Map();
  /* store f: the PDFs, { id, name, kind, paper, data }.  store p: each paper sorted into questions, { id, v, qs, figs, ms, ins } */
  let dbp = null; const open = () => dbp || (dbp = new Promise(res => { try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => { r.result.createObjectStore('f', { keyPath: 'id' }); r.result.createObjectStore('p', { keyPath: 'id' }); }; r.onsuccess = () => res(r.result); r.onerror = r.onblocked = () => { P.ok = false; res(null); }; } catch (e) { P.ok = false; res(null); } }));
  const tx = (s, mode, fn) => open().then(db => db ? new Promise((res, rej) => { const t = db.transaction(s, mode), q = fn(t.objectStore(s)); t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error); }) : null);
  const put = (s, v) => { if (s === 'f') memF.set(v.id, v); return tx(s, 'readwrite', o => o.put(v)).catch(() => { P.ok = false; }); }, getF = id => memF.has(id) ? Promise.resolve(memF.get(id)) : tx('f', 'readonly', o => o.get(id)).catch(() => null);
  let loading = null; P.load = () => loading || (loading = tx('p', 'readonly', o => o.getAll()).catch(() => null).then(async L => { (L || []).forEach(p => { P.set[p.id] = p; }); for (const id of Object.keys(P.set)) if (P.set[id].v !== V) { try { await sort(id); } catch (e) { console.warn(e.message); } } return P; }));

  const script = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('reader')); document.head.appendChild(s); });
  let lib = null; const reader = () => lib || (lib = (async () => { if (!window.pdfjsLib) await script('lib/pdf.min.js'); if (!window.pdfjsWorker) await script('lib/pdf.worker.min.js'); return window.pdfjsLib; })().catch(e => { lib = null; throw e; }));
  /* isEvalSupported is off, so a PDF can never run code. System fonts are on: AQA's papers use Arial without putting it in the file */
  const openPdf = async data => (await reader()).getDocument({ data: new Uint8Array(data.slice(0)), isEvalSupported: false, disableFontFace: false, useSystemFonts: true, verbosity: 0 }).promise;
  const docs = new Map(); P.doc = async id => { if (docs.has(id)) return docs.get(id); const f = await getF(id); if (!f) return null; while (docs.size > 2) { const k = docs.keys().next().value; docs.get(k).then(d => d && d.destroy()); docs.delete(k); } const d = openPdf(f.data); docs.set(id, d); return d; };
  const wordsOf = async (doc, max) => { const o = []; for (let n = 1; n <= Math.min(doc.numPages, max || 99); n++) { const p = await doc.getPage(n); o.push(G.pdfPage(await p.getTextContent(), p.view)); p.cleanup(); if (n % 5 === 0) await new Promise(r => setTimeout(r)); } return o; };

  /* draw a page, or a box cut out of one: [page, left, top, right, bottom] in points. Full pages keep the way they are turned */
  P.draw = async (id, box, scale, tidy) => {
    const doc = await P.doc(id); if (!doc) throw new Error('missing'); const pg = await doc.getPage(box[0]), v = pg.getViewport({ scale }), [x0, y0, x1, y1] = box.length > 1 ? box.slice(1) : [0, 0, v.width / scale, v.height / scale], c = document.createElement('canvas'); c.width = Math.round((x1 - x0) * scale); c.height = Math.round((y1 - y0) * scale);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); await pg.render({ canvasContext: g, viewport: pg.getViewport({ scale, offsetX: -x0 * scale, offsetY: -y0 * scale }) }).promise; pg.cleanup(); return tidy ? trim(c) : c;
  };
  /* cut off the empty white edges, so a figure is as big as it can be on a phone */
  function trim(c) { const g = c.getContext('2d'), w = c.width, h = c.height, d = g.getImageData(0, 0, w, h).data; let a = w, b = h, x = 0, y = 0; for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i += 2) { const k = (j * w + i) * 4; if (d[k] < 232 || d[k + 1] < 232 || d[k + 2] < 232) { if (i < a) a = i; if (i > x) x = i; if (j < b) b = j; if (j > y) y = j; } } if (x <= a || y <= b) return null; a = Math.max(0, a - 8); b = Math.max(0, b - 8); const o = document.createElement('canvas'); o.width = Math.min(w, x + 10) - a; o.height = Math.min(h, y + 10) - b; o.getContext('2d').drawImage(c, a, b, o.width, o.height, 0, 0, o.width, o.height); return o; }

  /* ---------------- which topic is each question about? ---------------- */
  const IN = { p1: [[/tropical storm|typhoon|hurricane|cyclone|weather|rainfall pattern|atmospheric circulation|storm/i, 'weather'], [/climate change|greenhouse|arctic|carbon dioxide|global (?:surface )?temperature|sea level|mitigat|ice extent/i, 'climate'], [/earthquake|volcan|tectonic|plate margin|lava|magma|tsunami/i, 'tectonics']], p2: [[/hot desert|desertif|cold environment|polar|tundra|extreme environment/i, 'deserts'], [/rainforest|deforest|logging/i, 'rainforests'], [/food (?:web|chain)|ecosystem|producer|consumer|nutrient/i, 'ecosystems']] };
  const topicOf = (paper, q, was) => { const s = (q.intro || '') + ' ' + q.text; if (paper === 1) { if (q.q > 2) return ['coasts', 'rivers', 'ice'][q.q - 3]; const f = IN['p' + q.q].find(x => x[0].test(q.text)) || IN['p' + q.q].find(x => x[0].test(s)); return f ? f[1] : was || (q.q === 1 ? 'hazards' : 'ecosystems'); } if (paper === 2) return ['urban', 'economic', 'resources', 'foodopt', 'resources', 'energyopt'][q.q - 1]; return q.q < 4 ? 'issue' : 'fieldwork'; };
  const OTHER = { ice: 'Glacial landscapes', foodopt: 'Food option', energyopt: 'Energy option' }; /* options this school doesn't take */
  P.topicName = t => OTHER[t] || (G.topicOf(t) || {}).name || t; P.mine = q => !OTHER[q.t];

  async function sort(id) {
    const old = P.set[id] || { id, files: {} }, o = { id, v: V, files: old.files, qs: [], figs: {}, ins: {}, key: [], ms: {}, gone: [] }, F = o.files;
    if (F.qp) { const r = G.splitPaper(await wordsOf(await P.doc(F.qp))); let was = ''; r.qs.forEach(q => { q.t = was = topicOf(+id.slice(-1), q, r.qs.some(z => z.q === q.q && z.n < q.n) ? was : ''); }); o.qs = r.qs; o.figs = r.figs; o.gone = r.gone; }
    for (const k of ['ins', 'pm']) if (F[k]) { const f = G.splitInsert(await wordsOf(await P.doc(F[k]))); Object.keys(f).forEach(n => { if (n === 'key') o.key = f[n].map(p => [F[k], p]); else (o.ins[n] = o.ins[n] || []).push(...f[n].map(p => [F[k], p])); }); }
    if (F.ms) o.ms = G.splitScheme(await wordsOf(await P.doc(F.ms)));
    o.qs.forEach(q => { q.key = G.keyOf(q, o.ms[q.id]); }); Object.values(o.ms).forEach(m => { delete m.t; }); P.set[id] = o; await put('p', o); return o;
  }
  const lastMock = () => G.MOCKS.map(m => G.mockDate(m)).sort().pop();
  /* June 2025 might be the mock, so it is kept out of sight until the last mock is over */
  P.hidden = w => w.y === 2025 && w.m === 6 && Math.round(G.day()) <= Date.parse(lastMock() + 'T00:00:00Z') / 864e5;
  P.add = async (list, step) => {
    await P.load(); const res = { good: [], hid: 0, other: [], bad: [] }, touched = new Set(); try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* not on this browser */ }
    for (let i = 0; i < list.length; i++) {
      step(i / list.length * .6, `Opening ${i + 1} of ${list.length}`); let doc = null;
      try { const data = await list[i].arrayBuffer(); doc = await openPdf(data); const w = G.whichPaper(await wordsOf(doc, 2), list[i].name); if (!w || !w.id || !w.kind || w.kind === 'report') res.other.push(list[i].name); else if (P.hidden(w)) res.hid++; else { const fid = w.id + '|' + w.kind; await put('f', { id: fid, name: list[i].name, data }); if (docs.has(fid)) docs.delete(fid); const p = P.set[w.id] = P.set[w.id] || { id: w.id, files: {}, qs: [], figs: {}, ins: {}, ms: {}, gone: [], key: [] }; p.files[w.kind] = fid; touched.add(w.id); res.good.push(fid); } } catch (e) { if (e.message === 'reader') throw e; console.warn(e.message); res.bad.push(list[i].name); }
      if (doc) doc.destroy();
    }
    const T = Array.from(touched); for (let i = 0; i < T.length; i++) { step(.6 + .4 * i / T.length, `Splitting ${G.paperName(T[i])}`); try { await sort(T[i]); } catch (e) { console.warn(e); res.bad.push(G.paperName(T[i])); } } step(1, 'Done'); res.papers = T; return res;
  };
  P.remove = async id => { const p = P.set[id]; if (!p) return; for (const k of Object.values(p.files)) { memF.delete(k); docs.delete(k); await tx('f', 'readwrite', o => o.delete(k)); } delete P.set[id]; await tx('p', 'readwrite', o => o.delete(id)); };
  /* papers with questions, newest first */
  P.list = () => Object.values(P.set).filter(p => p.qs.length && !P.hidden({ y: +p.id.slice(0, 4), m: +p.id.slice(5, 7) })).sort((a, b) => a.id < b.id ? 1 : -1);
  P.q = key => { const [id, n] = key.split('|'), p = P.set[id]; return p ? p.qs.find(q => q.id === n) : null; };
  P.keys = f => P.list().flatMap(p => p.qs.filter(q => P.mine(q) && (!f || f(q, p))).map(q => p.id + '|' + q.id));
  /* every picture a question needs: [file, box]. The figures in the paper first, then pages from the insert or booklet */
  P.figsOf = (p, q) => { const L = []; q.figs.slice().sort((a, b) => a - b).forEach(f => { (p.figs[f] || []).forEach(b => L.push([p.files.qp, b, 'Figure ' + f])); (p.ins[f] || []).forEach(b => L.push([b[0], [b[1]], 'Figure ' + f + ((p.figs[f] || []).length ? ': map key' : '')])); }); if (p.key.length && /map|grid|distance|direction/i.test(q.text + (q.intro || ''))) p.key.forEach(b => L.push([b[0], [b[1]], 'Map key'])); return L; };
  P.missing = (p, q) => q.figs.filter(f => !(p.figs[f] || []).length && !(p.ins[f] || []).length);
})();
