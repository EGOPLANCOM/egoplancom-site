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

  // 첨부 파일: 고른 파일을 목록으로 보여주고, 하나씩 지울 수 있어요. 다시 고르면 목록에 더해져요.
  {
    const fi = document.getElementById('f-file');
    if (fi && window.DataTransfer) {
      let kept = [];
      const ul = document.createElement('ul'); ul.className = 'flist'; ul.setAttribute('aria-label', '고른 첨부 파일');
      fi.closest('label').after(ul);
      const kb = n => n < 1048576 ? Math.max(1, Math.round(n / 1024)) + 'KB' : (n / 1048576).toFixed(1) + 'MB';
      const sync = () => {
        const dt = new DataTransfer(); kept.forEach(f => dt.items.add(f)); fi.files = dt.files;
        ul.innerHTML = kept.map((f, k) => '<li><span class="fn"></span><span class="fs">' + kb(f.size) + '</span><button type="button" data-k="' + k + '">삭제</button></li>').join('');
        ul.querySelectorAll('.fn').forEach((s, k) => { s.textContent = kept[k].name; s.title = kept[k].name; });
        ul.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-label', kept[k].name + ' 삭제'));
        ul.hidden = !kept.length;
      };
      fi.addEventListener('change', () => {
        [...fi.files].forEach(f => { if (!kept.some(x => x.name === f.name && x.size === f.size)) kept.push(f); });
        sync();
      });
      ul.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        kept.splice(+b.dataset.k, 1); sync();
        const nb = ul.querySelectorAll('button')[Math.min(+b.dataset.k, kept.length - 1)]; (nb || fi).focus();
      });
      fi.form && fi.form.addEventListener('reset', () => setTimeout(() => { kept = []; sync(); }));
      sync();
    }
  }

  // 문의 폼 → 구글 Apps Script(시트 기록 + 메일 알림 + 첨부파일 드라이브 저장)
  // 아래 주소가 비어 있으면 '아직 연결 전' 안내만 보여요.
  // 행사 지역: '기타 (직접 입력)'을 고르면 바로 아래에 직접 적는 칸이 나와요
  {
    const rs = document.getElementById('f-region'), re = document.getElementById('f-region-etc');
    if (rs && re) rs.addEventListener('change', () => { const on = rs.value === '기타 (직접 입력)'; re.hidden = !on; if (on) re.focus(); else re.value = ''; });
  }
  const FORM_ENDPOINT = '';
  const form = document.querySelector('.cform');
  if (form) form.addEventListener('submit', async e => {
    e.preventDefault();
    const done = form.querySelector('.done'), btn = form.querySelector('.send button');
    const say = (t, ok) => { done.style.display = 'block'; done.textContent = t; done.classList.toggle('ok', !!ok); };
    const fallback = ' 급하시면 02-2662-9218 또는 master@egoplancom.com으로 연락해 주세요.';
    if (!FORM_ENDPOINT) return say('문의 폼은 아직 메일과 연결되기 전이에요.' + fallback);
    const bad = [...form.querySelectorAll('[required]')].find(el => el.type === 'checkbox' ? !el.checked : !el.value.trim());
    if (bad) { say(bad.type === 'checkbox' ? '개인정보 수집·이용에 동의해 주세요.' : '* 표시된 칸을 모두 적어 주세요.'); bad.focus(); return; }
    const em = form.querySelector('[name=email]');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value.trim())) { say('이메일 주소를 확인해 주세요.'); em.focus(); return; }
    const list = [...(form.querySelector('[type=file]')?.files || [])];
    const MB = 1024 * 1024, total = list.reduce((n, f) => n + f.size, 0);
    if (list.length > 10) return say('첨부 파일은 10개까지 올릴 수 있어요.');
    if (total > 20 * MB) return say('첨부 파일은 모두 합쳐 20MB까지 올릴 수 있어요. 큰 파일은 문의 내용에 공유 링크로 적어 주세요.');
    const val = n => (form.querySelector('[name=' + n + ']')?.value || '').trim();
    const pick = n => { const v = val(n); return v === '선택해 주세요' ? '' : v; };
    btn.disabled = true; const label = btn.innerHTML; btn.innerHTML = '보내는 중…';
    say(list.length ? '첨부 파일을 올리는 중이에요. 잠시만 기다려 주세요.' : '보내는 중이에요.', false);
    try {
      const files = await Promise.all(list.map(f => new Promise((ok, no) => {
        const r = new FileReader();
        r.onload = () => ok({ name: f.name, type: f.type, data: String(r.result).split(',')[1] || '' });
        r.onerror = no; r.readAsDataURL(f);
      })));
      const body = { company: val('company'), name: val('name'), tel: val('tel'), email: val('email'), type: pick('type'), when: val('when'), region: pick('region') === '기타 (직접 입력)' ? (val('region_etc') || '기타') : pick('region'),
        budget: pick('budget'), msg: val('msg'), agree: form.querySelector('[name=agree]').checked, website: val('website'), files };
      const res = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
      const out = await res.json().catch(() => ({}));
      if (!out.ok) throw new Error(out.error || '');
      form.reset();
      say('문의가 접수됐어요. 확인 후 영업일 기준 1~2일 안에 연락드릴게요.', true);
    } catch (err) {
      say((err && err.message ? err.message + ' ' : '') + '문의를 보내지 못했어요. 잠시 후 다시 시도해 주세요.' + fallback);
    } finally { btn.disabled = false; btn.innerHTML = label; }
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

// 서브 상단 원: 원 안 빛 효과는 뺐어요
document.querySelectorAll('.ph .ring').forEach(ring => {
});
// 서브 상단 원: 마우스 빛 효과는 뺐어요
[].forEach(ring => {
  const g = document.createElement('span'); g.className = 'glare'; ring.appendChild(g);
  let tx = 50, ty = 38, x = 50, y = 38, raf = 0;
  const step = () => {
    x += (tx - x) * .12; y += (ty - y) * .12;
    ring.style.setProperty('--mx', x.toFixed(2) + '%'); ring.style.setProperty('--my', y.toFixed(2) + '%');
    raf = (Math.abs(tx - x) > .1 || Math.abs(ty - y) > .1) ? requestAnimationFrame(step) : 0;
  };
  ring.addEventListener('pointerenter', () => ring.classList.add('on'));
  ring.addEventListener('pointerleave', () => { ring.classList.remove('on'); tx = 50; ty = 38; if (!raf) raf = requestAnimationFrame(step); });
  ring.addEventListener('pointermove', e => {
    const r = ring.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width * 100; ty = (e.clientY - r.top) / r.height * 100;
    if (!raf) raf = requestAnimationFrame(step);
  });
});

// iOS 사파리에서 누르는 동안(:active) 효과가 보이도록 해요
document.addEventListener('touchstart', () => {}, { passive: true });
