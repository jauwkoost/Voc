// Bouwt de hele site als losse HTML-bestanden in dist/
import { cpSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { geoEquirectangular, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import slagen from './inhoud/slagen.mjs';
import helden from './inhoud/helden.mjs';
import verhalen from './inhoud/verhalen.mjs';
import { keerpunten, perioden, schepen, posten, routes } from './inhoud/overig.mjs';

const BASIS = 'https://heldenvandevoc.nl', UIT = 'dist';
const req = createRequire(import.meta.url);
rmSync(UIT, { recursive: true, force: true });
mkdirSync(`${UIT}/letters`, { recursive: true });
cpSync('site', UIT, { recursive: true });
const font = (pak, van, naar) => cpSync(req.resolve(`@fontsource/${pak}/files/${van}.woff2`), `${UIT}/letters/${naar}.woff2`);
font('im-fell-double-pica', 'im-fell-double-pica-latin-400-normal', 'fell');
font('alegreya-sans', 'alegreya-sans-latin-400-normal', 'tekst-400');
font('alegreya-sans', 'alegreya-sans-latin-400-italic', 'tekst-400i');
font('alegreya-sans', 'alegreya-sans-latin-700-normal', 'tekst-700');
const v = f => `/${f}?v=${createHash('md5').update(readFileSync(`site/${f}`)).digest('hex').slice(0, 8)}`;

const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/ - /g, ' – ');
const P = a => a.map(t => `<p>${e(t)}</p>`).join('');
// JPEG-afmetingen, zodat de pagina niet verspringt tijdens het laden
const maat = n => { const b = readFileSync(`site/beeld/${n}.jpg`); let i = 2; while (i < b.length) { const m = b[i + 1], l = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + l; } };
const img = (n, alt, { sizes = '100vw', snel = false } = {}) => {
  const [w, h] = maat(n), klein = existsSync(`site/beeld/${n}-klein.jpg`);
  return `<img src="/beeld/${n}.jpg"${klein ? ` srcset="/beeld/${n}-klein.jpg 760w, /beeld/${n}.jpg ${w}w" sizes="${sizes}"` : ''} width="${w}" height="${h}" alt="${e(alt)}"${snel ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
};

const beelden = {
  chatham: ['Hollandse schepen steken Engelse oorlogsschepen in brand op de Medway', 'Jan van Leyden, 1667-1669. Rijksmuseum'],
  'royal-charles': ['De veroverde Royal Charles voor de Hollandse kust, met de Nederlandse vlag boven de Engelse', 'Jeronymus van Diest (II), 1667. Rijksmuseum'],
  schipvaart: ['Vier grote zeilschepen komen aan voor Amsterdam, omringd door bootjes vol mensen', 'Hendrik Cornelisz Vroom, 1599. Rijksmuseum'],
  gibraltar: ['Een Spaans schip ontploft; mensen en wrakstukken vliegen door de lucht', 'Cornelis Claesz van Wieringen, circa 1621. Rijksmuseum'],
  zilvervloot: ['Prent van de Baai van Matanzas met Spaanse en Nederlandse schepen', 'Prent, 1628. Rijksmuseum'],
  duins: ['Zeeslag met een Nederlands vlaggenschip in het midden en brandende schepen links', 'Simon de Vlieger, de Slag bij Duins'],
  'ter-heijde': ['Tromps Brederode in gevecht met het Engelse vlaggenschip Resolution', 'Jan Abrahamsz Beerstraten, 1653-1666. Rijksmuseum'],
  sont: ['Penschilderij van zinkende en vechtende schepen in de Sont', 'Willem van de Velde de Oude. Rijksmuseum'],
  lowestoft: ['Engelse en Nederlandse vlaggenschepen naast elkaar tijdens de slag', 'Hendrik van Minderhout. National Maritime Museum, Greenwich'],
  vierdaagse: ['Vechtende oorlogsschepen op een ruwe zee, vooraan een zinkend schip', 'Abraham Storck. National Maritime Museum, Greenwich'],
  kijkduin: ['De Gouden Leeuw van Cornelis Tromp vuurt tijdens de slag', 'Willem van de Velde de Jonge. De Gouden Leeuw bij Kijkduin'],
  tasman: ['Portret van een man bij een globe, met zijn vrouw en dochter', 'Toegeschreven aan Jacob Cuyp, circa 1637'],
};
const pos = { chatham: '78% 60%', 'royal-charles': '34% 50%', zilvervloot: '50% 60%', tasman: '40% 20%', 'nova-zembla': '80% 20%', batavia: '40% 40%' };

const alles = [
  ['De geschiedenis', [['Tocht naar Chatham', '/tocht-naar-chatham'], ['Zeehelden', '/zeehelden'], ['Tijdlijn en zeeslagen', '/tijdlijn'], ['Verhalen', '/verhalen']]],
  ['De compagnie', [['De VOC', '/voc'], ['Vroege reizen', '/geschiedenis'], ['Schepen', '/schepen'], ['Handelsposten', '/handelsposten'], ['Vaarroutes', '/kaart'], ['Slavernij', '/slavernij']]],
  ['Deze site', [['Over', '/over'], ['Contact', '/contact']]],
];
const menu = [['Chatham', '/tocht-naar-chatham'], ['Zeehelden', '/zeehelden'], ['Zeeslagen', '/tijdlijn'], ['Verhalen', '/verhalen'], ['De VOC', '/voc'], ['Kaart', '/kaart']];
const vlag = '<svg viewBox="0 0 30 22" aria-hidden="true"><path fill="#ff7a3c" d="M0 0h30v7.4H0z"/><path fill="#fff" d="M0 7.4h30v7.3H0z"/><path fill="#3f86b0" d="M0 14.7h30V22H0z"/></svg>';

const adressen = [];
function pagina(pad, { titel, oms, beeld = 'chatham', ld }, inhoud) {
  const t = pad === '/' ? 'Helden van de VOC: zeehelden en zeeslagen van de Gouden Eeuw' : `${titel} | Helden van de VOC`;
  const deel = menu.find(([, u]) => pad === u || (u === '/zeehelden' && pad.startsWith('/zeeheld/')) || (u === '/tijdlijn' && pad.startsWith('/slag/')) || (u === '/verhalen' && pad.startsWith('/verhaal/')))?.[1];
  const html = `<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(t)}</title><meta name="description" content="${e(oms)}">
<link rel="canonical" href="${BASIS}${pad}"><meta property="og:type" content="${ld ? 'article' : 'website'}"><meta property="og:locale" content="nl_NL"><meta property="og:site_name" content="Helden van de VOC">
<meta property="og:title" content="${e(titel || t)}"><meta property="og:description" content="${e(oms)}"><meta property="og:url" content="${BASIS}${pad}"><meta property="og:image" content="${BASIS}/beeld/${beeld}.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0b1a1f"><link rel="icon" href="/icoon.svg" type="image/svg+xml">
<link rel="preload" href="/letters/fell.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${v('stijl.css')}">
${ld ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: titel, description: oms, inLanguage: 'nl', image: `${BASIS}/beeld/${beeld}.jpg`, mainEntityOfPage: BASIS + pad }).replace(/</g, '\\u003c')}</script>` : ''}
</head><body><a class="sla-over" href="#inhoud">Naar de inhoud</a>
<header class="kop"><div class="binnen"><a class="merk" href="/">${vlag}Helden van de VOC</a><button class="menuknop" aria-expanded="false" aria-controls="menu">Menu</button><nav id="menu" aria-label="Hoofdmenu">${menu.map(([n, u]) => `<a href="${u}"${u === deel ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav></div></header>
<main id="inhoud">${inhoud}</main>
<footer class="voet"><div class="binnen"><div class="kolommen"><div><a class="merk" href="/">${vlag}Helden van de VOC</a><p>Over de zeelieden, schepen en compagnieën van de Republiek, tussen 1595 en 1799.</p></div>${alles.map(([k, l]) => `<div><h2>${k}</h2><ul>${l.map(([n, u]) => `<li><a href="${u}">${n}</a></li>`).join('')}</ul></div>`).join('')}</div>
<p class="klein">De schilderijen en prenten zijn rechtenvrij, de foto van de spiegel is CC BY-SA. De maker en het museum staan bij de beelden.</p></div></footer>
<script src="${v('script.js')}" defer></script></body></html>`;
  const map = pad === '/' ? UIT : UIT + pad;
  mkdirSync(map, { recursive: true });
  writeFileSync(`${map}/index.html`, html);
  if (pad !== '/404') adressen.push(pad);
}

const kopbeeld = (b, wanneer, h1, intro, extra = '', laag = true) => `<div class="held${laag ? ' laag' : ''}${b === 'royal-charles' ? ' rechts' : ''}" style="--pos:${pos[b] || '50% 50%'}">${img(b, beelden[b][0], { snel: true })}<div>${wanneer ? `<p class="wanneer">${e(wanneer)}</p>` : ''}<h1>${e(h1)}</h1><p>${e(intro)}</p>${extra}</div></div><p class="credit">${e(beelden[b][1])}</p>`;
const kaal = (wanneer, h1, intro) => `<div class="kaal"><div class="binnen">${wanneer ? `<p class="wanneer">${e(wanneer)}</p>` : ''}<h1>${e(h1)}</h1><p>${e(intro)}</p></div></div>`;
const top = (b, ...a) => b ? kopbeeld(b, ...a) : kaal(...a);
const feiten = l => `<dl class="feiten">${l.map(([a, b]) => `<div><dt>${e(a)}</dt><dd>${e(b)}</dd></div>`).join('')}</dl>`;
const artikel = l => `<div class="artikel">${l.map(([h, p]) => `<section><h2>${e(h)}</h2><div>${P(p)}</div></section>`).join('')}</div>`;

const chatham = { slug: 'chatham', titel: 'De Tocht naar Chatham', jaar: 1667, uitslag: 'gewonnen', uitslagTekst: 'Nederlandse overwinning', groep: 'Tweede Engelse Oorlog', intro: 'De vloot voer de Medway op, stak de Engelse oorlogsschepen in brand en nam het vlaggenschip mee naar huis.' };
const slagUrl = s => s.slug === 'chatham' ? '/tocht-naar-chatham' : `/slag/${s.slug}`;
const alleSlagen = [...slagen, chatham].sort((a, b) => a.jaar - b.jaar);
const kort = { gewonnen: 'Gewonnen', verloren: 'Verloren', onbeslist: 'Beide kanten zwaar getroffen', reis: 'Reis' };
const rij = s => `<li><a class="rij" href="${slagUrl(s)}"><span class="jaar">${s.jaar}</span><strong>${e(s.titel)}</strong><span class="uitslag ${s.uitslag}">${kort[s.uitslag]}</span><span class="tekst">${e(s.intro)}</span></a></li>`;
const heldKaart = h => `<a href="/zeeheld/${h.slug}">${img(h.beeld, `Portret van ${h.naam}`, { sizes: '(max-width:1000px) 50vw, 280px' })}<h3>${e(h.naam)}</h3><span class="zacht">${e(h.jaren)}</span><p>${e(h.kort)}</p></a>`;
const verhaalKaart = (x, i) => `<a href="/verhaal/${x.slug}"${i < 2 ? ' class="breed"' : ''}>${x.beeld ? img(x.beeld, '') : ''}<div><h3>${e(x.titel)}</h3><p>${e(x.intro)}</p></div></a>`;

// ---------- Voorpagina
pagina('/', { oms: 'Verhalen over Michiel de Ruyter, de Tocht naar Chatham, de Zilvervloot en de schepen van de VOC.', beeld: 'royal-charles' },
  kopbeeld('royal-charles', 'Juni 1667', 'Ze voeren Engeland binnen en namen het vlaggenschip mee', 'De Royal Charles was de trots van de Engelse vloot. Tot Nederlandse zeelieden haar in haar eigen haven veroverden.', '<div class="knoppen"><a class="knop" href="/tocht-naar-chatham">Lees over de Tocht naar Chatham</a></div>', false) +
  `<section class="band"><div class="binnen"><h2>Zeven mannen van de zee</h2><p class="groot lees" style="margin-top:18px">De een begon als touwdraaier, de ander roeide als slaaf op een galei. Ze werden de bekendste zeelieden van het land.</p><div class="galerij">${helden.slice(0, 4).map(heldKaart).join('')}</div><div class="knoppen"><a href="/zeehelden">Bekijk alle zeven zeehelden</a></div></div></section>
  <section class="band donker"><div class="binnen"><h2>De grote slagen</h2><ul class="lijst">${['gibraltar', 'verovering-zilvervloot', 'duins', 'vierdaagse-zeeslag', 'chatham', 'kijkduin'].map(z => rij(alleSlagen.find(s => s.slug === z))).join('')}</ul><div class="knoppen"><a href="/tijdlijn">Bekijk de hele tijdlijn</a></div></div></section>
  <section class="band"><div class="binnen"><h2>Verhalen van schepen die het niet haalden</h2><div class="kaarten">${verhalen.map(verhaalKaart).join('')}</div></div></section>
  <section class="band wit"><div class="binnen duo"><div><h2>Eén compagnie voor heel Azië</h2><p class="groot">In 1602 gingen zes steden samen in de VOC. Iedereen kon een aandeel kopen, van burgemeester tot dienstmeid. Bijna twee eeuwen lang voeren haar schepen tussen Nederland, de Kaap, Java en Japan.</p><div class="knoppen"><a class="knop" href="/voc">Lees over de VOC</a><a href="/kaart">Bekijk de vaarroutes</a></div></div><figure>${img('schipvaart', beelden.schipvaart[0], { sizes: '(max-width:800px) 100vw, 560px' })}<figcaption>${beelden.schipvaart[1]}</figcaption></figure></div></section>`);

// ---------- Chatham
const momenten = [
  [0, '17 juni', 'Voor de Theems', 'De vloot ligt voor de Engelse kust: ruim zestig grote schepen, kleinere vaartuigen en branders. Cornelis de Witt opent de geheime opdracht van de Staten: aanvallen op de Medway. Veel kapiteins vinden het waanzin.'],
  [.29, '20 juni', 'Sheerness valt', 'Willem Joseph van Ghent vaart met een voorhoede vooruit. Het half afgebouwde fort bij de riviermonding wordt beschoten en ingenomen. In Londen slaat de paniek toe.'],
  [.64, '22 juni', 'Door de ketting', 'Bij Gillingham ligt een ijzeren ketting over de rivier. Kapitein Jan van Brakel verovert de Unity, die ervoor ligt, en de ketting breekt. De wachtschepen Matthias en Charles V gaan in vlammen op. De Royal Charles heeft bijna geen bemanning en wordt zonder veel moeite veroverd.'],
  [.84, '23 juni', 'Vuur bij Upnor', 'Onder de kanonnen van Upnor Castle liggen drie van de grootste Engelse schepen, half tot zinken gebracht. Branders steken de Loyal London, de Royal James en de Royal Oak in brand. De Schotse kapitein Archibald Douglas weigert zijn schip te verlaten en komt om.'],
  [.2, '24 juni', 'Met de buit naar huis', 'De Witt besluit te keren. Door smal en ondiep water, met tegenwind, brengen zeelieden de Royal Charles de rivier af. De Engelsen hadden gezegd dat het niet kon.'],
];
const koers = 'M985 62C900 66 800 78 742 128C700 166 716 214 650 232C574 252 560 196 492 214C420 234 446 304 372 312C300 318 312 246 238 262C180 276 196 340 150 392';
const boot = (id, k) => `<g id="${id}"><path d="M-21 3h42l-7 12h-28z" fill="${k}"/><path d="M-2 0v-30M-2-29c14 5 17 17 13 25h-13zM-5-25c-9 5-11 14-8 21h8z" fill="#fff" stroke="#fff" stroke-width="1.6"/></g>`;
const plek = (x, y, n, a = 'start') => `<circle cx="${x}" cy="${y}" r="5" fill="#fff"/><text x="${x + (a === 'end' ? -12 : 12)}" y="${y + 7}" text-anchor="${a}">${n}</text>`;
const vuur = (x, y, vanaf) => `<path class="vuur" data-vanaf="${vanaf}" transform="translate(${x} ${y})" d="M0-24c5 10 13 13 11 25C10 9 4 13 0 13S-11 9-11 1c0-7 6-9 5-16 4 2 6 5 6 8 2-5 2-11 0-17z" fill="#ff8a55"/>`;
pagina('/tocht-naar-chatham', { titel: 'De Tocht naar Chatham', oms: 'Juni 1667: de Nederlandse vloot vaart de Medway op, verbrandt de Engelse oorlogsschepen en neemt de Royal Charles mee. Volg de aanval dag voor dag.', ld: 1 },
  kopbeeld('chatham', '19 - 24 juni 1667', 'De Tocht naar Chatham', 'In vijf dagen brak de Nederlandse vloot door de verdediging van de Medway, verbrandde de grootste Engelse oorlogsschepen en sleepte het vlaggenschip mee.', '', false) +
  `<section class="band"><div class="binnen duo top"><h2>Engeland had geen geld meer</h2><div class="lees"><p class="groot">In 1667 duurde de Tweede Engelse Oorlog al ruim twee jaar. In Londen had eerst de pest huisgehouden en daarna de grote brand.</p><p>Koning Karel II kon zijn matrozen niet meer betalen. Hij legde zijn grootste schepen stil in de rivier de Medway, bij de marinewerf van Chatham, en ging in Breda over vrede praten. Zonder haast, want hij hoopte op betere voorwaarden.</p><p>Raadpensionaris Johan de Witt zag een kans. Als de vloot de schepen in hun eigen haven kon raken, was de oorlog voorbij. Zijn broer Cornelis ging mee om te zorgen dat het ook echt gebeurde.</p></div></div></section>
  <section class="band donker"><div class="binnen"><h2>De aanval, dag voor dag</h2><p class="zacht lees" style="margin-top:14px">Kies een dag en zie waar de vloot was.</p><div class="rivier"><figure><svg viewBox="0 0 1000 450" role="img" aria-label="Schematische kaart van de Medway, van de monding bij Sheerness tot Chatham"><path fill="#2c474f" d="M0 0h1000v450H0z"/><path fill="#0b1a1f" d="M0 0h1000v118c-90-6-170 18-222 58-40-42-120-66-250-78C370 84 180 78 0 60z"/><path d="${koers}" fill="none" stroke="#0b1a1f" stroke-width="46" stroke-linecap="round" pathLength="1" stroke-dasharray=".6 1"/><path d="${koers}" fill="none" stroke="#0b1a1f" stroke-width="28" stroke-linecap="round"/><path id="koers" d="${koers}" fill="none" stroke="#ffffff55" stroke-width="2" stroke-dasharray="3 8"/><text x="40" y="38" style="fill:#c8d3d3">Theems</text>${plek(772, 196, 'Sheerness')}${plek(395, 362, 'Gillingham')}${plek(228, 212, 'Upnor Castle')}${plek(192, 412, 'Chatham')}<path id="ketting" d="M446 246l44 34" stroke="#fff" stroke-width="5" stroke-dasharray="7 5"/>${vuur(424, 262, 2)}${vuur(396, 292, 2)}${vuur(282, 250, 3)}${vuur(254, 254, 3)}${vuur(222, 268, 3)}${boot('buit', '#c8481a')}${boot('vloot', '#ff8a55')}</svg><figcaption>Schematische kaart, niet op schaal.</figcaption></figure><ol>${momenten.map(([f, d, k, t], i) => `<li><button data-plek="${f}" aria-pressed="${!i}"><span>${d}</span><b>${e(k)}</b><span>${e(t)}</span></button></li>`).join('')}</ol></div><p class="zacht lees" style="margin-top:36px">In Engelse boeken staan andere data. Engeland gebruikte toen nog een oudere kalender, die tien dagen achterliep: 22 juni was daar 12 juni.</p></div></section>
  <section class="band"><div class="binnen"><h2>Wie hadden de leiding?</h2><div class="duo top" style="margin-top:40px"><figure>${img('de-witt', 'Cornelis de Witt, met op de achtergrond brandende schepen op de Medway', { sizes: '(max-width:800px) 100vw, 560px' })}<figcaption>Verheerlijking van Cornelis de Witt, naar Jan de Baen. Rijksmuseum</figcaption></figure><div><h3>Cornelis de Witt</h3><p>Afgevaardigde van de Staten-Generaal en broer van Johan. Geen zeeman, wel de man die doorzette toen anderen twijfelden. Vijf jaar later, in het Rampjaar, werden de broers in Den Haag door een menigte vermoord.</p><h3 style="margin-top:28px"><a href="/zeeheld/michiel-de-ruyter">Michiel de Ruyter</a></h3><p>Opperbevelhebber van de vloot, net zestig geworden. Hij was ziek en bleef eerst met de hoofdmacht buiten de rivier. Op 23 juni voer hij in een sloep mee om de aanval bij Upnor van dichtbij te leiden.</p><h3 style="margin-top:28px">Willem Joseph van Ghent</h3><p>Voerde het eskader aan dat de rivier opging en werkte het plan uit. Hij was de eerste commandant van het Regiment de Marine, de voorloper van het Korps Mariniers.</p></div></div></div></section>
  <section class="band donker"><div class="binnen duo"><figure>${img('spiegel', 'Houtsnijwerk met een leeuw, een eenhoorn en het Engelse koningswapen, met de tekst Dieu et mon droit', { sizes: '(max-width:800px) 100vw, 560px' })}<figcaption>De spiegel in het Rijksmuseum. Foto: Vasyatka1, <a href="https://commons.wikimedia.org/wiki/File:Stern_Decoration_of_the_Royal_Charles_(1).jpg">Wikimedia Commons</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.nl">CC BY-SA 4.0</a> (bijgesneden)</figcaption></figure><div><h2>De spiegel van de Royal Charles</h2><p>Het schip was in 1655 gebouwd als de Naseby, voor de republiek van Cromwell. In 1660 haalde het Karel II op uit Scheveningen en kreeg het zijn naam. Het verlies was dus extra pijnlijk.</p><p>Voor de Nederlandse wateren stak het te diep. Het lag een paar jaar in Hellevoetsluis, waar iedereen kon komen kijken, en werd in 1673 voor de sloop verkocht.</p><p>Het houtsnijwerk van de achterkant, met het wapen van de Engelse koning, werd bewaard. Het hangt in het Rijksmuseum in Amsterdam.</p></div></div></section>
  <section class="band"><div class="binnen duo top"><h2>Vijf weken later was het vrede</h2><div class="lees"><p>De Engelsen verloren dertien schepen door brand, twee werden meegenomen en ongeveer dertig brachten ze zelf tot zinken om de rivier te versperren. Aan Nederlandse kant vielen naar schatting vijftig doden.</p><p>Op 31 juli 1667 werd in Breda de vrede getekend. De Republiek mocht Suriname houden en de Acte van Navigatie werd verzacht. Engeland hield Nieuw-Nederland, met de stad die toen al New York heette.</p><p>De VOC had met de tocht niets te maken. Het was een actie van de Staten-Generaal, met de oorlogsvloot van de admiraliteiten.</p><div class="knoppen"><a href="/slag/tweedaagse-zeeslag">Wat eraan voorafging</a><a href="/slag/kijkduin">Hoe het verderging: Kijkduin</a></div></div></div></section>`);

// ---------- Zeehelden
pagina('/zeehelden', { titel: 'Zeehelden', oms: 'De levens van Michiel de Ruyter, Maarten en Cornelis Tromp, Piet Hein, Witte de With, Jacob van Heemskerck en Abel Tasman.', beeld: 'de-ruyter' },
  kaal('', 'Zeehelden', 'Zeven zeelieden, van wie er vijf op zee stierven. Kies een naam voor het hele levensverhaal.') + `<section class="band" style="padding-top:clamp(20px,3vw,40px)"><div class="binnen"><div class="galerij">${helden.map(heldKaart).join('')}</div></div></section>`);
for (const [i, h] of helden.entries()) {
  const sl = h.slagen.map(z => alleSlagen.find(s => s.slug === z)), volgende = helden[(i + 1) % helden.length];
  pagina(`/zeeheld/${h.slug}`, { titel: h.naam, oms: h.kort, beeld: h.beeld, ld: 1 },
    `<section class="donker band"><div class="binnen duo"><div><p class="zacht" style="margin:0 0 10px">${e(h.jaren)}</p><h1>${e(h.naam)}</h1><p class="groot" style="margin:22px 0 32px">${e(h.kort)}</p>${feiten([['Rang', h.rang], ...h.feiten])}</div><figure>${img(h.beeld, `Portret van ${h.naam}`, { snel: true, sizes: '(max-width:800px) 100vw, 560px' }).replace('<img', '<img style="max-height:74vh;width:100%;object-fit:contain;object-position:0 50%"')}<figcaption>${e(h.bijschrift)}</figcaption></figure></div></section>
    <section class="band"><div class="binnen">${artikel(h.leven)}</div></section>
    <section class="band wit"><div class="binnen"><h2>${h.slug === 'abel-tasman' ? 'Zijn reizen' : 'Hier was hij bij'}</h2><ul class="lijst">${h.verhaal ? `<li><a class="rij" href="/verhaal/${h.verhaal}"><span class="jaar">1596</span><strong>De overwintering op Nova Zembla</strong><span class="uitslag reis">Ontdekkingsreis</span><span class="tekst">Zeventien mannen, een hut van drijfhout en een nacht van bijna drie maanden.</span></a></li>` : ''}${(h.slug === 'piet-hein' ? sl.filter(s => s.slug !== 's-hertogenbosch') : sl).map(rij).join('')}</ul><div class="knoppen"><a href="/zeeheld/${volgende.slug}">Volgende: ${e(volgende.naam)}</a><a href="/zeehelden">Alle zeehelden</a></div></div></section>`);
}

// ---------- Slagen
for (const s of slagen) {
  const i = alleSlagen.indexOf(s), vorige = alleSlagen[i - 1], volgende = alleSlagen[i + 1];
  pagina(`/slag/${s.slug}`, { titel: s.titel, oms: s.intro, beeld: s.beeld || 'chatham', ld: 1 },
    top(s.beeld, s.datum, s.titel, s.intro) + `<section class="band"><div class="binnen">${feiten([['Waar', s.plek], ['Tegenstander', s.tegen], ['Uitkomst', s.uitslagTekst], ['Oorlog of periode', s.groep]])}<div style="height:clamp(44px,6vw,80px)"></div>${artikel(s.delen)}</div></section>
    <section class="band donker"><div class="binnen"><h2>Lees verder</h2><ul class="lijst">${s.helden.map(z => helden.find(h => h.slug === z)).map(h => `<li><a class="rij" href="/zeeheld/${h.slug}"><span class="jaar">${h.jaren.slice(0, 4)}</span><strong>${e(h.naam)}</strong><span></span><span class="tekst">${e(h.kort)}</span></a></li>`).join('')}${volgende ? rij(volgende) : ''}</ul><div class="knoppen">${vorige ? `<a href="${slagUrl(vorige)}">Hiervoor: ${e(vorige.titel)}</a>` : ''}<a href="/tijdlijn">Hele tijdlijn</a></div></div></section>`);
}

// ---------- Tijdlijn
const punten = [...alleSlagen.map(s => ({ jaar: s.jaar, html: rij(s) })),
  ...verhalen.map(x => ({ jaar: +x.jaar.slice(0, 4), html: `<li><a class="rij" href="/verhaal/${x.slug}"><span class="jaar">${x.jaar.slice(0, 4)}</span><strong>${e(x.titel)}</strong><span class="uitslag reis">Verhaal</span><span class="tekst">${e(x.intro)}</span></a></li>` })),
  ...keerpunten.map(([j, k, t, u]) => ({ jaar: j, html: `<li><${u ? `a href="${u}"` : 'div'} class="rij"><span class="jaar">${j}</span><strong>${e(k)}</strong><span></span><span class="tekst">${e(t)}</span></${u ? 'a' : 'div'}></li>` }))].sort((a, b) => a.jaar - b.jaar);
pagina('/tijdlijn', { titel: 'Tijdlijn en zeeslagen', oms: 'Alle zeeslagen, reizen en keerpunten van de Republiek op zee, van 1596 tot 1799.' },
  kaal('1596 - 1799', 'Twee eeuwen op zee', 'Alle slagen, reizen en keerpunten op volgorde. Gewonnen slagen hebben een oranje blokje.') + perioden.map(([a, b, k, t], i) => `<section class="band${i % 2 ? ' donker' : ''}"><div class="binnen"><h2>${e(k)}</h2><p class="groot zacht lees" style="margin-top:14px">${e(t)}</p><ul class="lijst">${punten.filter(p => p.jaar >= a && p.jaar <= b).map(p => p.html).join('')}</ul></div></section>`).join(''));

// ---------- Verhalen
pagina('/verhalen', { titel: 'Verhalen', oms: 'De Batavia, Nova Zembla, Bontekoe, Kaap Hoorn en de Vergulde Draeck: vijf ware verhalen over rampen en overleven op zee.', beeld: 'batavia' },
  kaal('', 'Verhalen', 'Schipbreuk, muiterij, honger en kou. Vijf reizen die anders liepen dan gepland.') + `<section class="band" style="padding-top:clamp(20px,3vw,40px)"><div class="binnen"><div class="kaarten">${verhalen.map(verhaalKaart).join('')}</div></div></section>`);
for (const [i, x] of verhalen.entries()) {
  const n = verhalen[(i + 1) % verhalen.length];
  if (x.beeld) beelden[x.beeld] = [x.bijschrift, x.bijschrift];
  pagina(`/verhaal/${x.slug}`, { titel: x.titel, oms: x.intro, beeld: x.beeld || 'chatham', ld: 1 },
    top(x.beeld, x.jaar, x.titel, x.intro) + `<section class="band"><div class="binnen">${feiten(x.feiten)}</div></section><section class="band donker"><div class="binnen"><h2>Wat er gebeurde</h2><ol class="stappen">${x.stappen.map(([d, k, t]) => `<li><p class="wanneer">${e(d)}</p><h3>${e(k)}</h3><p>${e(t)}</p></li>`).join('')}</ol></div></section><section class="band"><div class="binnen duo top"><h2>En daarna</h2><div class="lees">${P(x.slot)}<div class="knoppen"><a class="knop" href="/verhaal/${n.slug}">Volgend verhaal: ${e(n.titel)}</a></div></div></div></section>`);
}

// ---------- De VOC
pagina('/voc', { titel: 'De VOC', oms: 'Hoe de Vereenigde Oost-Indische Compagnie in 1602 ontstond, hoe ze geld verdiende en waarom ze in 1799 ten onder ging.', beeld: 'schipvaart' },
  kopbeeld('schipvaart', '1602 - 1799', 'De Vereenigde Oost-Indische Compagnie', 'Het grootste bedrijf van zijn tijd. Met eigen schepen, eigen soldaten en aandelen die iedereen kon kopen.') +
  `<section class="band"><div class="binnen">${artikel([
    ['Eén in plaats van acht', ['Rond 1600 voeren er zoveel Nederlandse compagnieën op Azië dat ze elkaars winst opaten. Johan van Oldenbarnevelt dwong ze samen te gaan. Op 20 maart 1602 gaven de Staten-Generaal de VOC het alleenrecht op de handel ten oosten van Kaap de Goede Hoop.', 'Er waren zes kamers: Amsterdam, Middelburg, Delft, Rotterdam, Hoorn en Enkhuizen. Het dagelijks bestuur lag bij de Heeren XVII.']],
    ['Aandelen voor iedereen', ['De VOC haalde ruim 6,4 miljoen gulden op bij gewone burgers en rijke kooplieden. Wie zijn geld terug wilde, moest zijn aandeel aan een ander verkopen. Zo ontstond in Amsterdam de eerste aandelenhandel ter wereld.', 'Het gemiddelde dividend lag over de hele periode rond de 18 procent per jaar van de eerste inleg.']],
    ['Handel en geweld', ['De compagnie mocht namens de Republiek verdragen sluiten, forten bouwen en oorlog voeren. Dat deed ze. Om het monopolie op nootmuskaat en kruidnagel te krijgen, trad ze hard op tegen concurrenten en tegen de bevolking. Het bekendste voorbeeld is de verovering van de Banda-eilanden in 1621.']],
    ['Waarom het ophield', ['In de achttiende eeuw werd de VOC log. Kosten liepen op, Engeland werd sterker en veel dienaren verdienden voor eigen rekening bij. De Vierde Engelse Oorlog (1780-1784) gaf de doorslag. De staat nam het bedrijf over en op 31 december 1799 was het voorbij.']],
  ])}</div></section><section class="band donker"><div class="binnen"><h2>De VOC in getallen</h2><div class="cijfers"><div><b>4.700</b>reizen naar Azië, ongeveer</div><div><b>1.500</b>schepen gebouwd, ongeveer</div><div><b>1 miljoen</b>mensen vertrokken met een VOC-schip, naar schatting</div><div><b>8 maanden</b>duurde een gemiddelde heenreis</div></div><div class="knoppen"><a class="knop" href="/handelsposten">Bekijk de handelsposten</a><a href="/schepen">De schepen</a><a href="/slavernij">Slavernij</a></div></div></section>`);

pagina('/geschiedenis', { titel: 'Vroege reizen', oms: 'Hoe Nederlandse zeelieden tussen 1595 en 1602 de weg naar Azië vonden en waarom de VOC werd opgericht.', beeld: 'schipvaart' },
  kaal('1595 - 1602', 'De vroege reizen', 'Een klein land aan de Noordzee zocht de weg naar Azië. Eerst kostte dat vooral mensenlevens.') + `<section class="band"><div class="binnen">${artikel([
    ['Een geheim uit Goa', ['Specerijen kwamen eeuwenlang via Portugal naar Nederland. Toen de Spaanse koning in 1580 ook Portugal kreeg, werd die handel onzeker. Jan Huygen van Linschoten uit Enkhuizen had jaren voor de Portugese aartsbisschop in Goa gewerkt. In 1595 en 1596 publiceerde hij wat hij had gezien: de routes, de havens en de zwakke plekken van de Portugezen.']],
    ['De Eerste Schipvaart', ['Op 2 april 1595 vertrokken vier schepen onder Cornelis de Houtman van Texel. Veertien maanden later lagen ze voor Bantam. Door ruzie, geweld en scheurbuik werd het een rampreis. Van de 249 mannen kwamen er in 1597 maar 87 terug, met één schip minder. Maar het kon.']],
    ['Via het noorden', ['Anderen zochten een kortere weg langs de Noordpool. Willem Barentsz probeerde het drie keer en stierf na de overwintering op Nova Zembla. In 1609 zocht Henry Hudson voor de VOC opnieuw. Hij keerde om voor het ijs, stak de oceaan over en vond de rivier die nu zijn naam draagt.']],
    ['Te veel concurrentie', ['De Tweede Schipvaart (1598-1600) was een groot succes. Binnen enkele jaren stuurden een stuk of acht compagnieën tientallen schepen. In Azië dreven ze de inkoopprijs op, thuis zakte de verkoopprijs.']],
    ['1602', ['De oplossing was één compagnie met een monopolie: de VOC. De handel op Amerika en West-Afrika kwam in 1621 bij een tweede compagnie, de WIC.']],
  ])}<div class="knoppen"><a class="knop" href="/voc">Verder met de VOC</a><a href="/slag/tweede-schipvaart">De Tweede Schipvaart</a><a href="/verhaal/overwintering-op-nova-zembla">De overwintering op Nova Zembla</a></div></div></section>`);

pagina('/schepen', { titel: 'Schepen', oms: 'Van retourschip tot brander: de belangrijkste scheepstypen van de VOC en de oorlogsvloot.', beeld: 'vierdaagse' },
  kopbeeld('vierdaagse', '', 'De schepen', 'Een vrachtschip voor Azië was iets heel anders dan een oorlogsschip van de admiraliteit. Acht typen op een rij.') + `<section class="band"><div class="binnen"><ul class="lijst" style="margin-top:0">${schepen.map(([n, t, g]) => `<li><div class="rij" style="grid-template-columns:minmax(0,1fr) auto"><strong>${e(n)}</strong><span class="zacht">${e(g)}</span><span class="tekst" style="grid-column:1/-1">${e(t)}</span></div></li>`).join('')}</ul></div></section>`);

const gebieden = [...new Set(posten.filter(p => p[6] !== 'thuis').map(p => p[1]))];
pagina('/handelsposten', { titel: 'Handelsposten', oms: 'De belangrijkste forten en kantoren van de VOC en de WIC, van Deshima tot Nieuw-Amsterdam.' },
  kaal('', 'Handelsposten', 'Van Japan tot New York hadden de compagnieën forten, kantoren en pakhuizen. Dit zijn de belangrijkste.') + `<section class="band"><div class="binnen">${gebieden.map(g => `<h2>${e(g)}</h2><div class="posten">${posten.filter(p => p[1] === g && p[6] !== 'thuis').map(p => `<div><h3>${e(p[0])}</h3><span class="zacht">${e(p[2])}, ${p[6].toUpperCase()}</span><p>${e(p[3])}</p></div>`).join('')}</div>`).join('')}<a class="knop" href="/kaart">Bekijk ze op de kaart</a></div></section>`);

// ---------- Kaart
const B = 1200, H = 620, proj = geoEquirectangular().scale(268).translate([B / 2, H / 2]).center([28, 6]).clipExtent([[-5, -5], [B + 5, H + 5]]), pad = geoPath(proj);
const wereld = JSON.parse(readFileSync(req.resolve('world-atlas/land-110m.json')));
const lijn = c => { const p = c.map(q => proj(q)); let d = `M${p[0].map(Math.round)}`; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c2 = p[i + 1], f = p[i + 2] || c2; d += `C${[b[0] + (c2[0] - a[0]) / 6, b[1] + (c2[1] - a[1]) / 6, c2[0] - (f[0] - b[0]) / 6, c2[1] - (f[1] - b[1]) / 6, ...c2].map(n => n.toFixed(1))}`; } return d; };
pagina('/kaart', { titel: 'Vaarroutes', oms: 'Interactieve kaart met de vaarroutes en handelsposten van de VOC en de WIC.' },
  kaal('', 'Vaarroutes en vestigingen', 'Kies een punt op de kaart. Op de telefoon kun je de kaart opzij schuiven.') + `<section class="donker" style="padding:0 var(--rand) 72px"><div class="binnen"><div class="kaart" tabindex="0" aria-label="Wereldkaart"><svg viewBox="0 0 ${B} ${H}"><path class="land" d="${pad(feature(wereld, wereld.objects.land)).replace(/(\d+\.\d)\d+/g, '$1')}"/>${routes.map(([c, r]) => `<path class="route ${c}" d="${lijn(r)}"/>`).join('')}${posten.map(([n, g, j, t, lo, la, c]) => { const [x, y] = proj([lo, la]); const r = x > B - 130; return `<g role="button" tabindex="0" class="${c}" aria-label="${e(n)}" data-naam="${e(n)}" data-jaren="${e(j)}${c === 'thuis' ? '' : ', ' + c.toUpperCase()}" data-tekst="${e(t)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="15" fill="transparent"/><circle class="stip" r="7"/><text x="${r ? -13 : 13}" y="5" text-anchor="${r ? 'end' : 'start'}">${e(n)}</text></g>`; }).join('')}</svg></div><div class="sleutel"><span style="color:var(--vlam)"><i></i>VOC</span><span style="color:#9cc4d4"><i></i>WIC</span><span>Routes zijn bij benadering</span></div><div class="uitleg" aria-live="polite"><h2>Batavia</h2><span class="zacht"></span><p class="over"></p></div><a href="/handelsposten">Alle handelsposten als lijst</a></div></section>`);

// ---------- Slavernij
pagina('/slavernij', { titel: 'Slavernij en slavenhandel', oms: 'Hoe de WIC en de VOC betrokken waren bij slavernij en slavenhandel, in cijfers en feiten.' },
  kaal('', 'Slavernij en slavenhandel', 'Nederlandse schepen vervoerden ook mensen, tegen hun wil. Deze pagina zet op een rij hoe dat ging.') + `<section class="band"><div class="binnen"><div class="cijfers" style="margin:0 0 64px"><div><b>550.000</b>Afrikanen vervoerd over de Atlantische Oceaan door Nederlanders, ongeveer</div><div><b>12,5 miljoen</b>mensen in totaal vervoerd door alle landen samen, naar schatting</div><div><b>1863</b>afschaffing in Suriname en het Caribisch gebied</div></div>${artikel([
    ['Vóór 1600', ['Slavernij bestond al lang in Europa, Afrika en Azië. Vanaf de vijftiende eeuw begonnen Portugezen met de handel over de Atlantische Oceaan, waar plantages om arbeidskrachten vroegen. Die handel werd groter en massaler dan alles ervoor.']],
    ['De WIC', ['Nadat de WIC delen van Brazilië had veroverd, ging ook zij mensen kopen in West-Afrika. In 1637 nam ze daarvoor het fort Elmina in. Curaçao werd een belangrijke markt en in Suriname draaiden de plantages volledig op slavenarbeid. Na het wegvallen van het monopolie in de achttiende eeuw namen particuliere bedrijven, vooral uit Zeeland, de handel over.', 'De overtocht duurde ongeveer twee maanden. Gemiddeld overleefde ongeveer één op de zeven mensen die niet.']],
    ['De VOC', ['Ook in Azië en aan de Kaap werkten mensen in slavernij voor de compagnie en voor haar dienaren. Ze kwamen onder meer uit India, Bali, Celebes en Madagaskar. In Batavia was in de zeventiende eeuw ongeveer de helft van de bevolking slaafgemaakt. Op Banda lieten de Nederlanders de nootmuskaat door slaafgemaakten oogsten, nadat de oorspronkelijke bevolking grotendeels was verdwenen.']],
    ['Regels en verzet', ['Er bestonden regels tegen mishandeling, maar die werden zelden gehandhaafd. Mensen verzetten zich door te vluchten, te staken en in opstand te komen. In Suriname dwongen gevluchte groepen, de Marrons, in de achttiende eeuw vredesverdragen af. Op Curaçao leidde Tula in 1795 een grote opstand.']],
    ['Het einde', ['In 1814 verbood Nederland de slavenhandel. De slavernij zelf werd in 1860 in Nederlands-Indië afgeschaft en op 1 juli 1863 in Suriname en het Caribisch gebied. In Suriname moesten de meeste mensen daarna nog tien jaar verplicht doorwerken op de plantages.']],
  ])}</div></section>`);

pagina('/over', { titel: 'Over deze site', oms: 'Waar deze site over gaat en waar de informatie en beelden vandaan komen.' },
  kaal('', 'Over deze site', 'Voor iedereen die van schepen, zeeslagen en schilderijen uit de Gouden Eeuw houdt.') + `<section class="band"><div class="binnen">${artikel([
    ['Waarom', ['De Republiek was een klein land met een enorme vloot. Deze site vertelt over de mensen die daarop voeren: met trots op hun moed en vakmanschap, en eerlijk over wat er misging.']],
    ['Zeehelden en de VOC', ['Die twee worden vaak door elkaar gehaald. De meeste zeehelden op deze site werkten niet voor de VOC, maar voor de admiraliteiten: de oorlogsvloot van de Staten-Generaal. Abel Tasman was wel in dienst van de VOC, en Witte de With, Piet Hein en Jacob van Heemskerck hebben ervoor of voor haar voorlopers gevaren.']],
    ['Data', ['Alle data zijn volgens onze huidige kalender. Engeland liep in de zeventiende eeuw tien dagen achter, dus in Engelse bronnen staan vaak andere dagen.']],
    ['Beelden', ['De schilderijen en prenten komen vooral uit het Rijksmuseum, Het Scheepvaartmuseum en het National Maritime Museum in Greenwich, via Wikimedia Commons.']],
  ])}<div class="knoppen"><a class="knop" href="/contact">Fout gezien? Laat het weten</a></div></div></section>`);

pagina('/contact', { titel: 'Contact', oms: 'Een vraag, een aanvulling of een fout gezien? Stuur een bericht.' },
  kaal('', 'Contact', 'Een vraag, een aanvulling of een fout gezien? Stuur een bericht.') + `<section class="band"><div class="binnen"><form class="lees" action="/api/contact" method="post"><label for="naam" style="margin-top:0">Naam</label><input id="naam" name="naam" autocomplete="name" required maxlength="100"><label for="email">E-mailadres</label><input id="email" name="email" type="email" autocomplete="email" required maxlength="200"><label for="bericht">Bericht</label><textarea id="bericht" name="bericht" required maxlength="5000"></textarea><div class="val" aria-hidden="true"><label>Niet invullen<input name="website" tabindex="-1" autocomplete="off"></label></div><div class="knoppen"><button class="knop">Verstuur bericht</button></div><p class="melding" role="status"></p></form></div></section>`);

pagina('/404', { titel: 'Pagina niet gevonden', oms: 'Deze pagina bestaat niet.' }, kaal('', 'Hier ligt geen schip', 'Deze pagina bestaat niet of is verplaatst.') + `<section class="band"><div class="binnen knoppen" style="margin-top:0"><a class="knop" href="/">Naar de voorpagina</a><a href="/tijdlijn">Naar de tijdlijn</a></div></section>`);

writeFileSync(`${UIT}/icoon.svg`, vlag.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'));
writeFileSync(`${UIT}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${BASIS}/sitemap.xml\n`);
writeFileSync(`${UIT}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${adressen.map(a => `<url><loc>${BASIS}${a}</loc></url>`).join('')}</urlset>`);
console.log(`${adressen.length} pagina's gebouwd`);
