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
  if (back) for (i = 0; i < 30; i++) {
    s = rnd(24, 52); e = fall(back, s, i, 30);
    e.style.opacity = s > 44 ? '.75' : '.9';
  }
  if (front) for (i = 0; i < 5; i++) {
    e = fall(front, rnd(30, 56), i, 5);
    e.style.opacity = '.8';
    if (i % 2 === 0) e.style.filter = 'blur(1.2px)';
  }
  /* 장이 열릴 때 한 번: 양쪽 아래에서 축하 꽃잎이 솟는다 */
  if (front) for (i = 0; i < 36; i++) {
    var left = i % 2 === 0;
    e = make('pbst', rnd(26, 46), front);
    var sx = left ? rnd(-40, 80) : rnd(1840, 1960), mx = left ? rnd(80, 760) : rnd(1160, 1840);
    e.style.setProperty('--sx', px(sx)); e.style.setProperty('--mx', px(mx)); e.style.setProperty('--my', px(rnd(120, 620)));
    e.style.setProperty('--ex', px(mx + (left ? 1 : -1) * rnd(30, 180)));
    e.style.setProperty('--r1', deg(rnd(-360, 360))); e.style.setProperty('--r2', deg(rnd(-720, 720)));
    e.style.setProperty('--dur', rnd(3.6, 5.2).toFixed(2) + 's'); e.style.setProperty('--delay', rnd(.2, .9).toFixed(2) + 's');
  }
})();
