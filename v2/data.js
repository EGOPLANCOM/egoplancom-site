// 관리자 모드(Pages CMS)에서 고친 내용을 화면에 그려요.
// data/portfolio.json(포트폴리오), data/company.json(숫자·연혁)을 읽어요. 못 읽으면 화면에 미리 적어 둔 내용이 그대로 보여요.
(() => {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CAT_ORDER = ['행사', '팝업스토어', '브랜드 체험', '컨퍼런스', '전시', '기타'];
  const get = u => fetch(u, { cache: 'no-cache' }).then(r => { if (!r.ok) throw r.status; return r.json(); });
  const meta = p => esc(p.client) + (p.date ? ' · ' + esc(p.date) : '');
  const card = (p, i, withCat) => '<a class="work rv in" href="project.html?p=' + (i + 1) + '"' + (withCat ? ' data-cat="' + esc(p.category) + '"' : '') + '>' +
    '<div class="tile">' + (p.cover ? '<img src="' + esc(p.cover) + '" alt="' + esc(p.name) + '" loading="lazy">' : '') + '</div>' +
    '<h3>' + esc(p.name) + '</h3><p>' + meta(p) + '</p><span class="tag">' + [p.category].concat(p.role || []).filter(Boolean).map(esc).join(' · ') + '</span></a>';

  // ── 포트폴리오 ──
  const grid = document.querySelector('.works');
  const detail = document.getElementById('pTitle');
  if (grid || detail) get('data/portfolio.json').then(all => {
    // 날짜 최신순으로 자동 정렬 (기간이면 끝나는 날 기준, 날짜가 없으면 맨 뒤)
    const key = d => {
      const m = String(d || '').match(/(\d{4})\.(\d{1,2})(?:\.(\d{1,2}))?(?:\s*[~–\-]\s*(?:(\d{4})\.)?(\d{1,2})(?:\.(\d{1,2}))?)?/);
      if (!m) return -1;
      const y = +(m[4] || m[1]), mo = +(m[5] || m[2]), da = +(m[6] || (m[5] ? 0 : m[3]) || 0);
      return y * 10000 + mo * 100 + da;
    };
    const isOn = p => p.show ? p.show !== '비공개' : p.published !== false;
    const isHome = p => p.show ? p.show === '홈+포트폴리오' : p.home !== false;
    const list = all.filter(isOn).map((p, i) => [p, i]).sort((a, b) => key(b[0].date) - key(a[0].date) || a[1] - b[1]).map(x => x[0]);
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
      const home = list.map((p, i) => [p, i]).filter(([p]) => isHome(p)).slice(0, 6);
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
      $('pDate').textContent = P.date || '-';
      $('pPlace').textContent = P.place || '-';
      $('pRole').innerHTML = (P.role || []).map(r => '<span>' + esc(r) + '</span>').join('');
      if (P.cover) { $('pHero').src = P.cover; $('pHero').alt = P.name; }
      // 사진 섹션: 관리자 화면에서 '노출'을 끄면 섹션째 숨기고, 켜 두면 사진을 올린 칸만 보여줘요
      const fig = (src, cap, full) => '<figure class="pd-fig rv in' + (full ? ' full' : '') + '"><div class="tile">' + img(src, P.name + (cap ? ' ' + cap : '')) + '</div>' + (cap ? '<figcaption>' + esc(cap) + '</figcaption>' : '') + '</figure>';
      const show = (id, on) => { const s = $(id); if (s) s.hidden = !on; };
      const pairs = [[P.render_angle1 || or3d, P.real_angle1], [P.render_angle2, P.real_angle2]].filter(([a, b]) => a && b);
      $('cmpList').innerHTML = pairs.map(([a, b], k) => '<figure class="cmp rv in" style="--x:50%"><div class="cmp-real">' + img(b, P.name + ' 현장 사진 ' + (k + 1)) + '</div><div class="cmp-3d">' + img(a, P.name + ' 3D 시안 ' + (k + 1)) + '</div><span class="cmp-tag l">3D</span><span class="cmp-tag r">REAL</span><span class="cmp-bar" aria-hidden="true"><i>⇆</i></span><input type="range" min="0" max="100" value="50" aria-label="각도 ' + (k + 1) + ': 3D 시안과 현장 사진 비교 — 좌우로 움직여 보세요"></figure>').join('');
      $('cmpList').querySelectorAll('.cmp input').forEach(r => { const f = r.closest('.cmp'), set = () => f.style.setProperty('--x', r.value + '%'); r.addEventListener('input', set); set(); });
      show('secCmp', P.show_compare !== false && pairs.length > 0);
      const renders = [[P.render_main || or3d, '전경'], [P.render_space, '주요 공간']].filter(([s]) => s);
      $('galRender').innerHTML = renders.map(([s, c], k) => fig(s, c, renders.length % 2 && k === renders.length - 1)).join('');
      show('sec3d', P.show_render !== false && renders.length > 0);
      const site = (P.site_photos || []).map(x => typeof x === 'string' ? { image: x } : x).filter(x => x && x.image);
      $('galSite').innerHTML = site.map((x, k) => fig(x.image, x.caption, site.length % 2 && k === site.length - 1)).join('');
      show('secSite', P.show_site !== false && site.length > 0);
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
