// Activités interactives réutilisables. Chaque activité reçoit un élément et le remplit.
window.ACTIVITES = {
  // Loi d'Ohm : on règle U et R, on voit I et la luminosité de la lampe.
  ohm(el) {
    el.innerHTML = `
      <div class="ohm">
        <div>
          <label for="ohm-u">Tension U : <span id="ohm-uv">230</span> V</label>
          <input id="ohm-u" type="range" min="12" max="400" step="1" value="230">
          <label for="ohm-r">Résistance R : <span id="ohm-rv">460</span> Ω</label>
          <input id="ohm-r" type="range" min="10" max="2000" step="10" value="460">
          <div class="res">I = <span id="ohm-i">0,50</span> A · P = <span id="ohm-p">115</span> W</div>
        </div>
        <svg viewBox="0 0 220 160" role="img" aria-label="Circuit avec une source et une lampe">
          <rect x="20" y="30" width="170" height="100" rx="8" fill="none" stroke="currentColor" stroke-width="3"/>
          <rect x="6" y="60" width="28" height="40" rx="4" fill="#14213d" stroke="currentColor" stroke-width="2"/>
          <text x="20" y="85" text-anchor="middle" font-size="12" fill="#f2b705" font-weight="700">U</text>
          <circle id="ohm-halo" cx="190" cy="80" r="30" fill="#f2b705" opacity=".3"/>
          <circle cx="190" cy="80" r="16" fill="#fff" stroke="currentColor" stroke-width="3"/>
          <path d="M179 69 201 91M201 69 179 91" stroke="#14213d" stroke-width="2.5"/>
          <g id="ohm-fleches" fill="#f2b705"></g>
        </svg>
      </div>`;
    const u = el.querySelector('#ohm-u'), r = el.querySelector('#ohm-r');
    const fmt = (n, d) => n.toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: d });
    const maj = () => {
      const U = +u.value, R = +r.value, I = U / R, P = U * I;
      el.querySelector('#ohm-uv').textContent = U;
      el.querySelector('#ohm-rv').textContent = R;
      el.querySelector('#ohm-i').textContent = fmt(I, 2);
      el.querySelector('#ohm-p').textContent = fmt(P, 0);
      const lum = Math.min(1, P / 500);
      const halo = el.querySelector('#ohm-halo');
      halo.setAttribute('opacity', (0.05 + lum * 0.8).toFixed(2));
      halo.setAttribute('r', (18 + lum * 26).toFixed(0));
      const n = Math.max(1, Math.min(8, Math.round(I * 4)));
      el.querySelector('#ohm-fleches').innerHTML = Array.from({ length: n }, (_, k) =>
        `<polygon points="${50 + k * 16},26 ${58 + k * 16},30 ${50 + k * 16},34"/>`).join('');
    };
    u.addEventListener('input', maj);
    r.addEventListener('input', maj);
    maj();
  }
};

// ---------------------------------------------------------------------------
// Schéma à câbler : l'élève relie les bornes avec des fils de couleur,
// actionne les interrupteurs et voit la lampe s'allumer (ou le court-circuit).
// ---------------------------------------------------------------------------
window.CABLAGES = {
  // Simple allumage : 1 interrupteur, 1 lampe.
  'simple-allumage': {
    titre: 'Câble un simple allumage',
    consigne: "Relie l'arrivée du tableau, l'interrupteur et la lampe pour commander la lampe depuis un seul endroit.",
    composants: [
      { id: 'tab', type: 'tableau', x: 20, y: 40 },
      { id: 'S1', type: 'inter', x: 230, y: 60, nom: 'Interrupteur' },
      { id: 'H1', type: 'lampe', x: 470, y: 60, nom: 'Lampe' }
    ],
    attendu: s => s.S1
  },
  // Va-et-vient : 2 interrupteurs va-et-vient, 1 lampe.
  'va-et-vient': {
    titre: 'Câble un va-et-vient',
    consigne: "Relie le tableau, les deux interrupteurs va-et-vient et la lampe. La lampe doit pouvoir s'allumer et s'éteindre depuis chacun des deux interrupteurs.",
    composants: [
      { id: 'tab', type: 'tableau', x: 20, y: 40 },
      { id: 'S1', type: 'vv', x: 170, y: 60, nom: 'Va-et-vient 1' },
      { id: 'S2', type: 'vv', x: 330, y: 60, nom: 'Va-et-vient 2' },
      { id: 'H1', type: 'lampe', x: 490, y: 60, nom: 'Lampe' }
    ],
    attendu: s => s.S1 !== s.S2,
    inverseOk: true // allumé ou éteint au départ : les deux sont justes
  },
  // Télérupteur : 3 poussoirs, 1 télérupteur, 1 lampe.
  'telerupteur': {
    titre: 'Câble un télérupteur avec 3 poussoirs',
    consigne: "Chaque poussoir doit allumer puis éteindre la lampe. Câble le circuit de commande (poussoirs vers la bobine A1-A2) et le circuit de puissance (contact 1-2 vers la lampe).",
    largeur: 690,
    impulsion: true,
    composants: [
      { id: 'tab', type: 'tableau', x: 20, y: 40 },
      { id: 'P1', type: 'poussoir', x: 140, y: 60, nom: 'Poussoir 1' },
      { id: 'P2', type: 'poussoir', x: 235, y: 60, nom: 'Poussoir 2' },
      { id: 'P3', type: 'poussoir', x: 330, y: 60, nom: 'Poussoir 3' },
      { id: 'TL', type: 'telerupteur', x: 430, y: 60, nom: 'Télérupteur' },
      { id: 'H1', type: 'lampe', x: 580, y: 60, nom: 'Lampe' }
    ]
  }
};

const COULEURS = [
  { id: 'rouge', nom: 'Rouge (phase)', c: '#d62828' },
  { id: 'bleu', nom: 'Bleu (neutre)', c: '#1f6fd6' },
  { id: 'orange', nom: 'Orange (navette)', c: '#f28c28' },
  { id: 'violet', nom: 'Violet (retour lampe)', c: '#8e44ad' },
  { id: 'noir', nom: 'Noir', c: '#222' }
];

// Bornes de chaque composant (positions relatives) et liaisons internes.
function bornesDe(k) {
  const b = (id, dx, dy, nom) => ({ id: `${k.id}.${id}`, x: k.x + dx, y: k.y + dy, nom });
  switch (k.type) {
    case 'tableau': return [b('L', 70, 60, 'Phase (L)'), b('N', 70, 220, 'Neutre (N)')];
    case 'inter': return [b('1', 30, 120, 'Borne 1'), b('2', 70, 120, 'Borne 2')];
    case 'vv': return [b('C', 20, 120, 'Commun (C)'), b('1', 50, 120, 'Navette 1'), b('2', 80, 120, 'Navette 2')];
    case 'lampe': return [b('a', 25, 120, 'Borne a'), b('b', 65, 120, 'Borne b')];
    case 'poussoir': return [b('1', 20, 120, 'Borne 1'), b('2', 60, 120, 'Borne 2')];
    case 'telerupteur': return [b('A1', 5, 120, 'Bobine A1'), b('A2', 35, 120, 'Bobine A2'), b('1', 75, 120, 'Contact 1'), b('2', 105, 120, 'Contact 2')];
  }
}
function liaisonsInternes(k, etat) {
  if (k.type === 'inter') return etat ? [[`${k.id}.1`, `${k.id}.2`]] : [];
  if (k.type === 'vv') return [[`${k.id}.C`, `${k.id}.${etat ? 2 : 1}`]];
  if (k.type === 'poussoir' || k.type === 'telerupteur') return etat ? [[`${k.id}.1`, `${k.id}.2`]] : [];
  return [];
}

// Simulation : on regroupe les bornes reliées (fils + contacts fermés).
function simuler(cfg, fils, etats) {
  const parent = {};
  const f = x => (parent[x] ??= x, parent[x] === x ? x : (parent[x] = f(parent[x])));
  const u = (a, b) => { parent[f(a)] = f(b); };
  fils.forEach(w => u(w.a, w.b));
  cfg.composants.forEach(k => liaisonsInternes(k, etats[k.id]).forEach(([a, b]) => u(a, b)));
  const L = f('tab.L'), N = f('tab.N');
  const cc = L === N;
  const lampes = cfg.composants.filter(k => k.type === 'lampe').map(k => {
    const a = f(`${k.id}.a`), b = f(`${k.id}.b`);
    return { id: k.id, allumee: !cc && ((a === L && b === N) || (a === N && b === L)) };
  });
  const bobines = Object.fromEntries(cfg.composants.filter(k => k.type === 'telerupteur').map(k => {
    const a = f(`${k.id}.A1`), b = f(`${k.id}.A2`);
    return [k.id, !cc && ((a === L && b === N) || (a === N && b === L))];
  }));
  return { cc, lampes, bobines };
}

function verifierImpulsion(cfg, fils) {
  const pous = cfg.composants.filter(k => k.type === 'poussoir').map(k => k.id);
  const tl = cfg.composants.find(k => k.type === 'telerupteur').id;
  const pb = [];
  let etat = false;
  const base = () => Object.fromEntries([...pous.map(p => [p, false]), [tl, etat]]);
  for (const e0 of [false, true]) {
    const r = simuler(cfg, fils, { ...base(), [tl]: e0 });
    if (r.cc) { pb.push("Court-circuit : la phase touche directement le neutre. Au tableau, le disjoncteur aurait sauté !"); break; }
    if (r.bobines[tl]) { pb.push("La bobine du télérupteur est alimentée en permanence, sans appui : elle va chauffer et le télérupteur ne bascule pas."); break; }
  }
  let avant = simuler(cfg, fils, base()).lampes[0].allumee;
  for (const p of [...pous, ...pous]) {
    if (pb.length) break;
    const r = simuler(cfg, fils, { ...base(), [p]: true });
    if (r.cc) { pb.push(`Court-circuit quand on appuie sur ${p} : le poussoir relie directement la phase au neutre.`); break; }
    if (!r.bobines[tl]) { pb.push(`Un appui sur ${p} n'alimente pas la bobine A1-A2 du télérupteur.`); break; }
    etat = !etat;
    const apres = simuler(cfg, fils, base()).lampes[0].allumee;
    if (apres === avant) { pb.push("La bobine bascule bien, mais la lampe ne change pas d'état : vérifie le circuit de puissance (contact 1-2 vers la lampe, neutre à la lampe)."); break; }
    avant = apres;
  }
  return pb;
}

function verifier(cfg, fils) {
  if (cfg.impulsion) return finVerif(fils, verifierImpulsion(cfg, fils));
  const inters = cfg.composants.filter(k => k.type === 'inter' || k.type === 'vv').map(k => k.id);
  const combos = 1 << inters.length;
  const pb = [];
  let direct = true, inverse = cfg.inverseOk;
  for (let m = 0; m < combos; m++) {
    const etats = Object.fromEntries(inters.map((id, i) => [id, !!(m >> i & 1)]));
    const r = simuler(cfg, fils, etats);
    if (r.cc) { pb.push("Court-circuit : la phase touche directement le neutre dans au moins une position. Au tableau, le disjoncteur aurait sauté !"); break; }
    const on = r.lampes[0].allumee, voulu = cfg.attendu(etats);
    if (on !== voulu) direct = false;
    if (on !== !voulu) inverse = false;
  }
  if (!pb.length && !direct && !inverse) pb.push("La lampe ne réagit pas comme prévu quand on actionne les interrupteurs. Teste chaque position pour trouver où ça coince.");
  return finVerif(fils, pb);
}

function finVerif(fils, pb) {
  const avert = [];
  const coul = id => fils.filter(w => w.c === id);
  if (fils.some(w => w.c === 'bleu' && ![w.a, w.b].some(x => x === 'tab.N' || /\.(a|b|A2)$/.test(x)))) avert.push("Le fil bleu est réservé au neutre : ne l'utilise pas ailleurs.");
  const neutreFil = fils.find(w => w.a === 'tab.N' || w.b === 'tab.N');
  if (neutreFil && neutreFil.c !== 'bleu') avert.push("Le neutre se câble toujours en bleu.");
  const phaseFil = fils.find(w => w.a === 'tab.L' || w.b === 'tab.L');
  if (phaseFil && ['bleu', 'violet'].includes(phaseFil.c)) avert.push("Pour la phase, prends plutôt du rouge (ou marron, noir).");
  if (!coul('bleu').length && !pb.length) avert.push("Pense à la couleur : neutre en bleu.");
  return { ok: !pb.length, pb, avert };
}

window.ACTIVITES.cablage = (el, opts) => {
  const cfg = window.CABLAGES[opts.schema];
  const bornes = cfg.composants.flatMap(bornesDe);
  const pos = Object.fromEntries(bornes.map(b => [b.id, b]));
  const etats = Object.fromEntries(cfg.composants.map(k => [k.id, false]));
  let fils = [], couleur = 'rouge', choisie = null;

  el.innerHTML = `
    <h3 style="margin:0 0 4px">${cfg.titre}</h3>
    <p style="margin:0 0 10px">${cfg.consigne}</p>
    <div class="palette" role="radiogroup" aria-label="Couleur du fil">
      ${COULEURS.map(c => `<button role="radio" data-c="${c.id}" style="--fc:${c.c}" aria-checked="${c.id === couleur}">${c.nom}</button>`).join('')}
    </div>
    <svg class="cablage" viewBox="0 0 ${cfg.largeur || 600} 340" aria-label="Plan de câblage"></svg>
    <p class="aide">Touche une borne puis une autre pour tirer un fil. Touche un fil pour le retirer. Touche un interrupteur pour le basculer.</p>
    <div class="actions">
      <button class="btn" data-a="verif">Vérifier mon câblage</button>
      <button class="btn second" data-a="effacer">Tout effacer</button>
      <button class="btn second" data-a="solution">Voir la solution</button>
    </div>
    <div class="retour" aria-live="polite"></div>`;
  const svg = el.querySelector('svg');
  const retour = el.querySelector('.retour');

  const dessiner = () => {
    const sim = simuler(cfg, fils, etats);
    const allumee = id => sim.lampes.find(l => l.id === id)?.allumee;
    const comp = cfg.composants.map(k => {
      if (k.type === 'tableau') return `
        <g><rect x="${k.x}" y="${k.y}" width="90" height="250" rx="10" class="boitier"/>
        <text x="${k.x + 45}" y="${k.y + 24}" class="nom" text-anchor="middle">Tableau</text>
        <text x="${k.x + 45}" y="${k.y + 40}" class="petit" text-anchor="middle">disj. 10 A</text>
</g>`;
      if (k.type === 'lampe') {
        const on = allumee(k.id);
        return `<g><circle cx="${k.x + 45}" cy="${k.y + 50}" r="${on ? 46 : 0}" fill="#f2b705" opacity=".35" class="halo"/>
          <circle cx="${k.x + 45}" cy="${k.y + 50}" r="26" fill="${on ? '#ffe680' : '#fff'}" stroke="#14213d" stroke-width="3"/>
          <path d="M${k.x + 27} ${k.y + 32} l36 36 M${k.x + 63} ${k.y + 32} l-36 36" stroke="#14213d" stroke-width="3"/>
          <path d="M${k.x + 25} ${k.y + 120} V${k.y + 80} M${k.x + 65} ${k.y + 120} V${k.y + 80}" stroke="#14213d" stroke-width="2"/>
          <text x="${k.x + 45}" y="${k.y - 6}" class="nom" text-anchor="middle">${k.nom}</text></g>`;
      }
      if (k.type === 'poussoir') {
        const on = etats[k.id];
        return `<g class="inter" data-k="${k.id}" tabindex="0" role="button" aria-label="${k.nom}, appuyer">
          <rect x="${k.x - 5}" y="${k.y + 20}" width="90" height="110" rx="10" class="boitier"/>
          <path d="M${k.x + 20} ${k.y + 120}V${k.y + 80}M${k.x + 60} ${k.y + 120}V${k.y + 80}" stroke="#14213d" stroke-width="2"/>
          <path d="M${k.x + 14} ${k.y + (on ? 80 : 66)}H${k.x + 66}M${k.x + 40} ${k.y + (on ? 80 : 66)}V${k.y + (on ? 52 : 38)}M${k.x + 30} ${k.y + (on ? 52 : 38)}H${k.x + 50}" stroke="#14213d" stroke-width="4" stroke-linecap="round"/>
          <text x="${k.x + 40}" y="${k.y + 12}" class="nom" text-anchor="middle">${k.nom}</text></g>`;
      }
      if (k.type === 'telerupteur') {
        const on = etats[k.id], bob = sim.bobines[k.id];
        return `<g><rect x="${k.x - 10}" y="${k.y + 20}" width="130" height="110" rx="10" class="boitier"/>
          <rect x="${k.x}" y="${k.y + 45}" width="40" height="30" fill="${bob ? '#ffe680' : 'none'}" stroke="#14213d" stroke-width="3"/>
          <path d="M${k.x + 5} ${k.y + 120}V${k.y + 75}M${k.x + 35} ${k.y + 120}V${k.y + 75}M${k.x + 75} ${k.y + 120}V${k.y + 90}M${k.x + 105} ${k.y + 120}V${k.y + 60}" stroke="#14213d" stroke-width="2"/>
          <line x1="${k.x + 75}" y1="${k.y + 90}" x2="${on ? k.x + 105 : k.x + 98}" y2="${on ? k.y + 60 : k.y + 48}" stroke="#14213d" stroke-width="4" stroke-linecap="round"/>
          <path d="M${k.x + 75} ${k.y + 75}L${k.x + 40} ${k.y + 60}" stroke="#14213d" stroke-width="1.5" stroke-dasharray="4 3"/>
          <text x="${k.x + 55}" y="${k.y + 12}" class="nom" text-anchor="middle">${k.nom}</text></g>`;
      }
      const vv = k.type === 'vv', w = vv ? 100 : 100;
      const on = etats[k.id];
      const cx = vv ? k.x + 20 : k.x + 30;
      const cible = vv ? k.x + (on ? 80 : 50) : k.x + 70;
      const levier = vv || on
        ? `<line x1="${cx}" y1="${k.y + 95}" x2="${cible}" y2="${k.y + 60}" stroke="#14213d" stroke-width="4" stroke-linecap="round"/>`
        : `<line x1="${cx}" y1="${k.y + 95}" x2="${k.x + 58}" y2="${k.y + 45}" stroke="#14213d" stroke-width="4" stroke-linecap="round"/>`;
      const plots = (vv ? [20, 50, 80] : [30, 70]).map(d => `<path d="M${k.x + d} ${k.y + 120} V${k.y + (d === (vv ? 20 : 30) ? 95 : 60)}" stroke="#14213d" stroke-width="2"/><circle cx="${k.x + d}" cy="${k.y + (d === (vv ? 20 : 30) ? 95 : 60)}" r="4" fill="#14213d"/>`).join('');
      return `<g class="inter" data-k="${k.id}" tabindex="0" role="switch" aria-checked="${on}" aria-label="${k.nom}">
        <rect x="${k.x - 10}" y="${k.y + 20}" width="${w + 10}" height="110" rx="10" class="boitier"/>
        ${plots}${levier}
        <text x="${k.x + 45}" y="${k.y + 12}" class="nom" text-anchor="middle">${k.nom}</text></g>`;
    }).join('');
    const tracer = w => {
      const a = pos[w.a], b = pos[w.b];
      const bas = Math.max(a.y, b.y) + 40 + (fils.indexOf(w) % 4) * 12;
      return `M${a.x} ${a.y} C${a.x} ${bas} ${b.x} ${bas} ${b.x} ${b.y}`;
    };
    const fl = fils.map((w, i) => `<path d="${tracer(w)}" stroke="${COULEURS.find(c => c.id === w.c).c}" class="fil" data-i="${i}"/>`).join('');
    const bo = bornes.map(b => `<text x="${b.x}" y="${b.y - 17}" class="lettre" text-anchor="middle">${b.id.split('.')[1]}</text><circle cx="${b.x}" cy="${b.y}" r="13" class="borne${choisie === b.id ? ' choisie' : ''}" data-b="${b.id}" tabindex="0" role="button" aria-label="${b.nom}"><title>${b.nom}</title></circle>`).join('');
    svg.innerHTML = comp + fl + bo + (sim.cc ? `<text x="${(cfg.largeur || 600) / 2}" y="332" text-anchor="middle" class="alerte">Court-circuit !</text>` : '');
  };

  svg.addEventListener('click', e => {
    const t = e.target.closest('[data-b],[data-i],[data-k]');
    if (!t) return;
    if (t.dataset.b) {
      const id = t.dataset.b;
      if (!choisie) choisie = id;
      else if (choisie === id) choisie = null;
      else {
        if (!fils.some(w => (w.a === choisie && w.b === id) || (w.a === id && w.b === choisie))) fils.push({ a: choisie, b: id, c: couleur });
        choisie = null;
      }
    } else if (t.dataset.i) fils.splice(+t.dataset.i, 1);
    else if (t.dataset.k && cfg.composants.find(k => k.id === t.dataset.k).type === 'poussoir') {
      const p = t.dataset.k;
      etats[p] = true;
      const r = simuler(cfg, fils, etats);
      const tl = cfg.composants.find(k => k.type === 'telerupteur');
      if (tl && r.bobines[tl.id]) etats[tl.id] = !etats[tl.id];
      setTimeout(() => { etats[p] = false; dessiner(); }, 250);
    }
    else if (t.dataset.k) etats[t.dataset.k] = !etats[t.dataset.k];
    retour.textContent = '';
    dessiner();
  });
  svg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  el.querySelector('.palette').addEventListener('click', e => {
    const b = e.target.closest('[data-c]'); if (!b) return;
    couleur = b.dataset.c;
    el.querySelectorAll('.palette button').forEach(x => x.setAttribute('aria-checked', x === b));
  });
  el.querySelector('.actions').addEventListener('click', e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'effacer') { fils = []; choisie = null; retour.textContent = ''; }
    if (a === 'solution') {
      fils = opts.schema === 'telerupteur'
        ? [{ a: 'tab.L', b: 'P1.1', c: 'rouge' }, { a: 'P1.1', b: 'P2.1', c: 'rouge' }, { a: 'P2.1', b: 'P3.1', c: 'rouge' }, { a: 'P1.2', b: 'P2.2', c: 'orange' }, { a: 'P2.2', b: 'P3.2', c: 'orange' }, { a: 'P3.2', b: 'TL.A1', c: 'orange' }, { a: 'TL.A2', b: 'tab.N', c: 'bleu' }, { a: 'tab.L', b: 'TL.1', c: 'rouge' }, { a: 'TL.2', b: 'H1.a', c: 'violet' }, { a: 'H1.b', b: 'tab.N', c: 'bleu' }]
        : opts.schema === 'va-et-vient'
        ? [{ a: 'tab.L', b: 'S1.C', c: 'rouge' }, { a: 'S1.1', b: 'S2.1', c: 'orange' }, { a: 'S1.2', b: 'S2.2', c: 'orange' }, { a: 'S2.C', b: 'H1.a', c: 'violet' }, { a: 'H1.b', b: 'tab.N', c: 'bleu' }]
        : [{ a: 'tab.L', b: 'S1.1', c: 'rouge' }, { a: 'S1.2', b: 'H1.a', c: 'violet' }, { a: 'H1.b', b: 'tab.N', c: 'bleu' }];
      retour.className = 'retour'; retour.textContent = opts.schema === 'telerupteur' ? 'Voici une solution : les poussoirs sont en parallèle. Appuie sur chacun pour tester.' : 'Voici une solution. Actionne les interrupteurs pour la tester.';
    }
    if (a === 'verif') {
      const r = verifier(cfg, fils);
      retour.className = 'retour ' + (r.ok ? 'ok' : 'ko');
      retour.innerHTML = (r.ok ? '<b>Bravo, ça marche dans toutes les positions !</b>' : `<b>${r.pb[0]}</b>`) +
        (r.avert.length ? `<br>${r.avert.join('<br>')}` : '');
    }
    dessiner();
  });
  dessiner();
};

// Vue 3D chargée à la demande (Three.js est inclus dans l'appli pour le hors ligne).
const vue3d = nom => el => {
  el.innerHTML = '<p class="aide">Chargement de la vue 3D…</p>';
  import('./activite3d.js').then(m => m[nom](el)).catch(() => { el.innerHTML = '<p>La vue 3D ne peut pas s\'afficher sur cet appareil.</p>'; });
};
window.ACTIVITES.salle3d = vue3d('salleDeBain');
window.ACTIVITES.moteur3d = vue3d('moteur');
window.ACTIVITES.tableau3d = vue3d('tableau3d');
window.ACTIVITES.interrupteur3d = el => {
  el.innerHTML = '<p class="aide">Chargement de la vue 3D…</p>';
  import('./activite3d.js').then(m => m.interrupteur(el)).catch(() => { el.innerHTML = '<p>La vue 3D ne peut pas s\'afficher sur cet appareil.</p>'; });
};

// ---------------------------------------------------------------------------
// Symboles normalisés (NF EN 60617), dessinés en SVG, réutilisables partout.
// ---------------------------------------------------------------------------
const S = (corps, vb = '0 0 80 60') => `<svg viewBox="${vb}" class="symbole" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">${corps}</svg>`;
window.SYMBOLES = {
  interrupteur: S('<path d="M5 40H25L52 22M55 40H75"/><circle cx="25" cy="40" r="2.5" fill="currentColor"/>'),
  vaetvient: S('<path d="M5 35H25L52 20M55 20H75M55 50H75"/><circle cx="25" cy="35" r="2.5" fill="currentColor"/>'),
  poussoir: S('<path d="M5 42H25M55 42H75M25 32H55M40 32V12M32 12H48"/>'),
  lampe: S('<circle cx="40" cy="30" r="15"/><path d="M29 19 51 41M51 19 29 41M5 30H25M55 30H75"/>'),
  prise: S('<path d="M22 40A18 18 0 0 1 58 40M40 40V55M22 40H58"/><path d="M40 22V8"/>'),
  disjoncteur: S('<path d="M5 40H25L52 22M55 40H75M49 36 57 44M57 36 49 44"/><circle cx="25" cy="40" r="2.5" fill="currentColor"/>'),
  differentiel: S('<path d="M5 40H25L52 22M55 40H75M49 36 57 44M57 36 49 44"/><ellipse cx="40" cy="52" rx="14" ry="5"/>'),
  fusible: S('<rect x="22" y="22" width="36" height="16"/><path d="M5 30H75"/>'),
  terre: S('<path d="M40 5V30M22 30H58M28 39H52M34 48H46"/>'),
  moteur: S('<circle cx="40" cy="30" r="20"/><text x="40" y="37" text-anchor="middle" font-size="20" stroke="none" fill="currentColor" font-weight="700">M</text><path d="M40 10V2M40 50V58"/>'),
  bobine: S('<rect x="22" y="15" width="36" height="30"/><path d="M5 30H22M58 30H75"/>'),
  contact_no: S('<path d="M5 40H25L50 24M55 40H75"/>'),
  contact_nf: S('<path d="M5 40H25L56 44M55 40H75M55 40V30"/>'),
  telerupteur: S('<rect x="22" y="15" width="36" height="30"/><path d="M5 30H22M58 30H75M30 22 50 38"/>')
};

// ---------------------------------------------------------------------------
// Jeu d'association : on relie chaque élément de gauche à celui de droite.
// cours : { "type":"activite", "activite":"association", "titre":..., "paires":[{ "g":"texte" ou "symbole:nom", "d":"texte" }] }
// ---------------------------------------------------------------------------
window.ACTIVITES.association = (el, opts) => {
  const paires = opts.paires;
  const melange = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
  const ordreD = melange(paires.map((_, i) => i));
  let choix = null, liens = {}, verifie = false;
  const gauche = p => p.g.startsWith('symbole:') ? (window.SYMBOLES[p.g.slice(8)] || p.g) : esc(p.g);
  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  const rendu = () => {
    const nbOk = Object.entries(liens).filter(([g, d]) => +g === d).length;
    el.innerHTML = `
      <h3 style="margin:0 0 4px">${esc(opts.titre || 'Associe les paires')}</h3>
      <p class="aide" style="margin:0 0 10px">Touche un élément à gauche, puis sa réponse à droite.</p>
      <div class="assoc">
        <div>${paires.map((p, i) => {
          const lie = liens[i] !== undefined;
          const etat = verifie && lie ? (liens[i] === i ? ' bon' : ' faux') : '';
          return `<button class="g${choix === i ? ' choisi' : ''}${lie ? ' lie' : ''}${etat}" data-g="${i}">${gauche(p)}${lie ? `<span class="num-lien">${ordreD.indexOf(liens[i]) + 1}</span>` : ''}</button>`;
        }).join('')}</div>
        <div>${ordreD.map((j, k) => {
          const pris = Object.values(liens).includes(j);
          return `<button class="d${pris ? ' lie' : ''}" data-d="${j}"><span class="num-lien">${k + 1}</span>${esc(paires[j].d)}</button>`;
        }).join('')}</div>
      </div>
      <div class="actions">
        <button class="btn" data-a="verif">Vérifier</button>
        <button class="btn second" data-a="raz">Recommencer</button>
      </div>
      <div class="retour${verifie ? (nbOk === paires.length ? ' ok' : ' ko') : ''}" aria-live="polite">${verifie ? (nbOk === paires.length ? '<b>Tout est juste, bravo !</b>' : `<b>${nbOk} sur ${paires.length} justes.</b> Les erreurs sont en rouge : touche-les pour les refaire.`) : ''}</div>`;
  };
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.g !== undefined) { const i = +b.dataset.g; if (liens[i] !== undefined) delete liens[i]; choix = i; verifie = false; }
    else if (b.dataset.d !== undefined && choix !== null) {
      const j = +b.dataset.d;
      for (const k in liens) if (liens[k] === j) delete liens[k];
      liens[choix] = j; choix = null; verifie = false;
    }
    else if (b.dataset.a === 'verif') verifie = true;
    else if (b.dataset.a === 'raz') { liens = {}; choix = null; verifie = false; }
    rendu();
  });
  rendu();
};

// ---------------------------------------------------------------------------
// Triphasé : trois tensions décalées de 120°, animées, avec mesure U et V.
// ---------------------------------------------------------------------------
window.ACTIVITES.triphase = el => {
  el.innerHTML = `
    <h3 style="margin:0 0 4px">Les trois phases</h3>
    <p style="margin:0 0 10px">Chaque phase monte et descend 50 fois par seconde, avec un tiers de tour de décalage. Ici le temps est fortement ralenti pour bien voir.</p>
    <svg viewBox="0 0 600 240" class="tri" role="img" aria-label="Trois courbes sinusoïdales décalées"></svg>
    <div class="actions" role="group" aria-label="Choisir la mesure">
      <button class="btn second" data-m="L1-N" aria-pressed="true">Entre L1 et N</button>
      <button class="btn second" data-m="L1-L2" aria-pressed="false">Entre L1 et L2</button>
      <button class="btn second" data-m="pause" aria-pressed="false">Pause</button>
    </div>
    <p class="res" style="font-size:20px;font-weight:700" aria-live="polite"></p>`;
  const svg = el.querySelector('svg'), res = el.querySelector('.res');
  const coul = ['#8b5a2b', '#222', '#888'];
  let mesure = 'L1-N', t = 0, pause = false, dernier = performance.now();
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const trace = (ph, amp = 58) => {
    let d = '';
    for (let x = 0; x <= 600; x += 6) d += `${x ? 'L' : 'M'}${x} ${120 - amp * Math.sin((x / 600) * 4 * Math.PI - t + ph)}`;
    return d;
  };
  const dessiner = () => {
    const phases = [0, -2 * Math.PI / 3, 2 * Math.PI / 3];
    let html = `<line x1="0" y1="120" x2="600" y2="120" stroke="currentColor" opacity=".3"/>`;
    phases.forEach((ph, i) => { html += `<path d="${trace(ph)}" stroke="${coul[i]}" stroke-width="3" fill="none"/>`; });
    if (mesure === 'L1-L2') html += `<path d="${trace(Math.PI / 6, 100)}" stroke="#f2b705" stroke-width="3" fill="none" stroke-dasharray="8 6"/>`;
    html += `<text x="8" y="20" font-size="14" fill="${coul[0]}" font-weight="700">L1 marron</text><text x="110" y="20" font-size="14" fill="currentColor" font-weight="700">L2 noir</text><text x="200" y="20" font-size="14" fill="${coul[2]}" font-weight="700">L3 gris</text>`;
    svg.innerHTML = html;
    res.textContent = mesure === 'L1-N' ? 'Entre une phase et le neutre : 230 V (tension simple, V).' : 'Entre deux phases : 400 V (tension composée, U = V × √3). Courbe jaune en pointillé.';
  };
  el.querySelector('.actions').addEventListener('click', e => {
    const b = e.target.closest('[data-m]'); if (!b) return;
    if (b.dataset.m === 'pause') { pause = !pause; b.textContent = pause ? 'Reprendre' : 'Pause'; b.setAttribute('aria-pressed', pause); }
    else { mesure = b.dataset.m; el.querySelectorAll('[data-m^="L"]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
    dessiner();
  });
  const boucle = now => {
    if (!el.isConnected) return;
    if (!pause && !reduit) t += (now - dernier) / 1000 * 2;
    dernier = now; dessiner();
    requestAnimationFrame(boucle);
  };
  dessiner();
  requestAnimationFrame(boucle);
};

// ---------------------------------------------------------------------------
// Simulateur de défauts : on provoque un défaut, on voit quel appareil coupe.
// ---------------------------------------------------------------------------
window.ACTIVITES.defauts = el => {
  const D = [
    { id: 'surcharge', nom: 'Surcharge', txt: "Radiateur + four + bouilloire sur la même ligne de prises : 24 A sur un circuit prévu pour 16 A.", coupe: 'disj', pourquoi: "Le disjoncteur divisionnaire coupe au bout de quelques secondes à quelques minutes : sa partie thermique (un bilame) chauffe et se déclenche. Le câble est protégé contre l'échauffement." },
    { id: 'cc', nom: 'Court-circuit', txt: "Un fil de phase touche le neutre dans une boîte de dérivation : le courant monte à plusieurs centaines d'ampères.", coupe: 'disj', pourquoi: "Le disjoncteur divisionnaire coupe en quelques millisecondes : sa partie magnétique (une bobine) réagit instantanément au courant énorme." },
    { id: 'fuite', nom: 'Fuite à la terre', txt: "L'isolant de la résistance du lave-linge est abîmé : 40 mA partent vers la terre par la carcasse.", coupe: 'diff', pourquoi: "L'interrupteur différentiel 30 mA compare le courant qui part par la phase et celui qui revient par le neutre. Il manque 40 mA : il coupe toute sa rangée." },
    { id: 'personne', nom: 'Contact avec une personne', txt: "Quelqu'un touche un fil dénudé : 50 mA traversent son corps vers le sol.", coupe: 'diff', pourquoi: "Le différentiel 30 mA coupe en moins de 40 ms, avant que le cœur ne soit atteint. Le disjoncteur, lui, ne voit rien : 50 mA, c'est bien trop faible pour lui." }
  ];
  el.innerHTML = `
    <h3 style="margin:0 0 4px">Qui coupe le courant ?</h3>
    <p style="margin:0 0 10px">Choisis un défaut et regarde quel appareil du tableau se déclenche.</p>
    <div class="actions" style="margin-top:0">${D.map(d => `<button class="btn second" data-d="${d.id}" aria-pressed="false">${d.nom}</button>`).join('')}</div>
    <svg viewBox="0 0 400 170" class="tableau-def" role="img" aria-label="Tableau avec interrupteur différentiel et disjoncteurs">
      <rect x="10" y="10" width="380" height="150" rx="12" class="fond"/>
      <g id="g-diff"><rect x="30" y="40" width="70" height="90" rx="6" class="mod"/><text x="65" y="78" text-anchor="middle" class="lab">ID</text><text x="65" y="98" text-anchor="middle" class="lab2">30 mA</text><rect x="52" y="108" width="26" height="14" rx="3" class="manette"/></g>
      ${[0, 1, 2].map(i => `<g id="g-disj${i}"><rect x="${130 + i * 80}" y="40" width="55" height="90" rx="6" class="mod"/><text x="${157 + i * 80}" y="78" text-anchor="middle" class="lab">${['16 A', '20 A', '10 A'][i]}</text><text x="${157 + i * 80}" y="98" text-anchor="middle" class="lab2">${['Prises', 'Lave-linge', 'Lumière'][i]}</text><rect x="${145 + i * 80}" y="108" width="26" height="14" rx="3" class="manette"/></g>`).join('')}
    </svg>
    <div class="retour" aria-live="polite"></div>`;
  const svg = el.querySelector('svg'), ret = el.querySelector('.retour');
  el.querySelector('.actions').addEventListener('click', e => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    const d = D.find(x => x.id === b.dataset.d);
    el.querySelectorAll('[data-d]').forEach(x => x.setAttribute('aria-pressed', x === b));
    svg.querySelectorAll('g').forEach(g => g.classList.remove('saute'));
    svg.querySelector(d.coupe === 'diff' ? '#g-diff' : (d.id === 'surcharge' ? '#g-disj0' : '#g-disj1')).classList.add('saute');
    ret.className = 'retour ok';
    ret.innerHTML = `<b>${d.txt}</b><br>${d.pourquoi}`;
  });
};

// ---------------------------------------------------------------------------
// Marche-arrêt avec auto-maintien : on appuie sur les boutons et on voit
// la bobine KM1, le contact d'auto-maintien et le moteur réagir.
// ---------------------------------------------------------------------------
window.ACTIVITES.automaintien = el => {
  let marche = false, arret = false, km = false, thermique = true, aux = true, angle = 0;
  el.innerHTML = `
    <h3 style="margin:0 0 4px">Démarre et arrête le moteur</h3>
    <p style="margin:0 0 10px">Appuie sur Marche puis relâche. Essaie ensuite sans le contact d'auto-maintien, et provoque une surcharge.</p>
    <svg viewBox="0 0 600 300" class="automaintien" role="img" aria-label="Schéma de commande et moteur"></svg>
    <div class="actions">
      <button class="btn" id="am-marche" style="background:#2a9d5c;color:#fff">Marche (S2)</button>
      <button class="btn" id="am-arret" style="background:#d64545;color:#fff">Arrêt (S1)</button>
      <button class="btn second" id="am-th">Provoquer une surcharge</button>
      <button class="btn second" id="am-aux" aria-pressed="true">Contact d'auto-maintien : présent</button>
    </div>
    <p class="retour ok" aria-live="polite"></p>`;
  const svg = el.querySelector('svg'), ret = el.querySelector('.retour');
  const calc = () => {
    km = thermique && !arret && (marche || (km && aux));
    ret.textContent = !thermique ? "Le relais thermique F1 a détecté une surcharge : son contact 95-96 s'ouvre, la bobine KM1 n'est plus alimentée, le moteur s'arrête. Il faut réarmer F1 après avoir trouvé la cause."
      : km && !marche ? "Le moteur tourne alors que tu as relâché Marche : c'est le contact 13-14 de KM1, en parallèle sur S2, qui maintient la bobine. C'est l'auto-maintien."
      : km ? "S2 est enfoncé : la bobine KM1 est alimentée, ses contacts de puissance se ferment, le moteur démarre."
      : !aux ? "Sans contact d'auto-maintien, le moteur ne tourne que tant qu'on garde le doigt sur Marche : c'est une commande « à impulsion »."
      : "Moteur arrêté. La bobine KM1 n'est pas alimentée.";
  };
  const c = on => on ? '#d62828' : 'currentColor';
  const dessiner = () => {
    const l1 = thermique, l2 = l1 && !arret;
    const viaAux = l2 && aux && km;
    svg.innerHTML = `
      <text x="20" y="22" class="t">Commande (230 V)</text>
      <path d="M40 35V270" stroke="${c(true)}" stroke-width="3"/><text x="46" y="50" class="p">L</text>
      <path d="M40 60H90" stroke="${c(l1)}" stroke-width="3"/>
      <text x="92" y="50" class="p">F1 95-96</text>
      <path d="M90 60 L118 ${thermique ? 60 : 44}" stroke="${c(l1)}" stroke-width="3"/><path d="M120 60H160" stroke="${c(l1)}" stroke-width="3"/>
      <text x="168" y="50" class="p">S1 arrêt</text>
      <path d="M160 60 L188 ${arret ? 44 : 60}" stroke="${c(l1)}" stroke-width="3"/><path d="M190 60H230V40M230 60V80" stroke="${c(l2)}" stroke-width="3"/>
      <path d="M230 40H260" stroke="${c(l2)}" stroke-width="3"/><path d="M260 40 L288 ${marche ? 40 : 26}" stroke="${c(l2)}" stroke-width="3"/><path d="M290 40H330V60" stroke="${c(l2 && marche)}" stroke-width="3"/>
      <text x="262" y="20" class="p">S2 marche</text>
      ${aux ? `<path d="M230 80H260" stroke="${c(l2)}" stroke-width="3"/><path d="M260 80 L288 ${km ? 80 : 66}" stroke="${c(l2)}" stroke-width="3"/><path d="M290 80H330V60" stroke="${c(viaAux)}" stroke-width="3"/><text x="258" y="102" class="p">KM1 13-14</text>` : `<text x="250" y="102" class="p">(pas d'auto-maintien)</text>`}
      <path d="M330 60H370" stroke="${c(km)}" stroke-width="3"/>
      <rect x="370" y="45" width="50" height="30" fill="${km ? '#ffe680' : 'none'}" stroke="currentColor" stroke-width="3"/><text x="395" y="98" class="p" text-anchor="middle">Bobine KM1</text>
      <path d="M420 60H460V270" stroke="currentColor" stroke-width="3"/><text x="466" y="80" class="p">N</text>
      <text x="20" y="150" class="t">Puissance (400 V)</text>
      ${[0, 1, 2].map(i => `<path d="M${80 + i * 40} 165V185" stroke="${c(true)}" stroke-width="3"/><path d="M${80 + i * 40} 185 L${80 + i * 40 + (km ? 0 : 12)} 205" stroke="${c(true)}" stroke-width="3"/><path d="M${80 + i * 40} 207V230" stroke="${c(km)}" stroke-width="3"/>`).join('')}
      <text x="200" y="200" class="p">KM1</text>
      <g transform="translate(120 262)"><circle r="26" fill="none" stroke="currentColor" stroke-width="3"/><g transform="rotate(${angle})">${[0, 120, 240].map(a => `<path d="M0 0L0 -20" stroke="#14213d" stroke-width="6" stroke-linecap="round" transform="rotate(${a})" class="pale"/>`).join('')}</g></g>
      <path d="M80 230V250H94M160 230V250H146M120 230V236" stroke="${c(km)}" stroke-width="3" fill="none"/>
      <text x="160" y="290" class="p">Moteur ${km ? 'en marche' : 'arrêté'}</text>`;
  };
  const maj = () => { calc(); dessiner(); };
  const bM = el.querySelector('#am-marche'), bA = el.querySelector('#am-arret');
  const presse = (set) => ['pointerdown', 'keydown'].forEach(ev => set.b.addEventListener(ev, e => { if (e.type === 'keydown' && e.key !== ' ' && e.key !== 'Enter') return; set.f(true); maj(); }));
  const lache = (set) => ['pointerup', 'pointerleave', 'keyup', 'blur'].forEach(ev => set.b.addEventListener(ev, () => { set.f(false); maj(); }));
  [{ b: bM, f: v => { marche = v; } }, { b: bA, f: v => { arret = v; } }].forEach(s => { presse(s); lache(s); });
  el.querySelector('#am-th').addEventListener('click', e => {
    thermique = !thermique;
    e.target.textContent = thermique ? 'Provoquer une surcharge' : 'Réarmer le relais thermique';
    maj();
  });
  el.querySelector('#am-aux').addEventListener('click', e => {
    aux = !aux;
    e.target.setAttribute('aria-pressed', aux);
    e.target.textContent = `Contact d'auto-maintien : ${aux ? 'présent' : 'retiré'}`;
    maj();
  });
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const boucle = () => { if (!el.isConnected) return; if (km && !reduit) { angle = (angle + 12) % 360; dessiner(); } requestAnimationFrame(boucle); };
  maj(); boucle();
};

// ---------------------------------------------------------------------------
// Inversion du sens de marche : KM1 (avant), KM2 (arrière), avec ou sans verrouillage.
// ---------------------------------------------------------------------------
window.ACTIVITES.inversion = el => {
  let km1 = false, km2 = false, verrou = true, cc = false, angle = 0;
  el.innerHTML = `
    <h3 style="margin:0 0 4px">Pilote le moteur dans les deux sens</h3>
    <p style="margin:0 0 10px">Démarre en avant, puis appuie sur Arrière sans passer par Arrêt. Recommence en retirant le verrouillage.</p>
    <svg viewBox="0 0 600 260" class="automaintien" role="img" aria-label="Deux contacteurs et un moteur"></svg>
    <div class="actions">
      <button class="btn" data-b="av" style="background:#2a9d5c;color:#fff">Avant (S2)</button>
      <button class="btn" data-b="ar" style="background:#1f6fd6;color:#fff">Arrière (S3)</button>
      <button class="btn" data-b="stop" style="background:#d64545;color:#fff">Arrêt (S1)</button>
      <button class="btn second" data-b="verrou" aria-pressed="true">Verrouillage : présent</button>
    </div>
    <p class="retour ok" aria-live="polite"></p>`;
  const svg = el.querySelector('svg'), ret = el.querySelector('.retour');
  const msg = t => { ret.className = 'retour ' + (cc ? 'ko' : 'ok'); ret.textContent = t; };
  const dessiner = () => {
    const ph = ['L1', 'L2', 'L3'], col = ['#8b5a2b', '#222', '#888'];
    const contact = (x, on, c) => `<path d="M${x} 70V95" stroke="${c}" stroke-width="3"/><path d="M${x} 95L${x + (on ? 0 : 12)} 118" stroke="${c}" stroke-width="3"/><path d="M${x} 120V140" stroke="${c}" stroke-width="3"/>`;
    let h = `<text x="20" y="20" class="t">Puissance</text>`;
    ph.forEach((p, i) => { h += `<text x="${70 + i * 40}" y="48" class="p" text-anchor="middle">${p}</text><path d="M${70 + i * 40} 55V70M${70 + i * 40} 62H${300 + i * 40}V70" stroke="${col[i]}" stroke-width="3"/>`; });
    [0, 1, 2].forEach(i => { h += contact(70 + i * 40, km1, col[i]); });
    [0, 1, 2].forEach(i => { h += contact(300 + i * 40, km2, col[[1, 0, 2][i]]); });
    h += `<text x="110" y="165" class="p" text-anchor="middle">KM1 avant</text><text x="340" y="165" class="p" text-anchor="middle">KM2 arrière (L1 et L2 permutées)</text>`;
    h += `<path d="M70 140V185H190M110 140V195H200M150 140V205H210M300 140V185H190M340 140V195H200M380 140V205H210" stroke="currentColor" stroke-width="2"/>`;
    h += `<g transform="translate(240 215)"><circle r="30" fill="none" stroke="currentColor" stroke-width="3"/><g transform="rotate(${angle})">${[0, 120, 240].map(a => `<path d="M0 0L0 -22" stroke-width="6" stroke-linecap="round" transform="rotate(${a})" class="pale"/>`).join('')}</g></g>`;
    h += `<text x="290" y="222" class="t">${cc ? '' : km1 ? 'Sens avant ⟳' : km2 ? 'Sens arrière ⟲' : 'Arrêté'}</text>`;
    if (verrou) h += `<text x="470" y="100" class="p">Verrouillage</text><text x="470" y="116" class="p">KM1 ⟷ KM2</text><path d="M200 105H290" stroke="#f2b705" stroke-width="3" stroke-dasharray="6 4"/>`;
    if (cc) h += `<rect x="150" y="80" width="300" height="60" rx="10" fill="#d64545"/><text x="300" y="117" text-anchor="middle" fill="#fff" font-size="22" font-weight="800">COURT-CIRCUIT L1-L2 !</text>`;
    svg.innerHTML = h;
  };
  el.querySelector('.actions').addEventListener('click', e => {
    const b = e.target.closest('[data-b]')?.dataset.b; if (!b) return;
    if (b === 'verrou') {
      verrou = !verrou;
      e.target.setAttribute('aria-pressed', verrou);
      e.target.textContent = `Verrouillage : ${verrou ? 'présent' : 'retiré'}`;
      msg(verrou ? 'Verrouillage remis : un contact NF de chaque contacteur coupe la bobine de l\'autre.' : 'Attention, plus rien n\'empêche KM1 et KM2 de coller ensemble.');
    } else if (b === 'stop') {
      km1 = km2 = cc = false;
      msg('Arrêt : les deux bobines sont coupées, le moteur s\'arrête. Tu peux repartir dans l\'autre sens.');
    } else if (cc) {
      msg('Les fusibles ont fondu ! Appuie sur Arrêt pour remettre à zéro.');
    } else if (b === 'av' || b === 'ar') {
      const moi = b === 'av', autre = moi ? km2 : km1;
      if (autre && verrou) msg(`Rien ne se passe : le contact NF de ${moi ? 'KM2' : 'KM1'} ouvre le circuit de la bobine ${moi ? 'KM1' : 'KM2'}. Il faut d'abord appuyer sur Arrêt.`);
      else {
        if (moi) km1 = true; else km2 = true;
        if (km1 && km2) { cc = true; msg('KM1 et KM2 sont collés en même temps : L1 et L2 se retrouvent reliées directement. C\'est le court-circuit que le verrouillage évite.'); }
        else msg(moi ? 'KM1 colle : le moteur tourne en avant.' : 'KM2 colle : deux phases sont permutées, le moteur tourne en arrière.');
      }
    }
    dessiner();
  });
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const boucle = () => {
    if (!el.isConnected) return;
    if (!cc && (km1 || km2) && !reduit) { angle = (angle + (km1 ? 10 : -10) + 360) % 360; dessiner(); }
    requestAnimationFrame(boucle);
  };
  msg('Moteur arrêté.'); dessiner(); boucle();
};

// ---------------------------------------------------------------------------
// Tableau à remplir : répartir les circuits sous les bons interrupteurs différentiels.
// ---------------------------------------------------------------------------
window.ACTIVITES.tableau = el => {
  const CIRC = [
    { id: 'pl', nom: 'Plaque de cuisson 32 A', type: 'A' },
    { id: 'll', nom: 'Lave-linge 20 A', type: 'A' },
    { id: 'co', nom: 'Congélateur 20 A', type: 'F' },
    { id: 'e1', nom: 'Éclairage jour 10 A', ecl: true },
    { id: 'e2', nom: 'Éclairage nuit 10 A', ecl: true },
    { id: 'p1', nom: 'Prises séjour 20 A' },
    { id: 'p2', nom: 'Prises chambres 16 A' },
    { id: 'ce', nom: 'Chauffe-eau 20 A' },
    { id: 'fo', nom: 'Four 20 A' },
    { id: 'lv', nom: 'Lave-vaisselle 20 A' },
    { id: 'ch', nom: 'Chauffage 16 A' }
  ];
  const RANGS = [
    { id: 'r1', nom: 'Rangée 1 · ID 40 A type A' },
    { id: 'r2', nom: 'Rangée 2 · ID 40 A type AC' },
    { id: 'r3', nom: 'Rangée 3 · ID 40 A type AC' },
    { id: 'r4', nom: 'Rangée 4 · ID 40 A type F' }
  ];
  const typeDe = r => r.nom.split('type ')[1];
  let place = {}, choisi = null, verif = null;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const controler = () => {
    const pb = [];
    const libres = CIRC.filter(c => !place[c.id]);
    if (libres.length) pb.push(`Il reste ${libres.length} circuit${libres.length > 1 ? 's' : ''} à placer.`);
    CIRC.forEach(c => {
      const r = RANGS.find(x => x.id === place[c.id]); if (!r) return;
      if (c.type && typeDe(r) !== c.type) pb.push(`${c.nom} doit être derrière un différentiel type ${c.type}.`);
    });
    RANGS.forEach(r => { const n = CIRC.filter(c => place[c.id] === r.id).length; if (n > 8) pb.push(`${r.nom} : ${n} circuits, c'est plus que 8.`); });
    const e = CIRC.filter(c => c.ecl).map(c => place[c.id]);
    if (e[0] && e[0] === e[1]) pb.push("Les deux circuits d'éclairage sont sous le même différentiel : au moindre défaut, tout le logement est dans le noir.");
    return pb;
  };
  const rendu = () => {
    el.innerHTML = `
      <h3 style="margin:0 0 4px">Remplis le tableau</h3>
      <p class="aide" style="margin:0 0 10px">Touche un circuit, puis la rangée où tu veux le placer. Touche un circuit placé pour le reprendre.</p>
      <div class="bac">${CIRC.filter(c => !place[c.id]).map(c => `<button class="module${choisi === c.id ? ' choisi' : ''}" data-c="${c.id}">${esc(c.nom)}</button>`).join('') || '<span class="aide">Tous les circuits sont placés.</span>'}</div>
      <div class="coffret">${RANGS.map(r => `
        <div class="rangee" data-r="${r.id}" role="button" tabindex="0" aria-label="Placer dans ${esc(r.nom)}">
          <div class="id">${esc(r.nom)}</div>
          <div class="mods">${CIRC.filter(c => place[c.id] === r.id).map(c => `<button class="module place${choisi === c.id ? ' choisi' : ''}" data-c="${c.id}">${esc(c.nom)}</button>`).join('')}</div>
        </div>`).join('')}</div>
      <div class="actions"><button class="btn" data-a="verif">Vérifier mon tableau</button><button class="btn second" data-a="raz">Tout reprendre</button></div>
      <div class="retour${verif ? (verif.length ? ' ko' : ' ok') : ''}" aria-live="polite">${verif ? (verif.length ? verif.map(esc).join('<br>') : '<b>Tableau conforme, bravo !</b> Types de différentiels respectés, éclairage réparti, 8 circuits au plus par rangée.') : ''}</div>`;
  };
  el.addEventListener('click', e => {
    const m = e.target.closest('[data-c]'), r = e.target.closest('[data-r]'), a = e.target.closest('[data-a]');
    if (r && choisi && (!m || m.dataset.c !== choisi)) { place[choisi] = r.dataset.r; choisi = null; verif = null; }
    else if (m) { choisi = m.dataset.c; if (place[choisi]) delete place[choisi]; verif = null; }
    else if (a?.dataset.a === 'verif') verif = controler();
    else if (a?.dataset.a === 'raz') { place = {}; choisi = null; verif = null; }
    else return;
    rendu();
  });
  el.addEventListener('keydown', e => { const r = e.target.closest('[data-r]'); if (r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); r.click(); } });
  rendu();
};

// ---------------------------------------------------------------------------
// Transformateur : on règle les spires et la charge, on lit U2, I1, I2 et S.
// ---------------------------------------------------------------------------
window.ACTIVITES.transfo = el => {
  const SN = 250; // puissance nominale du transfo simulé, en VA
  el.innerHTML = `
    <div class="ohm transfo">
      <div>
        <label for="tr-u1">Tension au primaire U1 :</label>
        <select id="tr-u1"><option value="230">230 V</option><option value="400">400 V</option></select>
        <label for="tr-n1">Spires au primaire N1 : <span id="tr-n1v"></span></label>
        <input id="tr-n1" type="range" min="100" max="1000" step="10" value="460">
        <label for="tr-n2">Spires au secondaire N2 : <span id="tr-n2v"></span></label>
        <input id="tr-n2" type="range" min="10" max="1000" step="2" value="48">
        <label for="tr-i2">Courant demandé par la charge I2 : <span id="tr-i2v"></span> A</label>
        <input id="tr-i2" type="range" min="0" max="20" step="0.5" value="5">
        <div class="res" id="tr-res"></div>
        <p id="tr-msg" aria-live="polite"></p>
      </div>
      <svg viewBox="0 0 240 170" role="img" aria-label="Transformateur avec deux bobinages sur un noyau">
        <rect x="70" y="20" width="100" height="130" rx="6" fill="none" stroke="#8a94a6" stroke-width="14"/>
        <g id="tr-b1"></g><g id="tr-b2"></g>
        <path d="M8 45H63M8 125H63M177 45H232M177 125H232" stroke="currentColor" stroke-width="3"/>
        <text x="30" y="90" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">U1</text>
        <text x="210" y="90" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor" id="tr-u2t">U2</text>
        <text x="120" y="166" text-anchor="middle" font-size="10" fill="currentColor">noyau en tôles d'acier</text>
      </svg>
    </div>`;
  const q = s => el.querySelector(s);
  const fmt = (n, d) => n.toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: d });
  const spires = (x, n) => {
    const k = Math.max(2, Math.min(14, Math.round(n / 60)));
    const pas = 100 / k;
    return Array.from({ length: k }, (_, j) =>
      `<ellipse cx="${x}" cy="${35 + pas * (j + .5)}" rx="15" ry="${Math.min(5, pas / 2.2)}" fill="none" stroke="#c46a1b" stroke-width="3"/>`).join('');
  };
  const maj = () => {
    const U1 = +q('#tr-u1').value, N1 = +q('#tr-n1').value, N2 = +q('#tr-n2').value, I2 = +q('#tr-i2').value;
    const m = N2 / N1, U2 = U1 * m, I1 = I2 * m, S = U2 * I2;
    q('#tr-n1v').textContent = N1; q('#tr-n2v').textContent = N2; q('#tr-i2v').textContent = fmt(I2, 1);
    q('#tr-b1').innerHTML = spires(70, N1); q('#tr-b2').innerHTML = spires(170, N2);
    q('#tr-res').innerHTML = `U2 = ${fmt(U2, 1)} V · m = ${fmt(m, 3)}<br>I1 = ${fmt(I1, 2)} A · S = ${fmt(S, 0)} VA sur ${SN} VA`;
    let msg = U2 < U1 ? 'Abaisseur : moins de spires au secondaire, la tension baisse et le courant monte.' :
      U2 > U1 ? 'Élévateur : plus de spires au secondaire, la tension monte et le courant baisse.' : 'Rapport 1 : la tension ne change pas (transformateur d\'isolement).';
    if (S > SN) msg += ` ⚠ ${fmt(S, 0)} VA demandés pour un transfo de ${SN} VA : il chauffe, sa protection doit couper.`;
    if (U2 > 50) msg += ' Au-dessus de 50 V, ce n\'est plus de la très basse tension.';
    q('#tr-msg').textContent = msg;
    q('#tr-msg').className = S > SN ? 'ko' : '';
  };
  el.querySelectorAll('input,select').forEach(x => x.addEventListener('input', maj));
  maj();
};

// ---------------------------------------------------------------------------
// Calcul du bureau d'études : courant d'emploi, calibre, chute de tension.
// ---------------------------------------------------------------------------
window.ACTIVITES.calculcable = el => {
  const SECTIONS = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120];
  const CALIBRES = [2, 4, 6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250];
  el.innerHTML = `
    <div class="calc">
      <div class="calc-champs">
        <label>Réseau <select id="cc-res"><option value="mono">Monophasé 230 V</option><option value="tri" selected>Triphasé 400 V</option></select></label>
        <label>Puissance active P (kW) <input id="cc-p" type="number" min="0.1" step="0.1" value="15"></label>
        <label>Facteur de puissance cos φ <input id="cc-cos" type="number" min="0.5" max="1" step="0.01" value="0.85"></label>
        <label>Longueur du câble (m) <input id="cc-l" type="number" min="1" step="1" value="80"></label>
        <label>Section en cuivre (mm²) <select id="cc-s">${SECTIONS.map(s => `<option ${s === 6 ? 'selected' : ''}>${String(s).replace('.', ',')}</option>`).join('')}</select></label>
        <label>Alimentation <select id="cc-ali"><option value="pub">Réseau public basse tension</option><option value="priv" selected>Transformateur de l'usine</option></select></label>
        <label>Usage <select id="cc-us"><option value="ecl">Éclairage</option><option value="aut" selected>Autres usages (moteurs, prises…)</option></select></label>
      </div>
      <div class="calc-sortie" id="cc-out" aria-live="polite"></div>
    </div>`;
  const q = s => el.querySelector(s);
  const fmt = (n, d) => n.toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: d });
  const maj = () => {
    const tri = q('#cc-res').value === 'tri', U = tri ? 400 : 230;
    const P = Math.max(0, +q('#cc-p').value) * 1000, cos = Math.min(1, Math.max(0.5, +q('#cc-cos').value));
    const L = Math.max(0, +q('#cc-l').value), S = parseFloat(q('#cc-s').value.replace(',', '.'));
    const sin = Math.sqrt(1 - cos * cos);
    const Ib = tri ? P / (Math.sqrt(3) * U * cos) : P / (U * cos);
    const In = CALIBRES.find(c => c >= Ib);
    const b = tri ? Math.sqrt(3) : 2; // √3 en triphasé (chute entre phases), 2 en monophasé (aller + retour)
    const dU = b * (0.0225 * L / S * cos + 0.00008 * L * sin) * Ib;
    const pct = dU / U * 100;
    const lim = { pub: { ecl: 3, aut: 5 }, priv: { ecl: 6, aut: 8 } }[q('#cc-ali').value][q('#cc-us').value];
    const ok = pct <= lim;
    let mieux = '';
    if (!ok) {
      const s2 = SECTIONS.find(s => b * (0.0225 * L / s * cos + 0.00008 * L * sin) * Ib / U * 100 <= lim);
      mieux = s2 ? ` Il faudrait au moins ${String(s2).replace('.', ',')} mm².` : ' Même 120 mm² ne suffit pas : rapproche le tableau ou passe en plusieurs câbles.';
    }
    q('#cc-out').innerHTML = `
      <div><span>Puissance apparente</span><b>${fmt(P / cos / 1000, 1)} kVA</b></div>
      <div><span>Courant d'emploi Ib</span><b>${fmt(Ib, 1)} A</b></div>
      <div><span>Calibre de protection In (In ≥ Ib)</span><b>${In ? In + ' A' : 'plus de 250 A'}</b></div>
      <div><span>Chute de tension</span><b>${fmt(dU, 1)} V soit ${fmt(pct, 2)} %</b></div>
      <p class="${ok ? 'ok' : 'ko'}">${ok ? '✔' : '✘'} Limite pour ce cas : ${lim} %. ${ok ? 'La section convient pour la chute de tension.' : 'Chute de tension trop forte.' + mieux}</p>
      <p class="petit">Il reste à vérifier que le câble supporte le calibre (In ≤ Iz) avec le tableau du mode de pose, et que le disjoncteur coupe le court-circuit (pouvoir de coupure).</p>`;
  };
  el.querySelectorAll('input,select').forEach(x => x.addEventListener('input', maj));
  maj();
};

// Bilan de puissance : on coche les machines, on applique Ku et Ks, on choisit le transfo.
window.ACTIVITES.bilan = el => {
  const MACH = [
    { nom: 'Compresseur', kw: 22, ku: 0.8 },
    { nom: 'Tour numérique', kw: 15, ku: 0.75 },
    { nom: 'Fraiseuse', kw: 11, ku: 0.75 },
    { nom: 'Pont roulant', kw: 18, ku: 0.6 },
    { nom: 'Postes de soudure (×3)', kw: 30, ku: 0.5 },
    { nom: 'Éclairage atelier', kw: 8, ku: 1 },
    { nom: 'Chauffage bureaux', kw: 12, ku: 1 },
    { nom: 'Prises et informatique', kw: 10, ku: 0.5 }
  ];
  const TRANSFOS = [100, 160, 250, 400, 630, 800, 1000];
  el.innerHTML = `
    <div class="calc">
      <div>
        <table class="bilan"><thead><tr><th></th><th>Machine</th><th>kW</th><th>Ku</th><th>kW utilisés</th></tr></thead>
        <tbody>${MACH.map((m, i) => `<tr><td><input type="checkbox" id="bi-${i}" checked aria-label="${m.nom}"></td><td>${m.nom}</td><td>${m.kw}</td><td>${String(m.ku).replace('.', ',')}</td><td id="bi-u${i}"></td></tr>`).join('')}</tbody></table>
        <label for="bi-ks">Coefficient de simultanéité Ks : <span id="bi-ksv"></span></label>
        <input id="bi-ks" type="range" min="0.5" max="1" step="0.05" value="0.8">
        <label for="bi-cos">cos φ moyen de l'atelier : <span id="bi-cosv"></span></label>
        <input id="bi-cos" type="range" min="0.6" max="1" step="0.01" value="0.8">
      </div>
      <div class="calc-sortie" id="bi-out" aria-live="polite"></div>
    </div>`;
  const q = s => el.querySelector(s);
  const fmt = (n, d) => n.toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: d });
  const maj = () => {
    let inst = 0, util = 0;
    MACH.forEach((m, i) => {
      const on = q('#bi-' + i).checked;
      q('#bi-u' + i).textContent = on ? fmt(m.kw * m.ku, 1) : '–';
      if (on) { inst += m.kw; util += m.kw * m.ku; }
    });
    const ks = +q('#bi-ks').value, cos = +q('#bi-cos').value;
    q('#bi-ksv').textContent = fmt(ks, 2); q('#bi-cosv').textContent = fmt(cos, 2);
    const P = util * ks, S = P / cos, I = S * 1000 / (Math.sqrt(3) * 400);
    const avecMarge = S * 1.2;
    const T = TRANSFOS.find(t => t >= avecMarge);
    q('#bi-out').innerHTML = `
      <div><span>Puissance installée</span><b>${fmt(inst, 0)} kW</b></div>
      <div><span>Après Ku (utilisation)</span><b>${fmt(util, 1)} kW</b></div>
      <div><span>Après Ks (simultanéité)</span><b>${fmt(P, 1)} kW</b></div>
      <div><span>Puissance apparente S = P ÷ cos φ</span><b>${fmt(S, 1)} kVA</b></div>
      <div><span>Courant en tête (400 V)</span><b>${fmt(I, 0)} A</b></div>
      <div><span>Avec 20 % de réserve</span><b>${fmt(avecMarge, 0)} kVA</b></div>
      <p class="ok">Transformateur conseillé : ${T ? T + ' kVA' : 'plus de 1 000 kVA'}</p>
      <p class="petit">Monte le cos φ (compensation) : la puissance apparente et le courant baissent pour la même puissance utile.</p>`;
  };
  el.querySelectorAll('input').forEach(x => x.addEventListener('input', maj));
  maj();
};
