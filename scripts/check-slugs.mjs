// Confere (e, com --write, atualiza) os redirecionamentos 301 do vercel.json para os
// endereços antigos dos slugs traduzidos: /en/saints/sao-bento -> /en/saints/saint-benedict.
// Roda no npm run lint. Depois de traduzir um slug novo em src/i18n/slugs.js:
//   node scripts/check-slugs.mjs --write
import { readFileSync, writeFileSync } from 'node:fs';
import { PARAM_SLUGS } from '../src/i18n/slugs.js';
import { localizePath } from '../src/i18n/routes.js';

const file = new URL('../vercel.json', import.meta.url);
const config = JSON.parse(readFileSync(file, 'utf8'));

// Um redirecionamento por slug traduzido: do endereço com o slug em português para o novo.
const wanted = [];
for (const [locale, byPattern] of Object.entries(PARAM_SLUGS)) {
  for (const [pattern, byKey] of Object.entries(byPattern)) {
    for (const [key, map] of Object.entries(byKey)) {
      for (const [pt, local] of Object.entries(map)) {
        if (pt === local) continue;
        const target = localizePath(pattern.replace(`:${key}`, pt), locale);
        const source = target.replace(new RegExp(`/${local}$`), `/${pt}`);
        wanted.push({ source, destination: target, permanent: true });
      }
    }
  }
}

const isSlugRedirect = (r) => wanted.some((w) => w.source === r.source);
const others = (config.redirects ?? []).filter((r) => !isSlugRedirect(r));
const current = (config.redirects ?? []).filter(isSlugRedirect);
const same =
  current.length === wanted.length &&
  wanted.every((w) => current.some((c) => c.source === w.source && c.destination === w.destination && c.permanent));

if (process.argv.includes('--write')) {
  // Reescreve só a lista "redirects", um por linha, sem mexer no resto do arquivo.
  // O arquivo pode estar com CRLF (Windows): trabalha com LF e devolve no formato original.
  const raw = readFileSync(file, 'utf8');
  const eol = raw.includes('\r\n') ? '\r\n' : '\n';
  const text = raw.replace(/\r\n/g, '\n');
  const start = text.indexOf('"redirects": [');
  const end = text.indexOf('\n  ],', start);
  if (start < 0 || end < 0) throw new Error('Não achei a lista "redirects" no vercel.json.');
  // Linhas de um redirecionamento de slug (as que este script escreve): saem e voltam atualizadas.
  const ours = /^\s*\{ "source": "([^"]+)", "destination": .*\},?$/;
  const inner = text
    .slice(start + '"redirects": [\n'.length, end)
    .split('\n')
    .filter((l) => !(ours.test(l) && wanted.some((w) => w.source === l.match(ours)[1])))
    .join('\n')
    .replace(/,$/, '');
  const line = (r) => `    { "source": "${r.source}", "destination": "${r.destination}", "permanent": true }`;
  const body = [inner, ...wanted.map(line)].filter(Boolean).join(',\n');
  writeFileSync(file, `${text.slice(0, start)}"redirects": [\n${body}\n  ],${text.slice(end + '\n  ],'.length)}`.replace(/\n/g, eol));
  JSON.parse(readFileSync(file, 'utf8')); // confere que o JSON continua válido
  console.log(`vercel.json: ${wanted.length} redirecionamentos de slugs traduzidos.`);
} else if (!same) {
  console.error('vercel.json desatualizado em relação a src/i18n/slugs.js. Rode: node scripts/check-slugs.mjs --write');
  process.exit(1);
} else {
  console.log(`Slugs traduzidos: ${wanted.length} redirecionamentos 301 em dia.`);
}
