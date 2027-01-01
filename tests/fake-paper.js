/* A made-up exam paper and mark scheme, laid out like the real ones, so Past Papers can be tested. Every question here is our own. */
const pdf = pages => {
  const out = [], off = [], add = s => { off.push(out.join('').length); out.push(`${off.length} 0 obj\n${s}\nendobj\n`); }; out.push('%PDF-1.4\n'); const n = pages.length, esc = s => s.replace(/[\\()]/g, '\\$&');
  add('<</Type/Catalog/Pages 2 0 R>>'); add(`<</Type/Pages/Count ${n}/Kids[${pages.map((_, i) => `${4 + i * 2} 0 R`).join(' ')}]>>`); add('<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>');
  pages.forEach((L, i) => { const c = L.map(x => x.length === 5 ? `0.3 0.6 0.5 rg ${x[1]} ${842 - x[2] - x[4]} ${x[3]} ${x[4]} re f` : `0 g BT /F1 10 Tf ${x[0]} ${842 - x[1]} Td (${esc(x[2])}) Tj ET`).join('\n'); add(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 3 0 R>>>>/Contents ${5 + i * 2} 0 R>>`); add(`<</Length ${c.length}>>\nstream\n${c}\nendstream`); });
  const at = out.join('').length; out.push(`xref\n0 ${off.length + 1}\n0000000000 65535 f \n${off.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size ${off.length + 1}/Root 1 0 R>>\nstartxref\n${at}\n%%EOF`); return Buffer.from(out.join(''), 'latin1');
};
const no = (y, q, n) => [[51, y, '0'], [68, y, String(q)], [82, y + 1, '.'], [94, y, String(n)]], marks = (y, m) => [484, y, `[${m} mark${m > 1 ? 's' : ''}]`];
exports.paper = (date, subject) => pdf([
  [[45, 120, 'GCSE'], [45, 150, subject || 'GEOGRAPHY 8035/1'], [45, 170, 'Paper 1'], [45, 190, date], [45, 210, 'Time allowed: 1 hour 30 minutes']],
  [[115, 70, 'Study Figure 1, a drawing of a made-up plate margin.'], [268, 95, 'Figure 1'], ['r', 120, 120, 300, 120], ...no(300, 1, 1), [115, 300, 'Which one of these is found at this plate margin?'], marks(315, 1), [115, 330, 'Shade one circle only.'], [115, 350, 'A'], [140, 350, 'A glacier'], [115, 370, 'B'], [140, 370, 'A spit'], [115, 390, 'C'], [140, 390, 'A volcano'], [115, 410, 'D'], [140, 410, 'A meander'],
    ...no(470, 1, 2), [115, 470, 'Explain how earthquakes happen at plate margins.'], marks(485, 4), [115, 520, '______________________________'], [115, 545, '______________________________']],
  [[115, 70, 'Study Figure 2, a drawing of a made-up beach.'], [268, 95, 'Figure 2'], ['r', 120, 120, 300, 90], ...no(260, 3, 1), [115, 260, 'Using Figure 2, describe the shape of the beach.'], marks(275, 2), [115, 310, '______________________________']]
]);
exports.scheme = date => pdf([
  [[45, 120, 'GCSE GEOGRAPHY 8035/1'], [45, 150, 'Paper 1 Mark scheme'], [45, 170, date]],
  [[48, 100, '01'], [101, 100, '1'], [134, 100, 'Which one of these is found at this plate margin?'], [530, 100, '1'], [134, 120, 'C. A volcano (1)'], [48, 200, '01'], [101, 200, '2'], [134, 200, 'Explain how earthquakes happen at plate margins.'], [530, 200, '4'], [134, 220, 'Plates stick, pressure builds up and they slip.'], [48, 400, '03'], [101, 400, '1'], [134, 400, 'Using Figure 2, describe the shape of the beach.'], [530, 400, '2'], [134, 420, 'It is long and narrow.']]
]);
