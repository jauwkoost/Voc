// Controleert interne links, afbeeldingen en het contactformulier
import { spawn } from 'node:child_process';
import { readFileSync, readdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
const DATA = mkdtempSync(tmpdir() + '/voc-'), U = 'http://127.0.0.1:3999', fout = [];
const p = spawn('node', ['server.mjs'], { env: { ...process.env, PORT: 3999, DATA, SMTP_HOST: '' }, stdio: 'inherit' });
try {
  for (let i = 0; i < 50; i++) { try { await fetch(U + '/gezond'); break; } catch { await new Promise(r => setTimeout(r, 100)); } }
  const bestanden = readdirSync('dist', { recursive: true }).filter(f => f.endsWith('.html')), gezien = new Set();
  for (const f of bestanden) {
    const h = readFileSync('dist/' + f, 'utf8');
    if (/undefined|\[object|NaN/.test(h)) fout.push(`${f}: bevat een lege waarde`);
    if ((h.match(/<h1/g) || []).length !== 1) fout.push(`${f}: niet precies één h1`);
    for (const [, a] of h.matchAll(/(?:href|src)="(\/[^"]*)"/g)) gezien.add(a);
  }
  for (const a of gezien) { const r = await fetch(U + a, { redirect: 'manual' }); if (r.status !== 200) fout.push(`${a}: ${r.status}`); }
  for (const a of ['/slag/matanzas', '/slag/kaap-st-vincent', '/slag/eerste-reis-oost-indie']) { const r = await fetch(U + a); if (!r.redirected || r.status !== 200) fout.push(`${a}: geen doorverwijzing`); }
  for (const a of ['/bestaat-niet', '/..%2fserver.mjs', '/%00', '/%']) { const r = await fetch(U + a); if (r.status !== 404) fout.push(`${a}: ${r.status}, verwacht 404`); }
  const post = d => fetch(U + '/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
  if ((await post({ naam: 'Test', email: 'fout', bericht: 'x' })).status !== 400) fout.push('ongeldig adres geaccepteerd');
  if ((await post({ naam: 'Test', email: 'a@b.nl', bericht: 'Hallo' })).status !== 200) fout.push('bericht geweigerd');
  if (JSON.parse(readFileSync(DATA + '/berichten.jsonl', 'utf8')).bericht !== 'Hallo') fout.push('bericht niet bewaard');
  console.log(`${bestanden.length} pagina's en ${gezien.size} adressen gecontroleerd`);
} finally { p.kill(); }
if (fout.length) { console.error(fout.join('\n')); process.exit(1); }
