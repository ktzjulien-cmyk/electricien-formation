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
