const fs = require('fs');
const path = require('path');

const input = path.resolve(__dirname, 'fontes', 'doc.md');
const output = path.resolve(__dirname, '..', 'data', 'doc-questions.json');

const raw = fs.readFileSync(input, 'utf8');
const lines = raw.split(/\r?\n/);

let currentCategory = null;
const categories = {};

function addQuestion(cat, q) {
  if (!categories[cat]) categories[cat] = [];
  categories[cat].push(q);
}

function parseOptionsFromText(text) {
  const parts = text.split(/(?=[A-D]\))/g).map(p => p.trim()).filter(Boolean);
  const opts = [];
  for (const p of parts) {
    const m = p.match(/^([A-D])\)\s*(.*)$/s);
    if (m) opts.push({ id: m[1].toLowerCase(), texto: m[2].trim() });
    else if (p) opts.push({ id: '', texto: p });
  }
  return opts;
}

for (let i = 0; i < lines.length; i++) {
  let line = lines[i];
  if (!line) continue;
  const trimmed = line.trim();
  if (!trimmed) continue;

  // detect category markers
  if (/^Escolha a Categoria:/i.test(trimmed)) {
    let j = i + 1;
    while (j < lines.length && !lines[j].trim()) j++;
    if (j < lines.length) {
      currentCategory = lines[j].trim();
      i = j;
    }
    continue;
  }

  // skip header
  if (/^#\s*\t?Pergunta/i.test(trimmed)) continue;

  // detect question start: line beginning with number + tab
  const qMatch = line.match(/^\s*(\d+)\t(.*)$/);
  if (qMatch) {
    const num = qMatch[1];
    let pergunta = qMatch[2].trim();
    // there may be more tab-separated columns on the same line
    const cols = line.split('\t').map(c => c.trim());
    // cols: [num, pergunta, opcoes?, correta?, cabecalho?, data?]
    let opts = [];
    let correta = null;
    let cab = currentCategory || 'uncategorized';
    let data = null;

    if (cols.length >= 3 && /[A-D]\)/.test(cols[2])) {
      opts = parseOptionsFromText(cols[2]);
    }
    if (cols.length >= 4 && cols[3]) {
      const c = cols[3].trim();
      const m = c.match(/^([A-D])$/i);
      if (m) correta = m[1].toLowerCase();
      else if (/^[A-Z]$/i.test(c)) correta = c.toLowerCase();
      else if (/[A-D]\)/.test(c)) {
        const maybeOpts = parseOptionsFromText(c);
        if (maybeOpts.length > 0 && opts.length === 0) opts = maybeOpts;
      }
    }
    if (cols.length >= 5 && cols[4]) cab = cols[4] || cab;
    if (cols.length >= 6 && cols[5]) data = cols[5] || null;

    // read following lines to collect options / correta / data if not present
    let j = i + 1;
    for (; j < lines.length; j++) {
      const l = lines[j].trim();
      if (!l) continue;
      if (/^\d+\t/.test(lines[j])) break; // next question

      // option lines like 'A) text' or inline 'A) x B) y'
      if (/^[A-D]\)\s*/.test(l)) {
        const more = parseOptionsFromText(l);
        opts = opts.concat(more);
        continue;
      }

      // inline options on same physical line
      if (/[A-D]\)/.test(l) && !/^[A-D]$/.test(l)) {
        const more = parseOptionsFromText(l);
        opts = opts.concat(more);
        continue;
      }

      // single letter line — correct answer
      if (/^[A-D]$/i.test(l)) {
        correta = l.toLowerCase();
        continue;
      }

      // date-like line (simple heuristic)
      if (/\d{1,2}\/\d{1,2}\/\d{2,4}/.test(l) || /\d{2}:\d{2}/.test(l)) {
        data = l;
        continue;
      }

      // fallback: if line looks like a header/cabecalho
      if (l.length > 0 && l.length < 60 && !/[?]$/.test(l) && !/[A-D]\)/.test(l)) {
        cab = l;
        continue;
      }
    }

    i = j - 1;

    const q = {
      id: String(num).trim(),
      pergunta: pergunta || '',
      opcoes: opts,
      correta: correta,
      cabecalho: cab || null,
      data: data || null,
    };

    addQuestion(cab, q);
    continue;
  }

  // fallback: treat short lines as category labels
  if (/^[a-z_\- ]{2,50}$/i.test(trimmed) && trimmed.length < 40) {
    currentCategory = trimmed;
  }
}

// write output
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, JSON.stringify(categories, null, 2), 'utf8');
console.log('Wrote', output);
