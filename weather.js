/* 날씨 겹침층 — 덱 맨 위에 투명하게 얹혀서, 슬라이드를 하나도 고치지 않고 모든 장에 오늘 날씨를 입힌다.
   · 날씨: Open-Meteo(무료·키 없음) 서울 강남구 현재값 + 일출·일몰. 30분마다 다시 읽고, 못 읽으면 마지막 값 → 그것도 없으면 「맑음」.
   · 장면: 맑음(모서리에서 내리쬐는 햇빛) · 구름 조금 · 흐림 · 안개 · 비 · 눈 · 천둥 · 맑은 밤(은은한 달빛)
   · 시간대 하늘(비·눈·안개·많은 구름이 아닐 때): 아침(새 떼) · 낮(종이비행기) · 해질녘(새 떼) · 밤(별똥별)
   · 미세먼지: 초미세 36 이상 「나쁨」· 76 이상 「매우 나쁨」 — 누런 막 + 알림 배지 (Open-Meteo 대기질, 예측 모델 값)
   · 모퉁이 알림: 기온 + 한 줄 문구 (가끔 예보: 오늘 비·눈 소식, 내일 기온 차 5도 이상) · 시험: &tod=morning|day|evening|night &pm=112 &fc=문구
   · 시험: 주소 ?wx=rain&temp=7 (clear partly cloudy fog rain snow storm, 밤은 &night=1, 해질녘 &golden=1, 해 위치 &side=left, 달 모양 &phase=0~1, 구름 단계 &cloud=0~4, 바람 &wavg=평균 &gust=순간(m/s) &soon=시각)
           콘솔 Weather.preview('clear', 7, false) */
(function () {
  var CFG = { lat: 37.5172, lon: 127.0473, place: '강남구', refresh: 30 * 60 * 1000, side: 'right', rotate: 'cycle', msgEvery: 5 * 60 * 1000 };
  var Q = new URLSearchParams(location.search);
  if (Q.get('side')) CFG.side = Q.get('side');
  if (Q.get('rot')) CFG.rotate = Q.get('rot');

  var css = document.createElement('style');
  css.textContent =
    '#wx{position:fixed;inset:0;z-index:20;pointer-events:none;overflow:hidden;--tint:0;--tintc:25,35,60;--cloud:0;--cc:255,255,255;--fog:0;--warm:0;--sun:0;--moonv:0;--sc:255,212,110;--mc:196,214,255}' +
    '#wxs{position:fixed;inset:0;z-index:19;pointer-events:none;overflow:hidden;mix-blend-mode:multiply;--sun:0;--sc:255,212,110}' +
    '#wxs .wx-sun{position:absolute;inset:0;transition:opacity 2.4s ease}' +
    '#wx>div:not(#wx-chip),#wx>canvas{position:absolute;inset:0;transition:opacity 2.4s ease,background-color 2.4s ease}' +
    '.wx-tint{background:rgba(var(--tintc),var(--tint))}' +
    '.wx-warm{background:linear-gradient(180deg,rgba(255,160,80,calc(var(--warm)*.42)) 0%,rgba(255,196,120,calc(var(--warm)*.16)) 55%,rgba(255,200,120,0) 100%)}' +
    /* 해: 모서리에서 대각선으로 내리쬐는 빛줄기 */
    '#wx>.wx-moon{transition:opacity 2.4s ease;position:absolute;inset:0}' +
    '.wx-sun{opacity:var(--sun)}.wx-moon{opacity:var(--moonv)}' +
    '#wxs.left .wx-sun,#wx.left>.wx-moon{transform:scaleX(-1)}' +
    '.wx-sun .halo{position:absolute;right:-26vmax;top:-30vmax;width:60vmax;height:60vmax;border-radius:50%;' +
      'background:radial-gradient(circle,rgba(var(--sc),.34) 0%,rgba(var(--sc),.14) 30%,rgba(var(--sc),.04) 55%,rgba(var(--sc),0) 72%);animation:wxbreath 7s ease-in-out infinite}' +
    '.wx-sun .disc{display:none;position:absolute;right:-5vmax;top:-9vmax;width:26vmax;height:26vmax;border-radius:50%;' +
      'background:radial-gradient(circle,#fffdf0 0%,#fff6c8 20%,rgba(var(--sc),.98) 36%,rgba(var(--sc),.55) 54%,rgba(var(--sc),0) 72%);animation:wxbreath 5.5s ease-in-out infinite}' +
    '@keyframes wxbreath{0%,100%{transform:scale(1);opacity:.92}50%{transform:scale(1.07);opacity:1}}' +
    '.wx-sun .o{position:absolute;right:2vmax;top:-3vmax;width:0;height:0}.wx-moon .o{position:absolute;right:5vmax;top:3vmax;width:0;height:0}' +
    '.bm{position:absolute;left:0;top:0;transform-origin:0 0}' +
    '.bm i{display:block;transform-origin:0 0;animation:wxsway ease-in-out infinite alternate}' +
    '.bm b{display:block;height:78vmax;margin-left:calc(var(--w)/-2);width:var(--w);filter:blur(.5vmax);opacity:var(--o);' +
      'background:linear-gradient(90deg,rgba(var(--bc),0),rgba(var(--bc),.9) 50%,rgba(var(--bc),0));' +
      '-webkit-mask-image:linear-gradient(180deg,#000 0%,rgba(0,0,0,.5) 38%,transparent 100%);mask-image:linear-gradient(180deg,#000 0%,rgba(0,0,0,.5) 38%,transparent 100%);' +
      'animation:wxshine ease-in-out infinite alternate}' +
    '.wx-sun .bm b{height:50vmax}.wx-moon .bm b{height:76vmax}.wx-sun .bm b,.wx-sun .fl{--bc:var(--sc)}.wx-moon .bm b,.wx-moon .fl{--bc:var(--mc)}' +
    '@keyframes wxsway{from{transform:rotate(-2.2deg)}to{transform:rotate(2.2deg)}}' +
    '@keyframes wxshine{from{opacity:calc(var(--o)*.35)}to{opacity:var(--o)}}' +
    '.fl{position:absolute;border-radius:50%;animation:wxfl ease-in-out infinite alternate}' +
    '@keyframes wxfl{from{transform:scale(.92);opacity:.55}to{transform:scale(1.08);opacity:1}}' +
    /* 달: 은은한 달빛 */
    '.wx-moon .halo{position:absolute;right:-20vmax;top:-22vmax;width:66vmax;height:66vmax;border-radius:50%;' +
      'background:radial-gradient(circle,rgba(var(--mc),.3) 0%,rgba(var(--mc),.12) 30%,rgba(var(--mc),.03) 55%,rgba(var(--mc),0) 72%);animation:wxbreath 9s ease-in-out infinite}' +
    '.wx-moon .disc{position:absolute;right:3.2vmax;top:2.4vmax;width:8.4vmax;height:8.4vmax;animation:wxbreath 9s ease-in-out infinite}' +
    '.wx-moon .disc svg{display:block;width:100%;height:100%;overflow:visible}' +
    /* 구름·안개 */
    '.wx-fog{background:linear-gradient(180deg,rgba(236,240,244,calc(var(--fog)*.35)) 0%,rgba(236,240,244,calc(var(--fog)*.7)) 100%)}' +
    /* 구름 4단계(1 구름 조금 · 2 조금 흐림 · 3 흐림 · 4 많이 흐림): 곱하기 층에 올려 글자는 그대로 선명하고 흰 바탕만 회색빛으로 물든다 */
    '#wxs .wx-clouds{position:absolute;inset:0;opacity:var(--cloud);transition:opacity 2.4s ease}' +
    '.cl{position:absolute;left:0;opacity:0;transition:opacity 3s ease;animation:wxdrift linear infinite;animation-duration:calc(var(--d)*var(--cs,1))}' +
    '.cl>i{position:absolute;display:block;border-radius:50%;filter:blur(.28vmax);' +
      'background:radial-gradient(circle at 50% 38%,rgba(var(--cc),.5) 0%,rgba(var(--cc),.62) 60%,rgba(var(--cc),.55) 80%,rgba(var(--cc),0) 100%)}' +
    '.cl>u{position:absolute;display:block;left:0;right:0;bottom:0;height:34%;border-radius:50%;filter:blur(.8vmax);background:radial-gradient(closest-side,rgba(var(--cs2),.5),rgba(var(--cs2),0))}' +
    '@keyframes wxdrift{from{transform:translateX(-52vmax)}to{transform:translateX(128vmax)}}' +
    '#wxs .wx-wind{position:absolute;inset:0;overflow:hidden;--wc:92,116,158}' +
    '.ws{position:absolute;left:0;height:max(3px,.26vmax);border-radius:3px;width:var(--w);opacity:0;transition:opacity 1.5s;animation:wxws linear infinite;animation-duration:var(--t);animation-delay:var(--dl);' +
      'background:linear-gradient(90deg,rgba(var(--wc),0),rgba(var(--wc),.85) 45%,rgba(var(--wc),0))}' +
    '@keyframes wxws{from{transform:translateX(-30vmax)}to{transform:translateX(125vmax)}}' +
    '.wx-blanket{position:absolute;left:-10%;right:-10%;top:-6%;height:70%;opacity:var(--bk,0);transition:opacity 3s ease;' +
      'background:linear-gradient(180deg,rgba(var(--cc),.95) 0%,rgba(var(--cc),.62) 42%,rgba(var(--cc),0) 100%)}' +
    '.wx-blanket i{position:absolute;display:block;border-radius:50%;filter:blur(3vmax);background:rgba(var(--cs2),.45);animation:wxmottle ease-in-out infinite alternate}' +
    '@keyframes wxmottle{from{transform:translate(-3vmax,0) scale(1)}to{transform:translate(3vmax,1vmax) scale(1.12)}}' +
    /* 알림 상자: 기본은 위 가운데. 크기는 슬라이드(1920×1080) 기준 px 이고 화면이 달라지면 --u 로 같이 줄고 는다 */
    '#wx #wx-chip{position:absolute;left:50%;top:calc(var(--oy,0px) + var(--u,1)*14px);transform:translateX(-50%);display:flex;align-items:center;gap:calc(var(--u,1)*14px);' +
      'padding:calc(var(--u,1)*9px) calc(var(--u,1)*28px) calc(var(--u,1)*9px) calc(var(--u,1)*20px);border-radius:999px;' +
      'background:rgba(255,255,255,.94);box-shadow:0 calc(var(--u,1)*6px) calc(var(--u,1)*22px) rgba(20,30,50,.16);font:700 calc(var(--u,1)*26px)/1.2 "Noto Sans KR","Malgun Gothic",sans-serif;color:#1f2a37;letter-spacing:-.02em;white-space:nowrap;opacity:0;transition:opacity 1.2s}' +
    '#wx.br #wx-chip{left:auto;top:auto;transform:none;right:calc(var(--u,1)*28px);bottom:calc(var(--oy,0px) + var(--u,1)*22px)}#wx.tl #wx-chip{left:calc(var(--u,1)*28px);transform:none}' +
    '#wx #wx-chip.on{opacity:1}#wx-chip .i{font-size:1.3em}#wx-chip b{font-size:1.2em;font-weight:800}#wx-chip .p{color:#6b7787;font-weight:600;font-size:.74em}#wx-chip .t{font-weight:700;transition:opacity .45s}#wx-chip .wd{display:none;font-size:.72em;font-weight:800;padding:.18em .7em;border-radius:999px;background:#fff1cf;color:#9a5a00}#wx-chip .wd.on{display:inline-block}#wx-chip .wd.w3{background:#ffe0da;color:#c0281a}';
  css.textContent +=
    '#wxs .wx-sky,#wxs .wx-dust,#wxs .wx-act{position:absolute;inset:0;overflow:hidden;transition:opacity 2.4s ease}' +
    '.wx-sky i{position:absolute;display:block;border-radius:50%}' +
    '#wxs.morning .wx-sky{background:linear-gradient(180deg,rgba(255,160,165,.36) 0%,rgba(255,208,170,.20) 32%,rgba(255,230,200,0) 64%)}' +
    '#wxs.morning .wx-sky i{left:-22vmax;bottom:-30vmax;width:60vmax;height:60vmax;background:radial-gradient(circle,rgba(255,184,70,.80) 0%,rgba(255,160,110,.38) 40%,rgba(255,160,110,0) 70%);animation:wxbreath 8s ease-in-out infinite}' +
    '#wxs.day .wx-sky{background:linear-gradient(180deg,rgba(105,175,255,.28) 0%,rgba(150,205,255,.11) 24%,rgba(150,205,255,0) 48%)}' +
    '#wxs.evening .wx-sky{background:linear-gradient(180deg,rgba(150,130,235,.26) 0%,rgba(255,145,145,.19) 40%,rgba(255,135,80,.32) 100%)}' +
    '#wxs.evening .wx-sky i{right:-20vmax;bottom:-30vmax;width:62vmax;height:62vmax;background:radial-gradient(circle,rgba(255,112,35,.85) 0%,rgba(255,105,90,.40) 38%,rgba(255,105,90,0) 70%);animation:wxbreath 9s ease-in-out infinite}' +
    '#wxs.night .wx-sky{background:linear-gradient(180deg,rgba(80,100,200,.14) 0%,rgba(110,130,220,.04) 40%,rgba(110,130,220,0) 70%)}' +
    /* 움직이는 것: 아침·해질녘 새 떼, 낮 종이비행기, 밤 별똥별 */
    '.act{display:none;position:absolute}' +
    '#wxs.morning .flock,#wxs.evening .flock,#wxs.day .plane,#wxs.night .shoot{display:block}' +
    '.flock{left:0;top:13vh;width:16vw;height:12vh;animation:wxfly 24s linear infinite;animation-delay:-9s}' +
    '#wxs.evening .flock{animation-direction:reverse}' +
    '@keyframes wxfly{from{transform:translate(-20vw,3vh)}50%{transform:translate(45vw,-3vh)}to{transform:translate(105vw,1vh)}}' +
    '.flock svg{position:absolute;width:3.2vw;height:1.6vw;overflow:visible;animation:wxflap .62s ease-in-out infinite alternate;fill:none;stroke:#55425c;stroke-width:4.4;stroke-linecap:round}' +
    '@keyframes wxflap{from{transform:scaleY(1)}to{transform:scaleY(-.45)}}' +
    '.plane{left:0;top:15vh;width:12vw;height:4vw;animation:wxplane 26s linear infinite;animation-delay:-10s}' +
    '.plane svg{width:100%;height:100%;overflow:visible}' +
    '@keyframes wxplane{0%{transform:translate(-16vw,6vh) rotate(-6deg)}25%{transform:translate(18vw,-2vh) rotate(-2deg)}50%{transform:translate(48vw,3vh) rotate(5deg)}75%{transform:translate(78vw,-3vh) rotate(-5deg)}100%{transform:translate(112vw,1vh) rotate(2deg)}}' +
    '.shoot{width:18vw;height:max(3px,.28vw);border-radius:4px;background:linear-gradient(90deg,rgba(80,110,220,0),rgba(80,110,220,.9));opacity:0;animation:wxshoot 9s ease-in infinite}' +
    '@keyframes wxshoot{0%{opacity:0;transform:rotate(24deg) translateX(0)}3%{opacity:1}14%{opacity:0;transform:rotate(24deg) translateX(30vw)}100%{opacity:0;transform:rotate(24deg) translateX(30vw)}}' +
    /* 미세먼지: 누런 막 + 떠다니는 알갱이 */
    '#wxs .wx-dust{opacity:var(--dust,0);background:linear-gradient(180deg,rgba(178,150,92,.14),rgba(178,150,92,.30))}' +
    '.wx-dust i{position:absolute;display:block;border-radius:50%;background:rgba(140,112,60,.42);filter:blur(1px);animation:wxdust ease-in-out infinite alternate}' +
    '@keyframes wxdust{from{transform:translate(-2vw,1vh)}to{transform:translate(3vw,-2vh)}}' +
    '#wx-chip .du{display:none;font-size:.72em;font-weight:800;padding:.18em .7em;border-radius:999px;background:#efe3c4;color:#7a5510}#wx-chip .du.on{display:inline-block}#wx-chip .du.d2{background:#f7d9c8;color:#a0340f}';
  document.head.appendChild(css);

  var root = document.createElement('div'); root.id = 'wx';
  if (CFG.side === 'left') root.className = 'left';
  if (Q.get('chip') === 'br' || Q.get('chip') === 'tl') root.classList.add(Q.get('chip'));
  root.innerHTML = '<div class="wx-tint"></div><div class="wx-warm"></div>' +
    '<div class="wx-moon"><div class="halo"></div><div class="o" id="wx-mo"></div><div class="disc"></div></div>' +
    '<div class="wx-fog"></div><canvas id="wx-cv"></canvas>' +
    '<div id="wx-chip"><span class="i"></span><b></b><span class="p"></span><span class="wd"></span><span class="du"></span><span class="t"></span></div>';
  var sunL = document.createElement('div'); sunL.id = 'wxs'; if (CFG.side === 'left') sunL.className = 'left';
  sunL.innerHTML = '<div class="wx-sky"><i></i></div><div class="wx-sun"><div class="halo"></div><div class="o" id="wx-so"></div><div class="disc"></div></div><div class="wx-clouds"></div><div class="wx-wind"></div><div class="wx-act"></div><div class="wx-dust"></div>';
  document.body.appendChild(sunL);
  document.body.appendChild(root);

  /* 빛줄기 + 렌즈 번짐 (해: 따뜻한 노랑 / 달: 차가운 파랑, 훨씬 약하게) */
  function beams(host, list, flares, tone) {
    list.forEach(function (b, n) {
      var el = document.createElement('div'); el.className = 'bm'; el.style.transform = 'rotate(' + b[0] + 'deg)';
      el.innerHTML = '<i style="animation-duration:' + (13 + n * 3.1) + 's;animation-delay:' + (-n * 2.3) + 's"><b style="--w:' + b[1] + 'vmax;--o:' + (b[2] * tone).toFixed(2) + ';animation-duration:' + (6 + n * 1.7) + 's;animation-delay:' + (-n * 1.4) + 's"></b></i>';
      host.appendChild(el);
    });
    flares.forEach(function (f, n) {
      var a = 36 * Math.PI / 180, el = document.createElement('div'); el.className = 'fl';
      el.style.cssText = 'left:' + (-Math.sin(a) * f[0]).toFixed(1) + 'vmax;top:' + (Math.cos(a) * f[0]).toFixed(1) + 'vmax;width:' + f[1] + 'vmax;height:' + f[1] + 'vmax;margin:' + (-f[1] / 2) + 'vmax 0 0 ' + (-f[1] / 2) + 'vmax;' +
        'background:radial-gradient(circle,rgba(var(--bc),' + (f[2] * tone).toFixed(2) + ') 0%,rgba(var(--bc),0) 68%);animation-duration:' + (5 + n * 2.4) + 's;animation-delay:' + (-n * 1.9) + 's';
      host.appendChild(el);
    });
  }
  beams(document.getElementById('wx-so'),
    [[6, 6, .8], [14, 12, .55], [22, 5, .9], [31, 14, .5], [40, 7, .8], [50, 12, .5], [60, 6, .55], [72, 9, .35]],
    [[34, 5, .32], [52, 9, .2], [70, 4, .28], [92, 12, .14]], .55);
  beams(document.getElementById('wx-mo'),
    [[10, 8, .5], [20, 12, .4], [30, 6, .45], [41, 12, .35], [53, 8, .3]],
    [[40, 6, .4], [66, 10, .24]], .38);


  /* 달: 오늘 날짜의 실제 달 모양(초승·반달·보름 …)을 그린다 */
  function moonPhase(d) {
    var syn = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14);
    var p = ((d.getTime() - ref) / 864e5 / syn) % 1; return p < 0 ? p + 1 : p;
  }
  function moonSVG(p) {
    var R = 40, k = Math.cos(2 * Math.PI * p), kk = Math.max(-1, Math.min(.86, k)); /* 그믐 무렵에도 가는 달은 남긴다 */
    var rx = Math.abs(kk) * R, sw = kk > 0 ? 0 : 1;
    var lit = 'M0,' + (-R) + ' A' + R + ',' + R + ' 0 0 1 0,' + R + ' A' + rx.toFixed(2) + ',' + R + ' 0 0 ' + sw + ' 0,' + (-R) + 'Z';
    var maria = [[-14, -12, 17, 11, -25, .30], [10, 4, 13, 17, 12, .26], [-4, 20, 14, 7, 8, .22], [20, -20, 8, 6, 30, .18], [-24, 6, 7, 10, 0, .16]].map(function (m) {
      return '<ellipse cx="' + m[0] + '" cy="' + m[1] + '" rx="' + m[2] + '" ry="' + m[3] + '" transform="rotate(' + m[4] + ' ' + m[0] + ' ' + m[1] + ')" fill="#8f9bbd" opacity="' + m[5] + '"/>';
    }).join('');
    var craters = [[18, 20, 4.2], [-20, -26, 3], [26, -2, 2.6]].map(function (c) {
      return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="#8f9bbd" opacity=".2" filter="url(#wxmt)"/><circle cx="' + (c[0] + c[2] * .45) + '" cy="' + (c[1] + c[2] * .45) + '" r="' + (c[2] * .7) + '" fill="#fff" opacity=".28" filter="url(#wxmt)"/>';
    }).join('');
    return '<svg viewBox="-64 -64 128 128" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><radialGradient id="wxmg" cx=".3" cy=".28" r=".85"><stop offset="0" stop-color="#fffef6"/><stop offset=".55" stop-color="#f4f2ec"/><stop offset="1" stop-color="#d3dbf0"/></radialGradient>' +
      '<filter id="wxmb" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="10"/></filter><filter id="wxmt" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation=".7"/></filter>' +
      '<filter id="wxms" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.2"/></filter>' +
      '<clipPath id="wxmc"><path d="' + lit + '"/></clipPath></defs>' +
      '<path d="' + lit + '" fill="rgb(196,212,255)" opacity=".6" filter="url(#wxmb)"/>' +
      '<circle r="' + R + '" fill="rgba(160,182,235,.06)" stroke="rgba(205,220,255,.16)" stroke-width="1"/>' +
      '<path d="' + lit + '" fill="url(#wxmg)"/>' +
      '<g clip-path="url(#wxmc)"><g filter="url(#wxms)">' + maria + '</g>' + craters + '</g>' +
      '</svg>';
  }
  var moonFlip = function () {
    var svg = root.querySelector('.wx-moon .disc svg'); if (!svg) return;
    var waning = PH > .5, left = root.classList.contains('left');
    svg.style.transform = (waning !== left) ? 'scaleX(-1)' : 'none';
  };
  var PH = Q.get('phase') !== null ? parseFloat(Q.get('phase')) : moonPhase(new Date());
  root.querySelector('.wx-moon .disc').innerHTML = moonSVG(PH);
  moonFlip();

  /* 구름: 9덩이(각각 둥근 덩어리 5개) + 담요(많이 흐릴 때 하늘 전체를 덮는 층). 단계마다 보이는 덩이 수·색·속도가 달라진다 */
  var clouds = sunL.querySelector('.wx-clouds'), cloudEls = [];
  var CTOP = [1, 9, 17, 4, 13, 22, 7, 19, 11], CW = [17, 42, 25, 48, 21, 35, 28, 54, 19];  /* 구름마다 폭이 다르다 */
  var bl = document.createElement('div'); bl.className = 'wx-blanket';
  bl.innerHTML = '<i style="left:4%;top:8%;width:38%;height:34%;animation-duration:19s"></i><i style="left:40%;top:2%;width:34%;height:40%;animation-duration:25s;animation-delay:-7s"></i><i style="left:66%;top:12%;width:36%;height:32%;animation-duration:22s;animation-delay:-12s"></i>';
  clouds.appendChild(bl);
  /* 몽글몽글 구름: 크기가 제각각인 동그라미 여러 개를 «번짐 → 선명도 올리기 → 가장자리 번짐» 필터로 한 덩어리 구름으로 녹인다(동그라미 티가 안 남는다) */
  var defs = document.createElement('div');
  defs.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<filter id="wx-goo" x="-15%" y="-30%" width="130%" height="170%" color-interpolation-filters="sRGB">' +
      '<feGaussianBlur in="SourceGraphic" stdDeviation="5.2" result="b"/>' +
      '<feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 15 -6" result="g"/>' +
      '<feGaussianBlur in="g" stdDeviation="1.2"/></filter>' +
    '<filter id="wx-soft" x="-20%" y="-40%" width="140%" height="190%"><feGaussianBlur stdDeviation="5"/></filter>' +
    '<filter id="wx-hi" x="-20%" y="-40%" width="140%" height="190%"><feGaussianBlur stdDeviation="4.2"/></filter>' +
    '</defs></svg>';
  clouds.appendChild(defs.firstChild);
  function rnd(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function cloudSVG(k) {
    var R = rnd(k * 977 + 13), n = 8 + Math.floor(R() * 5), body = '', shade = '', hi = '', base = 80, i;
    for (i = 0; i < n; i++) {
      var t = (i + .5) / n, dome = Math.pow(Math.sin(Math.PI * t), .9);
      var r = 11 + (10 + R() * 26) * dome, x = 14 + t * 172 + (R() - .5) * 12, y = base - r * (.42 + R() * .3);
      body += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(1) + '"/>';
      shade += '<circle cx="' + (x + 2).toFixed(1) + '" cy="' + (y + r * .42).toFixed(1) + '" r="' + (r * .92).toFixed(1) + '"/>';
      if (r > 22) hi += '<circle cx="' + (x - r * .18).toFixed(1) + '" cy="' + (y - r * .36).toFixed(1) + '" r="' + (r * .5).toFixed(1) + '"/>';
    }
    /* 아래쪽을 평평하고 풍성하게 받쳐 주는 납작한 덩어리 */
    body += '<ellipse cx="100" cy="' + (base + 2) + '" rx="' + (74 + R() * 12).toFixed(0) + '" ry="15"/>';
    shade += '<ellipse cx="100" cy="' + (base + 9) + '" rx="70" ry="12"/>';
    return '<svg viewBox="0 0 200 110" preserveAspectRatio="none" style="position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible">' +
      '<g filter="url(#wx-soft)" style="fill:rgba(var(--cs2),.9)">' + shade + '</g>' +
      '<g filter="url(#wx-goo)" style="fill:rgb(var(--cc))">' + body + '</g>' +
      '<g filter="url(#wx-hi)" style="fill:rgba(255,255,255,.55)">' + hi + '</g></svg>';
  }
  for (var k = 0; k < 9; k++) {
    var c = document.createElement('div'); c.className = 'cl';
    c.style.top = CTOP[k] + 'vmax'; c.style.width = CW[k] + 'vmax'; var dur = 150 + (k % 4) * 34; c.style.setProperty('--d', dur + 's');
    c.style.animationDelay = (-(((k * 0.618) % 1) * dur)).toFixed(1) + 's';  /* 구름이 화면 전체에 고르게 퍼지도록 출발 위치를 흩어 놓는다 */
    c.innerHTML = cloudSVG(k);
    c.style.height = (CW[k] * .55).toFixed(1) + 'vmax';
    clouds.appendChild(c); cloudEls.push(c);
  }
  var windEls = [], wbox = sunL.querySelector('.wx-wind');
  for (var q = 0; q < 14; q++) {
    var w = document.createElement('div'); w.className = 'ws';
    w.style.top = (3 + ((q * 37) % 52)) + 'vmax'; w.style.setProperty('--w', (9 + (q * 7) % 13) + 'vmax');
    w.style.setProperty('--t', (1.5 + (q % 5) * .45).toFixed(2) + 's'); w.style.setProperty('--dl', (-(q * .83) % 4).toFixed(2) + 's');
    wbox.appendChild(w); windEls.push(w);
  }
  var act = sunL.querySelector('.wx-act');
  var bird = '<svg viewBox="0 0 40 16" style="left:{x}%;top:{y}%;animation-delay:{d}s"><path d="M2 12Q11 1 20 11Q29 1 38 12"/></svg>';
  act.innerHTML = '<div class="act flock">' + [[68, 38, 0], [44, 12, -.2], [40, 66, -.35], [16, 0, -.1], [8, 84, -.45], [-8, 40, -.25]].map(function (b) {
      return bird.replace('{x}', b[0]).replace('{y}', b[1]).replace('{d}', b[2]); }).join('') + '</div>' +
    '<div class="act plane"><svg viewBox="0 0 200 60"><path d="M4 44C30 58 52 22 80 40S118 46 128 30" fill="none" stroke="#7fa6d8" stroke-width="2" stroke-dasharray="6 7"/>' +
      '<path d="M134 26L196 8L166 48L158 32Z" fill="#fff" stroke="#4d79b3" stroke-width="2.4" stroke-linejoin="round"/><path d="M158 32L196 8" stroke="#4d79b3" stroke-width="2"/></svg></div>' +
    '<div class="act shoot" style="left:12vw;top:12vh;animation-delay:-.45s"></div><div class="act shoot" style="left:58vw;top:6vh;animation-delay:-5s"></div>';
  var dbox = sunL.querySelector('.wx-dust');
  for (var m = 0; m < 70; m++) {
    var dd = document.createElement('i'), sz = 4 + (m * 7) % 9;
    dd.style.cssText = 'left:' + ((m * 61.8) % 100).toFixed(1) + '%;top:' + (14 + (m * 37.7) % 84).toFixed(1) + '%;width:' + sz + 'px;height:' + sz + 'px;animation-duration:' + (6 + m % 7) + 's;animation-delay:' + (-(m % 9)) + 's';
    dbox.appendChild(dd);
  }
  var chip = document.getElementById('wx-chip');
  var cv = document.getElementById('wx-cv'), cx = cv.getContext('2d'), parts = [], mode = null, raf = 0;

  /* ── 날씨 코드(WMO) → 장면 ── */
  function kindOf(code) {
    if (code === 0 || code === 1) return 'clear';
    if (code === 2) return 'partly';
    if (code === 3) return 'cloudy';
    if (code === 45 || code === 48) return 'fog';
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
    if (code >= 95) return 'storm';
    return 'clear';
  }
  var ICON = { clear: ['☀️', '🌙'], partly: ['🌤️', '☁️'], cloudy: ['☁️', '☁️'], fog: ['🌫️', '🌫️'], rain: ['🌧️', '🌧️'], snow: ['❄️', '❄️'], storm: ['⛈️', '⛈️'] };
  var NAME = { clear: '맑음', partly: '구름 조금', cloudy: '흐림', fog: '안개', rain: '비', snow: '눈', storm: '천둥번개' };

  /* 알림 문구: 상황마다 [메인, 서브1, 서브2]. 메인이 기본, 서브는 가끔.
     돌리는 방식(CFG.rotate): 'cycle'  = 5분 칸마다 메인·메인·서브1·메인·메인·서브2 … 순서(예측 가능, TV마다 같음)
                              'random' = 5분마다 제비뽑기(메인 60% · 서브 20% · 20%) */
  var MSG = {
    rain:   ['비가 와요. 우산 챙기세요', '빗길 미끄러우니 천천히 걸어요', '비 오는 날엔 따뜻한 차 한 잔 어때요?'],
    storm:  ['천둥번개가 쳐요. 이동할 때 조심하세요', '번개가 칠 땐 실내가 안전해요', '비바람이 거세요. 우산 조심하세요'],
    snow:   ['눈이 와요. 길이 미끄러우니 조심하세요', '눈길엔 천천히 걸어요', '창밖에 눈이 와요. 잠깐 내다봐요'],
    fog:    ['안개가 짙어요. 출퇴근길 조심하세요', '시야가 흐려요. 운전은 천천히 해요', '안개가 걷히면 더 맑아질 거예요'],
    cold:   ['많이 추워요. 따뜻하게 입으세요', '목도리와 장갑 챙기셨나요?', '따뜻한 물을 자주 마셔요'],
    hot:    ['아주 더워요. 물 자주 마셔요', '더운 날엔 중간중간 쉬어가요', '시원한 곳에서 잠깐 쉬어요'],
    night:  ['퇴근길 조심히 가세요', '오늘도 수고했어요. 푹 쉬세요', '늦은 시간까지 고마워요'],
    clearHot:  ['맑고 더워요. 시원하게 지내세요', '햇볕이 강해요. 물 자주 마셔요', '시원한 음료 한 잔 어때요?'],
    clearCold: ['맑지만 쌀쌀해요. 따뜻하게 입으세요', '햇살은 좋은데 바람이 차요', '따뜻한 음료로 몸을 녹여요'],
    clear:  ['맑은 하루예요. 점심 산책 어때요?', '햇살이 좋아요. 창밖 한 번 봐요', '오늘도 좋은 하루 보내요'],
    partly: ['구름이 조금 있어요. 산책하기 좋아요', '하늘이 적당히 맑아요', '구름 사이로 햇살이 비쳐요'],
    cloudy: ['흐린 하루예요. 차분하게 보내요', '구름이 많아요. 우산 챙기면 마음 편해요', '흐려도 기분은 맑게 보내요'],
    wind2:  ['바람이 강해요. 옷깃을 여미세요', '바람에 날리는 물건을 조심해요', '창문과 현관문을 꼭 닫아요'],
    wind3:  ['강풍 주의! 이동할 때 조심하세요', '강풍이 불어요. 창가 물건을 정리해요', '간판·낙하물을 조심하세요'],
    dust1:  ['미세먼지가 나빠요. 마스크 챙기세요', '환기는 짧게 해요', '물을 자주 마셔요'],
    dust2:  ['미세먼지가 아주 나빠요. 마스크 꼭 쓰세요', '창문은 닫아 두세요', '점심 산책은 다음에 해요']
  };
  function windLv(a, g) { return (g >= 20 || a >= 14) ? 3 : (g >= 14 ? 2 : (g >= 10 ? 1 : 0)); }
  function msgKey(kind, t, night, wind, dust) {
    if (wind === 3) return 'wind3';
    if (kind === 'rain' || kind === 'storm' || kind === 'snow' || kind === 'fog') return kind;
    if (dust === 2) return 'dust2';
    if (wind === 2) return 'wind2';
    if (dust === 1) return 'dust1';
    if (t <= -5) return 'cold';
    if (t >= 30) return 'hot';
    if (night) return 'night';
    if (kind === 'clear') return t >= 24 ? 'clearHot' : (t <= 3 ? 'clearCold' : 'clear');
    return kind; /* partly, cloudy */
  }
  var slotOverride = null;
  function pickIdx() {
    if (slotOverride !== null) return slotOverride;
    var slot = Math.floor(Date.now() / 300000);
    if (CFG.rotate === 'random') { var r = Math.random(); return r < .6 ? 0 : (r < .8 ? 1 : 2); }
    var m = slot % 6; return m === 2 ? 1 : (m === 5 ? 2 : 0);
  }
  /* 바람: 지금 강하면 위 문구가 우선. 지금은 약하지만 6시간 안에 강풍이 예상되면 서브 문구 두 자리를 「곧 강해져요」로 바꾼다 */
  function phrase(st) {
    var key = msgKey(st.kind, st.temp, st.night && st.tod !== 'morning', st.wind, st.dust), arr = MSG[key].slice();
    if (st.fc && st.fc.length && st.wind < 3 && pickIdx() > 0) return st.fc[(pickIdx() - 1) % st.fc.length];
    if (st.wind === 1) arr[1] = '바람이 조금 불어요. 옷깃 여미세요';
    else if (st.wind < 2 && st.soon) { arr[1] = '곧 바람이 강해져요. 창가를 정리해요'; arr[2] = st.soon.h + '시쯤 강풍 예상. 이동 조심하세요'; }
    return arr[pickIdx()];
  }

  /* ── 장면 적용 ── */
  function setText(t) {
    var el = chip.querySelector('.t'); if (el.textContent === t) return;
    if (!chip.classList.contains('on')) { el.textContent = t; return; }
    el.style.opacity = 0; setTimeout(function () { el.textContent = t; el.style.opacity = 1; }, 450);
  }
  var lastSt = null, windPush = 0, rdir = -1;
  function refreshText() { if (lastSt) setText(phrase(lastSt)); }
  /* 구름 단계: 0 맑음 · 1 구름 조금 · 2 조금 흐림 · 3 흐림 · 4 많이 흐림 */
  var LVNAME = ['맑음', '구름 조금', '조금 흐림', '흐림', '많이 흐림'];
  var CL_N = [0, 0, 2, 5, 9], CL_OP = [0, 0, .34, .52, .62], CL_SPEED = [1, 1, 1.25, 2, 4.5], CL_BK = [0, 0, .05, .2, .34];
  var CL_COLOR = ['', '224,232,244', '204,214,232', '192,203,219', '156,168,188'], CL_SHADE = ['', '150,164,188', '136,150,176', '118,132,160', '96,110,138'];
  var SUN_LV = [1, .75, .4, 0, 0], MOON_LV = [1, .85, .6, .35, .15], TINT_LV = [0, .015, .035, .07, .11];
  function levelOfCover(c) { return c < 12 ? 0 : (c < 35 ? 1 : (c < 60 ? 2 : (c < 85 ? 3 : 4))); }
  function norm(st) {
    var kind = st.kind, lv = (typeof st.cloud === 'number') ? st.cloud : { clear: 0, partly: 1, cloudy: 3, fog: 0, rain: 4, snow: 3, storm: 4 }[kind];
    if (kind === 'clear' || kind === 'partly' || kind === 'cloudy') kind = lv === 0 ? 'clear' : (lv <= 2 ? 'partly' : 'cloudy');
    else if (kind === 'rain') lv = Math.max(lv, 3); else if (kind === 'snow') lv = Math.max(lv, 3); else if (kind === 'storm') lv = 4; else if (kind === 'fog') lv = Math.min(lv, 2);
    var a = +st.wavg || 0, g = +st.gust || 0;
    return { kind: kind, cloud: lv, temp: st.temp, night: !!st.night, golden: !!st.golden, wavg: a, gust: g, soon: st.soon || null, wind: windLv(a, g), tod: st.tod || (st.night ? 'night' : (st.golden ? 'evening' : 'day')), pm25: +st.pm25 || 0, dust: st.pm25 >= 76 ? 2 : (st.pm25 >= 36 ? 1 : 0), fc: st.fc || null };
  }
  function apply(st) {
    st = norm(st); lastSt = st;
    var kind = st.kind, lv = st.cloud, night = !!st.night, s = root.style;
    var set = function (n, v) { s.setProperty(n, v); sunL.style.setProperty(n, v); };
    var sunny = (kind === 'clear' || kind === 'partly') && !night;
    var moony = night && (kind === 'clear' || kind === 'partly' || kind === 'cloudy' || kind === 'fog');
    var skyOn = (kind === 'clear' || kind === 'partly' || kind === 'cloudy') && lv <= 2;
    ['morning', 'day', 'evening', 'night'].forEach(function (n) { sunL.classList.toggle(n, skyOn && st.tod === n); });
    set('--sun', (sunny && st.tod === 'day') ? SUN_LV[lv] : 0);   /* 아침·해질녘의 해는 아래 모서리에 따로 그린다 */
    set('--dust', [0, .3, .5][st.dust]);
    var du = chip.querySelector('.du');
    du.className = 'du' + (st.dust ? ' on' : '') + (st.dust === 2 ? ' d2' : '');
    du.textContent = st.dust ? '😷 초미세 ' + (st.dust === 2 ? '매우 나쁨' : '나쁨') : '';
    set('--moonv', moony ? (kind === 'fog' ? .5 : MOON_LV[lv]) : 0);
    set('--sc', st.golden ? '255,164,84' : '255,212,110');
    var showN = (kind === 'fog') ? 0 : CL_N[lv];
    var stormy = kind === 'storm', rainy = kind === 'rain', snowy = kind === 'snow';
    set('--cc', stormy ? '104,114,134' : (rainy ? '158,170,188' : (snowy ? '210,218,229' : (CL_COLOR[lv] || '236,241,248'))));
    set('--cs2', stormy ? '52,60,80' : (rainy ? '104,118,142' : (snowy ? '150,164,188' : (CL_SHADE[lv] || '150,164,188'))));
    var wl = st.wind; windPush = [0, .25, .55, 1][wl]; rdir = wl > 0 ? 1 : -1;
    set('--cs', ((CL_SPEED[lv] || 1) * [1, .7, .45, .3][wl]).toFixed(3));
    windEls.forEach(function (el, i) { el.style.opacity = i < [0, 0, 6, 14][wl] ? 1 : 0; });
    set('--bk', stormy ? .5 : (rainy ? .38 : (snowy ? .22 : CL_BK[lv])));
    set('--cloud', showN > 0 ? 1 : 0);
    cloudEls.forEach(function (el, i) { el.style.opacity = i < showN ? (stormy ? .8 : CL_OP[lv]) : 0; });
    set('--fog', kind === 'fog' ? 1 : 0);
    set('--warm', 0);
    var tint = (kind === 'clear' || kind === 'partly' || kind === 'cloudy') ? TINT_LV[lv] : ({ fog: .05, rain: .14, snow: .05, storm: .24 }[kind] || 0);
    if (night) tint += .12;
    set('--tint', Math.min(.34, tint).toFixed(2));
    set('--tintc', night ? '10,18,48' : (kind === 'snow' ? '60,80,120' : '24,34,60'));
    startParticles(kind === 'rain' ? 'rain' : (kind === 'storm' ? 'storm' : (kind === 'snow' ? 'snow' : (sunny ? 'motes' : (moony && lv <= 2 ? 'stars' : null)))));
    var ic = (kind === 'partly' && lv === 2) ? '⛅' : ICON[kind][night ? 1 : 0];
    chip.querySelector('.i').textContent = (kind === 'clear' && night) ? '🌙' : ic;
    chip.querySelector('b').textContent = Math.round(st.temp) + '°';
    chip.querySelector('.p').textContent = CFG.place + ' · ' + (night && kind === 'clear' ? '맑은 밤' : ((kind === 'clear' || kind === 'partly' || kind === 'cloudy') ? LVNAME[lv] : NAME[kind]));
    var wd = chip.querySelector('.wd');
    wd.className = 'wd' + (wl >= 2 ? ' on' : '') + (wl === 3 ? ' w3' : '');
    wd.textContent = wl === 3 ? '💨 강풍 주의 ' + Math.round(Math.max(st.gust, st.wavg)) + 'm/s' : '💨 ' + Math.round(st.gust) + 'm/s';
    setText(phrase(st));
    chip.classList.add('on');
  }

  /* ── 비·눈·먼지빛·별 입자 ── */
  function resize() {
    cv.width = innerWidth; cv.height = innerHeight;
    var u = Math.min(innerWidth / 1920, innerHeight / 1080);
    root.style.setProperty('--u', u.toFixed(4)); root.style.setProperty('--oy', ((innerHeight - 1080 * u) / 2).toFixed(1) + 'px');
  }
  addEventListener('resize', resize); resize();
  function startParticles(m) {
    mode = m; parts = []; cancelAnimationFrame(raf); cx.clearRect(0, 0, cv.width, cv.height);
    if (!m) return;
    var n = { snow: 70, storm: 200, rain: 130, motes: 14, stars: 36 }[m];
    for (var i = 0; i < n; i++) parts.push(spawn(true));
    last = performance.now(); loop(last);
  }
  var last = 0, flash = 0, clock = 0;
  function spawn(init) {
    var H = cv.height, W = cv.width, sc = H / 1080, left = root.classList.contains('left');
    if (mode === 'snow') return { x: Math.random() * W, y: init ? Math.random() * H : -10, r: (1.6 + Math.random() * 3.4) * sc, v: (22 + Math.random() * 38) * sc, ph: Math.random() * 6.28 };
    if (mode === 'motes') {
      var f = Math.pow(Math.random(), .7) * W;
      return { x: left ? W - f : f, y: init ? Math.random() * H : -8, r: (1.4 + Math.random() * 3) * sc, vx: (left ? 1 : -1) * (4 + Math.random() * 9) * sc, vy: (7 + Math.random() * 13) * sc, ph: Math.random() * 6.28, sp: .6 + Math.random() * 1.2 };
    }
    if (mode === 'stars') return { x: Math.random() * W, y: Math.random() * H * .62, r: (.9 + Math.random() * 1.9) * sc, ph: Math.random() * 6.28, sp: .5 + Math.random() * 1.4 };
    return { x: Math.random() * (W + 300) - (rdir > 0 ? 300 : 0), y: init ? Math.random() * H : -40, l: (22 + Math.random() * 30) * sc, v: (900 + Math.random() * 500) * sc, a: .22 + Math.random() * .3 };
  }
  function loop(t) {
    var dt = Math.min(.05, (t - last) / 1000); last = t; clock += dt;
    var W = cv.width, H = cv.height, i, p, a, g;
    cx.clearRect(0, 0, W, H);
    if (mode === 'motes') {
      for (i = 0; i < parts.length; i++) {
        p = parts[i]; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.y > H + 8 || p.x < -10 || p.x > W + 10) { parts[i] = spawn(false); continue; }
        a = .08 + .32 * (.5 + .5 * Math.sin(clock * p.sp + p.ph));
        g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.2);
        g.addColorStop(0, 'rgba(255,214,110,' + a.toFixed(2) + ')'); g.addColorStop(1, 'rgba(255,214,110,0)');
        cx.fillStyle = g; cx.beginPath(); cx.arc(p.x, p.y, p.r * 3.2, 0, 6.283); cx.fill();
      }
    } else if (mode === 'stars') {
      cx.shadowColor = 'rgba(180,200,255,.8)'; cx.shadowBlur = 6;
      for (i = 0; i < parts.length; i++) {
        p = parts[i]; a = .15 + .45 * (.5 + .5 * Math.sin(clock * p.sp + p.ph));
        cx.fillStyle = 'rgba(222,233,255,' + a.toFixed(2) + ')';
        cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill();
      }
      cx.shadowBlur = 0;
    } else if (mode === 'snow') {
      cx.fillStyle = 'rgba(255,255,255,.92)'; cx.shadowColor = 'rgba(80,100,140,.45)'; cx.shadowBlur = 4;
      for (i = 0; i < parts.length; i++) {
        p = parts[i]; p.y += p.v * dt; p.ph += dt * 1.4; p.x += (Math.sin(p.ph) * 18 + windPush * 150 * (H / 1080)) * dt; if (p.x > W + 12) p.x = -12;
        if (p.y > H + 10) parts[i] = spawn(false);
        cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill();
      }
      cx.shadowBlur = 0;
    } else if (mode) {
      cx.lineCap = 'round'; cx.lineWidth = Math.max(1.4, H / 700);
      for (i = 0; i < parts.length; i++) {
        p = parts[i]; p.y += p.v * dt; p.x += rdir * p.v * (.18 + windPush * .42) * dt;
        if (p.y > H + 40 || p.x < -60 || p.x > W + 360) { parts[i] = spawn(false); continue; }
        cx.strokeStyle = 'rgba(100,128,168,' + p.a + ')'; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - rdir * p.l * (.18 + windPush * .42), p.y - p.l); cx.stroke();
      }
      if (mode === 'storm') { flash -= dt; if (flash < -5 && Math.random() < .01) flash = .18; if (flash > 0) { cx.fillStyle = 'rgba(255,255,255,' + (flash * 1.6).toFixed(2) + ')'; cx.fillRect(0, 0, W, H); } }
    }
    raf = requestAnimationFrame(loop);
  }

  /* ── 날씨 읽기 ── */
  function fromApi(j) {
    var c = j.current, d = j.daily, now = c.time, night = c.is_day === 0, golden = false;
    try {
      var tt = function (s) { return new Date(s).getTime(); }, n = tt(now), sr = tt(d.sunrise[0]), ss = tt(d.sunset[0]);
      golden = (n >= sr && n - sr < 75 * 60e3) || (n <= ss && ss - n < 75 * 60e3);
    } catch (e) {}
    var soon = null;
    try {
      if (c.wind_gusts_10m < 14) {
        var ht = j.hourly.time, hg = j.hourly.wind_gusts_10m, t0 = 0;
        while (t0 < ht.length && ht[t0] <= c.time) t0++;
        for (var i2 = t0; i2 < Math.min(ht.length, t0 + 6); i2++) if (hg[i2] >= 14) { soon = { h: parseInt(ht[i2].slice(11, 13), 10), g: hg[i2] }; break; }
      }
    } catch (e) {}
    var tod = golden ? 'evening' : (night ? 'night' : 'day'), fc = [];
    try {
      var tn = new Date(now).getTime(), r0 = new Date(d.sunrise[0]).getTime(), s0 = new Date(d.sunset[0]).getTime();
      tod = (tn >= r0 - 30 * 60e3 && tn < r0 + 3 * 3600e3) ? 'morning' : ((tn > s0 - 90 * 60e3 && tn <= s0 + 30 * 60e3) ? 'evening' : (night ? 'night' : 'day'));
      var hh = j.hourly, i3 = 0;
      while (i3 < hh.time.length && hh.time[i3] <= now) i3++;
      for (; i3 < hh.time.length && hh.time[i3].slice(0, 10) === now.slice(0, 10) && +hh.time[i3].slice(11, 13) <= 21; i3++) {
        if (hh.precipitation_probability[i3] >= 60 && kindOf(c.weather_code) !== 'rain' && kindOf(c.weather_code) !== 'snow') {
          fc.push(+hh.time[i3].slice(11, 13) + '시쯤 ' + (kindOf(hh.weather_code[i3]) === 'snow' ? '눈' : '비') + ' 소식, 우산 챙기세요'); break; }
      }
      var df = Math.round(d.temperature_2m_max[1] - d.temperature_2m_max[0]);
      if (df <= -5) fc.push('내일은 오늘보다 ' + (-df) + '° 더 추워요'); else if (df >= 5) fc.push('내일은 오늘보다 ' + df + '° 따뜻해요');
    } catch (e) {}
    return { tod: tod, fc: fc, wavg: c.wind_speed_10m, gust: c.wind_gusts_10m, soon: soon, kind: kindOf(c.weather_code), cloud: (typeof c.cloud_cover === 'number') ? levelOfCover(c.cloud_cover) : undefined, temp: c.temperature_2m, night: night, golden: golden };
  }
  function load() {
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + CFG.lat + '&longitude=' + CFG.lon +
      '&current=temperature_2m,weather_code,cloud_cover,is_day,wind_speed_10m,wind_gusts_10m&hourly=wind_gusts_10m,precipitation_probability,weather_code&wind_speed_unit=ms&daily=sunrise,sunset,temperature_2m_max&timezone=Asia%2FSeoul&forecast_days=2';
    var air = fetch('https://air-quality-api.open-meteo.com/v1/air-quality?latitude=' + CFG.lat + '&longitude=' + CFG.lon + '&current=pm2_5&timezone=Asia%2FSeoul', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) { return j.current.pm2_5; }).catch(function () { return 0; });
    air = Promise.race([air, new Promise(function (ok) { setTimeout(function () { ok(0); }, 6000); })]);
    fetch(url, { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) {
      var st = fromApi(j); return air.then(function (pm) { st.pm25 = pm; try { localStorage.setItem('wx-last', JSON.stringify(st)); } catch (e) {} apply(st); });
    }).catch(function () {
      var st = null; try { st = JSON.parse(localStorage.getItem('wx-last')); } catch (e) {}
      apply(st || { kind: 'clear', temp: 5, night: false });
    });
  }

  window.Weather = {
    preview: function (kind, temp, night, golden, cloud, wind) { wind = wind || {}; apply({ kind: kind, temp: temp, night: !!night, golden: !!golden, cloud: cloud, wavg: wind.wavg, gust: wind.gust, soon: wind.soon }); },
    side: function (s) { root.classList.toggle('left', s === 'left'); sunL.classList.toggle('left', s === 'left'); moonFlip(); },
    next: function (i) { slotOverride = (typeof i === 'number') ? i : ((slotOverride === null ? 0 : slotOverride) + 1) % 3; refreshText(); },
    reload: load
  };
  setInterval(function () { if (slotOverride === null) refreshText(); }, CFG.msgEvery);
  if (Q.get('msg') !== null) slotOverride = parseInt(Q.get('msg'), 10) || 0;
  if (Q.get('wx')) apply({ kind: Q.get('wx'), temp: parseFloat(Q.get('temp') || '5'), night: Q.get('night') === '1', golden: Q.get('golden') === '1', cloud: Q.get('cloud') !== null ? parseInt(Q.get('cloud'), 10) : undefined, wavg: parseFloat(Q.get('wavg') || '0'), gust: parseFloat(Q.get('gust') || '0'), soon: Q.get('soon') ? { h: parseInt(Q.get('soon'), 10), g: 16 } : null, tod: Q.get('tod'), pm25: parseFloat(Q.get('pm') || '0'), fc: Q.get('fc') ? [Q.get('fc')] : null });
  else { load(); setInterval(load, CFG.refresh); }
})();
