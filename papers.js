// papers.js: 3D 장면 속 종이와 화면에 들어가는 문서. 모두 litehtml이 조판합니다.
const css = `<style>
body{margin:0;padding:0;background:#fff;font:400 14px/1.62 Pretendard;color:#1d2129}h1,h2,p,table{margin:0}
.p{padding:46px 48px 54px}h1{font-size:27px;line-height:1.3;font-weight:800}h2{font-size:15px;font-weight:800;color:#1b64ff;margin:20px 0 6px}
table{width:100%;border-collapse:collapse;margin-top:8px}td,th{border:1px solid #c9d3e2;padding:6px 9px;font-size:13px}th{background:#1b64ff;color:#fff;font-weight:600}
.r{text-align:right}.c{text-align:center}small{font-size:12px;color:#6b7684}</style>`;
const row = (c, t = 'td') => `<tr>${c.map(x => `<${t}>${x}</${t}>`).join('')}</tr>`;

export const PAPERS = [
  { id: 'hwp', name: '한글', w: 560, h: 780, html: css + `<div class="p"><div style="border-top:2px solid #1b64ff;border-bottom:1px solid #9db4dc;background:#f1f6ff;padding:12px;text-align:center"><b style="font-size:21px">2027년 상반기 작은도서관 운영 계획</b></div><p class="r" style="margin-top:8px"><small>새별동 주민자치회 문화분과, 2026. 12. 14.(월)</small></p>
<h2>1. 추진 배경</h2><p>새별 작은도서관을 찾는 주민이 올해 꾸준히 늘었습니다. 저녁과 주말에도 이용하고 싶다는 의견이 많아, 2027년 상반기에는 여는 시간을 늘리고 가족이 함께하는 프로그램을 새로 엽니다.</p>
<h2>2. 월별 프로그램</h2><table>${row(['월', '프로그램', '대상', '일정'], 'th')}${row(['1월', '겨울 방학 독서 교실', '초등학생', '매주 화, 목 10:00'])}${row(['2월', '그림책 읽어 주는 날', '유아와 보호자', '매주 토 11:00'])}${row(['3월', '어르신 스마트폰 교실', '65세 이상', '매주 수 14:00'])}${row(['4월', '동네 작가와의 만남', '누구나', '4. 17.(토) 15:00'])}${row(['5월', '가족 책 나눔 장터', '누구나', '5. 8.(토) 13:00'])}</table>
<h2>3. 운영 시간</h2><p>가. 평일: 10:00부터 20:00까지<br>나. 토요일: 10:00부터 17:00까지</p>
<h2>4. 예산</h2><table>${row(['항목', '금액(원)', '내용'], 'th')}${row(['도서 구입', '2,400,000', '새 책 160권'])}${row(['프로그램 운영', '1,850,000', '강사비, 재료비'])}</table></div>` },
  { id: 'docx', name: '워드', w: 560, h: 760, html: css + `<div class="p"><small style="color:#1b64ff">새별동 소식</small><h1 style="font-size:30px;margin:4px 0 6px">겨울 이웃 나눔 주간을 엽니다</h1><small>2026년 12월호, 새별동 주민자치회</small>
<img src="img/doc-house.webp" style="display:block;width:464px;height:186px;margin:16px 0"><p>12월 21일부터 27일까지 새별동 주민센터 앞마당에서 이웃 나눔 주간을 엽니다. 쓰지 않는 겨울옷과 책, 장난감을 가져오시면 필요한 이웃에게 전해 드립니다.</p>
<h2>이렇게 참여합니다</h2><p>1. 깨끗하게 손질한 물건을 주민센터 1층 나눔 상자에 넣어 주십시오.<br>2. 나눔 장터는 12월 26일 토요일 오후 1시에 열립니다.<br>3. 남은 물건은 가까운 복지 시설에 보냅니다.</p>
<h2>주간 일정</h2><table>${row(['날짜', '행사', '장소'], 'th')}${row(['12. 21.(월)', '나눔 상자 여는 날', '주민센터 1층'])}${row(['12. 24.(목)', '어린이 손편지 쓰기', '작은도서관'])}${row(['12. 26.(토)', '이웃 나눔 장터', '주민센터 앞마당'])}</table></div>` },
  { id: 'xlsx', name: '엑셀', w: 640, h: 560, html: css + `<style>.x td,.x th{border:1px solid #dfe5ee;padding:7px 10px}.x .n{background:#f3f6fa;color:#6b7684;text-align:center;width:26px;font-weight:400}.x .h th{background:#f3f6fa;color:#6b7684;font-weight:400}</style><table class="x" style="margin:0"><tr class="h"><th></th><th>A</th><th>B</th><th>C</th><th>D</th></tr>
<tr><td class="n">1</td><td colspan="4"><b style="font-size:20px">12월 가계부</b></td></tr><tr><td class="n">2</td><th>날짜</th><th>분류</th><th>내용</th><th>금액</th></tr>${[['12/1', '식비', '장보기', '48,200'], ['12/2', '교통', '교통 카드 충전', '50,000'], ['12/3', '주거', '관리비', '187,400'], ['12/5', '식비', '가족 외식', '64,000'], ['12/8', '교육', '학습지', '89,000'], ['12/9', '생활', '겨울 이불', '59,000']].map((r, i) => `<tr><td class="n">${i + 3}</td><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td class="r">${r[3]}</td></tr>`).join('')}<tr><td class="n">9</td><td colspan="3" style="background:#eaf1ff"><b>합계</b></td><td class="r" style="background:#eaf1ff"><b>497,600</b></td></tr></table>
<div style="display:flex;align-items:flex-end;height:150px;padding:14px 60px 0">${[['식비', 112], ['주거', 128], ['교육', 66], ['교통', 40], ['생활', 46]].map(([n, h]) => `<div style="flex:1;text-align:center;margin:0 12px"><div style="height:${h * .86}px;background:#1b64ff"></div><small>${n}</small></div>`).join('')}</div>` },
  { id: 'pptx', name: '파워포인트', w: 800, h: 450, html: css + `<div style="height:14px;background:#1b64ff"></div><div style="padding:34px 54px"><b style="font-size:38px">함께 읽는 이웃이 늘고 있습니다</b>
<div style="display:flex;margin-top:26px"><div style="flex:2;display:flex;align-items:flex-end;height:260px;border-bottom:2px solid #c9d3e2;margin-right:46px">${[['2024', 18], ['2025', 31], ['2026', 47]].map(([y, n]) => `<div style="flex:1;margin:0 24px;text-align:center"><b style="font-size:20px">${n}</b><div style="height:${n * 4.4}px;background:#1b64ff"></div></div>`).join('')}</div><div style="flex:1;background:#eef4ff;border-radius:26px;padding:30px;height:200px"><small style="font-size:17px">올해 회원</small><br><b style="font-size:54px;line-height:1.3;color:#1b64ff">47명</b><br><span style="font-size:17px">2년 사이 두 배가 넘게 늘었습니다</span></div></div></div>` },
  { id: 'pdf', name: 'PDF', w: 560, h: 760, html: css + `<div class="p"><div style="height:5px;background:#1b64ff;margin-bottom:20px"></div><h1>겨울 강좌 수강 신청서</h1><small>새별 작은도서관, 2027년 1월 강좌</small>
<table style="margin-top:22px">${[['이름', '한서윤'], ['연락 방법', '도서관 회원 번호 2027-0148'], ['신청 강좌', '어르신 스마트폰 교실 (매주 수요일 14:00)'], ['함께 오는 분', '없음']].map(([a, b]) => `<tr><td style="background:#eef4ff;width:26%"><b>${a}</b></td><td>${b}</td></tr>`).join('')}</table>
<h2 style="margin-top:28px">알려 드립니다</h2><p>강좌는 무료이며, 한 강좌에 열두 분까지 모십니다.</p><p><span style="background:#ffe14d">첫 수업은 1월 6일 수요일 오후 2시에 2층 모임방에서 시작합니다.</span></p><p>휴대폰과 충전기를 가져오시면 됩니다.</p><p>못 오시는 날은 하루 전까지 도서관에 알려 주십시오.</p>
<p style="margin-top:52px">위와 같이 수강을 신청합니다.</p><p class="r" style="margin-top:34px">2026년 12월 16일</p><p class="r" style="margin-top:14px">신청인 ________________ (서명)</p></div>` },
];

// 스캔하는 신청서. hide: 이름, 전화번호, 주소, 계좌번호를 가린 상태
export const formPaper = hide => {
  const v = (t, w) => hide ? `<div style="width:${w}px;height:22px;background:#10151d;border-radius:3px"></div>` : t;
  return css + `<style>td{padding:11px 12px;font-size:15px}</style><div class="p"><h1 style="font-size:36px;text-align:center;margin:8px 0 26px">가입 신청서</h1><table>${[['이름', '한서윤', 62], ['주민등록번호', '000000-0000000', 134], ['전화번호', '010-0000-0000', 122], ['주소', '새별시 물빛로 12, 3층', 168], ['계좌번호', '000-0000-0000-00', 146]].map(([a, b, w]) => `<tr><td style="background:#eef4ff;width:30%"><b>${a}</b></td><td>${v(b, w)}</td></tr>`).join('')}</table>
<h2 style="margin-top:28px">신청 내용</h2><p>새별 작은도서관 회원으로 가입하고, 책 빌리기와 강좌 안내를 문자로 받겠습니다.</p><p style="margin-top:10px">회원 카드는 도서관 1층에서 받습니다. 가족이 함께 가입하면 카드 한 장으로 같이 쓸 수 있습니다.</p>
<p class="r" style="margin-top:46px">2026년 12월 28일</p><p class="r" style="margin-top:12px">신청인 ________________ (서명)</p></div>`;
};

// 원격 접속 장면의 두 화면. 컴퓨터에서 하던 일이 휴대폰에 그대로 보입니다.
const mono = `<style>body{margin:0;color:#d7dee8;font:400 15px/1.62 mono}.all{background:#0b0f16;height:640px}b{color:#4fd1a1;font-weight:600}i{font-style:normal;color:#7fb2ff}u{text-decoration:none;color:#8b98a8}</style>`;
export const termLines = [['c', 'git pull'], ['', '이미 최신 상태입니다.'], ['c', 'npm run build'], ['i', '빌드를 시작합니다'], ['', '화면 묶음을 만드는 중  1/4'], ['', '그림을 줄이는 중        2/4'], ['', '글꼴을 담는 중          3/4'], ['', '검사하는 중             4/4'], ['i', '완료했습니다. 4.2초'], ['c', 'df -h /'], ['', '전체 512G   사용 214G   남음 298G'], ['c', 'uptime'], ['', '14:22  켜진 지 31일'], ['c', 'tail -n 3 server.log'], ['', '14:20  백업을 마쳤습니다'], ['', '14:21  접속 3건'], ['', '14:22  정상입니다']];
const lines = (n, typed, rows) => {
  const out = []; for (let i = Math.max(0, n - rows + 1); i < n; i++) { const [k, s] = termLines[i % termLines.length]; out.push(k === 'c' ? `<div><b>~/project $</b> ${s}</div>` : `<div>${k === 'i' ? `<i>${s}</i>` : s}</div>`); }
  const [k, s] = termLines[n % termLines.length]; out.push(k === 'c' ? `<div><b>~/project $</b> ${s.slice(0, typed)}<span style="background:#d7dee8;color:#d7dee8">_</span></div>` : `<div><span style="background:#d7dee8;color:#d7dee8">_</span></div>`);
  return out.join('');
};
export const deskPaper = (n, typed) => `${mono}<style>.d{background:#1c63d8;padding:0;height:600px}.m{background:#0e3f97;color:#fff;font:600 14px/34px Pretendard;padding:0 18px}.w{background:#0b0f16;border-radius:14px;margin:30px 60px 0 120px;height:480px}.t{background:#1d2530;border-radius:14px 14px 0 0;height:36px;font:600 14px/36px Pretendard;color:#aab6c5;text-align:center}.o{padding:16px 22px}</style><div class="d"><div class="m">mac-mini</div><div class="w"><div class="t">터미널</div><div class="o">${lines(n, typed, 17)}</div></div></div>`;
export const phonePaper = (n, typed, on, back) => `${mono}<style>body{font-size:15px}.h{font:600 16px/1.4 Pretendard;padding:44px 20px 14px;background:#121822;color:#fff}.h small{display:block;font:600 13px/1.5 Pretendard;color:${on ? '#4fd1a1' : '#ffb14a'}}.o{padding:16px 18px;height:396px;overflow:hidden}.n{font:600 14px/1.5 Pretendard;margin:0 14px;border-radius:12px;padding:10px 14px;background:${on ? '#0a7d5c' : '#8a4b00'};color:#fff;height:22px}.e{margin:0 14px;height:42px}.k{display:flex;padding:14px 12px 0}.k div{flex:1;margin:0 4px;background:#1d2530;border-radius:9px;text-align:center;font:600 14px/38px Pretendard;color:#d7dee8}</style><div class="all"><div class="h">mac-mini<small>${on ? '접속됨' : '접속이 끊겼습니다'}</small></div><div class="o">${lines(n, typed, 16)}</div>${!on ? '<div class="n">다시 접속하는 중입니다</div>' : back ? '<div class="n">다시 접속했습니다</div>' : '<div class="e"></div>'}<div class="k"><div>Esc</div><div>Tab</div><div>Ctrl</div><div>Alt</div><div>↑</div><div>↓</div></div></div>`;

// 도면 위의 글자
export const tag = (t, o = {}) => `<style>body{margin:0;background:${o.bg || '#1b64ff'};color:${o.fg || '#fff'};font:600 ${o.s || 34}px/1.3 Pretendard;text-align:center}div{padding:9px 20px;white-space:nowrap}</style><div>${t}</div>`;
