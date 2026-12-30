// 메인 원: 우리가 진행한 행사 사진을 붙여 만든 둥근 구
// 사진은 관리자 모드의 포트폴리오(data/portfolio.json)에서 '비공개'가 아닌 프로젝트 사진을 자동으로 가져와요.
// 끌어서 돌려 볼 수 있어요. (사진을 눌러도 다른 화면으로 넘어가지 않아요)
(() => {
  const canvas = document.getElementById('photos') || document.getElementById('orb');
  const heroEl = document.getElementById('top');
  if (!canvas || !heroEl) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true });
  if (!gl) return;

  const ROWS = 12;                 // 위아래 줄 수
  const TW = 512, TH = 384, AC = 4, AR = 5;   // 사진 한 장 크기, 모음판 칸 수(최대 20장)

  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `
precision highp float;
uniform vec2 uCen; uniform float uSc; uniform mat3 uRot; uniform sampler2D uTex;
uniform float uK; uniform vec2 uHov; uniform float uFade; uniform vec3 uPop;
const float PI=3.14159265; const float R=${ROWS}.;
// 구 위 한 점이 어느 칸(줄, 칸)의 사진인지 찾아서 색을 돌려줘요. a: 사진 안쪽 정도
vec4 cardAt(float row,float col,vec2 p,float w,float h,float aa){
  float g=.022; vec2 hs=vec2(w*.5-g,h*.5-g); float rad=.028;
  vec2 d=abs(p)-hs+rad; float sd=length(max(d,0.))+min(max(d.x,d.y),0.)-rad;
  float m=1.-smoothstep(-aa,aa,sd);
  if(m<=0.) return vec4(0.);
  // 어떤 사진을, 어느 부분으로 보여줄지 (칸마다 조금씩 다르게 잘라서 반복이 덜 보여요)
  float k=mod(row*7.+col*3.,uK);
  float var=mod(row*5.+col*11.,7.)/6.;
  vec2 cu=p/(2.*hs)+.5;
  float asp=hs.x/hs.y, ta=${TW / TH};
  vec2 fit=asp>ta?vec2(1.,ta/asp):vec2(asp/ta,1.);
  float zm=1.+var*.45; fit/=zm;
  vec2 off=(vec2(fract(var*3.7),fract(var*5.3))-.5)*(1.-fit);
  vec2 iu=clamp(.5+off+(cu-.5)*fit,.01,.99);
  vec2 cell=vec2(mod(k,${AC}.),floor(k/${AC}.));
  vec2 uv=(cell*vec2(${TW}.,${TH}.)+vec2(iu.x,1.-iu.y)*vec2(${TW}.,${TH}.))/vec2(2048.);
  vec3 c=texture2D(uTex,uv).rgb;
  if(row==uHov.x&&col==uHov.y) c=c*1.12+.05;
  return vec4(c,m);
}
vec4 card(vec3 q,float aa){
  float lat=asin(clamp(q.y,-1.,1.));
  float fr=(lat+PI*.5)/PI*R; float row=floor(fr);
  if(row<1.||row>R-2.) return vec4(0.);
  float lc=(row+.5)/R*PI-PI*.5;
  float h=PI/R; float cols=max(3.,floor(2.*PI*cos(lc)/(h*1.32)));
  float lon=atan(q.x,q.z)+PI+row*.73;
  float fc=lon/(2.*PI)*cols; float col=mod(floor(fc),cols);
  float w=2.*PI*cos(lat)/cols;
  vec2 p=vec2((fract(fc)-.5)*w,(fract(fr)-.5)*h);
  return cardAt(row,col,p,w,h,aa);
}
void main(){
  vec2 uv=(gl_FragCoord.xy-uCen)/uSc;
  vec3 ro=vec3(0.,0.,3.2), rd=normalize(vec3(uv,-3.04));
  float b=dot(ro,rd), c=dot(ro,ro)-1., h=b*b-c;
  if(h<0.){ gl_FragColor=vec4(0.); return; }
  h=sqrt(h);
  vec3 pf=ro+rd*(-b-h), pb=ro+rd*(-b+h);
  float facing=max(dot(pf,-rd),0.);
  float aa=1./uSc/max(facing,.12);
  vec4 f=card(uRot*pf,aa);
  vec4 bk=card(uRot*pb,1.6/uSc);
  vec3 col=bk.rgb*.08*bk.a;
  float al=bk.a*.4;
  float sh=mix(.28,1.,smoothstep(0.,.55,facing));
  col=mix(col,f.rgb*sh,f.a); al=mix(al,1.,f.a);
  // 마우스를 올린 사진: 구 밖으로 살짝 떠오르며 커지고, 아래에 그림자가 져요
  if(uPop.z>.001){
    float pa=uPop.z, Rp=1.+.08*pa;
    float h2=b*b-(dot(ro,ro)-Rp*Rp);
    if(h2>0.){
      vec3 pp=ro+rd*(-b-sqrt(h2)); vec3 q=uRot*(pp/Rp);
      float pr=uPop.x, pc=uPop.y;
      float lc=(pr+.5)/R*PI-PI*.5, hh=PI/R, cols=max(3.,floor(2.*PI*cos(lc)/(hh*1.32)));
      float lat=asin(clamp(q.y,-1.,1.));
      float lon=atan(q.x,q.z)+PI+pr*.73;
      float dl=mod(lon-(pc+.5)/cols*2.*PI+PI,2.*PI)-PI;
      float zm=1.+.26*pa;
      vec2 p=vec2(dl*cos(lc),lat-lc)/zm;
      float w=2.*PI*cos(lc)/cols;
      vec2 hs=vec2(w*.5-.022,hh*.5-.022);
      vec2 dd=abs(p)-hs+.028; float sd=length(max(dd,0.))+min(max(dd.x,dd.y),0.)-.028;
      float shd=(1.-smoothstep(-.01,.1,sd))*.6*pa;
      vec4 c4=cardAt(pr,pc,p,w,hh,aa/zm);
      float pf=max(dot(normalize(pp),-rd),0.);
      vec3 c3=c4.rgb*(1.04+.08*pa)*mix(.45,1.,smoothstep(0.,.5,pf));
      col=mix(col*(1.-shd),c3,c4.a); al=max(al,max(c4.a,shd));
    }
  }
  // 가장자리 은은한 빛 테
  float rim=pow(1.-facing,6.)*.25; col+=vec3(rim); al=max(al,rim);
  gl_FragColor=vec4(col*uFade,al*uFade);
}`;
  function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; } return s; }
  const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return;
  const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n);
  const uCen = U('uCen'), uSc = U('uSc'), uRot = U('uRot'), uK = U('uK'), uHov = U('uHov'), uFade = U('uFade'), uPop = U('uPop');

  // ── 사진 모으기 ──
  const FALLBACK = ['images/project01.jpg', 'images/project02.jpg', 'images/project03.jpg', 'images/project04.jpg', 'images/project05.jpg', 'images/project06.jpg'].map(src => ({ src, p: 0 }));
  const dkey = d => { const m = String(d || '').match(/(\d{4})\.(\d{1,2})(?:\.(\d{1,2}))?(?:\s*[~–\-]\s*(?:(\d{4})\.)?(\d{1,2})(?:\.(\d{1,2}))?)?/); if (!m) return -1; return +(m[4] || m[1]) * 10000 + +(m[5] || m[2]) * 100 + +(m[6] || (m[5] ? 0 : m[3]) || 0); };
  function collect(all) {
    const isOn = p => p.show ? p.show !== '비공개' : p.published !== false;
    const list = all.filter(isOn).map((p, i) => [p, i]).sort((a, b) => dkey(b[0].date) - dkey(a[0].date) || a[1] - b[1]).map(x => x[0]);
    const out = [], seen = new Set();
    const add = (src, i) => { if (src && !seen.has(src)) { seen.add(src); out.push({ src, p: i + 1 }); } };
    list.forEach((p, i) => add(p.cover, i));       // 대표 사진 먼저
    list.forEach((p, i) => { [p.real_angle1, p.real_angle2].forEach(s => add(s, i)); (p.site_photos || []).forEach(s => add(s && s.image, i)); });
    return out.slice(0, AC * AR);
  }
  let photos = [], K = 1, ready = false;
  const tex = gl.createTexture();
  function build(items) {
    return Promise.all(items.map(it => new Promise(res => { const im = new Image(); im.onload = () => res([it, im]); im.onerror = () => res(null); im.src = it.src; }))).then(rs => {
      rs = rs.filter(Boolean); if (!rs.length) return;
      const cv = document.createElement('canvas'); cv.width = cv.height = 2048;
      const cx = cv.getContext('2d'); cx.fillStyle = '#111'; cx.fillRect(0, 0, 2048, 2048);
      rs.forEach(([, im], k) => {
        const x = (k % AC) * TW, y = Math.floor(k / AC) * TH;
        const s = Math.max(TW / im.naturalWidth, TH / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
        cx.save(); cx.beginPath(); cx.rect(x, y, TW, TH); cx.clip(); cx.drawImage(im, x + (TW - w) / 2, y + (TH - h) / 2, w, h); cx.restore();
      });
      photos = rs.map(r => r[0]); K = photos.length;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      ready = true; t1 = null;
    });
  }
  fetch('data/portfolio.json', { cache: 'no-cache' }).then(r => r.json()).then(collect).then(l => build(l.length ? l : FALLBACK)).catch(() => build(FALLBACK));

  // ── 크기·위치 ──
  let dpr = 1, cxp = 0, cyp = 0, rad = 1;
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const narrow = w < 860;
    rad = narrow ? Math.min(w * .4, h * .21) : Math.min(h * .26, w * .2);
    cxp = w / 2; cyp = h * (narrow ? .42 : .44);
    // 글자와 겹치지 않게: 넓은 화면은 왼쪽 제목과 오른쪽 문구 사이, 좁은 화면은 제목과 ONE IDEA 사이에 원을 맞춰요
    const cr = canvas.getBoundingClientRect(), GAP = 28;
    const h1 = heroEl.querySelector('h1'), side = heroEl.querySelector('.side'), one = heroEl.querySelector('.oneidea');
    if (!narrow && h1 && side) {
      const a = h1.getBoundingClientRect().right - cr.left, b = side.getBoundingClientRect().left - cr.left;
      if (b > a) { cxp = (a + b) / 2; rad = Math.min(rad, (b - a) / 2 - GAP); }
    }
    if (narrow && h1 && one) {
      const a = h1.getBoundingClientRect().bottom - cr.top, b = one.getBoundingClientRect().top - cr.top;
      if (b > a) { cyp = (a + b) / 2; rad = Math.min(rad, (b - a) / 2 - GAP * .6); }
    }
    rad = Math.max(rad, 110);
    if (one) one.style.left = narrow ? '' : cxp + 'px';   // ONE IDEA 문구도 원 가운데에 맞춰요
  }
  addEventListener('resize', size); size();
  if (document.fonts) document.fonts.ready.then(size);
  setTimeout(size, 1500);

  // ── 회전: 천천히 돌고, 마우스로 끌면 따라 돌아요 ──
  let yaw = 0, pitch = -.22, vy = 0, drag = null, mx = 0, my = 0, moved = 0;
  function rotM() {   // 화면 → 구 안쪽 좌표
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch + my * .25), sp = Math.sin(pitch + my * .25);
    // q = Ry(yaw) * Rx(pitch) * p  (열 우선 배열)
    return [cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy];
  }
  let shown = 0;
  function pick(clientX, clientY) {   // 화면 위치 → [줄, 칸, 사진 번호]
    if (shown < .9) return null;
    const r = canvas.getBoundingClientRect();
    const u = (clientX - r.left - cxp) / rad, v = -(clientY - r.top - cyp) / rad;
    const L = Math.hypot(u, v, 3.04), rd = [u / L, v / L, -3.04 / L];
    const b = 3.2 * rd[2], h = b * b - (3.2 * 3.2 - 1); if (h < 0) return null;
    const t = -b - Math.sqrt(h), p = [rd[0] * t, rd[1] * t, 3.2 + rd[2] * t];
    const m = rotM();
    const q = [m[0] * p[0] + m[3] * p[1] + m[6] * p[2], m[1] * p[0] + m[4] * p[1] + m[7] * p[2], m[2] * p[0] + m[5] * p[1] + m[8] * p[2]];
    const lat = Math.asin(Math.max(-1, Math.min(1, q[1]))), fr = (lat + Math.PI / 2) / Math.PI * ROWS, row = Math.floor(fr);
    if (row < 1 || row > ROWS - 2) return null;
    const lc = (row + .5) / ROWS * Math.PI - Math.PI / 2, hh = Math.PI / ROWS;
    const cols = Math.max(3, Math.floor(2 * Math.PI * Math.cos(lc) / (hh * 1.32)));
    const lon = Math.atan2(q[0], q[2]) + Math.PI + row * .73, fc = lon / (2 * Math.PI) * cols;
    const col = ((Math.floor(fc) % cols) + cols) % cols;
    return [row, col, (row * 7 + col * 3) % K];
  }
  let hov = [-1, -1];
  heroEl.addEventListener('pointermove', e => {
    mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5;
    if (drag) { const dx = e.clientX - drag.x; drag.x = e.clientX; moved += Math.abs(dx); yaw -= dx * .005; vy = -dx * .005; return; }
    const k = ready && e.target === canvas ? pick(e.clientX, e.clientY) : null;
    hov = k ? [k[0], k[1]] : [-1, -1];
    canvas.style.cursor = k ? 'grab' : '';
  });
  canvas.addEventListener('pointerleave', e => { if (!drag && e.pointerType !== 'touch') hov = [-1, -1]; });
  canvas.addEventListener('pointerdown', e => { if (!pick(e.clientX, e.clientY)) return; hov = [-1, -1]; drag = { x: e.clientX }; moved = 0; canvas.setPointerCapture(e.pointerId); });
  let tapT = 0;
  canvas.addEventListener('pointerup', e => {
    if (!drag) return; drag = null;
    // 휴대폰: 사진을 톡 누르면(끌지 않고) 그 사진이 떠오르며 커졌다가 잠시 뒤 제자리로 돌아가요
    if (e.pointerType === 'touch' && moved < 8) {
      const k = pick(e.clientX, e.clientY);
      if (k) { hov = [k[0], k[1]]; clearTimeout(tapT); tapT = setTimeout(() => { hov = [-1, -1]; }, 2200); }
    }
  });
  canvas.addEventListener('pointercancel', () => { drag = null; });
  canvas.style.touchAction = 'pan-y';
  let visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(canvas);
  let last = performance.now(), t1 = null;
  let popR = -1, popC = -1, popA = 0;   // 떠오른 사진 (줄, 칸, 정도)
  const oneEl = heroEl.querySelector('.oneidea');
  function frame(ms) {
    const dt = Math.min(.05, (ms - last) / 1000); last = ms;
    if (!drag) { vy *= .95; yaw += (reduce ? 0 : .12 * dt) + vy; }
    let fade = 0;
    const o = window.__orbScreen;
    if (o && oneEl && innerWidth >= 860) { const L = Math.round(o.x) + 'px'; if (oneEl.style.left !== L) oneEl.style.left = L; }   // ONE IDEA 문구를 원 가운데 아래에 맞춰요
    if (o) {   // 3D 원이 먼저 떨어져 자리 잡으면, 그 안 가운데에서 사진 구가 자라나 원을 채워요
      cxp = o.x; cyp = o.y; rad = o.r * .86;
      if (ready && o.landed) { if (t1 === null) t1 = ms + 500; fade = reduce ? 1 : Math.max(0, Math.min(1, (ms - t1) / 1800)); }
    } else if (ready && heroEl.classList.contains('on')) { if (t1 === null) t1 = ms; fade = reduce ? 1 : Math.min(1, (ms - t1) / 1200); }
    const e = 1 - Math.pow(1 - fade, 3);
    shown = e;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (ready) {
      gl.uniform2f(uCen, cxp * dpr, canvas.height - cyp * dpr);
      gl.uniform1f(uSc, rad * dpr * (o ? Math.max(.02, e) : .82 + .18 * e));
      gl.uniformMatrix3fv(uRot, false, rotM());
      { const on = hov[0] >= 0 && !drag;
        if (on && (hov[0] !== popR || hov[1] !== popC) && popA < .03) { popR = hov[0]; popC = hov[1]; }
        const tg = on && hov[0] === popR && hov[1] === popC ? 1 : 0;
        popA += (tg - popA) * (reduce ? 1 : Math.min(1, dt * (tg ? 9 : 14)));
        gl.uniform3f(uPop, popR, popC, popA); }
      gl.uniform1f(uK, K); gl.uniform2f(uHov, hov[0], hov[1]); gl.uniform1f(uFade, o ? Math.min(1, e * 2.5) : e);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    requestAnimationFrame(loop);
  }
  function loop(ms) { if (visible && !document.hidden) frame(ms); else { last = ms; requestAnimationFrame(loop); } }
  requestAnimationFrame(frame);
})();
