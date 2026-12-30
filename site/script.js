// Menu op de telefoon
{
  const k = document.querySelector('.menuknop'), n = document.querySelector('.kop nav');
  k?.addEventListener('click', () => { const o = n.classList.toggle('open'); k.setAttribute('aria-expanded', o); k.textContent = o ? 'Sluit' : 'Menu'; });
}

// De Medway: de vloot vaart naar het gekozen moment
{
  const vak = document.querySelector('.rivier');
  if (vak) {
    const lijn = vak.querySelector('#koers'), vloot = vak.querySelector('#vloot'), buit = vak.querySelector('#buit'), ketting = vak.querySelector('#ketting');
    const vuur = [...vak.querySelectorAll('.vuur')], knoppen = [...vak.querySelectorAll('button')];
    const L = lijn.getTotalLength(), rustig = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let nu = 0, loopt;
    const zet = (g, f) => { const p = lijn.getPointAtLength(L * Math.max(0, Math.min(1, f))); g.setAttribute('transform', `translate(${p.x} ${p.y})`); };
    const teken = f => { nu = f; zet(vloot, f); zet(buit, f + .07); };
    const kies = i => {
      const doel = +knoppen[i].dataset.plek;
      knoppen.forEach((b, j) => b.setAttribute('aria-pressed', i === j));
      buit.style.display = i === 4 ? '' : 'none';
      ketting.style.display = i >= 2 ? 'none' : '';
      vuur.forEach(v => v.style.display = i >= +v.dataset.vanaf ? '' : 'none');
      cancelAnimationFrame(loopt);
      if (rustig) return teken(doel);
      const van = nu, t0 = performance.now();
      const stap = t => { const q = Math.min(1, (t - t0) / 1100), e = 1 - (1 - q) ** 3; teken(van + (doel - van) * e); if (q < 1) loopt = requestAnimationFrame(stap); };
      loopt = requestAnimationFrame(stap);
    };
    knoppen.forEach((b, i) => b.addEventListener('click', () => kies(i)));
    teken(0); kies(0);
  }
}

// Wereldkaart
{
  const kaart = document.querySelector('.kaart');
  if (kaart) {
    const uit = document.querySelector('.uitleg'), punten = [...kaart.querySelectorAll('g[role=button]')];
    const toon = g => {
      punten.forEach(p => p.classList.toggle('aan', p === g));
      uit.querySelector('h2').textContent = g.dataset.naam;
      uit.querySelector('.zacht').textContent = g.dataset.jaren;
      uit.querySelector('.over').textContent = g.dataset.tekst;
    };
    punten.forEach(g => {
      g.addEventListener('click', () => toon(g));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toon(g); } });
    });
    const start = punten.find(p => p.dataset.naam === 'Batavia');
    toon(start);
    kaart.scrollLeft = (kaart.scrollWidth - kaart.clientWidth) * .8;
  }
}

// Contactformulier
{
  const f = document.querySelector('form[action="/api/contact"]');
  f?.addEventListener('submit', async e => {
    e.preventDefault();
    const m = f.querySelector('.melding'), b = f.querySelector('button');
    b.disabled = true; m.textContent = 'Bezig met versturen';
    try {
      const r = await fetch(f.action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(f))) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.fout);
      m.textContent = 'Bericht verstuurd. Bedankt!'; f.reset();
    } catch (x) { m.textContent = x.message && !/fetch|JSON/i.test(x.message) ? x.message : 'Versturen is niet gelukt. Controleer je verbinding en probeer het opnieuw.'; }
    b.disabled = false;
  });
}
