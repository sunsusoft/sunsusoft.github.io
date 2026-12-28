// sitecss.js: 순수 디자인 시스템. litehtml과 브라우저가 같은 스타일시트를 읽습니다.
export const SITE = `
*{box-sizing:border-box}
.src{font:400 17px/1.65 "Pretendard Subset",Pretendard,sans-serif;color:#17191d}
h1,h2,h3,p,ul,ol,table,dl,dd{margin:0;padding:0}
h1{font-size:60px;line-height:1.18;font-weight:800}h2{font-size:44px;line-height:1.22;font-weight:800}h3{font-size:24px;line-height:1.35;font-weight:800}
b{font-weight:800}a{color:inherit;text-decoration:none}
.w{max-width:1240px;margin:0 auto;padding:0 40px}
.s{padding:120px 0}.s0{padding-top:0}.s0b{padding:40px 0}
.ink{background:#08203f;color:#fff}.blue{background:#1b64ff;color:#fff}.nav .lk,.blue .lk,.grn .lk{color:#fff}.tint{background:#f3f5f7}.sky{background:#dbe6ff}.sun{background:#bfe9ff}.org{background:#8fe0bd}.grn{background:#06382c;color:#fff}.nav{background:#1240e6;color:#fff}.wht{background:#fff}
.lead{font-size:21px;line-height:1.65;margin-top:22px;max-width:760px;color:#4e5968}.on .lead,.ink .lead,.blue .lead,.ink .lead,.grn .lead,.nav .lead{color:#fff}.sun .lead,.org .lead{color:#17191d}
.mut{color:#4e5968}.ink .mut{color:#a9bdd6}
.g2,.g3,.g4{display:grid;gap:20px;margin-top:52px}.g2{grid-template-columns:1fr 1fr}.g3{grid-template-columns:1fr 1fr 1fr}.g4{grid-template-columns:1fr 1fr 1fr 1fr}
.card{border-radius:24px;padding:32px;background:#f3f5f7}.card p{margin-top:10px}.tint .card{background:#fff}.ink .card{background:#15345c}
.card.wht{background:#fff}.card.blue{background:#1b64ff}.card.sun{background:#bfe9ff}.card.org{background:#8fe0bd}.card.grn{background:#0a7d5c}

.say{font-size:36px;line-height:1.5;font-weight:800;max-width:1000px}.say p{margin-bottom:34px}
.btn{display:inline-block;background:#1b64ff;color:#fff;font-weight:600;padding:13px 22px;border-radius:14px}.btn:hover{background:#0f4fd8}
.btn.w2{background:#fff;color:#18191d}.btn.w2:hover{background:#e3e9f4}.btn.k{background:#08203f;color:#fff}.btn.k:hover{background:#2b4a73}
.act{margin-top:32px}.act .btn{margin-right:8px;margin-bottom:8px}
.lk{color:#1b64ff;font-weight:600}.lk:hover{background:#dbe6ff}.ink .lk{color:#a9c5ff}.ink .lk:hover{background:#15345c}
table{width:100%;border-collapse:collapse;margin-top:44px}td{padding:20px 16px 20px 0;border-bottom:1px solid #d5dae0;vertical-align:top}th{text-align:left;font-weight:600;font-size:15px;color:#6b7684;padding:0 16px 12px 0;border-bottom:2px solid #17191d}td:first-child{font-weight:800;font-size:19px}
.ink td{border-bottom:1px solid #2b4a73}
.none{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #6f9cff;padding:18px 0}.none b{font-size:52px;line-height:1.2}.none span{font-size:18px;max-width:480px}
.row{display:block;border-bottom:1px solid #d5dae0;padding:26px 0}.row b{font-size:56px;line-height:1.2}.row span{display:block;font-size:19px;color:#4e5968}.row:hover{background:#dbe6ff}
.post{display:grid;grid-template-columns:320px 1fr;gap:40px;padding:26px 0;border-bottom:1px solid #d5dae0}.post:hover h3{color:#1b64ff}.cov{border-radius:20px;height:190px;padding:26px;overflow:hidden}.cov div{border-radius:10px}.fx{display:flex;gap:10px}.pill{display:inline-block;height:26px;margin:0 6px 10px 0}
.mo1{margin-top:52px}.mo{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:20px}.mo1 a,.mo a{display:block;border-radius:28px;padding:36px 36px 40px}.mo1 b,.mo b{font-size:46px;line-height:1.2}.mo1 span,.mo span{display:block;font-size:19px;margin:6px 0 28px}.mo1 img,.mo img{display:block;width:100%;height:auto;border-radius:16px}
.mo1 a.sky:hover{background:#c8d8ff}.mo a.nav:hover{background:#0b2fc0}.mo a.org:hover{background:#a5ead0}.post p{margin-top:8px;color:#4e5968}.post h3{font-size:28px}
.ft{display:grid;grid-template-columns:1fr 1fr;gap:72px;margin-top:72px}.ft h3{font-size:32px}.ft p{margin-top:14px;font-size:18px;color:#4e5968}
.th{border-radius:26px;padding:36px;text-align:center;font-size:0}.th img{width:46%;height:auto;border-radius:18px;margin:0 2%}.sq img{width:47%;margin:0 1.5%}.wide{display:block;width:100%;height:auto;border-radius:26px}
.q{border-bottom:1px solid #d5dae0;padding:26px 0}.q p{margin-top:8px;color:#4e5968;max-width:820px}.ink .q{border-bottom:1px solid #2b4a73}.ink .q p{color:#c3cad2}
.steps{margin-top:44px}.st{display:grid;grid-template-columns:300px 1fr;gap:28px;padding:24px 0;border-bottom:1px solid #d5dae0}.ink .st{border-bottom:1px solid #2b4a73}.st h3{margin:0}.st p{color:#4e5968}.ink .st p{color:#c3cad2}
.art{max-width:760px;margin:0 auto;padding:72px 20px 110px}.art h1{font-size:48px;margin:14px 0 18px}.art h2{font-size:29px;margin:52px 0 14px}.art p{margin-bottom:20px;font-size:18px;line-height:1.8}.art ul{margin:0 0 20px 22px}.art li{margin-bottom:8px;font-size:18px}.art table{margin:0 0 24px}.art td:first-child{width:26%;font-size:17px}.art .lead{margin:0 0 12px}
.hd{display:flex;justify-content:space-between;align-items:center;height:60px;max-width:1240px;margin:0 auto;padding:0 40px;background:#fff}.hd .lg img{width:106px;height:32px;display:block}.hd div a{display:inline-block;padding:7px 14px;border-radius:10px;font-weight:600;font-size:16px;color:#4e5968;margin-left:4px}.hd div a:hover{background:#dbe6ff}.hd div a.cur{background:#08203f;color:#fff}
.foot{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:36px}.foot img{display:block}.ink th{color:#a5afba;border-bottom:2px solid #6b7684}.foot a{display:block;padding:6px 0;color:#d5dbe1;font-size:16px}.foot a:hover{color:#bfe9ff}.foot b{font-size:16px}
.cp h1{font-size:62px;line-height:1.16}.cp p{margin-top:20px;font-size:18px}.cp .big{font-size:24px;line-height:1.5;font-weight:600}
.cps h1{font-size:33px;line-height:1.22}.cps p{margin-top:10px;font-size:16px;line-height:1.55}.cps .big{font-size:18px;line-height:1.5;font-weight:600}.cps .act{margin-top:14px}.cps .btn{padding:10px 17px;font-size:16px}
.pl h1{font-size:82px;line-height:1.14}.pl p{margin-top:24px;font-size:20px;line-height:1.65;max-width:600px;font-weight:600}.pls h1{font-size:41px;line-height:1.2}.pls p{font-size:17px;margin-top:16px}
.sn a{padding-bottom:36px}.sn i{display:block;font-style:normal;font-weight:600;font-size:15px;margin-bottom:10px}.sn span{margin-bottom:0}.mo a.ink:hover{background:#15345c}.mo a.grn:hover{background:#0a4a3a}
@media (max-width:820px){
.src{font-size:16px}.w{padding:0 20px}.s{padding:72px 0}h1{font-size:37px}h2{font-size:31px}h3{font-size:21px}.lead{font-size:18px;margin-top:16px}
.g2,.g3,.g4,.ft,.post,.foot{grid-template-columns:1fr}.g2,.g3,.g4{margin-top:32px;gap:12px}.card{padding:24px}.ft{gap:20px;margin-top:44px}.ft h3{font-size:25px}.post{gap:16px}.post h3{font-size:22px}
.mo1{margin-top:32px}.mo{grid-template-columns:1fr;gap:12px;margin-top:12px}.mo1 a,.mo a{padding:26px 20px 24px;border-radius:22px}.mo1 b,.mo b{font-size:34px}.mo1 span,.mo span{font-size:16px;margin-bottom:20px}.mo1 img,.mo img{border-radius:10px}.th{padding:22px 14px}.th img{border-radius:12px}.wide{border-radius:14px}.cov{height:170px}.say{font-size:24px}.say p{margin-bottom:22px}.s0b{padding:24px 0}
.none{display:block}.none b{font-size:34px}.none span{display:block;font-size:16px}.row b{font-size:36px}.row span{font-size:16px}
td,th{font-size:14px;padding-right:9px}td:first-child{font-size:15px}
.st{grid-template-columns:1fr;gap:6px}
.art{padding-top:36px}.art h1{font-size:33px}.art h2{font-size:24px;margin-top:38px}.art p,.art li{font-size:17px}
.hd{padding:0 14px}.hd .lg img{width:93px;height:28px}.hd div a{font-size:15px;padding:7px 8px;margin-left:0}
}`;
