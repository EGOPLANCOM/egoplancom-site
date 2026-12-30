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
