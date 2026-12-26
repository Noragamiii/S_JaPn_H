/* Sổ luyện N3 — v37: NHỚ TỪ SÂU
   1. Học sâu: 5 từ một lượt, mỗi từ gắn một "móc nhớ", tự nhớ lại xen kẽ 3 kiểu (nghĩa → cách đọc → trong câu) rồi chốt không nhìn.
   2. Ôn lại ngay trong ngày: sau 10 phút → buổi tối → sáng mai (lịch ôn cũ tiếp tục từ đó).
   3. Ôn từ bằng cách tự nhớ ra (ghép kana, điền câu, chọn giữa các từ dễ lẫn) thay cho chọn nghĩa.
   4. Công cụ: từ Hán Việt cho không, họ từ, chữa từ lì, cặp dễ lẫn, nhà ký ức, nghe trước khi ngủ, kho nhớ sắp phai.
   Phủ lên các bản trước bằng cách bọc hàm toàn cục. Dữ liệu riêng ở S.m37 (đi theo sao lưu / đồng bộ).
   Mẹo âm thanh tiếng Việt (data/v37-am.js) tự soạn cho sổ. Cảnh nhà và phố dựng từ bộ mô hình KayKit (CC0). */
(function(){
"use strict";
if(typeof cardData!=="function"||typeof kxModal!=="function"||!window.V17||!window.V18){ console.warn("[v37] thiếu phần nền"); return }
const AM=window.V37AM||{A:"",F:{}};
const V=window.V37={v:"37a"};
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const safe=(f,d)=>{ try{ const v=f(); return v==null?d:v }catch(e){ return d } };
const H=s=>esc(String(s==null?"":s));
const isKj=c=>/[一-鿿㐀-䶿々]/.test(c), hasKj=s=>/[一-鿿㐀-䶿々]/.test(s), isKata=s=>/^[ァ-ヺー・]+$/.test(s);
const bare=w=>String(w).replace(/[（(].*?[)）]/g,"").split("/")[0].replace(/[〜～]/g,"").trim();
const hira=s=>String(s).replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const kata=s=>String(s).replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96));
const nd=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/gi,"d").toLowerCase();
const low=s=>String(s||"").toLowerCase().normalize("NFC");
const mix=a=>shuffle(a.slice());
const plainF=s=>String(s).replace(/\[([^\[\]|]+)\|[^\[\]|]+\]/g,"$1").replace(/[{}]/g,"");
const rubyF=s=>H(s).replace(/\[([^\[\]|]+)\|([^\[\]|]+)\]/g,"<ruby>$1<rt>$2</rt></ruby>");
const MIN=60000, hm=t=>{ const d=new Date(t); return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0") };

/* ================= sửa nghĩa gán nhầm theo từ đồng âm (飼う "mua" → "nuôi"…) ================= */
safe(()=>{ const F=AM.F||{}; DIC.forEach(d=>{ const f=F[d[0]]; if(!f) return; if(f[0]) d[3]=f[0]; if(f[1]) d[1]=f[1] }) });

/* ================= cấu hình trên máy + dữ liệu đồng bộ ================= */
const LS="so-luyen-n3-v37", DEF={deep:1,set:3,nhac:1,auto:1,ro:1};
let C=(()=>{ try{ return Object.assign({},DEF,JSON.parse(localStorage.getItem(LS)||"{}")) }catch(e){ return Object.assign({},DEF) } })();
const saveC=()=>{ try{ localStorage.setItem(LS,JSON.stringify(C)) }catch(e){} };
V.cfg=()=>C;
function M(){ let m=S.m37; if(!m||typeof m!=="object") m=S.m37={}; ["w","cf","pl","lc","dy","bx"].forEach(k=>{ if(!m[k]||typeof m[k]!=="object") m[k]={} }); return m }
V.M=M;
function W(w){ const m=M(); return m.w[w]||(m.w[w]={t:0}) }
function day(){ const m=M(); const d=m.dy[TODAY]||(m.dy[TODAY]={n:0,lo:0,rv:0}); const ks=Object.keys(m.dy).map(Number).sort((a,b)=>a-b); while(ks.length>60) delete m.dy[ks.shift()]; return d }
const dirty=()=>safe(()=>markDirty());
const _ms=window.mergeState;
if(typeof _ms==="function") window.mergeState=function(inc){ const r=_ms.apply(this,arguments); try{ const x=inc&&inc.m37; if(x&&typeof x==="object"){ const m=M();
  ["w","lc"].forEach(k=>Object.entries(x[k]||{}).forEach(([w,d])=>{ const c=m[k][w]; if(d&&(!c||(d.t||0)>(c.t||0))) m[k][w]=d }));
  Object.entries(x.cf||{}).forEach(([w,o])=>{ const c=m.cf[w]||(m.cf[w]={}); Object.entries(o||{}).forEach(([k,n])=>{ c[k]=Math.max(c[k]||0,+n||0) }) });
  Object.entries(x.pl||{}).forEach(([k,d])=>{ const c=m.pl[k]; if(d&&(!c||(d.t||0)>(c.t||0))) m.pl[k]=d });
  Object.entries(x.dy||{}).forEach(([k,d])=>{ const c=m.dy[k]||(m.dy[k]={}); Object.entries(d||{}).forEach(([q,n])=>{ c[q]=Math.max(c[q]||0,+n||0) }) });
  Object.entries(x.bx||{}).forEach(([k,d])=>{ const c=m.bx[k]; if(d&&(!c||(d[0]||0)>(c[0]||0))) m.bx[k]=d }) } }catch(e){ console.error("[v37]",e) } return r };

/* ================= nạp dữ liệu cần dùng ================= */
let RDY=null, READY=false;
function script(src,test){ return new Promise(res=>{ if(test()) return res(1); const el=document.createElement("script"); el.src=src; el.onload=()=>res(1); el.onerror=()=>res(0); document.head.appendChild(el) }) }
function ensure(){ if(!RDY) RDY=Promise.all([Promise.resolve().then(()=>kxLoad()).catch(()=>0),script("data/v17-x.js?v=17a",()=>!!window.V17X),script("data/v37-doc.js?v=45a",()=>!!window.V37DOC)]).then(()=>{ READY=true; docs(); IC.clear(); safe(()=>BAO46.napHC()); IX=null; FREE=null }); return RDY }
V.ensure=ensure;

/* ================= hoàn cảnh, cách dùng, furigana ================= */
const HC=new Map(), RUB=new Map(), CUM=new Map();
function docs(){ const D=window.V37DOC; if(!D||HC.size) return; String(D.H).split("\n").forEach(l=>{ const a=l.split("\t"); if(a.length>=5) HC.set(a[0],{sc:a[1],jp:a[2],vi:a[3],cum:a[4]?a[4].split(";").map(c=>{ const i=c.lastIndexOf("="); return i<0?[c,""]:[c.slice(0,i),c.slice(i+1)] }):[],note:a[5]||""}) });
  String(D.S).split("\n").forEach(l=>RUB.set(plainF(l),l)); String(D.C).split("\n").forEach(l=>{ const a=l.split("\t"); CUM.set(a[0],{c:a[1].split(";").map(x=>{ const i=x.indexOf("="); return i<0?[x,""]:[x.slice(0,i),x.slice(i+1)] }),p:a[2]||""}) });
  /* từ đã có hoàn cảnh soạn sẵn được học trước trong cùng cấp */
  safe(()=>[3,4,5].forEach(lv=>{ const L=levelOrder(lv); const T=i=>{ const w=wdW(i); return HC.has(w)?0:safe(()=>KX.TB[w].ex,"")||cardData(w).ex||safe(()=>V17X.W[w][4].length,0)?1:2 }; const G=[[],[],[]]; L.forEach(i=>G[T(i)].push(i)); G.flat().forEach((x,i)=>{ L[i]=x }) })) }
const RB=j=>{ const s=String(j); return /\[[^\]|]+\|/.test(s)?s:RUB.get(plainF(s))||s };
V.hc=w=>HC.get(w)||null;
/* v46: hoàn cảnh lấy từ bài báo bạn đọc, chỉ dùng khi từ chưa có hoàn cảnh soạn sẵn */
V.themHC=(w,h)=>{ if(!HC.size||HC.has(w)&&!HC.get(w).bao||!h) return; HC.set(w,{jp:h[0],vi:h[1]||"",sc:h[2]||"",cum:[],note:"",bao:1}); IC.delete(w) };
/* câu có {từ đích}: tô đậm từ đích, giữ furigana */
const senH=s=>rubyF(s).replace(/\{/g,'<mark>').replace(/\}/g,'</mark>');
/* furigana cho câu thường, tô đậm từ w nếu thấy */
function senW(j,w){ const r=RB(j); const st=stem(bare(w)); const h=rubyF(r); const m=[...r.matchAll(/\[([^\[\]|]+)\|[^\[\]|]+\]/g)].find(x=>x[1]===st||st.startsWith(x[1])&&x[1].length>=1&&isKj(st[0])&&x[1][0]===st[0]); if(m){ const t=`<ruby>${H(m[1])}<rt>`; const i=h.indexOf(t); if(i>=0){ const e=h.indexOf("</ruby>",i)+7; return h.slice(0,i)+"<mark>"+h.slice(i,e)+"</mark>"+h.slice(e) } } return h.replace(H(st),x=>`<mark>${x}</mark>`) }

/* ================= cách đọc: tách từng chữ ================= */
function roma(r){ const m=mora(hira(r)); let o=""; m.forEach((x,i)=>{ if(x==="っ"){ const n=m[i+1]?r1(m[i+1]):""; o+=n?(n.startsWith("ch")?"t":n[0]):""; return } if(x==="ー"){ o+=o.slice(-1); return } o+=r1(x) }); return o }
const R1={"し":"shi","ち":"chi","つ":"tsu","ふ":"fu","じ":"ji","ぢ":"ji","づ":"zu","を":"o","ん":"n"};
const r1=x=>{ if(R1[x]) return R1[x]; const L=ROM[x]; if(!L) return x; return L.find(y=>/^(sh|ch|j)[aueo]/.test(y))||L[0] };
const DAK=x=>VOI[x[0]]?[VOI[x[0]]+x.slice(1)].concat("はひふへほ".includes(x[0])?[PA[VOI[x[0]]]+x.slice(1)]:[]):[];
function docCua(k){ const e=safe(()=>KX.BY[k],null); if(!e) return []; const out=[]; const add=(r,t)=>{ r=hira(String(r).replace(/[-〜]/g,"")).split(".")[0]; if(!r||out.some(x=>x[0]===r)) return; out.push([r,t]) };
  (e.on||[]).forEach(r=>add(r,"on")); (e.kun||[]).forEach(r=>{ add(r,"kun"); const f=hira(String(r).replace(/[-.〜]/g,"")); add(f,"kun"); if(/[うくすつぬむるぐぶ]$/.test(f)&&f.length>1){ const i={"う":"い","く":"き","ぐ":"ぎ","す":"し","つ":"ち","ぬ":"に","む":"み","る":"り","ぶ":"び"}[f.slice(-1)]; add(f.slice(0,-1)+i,"kun") } }); 
  out.slice().forEach(([r,t])=>{ DAK(r).forEach(x=>out.push([x,t])); if(/[くつちき]$/.test(r)&&r.length>1) out.push([r.slice(0,-1)+"っ",t]) }); return out }
const CHIA=new Map();
function chia(w){ if(CHIA.has(w)&&READY) return CHIA.get(w); const o=I(w); const cs=[...o.b], R=hira(o.r); let best=null;
  const go2=(i,p,acc)=>{ if(best) return; if(i===cs.length){ if(p===R.length) best=acc; return } const c=cs[i]; if(!isKj(c)){ if(R[p]===hira(c)) go2(i+1,p+1,acc.concat([{k:c,r:hira(c),t:""}])); return }
    const rs=c==="々"&&i?docCua(cs[i-1]):docCua(c); rs.slice().sort((a,b)=>b[0].length-a[0].length).forEach(([r,t])=>{ if(R.startsWith(r,p)) go2(i+1,p+r.length,acc.concat([{k:c,r,t}])) }) };
  if(o.kj.length&&R) go2(0,0,[]);
  if(!best&&cs.filter(isKj).length===1){ const i=cs.findIndex(isKj), a=hira(cs.slice(0,i).join("")), z=hira(cs.slice(i+1).join("")); if(R.startsWith(a)&&R.endsWith(z)&&R.length>a.length+z.length) best=[{k:cs.slice(0,i).join(""),r:a,t:""},{k:cs[i],r:R.slice(a.length,R.length-z.length),t:"kun"},{k:cs.slice(i+1).join(""),r:z,t:""}].filter(x=>x.k) }
  if(best){ const m=[]; best.forEach(x=>{ const l=m[m.length-1]; if(!x.t&&l&&!l.t){ l.k+=x.k; l.r+=x.r } else m.push(Object.assign({},x)) }); best=m } CHIA.set(w,best); return best }
V.chia=chia;
/* từ khác bạn gặp có cùng chữ và cùng cách đọc */
function cungDoc(k,r,w){ return (ix().by[k]||[]).filter(v=>v!==w&&hasKj(v)).map(v=>[v,safe(()=>(chia(v)||[]).some(x=>x.k===k&&x.r===r),false)]).filter(x=>x[1]).map(x=>x[0]).sort((a,b)=>known(b)-known(a)||(I(b).lv-I(a).lv)).slice(0,2) }
function docHTML(w,full){ const o=I(w), c=chia(w); const rm=roma(o.r);
  const rows=c&&o.kj.length?`<div class="n7-ch2">${c.map((x,i)=>`<span class="${x.t?"k"+(i%3):"o"}"><b class="jp">${H(x.k)}</b><i class="jp">${H(x.r)}</i></span>`).join("")}</div>`:"";
  const same=full&&c?c.filter(x=>x.t&&x.k.length===1).map(x=>{ const v=cungDoc(x.k,x.r,w); return v.length?`<li><b class="jp">${H(x.k)}</b> cũng đọc <b class="jp">${H(x.r)}</b> trong ${v.map(y=>`<span class="jp">${H(bare(y))}</span> <small>${H(I(y).r)}, ${H(I(y).g)}</small>`).join(" · ")}</li>`:"" }).filter(Boolean).slice(0,2).join(""):"";
  return `<div class="n7-doc">${rows}<div class="n7-rm"><b class="jp">${H(o.r)}</b><span>${H(rm)}</span><button type="button" class="n7-s" data-n7="say" data-w="${H(w)}" aria-label="Nghe">🔊</button><button type="button" class="n7-s" data-n7="slow" data-w="${H(w)}" aria-label="Nghe chậm">🐢</button></div>${same?`<ul>${same}</ul>`:""}</div>` }
/* cách dùng: cụm hay đi kèm + dạng chia / nối */
function nhom(o){ if(o.pos==="v1") return 2; if(o.pos==="v5") return 1; if(/する$/.test(o.b)||o.pos==="vsi") return 3; return 0 }
function dangHTML(w){ const o=I(w), g=nhom(o), b=o.b; if(g){ const f=x=>safe(()=>conjAs(b,g,x),""); const giong=g===1&&/[いきしちにひみりえけせてねへめれぎじびげぜでべ]る$/.test(hira(o.r)); return `<div class="n7-dg"><span>Động từ nhóm ${g}${giong?" (trông giống nhóm 2, coi chừng)":""}</span><b class="jp">${H(f("masu"))}</b><b class="jp">${H(f("te"))}</b><b class="jp">${H(f("nai"))}</b></div>` }
  if(o.pos==="na") return `<div class="n7-dg"><span>Tính từ đuôi な</span><b class="jp">${H(b)}な＋danh từ</b><b class="jp">${H(b)}に＋động từ</b></div>`; if(o.pos==="adj"&&/い$/.test(b)) return `<div class="n7-dg"><span>Tính từ đuôi い</span><b class="jp">${H(b.slice(0,-1))}くて</b><b class="jp">${H(b.slice(0,-1))}くない</b><b class="jp">${H(b.slice(0,-1))}かった</b></div>`; return "" }
function cums(w){ const h=HC.get(w); if(h&&h.cum.length) return h.cum; const a=CUM.get(w); return a?a.c:[] }
const troH=raw=>{ let seen=0; return String(raw).split(/(\[[^\]]+\])/).map((p,i,A)=>{ if(p[0]==="["||!p) return rubyF(p); const m=p.match(/^(〜?)(を|に|が|で|と)(?!ある$)(.*)$/); if(m&&!seen&&(i>0||m[1])&&(m[3]||A[i+1])){ seen=1; return H(m[1])+`<em>${m[2]}</em>`+H(m[3]) } const k=!seen&&p.match(/^(.*[ァ-ヺー])(を|に|が|で|と)(.*)$/); if(k){ seen=1; return H(k[1])+`<em>${k[2]}</em>`+H(k[3]) } return H(p) }).join("") };
function dungHTML(w){ const c=cums(w), h=HC.get(w); const d=dangHTML(w); if(!c.length&&!d) return ""; return `<div class="n7-dung"><div class="n7-hh">Cách dùng</div>${c.length?`<ul>${c.slice(0,3).map(x=>`<li><b class="jp">${troH(x[0])}</b>${x[1]?`<span>${H(x[1])}</span>`:""}</li>`).join("")}</ul>`:""}${d}${h&&h.note?`<p class="n7-nt">${H(h.note)}</p>`:""}</div>` }

/* ================= thông tin một từ ================= */
const ND=new Map(); String(AM.A||"").split("\n").forEach(l=>{ const a=l.split("|"); if(a[2]) ND.set(a[0],{n:a[1],c:a[2]}) });
V.am=w=>ND.get(w)||null;
const g1=vi=>{ let s=String(vi||"").split(/[;；]/)[0].trim(); if(s.length>26) s=s.replace(/\([^)]*\)/g,""); if(s.length>30) s=s.split(",")[0]; s=s.replace(/^…|^〜.*?:/,"").replace(/\s+([,.])/g,"$1").replace(/\s+/g," ").trim(); return s||String(vi||"").trim() };
const segs=vi=>low(vi).replace(/\([^)]*\)/g,"").split(/[,;:\/·…]/).map(s=>s.trim()).filter(s=>s.length>1);
const IC=new Map();
function I(w){
  if(IC.has(w)) return IC.get(w);
  const c=cardData(w); const tb=safe(()=>KX.TB[w]||KX.TB[bare(w)],null); const x=safe(()=>V17X.W[w],null)||safe(()=>V17X2.W[w],null);
  const o={w,b:bare(w),r:String(c.r||(tb&&tb.r)||(x&&x[0])||"").split(/[・\/;、,\s]/)[0].replace(/[〜～]/g,""),vi:c.vi||(tb&&tb.vi)||(x&&x[2])||c.en||"",en:c.en||"",lv:c.lv||(tb?3:0)||(x&&x[3])||0,pos:String(c.pos||"").split(",")[0]};
  if(!o.r) o.r=o.b; if(/する$/.test(o.r)&&!/する$/.test(o.b)) o.r=o.r.slice(0,-2); o.g=g1(o.vi);
  o.kj=[...new Set([...o.b].filter(k=>isKj(k)&&k!=="々"))].map(k=>{ const e=safe(()=>KX.BY[k],null); return {k,hv:String(e?e.hv:"").split(",")[0].trim().toUpperCase(),vi:g1(e?e.vi:"").split(",")[0]} });
  o.hv=String((tb&&tb.hv)||(x&&x[1])||o.kj.map(k=>k.hv).join(" ")).toUpperCase().trim();
  const a=nd(o.hv).replace(/[^a-z ]/g,"").replace(/\s+/g," ").trim(); const mine=" "+nd(c.vi||"").replace(/[^a-z]+/g," ")+" ";
  o.free=!!(a.includes(" ")&&o.kj.length>=2&&mine.includes(" "+a+" "));
  o.ex=[]; const add=(j,v)=>{ if(j&&!/[_＿~〜]{2}|_|~|表[０-９]/.test(plainF(j)+v)&&!o.ex.some(e=>plainF(e[0])===plainF(j))) o.ex.push([String(j),String(v||"")]) };
  const hc=HC.get(w); if(hc) add(hc.jp.replace(/[{}]/g,""),hc.vi); if(tb&&tb.ex) add(RB(tb.ex),tb.exv); if(x&&x[4]) x[4].forEach(e=>add(e[0],e[1])); if(c.ex) add(RB(c.ex),c.exv||"");
  o.am=ND.get(w)||null; IC.set(w,o); return o }
V.info=I;
/* câu ví dụ đẹp nhất: câu soạn sẵn → câu của bộ 1800 từ → câu trong sổ → câu khác, ưu tiên ngắn vừa */
const exBest=w=>{ const o=I(w); let b=null,bs=1e9; o.ex.forEach((e,i)=>{ if(!e[1]) return; const n=plainF(e[0]).length; const sc=i*7+Math.abs(n-16)+(n>40?30:0); if(sc<bs){ bs=sc; b=e } }); return b };
const picOf=w=>safe(()=>V20VOC.pic(w),null);
const GRS=safe(()=>new Intl.Segmenter("vi",{granularity:"grapheme"}),null); const grs=e=>GRS?[...GRS.segment(e)].map(x=>x.segment):[...e];
function picBig(w,cls){ if(!cls) return safe(()=>HINH45.tu(w),""); const p=picOf(w); if(p&&p.e){ const g=grs(p.e); const u=[...new Set(g)]; if(u.length<g.length) return `<span class="m20-e n7-pic ${cls||""} g${u.length}" aria-hidden="true">${H(u.join(""))}</span>` } return safe(()=>V20VOC.picHTML(w,"n7-pic "+(cls||"")),"") }
/* hình đại diện một ô: bỏ qua người, nhà, mũi tên đứng trước vì từ nào cũng có */
const emo=w=>{ const p=picOf(w); if(!p||!p.e) return ""; const g=grs(p.e); return g.find(x=>!/^(🧑|👦|👧|👨|👩|🧍|👥|👤|🏠|🏢|➡️|⬅️|⬆️|⬇️|↔️|➖|➕)/u.test(x))||g[0] };
const say=w=>safe(()=>V18.say(bare(w)));
const kjArt=k=>safe(()=>KJTRANH.has(k)?KJTRANH.svg(k):"","");
const kjCap=k=>safe(()=>KJTRANH.info(k).t,"")||"";
const known=w=>{ const s=safe(()=>wsOf(w),null); return s?s.b:-1 };

/* ================= móc nhớ ================= */
const SEN=s=>H(s).replace(/«([^»]*)»/g,"<b>$1</b>"), HID=s=>H(s).replace(/«[^»]*»/g,'<b class="n7-hid">?</b>');
const NEO=(o,hide)=>`<span class="n7-neo"><span class="jp">${H(o.r)}</span><i>nghe như</i><b>${H(o.am.n)}</b></span><span class="n7-sc">${hide?HID(o.am.c):SEN(o.am.c)}</span>`;
function hooks(w){
  const o=I(w), out=[]; const note=safe(()=>S.m17.n[w].x,"");
  if(note) out.push({k:"me",ic:"✍️",t:"Của bạn",h:H(note),q:H(note)});
  if(o.free) out.push({k:"hv",ic:"🇻🇳",t:"Hán Việt",h:`${o.kj.map(k=>`<span class="jp">${H(k.k)}</span> <b>${H(k.hv)}</b>`).join(" + ")} → đọc âm Hán Việt là ra nghĩa: <b>${H(low(o.hv))}</b>`,q:`Âm Hán Việt: <b>${H(o.hv)}</b>`});
  if(o.am) out.push({k:"am",ic:"👂",t:"Âm thanh",h:NEO(o),q:NEO(o,1)});
  if(!o.free&&o.kj.length>=2) out.push({k:"gh",ic:"🧩",t:"Ghép nghĩa",h:`${o.kj.map(k=>`<span class="jp">${H(k.k)}</span> <b>${H(k.vi||k.hv)}</b> <small>${H(k.hv)}</small>`).join(" + ")} → <b>${H(o.g)}</b>`,q:o.kj.map(k=>`<span class="jp">${H(k.k)}</span> <b>${H(k.vi||k.hv)}</b>`).join(" + ")+" → ?"});
  const cap=o.kj.filter(k=>kjCap(k.k)); if(cap.length) out.push({k:"tr",ic:"🖼️",t:"Tranh chữ",h:cap.slice(0,2).map(k=>`<span class="jp">${H(k.k)}</span> ${H(kjCap(k.k))}`).join(" · ")+(o.kj.length===1?` → <b>${H(o.g)}</b>`:""),q:cap.slice(0,2).map(k=>`<span class="jp">${H(k.k)}</span> ${H(kjCap(k.k))}`).join(" · ")});
  if(isKata(o.b)){ const ka=safe(()=>V17D.KATA[o.b],"")||String(o.en).split(/[;,(]/)[0].trim(); if(ka) out.push({k:"ka",ic:"🔤",t:"Từ mượn",h:ka[0]==="!"?`Đừng đoán theo tiếng Anh: từ này gốc là ${H(ka.slice(1))}`:`Đọc to <b class="jp">${H(o.b)}</b> là nghe ra <b>${H(ka)}</b>`,q:ka[0]==="!"?H(ka.slice(1).split("—")[0]):`Đọc to lên, giống từ tiếng Anh nào?`}) }
  if(/^(.{2})\1$/.test(o.b)&&!o.am) out.push({k:"la",ic:"🔁",t:"Từ láy",h:`Đọc to <b class="jp">${H(o.b)}</b> ba lần, vừa đọc vừa làm động tác “${H(o.g)}”`,q:"Đọc to ba lần kèm động tác…"});
  const kin=kinOf(w).filter(x=>known(x)>=2).slice(0,3); if(kin.length) out.push({k:"ho",ic:"🌳",t:"Từ bạn đã biết",h:"Cùng họ với "+kin.map(x=>`<span class="jp">${H(bare(x))}</span> <small>${H(I(x).g)}</small>`).join(" · "),q:"Cùng họ với "+kin.map(x=>`<span class="jp">${H(bare(x))}</span>`).join(" · ")});
  if(!out.length||(out.length<2&&!o.kj.length)) out.push({k:"hi",ic:"💭",t:"Hình dung",h:tuong(w),q:"Nhớ lại cảnh bạn đã hình dung…"});
  return out.slice(0,5) }
V.hooks=hooks;
function hookOf(w){ const hs=hooks(w); const k=safe(()=>M().w[w].h,""); return hs.find(x=>x.k===k)||hs[0] }
function hookLine(w,q){ const h=hookOf(w); return h?`<div class="n7-hl"><span class="n7-hi" aria-hidden="true">${h.ic}</span><div>${q?h.q:h.h}</div></div>`:"" }
/* cảnh hình dung cho từ không có mẹo nào khác */
function hinh(w){ const o=I(w), g=`<b>${H(o.g)}</b>`; const n=[...w].reduce((a,c)=>a+c.charCodeAt(0),0);
  if(/^(v|vsi|vk)/.test(o.pos)) return [`một chú gấu đang hì hục ${g}`,`bạn thân của bạn đang ${g} giữa ánh đèn sân khấu`,`cả đàn chim cánh cụt xếp hàng để ${g}`][n%3];
  if(/^(adj|na)/.test(o.pos)&&!/^(adj-no)/.test(o.pos)) return [`một chú gấu trông cực kỳ ${g}`,`một tấm biển đèn nhấp nháy chữ ${g}`,`ông hàng xóm đang la lên: “${g} quá!”`][n%3];
  if(/^(adv|exp|conj|int|pn|suf|pref|conn)/.test(o.pos)) return [`một con vẹt cứ nhắc mãi <span class="jp">「${H(o.b)}」</span>, nghĩa là ${g}`,`ông thầy bói thì thầm <span class="jp">「${H(o.b)}」</span>: ${g}`][n%2];
  const pc=picOf(w); if(!pc||pc.src!=="word"||(o.kj.length>=2&&/する|sự |việc /.test(cums(w).map(x=>plainF(x[0])).join(" ")+o.vi))) return [`một chú gấu giơ cao tấm biển to đùng ghi ${g}`,`cả đám đông đang hô vang: “${g}! ${g}!”`,`mấy chữ <span class="jp">${H(o.b)}</span> bằng đèn neon nhấp nháy, một em bé chỉ tay đọc to: ${g}`][n%3];
  return [`${g} khổng lồ, to bằng cả căn phòng`,`${g} biết nói, đang gọi tên bạn`,`${g} phát sáng, bay lơ lửng`][n%3] }
const tuong=w=>`Nhắm mắt 3 giây, thấy ${hinh(w)}.`;

/* ================= chỉ mục từ: họ từ, từ dễ lẫn ================= */
let IX=null;
function ix(){ if(IX) return IX; const by={},rd={},all=[],seen=new Set(); const add=w=>{ if(seen.has(w)) return; const c=cardData(w); if(!c.vi) return; seen.add(w); all.push(w); new Set([...bare(w)].filter(isKj)).forEach(k=>(by[k]=by[k]||[]).push(w)); (rd[c.r]=rd[c.r]||[]).push(w) };
  [5,4,3].forEach(lv=>levelOrder(lv).forEach(i=>add(wdW(i)))); safe(()=>KX.T.forEach(t=>add(t.w))); Object.keys(S.ws||{}).forEach(w=>safe(()=>add(w)));
  return IX={by,rd,all,seen} }
const SIM=("持待特侍詩 料科 間問聞開閉門 末未 千干 士土 人入 大太犬 日目白自百 牛午 右石若 名各 休体 鳥島 池地他 教数 週遅違 読続 銀鉄録 住往注主 木本末 買員貝 会合 雷雪雲 考老孝者 予子 万方 北比 使便 早草 験検険 記紀 暑者署 低底 治始 輸輪論 績積責 由曲申 減感 録緑 求救球 徒従 延庭 借昔惜 帰掃 閉閑 材村 坂板版 旅族 若苦 味未妹 伝転 服報 招紹 則側測 複復腹 宮官営 幸辛 設説 決快 経軽 達送 困因囚回 起越超 助動働 取最 飯飲館 晴清静情 反友 深探 増贈 当光 勝負 走足 力刀 夫失 皿血 結婚 終冬 重動 洗先 集進 屋室 理野里 有存在 閣関 疲病痛 投役 折祈所 忙忘 悲怒 券巻 席度 貸賃 乾幹 塩温 量重 卒率 個固 像象 詳洋 頂預順 頭顔題類 喜嬉 難離 暖緩 薄簿 織職識 恋変 望忘").split(" ").map(s=>[...s]);
const SIMK=(()=>{ const m={}; SIM.forEach(g=>g.forEach(k=>{ m[k]=(m[k]||[]).concat(g.filter(x=>x!==k)) })); return m })();
function kinOf(w){ const x=ix(); const out=[]; I(w).kj.forEach(k=>(x.by[k.k]||[]).forEach(v=>{ if(v!==w&&!out.includes(v)) out.push(v) })); return out.sort((a,b)=>known(b)-known(a)) }
const over=(a,b)=>{ const A=segs(a), B=segs(b); return A.some(t=>B.includes(t)) };
/* những từ dễ lẫn với w, xếp theo mức nguy hiểm: [từ, lý do] */
function lan(w){ const x=ix(), o=I(w), out=[], has=new Set([w]); const add=(v,why)=>{ if(!v||has.has(v)||!x.seen.has(v)) return; const p=I(v); if(!p.vi||p.b===o.b||over(o.vi,p.vi)&&why!=="ch") return; has.add(v); out.push([v,why]) };
  Object.entries(M().cf[w]||{}).sort((a,b)=>b[1]-a[1]).forEach(([v])=>add(v,"ban"));
  const ks=[...o.b]; ks.forEach((c,i)=>(SIMK[c]||[]).forEach(s=>{ const t=ks.slice(); t[i]=s; const f=t.join(""); if(x.seen.has(f)) add(f,"net"); (x.by[s]||[]).forEach(v=>{ const b=bare(v); if([...b].length===ks.length&&[...b][i]===s) add(v,"net") }) }));
  if(hasKj(o.b)&&/[ぁ-ん]$/.test(o.b)) (x.by[ks.find(isKj)]||[]).forEach(v=>{ const b=bare(v); if(b[0]===o.b[0]&&/[うくぐすつぬぶむる]$/.test(b)&&/[うくぐすつぬぶむる]$/.test(o.b)&&!/する$/.test(b)) add(v,"ch") });
  (x.rd[cardData(w).r]||[]).forEach(v=>add(v,"am"));
  if(o.kj.length>=2) o.kj.forEach(k=>(x.by[k.k]||[]).forEach(v=>{ if([...bare(v)].length===ks.length&&I(v).kj.length===o.kj.length) add(v,"kj") }));
  return out }
V.lan=lan;
const LY={ban:"bạn từng chọn nhầm",net:"chữ Hán nhìn giống nhau",ch:"cùng gốc, khác đuôi (tự động từ / tha động từ)",am:"đọc giống nhau",kj:"chung một chữ Hán"};
const rnd=(w,n,skip)=>{ const o=I(w); const pool=levelOrder(Math.max(3,Math.min(5,o.lv||3))); const a=[], b=[]; for(let t=0;t<420&&a.length<n;t++){ const v=wdW(pool[Math.floor(Math.random()*pool.length)]); if(v===w||skip.includes(v)||a.includes(v)||b.includes(v)) continue; const p=I(v); if(!p.vi||over(o.vi,p.vi)||p.g===o.g) continue; if(p.pos===o.pos&&hasKj(p.b)===hasKj(o.b)) a.push(v); else b.push(v) } return a.concat(b).slice(0,n) };
/* 3 phương án nhiễu: ưu tiên từ dễ lẫn thật, rồi từ cùng lượt, rồi ngẫu nhiên */
function wrongs(w,n,sib){ const out=[]; const add=v=>{ if(out.length<n&&v!==w&&!out.includes(v)&&!over(I(v).vi,I(w).vi)&&!out.some(u=>I(u).g===I(v).g)) out.push(v) };
  mix(lan(w).slice(0,4)).slice(0,2).forEach(x=>add(x[0])); mix(sib||[]).slice(0,2).forEach(add); rnd(w,n+3,out).forEach(add); return out }
V.wrongs=wrongs;

/* ================= câu chêm và câu điền ================= */
function chem(w){ const o=I(w); const c=cardData(w); const tb=safe(()=>KX.TB[w],null), x=safe(()=>V17X.W[w],null); const gl=segs([c.vi,tb&&tb.vi,x&&x[2]].filter(Boolean).join(";")).filter(s=>s.length>=3&&s.length<=24).sort((a,b)=>b.length-a.length);
  const st=stem(o.b); let best=null; o.ex.forEach(([j,v])=>{ const jp=plainF(j); if(!v||v.length<14||v.length>120||!jp.includes(st)) return; const L=low(v); for(const g of gl){ const re=new RegExp("(^|[\\s,.“\"(])("+g.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")(?=[\\s,.!?”\":;)]|$)"); const m=L.match(re); if(m){ const at=m.index+m[1].length; const cand={a:v.slice(0,at),hit:v.slice(at,at+g.length),z:v.slice(at+g.length),jp:j,vi:v}; if(!best||v.length<best.vi.length) best=cand; break } } });
  return best }
const stem=b=>{ if(hasKj(b)&&/[ぁ-ん]$/.test(b)){ const m=b.match(/^(.*[一-鿿々])([ぁ-ん]*)$/); return m?m[1]:b } return /[うくぐすつぬぶむるい]$/.test(b)&&b.length>=4&&!hasKj(b)?b.slice(0,-1):b };
function cloze(w){ const o=I(w); const hc=HC.get(w); if(hc){ const m=hc.jp.match(/^(.*)\{(.*)\}(.*)$/); if(m) return {a:m[1],hit:m[2],z:m[3],jp:hc.jp,vi:hc.vi,sc:hc.sc,full:1,rb:1} } let best=null; o.ex.forEach(([j,v])=>{ if(!v) return; const jp=plainF(j); if(jp.length<6||jp.length>48) return; let k=o.b, at=jp.indexOf(k); if(at<0){ k=stem(o.b); at=k.length?jp.indexOf(k):-1 } if(at<0) return; const c={a:jp.slice(0,at),hit:k,z:jp.slice(at+k.length),jp:j,vi:v,full:k===o.b}; if(!best||(c.full&&!best.full)||(c.full===best.full&&jp.length<plainF(best.jp).length)) best=c }); return best }
V.chem=chem; V.cloze=cloze;
/* câu tập trợ từ: ưu tiên câu trong hoàn cảnh, rồi tới cụm soạn sẵn */
const TT=["を","に","が","で","と"];
const TX={疲れる:"に",濡れる:"で",重なる:"と"}, TB=/(急|本当|きちん|ずっ|ほっ|ちゃん|転ん|元気)$/;
function troTu(w){ const h=HC.get(w); if(!h) return null; const m=h.jp.match(/^(.*[^ぁ-んァ-ヺー]|.*[ぁ-んァ-ヺー])(を|に|が|で|と)\{(.*)\}(.*)$/); const out=[]; if(m&&!TB.test(plainF(m[1]))&&!/に$/.test(m[1])&&/[\]ァ-ヺーとのれこ]$/.test(m[1])) out.push({a:m[1],p:m[2],z:"{"+m[3]+"}"+m[4],vi:h.vi});
  h.cum.forEach(([c,v])=>{ if(!v||/^〜/.test(c)||/たい|ない|よう/.test(plainF(c))) return; const k=c.match(/^((?:\[[^\]]+\]|[ァ-ヺーぁ-ん])+?)(を|に|が|で|と)(\[[^\]]+\].*|[ぁ-ん]{2,})$/); if(k&&!TB.test(plainF(k[1]))) out.push({a:k[1],p:k[2],z:k[3],vi:v,cum:1}) });
  return out.length?out[Math.floor(Math.random()*Math.min(2,out.length))]:null }
V.troTu=troTu;

/* ================= kana ================= */
const mora=r=>String(r).match(/[ぁ-ゖァ-ヺ][ゃゅょぁぃぅぇぉャュョァィゥェォ]?|ー/g)||[];
const VOI={"か":"が","き":"ぎ","く":"ぐ","け":"げ","こ":"ご","さ":"ざ","し":"じ","す":"ず","せ":"ぜ","そ":"ぞ","た":"だ","ち":"じ","つ":"ず","て":"で","と":"ど","は":"ば","ひ":"び","ふ":"ぶ","へ":"べ","ほ":"ぼ"};
const VOR=Object.fromEntries(Object.entries(VOI).map(([a,b])=>[b,a])); const PA={"ば":"ぱ","び":"ぴ","ぶ":"ぷ","べ":"ぺ","ぼ":"ぽ","ぱ":"ば","ぴ":"び","ぷ":"ぶ","ぺ":"べ","ぽ":"ぼ"};
const NEAR={"し":"ち","ち":"し","つ":"す","す":"つ","ぬ":"め","め":"ぬ","る":"ろ","ろ":"る","ね":"れ","れ":"ね","わ":"ね","は":"ほ","ほ":"は","き":"さ","さ":"き","ま":"も","も":"ま","ん":"う","う":"お","お":"う","い":"え","え":"い","な":"た","ら":"う","り":"い","ゆ":"よ","よ":"ゆ","や":"か","む":"す","の":"め","ふ":"う","け":"は","こ":"い","に":"こ"};
function tiles(r){ const m=mora(r); const kt=isKata(r), T=x=>kt?kata(x):x; const pool=[]; const add=x=>{ x=x&&T(x); if(x&&!m.includes(x)&&!pool.includes(x)) pool.push(x) };
  mix(m).forEach(x=>{ const h=hira(x), a=h[0], y=h.slice(1); add((VOI[a]||VOR[a]||"")&&(VOI[a]||VOR[a])+y); if(PA[a]) add(PA[a]+y); if(y==="ゃ"||y==="ゅ"||y==="ょ") add(a+(y==="ょ"?"ゅ":"ょ")); else if(NEAR[a]) add(NEAR[a]) });
  if(!m.includes(T("う"))) add("う"); if(!m.includes(T("っ"))&&m.length>2) add("っ"); ["か","の","し","た","り","ま"].forEach(add);
  return mix(m.concat(pool.slice(0,Math.max(2,Math.min(5,9-m.length))))) }
const ROM=(()=>{ const m={}; const put=(k,r)=>(m[k]=m[k]||[]).push(r); const rows={"":"あいうえお",k:"かきくけこ",s:"さしすせそ",t:"たちつてと",n:"なにぬねの",h:"はひふへほ",m:"まみむめも",r:"らりるれろ",g:"がぎぐげご",z:"ざじずぜぞ",d:"だぢづでど",b:"ばびぶべぼ",p:"ぱぴぷぺぽ"};
  Object.entries(rows).forEach(([c,s])=>[..."aiueo"].forEach((v,i)=>put(s[i],c+v))); [["や","ya"],["ゆ","yu"],["よ","yo"],["わ","wa"],["を","wo"],["し","shi"],["ち","chi"],["つ","tsu"],["ふ","fu"],["じ","ji"],["ー","-"],["ん","nn"],["っ","xtu"]].forEach(([k,r])=>put(k,r));
  Object.entries({"き":"k","ぎ":"g","し":"s","じ":"z","ち":"t","に":"n","ひ":"h","び":"b","ぴ":"p","み":"m","り":"r"}).forEach(([k,c])=>["ゃ","ゅ","ょ"].forEach((y,i)=>{ const v="auo"[i]; put(k+y,c+"y"+v); if(k==="し") put(k+y,"sh"+v); if(k==="ち") put(k+y,"ch"+v); if(k==="じ"){ put(k+y,"j"+v); put(k+y,"jy"+v) } })); return m })();

/* ================= lịch ôn: khoảng cách tự co giãn theo trí nhớ của bạn ================= */
function heso(w,s){ const bx=Object.entries(M().bx).filter(([b])=>+b>=2).reduce((a,[,v])=>[a[0]+v[0],a[1]+v[1]],[0,0]); let k=1; if(bx[0]>=20){ const p=bx[1]/bx[0]; k=p<.65?.65:p<.75?.8:p<.85?.92:p>.94?1.2:1 } const x=(s&&s.x)||0; if(x>=5) k*=.6; else if(x>=3) k*=.75; return k }
const _wg=window.wGrade;
if(typeof _wg==="function") window.wGrade=function(w,g,rt,opt){ const s0=safe(()=>wsOf(w),null), b0=s0?s0.b:0, isNew=!s0, scan=opt&&opt.scan; const r=_wg.apply(this,arguments);
  try{ const s=wsOf(w); if(!scan&&!isNew&&b0>=1){ const bx=M().bx[b0]||(M().bx[b0]=[0,0]); bx[0]++; if(g>=2) bx[1]++; if(bx[0]>60){ bx[0]=Math.round(bx[0]/2); bx[1]=Math.round(bx[1]/2) } }
    if(s&&g===2&&!scan){ if(isNew){ s.d=TODAY+1 } else if(s.b>=3&&s.b<7) s.d=TODAY+Math.max(1,Math.round(WINT[s.b]*heso(w,s))) }
    if(isNew&&!scan&&g<3) loopStart(w) }catch(e){ console.error("[v37]",e) } return r };

/* ================= vòng nhớ trong ngày: 10 phút → buổi tối → sáng mai ================= */
function eveAt(){ const e=new Date(); e.setHours(20,30,0,0); return Math.max(+e,Date.now()+90*MIN) }
function loopStart(w){ const d=W(w); if(d.d0===TODAY&&d.lo) return; d.lo=1; d.at=Date.now()+10*MIN; d.d0=TODAY; d.t=Date.now(); dirty() }
function loopOK(w,ok){ const d=W(w); d.t=Date.now(); if(!ok){ d.at=Date.now()+10*MIN; d.f=(d.f||0)+1 } else if(d.lo===1){ d.lo=2; d.at=eveAt() } else d.lo=3; dirty() }
const loops=()=>Object.entries(M().w).filter(([w,d])=>d.d0===TODAY&&(d.lo===1||d.lo===2));
const loopDue=()=>loops().filter(([,d])=>d.at<=Date.now()).map(e=>e[0]);
const todayW=()=>Object.entries(M().w).filter(([w,d])=>d.d0===TODAY&&d.lo).map(e=>e[0]);
V.loopDue=loopDue; V.loops=loops; V.todayW=todayW;
V.hot=w=>{ const d=M().w[w]; return d&&d.d0>=TODAY-1&&d.lo?2.2:0 };
V.hotList=()=>Object.entries(M().w).filter(([w,d])=>d.d0>=TODAY-1&&d.lo).map(e=>e[0]);

/* ================= kho nhớ: ước lượng còn nhớ bao nhiêu (đường cong quên) ================= */
const dayOf=s=>Math.max(0,s.d-TODAY);
function kho(){ const a=Object.entries(S.ws||{}).filter(([w,s])=>s.b>=1&&s.b<7).map(([w,s])=>({w,s,r:s.d>TODAY?Math.max(.9,.99-.02*(8-Math.min(8,dayOf(s)))):Math.min(.9,.9*Math.pow(1+(19/81)*(TODAY-s.d+1)/Math.max(1,WINT[s.b]),-.9))-(s.x>=3?.12:0)})); return a.sort((x,y)=>x.r-y.r) }
V.kho=kho;
const li=()=>Object.entries(S.ws||{}).filter(([w,s])=>{ const c=M().lc[w]; const x=s.x||0; return x>=3&&s.b<=4&&(!c||x>=(c.x||0)+2) }).sort((a,b)=>(b[1].x||0)-(a[1].x||0)).map(e=>e[0]).filter(w=>I(w).vi);
V.li=li;
function acc7(){ let n=0,ok=0; for(let d=TODAY-6;d<=TODAY;d++){ const l=(S.wlog||{})[d]; if(l){ n+=l.n||0; ok+=l.ok||0 } } return n>=25?ok/n:null }

/* ================= khung màn hình ================= */
let EL=null, SS=null, Q=null, TM=null, FL=null;
const LGT=()=>EL&&!EL.hidden; V.isOpen=()=>!!LGT();
function mount(){ if(EL) return EL; EL=document.createElement("div"); EL.id="v37"; EL.hidden=true; EL.innerHTML=`<div class="n7-top"><button type="button" class="n7-x" data-n7="close" aria-label="Đóng">✕</button><div class="n7-bar"></div><div class="n7-cnt"></div></div><div class="n7-main"></div>`; document.body.appendChild(EL); return EL }
let OV="";
function show(){ mount(); if(EL.hidden){ EL.hidden=false; OV=document.documentElement.style.overflow; document.documentElement.style.overflow="hidden"; document.documentElement.classList.add("n7-on") } }
function hide(){ if(!EL) return; clearTimeout(TM); EL.hidden=true; document.documentElement.style.overflow=OV; document.documentElement.classList.remove("n7-on"); EL.className=""; safe(()=>speechSynthesis.cancel()); SS=null; Q=null; safe(()=>render()) }
function paint(html,o){ o=o||{}; show(); const m=$(".n7-main",EL); EL.className=o.cls||""; m.innerHTML=html; if(!o.keep) m.scrollTop=0; if(o.anim!==0){ const c=m.firstElementChild; if(c){ c.classList.remove("n7-in"); void c.offsetWidth; c.classList.add("n7-in") } } }
function bar(html,cnt){ mount(); $(".n7-bar",EL).innerHTML=html||""; $(".n7-cnt",EL).innerHTML=cnt||"" }
const prog=(i,n)=>`<div class="n7-pg"><i style="width:${n?Math.round(i*100/n):0}%"></i></div>`;
const ok2=ok=>safe(()=>ok?V12.sfx.ok():V12.sfx.bad());
const ghi=(w,k,v)=>{ const d=W(w); d.er=d.er||{}; d.er[k]=(d.er[k]||0)+(v||1); d.t=Date.now() };
const lon=(w,v)=>{ if(!v||v===w) return; const c=M().cf[w]||(M().cf[w]={}); c[v]=(c[v]||0)+1; const ks=Object.keys(c); if(ks.length>4){ ks.sort((a,b)=>c[a]-c[b]); delete c[ks[0]] } const all=Object.keys(M().cf); if(all.length>500) delete M().cf[all[0]] };

/* ================= các dạng câu hỏi ================= */
const canHear=w=>(typeof JA_VOICES!=="undefined"&&JA_VOICES.length>0)||safe(()=>!!KX_AUD[bare(w)],false);
function mk(t,w,o){ o=o||{}; const x=I(w); const q={t,w,o:x,sib:o.sib||[],hard:o.hard,pick:null,done:false,hint:0,t0:performance.now()};
  if(t==="cloze"&&!(q.cz=cloze(w))) t=q.t="chem"; if(t==="chem"&&!(q.cz=chem(w))){ if(q.cz=cloze(w)) t=q.t="cloze"; else t=q.t="pick" }
  if(t==="hear"&&!canHear(w)) t=q.t="mean";
  if(t==="kana"&&(!mora(x.r).length||mora(x.r).join("")!==x.r||mora(x.r).length>9)) t=q.t=hasKj(x.b)?"read":"pick";
  if(t==="tro"&&!(q.tr=troTu(w))) t=q.t=cloze(w)?"cloze":"pick"; if(t==="cloze"&&!q.cz) q.cz=cloze(w);
  if(t==="tro"){ q.rr=mix([q.tr.p].concat(mix(TT.filter(x=>x!==q.tr.p&&!(q.tr.p==="に"&&x==="と")&&!(q.tr.p==="と"&&x==="に")&&TX[w]!==x)).slice(0,3))) }
  else if(t==="mean"||t==="hear"){ q.op=mix([w].concat(wrongs(w,3,q.sib))); q.cover=t==="mean"&&!o.nocover }
  else if(t==="pick"||t==="cloze"||t==="chem"){ let ws=wrongs(w,5,q.sib); if(t!=="pick"){ const sc=v=>(I(v).pos===x.pos?2:0)+(hasKj(bare(v))===hasKj(x.b)?1:0)+(q.sib.includes(v)?1:0); ws=[...new Set(ws.concat(rnd(w,8,ws)))].map((v,i)=>[v,sc(v)-i*.01]).sort((a,b)=>b[1]-a[1]).map(v=>v[0]) } q.op=mix([w].concat([...new Set(ws)].slice(0,3))) }
  else if(t==="read"){ const rr=[x.r]; mix(lan(w)).forEach(v=>{ const r=I(v[0]).r; if(rr.length<4&&!rr.includes(r)) rr.push(r) }); rnd(w,9,[]).forEach(v=>{ const r=I(v).r; if(rr.length<4&&!rr.includes(r)&&Math.abs(r.length-x.r.length)<2) rr.push(r) }); q.rr=mix(rr) }
  else if(t==="kana"){ q.m=mora(x.r); q.ti=tiles(x.r); q.sel=[]; q.buf="" }
  return q }
const TIT={mean:"Từ này nghĩa là gì?",hear:"Nghe rồi chọn nghĩa",pick:"Từ nào mang nghĩa này?",read:"Đọc thế nào?",kana:"Ghép lại cách đọc",chem:"Chỗ trống là từ nào?",cloze:"Điền từ vào câu",tro:"Trợ từ nào đúng?"};
function qHTML(q){ const x=q.o, P=q.done; let top="",body="";
  const op=(lab,cls,fn)=>`<div class="n7-ops ${cls||""}">${q[q.t==="read"||q.t==="tro"?"rr":"op"].map((v,k)=>`<button type="button" class="n7-op ${P?(fn(v)?"ok":k===q.pick?"no":"dim"):""}" data-n7="pick" data-k="${k}" ${P?"disabled":""}><i>${k+1}</i><span>${lab(v)}</span></button>`).join("")}</div>`;
  if(q.t==="mean"||q.t==="hear"){
    top=q.t==="hear"&&!P?`<button type="button" class="n7-ear" data-n7="say" aria-label="Nghe lại">🔊</button>`:`<div class="n7-w jp">${H(x.b)}</div>`;
    body=q.cover&&!P?`<p class="n7-tip">Che đáp án lại. Tự nói nghĩa trong đầu trước, rồi mới mở.</p><button type="button" class="btn primary n7-big" data-n7="uncover">Nghĩ xong, mở đáp án</button>`:op(v=>H(I(v).g),"",v=>v===q.w) }
  else if(q.t==="pick"){ top=`${(x=>x?`<div class="h45-c">${x}</div>`:"")(picBig(q.w))}<div class="n7-vi">${H(x.g)}</div>`; body=op(v=>`<b class="jp">${H(bare(v))}</b>${P?`<small>${H(I(v).g)}</small>`:""}`,"g2",v=>v===q.w) }
  else if(q.t==="read"){ top=`<div class="n7-w jp">${H(x.b)}</div><div class="n7-vi s">${H(x.g)}</div>`; body=op(v=>`<b class="jp">${H(v)}</b>`,"g2",v=>v===x.r) }
  else if(q.t==="chem"||q.t==="cloze"){ const z=q.cz; const hole=P?`<mark class="jp">${H(q.t==="chem"?x.b:z.hit)}</mark>`:`<span class="n7-hole"></span>`;
    const R=x=>z.rb?rubyF(x):H(x); const rh=P&&z.rb?`<mark class="jp">${rubyF(z.hit)}</mark>`:hole;
    top=q.t==="chem"?`<div class="n7-sen vi">${H(z.a)}${hole}${H(z.z)}</div>`:`${z.sc?`<div class="n7-sit">${H(z.sc)}</div>`:""}<div class="n7-sen jp">${z.rb?R(z.a)+rh+R(z.z):P?senW(z.jp,q.w):H(z.a)+hole+H(z.z)}</div><div class="n7-tr">${H(z.vi)}</div>`; body=op(v=>`<b class="jp">${H(bare(v))}</b>${P?`<small>${H(I(v).g)}</small>`:""}`,"g2",v=>v===q.w) }
  else if(q.t==="tro"){ const z=q.tr; top=`<div class="n7-sen jp">${rubyF(z.a)}${P?`<mark class="jp">${z.p}</mark>`:`<span class="n7-hole s"></span>`}${senH(z.z).replace(/<\/?mark>/g,"")}</div><div class="n7-tr">${H(z.vi)}</div>`; body=op(v=>`<b class="jp">${v}</b>`,"g4",v=>v===z.p) }
  else if(q.t==="kana"){ const hs=hasKj(x.b)&&!q.hard; top=`${hs?"":`${(x=>x?`<div class="h45-c">${x}</div>`:"")(picBig(q.w))}`}${hs?`<div class="n7-w jp">${H(x.b)}</div>`:""}<div class="n7-vi ${hs?"s":""}">${H(x.g)}</div>`;
    body=`<div class="n7-slots">${q.m.map((_,i)=>{ const s=q.sel[i]; const bad=P&&(s==null||q.ti[s]!==q.m[i]); return `<button type="button" class="n7-slot jp ${s!=null?"f":""} ${P?(bad?"no":"ok"):""}" data-n7="unsel" data-i="${i}" ${P?"disabled":""}>${bad?`${s!=null?`<s>${H(q.ti[s])}</s>`:""}<b>${H(q.m[i])}</b>`:s!=null?H(q.ti[s]):""}</button>` }).join("")}</div>
      ${P?"":`<div class="n7-tiles">${q.ti.map((t,i)=>`<button type="button" class="n7-tile jp" data-n7="tile" data-i="${i}" ${q.sel.includes(i)?"disabled":""}>${H(t)}</button>`).join("")}</div><p class="n7-tip pc">Có thể gõ romaji trên bàn phím. Xoá: Backspace.</p>`}` }
  return `<section class="n7-card n7-q t-${q.t}"><div class="n7-ti">${TIT[q.t]}</div><div class="n7-top2">${top}</div>${body}
    ${P?"":`<div class="n7-sub"><button type="button" class="btn ghost small" data-n7="hint" ${q.hint?"disabled":""}>💡 Móc nhớ</button><button type="button" class="btn ghost small" data-n7="idk">Chịu, cho xem đáp án</button></div>`}
    <div class="n7-hintbox">${q.hint&&!P?hookLine(q.w,1):""}</div>${P?fbHTML(q):""}</section>` }
/* so hai từ cạnh nhau, tô chỗ khác nhau */
function diff(a,b){ const A=[...a],B=[...b]; const f=(x,y)=>x.map((c,i)=>y[i]===c||(y.includes(c)&&x.length!==y.length)?H(c):`<u>${H(c)}</u>`).join(""); return [f(A,B),f(B,A)] }
function vsHTML(a,b,why){ const x=I(a),y=I(b),d=diff(x.b,y.b), r=diff(x.r,y.r); const one=(o,w,t,rr,c)=>`<div class="n7-v ${c}"><div class="n7-ve">${picBig(w,"m")}</div><b class="jp">${t}</b><span class="jp r">${rr}</span><span class="g">${H(o.g)}</span></div>`;
  return `<div class="n7-vs">${one(x,a,d[0],r[0],"a")}<em>≠</em>${one(y,b,d[1],r[1],"b")}</div>${why?`<div class="n7-why">Dễ lẫn vì ${H(why)}.</div>`:""}` }
const whyOf=(a,b)=>{ const f=lan(a).find(x=>x[0]===b); return f&&f[1]!=="ban"?LY[f[1]]:"" };
function fbHTML(q){ const x=q.o, ok=q.ok; const wrongW=!ok&&q.op&&q.pick!=null&&q.pick>=0?q.op[q.pick]:null;
  const ans=`<div class="n7-ans"><div><b class="jp">${H(x.b)}</b><span class="jp">${x.r!==x.b?H(x.r):""}</span><button type="button" class="n7-s" data-n7="say" aria-label="Nghe">🔊</button></div><span>${H(x.vi)}</span></div>`;
  return `<div class="n7-fb ${ok?"ok":"no"}"><div class="n7-fh">${ok?(q.hint?"Đúng, nhờ móc nhớ":"Nhớ ra rồi!"):(q.pick==null||q.pick<0)&&q.t!=="kana"?"Đáp án đây, xem kỹ một chút":"Chưa đúng, nhìn lại nhé"}</div>
    ${wrongW?vsHTML(q.w,wrongW,whyOf(q.w,wrongW)):ok&&q.t==="chem"?`<div class="n7-tr"><span class="jp">${senW(q.cz.jp,q.w)}</span></div>`:ok&&q.t==="tro"?`<div class="n7-dung">${(()=>{ const c=cums(q.w).filter(x=>plainF(x[0])!==plainF(q.tr.a+q.tr.p+q.tr.z)).slice(0,2); return c.length?`<div class="n7-tr">Cũng nói</div><ul>${c.map(x=>`<li><b class="jp">${troH(x[0])}</b><span>${H(x[1])}</span></li>`).join("")}</ul>`:"" })()}</div>`:!ok&&(q.t==="kana"||q.t==="read")?"":ans}
    ${!ok&&(q.t==="kana"||q.t==="read")?docHTML(q.w,1):q.t==="tro"?(ok?"":dungHTML(q.w)):hookLine(q.w)}
    <div class="n7-nx">${ok?"":`<button type="button" class="btn ghost small" data-n7="memo" data-w="${H(q.w)}">🧠 Thẻ nhớ đầy đủ</button>`}<button type="button" class="btn primary" data-n7="next">Tiếp <span class="kbd">Enter</span></button></div>${ok&&C.auto?`<i class="n7-auto" style="animation-duration:${LAU(q)}ms"></i>`:""}</div>` }
const LAU=q=>({cloze:4200,chem:4200,tro:3600,kana:1900})[q.t]||2300;
function ask(q){ Q=q; paint(qHTML(q)); if(q.t==="hear") setTimeout(()=>say(q.w),200) }
function rq(){ if(Q) paint(qHTML(Q),{keep:1,anim:0}) }
function answer(k){ const q=Q; if(!q||q.done) return; q.done=true; q.pick=k;
  if(q.t==="kana") q.ok=k===-1?false:q.m.every((x,i)=>q.ti[q.sel[i]]===x); else if(q.t==="read") q.ok=k>=0&&q.rr[k]===q.o.r; else if(q.t==="tro") q.ok=k>=0&&q.rr[k]===q.tr.p; else q.ok=k>=0&&q.op[k]===q.w;
  if(!q.ok){ ghi(q.w,q.t==="kana"||q.t==="read"?"r":q.t==="tro"?"p":q.t==="mean"?"m":q.t==="hear"?"l":"w"); if(q.op&&k>=0) lon(q.w,q.op[k]) }
  ok2(q.ok); if(q.t!=="hear") say(q.w); safe(()=>V13.onAnswer&&q.ok&&V13.grow(.3));
  paint(qHTML(q),{keep:1,anim:0}); const f=$(".n7-fb",EL); if(f) safe(()=>f.scrollIntoView({block:"nearest",behavior:"smooth"}));
  if(SS&&SS.on) SS.on(q); clearTimeout(TM); if(q.ok&&C.auto) TM=setTimeout(()=>{ if(Q===q&&LGT()&&!document.getElementById("kxmodal")) next() },LAU(q)) }
function next(){ clearTimeout(TM); if(SS&&SS.next) SS.next() }

/* ================= HỌC SÂU: 5 từ, 3 bậc, xen kẽ ================= */
/* 4 bậc: đọc được → hiểu nghĩa → điền vào đúng hoàn cảnh → dùng đúng trợ từ (hoặc tự viết lại cách đọc từ nghĩa) */
const PLAN=w=>{ const o=I(w); const c=cloze(w)?"cloze":chem(w)?"chem":"pick", t=troTu(w)?"tro":"kana2"; const p=hasKj(o.b)?["kana",o.free?"hear":"mean",c,t]:["mean",c,"kana2",t]; return [...new Set(p)] };
function rings(){ const s=SS; if(!s||!s.st) return; bar(`<div class="n7-rs">${s.ws.map(w=>{ const t=s.st[w], n=t.plan.length, p=Math.max(0,Math.min(n,t.r===0?0:t.r-1+(t.done?1:0)))/n; return `<div class="n7-rg ${t.done?"done":""} ${s.cur===w?"cur":""}" style="--p:${Math.round(p*100)}"><span>${t.r===0?"?":emo(w)?H(grs(emo(w))[0]):`<b class="jp">${H(I(w).b[0])}</b>`}</span></div>` }).join("")}</div>`,"") }
function learn(ws,o){ o=o||{}; const s=SS={kind:"learn",ws,o,st:{},step:0,cur:null,last:null}; ws.forEach(w=>s.st[w]={r:0,due:0,miss:0,plan:PLAN(w)});
  s.on=q=>{ const t=s.st[q.w]; if(!t) return; if(q.ok){ if(t.r>=t.plan.length){ t.done=1 } else { t.r++; t.due=s.step+([2,2,2,3,3][t.r]||3) } } else { t.miss++; t.r=Math.max(1,t.r-1); t.due=s.step+2 } rings() };
  s.next=()=>{ s.step++; const L=s.ws.filter(w=>s.st[w].r>0&&!s.st[w].done), due=L.filter(w=>s.st[w].due<=s.step).sort((a,b)=>s.st[a].due-s.st[b].due), fresh=s.ws.filter(w=>!s.st[w].r);
    let w=due.find(x=>x!==s.last); if(!w&&fresh.length&&(L.length<2||!due.length)) return meet(fresh[0]); if(!w) w=due[0]||L.filter(x=>x!==s.last).sort((a,b)=>s.st[a].due-s.st[b].due)[0]||L[0]; if(!w){ if(fresh.length) return meet(fresh[0]); return recap() }
    s.cur=s.last=w; const t=s.st[w]; const p=t.plan[t.r-1]; const seen=s.ws.filter(x=>s.st[x].r>0&&x!==w); rings(); ask(mk(p==="kana2"?"kana":p,w,{sib:seen,hard:p==="kana2"||t.r>=3})) };
  s.next() }
function meet(w,step){ const s=SS; s.cur=s.last=w; rings(); Q=null; s.mt=step||1; const o=I(w), hc=HC.get(w); const no=s.ws.filter(x=>s.st[x].r>0).length+1, lc=s.o.li, ls=safe(()=>wsOf(w).x,0)||0;
  const head=lc?`<div class="n7-lib">🩺 Từ lì · đã quên ${ls} lần. ${H(benh(w))}</div>`:`<div class="n7-ti">Từ ${no}/${s.ws.length} · ${s.mt===1?"gặp trong hoàn cảnh":"cách dùng và móc nhớ"}</div>`;
  if(s.mt===1){ const z=hc?null:exBest(w); const e=picBig(w);
    const sen=hc?`<div class="n7-sit">${H(hc.sc)}</div><div class="n7-sen jp">${senH(hc.jp)}</div><div class="n7-tr">${H(hc.vi)}</div>`:z?`<div class="n7-sen jp">${senW(z[0],w)}</div><div class="n7-tr">${H(z[1])}</div>`:`<div class="n7-sit">${tuong(w)}</div>`; const t=hc?plainF(hc.jp):z?plainF(z[0]):"";
    paint(`<section class="n7-card n7-meet">${head}${e?`<div class="h45-c meet">${e}</div>`:""}<div class="n7-scn">${sen}${t?`<div class="n7-sb"><button type="button" class="btn small" data-n7="sayx" data-t="${H(t)}">🔊 Nghe câu</button><button type="button" class="btn ghost small" data-n7="sayx" data-slow="1" data-t="${H(t)}">🐢 Chậm</button></div>`:""}</div>
      <div class="n7-core"><div><div class="n7-w jp">${H(o.b)}</div><div class="n7-vi">${H(o.vi)}</div></div></div>${docHTML(w,1)}
      <div class="n7-nx c"><button type="button" class="btn primary n7-big" data-n7="meet2">Đọc to 2 lần rồi xem cách dùng</button></div></section>`); setTimeout(()=>say(w),300); return }
  const hs=hooks(w), d=W(w); if(!d.h||!hs.some(x=>x.k===d.h)) d.h=hs[0].k; const art=o.kj.slice(0,3).map(k=>({k,h:kjArt(k.k)})).filter(a=>a.h);
  paint(`<section class="n7-card n7-meet">${head}<div class="n7-mini"><b class="jp">${H(o.b)}</b><span class="jp">${H(o.r)}</span><i>${H(o.g)}</i></div>
    ${dungHTML(w)}${lc&&lan(w).length?(()=>{ const l=lan(w)[0]; return vsHTML(w,l[0],LY[l[1]]) })():""}
    ${art.length?`<div class="n7-arts">${art.map(a=>`<figure><div class="n7-art">${a.h}</div><figcaption><b class="jp">${H(a.k.k)}</b> ${H(a.k.hv)}<small>${H(a.k.vi)}</small></figcaption></figure>`).join("")}</div>`:""}
    <div class="n7-hks"><div class="n7-hh">${lc?"Móc cũ không giữ được. Chọn móc khác, hoặc tự nghĩ một móc":"Chọn một móc để treo từ này vào đầu"}</div>${hs.slice(0,lc?5:3).map(x=>`<button type="button" class="n7-hk" aria-pressed="${x.k===d.h}" data-n7="hook" data-k="${x.k}" data-w="${H(w)}"><span class="n7-hi" aria-hidden="true">${x.ic}</span><span><small>${H(x.t)}</small>${x.h}</span></button>`).join("")}
      <div class="n7-own"><input type="text" maxlength="200" placeholder="Hoặc gõ móc của bạn: một người quen, một chuyện buồn cười…" value="${H(safe(()=>S.m17.n[w].x,""))}" data-w="${H(w)}" aria-label="Móc nhớ của bạn"></div></div>
    <div class="n7-nx c"><button type="button" class="btn ghost small" data-n7="meet1">Xem lại câu</button><button type="button" class="btn primary n7-big" data-n7="hung">Treo xong, che lại</button></div></section>`) }
function hung(){ const s=SS; const w=s&&s.cur; if(!w||!s.st[w]) return; const t=s.st[w]; if(!t.r){ t.r=1; t.due=s.step+2 } dirty(); s.next() }
/* chốt: nhìn hình, tự đọc lại cả lượt */
function recap(){ const s=SS; s.cur=null; rings(); s.rc=s.rc||{}; Q=null;
  paint(`<section class="n7-card n7-rec"><div class="n7-ti">Chốt lượt</div><h2>Nhìn hình, tự đọc to cả ${s.ws.length} từ tiếng Nhật</h2><p class="n7-tip">Đọc xong mới chạm để lật kiểm tra. Không nhớ cũng không sao: từ đó sẽ gặp lại sau 10 phút.</p>
    <div class="n7-rcs">${s.ws.map(w=>{ const o=I(w), v=s.rc[w]; return `<div class="n7-rc ${v?"on "+(v===2?"ok":v===1?"no":""):""}" data-w="${H(w)}"><button type="button" class="n7-rf" data-n7="rflip" data-w="${H(w)}" ${v?"disabled":""}><span class="n7-re">${picBig(w,"m")||"💭"}</span><b class="jp">${v?H(o.b):"？"}</b><span class="jp r">${v&&o.r!==o.b?H(o.r):""}</span><small>${H(o.g)}</small></button>${v===3?`<div class="n7-rb"><button type="button" data-n7="rno" data-w="${H(w)}">Quên</button><button type="button" class="y" data-n7="ryes" data-w="${H(w)}">Nhớ</button></div>`:v?`<div class="n7-rm">${v===2?"✓ nhớ":"gặp lại sau 10 phút"}</div>`:""}</div>` }).join("")}</div>
    <div class="n7-nx c"><button type="button" class="btn primary n7-big" data-n7="fin" ${s.ws.every(w=>s.rc[w]&&s.rc[w]!==3)?"":"disabled"}>Xong lượt này</button></div></section>`,{anim:s.rcA?0:1,keep:!!s.rcA}); s.rcA=1 }
function saveWord(w,miss){ const s0=safe(()=>wsOf(w),null); const isNew=!s0; const g=miss>=3?1:2; const due=s0&&s0.b<7&&s0.d<=TODAY; if(isNew||due) wGrade(w,isNew?2:g); const s=wsOf(w); if(s&&isNew){ s.d=TODAY+1; if(g===1) s.b=1 } loopStart(w); if(isNew) day().n=(day().n||0)+1 }
function finish(){ const s=SS; if(!s) return; s.ws.forEach(w=>{ const bad=s.rc&&s.rc[w]===1; saveWord(w,s.st[w].miss+(bad?1:0)); if(s.o.li){ const x=wsOf(w); if(x){ x.b=1; x.d=TODAY+1; x.t=Math.floor(Date.now()/1000); M().lc[w]={x:x.x||0,t:Date.now()} } } }); s.fin=1; dirty(); safe(()=>V13.earn(3,"vocab")); doneLearn(s) }
/* đường cong quên: một lần học và học theo vòng */
function curve(){ const W0=640,HH=190,X=t=>46+t*570, Y=r=>16+(1-r)*140; const line=(f,a,b)=>{ let d=""; for(let i=0;i<=40;i++){ const t=a+(b-a)*i/40; d+=(i?"L":"M")+X(t).toFixed(1)+" "+Y(f(t)).toFixed(1) } return d };
  const one=t=>.22+.78*Math.exp(-t*7); const P=[0,.17,.46,.82,1.0], S0=[6,2.6,1.15,.45]; let path=""; const dots=[]; for(let i=0;i<4;i++){ const a=P[i],b=P[i+1]; path+=line(t=>.2+.8*Math.exp(-(t-a)*S0[i]),a,b); if(i) dots.push(a) }
  const lab=["10 phút","buổi tối","sáng mai"]; return `<svg class="n7-cv" viewBox="0 0 ${W0} ${HH}" role="img" aria-label="Đường cong quên: ôn lại sau 10 phút, buổi tối và sáng mai giúp giữ được từ"><path d="M46 156H616" class="ax"/><path d="${line(one,0,1)}" class="l1"/><path d="${path}" class="l2"/>${dots.map((t,i)=>`<path d="M${X(t)} ${Y(1)}V156" class="gd"/><circle cx="${X(t)}" cy="${Y(1)}" r="6" class="dt"/><text x="${X(t)}" y="176" text-anchor="middle">${lab[i]}</text>`).join("")}<text x="46" y="176">bây giờ</text><text x="596" y="${Y(one(1))-8}" text-anchor="end" class="t1">chỉ học một lần</text><text x="596" y="${Y(.2+.8*Math.exp(-.18*.45))+20}" text-anchor="end" class="t2">học theo vòng</text></svg>` }
function doneLearn(s){ const later=loops().filter(([w])=>s.ws.includes(w)); const at=later.length?Math.min(...later.map(e=>e[1].at)):Date.now()+10*MIN; const more=FL&&FL.nw.length; const nToday=day().n||0;
  bar(prog(1,1),""); Q=null; paint(`<section class="n7-card n7-end"><div class="n7-bst" aria-hidden="true">${s.ws.map((w,i)=>`<span style="--i:${i}">${picBig(w,"m")||"⭐"}</span>`).join("")}</div><h2>${s.o.li?`Đã chữa ${s.ws.length} từ lì`:`Đã treo ${s.ws.length} từ vào đầu`}</h2><p class="n7-tip">${s.o.li?"":`Hôm nay: ${nToday} từ mới. `}Từ vừa học rơi nhanh nhất trong vài giờ đầu, nên sổ sẽ gọi bạn lại ba lần ngắn, mỗi lần chưa tới một phút.</p>${curve()}
    <div class="n7-when"><span><b>${hm(at)}</b>lần 1</span><span><b>${hm(eveAt())}</b>lần 2, tối nay</span><span><b>Sáng mai</b>lần 3</span></div>
    <div class="n7-nx c">${more?`<button type="button" class="btn primary" data-n7="flow">Học tiếp ${Math.min(C.set,FL.nw.length)} từ (còn ${FL.nw.length})</button>`:""}<button type="button" class="btn ${more?"":"primary"}" data-n7="palfrom">🏠 Đặt vào nhà ký ức</button><button type="button" class="btn ghost" data-n7="close">Nghỉ một chút</button></div></section>`); s.done=1 }

/* ================= ÔN: tự nhớ ra ================= */
function typeFor(w,mode){ const s=safe(()=>wsOf(w),null)||{b:1}, e=safe(()=>M().w[w].er,null)||{}; const o=I(w); if(mode==="lo1") return hasKj(o.b)?"mean":"kana"; if(mode==="lo2") return "kana";
  if((e.l||0)>=2&&(e.l||0)>=(e.r||0)&&Math.random()<.5) return "hear"; if((e.r||0)>=2&&(e.r||0)>(e.m||0)&&Math.random()<.6) return "kana"; if((e.w||0)>=2&&Math.random()<.5) return "pick"; if((e.p||0)>=1&&Math.random()<.5) return "tro";
  if(o.free) return Math.random()<.75?"kana":"cloze"; if(s.b<=1) return "mean"; if(s.b===2) return Math.random()<.65?"kana":"hear"; if(s.b===3) return Math.random()<.5?"cloze":"chem"; if(s.b===4) return Math.random()<.5?"tro":"kana"; return Math.random()<.5?"cloze":"kana" }
function review(ws,o){ o=o||{}; const s=SS={kind:o.kind||"review",ws,o,q:ws.map(w=>({w,t:o.type||typeFor(w,o.mode)})),i:-1,first:{},n:ws.length};
  s.on=q=>{ const it=s.q[s.i]; if(!it.again&&!(q.w in s.first)){ s.first[q.w]=q.ok?(q.hint?1:2):0; if(o.kind==="loop"){ loopOK(q.w,q.ok); day().lo=(day().lo||0)+1; const x=wsOf(q.w); if(x&&x.d<=TODAY&&x.b<7&&x.f!==TODAY) wGrade(q.w,s.first[q.w]); if(!q.ok&&x){ x.b=Math.max(1,Math.min(x.b,2)); x.d=TODAY+1 } }
      else { const x=wsOf(q.w); if(!x||(x.b<7&&x.d<=TODAY)||o.force) wGrade(q.w,s.first[q.w]); else if(!q.ok){ x.b=Math.max(1,x.b-1); x.d=TODAY+1; x.x=(x.x||0)+1; x.t=Math.floor(Date.now()/1000) } day().rv=(day().rv||0)+1 } dirty() }
    if(!q.ok&&(it.again||0)<3) s.q.splice(Math.min(s.q.length,s.i+4),0,{w:q.w,t:it.again?"mean":q.t==="mean"?"kana":q.t,again:(it.again||0)+1}) };
  s.next=()=>{ s.i++; if(s.i>=s.q.length) return doneReview(s); const it=s.q[s.i]; const dn=Object.keys(s.first).length; bar(prog(dn,s.n),`${Math.min(dn+1,s.n)}/${s.n}`); ask(mk(it.t,it.w,{sib:s.ws.filter(x=>x!==it.w),hard:(safe(()=>wsOf(it.w).b,1)>=3||o.mode==="lo2")&&!it.again})) };
  s.next() }
function chips(ws){ return `<div class="n7-chs">${ws.map(w=>`<button type="button" class="n7-ch" data-n7="memo" data-w="${H(w)}"><b class="jp">${H(bare(w))}</b><small>${H(I(w).g)}</small></button>`).join("")}</div>` }
function doneReview(s){ const F=s.first, all=Object.keys(F), ok=all.filter(w=>F[w]>0), bad=all.filter(w=>!F[w]); bar(prog(1,1),""); Q=null; const L=li().filter(w=>all.includes(w)); const loop=s.kind==="loop", nx=loop?loops().map(e=>e[1].at).filter(t=>t>Date.now()).sort()[0]:0; const moreR=FL&&FL.rv.length, moreN=FL&&FL.nw.length;
  paint(`<section class="n7-card n7-end"><h2>Nhớ ra ${ok.length}/${all.length} từ</h2><p class="n7-tip">${loop?(nx?`Lần gặp tiếp theo: <b>${hm(nx)}</b>.`:"Xong vòng hôm nay. Sáng mai gặp lại một lần nữa là chắc."):bad.length?"Từ quên quay lại vào ngày mai. Từ nhớ tốt sẽ giãn ra 4, 8, 16 ngày.":"Không quên từ nào. Khoảng cách ôn của các từ này sẽ giãn ra."}</p>
    ${bad.length?`<div class="n7-hh">Từ vừa quên (chạm để xem thẻ nhớ)</div>${chips(bad)}`:""}
    <div class="n7-nx c">${moreR?`<button type="button" class="btn primary" data-n7="flow">Ôn tiếp ${Math.min(12,FL.rv.length)} từ</button>`:moreN?`<button type="button" class="btn primary" data-n7="flow">Sang ${Math.min(C.set,FL.nw.length)} từ mới</button>`:""}${L.length?`<button type="button" class="btn" data-n7="tool" data-k="li">🩺 Chữa ${L.length} từ lì</button>`:""}<button type="button" class="btn ${moreR||moreN?"ghost":"primary"}" data-n7="close">Xong</button></div></section>`); s.done=1 }

/* ================= luồng mỗi ngày: ôn trước, rồi từ mới từng lượt nhỏ ================= */
function flow(){ if(!FL) return hub(); if(FL.rv.length) return review(FL.rv.splice(0,12)); if(FL.nw.length) return learn(FL.nw.splice(0,C.set)); FL=null; hub() }
function start(rv,nw,title){ const rank=Object.fromEntries(kho().map((x,i)=>[x.w,i])); FL={rv:rv.filter(w=>I(w).vi).sort((a,b)=>(rank[a]||0)-(rank[b]||0)),nw:nw.filter(w=>I(w).vi),title}; loading(); ensure().then(()=>{ if(/hôm nay/i.test(String(title||""))) safe(()=>{ FL.nw=vocabToday().fresh.filter(w=>I(w).vi) }); flow() }) }
V.start=start;
function loading(){ if(READY) return; bar("",""); paint(`<section class="n7-card n7-end"><p class="n7-tip">Đang mở kho từ…</p></section>`) }
const _vb=window.vsBegin;
if(typeof _vb==="function") window.vsBegin=function(kind,q,title){ if(kind==="learn"&&C.deep&&q&&q.length){ try{ safe(()=>{ VS=null }); return start(q.filter(x=>x.mode!=="new").map(x=>x.w),q.filter(x=>x.mode==="new").map(x=>x.w),title) }catch(e){ console.error("[v37]",e) } } return _vb.apply(this,arguments) };
function daily(){ const t=vocabToday(); if(!t.due.length&&!t.fresh.length){ toast("Hôm nay đã học đủ từ. Có thể tăng số từ mới mỗi ngày ở tab Từ vựng."); return hub() } start(t.due,t.fresh,"Học từ hôm nay") }
V.daily=daily;
function loopGo(){ const d=loopDue().slice(0,12); if(!d.length){ toast("Chưa tới giờ ôn lại"); return hub() } loading(); ensure().then(()=>{ const st=M().w[d[0]].lo; review(mix(d),{kind:"loop",mode:st===1?"lo1":"lo2"}) }) }
V.loopGo=loopGo;

/* ================= trang Nhớ từ ================= */
let FREE=null;
const freeList=()=>FREE||(FREE=[5,4,3].flatMap(lv=>levelOrder(lv).map(wdW)).filter(w=>I(w).free));
const freeNew=()=>freeList().filter(w=>known(w)<0);
function khoHTML(){ const k=kho(); if(k.length<5) return ""; const n=[0,0,0,0]; k.forEach(x=>n[x.r>=.9?0:x.r>=.8?1:x.r>=.65?2:3]++); const T=["Chắc","Ổn","Đang phai","Sắp quên"]; const f=k.slice(0,8).filter(x=>x.r<.85);
  return `<section class="n7-card n7-kho"><div class="n7-ti">Kho nhớ · ${k.length} từ đang học</div><div class="n7-st" role="img" aria-label="${T.map((t,i)=>t+" "+n[i]).join(", ")}">${n.map((v,i)=>v?`<i class="s${i}" style="flex:${v}"></i>`:"").join("")}</div><div class="n7-lg">${T.map((t,i)=>`<span><i class="s${i}"></i>${t} <b>${n[i]}</b></span>`).join("")}</div>
    ${f.length?`<div class="n7-hh">Sắp rơi khỏi đầu nhất</div>${chips(f.map(x=>x.w))}<div class="n7-nx"><button type="button" class="btn small primary" data-n7="save8">Giữ lại ${f.length} từ này</button></div>`:""}</section>` }
function nhip(){ const a=acc7(), n=coCfg().newWords; if(a==null) return ""; if(a<.7&&n>3) return `<div class="n7-note">7 ngày qua bạn nhớ ra ${Math.round(a*100)}% khi ôn. Bớt từ mới một chút sẽ nhớ chắc hơn. <button type="button" class="btn small" data-n7="nw" data-v="${Math.max(3,n-3)}">Giảm còn ${Math.max(3,n-3)} từ/ngày</button></div>`; if(a>=.85&&n<12) return `<div class="n7-note">7 ngày qua bạn nhớ ra ${Math.round(a*100)}% khi ôn. Trí nhớ đang khoẻ, có thể học thêm. <button type="button" class="btn small" data-n7="nw" data-v="${n+2}">Tăng lên ${n+2} từ/ngày</button></div>`; return "" }
function hub(){ SS=null; Q=null; FL=null; loading(); bar(`<b class="n7-hn">Nhớ từ</b>`,""); ensure().then(()=>{ const t=vocabToday(), ld=loopDue().length, lp=loops(), nx=lp.length?Math.min(...lp.map(e=>e[1].at)):0; const L=li().length, fr=freeNew().length; const tw=todayW().length; const pn=Object.keys((M().pl.nha||{}).s||{}).length+Object.keys((M().pl.pho||{}).s||{}).length; const cfN=Object.keys(M().cf).length;
  const main=ld?`<button type="button" class="n7-go hot" data-n7="loop"><b>Ôn ${ld} từ đang phai</b><small>chưa tới một phút, giữ lại những gì vừa học</small></button>`:t.due.length?`<button type="button" class="n7-go" data-n7="daily"><b>Ôn ${Math.min(12,t.due.length)} từ đến hạn</b><small>${t.due.length>12?`còn ${t.due.length} từ, chia lượt nhỏ`:"rồi sang từ mới"}</small></button>`:t.fresh.length?`<button type="button" class="n7-go" data-n7="daily"><b>Học sâu ${Math.min(C.set,t.fresh.length)} từ mới</b><small>khoảng 4 phút · hôm nay còn ${t.fresh.length} từ</small></button>`:`<div class="n7-go done"><b>Hôm nay đã đủ từ mới</b><small>${nx?`Gặp lại lúc ${hm(nx)}`:"Mai gặp lại"}</small></div>`;
  const tile=(k,ic,b,s,hl)=>`<button type="button" class="n7-tl ${hl?"hl":""}" data-n7="tool" data-k="${k}"><span aria-hidden="true">${ic}</span><b>${b}</b><small>${s}</small></button>`;
  paint(`<div class="n7-hub"><section class="n7-card n7-hero"><h2>Ít từ, nhưng nhớ được</h2><p class="n7-tip">Mỗi từ: gặp trong hoàn cảnh → đọc được → biết dùng → treo lên một móc → tự nhớ ra 4 lần. Hôm nay đã học ${day().n||0} từ${tw?`, đang giữ ${tw} từ trong vòng nhớ`:""}.</p>${main}${nx&&!ld?`<p class="n7-tip s">Lần gặp lại tiếp theo: <b>${hm(nx)}</b></p>`:""}
      <div class="n7-opt"><label>Mỗi lượt <select data-n7c="set">${[2,3,4,5].map(v=>`<option value="${v}" ${v===C.set?"selected":""}>${v} từ</option>`).join("")}</select></label><label>Từ mới mỗi ngày <select data-n7c="nw">${[...new Set([3,6,9,12,15,20,coCfg().newWords])].sort((a,b)=>a-b).map(v=>`<option value="${v}" ${v===coCfg().newWords?"selected":""}>${v} từ</option>`).join("")}</select></label><label class="ck"><input type="checkbox" data-n7c="nhac" ${C.nhac?"checked":""}> Nhắc ôn lại trong ngày</label><label>Nhiệm vụ Từ vựng mở <select data-n7c="deep"><option value="1" ${C.deep?"selected":""}>cách học này</option><option value="0" ${C.deep?"":"selected"}>thẻ lật kiểu cũ</option></select></label></div>${nhip()}</section>
    ${khoHTML()}
    <div class="n7-hh in">Khi cần thêm</div><div class="n7-tls">
      ${tile("li","🩺","Chữa từ lì",L?`${L} từ quên từ 3 lần trở lên`:"chưa có từ nào quên 3 lần",L)}
      ${tile("free","🇻🇳","Từ Hán Việt cho không",`${fr} từ nghĩa y như tiếng Việt, chỉ cần học đọc`)}
      ${tile("ho","🌳","Họ từ","biết 1 chữ, đoán được cả nhóm từ")}
      ${tile("lan","⚖️","Cặp dễ lẫn",cfN?`${cfN} từ bạn từng chọn nhầm`:"待つ và 持つ, 開く và 開ける…")}
      ${tile("nha","🏠","Nhà ký ức",pn?`${pn} từ đang ở trong nhà`:"đặt từ vào từng góc nhà rồi đi dạo")}
      ${tile("ngu","🌙","Nghe trước khi ngủ",tw?`${tw} từ hôm nay, tự chạy, không cần bấm`:"từ học hôm nay tự phát nhẹ nhàng")}
    </div></div>`) }) }
V.open=hub;

/* ----- từ lì ----- */
function benh(w){ const e=safe(()=>M().w[w].er,null)||{}; const cf=Object.entries(M().cf[w]||{}).sort((a,b)=>b[1]-a[1])[0]; if(cf&&cf[1]>=2) return `Bạn hay lẫn với ${bare(cf[0])}.`; const k=Object.entries(e).sort((a,b)=>b[1]-a[1])[0]; if(!k) return "Từ này chưa bám được vào đâu cả, mình đổi cách nhớ."; return {r:"Hay vấp ở cách đọc.",m:"Nhìn chữ mà chưa bật ra nghĩa.",w:"Hay chọn nhầm sang từ khác.",l:"Nghe chưa nhận ra.",p:"Hay sai trợ từ đi kèm."}[k[0]]||"" }
function toolLi(){ const L=li().slice(0,C.set); if(!L.length){ toast("Chưa có từ nào quên từ 3 lần trở lên. Tốt quá!"); return hub() } FL=null; learn(L,{li:1}) }
/* ----- Hán Việt cho không ----- */
function toolFree(){ const L=freeNew(); bar(`<b class="n7-hn">Từ Hán Việt cho không</b>`,""); if(!L.length){ toast("Bạn đã học hết nhóm này"); return hub() } const lv=L.slice().sort((a,b)=>(HC.has(b)?1:0)-(HC.has(a)?1:0)||I(b).lv-I(a).lv); SS={kind:"free",pick:lv.slice(0,C.set)};
  paint(`<div class="n7-hub"><section class="n7-card"><h2>Nghĩa có sẵn trong đầu bạn</h2><p class="n7-tip">Các từ này ghép từ chữ Hán mà tiếng Việt cũng dùng, nên đọc âm Hán Việt là ra nghĩa. Bạn chỉ còn phải nhớ cách đọc tiếng Nhật. Còn <b>${L.length}</b> từ như thế từ N5 đến N3.</p>
    <div class="n7-fr">${lv.slice(0,12).map(w=>{ const o=I(w); return `<button type="button" data-n7="memo" data-w="${H(w)}"><b class="jp">${H(o.b)}</b><span>${H(o.hv)}</span><small class="jp">${H(o.r)}</small></button>` }).join("")}</div>
    <div class="n7-nx c"><button type="button" class="btn ghost" data-n7="hub">Về</button><button type="button" class="btn primary" data-n7="freego">Học ${Math.min(C.set,lv.length)} từ đầu</button></div></section></div>`) }
/* ----- họ từ ----- */
let HO={k:null};
function hoList(){ const x=ix(); return Object.entries(x.by).map(([k,ws])=>{ const v=ws.filter(w=>[...bare(w)].length<=4); const kn=v.filter(w=>known(w)>=2).length, nw=v.filter(w=>known(w)<0).length; return {k,v,kn,nw,s:kn*3+Math.min(8,nw)+(kn&&nw>=3?6:0)} }).filter(e=>e.nw>=2&&e.v.length>=4&&safe(()=>KX.BY[e.k],null)).sort((a,b)=>b.s-a.s).slice(0,18) }
function toolHo(k){ const L=hoList(); if(!L.length) return hub(); const c=L.find(e=>e.k===k)||L[0]; HO.k=c.k; const e=KX.BY[c.k]; bar(`<b class="n7-hn">Họ từ</b>`,"");
  const ws=c.v.slice().sort((a,b)=>known(b)-known(a)||I(b).lv-I(a).lv).slice(0,10); const nw=ws.filter(w=>known(w)<0).slice(0,C.set); SS={kind:"ho",pick:nw}; const n=ws.length;
  paint(`<div class="n7-hub"><section class="n7-card"><h2>Biết một chữ, đoán được cả họ</h2><div class="n7-ks">${L.map(x=>`<button type="button" class="jp ${x.k===c.k?"on":""}" data-n7="hok" data-k="${x.k}">${x.k}<small>${x.kn}/${x.v.length}</small></button>`).join("")}</div>
    <div class="n7-tree"><div class="n7-root">${kjArt(c.k)?`<div class="n7-art">${kjArt(c.k)}</div>`:""}<b class="jp">${c.k}</b><span>${H(String(e.hv).toUpperCase())}</span><small>${H(g1(e.vi))}</small></div>
      <div class="n7-brs">${ws.map((w,i)=>{ const o=I(w), s=known(w); return `<button type="button" class="n7-br ${s>=2?"kn":s>=0?"lr":""} ${nw.includes(w)?"nx":""}" style="--i:${i}" data-n7="memo" data-w="${H(w)}"><b class="jp">${[...o.b].map(x=>x===c.k?`<u>${x}</u>`:H(x)).join("")}</b><span class="jp">${H(o.r)}</span><small>${H(o.g)}</small></button>` }).join("")}</div></div>
    <p class="n7-tip">Xanh là từ bạn đã biết. Từ mới bám vào từ cũ nên nhớ nhanh hơn học rời.</p><div class="n7-nx c"><button type="button" class="btn ghost" data-n7="hub">Về</button>${nw.length?`<button type="button" class="btn primary" data-n7="freego">Học ${nw.length} từ còn thiếu</button>`:""}</div></section></div>`) }
/* ----- cặp dễ lẫn ----- */
function capList(){ const out=[], has=new Set(); const add=(a,b,why,s)=>{ const k=[a,b].sort().join("|"); if(has.has(k)) return; has.add(k); out.push({a,b,why,s}) };
  Object.entries(M().cf).forEach(([w,o])=>Object.entries(o).forEach(([v,n])=>{ if(I(v).vi&&I(w).vi) add(w,v,"ban",10+n*4) }));
  const mine=Object.entries(S.ws||{}).filter(([w,s])=>s.b>=1&&s.b<7).sort((a,b)=>(b[1].x||0)-(a[1].x||0)).slice(0,220).map(e=>e[0]); mine.forEach(w=>lan(w).filter(x=>x[1]==="net"||x[1]==="ch").slice(0,2).forEach(([v,y])=>add(w,v,y,(known(v)>=0?6:1)+(safe(()=>wsOf(w).x,0)||0)+(y==="net"?2:1))));
  if(out.length<6) [["待つ","持つ"],["開く","開ける"],["閉まる","閉める"],["落ちる","落とす"],["買う","飼う"],["教える","教わる"],["貸す","借りる"],["若い","苦い"],["壊れる","壊す"],["治る","直す"]].forEach(([a,b])=>{ if(ix().seen.has(a)&&ix().seen.has(b)) add(a,b,lan(a).find(x=>x[0]===b)?lan(a).find(x=>x[0]===b)[1]:"ch",3) });
  return out.sort((a,b)=>b.s-a.s) }
function toolLan(){ const L=capList().slice(0,24); if(!L.length) return hub(); const P=L.slice(0,4); const s=SS={kind:"cap",P,i:0,j:-1,ok:0,n:0};
  s.on=q=>{ s.n++; if(q.ok) s.ok++; dirty() };
  s.intro=()=>{ const p=P[s.i]; bar(prog(s.i,P.length),`${s.i+1}/${P.length}`); Q=null; const ex=w=>{ const z=exBest(w); return z?`<div class="n7-ex"><button type="button" class="n7-s" data-n7="sayx" data-t="${H(plainF(z[0]))}" aria-label="Nghe câu">🔊</button><div><div class="jp">${senW(z[0],w)}</div><small>${H(z[1])}</small></div></div>`:"" };
    paint(`<section class="n7-card"><div class="n7-ti">Đặt cạnh nhau mà nhìn</div>${vsHTML(p.a,p.b,LY[p.why])}${[p.a,p.b].map(w=>`<div class="n7-pw">${hookLine(w)}${ex(w)}</div>`).join("")}<div class="n7-nx c"><button type="button" class="btn primary n7-big" data-n7="next">Thử phân biệt</button></div></section>`) };
  const Z=[["mean",0],["mean",1],["pick",0],["cloze",1],["kana",0],["pick",1]];
  s.next=()=>{ s.j++; if(s.j>=Z.length){ s.i++; s.j=-1; if(s.i>=P.length){ bar(prog(1,1),""); Q=null; paint(`<section class="n7-card n7-end"><h2>Phân biệt đúng ${s.ok}/${s.n}</h2><p class="n7-tip">Lẫn nhau là chuyện bình thường khi hai từ được học rời. Đã đặt cạnh nhau một lần thì khó lẫn lại.</p><div class="n7-nx c"><button type="button" class="btn" data-n7="tool" data-k="lan">Thêm 4 cặp</button><button type="button" class="btn primary" data-n7="hub">Xong</button></div></section>`); return } return s.intro() }
    const p=P[s.i], z=Z[s.j], w=z[1]?p.b:p.a, v=z[1]?p.a:p.b; const q=mk(z[0],w,{sib:[v],nocover:1}); if(q.op&&!q.op.includes(v)&&I(v).g!==I(w).g){ const i=q.op.findIndex(x=>x!==w); q.op[i]=v; if(q.t==="mean"||q.t==="pick") q.op=mix([w,v].concat(q.op.filter(x=>x!==w&&x!==v).slice(0,1))) } ask(q) };
  s.intro() }

/* ----- nhà ký ức ----- */
const PAL={nha:{n:"Căn nhà",img:"data/v37-nha.webp?v=37a",ar:1767/1119,p:[["cua","Cửa ra vào",14.1,38.8,"Vừa mở cửa ra đã thấy"],["cay","Chậu xương rồng",28.9,54.9,"Ngay trên chậu xương rồng,"],["tugiay","Tủ cạnh cửa",20.6,30.4,"Kéo ngăn tủ cạnh cửa ra thì thấy"],["giuong","Giường",31,30.2,"Trên giường, chăn vừa lật lên là"],["tranh","Bức tranh núi",33.8,14,"Trong bức tranh núi bỗng có"],["ke","Kệ sách",55.5,23.8,"Giữa hai cuốn sách trên kệ,"],["sofa","Ghế sofa",51.3,41.6,"Trên ghế sofa, chiếm hết chỗ ngồi là"],["bantra","Bàn trà",47.9,51.9,"Trên bàn trà có"],["den","Đèn đứng",64.7,26.7,"Bật đèn lên, dưới ánh đèn là"],["bep","Bếp",73,36.3,"Trên bếp đang sôi, thò ra khỏi nồi là"],["tulanh","Tủ lạnh",89.5,39.8,"Mở tủ lạnh ra thì thấy"],["banan","Bàn ăn",77.6,61,"Trên bàn ăn, thay cho bữa tối là"]]},
  pho:{n:"Khu phố",img:"data/v37-pho.webp?v=37a",ar:1819/1061,p:[["nha","Quán ở góc phố",19.5,25.3,"Trước cửa quán ở góc phố,"],["bui","Bụi cây",31,28.9,"Trong bụi cây thò đầu ra"],["ghe","Ghế băng",15.8,51.8,"Trên ghế băng công viên,"],["cotden","Cột đèn",27.2,43,"Treo lủng lẳng trên cột đèn là"],["thungrac","Thùng rác xanh",35.4,57.8,"Mở nắp thùng rác xanh ra thì thấy"],["vach","Vạch sang đường",37.5,48.4,"Đang băng qua vạch sang đường là"],["dengt","Đèn giao thông",57.4,37.7,"Đèn giao thông đổi màu, hiện ra"],["cuuhoa","Trụ cứu hoả",54.5,62.3,"Trụ cứu hoả phun ra"],["taxi","Taxi vàng",66.6,58,"Cửa taxi mở, bước xuống là"],["canhsat","Xe cảnh sát",84.9,59.3,"Xe cảnh sát đang đuổi theo"],["congty","Toà nhà cao",91,26.1,"Trên nóc toà nhà cao nhất có"],["thapnuoc","Tháp nước",87.1,75,"Từ trong tháp nước chui ra"]]}};
const PS=k=>{ const m=M(); const d=m.pl[k]||(m.pl[k]={s:{},t:0}); if(!d.s) d.s={}; return d };
function scene(k,o){ o=o||{}; const P=PAL[k], d=PS(k).s; const z=o.at?1.95:1; let tr=""; if(o.at){ const p=P.p.find(x=>x[0]===o.at); const c=(v)=>Math.max(1-z,Math.min(0,.5-v/100*z))*100; tr=`transform:translate(${c(p[2]).toFixed(1)}%,${c(p[3]).toFixed(1)}%) scale(${z})` }
  return `<div class="n7-sce" style="aspect-ratio:${P.ar.toFixed(3)};--mw:${(P.ar*(o.at?44:60)).toFixed(1)}vh"><div class="n7-zm" style="${tr}"><img src="${P.img}" alt="${H(P.n)}">${P.p.map((p,i)=>{ const w=d[p[0]]; const on=o.at===p[0]; const hid=o.hide&&(o.hide===1||o.hide.includes(p[0])); return `<button type="button" class="n7-pin ${w?"has":""} ${on?"on":""} ${o.hide&&!hid?"seen":""}" style="left:${p[2]}%;top:${p[3]}%;--z:${z}" data-n7="pin" data-k="${p[0]}" aria-label="${H(p[1])}">${w?(hid?"？":emo(w)?H(grs(emo(w))[0]):`<b class="jp">${H(I(w).b[0])}</b>`):`<i>${i+1}</i>`}</button>` }).join("")}</div></div>` }
let PK="nha";
function toolNha(k){ PK=k||PK; const d=PS(PK).s, P=PAL[PK]; const n=Object.keys(d).length; const src=palSrc(); SS={kind:"pal"}; Q=null; bar(`<b class="n7-hn">Nhà ký ức</b>`,"");
  paint(`<div class="n7-hub wide"><section class="n7-card"><div class="n7-seg">${Object.entries(PAL).map(([x,v])=>`<button type="button" class="${x===PK?"on":""}" data-n7="palk" data-k="${x}">${v.n} <small>${Object.keys(PS(x).s).length}/12</small></button>`).join("")}</div>
    ${scene(PK)}<p class="n7-tip">${n?`Có ${n} từ đang ở đây. Đi dạo một vòng và nhớ lại xem góc nào có gì.`:"Não nhớ nơi chốn giỏi hơn nhớ danh sách. Đặt mỗi từ vào một góc, hình dung thật vô lý, rồi đi dạo để lấy lại."}</p>
    <div class="n7-nx c"><button type="button" class="btn ghost" data-n7="hub">Về</button>${n?`<button type="button" class="btn ghost" data-n7="palclr">Dọn trống</button>`:""}${n<12&&src.length?`<button type="button" class="btn ${n?"":"primary"}" data-n7="palput">Đặt ${Math.min(6,12-n,src.length)} từ vào</button>`:""}${n?`<button type="button" class="btn primary" data-n7="palwalk">Đi dạo nhớ lại</button>`:""}</div>${!src.length&&!n?`<p class="n7-tip s">Học vài từ mới trước, rồi quay lại đây đặt chúng vào nhà.</p>`:""}</section></div>`,{anim:0,keep:1}) }
function palSrc(){ const used=new Set(Object.keys(PAL).flatMap(k=>Object.values(PS(k).s))); return [...new Set(todayW().concat(li(),kho().filter(x=>x.r<.9).map(x=>x.w),Object.entries(S.ws||{}).filter(([w,s])=>s.b<4).map(e=>e[0])))].filter(w=>!used.has(w)&&I(w).vi) }
function palPut(ws){ const d=PS(PK), P=PAL[PK]; const free=P.p.filter(p=>!d.s[p[0]]); const L=(ws||palSrc()).slice(0,Math.min(6,free.length)); if(!L.length) return toolNha(); const s=SS={kind:"palput",L,i:-1};
  s.next=()=>{ s.i++; if(s.i>=L.length){ d.t=Date.now(); dirty(); return palWalk(L) } const w=L[s.i], p=free[s.i]; d.s[p[0]]=w; d.t=Date.now(); dirty(); s.w=w; bar(prog(s.i,L.length),`${s.i+1}/${L.length}`); Q=null; const o=I(w);
    paint(`<div class="n7-hub wide"><section class="n7-card n7-put">${scene(PK,{at:p[0]})}<div class="n7-pl"><div class="n7-emo m">${picBig(w,"m")}</div><div><div class="n7-w s jp">${H(o.b)}</div><div class="jp n7-r">${H(o.r)}</div><div class="n7-vi s">${H(o.g)}</div></div></div><p class="n7-img">${H(p[4])} ${hinh(w)}.</p><p class="n7-tip">Nhắm mắt nhìn thấy cảnh đó, đọc to <b class="jp">${H(o.b)}</b> một lần.</p><div class="n7-nx c"><button type="button" class="btn primary n7-big" data-n7="next">Thấy rồi, sang góc tiếp theo</button></div></section></div>`,{anim:0}); setTimeout(()=>say(w),300) }; s.next() }
function palWalk(only){ const d=PS(PK).s, P=PAL[PK]; const L=P.p.filter(p=>d[p[0]]&&(!only||only.includes(d[p[0]]))); if(!L.length) return toolNha(); const s=SS={kind:"palwalk",L,i:-1,ok:0,hid:P.p.filter(p=>d[p[0]]).map(p=>p[0]),fl:0};
  s.draw=()=>{ const p=L[s.i], w=d[p[0]], o=I(w); paint(`<div class="n7-hub wide"><section class="n7-card n7-put">${scene(PK,{at:p[0],hide:s.hid})}${s.fl?`<div class="n7-pl"><div class="n7-emo m">${picBig(w,"m")}</div><div><div class="n7-w s jp">${H(o.b)}</div><div class="jp n7-r">${H(o.r)}</div><div class="n7-vi s">${H(o.g)}</div></div></div><div class="n7-nx c"><button type="button" class="btn" data-n7="wno">Quên</button><button type="button" class="btn primary" data-n7="wok">Nhớ đúng</button></div>`:`<p class="n7-img"><b>${H(p[1])}</b>: ở đây có từ gì?</p><p class="n7-tip">Nói to từ tiếng Nhật rồi mới lật.</p><div class="n7-nx c"><button type="button" class="btn primary n7-big" data-n7="wflip">Lật xem</button></div>`}</section></div>`,{anim:0,keep:s.fl}); if(s.fl) say(w) };
  s.next=()=>{ s.i++; s.fl=0; Q=null; if(s.i>=L.length){ bar(prog(1,1),""); paint(`<div class="n7-hub wide"><section class="n7-card n7-end">${scene(PK)}<h2>Lấy lại được ${s.ok}/${L.length} từ</h2><p class="n7-tip">Mai đi dạo lại một vòng trong đầu, lúc đánh răng hay đi thang máy, không cần mở máy.</p><div class="n7-nx c"><button type="button" class="btn" data-n7="palwalk">Đi lại lần nữa</button><button type="button" class="btn primary" data-n7="hub">Xong</button></div></section></div>`); return } bar(prog(s.i,L.length),`${s.i+1}/${L.length}`); s.draw() };
  s.ans=ok=>{ const p=L[s.i], w=d[p[0]]; s.hid=s.hid.filter(x=>x!==p[0]); if(ok) s.ok++; ok2(ok); const x=wsOf(w); if(x&&x.b<7&&x.d<=TODAY) wGrade(w,ok?2:0); const lo=M().w[w]; if(lo&&lo.d0===TODAY&&lo.lo<3&&lo.at<=Date.now()) loopOK(w,ok); dirty(); s.next() }; s.next() }

/* ----- nghe trước khi ngủ ----- */
let SL=null;
function toolNgu(){ let L=todayW(); if(L.length<4) L=L.concat(Object.entries(S.ws||{}).filter(([w,s])=>s.b<5&&!L.includes(w)).sort((a,b)=>(b[1].t||0)-(a[1].t||0)).slice(0,10-L.length).map(e=>e[0])); L=L.filter(w=>I(w).vi).slice(0,12); if(!L.length){ toast("Học vài từ trước rồi tối quay lại nghe nhé"); return hub() }
  bar("",""); Q=null; SS={kind:"ngu"}; SL={L,i:0,r:0,st:0,on:1,t:null}; safe(()=>navigator.wakeLock&&navigator.wakeLock.request("screen").then(l=>{ if(SL) SL.wl=l }).catch(()=>0)); let g=""; for(let i=0;i<70;i++) g+=`<i style="left:${(i*37.7)%100}%;top:${(i*23.3)%86}%;--d:${(i%9)*.6}s;--s:${1+i%3}px"></i>`;
  paint(`<div class="n7-ng"><div class="n7-sky">${g}<span class="n7-moon"></span></div><div class="n7-nb"></div><div class="n7-nf"><button type="button" class="btn ghost small" data-n7="slp">Tạm dừng</button><button type="button" class="btn ghost small" data-n7="hub">Thôi</button></div></div>`,{cls:"night"}); nguTick() }
function nguTick(){ if(!SL||!SL.on||!LGT()||!SS||SS.kind!=="ngu") return; const w=SL.L[SL.i], o=I(w), hc=HC.get(w); const nb=$(".n7-nb",EL); if(!nb) return; const st=SL.st;
  if(st===0){ nb.innerHTML=`<div class="a"><div class="jp w">${H(o.b)}</div><div class="jp r">${H(o.r)}</div><div class="v"></div></div>`; say(w) } else if(st===1){ $(".v",nb).textContent=o.g; $(".v",nb).classList.add("on") } else if(st===2){ if(hc) $(".v",nb).insertAdjacentHTML("afterend",`<div class="jp x">${senH(hc.jp)}</div>`); if(hc) safe(()=>V18.say(plainF(hc.jp))); else say(w) }
  const D=[2800,1800,hc?5600:3000][st]; SL.st++; if(SL.st>2){ SL.st=0; SL.i++; if(SL.i>=SL.L.length){ SL.i=0; SL.r++; if(SL.r>=2){ SL.t=setTimeout(()=>{ day().sl=1; dirty(); safe(()=>SL.wl.release()); SL=null; const b=$(".n7-nb",EL); if(b&&SS&&SS.kind==="ngu") b.innerHTML=`<div class="a"><div class="w s">Ngủ ngon nhé</div><div class="r">Trong lúc ngủ, não sắp xếp lại những từ vừa nghe. Sáng mai gặp lại.</div></div>` },D); return } } } SL.t=setTimeout(nguTick,D) }

/* ================= nhắc ôn lại trong ngày ================= */
let NH=null, NHT=0;
function nhacBusy(){ return LGT()||document.hidden||safe(()=>V12.inFocus(),false)||!!document.getElementById("kxmodal")||safe(()=>!document.getElementById("m17pop").hidden,false) }
function nhacHide(){ if(NH){ NH.remove(); NH=null } }
function nhac(){ if(!C.nhac||nhacBusy()) return; const d=loopDue(); if(!d.length){ nhacHide(); return } if(NH||Date.now()<NHT) return; const st=M().w[d[0]].lo; NH=document.createElement("div"); NH.id="v37nhac"; NH.setAttribute("role","status"); NH.innerHTML=`<div class="n7-ne" aria-hidden="true">${d.slice(0,4).map(w=>`<span>${emo(w)?H(grs(emo(w))[0]):`<b class="jp">${H(I(w).b[0])}</b>`}</span>`).join("")}</div><div><b>${d.length} từ đang phai dần</b><small>${st===2?"Lần cuối trong ngày":"Học lúc nãy"} · ôn chưa tới một phút</small></div><div class="n7-na"><button type="button" class="btn primary small" data-n7="loop">Ôn ngay</button><button type="button" class="btn ghost small" data-n7="later">10 phút nữa</button></div>`; document.body.appendChild(NH) }
let SYS=0;
function sys(){ if(!document.hidden||!C.nhac||!("Notification" in window)||Notification.permission!=="granted") return; const d=loopDue(); if(!d.length||Date.now()-SYS<20*MIN) return; if(!safe(()=>JSON.parse(localStorage.getItem("so-luyen-n3-v17")||"{}").sys,false)) return; SYS=Date.now(); const o={body:d.slice(0,6).map(w=>I(w).b).join("、")+" · ôn chưa tới một phút",tag:"sln3-37",icon:"icon-180.png",lang:"vi"}; safe(()=>new Notification(d.length+" từ đang phai dần",o)) }
setInterval(()=>{ try{ nhac(); sys() }catch(e){} },20000); setTimeout(()=>safe(nhac),6000);

/* ================= điều khiển ================= */
function act(b){ const a=b.dataset.n7, w=b.dataset.w; const s=SS;
  if(a==="close"){ if(SL){ clearTimeout(SL.t); safe(()=>SL.wl.release()); SL=null } if(s&&s.kind==="learn"&&!s.fin){ s.ws.filter(x=>s.st[x].done).forEach(x=>saveWord(x,s.st[x].miss)); if(s.ws.some(x=>s.st[x].done)) dirty() } FL=null; return hide() }
  if(a==="hub"){ if(SL){ clearTimeout(SL.t); SL=null } return hub() } if(a==="daily") return daily(); if(a==="loop"){ nhacHide(); return loopGo() } if(a==="later"){ NHT=Date.now()+10*MIN; return nhacHide() } if(a==="flow") return flow();
  if(a==="say") return say(w||(Q&&Q.w)); if(a==="slow") return cham(I(w).r); if(a==="sayx") return b.dataset.slow?cham(b.dataset.t):safe(()=>V18.say(b.dataset.t));
  if(a==="memo") return safe(()=>V17.memo(w)); if(a==="uncover"&&Q){ Q.cover=false; return rq() } if(a==="pick") return answer(+b.dataset.k); if(a==="idk") return answer(-1); if(a==="next") return next(); if(a==="hint"&&Q&&!Q.done){ Q.hint=1; return rq() }
  if(a==="tile"&&Q&&!Q.done) return pushTile(+b.dataset.i); if(a==="unsel"&&Q&&!Q.done){ const i=+b.dataset.i; if(Q.sel[i]!=null){ Q.sel.splice(i,1); rq() } return }
  if(a==="meet2") return meet(s.cur,2); if(a==="meet1") return meet(s.cur,1); if(a==="hung") return hung(); if(a==="hook"){ W(w).h=b.dataset.k; W(w).t=Date.now(); $$(".n7-hk",EL).forEach(x=>x.setAttribute("aria-pressed",x===b)); return }
  if(a==="rflip"){ s.rc[w]=3; say(w); return recap() } if(a==="ryes"||a==="rno"){ s.rc[w]=a==="ryes"?2:1; ok2(a==="ryes"); return recap() } if(a==="fin") return finish();
  if(a==="save8"){ const L=kho().slice(0,8).filter(x=>x.r<.85).map(x=>x.w); return review(L,{}) } if(a==="nw"){ setCo({newWords:+b.dataset.v}); toast("Từ mai: "+b.dataset.v+" từ mới mỗi ngày"); return hub() }
  if(a==="tool"){ const k=b.dataset.k; loading(); return ensure().then(()=>({li:toolLi,free:toolFree,ho:()=>toolHo(),lan:toolLan,nha:()=>toolNha(),ngu:toolNgu})[k]()) }
  if(a==="hok") return toolHo(b.dataset.k); if(a==="freego"){ const L=(s&&s.pick)||[]; FL=null; return L.length?learn(L):hub() }
  if(a==="palk") return toolNha(b.dataset.k); if(a==="palput") return palPut(); if(a==="palwalk") return palWalk(); if(a==="palfrom"){ const L=s?s.ws:null; const n=Object.keys(PS(PK).s).length; if(n>9) PK=PK==="nha"?"pho":"nha"; const u=new Set(Object.values(PS(PK).s)); return palPut((L||[]).filter(x=>!u.has(x))) }
  if(a==="palclr"){ PS(PK).s={}; PS(PK).t=Date.now(); dirty(); return toolNha() } if(a==="pin"){ const x=PS(PK).s[b.dataset.k]; if(s&&s.kind==="pal"&&x) safe(()=>V17.memo(x)); return }
  if(a==="wflip"){ s.fl=1; return s.draw() } if(a==="wok"||a==="wno") return s.ans(a==="wok"); if(a==="open") return hub();
  if(a==="slp"&&SL){ SL.on=!SL.on; b.textContent=SL.on?"Tạm dừng":"Nghe tiếp"; if(SL.on) nguTick(); else clearTimeout(SL.t); return } }
V._act=act; V._q=()=>Q; V._s=()=>SS; V._ask=(w,t)=>ask(mk(t,w,{})); V._mk=mk; V._qh=qHTML; V._plan=PLAN; V._nhac=()=>{ NHT=0; nhac() };
function cham(t){ safe(()=>{ speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(plainF(t)); u.lang="ja-JP"; if(typeof JA_VOICES!=="undefined"&&JA_VOICES[0]) u.voice=JA_VOICES[0]; u.rate=.55; speechSynthesis.speak(u) }) }
function pushTile(i){ if(Q.sel.includes(i)||Q.sel.length>=Q.m.length) return; Q.sel.push(i); Q.buf=""; if(Q.sel.length>=Q.m.length) answer(0); else rq() }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-n7]"); if(!b||b.disabled) return; if(!b.closest("#v37,#v37nhac")&&!["open","daily","loop"].includes(b.dataset.n7)) return; e.preventDefault(); try{ act(b) }catch(err){ console.error("[v37]",err); toast("Có lỗi nhỏ, thử lại giúp mình nhé") } });
document.addEventListener("change",e=>{ const c=e.target&&e.target.dataset&&e.target.dataset.n7c; if(!c) return; if(c==="set"){ C.set=+e.target.value; saveC(); hub() } else if(c==="nw"){ setCo({newWords:+e.target.value}); hub() } else if(c==="deep"){ C.deep=+e.target.value; saveC() } else if(c==="nhac"){ C.nhac=e.target.checked?1:0; saveC(); if(!C.nhac) nhacHide() } });
let OWN=null; document.addEventListener("input",e=>{ const i=e.target; if(!i.closest||!i.closest(".n7-own")) return; clearTimeout(OWN); const w=i.dataset.w, v=i.value.trim(); OWN=setTimeout(()=>{ let m=S.m17; if(!m||typeof m!=="object") m=S.m17={}; if(!m.n||typeof m.n!=="object") m.n={}; m.n[w]={x:v,t:Date.now()}; if(v){ W(w).h="me"; $$(".n7-hk",EL).forEach(x=>x.setAttribute("aria-pressed","false")) } W(w).t=Date.now(); dirty() },300) });
document.addEventListener("keydown",e=>{ if(!LGT()||document.getElementById("kxmodal")) return; const inp=e.target.closest&&e.target.closest("input,select,textarea"); if(inp){ if(e.key==="Enter"&&inp.closest(".n7-own")){ e.preventDefault(); inp.blur(); clearTimeout(OWN); inp.dispatchEvent(new Event("input",{bubbles:true})); setTimeout(hung,340) } e.stopPropagation(); return }
  const k=e.key; if(e.ctrlKey||e.metaKey||e.altKey) return; e.stopImmediatePropagation(); const click=s=>{ const b=$(s,EL); if(b&&!b.disabled){ e.preventDefault(); act(b); return true } return false };
  if(k==="Escape"){ e.preventDefault(); return act({dataset:{n7:"close"}}) }
  if(Q&&!Q.done){ if(Q.t==="kana"){ if(k==="Backspace"){ e.preventDefault(); Q.buf=""; Q.sel.pop(); return rq() } if(/^[a-zA-Z\-']$/.test(k)){ e.preventDefault(); return typeKey(k.toLowerCase()) } return } if(Q.cover){ if(k===" "||k==="Enter"){ e.preventDefault(); Q.cover=false; rq() } return } if(/^[1-4]$/.test(k)&&(+k)<=((Q.op||Q.rr||[]).length)){ e.preventDefault(); return answer(+k-1) } if(k===" "&&Q.t==="hear"){ e.preventDefault(); say(Q.w) } return }
  if(k==="Enter"||k===" ") click(".n7-nx .btn.primary")||click(".n7-go") },true);
function typeKey(k){ let b=Q.buf+k; const left=Q.ti.map((t,i)=>[hira(t),i]).filter(([,i])=>!Q.sel.includes(i)); const hit=(x)=>{ Q.sel.push(x[1]); if(Q.sel.length>=Q.m.length){ Q.buf=""; answer(0); return true } return false }; const n=left.find(x=>x[0]==="ん"), tt=left.find(x=>x[0]==="っ");
  if(b.length===2&&b[0]===b[1]&&/[bcdfghjkmpqrstvwxyz]/.test(k)&&tt){ if(hit(tt)) return; Q.buf=k; return rq() }
  if(b[0]==="n"&&b.length===2&&n&&!/[aiueoy]/.test(k)){ if(hit(n)) return; Q.buf=k==="n"||k==="'"?"":k; return typeRest() }
  Q.buf=b; if(typeRest()) return; if(b==="n"&&n&&Q.sel.length===Q.m.length-1&&!left.some(x=>x!==n&&(ROM[x[0]]||[]).some(r=>r[0]==="n"))) { hit(n); return } if(!left.some(x=>(ROM[x[0]]||[]).some(r=>r.startsWith(b)))) Q.buf=left.some(x=>(ROM[x[0]]||[]).some(r=>r.startsWith(k)))?k:""; rq();
  if(Q.buf==="n"&&n&&Q.sel.length===Q.m.length-1){ const q=Q; setTimeout(()=>{ if(Q===q&&!q.done&&q.buf==="n"){ q.buf=""; hit(n) } },450) }
  function typeRest(){ const f=left.filter(x=>!Q.sel.includes(x[1])).find(x=>(ROM[x[0]]||[]).includes(Q.buf)); if(f){ Q.buf=""; if(!hit(f)) rq(); return true } rq(); return false } }

/* ================= gắn vào sổ ================= */
safe(()=>{ const _if=V12.inFocus; V12.inFocus=function(){ return LGT()||_if.apply(this,arguments) } });
/* lần đầu: hạ nhịp từ mới xuống mức nhớ được (đổi lại trong trang Nhớ từ hoặc tab Từ vựng) */
function hanhip(){ const m=M(); if(m.nw0) return; const n=coCfg().newWords; m.nw0=n; m.t=Date.now(); if(n>6){ setCo({newWords:6}); m.nwN=1; safe(()=>{ const t=S.mis[TODAY].tasks.find(x=>x.k==="words"); if(t){ const dn=Object.values(S.ws||{}).filter(s=>s.f===TODAY&&!s.k&&!s.sc).length; t.nw=Math.max(dn,Math.min(t.nw,6)); t.n=t.nw+t.ws.length } }) } dirty() }
safe(hanhip);
function strip(){ const d=loopDue(), lp=loops(), tw=todayW(); if(!tw.length&&!M().nwN) return ""; const nx=lp.filter(e=>e[1].at>Date.now()).map(e=>e[1].at).sort()[0]; if(!tw.length) return `<div class="n7-tdr"><div><b>Từ hôm nay học ít lại để nhớ được</b><small>Đã giảm từ ${M().nw0} xuống ${coCfg().newWords} từ mới mỗi ngày. Mỗi từ có hoàn cảnh, cách đọc, cách dùng.</small></div><button type="button" class="btn small primary" data-n7="daily">Học thử 3 từ</button></div>`;
  return `<div class="n7-tdr"><div class="n7-tde" aria-hidden="true">${tw.slice(0,6).map(w=>{ const s=M().w[w].lo; return `<span class="l${s}">${emo(w)?H(grs(emo(w))[0]):`<b class="jp">${H(I(w).b[0])}</b>`}</span>` }).join("")}</div><div><b>${d.length?`${d.length} từ học hôm nay đang phai`:lp.length?`${tw.length} từ đang trong vòng nhớ`:`${tw.length} từ hôm nay đã giữ được`}</b><small>${d.length?"Ôn chưa tới một phút là giữ lại được.":nx?`Gặp lại lúc ${hm(nx)}. Cứ làm việc khác đi.`:"Sáng mai gặp lại một lần nữa."}</small></div>${d.length?`<button type="button" class="btn small primary" data-n7="loop">Ôn ngay</button>`:`<button type="button" class="btn small" data-n7="open">Nhớ từ</button>`}</div>` }
function inject(){ const m=$("#main"); if(!m) return; if(view==="today"&&!$(".n7-today",m)){ const h=safe(strip,""); if(h){ const el=document.createElement("section"); el.className="sheet n7-today"; el.innerHTML=h; const a=$(".v12-hero",m); if(a) a.after(el); else m.prepend(el) } }
  if(view==="vocab"&&!$(".n7-voc",m)&&!(typeof VS!=="undefined"&&VS&&VS.i<VS.q.length)&&!V17.U.v){ const t=safe(()=>vocabToday(),{due:[],fresh:[]}), d=loopDue().length; const el=document.createElement("section"); el.className="sheet n7-voc"; el.innerHTML=`<div class="n7-vh"><div><div class="eyebrow">Nhớ từ</div><h2>Ít từ, nhưng nhớ được</h2><p class="small muted">Gặp từ trong hoàn cảnh, đọc được, biết dùng, rồi sổ gọi lại sau 10 phút, tối nay và sáng mai.</p></div><div class="n7-vb"><button type="button" class="btn primary" data-n7="${d?"loop":"daily"}">${d?`Ôn ${d} từ đang phai`:t.due.length?`Ôn ${Math.min(12,t.due.length)} từ đến hạn`:t.fresh.length?`Học sâu ${Math.min(C.set,t.fresh.length)} từ`:"Mở trang Nhớ từ"}</button><button type="button" class="btn" data-n7="open">Các cách nhớ khác</button></div></div>`; const a=$(".m20-bar",m); if(a) a.after(el); else m.prepend(el) } }
const _rd=window.render; window.render=function(){ const r=_rd.apply(this,arguments); try{ inject() }catch(e){ console.error("[v37]",e) } return r };
setTimeout(()=>safe(inject),60);
/* thẻ nhớ đầy đủ (v17): thêm hoàn cảnh, cách đọc, cách dùng, mẹo âm thanh */
const _memo=V17.memo;
function memoAdd(){ $$(".m17-memo").forEach(box=>{ if(box.dataset.n7==="1"||!box.dataset.w) return; box.dataset.n7="1"; const w=box.dataset.w; ensure().then(()=>{ if(!box.isConnected) return; const hc=HC.get(w), o=I(w); const h=`<div class="n7-memo"><div class="n7-vi">${H(o.vi)}</div>${hc?`<div class="n7-sit">${H(hc.sc)}</div><div class="n7-sen jp">${senH(hc.jp)}</div><div class="n7-tr">${H(hc.vi)}</div>`:""}${docHTML(w,1)}${dungHTML(w)}${o.am?`<div class="n7-hl"><span class="n7-hi">👂</span><div>${NEO(o)}</div></div>`:""}</div>`; const v=$(".m17-head",box); if(v) v.insertAdjacentHTML("afterend",h) }) }) }
safe(()=>new MutationObserver(()=>{ if($(".m17-memo:not([data-n7])")) safe(memoAdd) }).observe(document.body,{childList:true,subtree:true}));
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest(".m17-memo [data-n7]"); if(!b) return; const a=b.dataset.n7, w=b.dataset.w; if(a==="say") say(w); if(a==="slow") cham(I(w).r) });
/* v38: cho hai game mượn các mảnh hiển thị */
V._f={tiles,mora,senH,senW,rubyF,plainF,docHTML,dungHTML,exBest,picBig,hasKj,canHear,loopStart};
if(/[?&]nhotu\b/.test(location.search)) setTimeout(hub,400);
})();
