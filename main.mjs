// Fastest Nested JSON Flattener to Dotted CSV.
// Reads a JSON array of objects from /input/<id>.in (or $MAKEFUN_INPUT_DIR),
// writes the flattened, dotted-column CSV table to /output/<id>.out
// (or $MAKEFUN_OUTPUT_DIR). Node.js stdlib only, deterministic.
//
// Strategy: one JSON.parse, one iterative (stack) flatten pass per row into
// [column, cell] pairs, columns collected in a Set and sorted once with
// JavaScript's default UTF-16 sort, then each row emitted by filling a
// pre-sized cell array. Arrays stay compact JSON.stringify text; null and
// missing fields are empty cells; fields are quoted only when they hold
// a comma, a double quote, LF or CR (RFC 4180, quotes doubled).
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const NEED_QUOTE = /[",\r\n]/;

// Quote a CSV field exactly when it holds a comma, a double quote, a line
// feed or a carriage return; inner double quotes are doubled. The replace
// runs only when the field actually holds a quote, so the common
// comma/newline case costs one scan instead of two.
function quote(s) {
  if (!NEED_QUOTE.test(s)) return s;
  return '"' + (s.indexOf('"') < 0 ? s : s.replace(/"/g, '""')) + '"';
}

// Render one leaf value as its final CSV cell text.
function cell(v) {
  if (v === null) return '';
  const t = typeof v;
  if (t === 'string') return quote(v);
  if (t === 'number' || t === 'boolean') return String(v); // same text as JSON.stringify
  return quote(JSON.stringify(v)); // array: compact JSON text
}

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const inName = readdirSync(inDir)[0];
const outName = inName.endsWith('.in') ? inName.slice(0, -3) + '.out' : inName + '.out';

const rows = JSON.parse(readFileSync(join(inDir, inName), 'utf8'));

// Flatten every row; collect the column set on the way.
const cols = new Set();
const flat = new Array(rows.length);
for (let r = 0; r < rows.length; r++) {
  const pairs = [];
  const stack = [[rows[r], '']];
  while (stack.length) {
    const top = stack.pop();
    const obj = top[0];
    const pre = top[1];
    const keys = Object.keys(obj);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const name = pre ? pre + '.' + k : k;
      const v = obj[k];
      if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
        stack.push([v, name]); // nested plain object: recurse via the stack
      } else {
        cols.add(name);
        pairs.push([name, cell(v)]);
      }
    }
  }
  flat[r] = pairs;
}

// Columns: every name once, sorted by JavaScript's default string order
// (UTF-16 code units, whole names, dots included).
const names = [...cols].sort();
const index = Object.create(null); // null-prototype: __proto__/constructor are safe keys
for (let i = 0; i < names.length; i++) index[names[i]] = i;

const n = names.length;
const out = new Array(rows.length + 1);
out[0] = names.map(quote).join(',');
for (let r = 0; r < rows.length; r++) {
  const cells = new Array(n).fill('');
  const pairs = flat[r];
  for (let i = 0; i < pairs.length; i++) cells[index[pairs[i][0]]] = pairs[i][1];
  out[r + 1] = cells.join(',');
}

writeFileSync(join(outDir, outName), out.join('\n') + '\n', 'utf8');
