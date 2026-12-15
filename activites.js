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
  }
}
function liaisonsInternes(k, etat) {
  if (k.type === 'inter') return etat ? [[`${k.id}.1`, `${k.id}.2`]] : [];
  if (k.type === 'vv') return [[`${k.id}.C`, `${k.id}.${etat ? 2 : 1}`]];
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
  return { cc, lampes };
}

function verifier(cfg, fils) {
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
  const avert = [];
  const coul = id => fils.filter(w => w.c === id);
  if (fils.some(w => w.c === 'bleu' && ![w.a, w.b].some(x => x === 'tab.N' || /\.(a|b)$/.test(x)))) avert.push("Le fil bleu est réservé au neutre : ne l'utilise pas ailleurs.");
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
    <svg class="cablage" viewBox="0 0 600 340" aria-label="Plan de câblage"></svg>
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
    svg.innerHTML = comp + fl + bo + (sim.cc ? `<text x="300" y="332" text-anchor="middle" class="alerte">Court-circuit !</text>` : '');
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
      fils = opts.schema === 'va-et-vient'
        ? [{ a: 'tab.L', b: 'S1.C', c: 'rouge' }, { a: 'S1.1', b: 'S2.1', c: 'orange' }, { a: 'S1.2', b: 'S2.2', c: 'orange' }, { a: 'S2.C', b: 'H1.a', c: 'violet' }, { a: 'H1.b', b: 'tab.N', c: 'bleu' }]
        : [{ a: 'tab.L', b: 'S1.1', c: 'rouge' }, { a: 'S1.2', b: 'H1.a', c: 'violet' }, { a: 'H1.b', b: 'tab.N', c: 'bleu' }];
      retour.className = 'retour'; retour.textContent = 'Voici une solution. Actionne les interrupteurs pour la tester.';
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
