// Vue 3D d'un interrupteur va-et-vient : on tourne autour, on écarte les pièces,
// on bascule la touche et on voit la lame passer de la navette 1 à la navette 2.
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';

function etiquette(texte, couleur = '#ffffff') {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 96;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(20,33,61,.85)';
  g.beginPath(); g.roundRect(4, 14, 248, 68, 18); g.fill();
  g.fillStyle = couleur; g.font = 'bold 40px system-ui, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(texte, 128, 50);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false }));
  s.scale.set(1.6, 0.6, 1);
  s.renderOrder = 10;
  return s;
}

export function interrupteur(el) {
  el.innerHTML = `
    <h3 style="margin:0 0 4px">L'interrupteur va-et-vient en 3D</h3>
    <p style="margin:0 0 10px">Fais tourner la vue avec le doigt ou la souris. Écarte les pièces pour voir le mécanisme, puis bascule la touche.</p>
    <div class="vue3d"></div>
    <p class="leg3d" aria-live="polite"></p>
    <label for="eclate" style="display:block;font-weight:600;margin-top:10px">Écarter les pièces</label>
    <input id="eclate" type="range" min="0" max="1" step="0.01" value="0.6" style="width:100%;accent-color:var(--jaune);height:32px">
    <div class="actions"><button class="btn" id="basculer">Basculer la touche</button></div>`;
  const boite = el.querySelector('.vue3d');
  const leg = el.querySelector('.leg3d');

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  boite.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1b2540');
  const cam = new THREE.PerspectiveCamera(40, 4 / 3, 0.1, 100);
  cam.position.set(6.5, 3, 3.5);
  scene.add(new THREE.HemisphereLight('#ffffff', '#445', 1.6));
  const soleil = new THREE.DirectionalLight('#ffffff', 2);
  soleil.position.set(5, 8, 6);
  scene.add(soleil);

  const blanc = new THREE.MeshStandardMaterial({ color: '#f4f4f0', roughness: .5 });
  const gris = new THREE.MeshStandardMaterial({ color: '#555c6e', roughness: .7, transparent: true, opacity: .3 });
  const laiton = new THREE.MeshStandardMaterial({ color: '#c9a227', metalness: .8, roughness: .3 });
  const cuivre = new THREE.MeshStandardMaterial({ color: '#d9773b', metalness: .8, roughness: .3 });

  // Plaque de finition
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.2, .25), blanc);
  // Touche (bascule)
  const touche = new THREE.Group();
  const t = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, .35), blanc);
  t.position.z = .2;
  touche.add(t);
  // Mécanisme (boîtier transparent + bornes + lame)
  const meca = new THREE.Group();
  const corps = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.2, 1.6), gris);
  meca.add(corps);
  const bornes = {};
  const posB = { C: [-1.1, -1.0], '1': [1.1, .6], '2': [1.1, -1.0] };
  for (const [n, [x, y]] of Object.entries(posB)) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, .5, 20), laiton);
    b.rotation.x = Math.PI / 2;
    b.position.set(x, y, -.9);
    meca.add(b);
    const e = etiquette(n === 'C' ? 'C commun' : `Navette ${n}`, n === 'C' ? '#ff6b6b' : '#ffb347');
    e.position.set(x < 0 ? x - 1.3 : x + 1.4, y, -.9);
    meca.add(e);
    bornes[n] = b;
  }
  // Plots de contact fixes reliés aux navettes
  const plot1 = new THREE.Mesh(new THREE.SphereGeometry(.16, 16, 16), laiton); plot1.position.set(.7, .6, .9);
  const plot2 = new THREE.Mesh(new THREE.SphereGeometry(.16, 16, 16), laiton); plot2.position.set(.7, -1.0, .9);
  meca.add(plot1, plot2);
  // Lame mobile reliée au commun
  const pivot = new THREE.Group();
  pivot.position.set(-.8, -.2, .9);
  const lame = new THREE.Mesh(new THREE.BoxGeometry(1.6, .14, .3), cuivre);
  lame.position.x = .8;
  pivot.add(lame);
  meca.add(pivot);
  const lienC = new THREE.Mesh(new THREE.BoxGeometry(.12, .9, .12), cuivre);
  lienC.position.set(-.95, -.6, .2);
  lienC.scale.set(1, 1, 1);
  meca.add(lienC);

  scene.add(meca, plaque, touche);

  const controls = new OrbitControls(cam, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 0, -2);
  controls.minDistance = 4; controls.maxDistance = 18;

  let etat = false, angleCible = 0, angle = 0, ecart = .6;
  const ANG = Math.atan2(.8, 1.5); // angle pour toucher un plot (0,6 au-dessus ou 1,0 en dessous du pivot)
  const majEtat = () => {
    angleCible = etat ? -ANG : ANG;
    leg.textContent = etat
      ? 'Touche en bas : la lame relie le commun à la navette 2.'
      : 'Touche en haut : la lame relie le commun à la navette 1.';
  };
  const placer = () => {
    meca.position.z = -1 - ecart * 3.5;
    plaque.position.z = 0;
    touche.position.z = .15 + ecart * 1.8;
  };
  majEtat(); placer();

  el.querySelector('#basculer').addEventListener('click', () => { etat = !etat; majEtat(); });
  el.querySelector('#eclate').addEventListener('input', e => { ecart = +e.target.value; placer(); });

  const taille = () => {
    const w = boite.clientWidth, h = boite.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(taille);
  ro.observe(boite);
  taille();

  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let actif = true;
  const boucle = () => {
    if (!actif) return;
    if (!boite.isConnected) { actif = false; ro.disconnect(); renderer.dispose(); return; }
    angle += reduit ? angleCible - angle : (angleCible - angle) * .15;
    pivot.rotation.z = angle;
    touche.rotation.x = etat ? .18 : -.18;
    controls.update();
    renderer.render(scene, cam);
    requestAnimationFrame(boucle);
  };
  boucle();
}

// ---------------------------------------------------------------------------
// Outil commun : scène, caméra, lumière, rotation à la souris, boucle d'affichage.
// ---------------------------------------------------------------------------
function scene3d(boite, camPos, cible, chaqueImage) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  boite.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1b2540');
  const cam = new THREE.PerspectiveCamera(42, 4 / 3, 0.05, 100);
  cam.position.set(...camPos);
  scene.add(new THREE.HemisphereLight('#ffffff', '#445', 1.7));
  const soleil = new THREE.DirectionalLight('#ffffff', 1.8);
  soleil.position.set(4, 8, 6);
  scene.add(soleil);
  const controls = new OrbitControls(cam, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(...cible);
  const taille = () => {
    const w = boite.clientWidth, h = boite.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(taille);
  ro.observe(boite);
  taille();
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const boucle = () => {
    if (!boite.isConnected) { ro.disconnect(); renderer.dispose(); return; }
    chaqueImage?.(reduit);
    controls.update();
    renderer.render(scene, cam);
    requestAnimationFrame(boucle);
  };
  requestAnimationFrame(boucle);
  // Clic sur un objet de la scène (sans compter un glissé pour tourner).
  const ray = new THREE.Raycaster(), souris = new THREE.Vector2();
  let depart = null;
  const surClic = (objets, f) => {
    renderer.domElement.addEventListener('pointerdown', e => { depart = [e.clientX, e.clientY]; });
    renderer.domElement.addEventListener('pointerup', e => {
      if (!depart || Math.hypot(e.clientX - depart[0], e.clientY - depart[1]) > 6) return;
      const r = renderer.domElement.getBoundingClientRect();
      souris.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(souris, cam);
      const hit = ray.intersectObjects(objets(), true)[0];
      if (hit) { let o = hit.object; while (o && !o.userData.id) o = o.parent; if (o) f(o.userData.id); }
    });
  };
  return { scene, cam, controls, surClic };
}
const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: .6, ...extra });
const boite3 = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };

// ---------------------------------------------------------------------------
// Salle de bain : volumes 0, 1, 2 et appareils à placer.
// ---------------------------------------------------------------------------
export function salleDeBain(el) {
  const APP = [
    { id: 'prise', nom: 'Prise 16 A', ok: ['hors'] },
    { id: 'inter', nom: 'Interrupteur', ok: ['hors'] },
    { id: 'lum', nom: 'Luminaire classe II IPX4', ok: ['v2', 'hors'] },
    { id: 'spot', nom: 'Spot 12 V TBTS IPX7', ok: ['v0', 'v1', 'v2', 'hors'] }
  ];
  const POS = [
    { id: 'v0', nom: 'Dans la baignoire', p: [-0.95, 0.35, -0.2] },
    { id: 'v1', nom: 'Au-dessus de la baignoire', p: [-0.6, 1.6, -0.74] },
    { id: 'v2', nom: 'À 40 cm de la baignoire', p: [0.75, 1.6, -0.74] },
    { id: 'hors', nom: 'À 1,20 m de la baignoire', p: [1.6, 1.2, -0.74] }
  ];
  const NOMV = { v0: 'le volume 0', v1: 'le volume 1', v2: 'le volume 2', hors: 'hors volume' };
  el.innerHTML = `
    <h3 style="margin:0 0 4px">La salle de bain en 3D</h3>
    <p style="margin:0 0 10px">Fais tourner la pièce, affiche les volumes, puis choisis un appareil et touche l'endroit où tu veux le poser (les ronds jaunes).</p>
    <div class="vue3d"></div>
    <div class="actions" style="margin-top:10px" data-g="vol">
      <button class="btn second" data-v="v0" aria-pressed="true">Volume 0</button>
      <button class="btn second" data-v="v1" aria-pressed="true">Volume 1</button>
      <button class="btn second" data-v="v2" aria-pressed="true">Volume 2</button>
    </div>
    <p style="font-weight:700;margin:14px 0 6px">1. Choisis un appareil</p>
    <div class="actions" style="margin-top:0" data-g="app">${APP.map(a => `<button class="btn second" data-a="${a.id}" aria-pressed="false">${a.nom}</button>`).join('')}</div>
    <p style="font-weight:700;margin:14px 0 6px">2. Touche un rond jaune, ou choisis ici</p>
    <div class="actions" style="margin-top:0" data-g="pos">${POS.map(p => `<button class="btn second" data-p="${p.id}">${p.nom}</button>`).join('')}</div>
    <div class="retour" aria-live="polite"></div>`;
  const boite = el.querySelector('.vue3d'), ret = el.querySelector('.retour');
  const { scene, surClic } = scene3d(boite, [4.4, 3.0, 4.2], [0, 1, 0]);
  // Pièce
  scene.add(boite3(4, .05, 2, mat('#c9c2b4'), 0.3, -0.025, 0.1));
  scene.add(boite3(4, 2.6, .05, mat('#e9edf2'), 0.3, 1.3, -0.8));
  scene.add(boite3(.05, 2.6, 2, mat('#dde3ea'), -1.7, 1.3, 0.1));
  // Baignoire 1,70 x 0,75
  const bain = new THREE.Group();
  const blanc = mat('#ffffff', { roughness: .3 });
  bain.add(boite3(1.7, .55, .06, blanc, 0, .275, .345), boite3(1.7, .55, .06, blanc, 0, .275, -.345), boite3(.06, .55, .75, blanc, .82, .275, 0), boite3(.06, .55, .75, blanc, -.82, .275, 0), boite3(1.7, .05, .75, blanc, 0, .03, 0));
  bain.position.set(-0.85, 0, -0.42);
  scene.add(bain);
  // Volumes (transparents)
  const vol = (c, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: .22, depthWrite: false })); m.position.set(x, y, z); return m; };
  const V = {
    v0: vol('#1f6fd6', 1.64, .5, .68, -0.85, .28, -0.42),
    v1: vol('#2a9d5c', 1.7, 2.25 - .55, .75, -0.85, .55 + (2.25 - .55) / 2, -0.42),
    v2: new THREE.Group()
  };
  V.v2.add(vol('#f2b705', .6, 2.25, .75, 0.3, 1.125, -0.42), vol('#f2b705', 2.3, 2.25, .6, -0.55, 1.125, 0.255));
  Object.values(V).forEach(v => scene.add(v));
  // Repères cliquables
  const marqueurs = POS.map(p => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(.09, 20, 16), mat('#f2b705', { emissive: '#7a5a00' }));
    m.position.set(...p.p); m.userData.id = p.id; scene.add(m); return m;
  });
  const poses = [];
  let choix = null;
  const poser = pid => {
    if (!choix) { ret.className = 'retour ko'; ret.textContent = "Choisis d'abord un appareil."; return; }
    const a = APP.find(x => x.id === choix), p = POS.find(x => x.id === pid);
    const bon = a.ok.includes(pid);
    const o = boite3(.16, .16, .05, mat(bon ? '#2a9d5c' : '#d64545'), ...p.p);
    o.position.z += .04; scene.add(o); poses.push(o);
    if (poses.length > 6) scene.remove(poses.shift());
    ret.className = 'retour ' + (bon ? 'ok' : 'ko');
    ret.innerHTML = bon ? `<b>Oui :</b> ${a.nom} est autorisé dans ${NOMV[pid]}.`
      : `<b>Non :</b> ${a.nom} est interdit dans ${NOMV[pid]}. Autorisé : ${a.ok.map(v => NOMV[v]).join(', ')}.`;
  };
  surClic(() => marqueurs, poser);
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.v) { const v = V[b.dataset.v]; v.visible = !v.visible; b.setAttribute('aria-pressed', v.visible); }
    if (b.dataset.a) { choix = b.dataset.a; el.querySelectorAll('[data-a]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
    if (b.dataset.p) poser(b.dataset.p);
  });
}

// ---------------------------------------------------------------------------
// Moteur asynchrone : vue éclatée et bornier étoile / triangle.
// ---------------------------------------------------------------------------
export function moteur(el) {
  el.innerHTML = `
    <h3 style="margin:0 0 4px">Le moteur asynchrone en 3D</h3>
    <p style="margin:0 0 10px">Sors le rotor du stator, puis change le couplage sur le bornier.</p>
    <div class="vue3d"></div>
    <p class="leg3d" aria-live="polite"></p>
    <label for="m-ecl" style="display:block;font-weight:600;margin-top:10px">Sortir le rotor</label>
    <input id="m-ecl" type="range" min="0" max="1" step="0.01" value="0" style="width:100%;accent-color:var(--jaune);height:32px">
    <div class="actions">
      <button class="btn second" data-c="etoile" aria-pressed="true">Couplage étoile</button>
      <button class="btn second" data-c="triangle" aria-pressed="false">Couplage triangle</button>
      <button class="btn" data-c="tourne">Faire tourner</button>
    </div>`;
  const boite = el.querySelector('.vue3d'), leg = el.querySelector('.leg3d');
  let ecart = 0, tourne = false, angle = 0;
  const rotor = new THREE.Group();
  const { scene } = scene3d(boite, [4.2, 3, 4.4], [0.6, 0.3, 0], reduit => {
    rotor.position.x = ecart * 3.2;
    if (tourne) { angle += reduit ? 0 : .12; rotor.rotation.x = angle; }
  });
  // Stator : carcasse à ailettes
  const gris = mat('#5f6b80', { metalness: .4 });
  const carc = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 2.2, 40, 1, true), mat('#4a6fa5', { metalness: .3, side: THREE.DoubleSide }));
  carc.rotation.z = Math.PI / 2; scene.add(carc);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; const f = boite3(2.1, .03, .18, gris, 0, Math.cos(a) * 1.04, Math.sin(a) * 1.04); f.rotation.x = -a; scene.add(f); }
  const flasque = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, .08, 40), gris); flasque.rotation.z = Math.PI / 2; flasque.position.x = -1.1; scene.add(flasque);
  // Enroulements visibles à l'intérieur
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const b = boite3(2.0, .14, .22, mat(['#b87333', '#c98b4a', '#a5612a'][i % 3], { metalness: .6 }), 0, Math.cos(a) * .82, Math.sin(a) * .82); b.rotation.x = -a; scene.add(b); }
  // Rotor à cage + arbre + ventilateur
  const cage = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, 1.9, 32), mat('#9aa3b3', { metalness: .6 })); cage.rotation.z = Math.PI / 2; rotor.add(cage);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; rotor.add(boite3(1.92, .06, .06, mat('#c8873a', { metalness: .7 }), 0, Math.cos(a) * .63, Math.sin(a) * .63)); }
  const arbre = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 3.4, 16), mat('#d0d4da', { metalness: .9, roughness: .2 })); arbre.rotation.z = Math.PI / 2; arbre.position.x = .4; rotor.add(arbre);
  for (let i = 0; i < 6; i++) { const p = boite3(.06, .5, .14, mat('#222'), -1.5, 0, 0); p.geometry.translate(0, .3, 0); p.rotation.x = (i / 6) * Math.PI * 2; rotor.add(p); }
  scene.add(rotor);
  // Boîte à bornes
  const bb = new THREE.Group(); bb.position.set(0.2, 1.18, 0);
  bb.add(boite3(.9, .22, .7, mat('#3a4558')));
  const laiton = mat('#c9a227', { metalness: .8, roughness: .3 });
  const B = {};
  [['U1', -.27, -.16], ['V1', 0, -.16], ['W1', .27, -.16], ['W2', -.27, .16], ['U2', 0, .16], ['V2', .27, .16]].forEach(([n, x, z]) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .12, 16), laiton); c.position.set(x, .16, z); bb.add(c); B[n] = [x, z];
    const c2 = document.createElement('canvas'); c2.width = 128; c2.height = 64; const g = c2.getContext('2d'); g.fillStyle = '#fff'; g.font = 'bold 44px system-ui'; g.textAlign = 'center'; g.fillText(n, 64, 48);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c2), depthTest: false })); s.scale.set(.28, .14, 1); s.position.set(x, .38, z); s.renderOrder = 9; bb.add(s);
  });
  const barrettes = new THREE.Group(); bb.add(barrettes);
  const cuivre = mat('#d9773b', { metalness: .8, roughness: .3 });
  const couplage = c => {
    barrettes.clear();
    if (c === 'etoile') barrettes.add(boite3(.66, .03, .08, cuivre, 0, .23, .16));
    else ['', '', ''].forEach((_, i) => barrettes.add(boite3(.08, .03, .4, cuivre, -.27 + i * .27, .23, 0)));
    leg.textContent = c === 'etoile'
      ? "Étoile : une barrette relie W2, U2 et V2. Chaque enroulement reçoit 230 V sur un réseau 400 V (plaque 230/400 V)."
      : "Triangle : trois barrettes relient U1-W2, V1-U2 et W1-V2. Chaque enroulement reçoit 400 V (plaque 400/690 V sur un réseau 400 V).";
    el.querySelectorAll('[data-c="etoile"],[data-c="triangle"]').forEach(x => x.setAttribute('aria-pressed', x.dataset.c === c));
  };
  scene.add(bb);
  couplage('etoile');
  el.querySelector('#m-ecl').addEventListener('input', e => { ecart = +e.target.value; });
  el.querySelector('.actions').addEventListener('click', e => {
    const c = e.target.closest('[data-c]')?.dataset.c; if (!c) return;
    if (c === 'tourne') { tourne = !tourne; e.target.textContent = tourne ? 'Arrêter' : 'Faire tourner'; }
    else couplage(c);
  });
}

// ---------------------------------------------------------------------------
// Tableau électrique en 3D : on touche un module pour savoir ce qu'il fait.
// ---------------------------------------------------------------------------
export function tableau3d(el) {
  const MODS = [
    [{ id: 'id1', nom: 'ID 40 A type A', l: 2, c: '#f4f4f0', txt: "Interrupteur différentiel 30 mA type A : il protège les personnes sur toute la rangée (plaque, lave-linge). Bouton test à essayer chaque mois." },
     { id: 'd1', nom: '32 A', txt: 'Disjoncteur 32 A : plaque de cuisson, câble 6 mm².' },
     { id: 'd2', nom: '20 A', txt: 'Disjoncteur 20 A : lave-linge, câble 2,5 mm², circuit dédié.' },
     { id: 'd3', nom: '20 A', txt: 'Disjoncteur 20 A : four, câble 2,5 mm², circuit dédié.' },
     { id: 'r1', vide: true }, { id: 'r1b', vide: true }],
    [{ id: 'id2', nom: 'ID 40 A type AC', l: 2, c: '#f4f4f0', txt: "Interrupteur différentiel 30 mA type AC : circuits ordinaires (éclairage, prises, chauffage)." },
     { id: 'd4', nom: '10 A', txt: 'Disjoncteur 10 A : éclairage, câble 1,5 mm², 8 points au maximum.' },
     { id: 'd5', nom: '16 A', txt: 'Disjoncteur 16 A : prises, câble 1,5 mm², 8 socles au maximum.' },
     { id: 'd6', nom: '20 A', txt: 'Disjoncteur 20 A : prises, câble 2,5 mm², 12 socles au maximum.' },
     { id: 'hc', nom: 'J/N', c: '#ffe7a8', txt: "Contacteur jour/nuit : il met le chauffe-eau en route pendant les heures creuses, sur ordre du compteur." },
     { id: 'd7', nom: '20 A', txt: 'Disjoncteur 20 A : chauffe-eau, piloté par le contacteur jour/nuit.' }],
  ];
  el.innerHTML = `
    <h3 style="margin:0 0 4px">Le tableau en 3D</h3>
    <p style="margin:0 0 10px">Fais tourner le coffret et touche un module pour savoir à quoi il sert. Les emplacements vides sont la réserve.</p>
    <div class="vue3d"></div>
    <div class="retour ok" aria-live="polite">Touche un module.</div>`;
  const boite = el.querySelector('.vue3d'), ret = el.querySelector('.retour');
  const { scene, surClic } = scene3d(boite, [0.9, 0.5, 4.3], [0, 0, 0]);
  scene.add(boite3(3.2, 2.2, .3, mat('#e8e6e1'), 0, 0, -.15));
  const objets = [];
  const etiq = (t) => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#14213d'; g.font = 'bold 30px system-ui'; g.textAlign = 'center'; g.fillText(t, 64, 42); return new THREE.CanvasTexture(c); };
  MODS.forEach((rang, r) => {
    const y = .5 - r * 1.0;
    scene.add(boite3(3, .08, .05, mat('#999', { metalness: .7 }), 0, y, .02));
    let x = -1.35;
    rang.forEach(m => {
      const w = .22 * (m.l || 1);
      if (!m.vide) {
        const g = new THREE.Group(); g.userData.id = m.id;
        const corps = boite3(w - .02, .75, .5, mat(m.c || '#ffffff'), 0, 0, .25);
        const manette = boite3(.08, .18, .1, mat(m.id.startsWith('id') ? '#1f6fd6' : '#2a9d5c'), 0, .1, .55);
        const face = new THREE.Mesh(new THREE.PlaneGeometry(w - .04, .14), new THREE.MeshBasicMaterial({ map: etiq(m.nom) }));
        face.position.set(0, -.2, .51);
        g.add(corps, manette, face); g.position.set(x + w / 2, y, 0);
        scene.add(g); objets.push(g);
      } else {
        const v = boite3(w - .02, .75, .02, mat('#cfcac0'), x + w / 2, y, .01); scene.add(v);
      }
      x += w;
    });
  });
  // Peigne d'alimentation
  scene.add(boite3(1.3, .05, .04, mat('#c8873a', { metalness: .7 }), -.55, .9, .3), boite3(1.3, .05, .04, mat('#c8873a', { metalness: .7 }), -.55, -.1, .3));
  surClic(() => objets, id => {
    const m = MODS.flat().find(x => x.id === id);
    objets.forEach(o => { o.children[0].material.emissive?.set(o.userData.id === id ? '#5a4500' : '#000000'); });
    ret.innerHTML = `<b>${m.nom}</b> · ${m.txt}`;
  });
}
