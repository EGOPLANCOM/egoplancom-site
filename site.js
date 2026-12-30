// 이고플랜컴 서브 화면 공통 동작 (홈과 같은 움직임)
{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 제목을 단어로 나눠서, 스크롤하면 회색 → 흰색으로 채워져요
  document.querySelectorAll('.words').forEach(el => {
    el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i).map(line => line.trim().split(/\s+/).filter(Boolean).map(w => '<span>' + w + '</span>').join(' ')).join('<br>');
  });
  function fillWords() {
    document.querySelectorAll('.words').forEach(el => {
      const r = el.getBoundingClientRect(), vh = innerHeight;
      const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (vh * .35)));
      const ws = el.querySelectorAll('span'), n = Math.round(p * ws.length);
      ws.forEach((w, i) => w.classList.toggle('on', reduce || i < n));
    });
  }

  // 숫자가 0부터 올라가요
  function count(b) {
    const to = +b.dataset.count, sm = b.querySelector('small').outerHTML, t0 = performance.now();
    if (reduce) { b.innerHTML = to + sm; return; }
    const step = t => { const k = Math.min(1, (t - t0) / 1400); b.innerHTML = Math.round(to * (1 - Math.pow(1 - k, 3))) + sm; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  // 스크롤하면 흐릿했다가 선명해지며 올라와요
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; io.unobserve(el);
    const sibs = [...el.parentElement.children].filter(c => c.classList.contains('rv'));
    setTimeout(() => el.classList.add('in'), Math.min(Math.max(sibs.indexOf(el), 0), 6) * 90);
    el.querySelectorAll('[data-count]').forEach(count);
  }), { threshold: .12 });
  document.querySelectorAll('.rv').forEach(el => io.observe(el));

  // 상단바: 내리면 작아지고, 올리면 다시 펼쳐져요
  const nav = document.getElementById('nav');
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (nav) nav.classList.toggle('small', y > 200 && y > lastY);
    lastY = y;
    fillWords();
  }, { passive: true });
  fillWords();

  // 휴대폰: 상단바 오른쪽 메뉴 버튼을 누르면 메뉴가 아래로 펼쳐져요
  {
    const nv = document.getElementById('nav'), menu = nv && nv.querySelector('ul');
    if (menu) {
      menu.id = 'navMenu';
      const tg = document.createElement('button');
      tg.type = 'button'; tg.className = 'mtog'; tg.setAttribute('aria-controls', 'navMenu'); tg.innerHTML = '<span></span><span></span><span></span>';
      const set = o => { nv.classList.toggle('open', o); tg.setAttribute('aria-expanded', o); tg.setAttribute('aria-label', o ? '메뉴 닫기' : '메뉴 열기'); };
      set(false); nv.appendChild(tg);
      tg.addEventListener('click', () => set(!nv.classList.contains('open')));
      menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
      document.addEventListener('click', e => { if (!nv.contains(e.target)) set(false); });
      addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    }
  }

  // 포트폴리오: 분류 버튼을 누르면 그 분류만 보여요
  const fb = document.querySelectorAll('.filters button');
  fb.forEach(b => b.addEventListener('click', () => {
    const pick = b.dataset.cat;
    fb.forEach(x => x.setAttribute('aria-pressed', x === b));
    let shown = 0;
    document.querySelectorAll('.work[data-cat]').forEach(w => {
      const on = pick === '전체' || w.dataset.cat === pick;
      w.classList.toggle('hide', !on); if (on) { shown++; w.classList.add('in'); }
    });
    const empty = document.querySelector('.empty');
    if (empty) empty.style.display = shown ? 'none' : 'block';
  }));

  // 문의 폼: 아직 메일 연결 전이라, 보내기를 누르면 안내만 보여요
  const form = document.querySelector('.cform');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const done = form.querySelector('.done');
    done.style.display = 'block';
    done.textContent = '문의 폼은 아직 메일과 연결되기 전이에요. 02-2662-9218 또는 master@egoplancom.com으로 연락해 주세요.';
  });
}

// 문의 버튼 가루 효과 (홈과 같아요)
document.querySelectorAll('.orbtn.dust').forEach(btn => {
  const cv = btn.querySelector('canvas'); if (!cv) return;
  const cx = cv.getContext('2d'), PAD = 48, N = 1100;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W, H, d, P = [], mx = -999, my = -999, hover = 0, hv = 0, burst = 0, vis = true, raf = 0;
  const g = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  function edge(s) {
    const r = H / 2, st = W - H, L = 2 * st + 2 * Math.PI * r; s = ((s % L) + L) % L;
    if (s < st) return [r + s, 0, 0, -1];
    s -= st; if (s < Math.PI * r) { const a = -Math.PI / 2 + s / r; return [W - r + Math.cos(a) * r, r + Math.sin(a) * r, Math.cos(a), Math.sin(a)]; }
    s -= Math.PI * r; if (s < st) return [W - r - s, H, 0, 1];
    s -= st; const a = Math.PI / 2 + s / r; return [r + Math.cos(a) * r, r + Math.sin(a) * r, Math.cos(a), Math.sin(a)];
  }
  function setup() {
    W = btn.offsetWidth; H = btn.offsetHeight; d = Math.min(devicePixelRatio || 1, 2);
    cv.width = (W + PAD * 2) * d; cv.height = (H + PAD * 2) * d;
    const L = 2 * (W - H) + Math.PI * H;
    P = Array.from({ length: N }, () => {
      const e = edge(Math.random() * L), far = Math.random() < .28;
      const off = far ? Math.abs(g()) * 13 + 2 : g() * 1.6;
      const hx = e[0] + e[2] * off + PAD, hy = e[1] + e[3] * off + PAD;
      return { hx, hy, x: hx, y: hy, vx: 0, vy: 0, nx: e[2], ny: e[3], far, s: Math.random() * 1.1 + .5, ph: Math.random() * 6.28, sp: .6 + Math.random() * 1.6, a: far ? .25 + Math.random() * .5 : .55 + Math.random() * .45 };
    });
  }
  function frame(ms) {
    raf = 0; if (!vis) return;
    const t = ms / 1000; hv += (hover - hv) * .08; burst *= .9;
    cx.setTransform(d, 0, 0, d, 0, 0); cx.clearRect(0, 0, W + PAD * 2, H + PAD * 2);
    cx.globalCompositeOperation = 'lighter';
    cx.lineWidth = 1; cx.strokeStyle = 'rgba(160,150,255,' + (.28 + .2 * hv) + ')'; cx.shadowColor = 'rgba(125,110,255,.95)'; cx.shadowBlur = 10;
    cx.beginPath(); cx.roundRect ? cx.roundRect(PAD, PAD, W, H, H / 2) : cx.rect(PAD, PAD, W, H); cx.stroke(); cx.shadowBlur = 0;
    for (const p of P) {
      const wob = reduce ? 0 : Math.sin(t * p.sp + p.ph);
      const spread = (p.far ? 4 + 10 * hv : .6 + 1.2 * hv) * wob + burst * (p.far ? 26 : 10) * (.5 + Math.abs(wob));
      const tx = p.hx + p.nx * spread, ty = p.hy + p.ny * spread;
      const dx = p.x - mx, dy = p.y - my, dd = dx * dx + dy * dy;
      if (dd < 2200) { const f = (2200 - dd) / 2200 * 2.4, l = Math.sqrt(dd) || 1; p.vx += dx / l * f; p.vy += dy / l * f; }
      p.vx += (tx - p.x) * .06; p.vy += (ty - p.y) * .06; p.vx *= .82; p.vy *= .82; p.x += p.vx; p.y += p.vy;
      const tw = .55 + .45 * Math.sin(t * 3 * p.sp + p.ph * 2);
      cx.fillStyle = 'rgba(185,175,255,' + (p.a * tw * (.75 + .35 * hv)).toFixed(3) + ')';
      cx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
    }
    cx.globalCompositeOperation = 'source-over';
    if (!reduce) raf = requestAnimationFrame(frame);
  }
  const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
  btn.addEventListener('pointerenter', () => { hover = 1; go(); });
  btn.addEventListener('pointerleave', () => { hover = 0; mx = my = -999; });
  btn.addEventListener('pointermove', e => { const r = btn.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * W + PAD; my = (e.clientY - r.top) / r.height * H + PAD; });
  btn.addEventListener('pointerdown', () => { burst = 1; go(); });
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) go(); }).observe(btn);
  addEventListener('resize', () => { setup(); go(); });
  setup(); go();
});
