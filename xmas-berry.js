/* 베리굿 크리스마스 판 공용 스크립트 — 전구 줄 · 눈 · 캐롤 음표 · 산타 모자를 무대(#stage .slide)에 얹는다.
   · 모자: data-hat="크기,왼쪽,위" 가 달린 요소(position:relative)에 캐릭터 그림과 같은 크기로 겹친다.
   · 눈·음표 층: #xs-back(콘텐츠 뒤) · #xs-front(콘텐츠 앞) 이 있으면 채운다.
   · 음표가 올라올 구역: <body data-notes="40-780"> (가로 px 범위, 쉼표로 여러 개) */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function px(n) { return n.toFixed(0) + 'px'; }
  function el(tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }

  /* 스프라이트 */
  var defs = document.createElement('div');
  defs.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    /* 산타 모자는 아래 HAT 문자열 (방울을 따로 흔들려고 인라인) */
    ''+
    '<symbol id="xflake" viewBox="0 0 100 100"><g stroke="currentColor" stroke-width="8" stroke-linecap="round" fill="none">' +
      '<path d="M50 6V94M12 28L88 72M12 72L88 28"/><path d="M38 16L50 28L62 16M38 84L50 72L62 84M16 40L30 42L28 56M84 40L70 42L72 56M16 60L30 58L28 44M84 60L70 58L72 44" stroke-width="5"/></g></symbol>' +
    '<symbol id="xdot" viewBox="0 0 100 100"><circle cx="50" cy="50" r="38" fill="currentColor"/></symbol>' +
    '<symbol id="xnote" viewBox="0 0 60 80"><ellipse cx="18" cy="62" rx="15" ry="10.5" transform="rotate(-22 18 62)"/><path d="M30 60V10L54 24V36L38 28V60Z"/></symbol>' +
    '<symbol id="xnote2" viewBox="0 0 92 80"><ellipse cx="17" cy="62" rx="14" ry="10" transform="rotate(-22 17 62)"/><ellipse cx="67" cy="56" rx="14" ry="10" transform="rotate(-22 67 56)"/>' +
      '<path d="M28 60V16H33V60Z"/><path d="M78 54V10H83V54Z"/><path d="M28 12L83 4V20L28 28Z"/></symbol>' +
    '</defs></svg>';
  document.body.insertBefore(defs.firstChild, document.body.firstChild);

  /* 산타 모자 — data-hat="크기,왼쪽,위": 캐릭터 그림과 같은 크기·자리에 겹친다 (캐릭터 안에 들어 있어 같이 움직이고, 따로 살짝 늦게 흔들린다)
     좌표는 캐릭터 그림 520 기준 */
  var HAT =
    '<path d="M120 212 Q296 240 476 210" fill="none" stroke="#8F1220" stroke-opacity=".30" stroke-width="50" stroke-linecap="round"/>' +
    '<path d="M104 200 C90 130 134 68 228 36 C316 4 414 10 454 80 C476 118 488 164 488 200 Z" fill="#C8202F"/>' +
    '<path d="M330 12 C408 18 446 56 458 94 C476 124 488 164 488 200 L426 200 C442 140 412 56 330 12Z" fill="#8F1220" opacity=".28"/>' +
    '<path d="M128 178 C124 128 156 90 214 64" stroke="#EE5560" stroke-width="12" stroke-linecap="round" fill="none" opacity=".6"/>' +
    '<path d="M106 198 Q296 226 486 196" fill="none" stroke="#E2DAD6" stroke-width="58" stroke-linecap="round"/>' +
    '<path d="M106 198 Q296 226 486 196" fill="none" stroke="#fff" stroke-width="52" stroke-linecap="round"/>' +
    '<path d="M124 208 Q296 234 470 206" fill="none" stroke="#F0EAE7" stroke-width="7" stroke-linecap="round"/>' +
    '<g class="xpom"><circle cx="470" cy="106" r="27" fill="#fff" stroke="#E2DAD6" stroke-width="3"/><circle cx="463" cy="99" r="7" fill="#F1ECE9"/></g>';
  [].forEach.call(document.querySelectorAll('[data-hat]'), function (host) {
    var a = host.getAttribute('data-hat').split(',').map(Number);
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('class', 'xhat'); s.setAttribute('viewBox', '0 0 520 520');
    s.style.width = s.style.height = a[0] + 'px'; s.style.left = (a[1] || 0) + 'px'; s.style.top = (a[2] || 0) + 'px';
    s.innerHTML = HAT;
    host.appendChild(s);
  });

  /* 눈 */
  function flake(layer, big) {
    var size = big ? rnd(30, 52) : rnd(10, 26), x0 = rnd(-40, 1930), dur = rnd(14, 24);
    var e = el('div', 'xf', layer);
    e.style.width = e.style.height = px(size);
    e.style.setProperty('--x0', px(x0)); e.style.setProperty('--x1', px(x0 + rnd(-140, 220)));
    e.style.setProperty('--dur', dur.toFixed(1) + 's'); e.style.setProperty('--delay', (-rnd(0, dur)).toFixed(1) + 's');
    e.style.setProperty('--sw', rnd(3.2, 6).toFixed(1) + 's');
    e.style.setProperty('--c', ['#BFD8F1', '#C9DEF3', '#AFCBE8', '#D6E6F6'][(Math.random() * 4) | 0]);
    e.innerHTML = '<svg viewBox="0 0 100 100"><use href="#' + (size > 24 ? 'xflake' : (Math.random() < .5 ? 'xflake' : 'xdot')) + '"/></svg>';
    e.style.opacity = size > 40 ? '.7' : '.85';
    if (size > 40) e.style.filter = 'blur(1.2px)';
  }
  var back = document.getElementById('xs-back'), front = document.getElementById('xs-front'), i;
  if (back)  for (i = 0; i < 14; i++) flake(back, i % 5 === 0);   /* 아주 살짝만 (11→14, 12/8 윌리 요청: 30% 더) */
  if (front) for (i = 0; i < 4; i++) flake(front, false);

  /* 캐롤 음표 — 정해 둔 구역에서 천천히 올라가며 사라진다 */
  var zones = (document.body.getAttribute('data-notes') || '').split(',').filter(Boolean).map(function (z) { return z.split('-').map(Number); });
  if (front && zones.length) {
    var colors = ['#3DAA5C', '#E8474B', '#3DAA5C', '#C8202F', '#2E8B57'];
    for (i = 0; i < 9; i++) {
      var z = zones[i % zones.length], sz = (document.body.getAttribute('data-note-size') || '36-58').split('-').map(Number), w = rnd(sz[0], sz[1]), dur = rnd(8, 12), pair = !document.body.getAttribute('data-note-size') && Math.random() < .35;
      var n = el('div', 'xn', front);
      n.style.width = px(pair ? w * 1.4 : w); n.style.height = px(pair ? w * 1.4 * 80 / 92 : w * 80 / 60);
      n.style.setProperty('--x0', px(rnd(z[0], z[1]))); n.style.setProperty('--y0', px(rnd(760, 960)));
      n.style.setProperty('--dur', dur.toFixed(1) + 's'); n.style.setProperty('--delay', (-rnd(0, dur)).toFixed(1) + 's');
      n.style.setProperty('--c', colors[i % colors.length]);
      n.innerHTML = '<svg viewBox="' + (pair ? '0 0 92 80' : '0 0 60 80') + '"><use href="#' + (pair ? 'xnote2' : 'xnote') + '"/></svg>';
    }
  }

  /* 전구 줄 — 위쪽에 늘어진 줄 4구간 + 깜빡이는 전구 + 이음매 리본 */
  var slide = document.querySelector('#stage .slide');
  if (slide) {
    var g = document.createElementNS(NS, 'svg');
    g.setAttribute('class', 'xg'); g.setAttribute('viewBox', '0 0 1920 130');
    /* 위 가운데(날씨 알림 상자 자리, x 540~1380)는 비워 둔다 — 전구 줄은 양옆 두 덩어리 */
    var segs = [[-20, 260], [260, 540], [1380, 1660], [1660, 1940]], ties = [260, 540, 1380, 1660];
    var sag = 46, out = '', bc = ['#E8474B', '#F5B71E', '#3DAA5C', '#4FA3E0', '#E8474B', '#F5B71E'], k, t, c = 0;
    for (k = 0; k < segs.length; k++) {
      var x0 = segs[k][0], x1 = segs[k][1], xm = (x0 + x1) / 2;
      out += '<path d="M' + x0 + ' -4 Q' + xm + ' ' + (sag * 2 - 4) + ' ' + x1 + ' -4" fill="none" stroke="#2F7D4E" stroke-width="4" stroke-linecap="round"/>';
      for (t = 0.09; t < 0.95; t += 0.1) {
        var bx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * xm + t * t * x1, by = -4 + 4 * sag * t * (1 - t);
        var col = bc[c++ % bc.length], delay = (-(c % 5) * .37).toFixed(2);
        out += '<g class="xb" style="animation-delay:' + delay + 's"><rect x="' + (bx - 5) + '" y="' + (by - 1) + '" width="10" height="11" rx="2" fill="#4A5560"/>' +
               '<ellipse cx="' + bx + '" cy="' + (by + 22) + '" rx="9.5" ry="14" fill="' + col + '"/><ellipse cx="' + (bx - 3) + '" cy="' + (by + 17) + '" rx="2.6" ry="4.6" fill="#fff" opacity=".55"/></g>';
      }
    }
    for (k = 0; k < ties.length; k++) { /* 이음매 리본 */
      var rx = ties[k];
      out += '<g><path d="M' + rx + ' -2 L' + (rx - 26) + ' 22 L' + (rx - 8) + ' 26Z M' + rx + ' -2 L' + (rx + 26) + ' 22 L' + (rx + 8) + ' 26Z" fill="#C8202F"/>' +
             '<path d="M' + rx + ' 4 L' + (rx - 12) + ' 38 L' + rx + ' 31 L' + (rx + 12) + ' 38Z" fill="#A81826"/><circle cx="' + rx + '" cy="6" r="8" fill="#E8474B"/></g>';
    }
    g.innerHTML = out; slide.appendChild(g);
  }
})();
