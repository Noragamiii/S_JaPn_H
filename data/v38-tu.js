/* Sổ luyện N3 — v38: KHO TỪ CHUNG CHO HAI GAME (window.KT)
   Tháp Bài và Linh thú đều lấy từ ở đây: từ tới hạn ôn, từ hay quên, từ học hôm nay, từ đang học dở,
   và từ mới đúng hạn mức mỗi ngày của sổ. Câu hỏi về một từ khó dần: nghĩa → đọc → chọn từ → nghe → điền câu → trợ từ.
   Trả lời đúng đủ thì ghi thẳng vào lịch ôn. */
(function(){
"use strict";
const K=window.KT={v:"38a"};
const safe=(f,d)=>{ try{ const v=f(); return v==null?d:v }catch(e){ return d } };
const H=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuf=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]] } return a };
const V=()=>window.V37, F=()=>V()._f; const bareW=w=>String(safe(()=>bare(w),String(w).replace(/[〜～]/g,""))).replace(/[（(].*?[)）]/g,"").trim();
let RD=null, OK=false;
K.on=()=>OK;
K.ready=()=>RD||(RD=Promise.resolve(safe(()=>V().ensure(),null)).then(()=>{ OK=!!(V()&&F()) }).catch(()=>{ OK=false }));
const good=w=>{ const o=safe(()=>V().info(w),null); return !!(o&&o.g&&o.r&&o.b&&o.b.length<=12) };
K.info=w=>{ const o=V().info(w); return {w,b:o.b,r:o.r,vi:o.g,full:o.vi} };
const wsO=()=>safe(()=>S.ws,{})||{};
K.isNew=w=>!wsO()[w];

/* ================= CHỌN TỪ ================= */
/* nhãn: moi (học hôm nay lần đầu) · quen (hay quên) · on (tới hạn) · nay (đã học hôm nay) · dang (đang học dở) · them (lấy thêm cho đủ) */
K.NH={moi:["新","Từ mới","#1f9d55"],quen:["難","Hay quên","#d6336c"],on:["復","Tới hạn ôn","#1971c2"],nay:["今","Học hôm nay","#e8590c"],dang:["習","Đang học","#6741d9"],them:["＋","Thêm vào","#868e96"]};
/* ---------- hạn mức từ mới trong ngày ----------
   Mức gốc là số đang đặt trong sổ. Học hết mà vẫn đúng ≥85% (tính trong game hôm nay) và từ cũ gần ôn xong thì mở thêm 3 từ, tối đa 2 lần.
   Đúng dưới 70% thì dừng từ mới, dồn sức cho từ cũ. */
const nk=()=>{ const m=safe(()=>V().M(),{}); let d=m.gl; if(!d||d.d!==TODAY) d=m.gl={d:TODAY,n:0,ok:0,x:0}; return d };
K.nk=nk;
const homNay=()=>{ const d=nk(), n0=safe(()=>coCfg().newWords,6); if(!d.x) return safe(()=>vocabToday(),{due:[],fresh:[]}); const c=S.co; try{ S.co=Object.assign({},c||{},{newWords:n0+d.x}); return vocabToday() }catch(e){ return {due:[],fresh:[]} }finally{ S.co=c } };
K.moThem=()=>{ const d=nk(); if(d.x>=6||d.n<14||d.ok/d.n<.85) return false; const t=homNay(); if((t.fresh||[]).length||(t.due||[]).length>8) return false; d.x+=3; safe(()=>markDirty()); safe(()=>toast(`Hôm nay bạn nhớ ${Math.round(100*d.ok/d.n)}%. Mở thêm 3 từ mới!`)); return true };
K.nghi=()=>{ const d=nk(); return d.n>=14&&d.ok/d.n<.7 };
K.nguon=()=>{ const t=homNay(), ws=wsO(), rank=Object.fromEntries(safe(()=>V().kho(),[]).map((x,i)=>[x.w,i])); const by=(a,b)=>(rank[a]==null?9e9:rank[a])-(rank[b]==null?9e9:rank[b]);
  const quen=safe(()=>V().li(),[]).filter(good), on=(t.due||[]).filter(good).sort(by), nay=safe(()=>V().todayW(),[]).filter(good), moi=K.nghi()?[]:(t.fresh||[]).filter(good);
  const dang=Object.entries(ws).filter(([w,s])=>s.b>=1&&s.b<6&&s.d>TODAY).sort((a,b)=>a[1].b-b[1].b||a[1].d-b[1].d).map(e=>e[0]).slice(0,160).filter(good); return {moi,quen,on,nay,dang} };
/* lấy n từ, trộn theo tỉ lệ; o.moi: số từ mới tối đa; o.ex: bỏ qua; o.lv: cấp để lấy thêm */
K.lay=(n,o)=>{ o=o||{}; if(o.moi!==0) K.moThem(); const N=K.nguon(), out=[], has=new Set(o.ex||[]); const add=(L,k,m)=>{ let c=0; for(const w of L){ if(c>=m||out.length>=n) break; if(has.has(w)) continue; has.add(w); out.push({w,k}); c++ } return c };
  const mm=Math.min(o.moi==null?Math.ceil(n*.35):o.moi,N.moi.length); add(N.moi,"moi",mm); add(shuf(N.quen.slice(0,12)),"quen",Math.max(1,Math.round(n*.2))); add(N.on,"on",Math.max(2,Math.round(n*.45))); add(shuf(N.nay),"nay",Math.max(1,Math.round(n*.25))); add(N.on,"on",n); add(shuf(N.dang.slice(0,60)),"dang",n);
  if(out.length<n){ const P=safe(()=>V18.pool(o.lv||"n4"),[])||[], ws=wsO(); add(shuf(P.filter(x=>ws[x.w]).map(x=>x.w)).filter(good),"dang",n); let i=0; const L=shuf(P.slice(0,900)); while(out.length<n&&i<L.length){ const w=L[i++].w; if(!has.has(w)&&good(w)){ has.add(w); out.push({w,k:"them"}) } } }
  return out };
K.dem=()=>{ const N=K.nguon(); return {moi:N.moi.length,on:N.on.length,quen:N.quen.length,nay:N.nay.length,dang:N.dang.length} };
K.nhan=k=>{ const n=K.NH[k]; return n?`<i class="k8-nh ${k}" title="${n[1]}"><b class="jp">${n[0]}</b>${n[1]}</i>`:"" };

/* ================= CÂU HỎI ================= */
const TT=["を","に","が","で","と"];
K.dang=w=>{ const o=V().info(w), f=F(), L=["mean"]; if(f.hasKj(o.b)&&o.r!==o.b) L.push("read"); L.push("pick"); if(safe(()=>f.canHear(w),false)) L.push("hear"); if(safe(()=>V().cloze(w),null)) L.push("cloze"); if(safe(()=>V().troTu(w),null)) L.push("tro"); return L };
const viDu=w=>{ const f=F(), hc=V().hc(w); if(hc) return `<div class="k8-vd jp">${f.senH(hc.jp)}</div><div class="k8-dv">${H(hc.vi)}</div>`; const z=safe(()=>f.exBest(w),null); return z?`<div class="k8-vd jp">${f.senW(z[0],w)}</div><div class="k8-dv">${H(z[1])}</div>`:"" };
K.viDu=viDu;
K.dong=w=>{ const o=V().info(w); return `<b class="jp">${H(o.b)}</b>${o.r!==o.b?`（<span class="jp">${H(o.r)}</span>）`:""} · ${H(o.g)}` };
K.q=(w,st,o)=>{ o=o||{}; if(!OK) return null; const x=safe(()=>V().info(w),null); if(!x) return null; const f=F(), L=K.dang(w); let k=o.kind&&L.includes(o.kind)?o.kind:st<L.length?L[st]:shuf(L.slice(-3))[0]; /* v45: thay chỗ cho "chọn từ" và "nghĩa": nhìn cảnh chọn từ, thấy từ chọn cảnh. Chỉ dùng hình nhìn là rõ nghĩa */
  const HI=window.HINH45, co_=HI&&HI.loai(w)==="ro"; if(o.kind==="scene"||o.kind==="image") k=co_?o.kind:k; else if(co_&&!o.kind){ if(k==="pick"&&o.khac!=="pick"&&Math.random()<.5) k="scene"; else if(k==="mean"&&o.anh&&o.khac!=="mean"&&Math.random()<.4) k="image" }
  if(k==="scene"||k==="image"){ const R=K.nhieuHinh(w,(o.n||4)-1,o.sib); if(R.length>=2){ const O=shuf([w].concat(R)), g=V().info; return Object.assign({key:w,say:x.r,info:K.dong(w)+viDu(w),kt:1},k==="scene"?{kind:"scene",label:"Cảnh này là từ nào?",prompt:`<div class="h45-c hoi">${HI.canh(HI.e(w))}</div>`,opts:O.map(y=>`<span class="jp">${H(bareW(y))}</span>`),ans:O.indexOf(w)}:{kind:"image",label:"Từ này là cảnh nào?",prompt:`<div class="k8-w jp">${H(x.b)}</div>${st===0&&x.r!==x.b?`<div class="k8-r jp">${H(x.r)}</div>`:""}`,opts:O.map(y=>`<span class="h45-c dap" aria-label="${H(g(y).g)}">${HI.canh(HI.e(y))}</span>`),ans:O.indexOf(w)}) } k=k==="scene"?"pick":"mean" }
  if(o.nhanh&&(k==="cloze"||k==="tro")) k=shuf(L.filter(y=>y!=="cloze"&&y!=="tro"))[0]; if(o.khac&&k===o.khac) k=L[(L.indexOf(k)+1)%L.length];
  const n=o.n||4, base={key:w,say:x.r,info:K.dong(w)+viDu(w),kt:1}; const ws=()=>safe(()=>V().wrongs(w,n-1,o.sib||[]),[]);
  const mk=(kind,label,prompt,opts,ans,ex)=>opts.length>=2&&ans>=0?Object.assign({kind:kind,label,prompt,opts,ans},base,ex||{}):null;
  if(k==="tro"){ const t=V().troTu(w); if(t){ const R=shuf([t.p].concat(shuf(TT.filter(y=>y!==t.p&&!(t.p==="に"&&y==="と")&&!(t.p==="と"&&y==="に"))).slice(0,n-1))); return mk("part","Trợ từ nào đúng?",`<div class="k8-sen jp">${f.rubyF(t.a)}<span class="k8-o s"></span>${f.senH(t.z).replace(/<\/?mark>/g,"")}</div><div class="k8-dv">${H(t.vi)}</div>`,R.map(y=>`<span class="jp">${y}</span>`),R.indexOf(t.p),{extra:4,say:f.plainF(t.a+t.p+t.z)}) } k="cloze" }
  if(k==="cloze"){ const z=safe(()=>V().cloze(w),null); if(z){ let c=ws(); const more=safe(()=>V().wrongs(w,7,o.sib||[]),[]); const sc=v=>(V().info(v).pos===x.pos?2:0)+(f.hasKj(bareW(v))===f.hasKj(x.b)?1:0); c=[...new Set(c.concat(more))].sort((a,b)=>sc(b)-sc(a)).slice(0,n-1); const R=shuf([w].concat(c)); const Q=y=>z.rb?f.rubyF(y):H(y); return mk("cloze","Điền từ vào câu",`${z.sc?`<div class="k8-hc">${H(z.sc)}</div>`:""}<div class="k8-sen jp">${Q(z.a)}<span class="k8-o"></span>${Q(z.z)}</div><div class="k8-dv">${H(z.vi)}</div>`,R.map(y=>`<span class="jp">${H(bareW(y))}</span>`),R.indexOf(w),{extra:5,say:f.plainF(z.jp)}) } k="mean" }
  if(k==="read"){ const R=[x.r], duoi=(x.b.match(/[ぁ-ん]+$/)||[""])[0]; const add=r=>{ if(r&&R.length<n&&!R.includes(r)&&r.endsWith(duoi)&&r.length>duoi.length&&Math.abs(r.length-x.r.length)<2) R.push(r) }; safe(()=>shuf(V().lan(w)).forEach(v=>add(V().info(v[0]).r))); if(R.length>2) R.length=2; readTraps8(x.r).forEach(add);
    const P=safe(()=>V18.pool("n3").concat(V18.pool("n4")),[]).filter(y=>y.r&&y.w!==w&&f.hasKj(y.w)).map(y=>String(y.r).split(/[\/／・（(]/)[0]); shuf(P.filter(r=>r[0]===x.r[0])).slice(0,60).forEach(add); shuf(P).forEach(add); const O=shuf(R); return mk("read","Đọc thế nào?",`<div class="k8-w jp">${H(x.b)}</div><div class="k8-dv">${H(x.g)}</div>`,O.map(y=>`<span class="jp">${H(y)}</span>`),O.indexOf(x.r)) }
  const R=shuf([w].concat(ws()));
  if(k==="pick") return mk("word","Từ nào mang nghĩa này?",`<div class="k8-n">${H(x.g)}</div>`,R.map(y=>`<span class="jp">${H(bareW(y))}</span>`),R.indexOf(w));
  if(k==="hear") return mk("listen","Nghe rồi chọn nghĩa",`<button type="button" class="k8-ear" data-k8="say" data-t="${H(x.r)}" aria-label="Nghe lại">🔊</button>`,R.map(y=>H(V().info(y).g)),R.indexOf(w),{auto:1});
  return mk("mean","Từ này nghĩa là gì?",`<div class="k8-w jp">${H(x.b)}</div>${st===0&&x.r!==x.b?`<div class="k8-r jp">${H(x.r)}</div>`:""}`,R.map(y=>H(V().info(y).g)),R.indexOf(w)) };
/* đáp án nhiễu có hình rõ và không chung hình nào với từ đang hỏi, cũng không chung với nhau */
K.nhieuHinh=(w,n,sib)=>{ const HI=window.HINH45, out=[], g0=V().info(w).g; const add=y=>{ if(out.length<n&&y!==w&&HI.loai(y)==="ro"&&good(y)&&V().info(y).g!==g0&&!HI.chung(w,y)&&!out.some(z=>HI.chung(z,y)||V().info(z).g===V().info(y).g)) out.push(y) }; shuf(sib||[]).forEach(add); shuf(safe(()=>V().wrongs(w,8,[]),[])).forEach(add); if(out.length<n) shuf(Object.keys(wsO())).slice(0,400).forEach(add); if(out.length<n) shuf([...HI.m.keys()]).slice(0,200).forEach(add); return out };
/* bẫy đọc: trường âm, âm đục, âm ngắt */
const readTraps8=r=>{ const out=[], p=(a,b)=>{ if(r.includes(a)) out.push(r.replace(a,b)) }; if(/[おこそとのほもよろごぞどぼぽょ]う/.test(r)) out.push(r.replace(/([おこそとのほもよろごぞどぼぽょ])う/,"$1")); if(/[うくすつぬふむゆるぐずぶぷゅ]う/.test(r)) out.push(r.replace(/([うくすつぬふむゆるぐずぶぷゅ])う/,"$1")); p("っ",""); p("か","が"); p("た","だ"); p("し","じ"); p("は","ば"); p("と","ど"); p("き","ぎ"); p("く","ぐ"); p("ょ","ゅ"); p("ゅ","ょ"); return shuf([...new Set(out)].filter(x=>x!==r&&x.length>1)).slice(0,2) };

/* ================= THEO DÕI TRONG MỘT LƯỢT CHƠI =================
   store[w] = {s: bậc câu hỏi, n: số lần hỏi, o: số lần đúng, x: số lần sai, f: các dạng đã đúng, t: đã thuộc trong lượt, k: nhãn, g: đã làm quen} */
K.o=(st,w,k)=>st[w]||(st[w]={s:0,n:0,o:0,x:0,f:"",k:k||""});
K.hit=(st,w,ok,kind)=>{ const d=K.o(st,w), mo=K.isNew(w), L=nk(); d.n++; L.n++; if(ok) L.ok++; const r={d,moi:mo,thuoc:false}; if(ok){ d.o++; d.s++; const c=(kind||"mean")[0]; if(!d.f.includes(c)) d.f+=c; const need=Math.min(2,K.dang(w).length); if(!d.t&&d.o>=3&&d.f.length>=need){ d.t=1; r.thuoc=true; K.ghi(w,d) } } else { d.x++; d.s=Math.max(0,d.s-1); if(d.t&&!mo) d.t=0 } return r };
/* ghi từ vào lịch ôn: từ mới vào sổ, từ hay sai thì ôn lại sớm */
K.ghi=(w,d)=>{ if(!K.isNew(w)) return false; safe(()=>wGrade(w,2)); const s=wsO()[w]; if(s&&d&&d.x>=3){ s.b=1; s.d=TODAY+1 } safe(()=>markDirty()); return true };
/* hết lượt: từ mới đã đúng từ 2 lần cũng ghi lại */
K.chot=st=>{ let n=0; Object.entries(st||{}).forEach(([w,d])=>{ if(d&&d.o>=2&&K.isNew(w)&&K.ghi(w,d)) n++ }); return n };
K.tong=st=>{ const e=Object.entries(st||{}).filter(([,d])=>d&&d.n>0); return {n:e.length,t:e.filter(([,d])=>d.t).length,moi:e.filter(([,d])=>d.k==="moi").length,hoi:e.reduce((a,[,d])=>a+d.n,0),dung:e.reduce((a,[,d])=>a+d.o,0),yeu:e.filter(([,d])=>d.x>0&&!d.t).map(([w])=>w)} };

/* ================= THẺ LÀM QUEN ================= */
K.meet=(w,o)=>{ o=o||{}; const f=F(), x=V().info(w), hc=V().hc(w), z=hc?null:safe(()=>f.exBest(w),null), pic=safe(()=>HINH45.tu(w),""); const t=hc?f.plainF(hc.jp):z?f.plainF(z[0]):"";
  const d=safe(()=>f.dungHTML(w),"");
  return `<div class="k8-meet"><div class="k8-mt">${o.nhan||K.nhan("moi")}<span>${H(o.tua||"Làm quen với từ này trước đã")}</span></div>
    ${pic?`<div class="h45-c meet">${pic}</div>`:""}<div class="k8-core"><div><div class="k8-w jp">${H(x.b)}</div><div class="k8-r jp">${H(x.r)} <button type="button" class="k8-sp" data-k8="say" data-t="${H(x.r)}" aria-label="Nghe từ">🔊</button></div><div class="k8-n">${H(x.vi)}</div></div></div>
    ${hc?`<div class="k8-hc">${H(hc.sc)}</div><div class="k8-sen jp">${f.senH(hc.jp)}</div><div class="k8-dv">${H(hc.vi)}</div>`:z?`<div class="k8-sen jp">${f.senW(z[0],w)}</div><div class="k8-dv">${H(z[1])}</div>`:""}
    ${t?`<div class="k8-nb"><button type="button" class="k8-bt" data-k8="say" data-t="${H(t)}">🔊 Nghe cả câu</button></div>`:""}<div class="k8-doc">${safe(()=>f.docHTML(w,1),"")}</div>${d?`<div class="k8-dg">${d}</div>`:""}</div>` };
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-k8="say"]'); if(b){ e.stopPropagation(); safe(()=>V18.say(b.dataset.t)); return } const c=e.target.closest&&e.target.closest(".k8-meet [data-n7]"); if(c&&(c.dataset.n7==="say"||c.dataset.n7==="slow")){ const w=c.dataset.w; safe(()=>V18.say(V().info(w).r)) } },true);
})();
