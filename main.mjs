// Fastest Nested JSON Flattener to Dotted CSV (make.fun bounty entry).
//
// Reads the single /input/<id>.in file: a JSON array of objects. Nested
// plain objects flatten into dotted column names (user.name, a.b.c);
// arrays stay compact JSON text; null and missing fields are empty cells;
// an empty object names no column. Columns are every name any row has,
// sorted in JavaScript's default string order (UTF-16 code units over the
// whole dotted name). Output is CSV with LF line ends, quoting a field
// exactly when it holds a comma, a double quote, an LF or a CR, with inner
// quotes doubled. Least CPU time wins, so the hot paths avoid work:
// a null-prototype object as the column registry (keys like "__proto__"
// stay ordinary), rows kept as flat [columnIndex, cellText] pairs, and
// sparse rows emitted as comma runs instead of joining hundreds of empty
// slots. Dense tables take the fill-and-join path instead.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const file = readdirSync(inDir).find((f) => f.endsWith('.in'));
const rows = JSON.parse(readFileSync(inDir + '/' + file, 'utf8'));

const colIdx = Object.create(null);
const colNames = [];

// Quote only where the rules demand it; most fields need no quotes, so the
// clean path is four failed indexOf scans and the string itself.
function quoted(s) {
  return s.indexOf(',') < 0 && s.indexOf('"') < 0 && s.indexOf('\n') < 0 && s.indexOf('\r') < 0
    ? s
    : '"' + s.replace(/"/g, '""') + '"';
}

function put(name, cellText, out) {
  let i = colIdx[name];
  if (i === undefined) {
    i = colNames.length;
    colIdx[name] = i;
    colNames.push(name);
  }
  out.push(i, cellText);
}

// Flatten one object into `out` as alternating [columnIndex, cellText].
function walk(obj, prefix, out) {
  for (const k in obj) {
    const v = obj[k];
    const name = prefix === '' ? k : prefix + '.' + k;
    if (v !== null && typeof v === 'object') {
      if (Array.isArray(v)) put(name, quoted(JSON.stringify(v)), out);
      else walk(v, name, out);
    } else if (v === null) {
      put(name, '', out);
    } else if (typeof v === 'string') {
      put(name, quoted(v), out);
    } else {
      // Numbers print as JSON.stringify prints them; true/false as-is.
      put(name, '' + v, out);
    }
  }
}

const flatRows = new Array(rows.length);
let totalCells = 0;
for (let r = 0; r < rows.length; r++) {
  const out = [];
  walk(rows[r], '', out);
  flatRows[r] = out;
  totalCells += out.length;
}

// Default sort: UTF-16 code-unit order over the whole dotted name.
const sorted = colNames.slice().sort();
const n = sorted.length;
const pos = new Int32Array(n);
for (let i = 0; i < n; i++) pos[colIdx[sorted[i]]] = i;

let output;
if (rows.length > 0 && n * rows.length * 4 <= totalCells * 3) {
  // Dense table (average row fills at least two thirds of the columns):
  // one reusable buffer, fill the row's cells, join, clear touched slots.
  const parts = new Array(rows.length + 1);
  parts[0] = sorted.map(quoted).join(',');
  const buf = new Array(n).fill('');
  for (let r = 0; r < rows.length; r++) {
    const out = flatRows[r];
    for (let j = 0; j < out.length; j += 2) buf[pos[out[j]]] = out[j + 1];
    parts[r + 1] = buf.join(',');
    for (let j = 0; j < out.length; j += 2) buf[pos[out[j]]] = '';
  }
  output = parts.join('\n') + '\n';
} else {
  // Sparse table: sort each row's few cells by column position (insertion
  // sort, in place) and emit the empty stretches as comma runs.
  const parts = [sorted.map(quoted).join(','), '\n'];
  for (let r = 0; r < rows.length; r++) {
    const out = flatRows[r];
    for (let j = 0; j < out.length; j += 2) out[j] = pos[out[j]];
    for (let j = 2; j < out.length; j += 2) {
      const p = out[j];
      const c = out[j + 1];
      let m = j - 2;
      while (m >= 0 && out[m] > p) {
        out[m + 2] = out[m];
        out[m + 3] = out[m + 1];
        m -= 2;
      }
      out[m + 2] = p;
      out[m + 3] = c;
    }
    let prev = -1;
    for (let j = 0; j < out.length; j += 2) {
      const p = out[j];
      const commas = prev < 0 ? p : p - prev;
      if (commas > 0) parts.push(','.repeat(commas));
      parts.push(out[j + 1]);
      prev = p;
    }
    const tail = prev < 0 ? n - 1 : n - 1 - prev;
    if (tail > 0) parts.push(','.repeat(tail));
    parts.push('\n');
  }
  output = parts.join('');
}

writeFileSync(outDir + '/' + file.replace(/\.in$/, '.out'), output);
