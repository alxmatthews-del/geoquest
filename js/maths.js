/* Every formula in the game lives here, once. Content and games call these; nothing is typed in by hand. */
(function () {
  const G = (window.G = window.G || {});
  /* halves round away from zero, as on paper: 2.425 is 2.43 */
  const r2 = n => (Math.sign(n) * Math.round((Math.abs(n) + 1e-9) * 100) / 100) || 0;
  const M = {
    r2,
    revenue: (price, qty) => r2(price * qty),
    totalCost: (fixed, variableEach, qty) => r2(fixed + variableEach * qty),
    profit: (revenue, totalCosts) => r2(revenue - totalCosts),
    leaves: (price, variableEach) => r2(price - variableEach),
    breakEvenExact: (fixed, price, variableEach) => fixed / (price - variableEach),
    breakEven: (fixed, price, variableEach) => {
      const gap = price - variableEach;
      if (gap <= 0) return Infinity;
      return Math.ceil(r2(fixed / gap * 1000) / 1000 - 1e-9);
    },
    breakEvenRevenue: (units, price) => r2(units * price),
    marginOfSafety: (sales, breakEven) => sales - breakEven,
    interestPct: (repay, borrowed) => r2((repay - borrowed) / borrowed * 100),
    pctChange: (before, now) => r2((now - before) / before * 100),
    share: (part, whole) => r2(part / whole * 100),
    toPounds: (foreign, rate) => r2(foreign / rate),
    toForeign: (pounds, rate) => r2(pounds * rate),
    netCash: (cashIn, cashOut) => r2(cashIn - cashOut),
    closing: (opening, net) => r2(opening + net),
    /* months: [{in, out}] -> [{open, in, out, net, close}] */
    forecast: (opening, months) => {
      let open = opening;
      return months.map(m => {
        const net = M.netCash(m.in, m.out), close = M.closing(open, net);
        const row = { open, in: m.in, out: m.out, net, close };
        open = close;
        return row;
      });
    }
  };
  G.M = M;

  /* £ formatting. Minus numbers get a real minus sign. */
  G.gbp = n => {
    const a = Math.abs(M.r2(n)), s = Number.isInteger(a) ? a.toLocaleString('en-GB') : a.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (n < 0 && a ? '−£' : '£') + s;
  };
  G.num = n => (n < 0 ? '−' : '') + (Number.isInteger(n) ? Math.abs(n).toLocaleString('en-GB') : String(Math.abs(M.r2(n))));

  /* A tiny calculator. Takes tokens like [30,'/','(',9,'-',4,')'] and gives a number or null. */
  G.evalTokens = function (tokens) {
    let i = 0;
    const peek = () => tokens[i], next = () => tokens[i++];
    function expr() {
      let v = term(); if (v === null) return null;
      while (peek() === '+' || peek() === '-') { const op = next(), t = term(); if (t === null) return null; v = op === '+' ? v + t : v - t; }
      return v;
    }
    function term() {
      let v = factor(); if (v === null) return null;
      while (peek() === '*' || peek() === '/') { const op = next(), t = factor(); if (t === null) return null; if (op === '/' && t === 0) return null; v = op === '*' ? v * t : v / t; }
      return v;
    }
    function factor() {
      const t = next();
      if (t === '-') { const f = factor(); return f === null ? null : -f; }
      if (typeof t === 'number') return t;
      if (t === '(') { const v = expr(); if (next() !== ')') return null; return v; }
      return null;
    }
    if (!tokens.length) return null;
    const v = expr();
    return i === tokens.length && v !== null && isFinite(v) ? v : null;
  };

  /* Repeatable random numbers, so reopening a step shows the very same numbers. */
  G.rng = function (seed) {
    let a = seed >>> 0;
    const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const r = {
      f,
      int: (lo, hi, step) => { step = step || 1; return lo + step * Math.floor(f() * (Math.floor((hi - lo) / step) + 1)); },
      pick: arr => arr[Math.floor(f() * arr.length)],
      shuffle: arr => { const x = arr.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; },
      sample: (arr, n) => r.shuffle(arr).slice(0, n)
    };
    return r;
  };
  G.seed = () => Math.floor(Math.random() * 4294967295);
})();
