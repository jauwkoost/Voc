// Kleine webserver: levert dist/ uit en neemt contactberichten aan
import { createServer } from 'node:http';
import { createReadStream, statSync, appendFileSync, mkdirSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';

const { PORT = 3000, DATA = './data', SMTP_HOST, SMTP_PORT = 587, SMTP_USER, SMTP_PASS, MAIL_VAN, MAIL_NAAR } = process.env;
const WORTEL = resolve('dist');
const TYPE = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };
// Oude adressen van de vorige site
const VERHUISD = { '/slag/matanzas': '/slag/verovering-zilvervloot', '/slag/kaap-st-vincent': '/slag/driedaagse-zeeslag', '/slag/eerste-reis-oost-indie': '/slag/tweede-schipvaart' };
mkdirSync(DATA, { recursive: true });

let post;
if (SMTP_HOST && MAIL_NAAR) {
  const { default: mailer } = await import('nodemailer');
  post = mailer.createTransport({ host: SMTP_HOST, port: +SMTP_PORT, secure: +SMTP_PORT === 465, auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined });
}

const teller = new Map();
setInterval(() => teller.clear(), 3600e3).unref();

const json = (res, code, d) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(d)); };
const lees = req => new Promise((ok, fout) => { let b = ''; req.setEncoding('utf8'); req.on('data', d => { b += d; if (b.length > 20000) { fout(new Error('te groot')); req.destroy(); } }); req.on('end', () => ok(b)); req.on('error', fout); });

async function contact(req, res) {
  let d;
  try { const b = await lees(req); d = (req.headers['content-type'] || '').includes('json') ? JSON.parse(b) : Object.fromEntries(new URLSearchParams(b)); } catch { return json(res, 400, { fout: 'Het bericht kon niet worden gelezen.' }); }
  const s = (k, n) => String(d?.[k] ?? '').trim().slice(0, n);
  if (s('website', 10)) return json(res, 200, { ok: true });
  const naam = s('naam', 100).replace(/[\r\n]+/g, ' '), email = s('email', 200), bericht = s('bericht', 5000);
  if (!naam || !bericht || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) return json(res, 400, { fout: 'Vul je naam, een geldig e-mailadres en een bericht in.' });
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',').pop().trim();
  const n = (teller.get(ip) || 0) + 1; teller.set(ip, n);
  if (n > 5) return json(res, 429, { fout: 'Je hebt al een paar berichten gestuurd. Probeer het over een uur opnieuw.' });
  try { appendFileSync(join(DATA, 'berichten.jsonl'), JSON.stringify({ tijd: new Date().toISOString(), naam, email, bericht }) + '\n'); } catch (e) { console.error('Opslaan mislukt:', e.message); return json(res, 500, { fout: 'Het bericht kon niet worden opgeslagen. Probeer het later opnieuw.' }); }
  // Het bericht is bewaard; een mailstoring mag de bezoeker niet raken
  post?.sendMail({ from: MAIL_VAN || SMTP_USER, to: MAIL_NAAR, replyTo: email, subject: `Helden van de VOC: bericht van ${naam}`, text: `${bericht}\n\n${naam}\n${email}` }).catch(e => console.error('Mail mislukt:', e.message));
  json(res, 200, { ok: true });
}

function stuur(req, res, pad, code = 200) {
  const st = statSync(pad), ext = extname(pad), tag = `"${st.size}-${Math.round(st.mtimeMs)}"`;
  const h = { 'Content-Type': TYPE[ext] || 'application/octet-stream', ETag: tag, 'Cache-Control': ext === '.html' ? 'no-cache' : req.url.includes('?v=') || ext === '.woff2' ? 'public, max-age=31536000, immutable' : 'public, max-age=86400' };
  if (code === 200 && req.headers['if-none-match'] === tag) { res.writeHead(304, h); return res.end(); }
  res.writeHead(code, { ...h, 'Content-Length': st.size });
  req.method === 'HEAD' ? res.end() : createReadStream(pad).pipe(res);
}

createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin'); res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  let p;
  try { p = decodeURIComponent(req.url.split('?')[0]); } catch { p = '/404'; }
  if (p === '/gezond') return json(res, 200, { ok: true });
  if (p === '/api/contact') return req.method === 'POST' ? contact(req, res) : json(res, 405, { fout: 'Alleen POST.' });
  if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { fout: 'Niet toegestaan.' });
  if (p.length > 1 && p.endsWith('/')) p = p.replace(/\/+$/, '') || '/';
  if (p === '/404') return stuur(req, res, join(WORTEL, '404/index.html'), 404);
  if (VERHUISD[p]) { res.writeHead(301, { Location: VERHUISD[p] }); return res.end(); }
  const doel = normalize(join(WORTEL, p));
  if (!p.includes('\0') && (doel === WORTEL || doel.startsWith(WORTEL + '/'))) for (const f of [doel, join(doel, 'index.html')]) { try { if (statSync(f).isFile()) return stuur(req, res, f); } catch {} }
  stuur(req, res, join(WORTEL, '404/index.html'), 404);
}).listen(+PORT, () => console.log(`Luistert op poort ${PORT}${post ? '' : ' (zonder e-mail; berichten staan in ' + DATA + '/berichten.jsonl)'}`));
