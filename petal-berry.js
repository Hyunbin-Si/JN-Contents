/* 베리굿 축하 꽃잎 판 — #pb-back · #pb-front 에 꽃잎을 만들어 넣는다 (무대 1920×1080 기준) */
(function () {
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function px(n) { return n.toFixed(0) + 'px'; }
  function deg(n) { return n.toFixed(0) + 'deg'; }

  var defs = document.createElement('div');
  defs.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    /* 끝이 살짝 파인 벚꽃잎 */
    '<symbol id="pt-sakura" viewBox="0 0 100 100"><path fill="currentColor" d="M50 96C24 80 8 54 14 32C18 15 32 6 41 12L50 22L59 12C68 6 82 15 86 32C92 54 76 80 50 96Z"/><path d="M50 88C49 66 49 48 50 32" stroke="#fff" stroke-opacity=".55" stroke-width="3.5" fill="none" stroke-linecap="round"/></symbol>' +
    /* 둥근 물방울 모양 꽃잎 */
    '<symbol id="pt-drop" viewBox="0 0 100 100"><path fill="currentColor" d="M52 95C22 82 8 56 18 32C28 8 64 2 80 22C96 44 82 78 52 95Z"/><path d="M52 86C46 64 46 48 54 30" stroke="#fff" stroke-opacity=".5" stroke-width="3.5" fill="none" stroke-linecap="round"/></symbol>' +
    /* 가끔 섞이는 작은 꽃 한 송이 */
    '<symbol id="pt-bloom" viewBox="0 0 100 100"><g fill="currentColor">' +
      [0, 72, 144, 216, 288].map(function (a) { return '<path transform="rotate(' + a + ' 50 50)" d="M50 50C34 38 30 14 42 8L50 16L58 8C70 14 66 38 50 50Z"/>'; }).join('') +
    '</g><circle cx="50" cy="50" r="9" fill="#FFD66B"/></symbol>' +
    '</defs></svg>';
  document.body.insertBefore(defs.firstChild, document.body.firstChild);

  var COLORS = ['#FF9DB5', '#FFB8CA', '#F7768F', '#FFC9D6', '#FF8FA3', '#FFD38A'];
  function shape() { var r = Math.random(); return r < .56 ? 'sakura' : (r < .9 ? 'drop' : 'bloom'); }
  function make(cls, size, layer) {
    var e = document.createElement('div'), s = shape();
    e.className = cls;
    e.style.width = e.style.height = px(s === 'bloom' ? size * 1.15 : size);
    e.style.setProperty('--c', COLORS[(Math.random() * COLORS.length) | 0]);
    e.innerHTML = '<svg viewBox="0 0 100 100"><use href="#pt-' + s + '"/></svg>';
    layer.appendChild(e);
    return e;
  }
  function fall(layer, size, i, n) {
    var e = make('pt', size, layer), dur = rnd(11, 19), x0 = (i + rnd(0, 1)) * (2100 / n) - 260, r0 = rnd(-180, 180);
    e.style.setProperty('--x0', px(x0)); e.style.setProperty('--x1', px(x0 + rnd(60, 380)));   /* 오른쪽으로 비스듬히 날린다 */
    e.style.setProperty('--r0', deg(r0)); e.style.setProperty('--r1', deg(r0 + rnd(160, 460)));
    e.style.setProperty('--dur', dur.toFixed(1) + 's'); e.style.setProperty('--delay', (-rnd(0, dur)).toFixed(1) + 's');
    e.style.setProperty('--fl', rnd(2.6, 5).toFixed(1) + 's');
    return e;
  }

  var back = document.getElementById('pb-back'), front = document.getElementById('pb-front'), i, e, s;
  function amb(layer) { if (!layer) return null; var w = document.createElement('div'); w.className = 'pamb'; layer.appendChild(w); return w; }
  var backA = amb(back), frontA = amb(front);
  if (backA) for (i = 0; i < 30; i++) {
    s = rnd(24, 52); e = fall(backA, s, i, 30);
    e.style.opacity = s > 44 ? '.75' : '.9';
  }
  if (frontA) for (i = 0; i < 5; i++) {
    e = fall(frontA, rnd(30, 56), i, 5);
    e.style.opacity = '.8';
    if (i % 2 === 0) e.style.filter = 'blur(1.2px)';
  }
  /* 장이 열릴 때 한 번: 양쪽 아래에서 축포처럼 터진 꽃잎.
     솟기 → 느려지기 → 팔랑이며 떨어지기를 구간 없이 한 번에 계산한다(공기 저항 + 중력). 중간에 멈췄다 다시 출발하는 끊김이 없다. */
  var DRAG = 2.2;                                   /* 공기 저항: 클수록 빨리 느려진다 */
  function launch(n) {
    var list = [], i;
    for (i = 0; i < n; i++) {
      var left = i % 2 === 0, el = make('pbst', rnd(24, 46), front);
      var fallV = rnd(115, 195);                    /* 다 느려진 뒤 떨어지는 속도(px/초) */
      list.push({
        el: el, x: left ? rnd(-30, 60) : rnd(1860, 1950), y: rnd(1085, 1140),
        vx: (left ? 1 : -1) * rnd(160, 1900), vy: -rnd(1300, 2650), g: fallV * DRAG,
        rot: rnd(0, 360), spin: rnd(-420, 420), ph: rnd(0, 6.28), fr: rnd(3.2, 6), sway: rnd(18, 46),
        wait: rnd(0, .22) + (i % 3) * .05, age: 0
      });
    }
    return list;
  }
  function step(p, dt) {
    if (p.wait > 0) { p.wait -= dt; return; }
    p.age += dt;
    p.vx += -DRAG * p.vx * dt; p.vy += (p.g - DRAG * p.vy) * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.spin += (Math.sin(p.age * 1.3 + p.ph) * 60 - p.spin) * Math.min(1, dt * 1.2);   /* 처음엔 빙글, 점점 잔잔하게 */
    p.rot += p.spin * dt;
  }
  function draw(p) {
    if (p.wait > 0) { p.el.style.opacity = 0; return; }
    var calm = Math.min(1, p.age / 1.6);            /* 좌우 흔들림은 서서히 커진다 */
    var x = p.x + Math.sin(p.age * p.fr * .55 + p.ph) * p.sway * calm;
    var flip = .68 + .32 * Math.cos(p.age * p.fr + p.ph);   /* .36~1 — 실처럼 얇아지지 않게 */
    var o = Math.min(1, p.age / .08) * Math.min(1, Math.max(0, (1100 - p.y) / 190 + (p.vy < 0 ? 1 : 0)));
    p.el.style.opacity = o.toFixed(2);
    p.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px,0) rotate(' + p.rot.toFixed(1) + 'deg) scaleX(' + flip.toFixed(3) + ')';
  }
  if (front) {
    var parts = launch(48), last = null;
    var still = parseFloat((location.search.match(/[?&]pt=([\d.]+)/) || [])[1]);   /* 확인용: ?pt=초 → 그 순간에 멈춰 보여 준다 */
    if (still >= 0) { parts.forEach(function (p) { for (var t = 0; t < still; t += 1 / 60) step(p, 1 / 60); draw(p); }); }
    else {
      parts.forEach(draw);
      requestAnimationFrame(function tick(now) {
        var dt = last === null ? 1 / 60 : Math.min(.05, (now - last) / 1000); last = now;
        parts = parts.filter(function (p) {
          step(p, dt);
          if (p.wait <= 0 && p.y > 1130 && p.vy > 0) { p.el.remove(); return false; }
          draw(p); return true;
        });
        if (parts.length) requestAnimationFrame(tick);
      });
    }
  }
})();
