/* 날씨 겹침층 — 덱 맨 위에 투명하게 얹혀서, 슬라이드를 하나도 고치지 않고 모든 장에 오늘 날씨를 입힌다.
   · 날씨: Open-Meteo(무료·키 없음) 서울 강남구 현재값 + 일출·일몰. 30분마다 다시 읽고, 못 읽으면 마지막 값 → 그것도 없으면 「맑음」.
   · 장면: 맑음(모서리에서 내리쬐는 햇빛) · 구름 조금 · 흐림 · 안개 · 비 · 눈 · 천둥 · 맑은 밤(은은한 달빛)
   · 모퉁이 알림: 기온 + 한 줄 문구
   · 시험: 주소 ?wx=rain&temp=7 (clear partly cloudy fog rain snow storm, 밤은 &night=1, 해질녘 &golden=1, 해 위치 &side=left, 달 모양 &phase=0~1, 구름 단계 &cloud=0~4)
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
    '.cl{position:absolute;left:0;height:0;opacity:0;transition:opacity 3s ease;animation:wxdrift linear infinite;animation-duration:calc(var(--d)*var(--cs,1))}' +
    '.cl>i{position:absolute;display:block;border-radius:50%;filter:blur(.28vmax);' +
      'background:radial-gradient(circle at 50% 38%,rgba(var(--cc),.5) 0%,rgba(var(--cc),.62) 60%,rgba(var(--cc),.55) 80%,rgba(var(--cc),0) 100%)}' +
    '.cl>u{position:absolute;display:block;left:0;right:0;bottom:0;height:34%;border-radius:50%;filter:blur(.8vmax);background:radial-gradient(closest-side,rgba(var(--cs2),.5),rgba(var(--cs2),0))}' +
    '@keyframes wxdrift{from{transform:translateX(-52vmax)}to{transform:translateX(128vmax)}}' +
    '.wx-blanket{position:absolute;left:-10%;right:-10%;top:-6%;height:70%;opacity:var(--bk,0);transition:opacity 3s ease;' +
      'background:linear-gradient(180deg,rgba(var(--cc),.95) 0%,rgba(var(--cc),.62) 42%,rgba(var(--cc),0) 100%)}' +
    '.wx-blanket i{position:absolute;display:block;border-radius:50%;filter:blur(3vmax);background:rgba(var(--cs2),.45);animation:wxmottle ease-in-out infinite alternate}' +
    '@keyframes wxmottle{from{transform:translate(-3vmax,0) scale(1)}to{transform:translate(3vmax,1vmax) scale(1.12)}}' +
    /* 알림 상자: 기본은 위 가운데. 크기는 슬라이드(1920×1080) 기준 px 이고 화면이 달라지면 --u 로 같이 줄고 는다 */
    '#wx #wx-chip{position:absolute;left:50%;top:calc(var(--oy,0px) + var(--u,1)*14px);transform:translateX(-50%);display:flex;align-items:center;gap:calc(var(--u,1)*14px);' +
      'padding:calc(var(--u,1)*9px) calc(var(--u,1)*28px) calc(var(--u,1)*9px) calc(var(--u,1)*20px);border-radius:999px;' +
      'background:rgba(255,255,255,.94);box-shadow:0 calc(var(--u,1)*6px) calc(var(--u,1)*22px) rgba(20,30,50,.16);font:700 calc(var(--u,1)*26px)/1.2 "Noto Sans KR","Malgun Gothic",sans-serif;color:#1f2a37;letter-spacing:-.02em;white-space:nowrap;opacity:0;transition:opacity 1.2s}' +
    '#wx.br #wx-chip{left:auto;top:auto;transform:none;right:calc(var(--u,1)*28px);bottom:calc(var(--oy,0px) + var(--u,1)*22px)}#wx.tl #wx-chip{left:calc(var(--u,1)*28px);transform:none}' +
    '#wx #wx-chip.on{opacity:1}#wx-chip .i{font-size:1.3em}#wx-chip b{font-size:1.2em;font-weight:800}#wx-chip .p{color:#6b7787;font-weight:600;font-size:.74em}#wx-chip .t{font-weight:700;transition:opacity .45s}';
  document.head.appendChild(css);

  var root = document.createElement('div'); root.id = 'wx';
  if (CFG.side === 'left') root.className = 'left';
  if (Q.get('chip') === 'br' || Q.get('chip') === 'tl') root.classList.add(Q.get('chip'));
  root.innerHTML = '<div class="wx-tint"></div><div class="wx-warm"></div>' +
    '<div class="wx-moon"><div class="halo"></div><div class="o" id="wx-mo"></div><div class="disc"></div></div>' +
    '<div class="wx-fog"></div><canvas id="wx-cv"></canvas>' +
    '<div id="wx-chip"><span class="i"></span><b></b><span class="p"></span><span class="t"></span></div>';
  var sunL = document.createElement('div'); sunL.id = 'wxs'; if (CFG.side === 'left') sunL.className = 'left';
  sunL.innerHTML = '<div class="wx-sun"><div class="halo"></div><div class="o" id="wx-so"></div><div class="disc"></div></div><div class="wx-clouds"></div>';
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
  var CTOP = [1, 9, 17, 4, 13, 22, 7, 19, 11], CW = [22, 30, 26, 34, 24, 32, 28, 36, 30];
  var PUFF = [[0, .38, .46], [.2, .12, .56], [.42, 0, .62], [.66, .14, .52], [.78, .4, .42]];
  var bl = document.createElement('div'); bl.className = 'wx-blanket';
  bl.innerHTML = '<i style="left:4%;top:8%;width:38%;height:34%;animation-duration:19s"></i><i style="left:40%;top:2%;width:34%;height:40%;animation-duration:25s;animation-delay:-7s"></i><i style="left:66%;top:12%;width:36%;height:32%;animation-duration:22s;animation-delay:-12s"></i>';
  clouds.appendChild(bl);
  for (var k = 0; k < 9; k++) {
    var c = document.createElement('div'); c.className = 'cl';
    c.style.top = CTOP[k] + 'vmax'; c.style.width = CW[k] + 'vmax'; c.style.setProperty('--d', (150 + (k % 4) * 34) + 's');
    c.style.animationDelay = (-(k * 41) % 150) + 's';
    c.innerHTML = '<u></u>' + PUFF.map(function (q) {
      var w = q[2] * CW[k], h = w * .8;
      return '<i style="left:' + (q[0] * CW[k]).toFixed(1) + 'vmax;top:' + (q[1] * CW[k] * .5).toFixed(1) + 'vmax;width:' + w.toFixed(1) + 'vmax;height:' + h.toFixed(1) + 'vmax"></i>';
    }).join('');
    c.querySelector('u').style.cssText = 'left:6%;right:6%;bottom:-' + (CW[k] * .12).toFixed(1) + 'vmax;height:' + (CW[k] * .22).toFixed(1) + 'vmax';
    clouds.appendChild(c); cloudEls.push(c);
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
    cloudy: ['흐린 하루예요. 차분하게 보내요', '구름이 많아요. 우산 챙기면 마음 편해요', '흐려도 기분은 맑게 보내요']
  };
  function msgKey(kind, t, night) {
    if (kind === 'rain' || kind === 'storm' || kind === 'snow' || kind === 'fog') return kind;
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
  function phrase(kind, t, night) { return MSG[msgKey(kind, t, night)][pickIdx()]; }

  /* ── 장면 적용 ── */
  function setText(t) {
    var el = chip.querySelector('.t'); if (el.textContent === t) return;
    if (!chip.classList.contains('on')) { el.textContent = t; return; }
    el.style.opacity = 0; setTimeout(function () { el.textContent = t; el.style.opacity = 1; }, 450);
  }
  var lastSt = null;
  function refreshText() { if (lastSt) setText(phrase(lastSt.kind, lastSt.temp, !!lastSt.night)); }
  /* 구름 단계: 0 맑음 · 1 구름 조금 · 2 조금 흐림 · 3 흐림 · 4 많이 흐림 */
  var LVNAME = ['맑음', '구름 조금', '조금 흐림', '흐림', '많이 흐림'];
  var CL_N = [0, 3, 5, 7, 9], CL_OP = [0, .7, .85, .95, 1], CL_SPEED = [1, 1, 1.25, 2, 4.5], CL_BK = [0, 0, .08, .36, .6];
  var CL_COLOR = ['', '236,241,248', '218,226,239', '192,203,219', '156,168,188'], CL_SHADE = ['', '150,164,188', '136,150,176', '118,132,160', '96,110,138'];
  var SUN_LV = [1, .75, .4, 0, 0], MOON_LV = [1, .85, .6, .35, .15], TINT_LV = [0, .02, .05, .1, .16];
  function levelOfCover(c) { return c < 12 ? 0 : (c < 35 ? 1 : (c < 60 ? 2 : (c < 85 ? 3 : 4))); }
  function norm(st) {
    var kind = st.kind, lv = (typeof st.cloud === 'number') ? st.cloud : { clear: 0, partly: 1, cloudy: 3, fog: 0, rain: 4, snow: 3, storm: 4 }[kind];
    if (kind === 'clear' || kind === 'partly' || kind === 'cloudy') kind = lv === 0 ? 'clear' : (lv <= 2 ? 'partly' : 'cloudy');
    else if (kind === 'rain') lv = Math.max(lv, 3); else if (kind === 'snow') lv = Math.max(lv, 3); else if (kind === 'storm') lv = 4; else if (kind === 'fog') lv = Math.min(lv, 2);
    return { kind: kind, cloud: lv, temp: st.temp, night: !!st.night, golden: !!st.golden };
  }
  function apply(st) {
    st = norm(st); lastSt = st;
    var kind = st.kind, lv = st.cloud, night = !!st.night, s = root.style;
    var set = function (n, v) { s.setProperty(n, v); sunL.style.setProperty(n, v); };
    var sunny = (kind === 'clear' || kind === 'partly') && !night;
    var moony = night && (kind === 'clear' || kind === 'partly' || kind === 'cloudy' || kind === 'fog');
    set('--sun', sunny ? SUN_LV[lv] : 0);
    set('--moonv', moony ? (kind === 'fog' ? .5 : MOON_LV[lv]) : 0);
    set('--sc', st.golden ? '255,164,84' : '255,212,110');
    var showN = (kind === 'fog') ? 0 : CL_N[lv];
    var stormy = kind === 'storm', rainy = kind === 'rain', snowy = kind === 'snow';
    set('--cc', stormy ? '104,114,134' : (rainy ? '158,170,188' : (snowy ? '210,218,229' : (CL_COLOR[lv] || '236,241,248'))));
    set('--cs2', stormy ? '52,60,80' : (rainy ? '104,118,142' : (snowy ? '150,164,188' : (CL_SHADE[lv] || '150,164,188'))));
    set('--cs', CL_SPEED[lv] || 1);
    set('--bk', stormy ? .7 : (rainy ? .55 : (snowy ? .32 : CL_BK[lv])));
    set('--cloud', showN > 0 ? 1 : 0);
    cloudEls.forEach(function (el, i) { el.style.opacity = i < showN ? (stormy ? 1 : CL_OP[lv]) : 0; });
    set('--fog', kind === 'fog' ? 1 : 0);
    set('--warm', st.golden && sunny ? 1 : 0);
    var tint = (kind === 'clear' || kind === 'partly' || kind === 'cloudy') ? TINT_LV[lv] : ({ fog: .05, rain: .14, snow: .05, storm: .24 }[kind] || 0);
    if (night) tint += .12;
    set('--tint', Math.min(.34, tint).toFixed(2));
    set('--tintc', night ? '10,18,48' : (kind === 'snow' ? '60,80,120' : '24,34,60'));
    startParticles(kind === 'rain' ? 'rain' : (kind === 'storm' ? 'storm' : (kind === 'snow' ? 'snow' : (sunny ? 'motes' : (moony && lv <= 2 ? 'stars' : null)))));
    var ic = (kind === 'partly' && lv === 2) ? '⛅' : ICON[kind][night ? 1 : 0];
    chip.querySelector('.i').textContent = (kind === 'clear' && night) ? '🌙' : ic;
    chip.querySelector('b').textContent = Math.round(st.temp) + '°';
    chip.querySelector('.p').textContent = CFG.place + ' · ' + (night && kind === 'clear' ? '맑은 밤' : ((kind === 'clear' || kind === 'partly' || kind === 'cloudy') ? LVNAME[lv] : NAME[kind]));
    setText(phrase(kind, st.temp, night));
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
    return { x: Math.random() * (W + 300), y: init ? Math.random() * H : -40, l: (22 + Math.random() * 30) * sc, v: (900 + Math.random() * 500) * sc, a: .22 + Math.random() * .3 };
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
        p = parts[i]; p.y += p.v * dt; p.ph += dt * 1.4; p.x += Math.sin(p.ph) * 18 * dt;
        if (p.y > H + 10) parts[i] = spawn(false);
        cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill();
      }
      cx.shadowBlur = 0;
    } else if (mode) {
      cx.lineCap = 'round'; cx.lineWidth = Math.max(1.4, H / 700);
      for (i = 0; i < parts.length; i++) {
        p = parts[i]; p.y += p.v * dt; p.x -= p.v * .18 * dt;
        if (p.y > H + 40 || p.x < -60) { parts[i] = spawn(false); continue; }
        cx.strokeStyle = 'rgba(100,128,168,' + p.a + ')'; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x + p.l * .18, p.y - p.l); cx.stroke();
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
    return { kind: kindOf(c.weather_code), cloud: (typeof c.cloud_cover === 'number') ? levelOfCover(c.cloud_cover) : undefined, temp: c.temperature_2m, night: night, golden: golden };
  }
  function load() {
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + CFG.lat + '&longitude=' + CFG.lon +
      '&current=temperature_2m,weather_code,cloud_cover,is_day&daily=sunrise,sunset&timezone=Asia%2FSeoul&forecast_days=1';
    fetch(url, { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) {
      var st = fromApi(j); try { localStorage.setItem('wx-last', JSON.stringify(st)); } catch (e) {} apply(st);
    }).catch(function () {
      var st = null; try { st = JSON.parse(localStorage.getItem('wx-last')); } catch (e) {}
      apply(st || { kind: 'clear', temp: 5, night: false });
    });
  }

  window.Weather = {
    preview: function (kind, temp, night, golden, cloud) { apply({ kind: kind, temp: temp, night: !!night, golden: !!golden, cloud: cloud }); },
    side: function (s) { root.classList.toggle('left', s === 'left'); sunL.classList.toggle('left', s === 'left'); moonFlip(); },
    next: function (i) { slotOverride = (typeof i === 'number') ? i : ((slotOverride === null ? 0 : slotOverride) + 1) % 3; refreshText(); },
    reload: load
  };
  setInterval(function () { if (slotOverride === null) refreshText(); }, CFG.msgEvery);
  if (Q.get('msg') !== null) slotOverride = parseInt(Q.get('msg'), 10) || 0;
  if (Q.get('wx')) apply({ kind: Q.get('wx'), temp: parseFloat(Q.get('temp') || '5'), night: Q.get('night') === '1', golden: Q.get('golden') === '1', cloud: Q.get('cloud') !== null ? parseInt(Q.get('cloud'), 10) : undefined });
  else { load(); setInterval(load, CFG.refresh); }
})();
