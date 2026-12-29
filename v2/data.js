// 관리자 모드(Pages CMS)에서 고친 내용을 화면에 그려요.
// data/portfolio.json(포트폴리오), data/company.json(숫자·연혁)을 읽어요. 못 읽으면 화면에 미리 적어 둔 내용이 그대로 보여요.
(() => {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CAT_ORDER = ['행사', '팝업스토어', '브랜드 체험', '컨퍼런스', '전시', '기타'];
  const get = u => fetch(u, { cache: 'no-cache' }).then(r => { if (!r.ok) throw r.status; return r.json(); });
  const meta = p => esc(p.client) + (p.agency ? ' / ' + esc(p.agency) : '') + (p.date ? ' · ' + esc(p.date) : '');
  const card = (p, i, withCat) => '<a class="work rv in" href="project.html?p=' + (i + 1) + '"' + (withCat ? ' data-cat="' + esc(p.category) + '"' : '') + '>' +
    '<div class="tile">' + (p.cover ? '<img src="' + esc(p.cover) + '" alt="' + esc(p.name) + '" loading="lazy">' : '') + '</div>' +
    '<h3>' + esc(p.name) + '</h3><p>' + meta(p) + '</p><span class="tag">' + [p.category].concat(p.role || []).filter(Boolean).map(esc).join(' · ') + '</span></a>';

  // ── 포트폴리오 ──
  const grid = document.querySelector('.works');
  const detail = document.getElementById('pTitle');
  if (grid || detail) get('data/portfolio.json').then(all => {
    const list = all.filter(p => p.published !== false);
    if (grid && document.querySelector('.filters')) {               // 포트폴리오 목록
      grid.innerHTML = list.map((p, i) => card(p, i, true)).join('');
      const cats = CAT_ORDER.filter(c => list.some(p => p.category === c)).concat([...new Set(list.map(p => p.category))].filter(c => c && !CAT_ORDER.includes(c)));
      const fb = document.querySelector('.filters');
      fb.innerHTML = ['전체'].concat(cats).map(c => '<button type="button" data-cat="' + esc(c) + '" aria-pressed="' + (c === '전체') + '">' + esc(c) + '</button>').join('');
      fb.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        fb.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
        let shown = 0;
        grid.querySelectorAll('.work').forEach(w => { const on = b.dataset.cat === '전체' || w.dataset.cat === b.dataset.cat; w.classList.toggle('hide', !on); if (on) shown++; });
        const empty = document.querySelector('.empty'); if (empty) empty.style.display = shown ? 'none' : 'block';
      });
    } else if (grid) {                                                 // 홈: '홈 노출' 체크한 것 중 앞에서 6개
      const home = list.map((p, i) => [p, i]).filter(([p]) => p.home !== false).slice(0, 6);
      if (home.length) grid.innerHTML = home.map(([p, i]) => card(p, i, false)).join('');
    }
    if (detail && list.length) {                                       // 상세 화면
      const n = list.length, i = Math.min(Math.max(parseInt(new URLSearchParams(location.search).get('p')) || 1, 1), n) - 1, P = list[i];
      const $ = id => document.getElementById(id);
      const img = (src, alt) => '<img src="' + esc(src) + '" alt="' + esc(alt) + '" loading="lazy">';
      const slot = (t, cls) => '<div class="ph-slot' + (cls ? ' ' + cls : '') + '">' + t + '</div>';
      const or3d = P.cover_is_3d ? P.cover : '';
      document.title = P.name + ' | 이고플랜컴';
      $('pCat').textContent = P.category || '';
      $('pTitle').innerHTML = esc(P.title_en || P.name).replace(/\n/g, '<br>') + '<em>.</em>';
      $('pName').textContent = P.name;
      $('pClient').textContent = P.client || '-';
      $('pAgency').textContent = P.agency || '-';
      $('pDate').textContent = P.date || '-';
      $('pPlace').textContent = P.place || '-';
      $('pRole').innerHTML = (P.role || []).map(r => '<span>' + esc(r) + '</span>').join('');
      if (P.cover) { $('pHero').src = P.cover; $('pHero').alt = P.name; }
      const cm = document.querySelectorAll('.cmp');
      const fillCmp = (f, r3, real, k) => { if (!f) return;
        f.querySelector('.cmp-3d').innerHTML = r3 ? img(r3, P.name + ' 3D 시안 ' + k) : slot('3D 시안 — 각도 ' + k, k === 2 ? 'alt3d' : '');
        f.querySelector('.cmp-real').innerHTML = real ? img(real, P.name + ' 현장 사진 ' + k) : slot('현장 사진 — 3D와 같은 각도 ' + k); };
      fillCmp(cm[0], P.render_angle1 || or3d, P.real_angle1, 1);
      fillCmp(cm[1], P.render_angle2, P.real_angle2, 2);
      const figs = document.querySelectorAll('.pd-fig');                 // 0 전경, 1 주요 공간, 2·3 디테일, 4 사람
      const put = (k, src, label, cls) => { const f = figs[k]; if (!f) return; const box = f.firstElementChild;
        const el = document.createElement('div'); el.innerHTML = src ? '<div class="tile' + (cls ? ' ' + cls : '') + '">' + img(src, P.name + ' ' + label) + '</div>' : slot(label, cls); box.replaceWith(el.firstElementChild); };
      put(0, P.render_main || or3d, '전경 3D');
      put(1, P.render_space, '주요 공간 3D');
      const d = P.details || [];
      put(2, d[0], '디테일 사진 1'); put(3, d[1], '디테일 사진 2');
      put(4, P.people, '사람이 있는 현장 사진', 'people');
      $('pPrev').href = 'project.html?p=' + ((i - 1 + n) % n + 1);
      $('pNext').href = 'project.html?p=' + ((i + 1) % n + 1);
    }
  }).catch(() => {});

  // ── 숫자·연혁 ──
  const nums = document.querySelectorAll('.num b[data-count]'), hist = document.querySelector('.hist');
  if (nums.length || hist) get('data/company.json').then(c => {
    [c.years, c.projects, c.clients].forEach((v, k) => { const b = nums[k]; if (!b || v == null) return;
      const started = b.dataset.count !== String(v) && b.firstChild && b.firstChild.nodeType === 3 && b.firstChild.nodeValue !== '0';
      b.dataset.count = v; if (started) b.innerHTML = esc(v) + '<small>+</small>'; });
    if (hist && Array.isArray(c.history) && c.history.length) hist.innerHTML = c.history.map(h => '<div><b>' + esc(h.year) + '</b><span>' + esc(h.text) + '</span></div>').join('');
  }).catch(() => {});
})();
