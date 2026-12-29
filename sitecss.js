// sitecss.js: 순수 디자인 시스템. litehtml과 브라우저가 같은 스타일시트를 읽습니다.
export const SITE = `
*{box-sizing:border-box}
.src{font:400 17px/1.65 "Pretendard Subset",Pretendard,sans-serif;color:#17191d}
h1,h2,h3,p,ul,ol,table{margin:0;padding:0}
h1{font-size:68px;line-height:1.16;font-weight:800}h2{font-size:46px;line-height:1.24;font-weight:800}h3{font-size:24px;line-height:1.38;font-weight:800}
b{font-weight:800}a{color:inherit;text-decoration:none}img{display:block;width:100%;height:auto;border-radius:28px}
.w{max-width:1240px;margin:0 auto;padding:0 40px}
.s{padding:130px 0}.s0{padding-top:0}.s1{padding-bottom:36px}.top{padding-top:72px}
.wht{background:#fff}.tint{background:#eff7fd}.ink{background:#061a3d;color:#fff}
.lead{font-size:21px;line-height:1.7;margin-top:20px;color:#46525f}.ink .lead{color:#c9d9ee}
.mut{color:#56616f}.ink .mut{color:#9fb4d2}.note{margin-top:40px;font-size:15px}
.act{margin-top:34px}.act .btn{margin-right:10px;margin-bottom:10px}
.btn{display:inline-block;background:#1b64ff;color:#fff;font-weight:600;padding:14px 24px;border-radius:16px}.btn:hover{background:#0f4fd8}
.btn.w2{background:#fff;color:#18191d}.btn.w2:hover{background:#dcecfb}.btn.k{background:#061a3d;color:#fff}.btn.k:hover{background:#17386d}
.btn.gl{background:rgba(255,255,255,.2);color:#fff}.btn.gl:hover{background:rgba(255,255,255,.32)}
.soon{display:inline-block;font-weight:600;padding:14px 22px;border-radius:16px;background:rgba(3,20,60,.34);color:#dff2ff}
.lk{color:#1b64ff;font-weight:600}.lk:hover{background:#d8e9ff}

.two{display:grid;grid-template-columns:5fr 7fr;gap:60px}.two .lead{margin-top:0;margin-bottom:22px}.two .act{margin-top:12px}
.g2,.g3,.g4{display:grid;gap:24px;margin-top:56px}.g2{grid-template-columns:1fr 1fr}.g3{grid-template-columns:1fr 1fr 1fr}.g4{grid-template-columns:1fr 1fr 1fr 1fr}.g1{margin-top:56px}
.card{border-radius:28px;padding:34px;background:#eff7fd}.card p{margin-top:10px;color:#46525f}.ink .card{background:#10305f}.ink .card p{color:#c9d9ee}
.tint .card{background:#fff}.zero .card{padding:20px 28px 34px}.zero img{width:76%;margin:0 auto 14px;border-radius:0}.zero h3{font-size:28px}
table{width:100%;border-collapse:collapse;margin-top:44px}td{padding:22px 18px 22px 0;border-bottom:1px solid #cfdbe6;vertical-align:top}th{text-align:left;font-weight:600;font-size:15px;color:#56616f;padding:0 16px 14px 0;border-bottom:2px solid #17191d}td:first-child{font-weight:800;font-size:19px;width:22%}
.q{border-bottom:1px solid #cfdbe6;padding:28px 0}.two .q:first-child{padding-top:4px}.q p{margin-top:8px;color:#46525f}
.ft{display:flex;gap:72px;align-items:center;margin-top:88px}.ft:first-child{margin-top:0}.rv{flex-direction:row-reverse}.im{width:58%}.tx{flex:1}.tx h3{font-size:36px;line-height:1.3}.tx p{margin-top:16px;font-size:18px;line-height:1.75;color:#46525f}.tx .act{margin-top:24px}.full{border-radius:36px}
.get h2{font-size:56px}.gp{margin-top:52px}
.read h2{font-size:64px;line-height:1.2}.read p{font-size:34px;line-height:1.62;font-weight:600;margin-top:38px}.read{max-width:940px}

.tls{margin-top:52px}.g2.tls{margin-top:24px}.tl{display:block;position:relative;color:#fff}.tl img{border-radius:36px}.tl .tall{display:none}.tl div{position:absolute;left:52px;top:56px;width:36%}.tl b{display:block;font-size:60px;line-height:1.25}.tl span{display:block;font-size:21px;line-height:1.6;font-weight:600;margin-top:8px}.tl i{display:inline-block;font-style:normal;font-weight:600;font-size:15px;margin-top:14px;padding:7px 14px;border-radius:12px;background:rgba(3,20,60,.36)}
.tl.lt{color:#17191d}
.post{display:block}.post img{border-radius:28px}.post div{padding:22px 4px 0}.post span{font-size:15px;font-weight:600;color:#1b64ff}.post h3{margin-top:4px;font-size:25px}.post p{margin-top:8px;color:#46525f}.post:hover h3{color:#1b64ff}.ps{row-gap:60px}
.bg.post{display:flex;gap:52px;align-items:center;margin-top:64px;margin-bottom:0}.bg.post img{width:58%}.bg.post div{flex:1;padding:0}.bg.post h3{font-size:38px;line-height:1.3}.bg.post p{font-size:19px;margin-top:14px}
.rows{margin-top:56px}.rw{display:flex;gap:40px;align-items:center;padding:20px 0;border-bottom:1px solid #cfdbe6}.rw img{width:240px;border-radius:20px}.rw div{flex:1}.rw b{display:block;font-size:32px;line-height:1.35}.rw span{display:block;font-size:18px;color:#46525f;margin-top:4px}.rw:hover b{color:#1b64ff}
.uses{margin-top:52px}.us{display:grid;grid-template-columns:5fr 7fr;gap:60px;padding:38px 0;border-top:1px solid #cfdbe6}.us h3{font-size:27px;line-height:1.42}.st{display:grid;grid-template-columns:34px 1fr;gap:16px;padding:9px 0}.st i{display:block;font-style:normal;font-weight:800;font-size:16px;line-height:34px;text-align:center;border-radius:17px;background:#e3f1fd;color:#1b64ff}.st p{font-size:18px;line-height:1.75;color:#3b4652}
.rules{margin-top:52px}.ru{display:grid;grid-template-columns:64px 5fr 7fr;gap:24px;padding:36px 0;border-top:1px solid #cfdbe6}.ru i{font-style:normal;font-weight:800;font-size:24px;line-height:1.5;color:#1b64ff}.ru h3{font-size:28px;line-height:1.4}.ru p{font-size:18px;line-height:1.75;color:#46525f}
.art{max-width:780px;margin:0 auto;padding:84px 20px 0}.art h1{font-size:52px;margin:14px 0 18px}.art .lead{margin:0 0 14px}.cv{padding-top:44px}.by .lk{margin-right:14px}
.bd{padding:0 20px}.b0{padding-top:48px}.bd h2{font-size:30px;margin:52px 0 14px}.bd h2:first-child{margin-top:14px}.bd p{margin-bottom:20px;font-size:19px;line-height:1.85}.bd ul,.bd ol{margin:0 0 24px;padding-left:26px}.bd li{font-size:19px;line-height:1.8;margin-bottom:10px}
.bd .fx{margin:6px 0 28px;padding:22px 26px;border-radius:20px;background:#eaf5fd;font-size:20px;font-weight:600;line-height:1.8;color:#061a3d}.bd table{margin:8px 0 32px}.bd td,.bd th{padding-top:14px;padding-bottom:14px;padding-right:16px;font-size:17px}.bd th{font-size:15px;padding-top:0}.bd .ref{margin-top:34px;padding-top:20px;border-top:1px solid #cfdbe6;font-size:16px;line-height:1.7;color:#56616f}
.bh{padding-bottom:10px}.bl{padding-top:34px;padding-bottom:20px}.tabs{margin-top:38px}.tabs a{display:inline-block;margin:0 8px 10px 0;padding:10px 17px;border-radius:14px;background:#eaf4fc;font-weight:600;font-size:16px}.tabs a:hover{background:#cfe6f9}.tabs a.cur{background:#061a3d;color:#fff}.tp{max-width:820px}.mk{max-width:740px;margin:0 auto;border-top:1px solid #cfdbe6}
.hd{display:flex;justify-content:space-between;align-items:center;height:64px;max-width:1240px;margin:0 auto;padding:0 40px}.hd .lg img{width:119px;height:26px;border-radius:0}.hd div a{display:inline-block;padding:8px 15px;border-radius:12px;font-weight:600;font-size:16px;color:#2f3a47;margin-left:4px}.hd div a:hover{background:rgba(27,100,255,.12)}.hd div a.cur{background:#061a3d;color:#fff}
.hd.dk div a{color:#fff}.hd.dk div a:hover{background:rgba(255,255,255,.2)}.hd.dk div a.cur{background:#fff;color:#061a3d}
.foot{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:36px}.foot img{border-radius:0}.foot a{display:block;padding:6px 0;color:#c9d9ee;font-size:16px}.foot a:hover{color:#8fdcff}.foot b{font-size:16px}
.cp h1,.cp h2{font-size:88px;line-height:1.12}.cp p{margin-top:16px;font-size:18px}.cp .big{font-size:24px;line-height:1.55;font-weight:600;max-width:460px}
.ct h1,.ct h2{font-size:56px;line-height:1.2}.ct p{margin-top:20px;font-size:19px;line-height:1.7;font-weight:600}
.cf h1,.cf h2{font-size:62px;line-height:1.18}.cf p{max-width:500px;margin-top:22px;font-size:20px;line-height:1.7;font-weight:600}.pt{padding-bottom:64px}.pt h1{font-size:88px}
.cps h1,.cps h2{font-size:44px;line-height:1.18}.cps p{margin-top:8px;font-size:16px}.cps .big{font-size:18px;line-height:1.55;font-weight:600}.cps .act{margin-top:18px}.cps .btn,.cps .soon{padding:11px 18px;font-size:16px}
.cfs h1,.cfs h2{font-size:35px;line-height:1.24}.cfs p{margin-top:12px;font-size:16.5px;line-height:1.62;font-weight:600}.cfs .act{margin-top:18px}.cfs .btn,.cfs .soon{padding:12px 18px;font-size:16px}
.cts h1,.cts h2{font-size:36px;line-height:1.24}.cts p{margin-top:12px;font-size:17px;font-weight:600}.cts .act{margin-top:20px}
.dp h1,.dp h2{font-size:72px;line-height:1.14}.dp p{margin-top:22px;font-size:19px;line-height:1.7;max-width:540px;font-weight:600}.dp .w2{color:#1b64ff}.dps h1,.dps h2{font-size:40px;line-height:1.18}.dps p{font-size:16.5px;line-height:1.62;margin-top:14px;font-weight:600}.dps .act{margin-top:18px}.dps .btn{padding:12px 20px}
.pl h1,.pl h2{font-size:84px;line-height:1.13}.pl p{margin-top:24px;font-size:20px;line-height:1.7;max-width:620px;font-weight:600}.pls h1,.pls h2{font-size:42px;line-height:1.2}.pls p{font-size:17px;margin-top:16px}
.m1 h1,.m1 h2{font-size:52px}.m2 h1,.m2 h2{font-size:46px}.m3 h1,.m3 h2{font-size:38px}.m1.dp h1,.m1.dp h2{font-size:60px}.m2.dp h1,.m2.dp h2{font-size:54px}.m3.dp h1,.m3.dp h2{font-size:44px}.m1 p,.m2 p{font-size:18px;margin-top:18px}.m3 p{font-size:16.5px;margin-top:14px}.m1 .big,.m2 .big{font-size:20px}.m3 .big{font-size:18px}.m2 .btn,.m2 .soon,.m3 .btn,.m3 .soon{padding:13px 20px;font-size:16px}.m1 p{max-width:430px}.m2 p{max-width:360px}.m3 p{max-width:335px}
@media (max-width:820px){
.src{font-size:16px}.w{padding:0 20px}.s{padding:80px 0}.s0{padding-top:0}.s1{padding-bottom:20px}.top{padding-top:44px}.bh{padding-bottom:0}h1{font-size:40px}h2{font-size:32px}h3{font-size:21px}.lead{font-size:18px;margin-top:14px}img{border-radius:20px}
.two,.g2,.g3,.g4{grid-template-columns:1fr}.two{gap:22px}.two .lead{margin-bottom:16px}.g2,.g3,.g1{margin-top:34px}.g4{grid-template-columns:1fr 1fr;gap:12px;margin-top:34px}.card{padding:26px;border-radius:22px}
.zero .card{padding:14px 16px 22px}.zero img{width:88%;margin-bottom:8px}.zero h3{font-size:21px}.zero p{font-size:15px;margin-top:6px}
.ft,.rv{display:block;margin-top:56px}.im{width:100%}.tx{margin-top:22px}.tx h3{font-size:26px}.tx p{font-size:17px;margin-top:10px}.full{border-radius:20px}
.get h2{font-size:38px}.gp{margin-top:28px}.pt{padding-bottom:36px}.pt h1{font-size:46px}
.read h2{font-size:38px}.read p{font-size:23px;line-height:1.62;margin-top:26px}
.tls{margin-top:32px}.g2.tls{margin-top:14px;gap:14px}.tl img{border-radius:26px}.tl .tall{display:block}.tl .wide{display:none}.tl{color:#17191d}.tl div{position:static;width:auto;padding:18px 4px 0}.tl b{font-size:30px}.tl span{font-size:16px;line-height:1.55;margin-top:2px;font-weight:400;color:#46525f}.tl i{margin-top:10px;font-size:14px;padding:5px 11px;background:#e3f1fd;color:#1b64ff}
.post img{border-radius:20px}.post div{padding-top:16px}.post h3,.bg.post h3{font-size:22px}.bg.post{display:block;margin-top:32px;margin-bottom:44px}.bg.post img{width:100%}.bg.post div{padding-top:16px}.bg.post p{font-size:16px;margin-top:8px}.ps{row-gap:44px}.ls{row-gap:26px}.ls .post{display:flex;gap:16px;align-items:center}.ls .post img{width:124px;border-radius:14px}.ls .post div{flex:1;padding:0}.ls .post h3{font-size:18px;line-height:1.4}.ls .post span{font-size:13px}.ls .post p{display:none}
.foot{grid-template-columns:1fr 1fr 1fr;gap:28px 12px}.foot .me{grid-column:1/4}
.rw{gap:16px;padding:16px 0}.rw img{width:112px;border-radius:14px}.rw b{font-size:21px}.rw span{font-size:15px;line-height:1.55}
.uses{margin-top:30px}.us{display:block;padding:26px 0}.us h3{font-size:21px;margin-bottom:10px}.st{gap:12px;padding:7px 0}.st p{font-size:16px;line-height:1.7}
.ru{display:block;padding:24px 0}.ru i{font-size:17px}.ru h3{font-size:22px;margin:2px 0 8px}.ru p{font-size:16px}
td,th{font-size:14px;padding-right:9px}td{padding-top:16px;padding-bottom:16px}td:first-child{font-size:15px}
.art{padding-top:36px}.art h1{font-size:34px}.bd{padding-top:0}.b0{padding-top:30px}.bd h2{font-size:24px;margin:38px 0 10px}.bd p,.bd li{font-size:17px}.bd .fx{font-size:16px;padding:18px 18px}.bd td,.bd th{font-size:15px}.cv{padding-top:28px}.tabs{margin-top:24px}.tabs a{font-size:15px;padding:8px 13px;margin:0 6px 8px 0}
.hd{padding:0 14px;height:56px}.hd .lg img{width:101px;height:22px}.hd div a{font-size:15px;padding:7px 9px;margin-left:0}
}
@media (max-width:345px){.hd .lg img{width:83px;height:18px}.hd div a{font-size:14px;padding:7px 7px}}`;
