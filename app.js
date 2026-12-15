{
const vue = document.getElementById('vue');
const CLE = 'elec-progression-v1';
let programme = null;
const cache = {};

// --- Progression (sauvegardée sur l'appareil) ---
const lireProg = () => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; } };
const ecrireProg = p => { try { localStorage.setItem(CLE, JSON.stringify(p)); } catch {} };

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function charger(url) {
  if (cache[url]) return cache[url];
  const r = await fetch(url);
  if (!r.ok) throw new Error(r.status);
  return (cache[url] = await r.json());
}

const tousChapitres = () => programme.parties.flatMap(p => p.chapitres.map(c => ({ ...c, partie: p })));

// --- Accueil ---
async function accueil() {
  const prog = lireProg();
  const tous = tousChapitres();
  const faits = tous.filter(c => prog[c.id]?.reussi).length;
  const ok = Object.fromEntries(tous.map(c => [c.id, !!c.dispo]));
  vue.innerHTML = `
    <section class="intro">
      <h1>Apprends le métier d'électricien</h1>
      <p>Bâtiment et industriel, chapitre par chapitre : des schémas à câbler, des vues en 3D et un quiz pour valider chaque étape.</p>
      <div class="jauge"><i style="width:${Math.round(faits / tous.length * 100)}%"></i></div>
      <div class="jauge-txt">${faits} chapitre${faits > 1 ? 's' : ''} validé${faits > 1 ? 's' : ''} sur ${tous.length}</div>
    </section>
    ${programme.parties.map(p => `
      <section class="partie" style="--c:${esc(p.couleur)}">
        <h2>${esc(p.titre)}</h2>
        <p class="st">${esc(p.sousTitre)}</p>
        <div class="grille">
          ${p.chapitres.map(c => {
            const s = prog[c.id];
            const etat = s?.reussi ? `<div class="etat ok">Validé · ${s.score}/${s.total}</div>`
              : s ? `<div class="etat">Meilleur score ${s.score}/${s.total}</div>`
              : ok[c.id] ? '' : '<div class="etat">Bientôt disponible</div>';
            const tag = ok[c.id] ? `a href="#chap-${esc(c.id)}"` : 'div';
            return `<${tag} class="carte${ok[c.id] ? '' : ' bientot'}">
              <span class="num">${esc(c.id)}</span>
              <span><b>${esc(c.titre)}</b><small>${esc(c.objectif)}</small>${etat}</span>
            </${tag.split(' ')[0]}>`;
          }).join('')}
        </div>
      </section>`).join('')}`;
}

// --- Chapitre ---
async function chapitre(id) {
  const info = tousChapitres().find(c => c.id === id);
  let ch;
  try { ch = await charger(`data/chapitres/${id}.json`); }
  catch { vue.innerHTML = `<p>Ce chapitre n'est pas encore disponible.</p><a class="btn" href="#accueil">Retour</a>`; return; }
  const blocs = ch.cours.map((b, i) => {
    switch (b.type) {
      case 'titre': return `<h2>${esc(b.texte)}</h2>`;
      case 'formule': return `<div class="formule">${esc(b.texte)}</div>`;
      case 'astuce': return `<p class="astuce">${esc(b.texte)}</p>`;
      case 'image': return `<figure><img src="${esc(b.src)}" alt="${esc(b.alt || '')}" style="max-width:100%;border-radius:10px"><figcaption>${esc(b.legende || '')}</figcaption></figure>`;
      case 'liste': return `<ul>${b.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
      case 'symboles': return `<div class="grille-sym">${b.items.map(x => `<figure>${window.SYMBOLES?.[x.symbole] || ''}<figcaption>${esc(x.nom)}</figcaption></figure>`).join('')}</div>`;
      case 'activite': return `<div class="boite" data-activite="${esc(b.activite)}" data-bloc="${i}"></div>`;
      default: return `<p>${esc(b.texte)}</p>`;
    }
  }).join('');
  vue.innerHTML = `
    <article class="chap" style="--c:${esc(info?.partie.couleur || '#f2b705')}">
      <div class="fil"><a href="#accueil">Accueil</a> › ${esc(info?.partie.titre || '')}</div>
      <h1>${esc(ch.id)} · ${esc(ch.titre)}</h1>
      ${blocs}
      <div class="actions">
        ${ch.quiz?.length ? `<a class="btn" href="#quiz-${esc(id)}">Passer le quiz</a>` : ''}
        <a class="btn second" href="#accueil">Retour aux chapitres</a>
      </div>
    </article>`;
  vue.querySelectorAll('[data-activite]').forEach(el => {
    const f = window.ACTIVITES?.[el.dataset.activite];
    if (f) f(el, ch.cours[+el.dataset.bloc] || {}); else el.textContent = 'Activité à venir.';
  });
}

// --- Quiz ---
async function quiz(id) {
  const ch = await charger(`data/chapitres/${id}.json`);
  const qs = ch.quiz;
  let n = 0, score = 0;
  const afficher = () => {
    if (n >= qs.length) return fin();
    const q = qs[n];
    vue.innerHTML = `
      <div class="fil"><a href="#chap-${esc(id)}">${esc(ch.id)} · ${esc(ch.titre)}</a> › Quiz</div>
      <div class="boite">
        <div class="compteur">Question ${n + 1} sur ${qs.length}</div>
        <p class="q">${esc(q.question)}</p>
        <div class="choix">${q.choix.map((c, i) => `<button data-i="${i}">${esc(c)}</button>`).join('')}</div>
        <p class="explic" hidden></p>
        <div class="actions"><button class="btn" id="suivant" hidden>${n + 1 < qs.length ? 'Question suivante' : 'Voir mon score'}</button></div>
      </div>`;
    const boutons = [...vue.querySelectorAll('.choix button')];
    boutons.forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.i;
      if (i === q.bonne) score++;
      boutons.forEach(x => { x.disabled = true; });
      boutons[q.bonne].classList.add('bon');
      if (i !== q.bonne) b.classList.add('faux');
      const ex = vue.querySelector('.explic');
      ex.textContent = (i === q.bonne ? 'Bonne réponse. ' : 'Pas tout à fait. ') + (q.explication || '');
      ex.hidden = false;
      const s = vue.querySelector('#suivant');
      s.hidden = false; s.focus();
      s.addEventListener('click', () => { n++; afficher(); });
    }));
  };
  const fin = () => {
    const total = qs.length, reussi = score / total >= 0.8;
    const prog = lireProg();
    const avant = prog[id];
    if (!avant || score > avant.score) prog[id] = { score, total, reussi: reussi || !!avant?.reussi, date: Date.now() };
    else if (reussi) prog[id].reussi = true;
    ecrireProg(prog);
    vue.innerHTML = `
      <div class="boite" style="text-align:center">
        <div class="score">${score}/${total}</div>
        <p>${reussi ? 'Chapitre validé, bravo !' : 'Il faut 80 % de bonnes réponses pour valider. Relis le cours et retente ta chance.'}</p>
        <div class="actions" style="justify-content:center">
          <a class="btn" href="#accueil">Retour aux chapitres</a>
          <button class="btn second" id="refaire">Refaire le quiz</button>
        </div>
      </div>`;
    vue.querySelector('#refaire').addEventListener('click', () => quiz(id));
  };
  afficher();
}

// --- Navigation ---
async function router() {
  const h = location.hash.slice(1) || 'accueil';
  try {
    if (h.startsWith('chap-')) await chapitre(h.slice(5));
    else if (h.startsWith('quiz-')) await quiz(h.slice(5));
    else await accueil();
  } catch (e) {
    vue.innerHTML = `<p>Impossible de charger cette page${navigator.onLine ? '' : ' hors ligne'}.</p><a class="btn" href="#accueil">Retour</a>`;
  }
  window.scrollTo(0, 0);
  vue.focus({ preventScroll: true });
}

const majReseau = () => { document.getElementById('horsligne').hidden = navigator.onLine; };
addEventListener('online', majReseau);
addEventListener('offline', majReseau);
addEventListener('hashchange', router);

(async () => {
  majReseau();
  programme = await charger('data/chapitres.json');
  router();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
}
