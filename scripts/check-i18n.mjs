// Confere as traduções: para cada idioma, lista os textos usados com t('...') que
// ainda não estão no dicionário da área (src/locales/<idioma>/<área>.js) e as
// chaves do dicionário que o código não usa mais.
// Uso: node scripts/check-i18n.mjs [--strict]   (--strict sai com erro se faltar algo)
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const src = join(root, 'src');
const strict = process.argv.includes('--strict');

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

// Literal de string JS simples: '...' ou "..." (sem template com ${}).
const STR = String.raw`'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"`;
const unescape = (s) => s.replace(/\\(['"\\])/g, '$1').replace(/\\n/g, '\n');

const used = new Map(); // ns -> Map(texto -> [arquivos])
function use(ns, text, file) {
  if (!used.has(ns)) used.set(ns, new Map());
  const m = used.get(ns);
  if (!m.has(text)) m.set(text, new Set());
  m.get(text).add(relative(root, file).split(sep).join('/'));
}

for (const file of walk(src).filter((f) => /\.(jsx?|mjs)$/.test(f) && !f.includes(`${sep}locales${sep}`))) {
  const code = readFileSync(file, 'utf8');
  // Variáveis ligadas a uma área: const t = useT('area');  const tx = useT();
  const bindings = new Map();
  for (const m of code.matchAll(/const\s+(\w+)\s*=\s*useT\(\s*(?:'([\w-]+)')?\s*\)/g)) bindings.set(m[1], m[2] || 'common');
  // tr(...) do usePageMeta é a área "meta"
  if (file.endsWith(`usePageMeta.js`)) {
    bindings.set('tr', 'meta');
    for (const m of code.matchAll(new RegExp(String.raw`(?:title|description):\s*(?:${STR})`, 'g'))) use('meta', unescape(m[1] ?? m[2]), file);
    for (const m of code.matchAll(new RegExp(String.raw`const QUIZ_DESCRIPTION =\s*(?:${STR})`, 'g'))) use('meta', unescape(m[1] ?? m[2]), file);
  }
  // translate(locale, 'area', '...')
  for (const m of code.matchAll(new RegExp(String.raw`translate\(\s*\w+\s*,\s*'([\w-]+)'\s*,\s*(?:${STR})`, 'g'))) use(m[1], unescape(m[2] ?? m[3]), file);
  // msg('...'): textos marcados fora do componente, na área do arquivo (a do primeiro useT, ou common).
  const fileNs = bindings.size ? [...bindings.values()].find((ns) => ns !== 'meta') || 'common' : 'common';
  for (const m of code.matchAll(new RegExp(String.raw`\bmsg\(\s*(?:${STR})`, 'g'))) use(fileNs, unescape(m[1] ?? m[2]), file);
  for (const [name, ns] of bindings) {
    for (const m of code.matchAll(new RegExp(String.raw`\b${name}(?:\.rich)?\(\s*(?:${STR})`, 'g'))) use(ns, unescape(m[1] ?? m[2]), file);
  }
}

const localesDir = join(src, 'locales');
let missingTotal = 0;
async function loadDict(locale, ns) {
  try {
    return (await import(pathToFileURL(join(localesDir, locale, `${ns}.js`)).href)).default;
  } catch {
    return {}; // área sem dicionário: tudo falta
  }
}
// Textos de common valem em qualquer área (o useT cai no common quando a área não tem o texto).
const usedAnywhere = new Set([...used.values()].flatMap((m) => [...m.keys()]));
for (const locale of readdirSync(localesDir)) {
  const common = await loadDict(locale, 'common');
  for (const [ns, texts] of [...used].sort()) {
    const dict = await loadDict(locale, ns);
    const missing = [...texts.keys()].filter((t) => !(t in dict) && !(t in common));
    const unused = Object.keys(dict).filter((k) => (ns === 'common' ? !usedAnywhere.has(k) : !texts.has(k)));
    missingTotal += missing.length;
    if (missing.length || unused.length) {
      console.log(`\n${locale}/${ns}.js: ${missing.length} sem tradução, ${unused.length} sem uso`);
      for (const t of missing) console.log(`  - falta: ${JSON.stringify(t)}  (${[...texts.get(t)].join(', ')})`);
      for (const t of unused) console.log(`  - sem uso: ${JSON.stringify(t)}`);
    }
  }
}
console.log(missingTotal ? `\n${missingTotal} textos sem tradução.` : 'Traduções completas.');
if (strict && missingTotal) process.exit(1);
