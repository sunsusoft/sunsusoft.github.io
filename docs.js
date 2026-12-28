// docs.js: the HTML that litehtml typesets. Box colours with an alpha of 40..fe carry a height for the 3D view.
const base = `<style>
body{margin:0;padding:34px;font:400 15px/1.6 Pretendard;color:#1d2129}
h1{font-size:44px;line-height:1.14;font-weight:800;margin:0 0 14px}h2{font-size:19px;font-weight:800;margin:26px 0 8px}p{margin:0 0 12px}
table{width:100%;border-collapse:collapse}td{padding:9px 4px;border-bottom:1px solid #e3e6ea}td:first-child{width:30%}a{color:#1b64ff;text-decoration:none}a:hover{background:#dfe9ff}
b,strong{font-weight:800}small{font-size:13px;color:#6b7684}</style>`;

export const homeDoc = base + `<style>
.top{display:flex;justify-content:space-between;margin-bottom:30px}
.g{display:grid;grid-template-columns:3fr 2fr;gap:10px;margin:20px 0 14px}
.g div{border-radius:12px;padding:14px 16px;color:#fff;font-weight:800;font-size:18px;height:62px}
.o{background:#1b64ffb8}.c{background:#0b2a8f82}.s{background:#1f9d636e}.n{background:#0a7d5cc0}
.r{display:flex;gap:6px;align-items:flex-end;margin-bottom:16px}.r div{flex:1;border-radius:5px}</style>
<div class="top"><b>순수소프트</b><small>ian, estaid</small></div>
<h1>매일 쓰는 앱을<br>만듭니다</h1>
<p>문서를 보고, 도면을 재고, 필요한 물건을 설계하는 앱입니다. 광고와 회원 가입이 없습니다.</p>
<div class="g"><div class="o">순수오피스</div><div class="c">순수CAD</div><div class="s">순수3D</div><div class="n">광고 없음</div></div>
<div class="r">${[34, 58, 44, 80, 62, 96, 50, 72, 40, 88, 66, 54].map((h, i) => `<div style="height:${14 + h * .34}px;background:${['#1b64ff', '#bfe9ff', '#1f9d63', '#0a7d5c'][i % 4]}${Math.round(235 - h).toString(16)}"></div>`).join('')}</div>
<table><tr><td><a href="#office"><b>순수오피스</b></a></td><td>한글, 워드, 엑셀, 파워포인트, PDF</td></tr><tr><td><a href="#cad"><b>순수CAD</b></a></td><td>DWG, DXF 도면 보기와 편집</td></tr><tr><td><a href="#three-d"><b>순수3D</b></a></td><td>손가락과 AI로 하는 3D 설계</td></tr></table>`;

const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
export const officeDoc = ({ title }) => base + `<style>.k{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0}.k div{flex:1 1 130px;background:#eef3ff;border-radius:10px;padding:12px 14px}.k b{font-size:22px;display:block;color:#1b64ff}
td:first-child{width:12%}.q{background:#fff4d1;border-radius:10px;padding:14px 16px;margin:16px 0}</style>
<small>새별동 소식</small><h1>${esc(title) || '제목 없음'}</h1>
<p>추운 겨울, 이웃과 나누는 한 주를 엽니다. 쓰지 않는 물건과 따뜻한 반찬을 가지고 마을회관으로 와 주세요. 처음 오시는 분도 환영합니다.</p>
<div class="k"><div><b>토요일</b>오전 10시부터</div><div><b>마을회관</b>1층 큰방</div><div><b>누구나</b>신청 없이</div></div>
<h2>이렇게 진행합니다</h2><table><tr><td><b>월</b></td><td>나눌 물건 받기</td></tr><tr><td><b>수</b></td><td>물건 정리와 가격표 떼기</td></tr><tr><td><b>토</b></td><td>나눔 장터와 점심</td></tr></table>
<div class="q"><b>알림</b> 큰 가구는 사진을 먼저 보내 주세요.</div>
<h2>함께해 주세요</h2><p>반나절만 도와주셔도 큰 힘이 됩니다. 장터가 끝나면 남은 물건은 필요한 곳에 전합니다.</p>`;

// 1px = 20mm
export const PLAN = { unit: 20 };
export const planDoc = ({ living, depth }) => {
  const W = living + 250, H = depth, m = (a, b) => (a * b * 400 / 1e6).toFixed(1) + '㎡', top = Math.round(H * .56), bot = H - top, bed = Math.round(W * .42), bath = 96;
  const room = (x, y, w, h, n, inner = '') => `<div class="r" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><b>${n}</b><br><small>${m(w, h)}</small>${inner}</div>`;
  const it = (x, y, w, h, r = 4) => `<div class="i" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${r}px"></div>`;
  return `<style>body{margin:0;font:400 14px/1.35 Pretendard;color:#14245e}.p{position:relative;width:${W}px;height:${H}px;background:#fff}.r{position:absolute;box-sizing:border-box;border:3px solid #14245e;padding:12px;background:#f4f7ff}.i{position:absolute;border:1px solid #14245e;background:#dbe5ff}b{font-weight:800;font-size:17px}small{font-size:13px}</style><div class="p">
${room(0, 0, living, top, '거실', it(living * .2, top - 52, living * .5, 40, 8) + it(living * .32, top - 104, living * .26, 34, 17) + it(living - 38, 50, 18, top * .4))}
${room(living, 0, 250, top, '주방', it(250 - 48, 14, 32, top - 40) + it(56, top * .45, 104, 58, 10) + it(66, top * .45 - 22, 22, 16, 5) + it(126, top * .45 - 22, 22, 16, 5) + it(66, top * .45 + 64, 22, 16, 5) + it(126, top * .45 + 64, 22, 16, 5))}
${room(0, top, bed, bot, '침실', it(bed - 122, 16, 100, bot - 50, 8) + it(bed - 114, 24, 38, 26, 5) + it(bed - 68, 24, 38, 26, 5))}
${room(bed, top, bath, bot, '욕실', it(16, bot - 74, 58, 52, 22))}
${room(bed + bath, top, W - bed - bath, bot, '서재', it(W - bed - bath - 130, bot - 56, 112, 34) + it(W - bed - bath - 90, bot - 88, 28, 26, 13))}</div>`;
};

// 칸막이 정리함: 벽마다 상자 하나. 1px = 0.5mm
export const trayDoc = ({ w, d, h, n }) => {
  const t = 10, a = v => (255 - v).toString(16).padStart(2, '0'), out = [];
  const box = (x, y, W, D, c, z) => out.push(`<div style="left:${x}px;top:${y}px;width:${W}px;height:${D}px;background:${c}${a(z)}"></div>`);
  box(0, 0, w, d, '#e9ecf2', 5);
  box(0, 0, w, t, '#1b64ff', h); box(0, d - t, w, t, '#1b64ff', h); box(0, t, t, d - t * 2, '#1b64ff', h); box(w - t, t, t, d - t * 2, '#1b64ff', h);
  const low = Math.round(h * .82), mid = Math.round(d * .55), step = (w - t) / n;
  for (let i = 1; i < n; i++) box(Math.round(i * step), t, t, d - t * 2, '#bfe9ff', low);
  box(t, mid, Math.round(step) - t, t, '#bfe9ff', low);
  return `<style>body{margin:0}.p{position:relative;width:${w}px;height:${d}px}.p div{position:absolute}</style><div class="p">${out.join('')}</div>`;
};


// 스캔한 신청서. hide: 이름, 전화번호, 주소를 가린 상태
export const scanDoc = hide => {
  const v = (t, w) => hide ? `<div class="m" style="width:${w}px"></div>` : t;
  return base + `<style>h1{font-size:34px}td:first-child{width:28%}.m{background:#17191d;height:22px;border-radius:4px}.b{border:2px solid #1d2129;border-radius:8px;padding:14px 16px;margin:18px 0}</style>
<small>새별문화센터</small><h1>겨울 강좌 신청서</h1><p>아래 내용을 확인하고 서명한 뒤 센터로 보내 주세요. 수업은 매주 화요일 저녁에 열립니다.</p>
<table><tr><td><b>강좌</b></td><td>처음 배우는 수채화</td></tr><tr><td><b>이름</b></td><td>${v('김새별', 76)}</td></tr><tr><td><b>전화번호</b></td><td>${v('010-0000-0000', 150)}</td></tr><tr><td><b>주소</b></td><td>${v('새별시 물빛로 12', 170)}</td></tr><tr><td><b>기간</b></td><td>1월 5일부터 2월 23일까지</td></tr></table>
<div class="b"><b>준비물</b><br>앞치마와 물통</div><p>신청이 끝나면 문자로 알려 드립니다.</p>`;
};

const shell = [['git pull', ['Already up to date.']], ['npm run build', ['빌드를 시작합니다', '완료, 4.2초']], ['df -h /', ['Size  Used  Avail  Use%', '512G  214G  298G   42%']], ['uptime', ['14:22  up 31 days, load 0.42']]];
// 접속이 끊겨도 앞의 화면이 남는 터미널. n: 실행한 명령 수, on: 접속 여부
export const termDoc = ({ n, on, back }) => {
  const last = Array.from({ length: Math.min(n, 4) }, (_, i) => n - Math.min(n, 4) + i);
  return `<style>body{margin:0;font:400 15px/1.7 mono;color:#d5dbe1}.t{background:#0c0d10;border-radius:20px;padding:26px 28px;min-height:470px}.h{font:600 14px/1.4 Pretendard;color:#a5afba;border-bottom:1px solid #2a2e35;padding-bottom:14px;margin-bottom:16px}.h b{color:${on ? '#16c492' : '#ff8a66'}}.c b{color:#16c492;font-weight:600}.c{margin-top:8px}.m{font:600 15px/1.5 Pretendard;background:${on ? '#0a7d5c' : '#c93f17'};color:#fff;border-radius:12px;padding:12px 16px;margin-top:18px}</style>
<div class="t"><div class="h">mac-mini <b>${on ? '접속됨' : '접속 끊김'}</b></div>${last.map(i => { const [c, o] = shell[i % shell.length]; return `<div class="c"><b>~/project $</b> ${c}</div>${o.map(l => `<div>${l}</div>`).join('')}`; }).join('')}<div class="c"><b>~/project $</b> _</div>${on ? back ? '<div class="m">다시 접속했습니다. 하던 화면이 그대로 있습니다.</div>' : '' : '<div class="m">접속이 끊겼습니다. 다시 접속하는 중입니다.</div>'}</div>`;
};
