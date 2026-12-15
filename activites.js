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
