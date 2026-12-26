/* Sổ luyện N3 — v18: HAI TRÒ CHƠI HỌC TIẾNG NHẬT
   Game 1 「言葉の冒険」 Phiêu lưu đánh quái: bản đồ 7 vùng, câu đúng → đánh + năng lượng → kỹ năng / hồi máu,
          quái đồng hành, trang bị mua bằng xu, tháp vô tận, đấu trường đối kháng.
   Game 2 「言葉の塔」 Tháp Bài (kiểu Slay the Spire): nằm ở data/v18-g2.js, dùng chung phần lõi ở đây.
   Ý tưởng hệ khắc chế, thu phục quái, thuốc tăng lực lấy cảm hứng từ battlemon; hình vẽ và âm thanh làm riêng.
   Phủ lên v17 theo cùng cách: không sửa mã cũ. Dữ liệu lưu ở S.m18 (đi theo sao lưu / đồng bộ). */
(function(){
"use strict";
const A=window.V18ART; if(!A||typeof S==="undefined"||typeof render!=="function") return;
const V=window.V18={v:"18a"};
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const safe=(f,d)=>{try{const v=f(); return v==null?d:v}catch(e){return d}};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const nf=n=>Number(Math.round(n)).toLocaleString("vi-VN");
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const bare=w=>String(w||"").replace(/[（(].*?[)）]/g,"").split(/[\/／]/)[0].trim();
const isKj=s=>/[一-鿿㐀-䶿々]/.test(s);
const isKata=s=>/^[ァ-ヺー・]+$/.test(s);
const short=(s,n)=>{ s=String(s||"").replace(/\s+/g," ").trim(); const parts=s.split(/[;；]/)[0].split(/[,，、]/); let o=parts[0].trim(); if(parts[1]&&(o+", "+parts[1].trim()).length<=(n||30)) o+=", "+parts[1].trim(); o=o.charAt(0).toUpperCase()+o.slice(1); return o.length>(n||30)?o.slice(0,(n||30)-1)+"…":o };
V.util={$,$$,safe,pick,rnd,clamp,nf,shuf,bare,isKj,short};

/* ================= dữ liệu lưu ================= */
const DEF=()=>({cls:"",lv:1,xp:0,st:{},eq:{w:0,a:0,c:""},own:{w:{"0":0},a:{"0":0},c:{}},inv:{pot:2,fifty:1},sk:{smash:1,heal:1},bar:["smash","heal"],els:{},el:"",tm:[],cp:-1,tw:{best:0,n:0},ar:{pts:0,w:0,l:0,best:0,lv:3,day:0},kill:{},wk:{},opt:{timer:1,ruby:1,voice:0},en:0,enDay:0,g2:{best:{},runs:0,wins:0,run:null}});
function M(){ let m=S.m18; if(!m||typeof m!=="object"||Array.isArray(m)) m=S.m18={}; const d=DEF();
  for(const k in d){ if(m[k]==null||typeof m[k]!==typeof d[k]||Array.isArray(m[k])!==Array.isArray(d[k])) m[k]=d[k] }
  ["w","a","c"].forEach(k=>{ if(!m.own[k]||typeof m.own[k]!=="object") m.own[k]=d.own[k] }); if(m.own.w["0"]==null) m.own.w["0"]=0; if(m.own.a["0"]==null) m.own.a["0"]=0;
  if(!m.g2||typeof m.g2!=="object") m.g2=d.g2; if(!m.g2.best||typeof m.g2.best!=="object") m.g2.best={};
  return m }
V.M=M;
function dirty(){ const m=M(); m.t=Date.now(); try{ markDirty() }catch(e){} }
V.dirty=dirty;
function merge18(inc){ if(!inc||typeof inc!=="object") return; const m=M(); const newer=(inc.t||0)>(m.t||0);
  if((inc.lv||1)>m.lv||((inc.lv||1)===m.lv&&(inc.xp||0)>m.xp)){ m.lv=inc.lv||1; m.xp=inc.xp||0 }
  Object.entries(inc.st||{}).forEach(([k,v])=>{ m.st[k]=Math.max(m.st[k]||0,+v||0) });
  ["w","a","c"].forEach(k=>Object.entries((inc.own||{})[k]||{}).forEach(([t,e])=>{ m.own[k][t]=Math.max(m.own[k][t]||0,+e||0) }));
  Object.entries(inc.sk||{}).forEach(([k,v])=>{ m.sk[k]=Math.max(m.sk[k]||0,+v||0) });
  Object.entries(inc.els||{}).forEach(([k,v])=>{ if(v) m.els[k]=1 });
  Object.entries(inc.kill||{}).forEach(([k,v])=>{ m.kill[k]=Math.max(m.kill[k]||0,+v||0) });
  (inc.tm||[]).forEach(p=>{ if(!p||!p.id) return; const c=m.tm.find(x=>x.id===p.id); if(!c){ if(m.tm.length<6) m.tm.push(p) } else if((p.lv||1)>(c.lv||1)||((p.lv||1)===(c.lv||1)&&(p.xp||0)>(c.xp||0))){ c.lv=p.lv; c.xp=p.xp } });
  m.tw.best=Math.max(m.tw.best||0,(inc.tw||{}).best||0); m.ar.best=Math.max(m.ar.best||0,(inc.ar||{}).best||0);
  const g=inc.g2||{}; Object.entries(g.best||{}).forEach(([k,v])=>{ m.g2.best[k]=Math.max(m.g2.best[k]||0,+v||0) }); m.g2.runs=Math.max(m.g2.runs||0,g.runs||0); m.g2.wins=Math.max(m.g2.wins||0,g.wins||0);
  Object.entries(inc.wk||{}).forEach(([k,v])=>{ const c=m.wk[k]; if(v&&(!c||(v.t||0)>(c.t||0))) m.wk[k]=v });
  if(newer){ ["cls","eq","inv","bar","el","cp","opt","en","enDay","qk"].forEach(k=>{ if(inc[k]!=null) m[k]=inc[k] }); m.ar.pts=(inc.ar||{}).pts||m.ar.pts; if(g.run!==undefined) m.g2.run=g.run; m.t=inc.t } }
const _ms=window.mergeState;
if(typeof _ms==="function") window.mergeState=function(inc){ const r=_ms.apply(this,arguments); try{ merge18(inc&&inc.m18) }catch(e){ console.error("[v18]",e) } return r };

/* ================= âm thanh (tạo bằng trình duyệt) ================= */
const tone=(f,d,t,v)=>safe(()=>V12.tone(f,d,t,v));
const SFX={
  hit:()=>tone([392,523],0.05,"square",0.045), crit:()=>tone([523,784,1047],0.06,"square",0.05), hurt:()=>tone([220,147],0.1,"sawtooth",0.045),
  ok:()=>tone([659,988],0.07,"sine",0.06), bad:()=>tone([311,233],0.11,"triangle",0.06), skill:()=>tone([392,523,659,880,1175],0.05,"triangle",0.06),
  heal:()=>tone([523,659,784,1047],0.07,"sine",0.05), win:()=>tone([523,659,784,1047,1319],0.11,"sine",0.07), lose:()=>tone([392,330,262,196],0.16,"triangle",0.06),
  coin:()=>tone([988,1319],0.06,"sine",0.05), card:()=>tone([700],0.04,"sine",0.035), block:()=>tone([180,240],0.06,"square",0.04), lvl:()=>tone([523,659,784,1047,784,1047],0.08,"sine",0.06)
};
V.sfx=SFX;

/* ================= xu (dùng chung với cửa hàng của sổ) ================= */
function coins(){ return safe(()=>V13.coins(),0)|0 }
function paintCoins(){ const n=coins(); $$(".v18-coin b").forEach(x=>x.textContent=nf(n)); safe(()=>{ const c=$(".v12-stat.coin span"); if(c) c.textContent=n }) }
function spend(n){ n=Math.round(n); const r=S.rw; if(!r||typeof r.c!=="number"||r.c<n) return false; r.c-=n; r.t=Date.now(); dirty(); paintCoins(); SFX.coin(); return true }
function earnX(n,why){ n=Math.round(n); if(!(n>0)) return 0; const got=safe(()=>V13.earn(n,why||"game"),0)||0; paintCoins(); return got }
V.coins=coins; V.spend=spend; V.earn=earnX; V.paintCoins=paintCoins;

/* ================= NGÂN HÀNG CÂU HỎI (dùng cho cả hai game) ================= */
const PL={n5:null,n4:null,n3:null};
let READY=null;
function qReady(){ if(READY) return READY; READY=Promise.resolve(typeof kxLoad==="function"?kxLoad():null).catch(()=>{}).then(()=>{ buildPools() }); return READY }
V.ready=qReady;
function shapeOf(w){ w=bare(w); if(isKata(w)) return "k"; const e=w.slice(-1); if(/[うくぐすつぬぶむる]/.test(e)&&(isKj(w)||w.length>=3)) return "v"; if(e==="い"&&w.length>=2) return "a"; return "n" }
function buildPools(){
  const lv=k=>safe(()=>levelOrder(k).map(i=>{ const w=wdW(i); const c=cardData(w); return {w,r:c.r||"",vi:short(c.vi||c.en||"",34),lv:k} }).filter(x=>x.vi&&x.w&&x.w.length<=9),[]);
  PL.n5=lv(5); PL.n4=lv(4);
  PL.n3=safe(()=>KX.T.map(t=>({w:t.w,r:t.r,vi:short(t.vi,34),hv:t.hv||"",ex:t.ex||"",exv:t.exv||"",lv:3})).filter(x=>x.vi),[]);
  if(!PL.n3.length) PL.n3=lv(3);
  PL.sen=safe(()=>(window.V17D&&V17D.SEN||[]).filter(s=>s&&s.c&&s.c.length>=3&&s.c.length<=6),[]);
  PL.g=safe(()=>KX.G.filter(g=>g.t&&g.vi),[]);
  PL.ready=true }
const POOLV={n5:"n5",n4:"n4",n3:"n3"};
function poolOf(src){ return PL[POOLV[src]||"n3"]||[] }
V.pool=poolOf;
const RECENT=[];
function remember(k){ RECENT.push(k); if(RECENT.length>40) RECENT.shift() }
/* v24: HỌC THEO ĐIỂM YẾU — dùng chung cho mọi trò chơi lấy câu từ ngân hàng này (Phiêu lưu, Tháp bài, Rừng linh thú).
   Từ: chấm "độ cần ôn" = sai trong game (wk, càng nhiều lần càng nặng) + đến hạn ôn trong sổ (ws) + số lần quên ở phần luyện chính (ws.x) + từ còn mới.
   62% câu bốc theo độ cần ôn, 38% bốc ngẫu nhiên trong các từ thông dụng để vẫn gặp từ mới.
   Dạng câu: dạng nào bạn đúng thấp (ở phần luyện chính 60 ngày + 30 câu gần nhất trong game) được ra nhiều hơn, tối đa ×1.8.
   Ngữ pháp: 30% mẫu bạn hay sai, 30% mẫu của tuần đang học, còn lại ngẫu nhiên. */
function needW(x,ws,wk){ let w=0; const c=wk[x.w]; if(c) w+=1.5+Math.min(3,c.n||1)*.8; const s=ws[x.w]; if(s){ if(s.d<=TODAY&&s.b<7) w+=1.6; if(s.x) w+=Math.min(3,s.x)*.7; if(s.b<4) w+=.5 } if(window.V37) w+=V37.hot(x.w); return w }
function pickWord(src,filter){
  const pool=poolOf(src).filter(x=>!RECENT.includes(x.w)&&(!filter||filter(x))); if(!pool.length) return pick(poolOf(src));
  const ws=S.ws||{}, wk=M().wk||{};
  if(Math.random()<0.62){ let tot=0; const sc=[]; for(const x of pool){ const w=needW(x,ws,wk); if(w>0){ sc.push([x,w]); tot+=w } }
    if(sc.length){ let r=Math.random()*tot; for(const [x,w] of sc){ r-=w; if(r<=0) return x } return sc[sc.length-1][0] } }
  return pick(pool.slice(0,Math.min(pool.length,src==="n3"?1800:700))) }
const WEAK={t:0,kind:{},gram:new Set(),week:new Set(),nW:0,W:0};
const KIND_VI={mean:"Nghĩa của từ",word:"Chọn từ theo nghĩa",listen:"Nghe",read:"Đọc kanji",hv:"Âm Hán Việt",cloze:"Điền từ vào câu",part:"Trợ từ",gmean:"Nghĩa ngữ pháp",gpat:"Chọn mẫu ngữ pháp",gcloze:"Điền ngữ pháp",order:"Sắp xếp câu"};
function weakRefresh(force){ if(!force&&WEAK.t&&Date.now()-WEAK.t<60000) return WEAK; WEAK.t=PL.ready?Date.now():0;
  const SECK={kanji:["read"],hyouki:["word","hv"],bunmyaku:["cloze","mean"],iikae:["mean","word"],youhou:["cloze"],bunpou:["gcloze","gmean","gpat","part"],chokai:["listen"]};
  const acc={}; const add=(k,ok)=>{ const a=acc[k]||(acc[k]={n:0,ok:0}); a.n++; if(ok) a.ok++ };
  const log=safe(()=>typeof answerLog==="function"?answerLog(60):[],[])||[]; const BI=safe(()=>BY_ID,{})||{};
  log.forEach(x=>{ const q=BI[x.id]; if(q) (SECK[q.sec]||[]).forEach(k=>add(k,x.ok)) });
  Object.entries(M().qk||{}).forEach(([k,str])=>{ for(const ch of String(str)) add(k,ch==="1") });
  WEAK.kind={}; Object.entries(acc).forEach(([k,a])=>{ if(a.n>=5) WEAK.kind[k]={p:a.ok/a.n,n:a.n} });
  const core=t=>String(t||"").replace(/<[^>]*>/g,"").replace(/[〜～~\s（）()]/g,""); const W=safe(()=>typeof CUR_WEEK==="number"?CUR_WEEK:0,0); WEAK.W=W;
  const wkT=new Set(), badT=new Set(); Object.values(BI).forEach(q=>{ if(q&&q.sec==="bunpou"&&q.tag&&q.wk>=W-1&&q.wk<=W) wkT.add(core(q.tag)) });
  log.forEach(x=>{ const q=BI[x.id]; if(q&&!x.ok&&q.sec==="bunpou"&&q.tag) badT.add(core(q.tag)) });
  const G=PL.g||[]; const hit=(g,set)=>{ const c=core(g.t).split(/[\/／・、]/)[0]; if(c.length<2) return false; for(const t of set){ if(t.length>=2&&(t.includes(c)||c.includes(t))) return true } return false };
  const wk=M().wk||{}; WEAK.week=new Set(G.filter(g=>hit(g,wkT)).map(g=>g.i)); WEAK.gram=new Set(G.filter(g=>hit(g,badT)||wk["g:"+g.i]).map(g=>g.i));
  const ws=S.ws||{}; let n=0; ["n5","n4","n3"].forEach(k=>(PL[k]||[]).forEach(x=>{ if(needW(x,ws,wk)>=1.5) n++ })); WEAK.nW=n;
  return WEAK }
function adaptKinds(kinds){ const W=weakRefresh(); const L=typeof kinds[0]==="string"?kinds.map(k=>[k,1]):kinds;
  return L.map(([k,w])=>{ const a=W.kind[k]; if(!a) return [k,w]; return [k,w*Math.max(.7,Math.min(1.8,1+1.5*(.8-a.p)))] }) }
function gPick(G){ const W=weakRefresh(), wk=M().wk||{}, r=Math.random();
  if(r<.3){ const a=G.filter(g=>W.gram.has(g.i)||wk["g:"+g.i]); if(a.length) return pick(a) }
  if(r<.6){ const a=G.filter(g=>W.week.has(g.i)); if(a.length) return pick(a) }
  return pick(G) }
function weakNote(){ const W=weakRefresh(); const ks=Object.entries(W.kind).filter(([k,a])=>a.p<.75&&KIND_VI[k]).sort((a,b)=>a[1].p-b[1].p).slice(0,2);
  const t=[]; if(W.nW) t.push(`<b>${W.nW}</b> từ bạn hay sai / đến hạn ôn`); if(ks.length) t.push("dạng còn yếu: "+ks.map(([k,a])=>`<b>${KIND_VI[k]}</b> ${Math.round(a.p*100)}%`).join(", ")); if(W.week.size) t.push(`<b>${W.week.size}</b> mẫu ngữ pháp tuần ${W.W}`); if(W.gram.size) t.push(`<b>${W.gram.size}</b> mẫu ngữ pháp hay sai`);
  return t.length?`<div class="v18-weak">🎯 Câu hỏi trong game đang ưu tiên: ${t.join(" · ")}.</div>`:`<div class="v18-weak">🎯 Câu hỏi trong game sẽ tự ưu tiên từ bạn hay sai, từ đến hạn ôn và dạng bài bạn còn yếu.</div>` }
V.weak=weakRefresh; V.weakNote=weakNote;
function distract(list,ans,n,key){ const out=[ans], seen=new Set([key(ans)]); for(const x of shuf(list)){ if(out.length>n) break; const k=key(x); if(!k||seen.has(k)) continue; seen.add(k); out.push(x) } return out }
const KANA_V={"か":"が","き":"ぎ","く":"ぐ","け":"げ","こ":"ご","さ":"ざ","し":"じ","す":"ず","せ":"ぜ","そ":"ぞ","た":"だ","ち":"ぢ","て":"で","と":"ど","は":"ば","ひ":"び","ふ":"ぶ","へ":"べ","ほ":"ぼ"};
const KANA_R={}; Object.entries(KANA_V).forEach(([a,b])=>KANA_R[b]=a);
function readTraps(r){ const out=new Set();
  if(r.includes("っ")) out.add(r.replace("っ","")); else { const m=r.match(/^(.+?)([かきくけこさしすせそたちつてとぱぴぷぺぽ])/); if(m&&m[1].length>=1) out.add(m[1]+"っ"+r.slice(m[1].length)) }
  if(/ょう|ゅう/.test(r)) out.add(r.replace(/ょう/,"ょ").replace(/ゅう/,"ゅ")); else if(/[ょゅ]/.test(r)) out.add(r.replace(/ょ(?!う)/,"ょう").replace(/ゅ(?!う)/,"ゅう"));
  const lo=r.match(/[おこそとのほもよろごぞどぼぽ]う/); if(lo) out.add(r.replace(lo[0],lo[0][0])); else { const o=r.match(/[こそとほごぞど](?!う)/); if(o&&r.length<=6) out.add(r.replace(o[0],o[0]+"う")) }
  for(let i=0;i<r.length;i++){ const c=r[i]; const t=KANA_V[c]||KANA_R[c]; if(t){ out.add(r.slice(0,i)+t+r.slice(i+1)); break } }
  out.delete(r); return [...out].filter(x=>x&&x.length>=2) }
function rubyHTML(s,on){ return esc(String(s||"")).replace(/\{([^{}]*)\}/g,"$1").replace(/\[([^\[\]|]+)\|([^\[\]]+)\]/g,(m,k,r)=>on?`<ruby>${k}<rt>${r}</rt></ruby>`:k) }
const plain=s=>String(s||"").replace(/\{([^{}]*)\}/g,"$1").replace(/\[([^\[\]|]+)\|[^\[\]]+\]/g,"$1");
V.ruby=rubyHTML; V.plain=plain;
const PARTS=["は","が","を","に","で","へ","と","も","から","まで"];
const PCONF={"は":["が","も","を"],"が":["は","を","も"],"を":["が","に","で"],"に":["で","へ","を"],"で":["に","を","から"],"へ":["に","で","を"],"と":["に","も","で"],"も":["は","が","と"],"から":["まで","で","に"],"まで":["から","に","で"]};
const gCore=t=>String(t||"").replace(/[A-ZＡ-Ｚ～〜~…]/g," ").trim().split(/[\s\/／・、（(]+/)[0];
const KIND_LABEL={mean:"Chọn nghĩa đúng",word:"Từ tiếng Nhật nào có nghĩa này?",read:"Chọn cách đọc đúng",hv:"Âm Hán Việt của từ",listen:"Nghe và chọn từ",cloze:"Điền từ vào câu",part:"Điền trợ từ",gmean:"Mẫu ngữ pháp này nghĩa là gì?",gpat:"Chọn mẫu ngữ pháp",gcloze:"Điền mẫu ngữ pháp vào câu",order:"Sắp xếp thành câu đúng"};
V.KIND_LABEL=KIND_LABEL;
function wordInfo(x){ return `<b class="jp">${esc(x.w)}</b>${x.r&&x.r!==x.w?` <span class="jp">（${esc(x.r)}）</span>`:""} · ${esc(x.vi)}${x.hv?` · <small>${esc(x.hv)}</small>`:""}` }
/* tạo một câu hỏi; trả về {kind,label,prompt,opts[],ans,key,info,say,sub,extraTime} hoặc null */
function makeQ(kind,src){
  src=src||"n3"; const ruby=!!M().opt.ruby;
  try{
    if(kind==="mean"||kind==="word"||kind==="listen"){
      const x=pickWord(src); if(!x) return null; remember(x.w); const sh=shapeOf(x.w);
      const pool=poolOf(src), same=pool.filter(y=>shapeOf(y.w)===sh);
      const ch=distract(same.length>30?same:pool,x,3,y=>kind==="mean"?y.vi:bare(y.w)); if(ch.length<3) return null; const o=shuf(ch);
      if(kind==="mean") return {kind,label:KIND_LABEL.mean,prompt:`<div class="v18-qw jp">${esc(x.w)}</div>${x.r&&x.r!==x.w&&src!=="n3"?`<div class="v18-qs jp">${esc(x.r)}</div>`:""}`,opts:o.map(y=>esc(y.vi)),ans:o.indexOf(x),key:x.w,info:wordInfo(x),say:x.w};
      if(kind==="word") return {kind,label:KIND_LABEL.word,prompt:`<div class="v18-qv">${esc(x.vi)}</div>`,opts:o.map(y=>`<span class="jp">${esc(bare(y.w))}</span>`),ans:o.indexOf(x),key:x.w,info:wordInfo(x),say:x.w};
      return {kind,label:KIND_LABEL.listen,prompt:`<button type="button" class="v18-listen" data-v18="say">🔊 Nghe lại</button>`,opts:o.map(y=>`<span class="jp">${esc(bare(y.w))}</span>`),ans:o.indexOf(x),key:x.w,info:wordInfo(x),say:x.r||x.w,auto:1};
    }
    if(kind==="read"){
      const x=pickWord(src,y=>isKj(y.w)&&y.r&&y.r!==y.w&&!/[ァ-ヺ]/.test(y.w)); if(!x) return null; remember(x.w); const r=x.r.replace(/[（(].*$/,"").split(/[\/／・]/)[0];
      let opts=readTraps(r).slice(0,2); const others=shuf(poolOf(src).filter(y=>y.r&&y.r!==r&&Math.abs(y.r.length-r.length)<=1&&y.r[0]===r[0])).map(y=>y.r);
      for(const o of others.concat(shuf(poolOf(src).map(y=>y.r).filter(Boolean)))){ if(opts.length>=3) break; if(o!==r&&!opts.includes(o)) opts.push(o) }
      opts=shuf([r].concat(opts.slice(0,3)));
      return {kind,label:KIND_LABEL.read,prompt:`<div class="v18-qw jp">${esc(x.w)}</div>`,opts:opts.map(o=>`<span class="jp">${esc(o)}</span>`),ans:opts.indexOf(r),key:x.w,info:wordInfo(x),say:r};
    }
    if(kind==="hv"){
      const x=pickWord("n3",y=>y.hv&&isKj(y.w)); if(!x) return null; remember(x.w); const n=x.hv.split(/\s+/).length;
      const same=PL.n3.filter(y=>y.hv&&y.hv!==x.hv&&y.hv.split(/\s+/).length===n); const share=same.filter(y=>[...bare(y.w)].some(c=>isKj(c)&&x.w.includes(c)));
      const ch=distract(share.length>=3?shuf(share).slice(0,3).concat(same):same,x,3,y=>y.hv); const o=shuf(ch);
      return {kind,label:KIND_LABEL.hv,prompt:`<div class="v18-qw jp">${esc(x.w)}</div>`,opts:o.map(y=>esc(y.hv)),ans:o.indexOf(x),key:x.w,info:wordInfo(x),say:x.w};
    }
    if(kind==="cloze"){
      for(let k=0;k<12;k++){ const x=pickWord("n3",y=>{ const b=bare(y.w); return y.ex&&b.length>=2&&y.ex.indexOf(b)>=0&&y.ex.indexOf(b)===y.ex.lastIndexOf(b) }); if(!x) return null; const b=bare(x.w), sh=shapeOf(b);
        let cand=PL.n3.filter(y=>y!==x&&shapeOf(y.w)===sh&&Math.abs(bare(y.w).length-b.length)<=1&&!x.ex.includes(bare(y.w)));
        if(sh==="v"||sh==="a"){ const e=b.slice(-1); cand=cand.filter(y=>bare(y.w).slice(-1)===e) }
        const ch=distract(cand,x,3,y=>bare(y.w)); if(ch.length<4) continue; remember(x.w); const o=shuf(ch);
        return {kind,label:KIND_LABEL.cloze,prompt:`<div class="v18-qsen jp">${esc(x.ex).replace(esc(b),'<span class="v18-blank">＿＿＿</span>')}</div><div class="v18-hint" data-v18="hint">Bấm để xem bản dịch<span hidden>${esc(x.exv)}</span></div>`,opts:o.map(y=>`<span class="jp">${esc(bare(y.w))}</span>`),ans:o.indexOf(x),key:x.w,info:`${wordInfo(x)}<div class="jp small">${esc(x.ex)}</div><div class="small">${esc(x.exv)}</div>`,say:x.ex,extra:4} }
      return null;
    }
    if(kind==="part"){
      for(let k=0;k<15;k++){ const s=pick(PL.sen||[]); if(!s) return null; const idx=s.p.map((p,i)=>PARTS.includes(p)&&s.c[i].endsWith(p)?i:-1).filter(i=>i>=0); if(!idx.length) continue;
        const i=pick(idx), p=s.p[i]; const opts=shuf([p].concat((PCONF[p]||["は","が","を"]).slice(0,3)));
        const html=s.c.map((c,j)=>j===i?rubyHTML(c.slice(0,c.length-p.length),ruby)+'<span class="v18-blank">（　）</span>':rubyHTML(c,ruby)).join("");
        const full=s.c.map(c=>rubyHTML(c,ruby)).join("");
        return {kind,label:KIND_LABEL.part,prompt:`<div class="v18-qsen jp">${html}</div><div class="v18-hint" data-v18="hint">Bấm để xem nghĩa câu<span hidden>${esc(s.v)}</span></div>`,opts:opts.map(o=>`<span class="jp">${esc(o)}</span>`),ans:opts.indexOf(p),key:s.w||null,info:`<div class="jp">${full}</div><div class="small">${esc(s.v)}</div>`,say:plain(s.c.join("")),extra:4} }
      return null;
    }
    if(kind==="gmean"||kind==="gpat"||kind==="gcloze"){
      const G=PL.g||[]; if(G.length<8) return null;
      if(kind==="gcloze"){ for(let k=0;k<15;k++){ const g=gPick(G), c=gCore(g.t); if(!c||c.length<2) continue; const e=(g.ex||[]).find(x=>x[0].includes(c)); if(!e) continue;
          const ch=distract(G.filter(y=>{ const yc=gCore(y.t); return yc&&yc!==c&&!e[0].includes(yc) }),g,3,y=>gCore(y.t)); if(ch.length<4) continue; const o=shuf(ch);
          return {kind,label:KIND_LABEL.gcloze,prompt:`<div class="v18-qsen jp">${esc(e[0]).replace(esc(c),'<span class="v18-blank">＿＿＿</span>')}</div><div class="v18-hint" data-v18="hint">Bấm để xem bản dịch<span hidden>${esc(e[1])}</span></div>`,opts:o.map(y=>`<span class="jp">${esc(gCore(y.t))}</span>`),ans:o.indexOf(g),key:"g:"+g.i,info:`<b class="jp">${esc(g.t)}</b> · ${esc(g.vi)}<div class="jp small">${esc(e[0])}</div><div class="small">${esc(e[1])}</div>`,say:e[0],extra:5} }
        kind="gmean" }
      const g=gPick(G); const ch=distract(G,g,3,y=>kind==="gmean"?short(y.vi,40):y.t); if(ch.length<4) return null; const o=shuf(ch);
      if(kind==="gmean") return {kind,label:KIND_LABEL.gmean,prompt:`<div class="v18-qw jp sm">${esc(g.t)}</div>`,opts:o.map(y=>esc(short(y.vi,40))),ans:o.indexOf(g),key:"g:"+g.i,info:`<b class="jp">${esc(g.t)}</b> · ${esc(g.vi)}${g.ex&&g.ex[0]?`<div class="jp small">${esc(g.ex[0][0])}</div><div class="small">${esc(g.ex[0][1])}</div>`:""}`,extra:3};
      return {kind,label:KIND_LABEL.gpat,prompt:`<div class="v18-qv">${esc(short(g.vi,60))}</div>`,opts:o.map(y=>`<span class="jp">${esc(y.t)}</span>`),ans:o.indexOf(g),key:"g:"+g.i,info:`<b class="jp">${esc(g.t)}</b> · ${esc(g.vi)}${g.ex&&g.ex[0]?`<div class="jp small">${esc(g.ex[0][0])}</div>`:""}`,extra:3};
    }
    if(kind==="order"){
      const s=pick((PL.sen||[]).filter(x=>x.c.length>=3&&x.c.length<=5)); if(!s) return null;
      let ord=shuf(s.c.map((c,i)=>i)); if(ord.every((v,i)=>v===i)) ord=ord.reverse();
      return {kind,label:KIND_LABEL.order,prompt:`<div class="v18-qv">${esc(s.v)}</div>`,chunks:s.c.map(c=>rubyHTML(c,ruby)),order:ord,key:s.w||null,info:`<div class="jp">${s.c.map(c=>rubyHTML(c,ruby)).join("")}</div><div class="small">${esc(s.v)}</div>`,say:plain(s.c.join("")),extra:10};
    }
  }catch(e){ console.error("[v18] q",kind,e) }
  return null }
function makeQAny(kinds,src){ const ak=Array.isArray(kinds)&&kinds.length?safe(()=>adaptKinds(kinds),kinds):kinds; for(let i=0;i<8;i++){ const k=Array.isArray(ak)?weighted(ak):ak; const q=makeQ(k,src); if(q) return q } return makeQ("mean",src)||makeQ("mean","n5") }
function weighted(list){ if(typeof list[0]==="string") return pick(list); const tot=list.reduce((a,x)=>a+x[1],0); let r=Math.random()*tot; for(const x of list){ r-=x[1]; if(r<=0) return x[0] } return list[0][0] }
V.makeQ=makeQ; V.makeQAny=makeQAny;
/* ghi nhận kết quả với ô nhớ từ vựng của sổ */
function gradeQ(q,ok){
  if(q&&q.kind){ const mm=M(); if(!mm.qk||typeof mm.qk!=="object") mm.qk={}; mm.qk[q.kind]=(String(mm.qk[q.kind]||"")+(ok?"1":"0")).slice(-30) }
  if(!q||!q.key) return; const m=M(); const k=q.key;
  if(!ok){ const c=m.wk[k]||{n:0}; c.n=(c.n||0)+1; c.ok=0; c.t=Date.now(); m.wk[k]=c } else if(m.wk[k]){ const c=m.wk[k]; c.ok=(c.ok||0)+1; c.t=Date.now(); if(c.ok>=2) delete m.wk[k] }
  if(k.startsWith("g:")) return;
  safe(()=>{ const s=wsOf(k); if(s&&s.b<7&&s.d<=TODAY) wGrade(k,ok?2:0) }) }
V.gradeQ=gradeQ;
function sayJP(t){ if(!t) return; const p=safe(()=>kxPlay(t),null); if(p&&p.then) p.then(ok=>{ if(!ok) safe(()=>lkSay(t)) }).catch(()=>safe(()=>lkSay(t))); else safe(()=>lkSay(t)) }
V.say=sayJP;
function memoBtn(k){ return k&&!String(k).startsWith("g:")?`<button type="button" class="v18-memo" data-m17="memo" data-w="${esc(k)}">🧠 Thẻ nhớ</button>`:"" }
V.memoBtn=memoBtn;
/* lặp lại những từ sai trong trận — dùng ở màn tổng kết */
function addToReview(keys){ let n=0; keys.forEach(k=>{ if(!k||String(k).startsWith("g:")) return; safe(()=>{ const s=wsOf(k); if(!s||s.b>=4){ wGrade(k,0); n++ } }) }); if(n) dirty(); return n }
V.addToReview=addToReview;

/* ================= KHUNG TRÒ CHƠI (lớp phủ toàn màn hình) ================= */
const UI={scr:"hub",tab:"map",stack:[]};
const SCREENS={}, ACT={};
V.screen=(name,fn)=>{SCREENS[name]=fn}; V.act=(name,fn)=>{ACT[name]=fn};
V.UI=UI;
function root(){ let r=$("#v18"); if(!r){ r=document.createElement("div"); r.id="v18"; r.className="v18"; r.setAttribute("role","dialog"); r.setAttribute("aria-modal","true");
    r.innerHTML=`<div class="v18-hd"><button type="button" class="v18-hb" data-v18="back" aria-label="Quay lại">←</button><div class="v18-ttl" id="v18ttl"></div><span class="v18-coin" title="Xu thưởng của sổ">${safe(()=>V13ART.coin(18),"🪙")}<b>0</b></span><button type="button" class="v18-hb" data-v18="close" aria-label="Đóng">✕</button></div><div class="v18-main" id="v18main"></div>`;
    document.body.appendChild(r) } return r }
function open(scr,tab){ qReady(); const r=root(); r.hidden=false; document.documentElement.classList.add("v18lock"); if(scr) UI.scr=scr; if(tab) UI.tab=tab; show(UI.scr) }
function close(){ if(BT&&BT.live&&!confirm("Thoát giữa trận? Trận này sẽ không được tính.")) return; stopBattle(); const r=$("#v18"); if(r) r.hidden=true; document.documentElement.classList.remove("v18lock"); try{ speechSynthesis.cancel() }catch(e){} safe(()=>render()) }
V.open=open; V.close=close;
function show(scr,arg){ UI.scr=scr; const m=$("#v18main"); if(!m) return; const f=SCREENS[scr]||SCREENS.hub; m.scrollTop=0; m.classList.toggle("bt",scr==="battle"||scr==="g2fight"); f(m,arg); paintCoins() }
V.show=show;
function title(t){ const el=$("#v18ttl"); if(el) el.innerHTML=t }
V.title=title;
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest("[data-v18]"); if(!b||!b.closest("#v18")) return;
  const a=b.dataset.v18; const f=ACT[a]; if(f){ e.preventDefault(); try{ f(b,e) }catch(err){ console.error("[v18]",a,err) } } });
ACT.close=()=>close();
ACT.back=()=>{ const s=UI.scr; if(s==="battle"){ if(BT&&BT.live){ if(!confirm("Rút lui khỏi trận?")) return; stopBattle(true) } return show(BT&&BT.back||"g1") } if(s==="hub") return close(); if(typeof SCREENS[s+"Back"]==="function") return SCREENS[s+"Back"](); show(s.startsWith("g2")?"g2home":"hub") };
ACT.say=()=>{ if(BT&&BT.q) sayJP(BT.q.say) };
ACT.hint=b=>{ const s=b.querySelector("span"); if(s){ b.innerHTML=esc(s.textContent); b.classList.add("on") } };

/* ---------- xong nhiệm vụ hôm nay → +5 năng lượng dự trữ (1 lần/ngày) ---------- */
function dailyEnergy(){ const g=M(); if(g.enDay===TODAY) return; const all=safe(()=>misProgress(misToday()).all,false); if(!all) return; g.enDay=TODAY; g.en=Math.min(10,(g.en||0)+5); dirty(); setTimeout(()=>toast("Xong nhiệm vụ hôm nay: +5 ⚡ năng lượng dự trữ"),300) }
/* ---------- sảnh: chọn trò chơi ---------- */
SCREENS.hub=function(m){ title("Trò chơi học tiếng Nhật"); dailyEnergy(); const g=M(); const r=g.g2.run;
  m.innerHTML=`<div class="v18-wrap"><p class="v18-lead">Các trò chơi dùng đúng từ vựng, chữ Hán, câu và ngữ pháp trong sổ. Từ bạn chọn sai sẽ quay lại ở trận sau, và từ đến hạn ôn được ưu tiên.</p>${safe(()=>weakNote(),"")}
  <div class="v18-games">
    ${window.THAPDAU&&THAPDAU.the?THAPDAU.the():""}
    ${window.THANH?THANH.the():""}
    <button type="button" class="v18-gcard g1" data-v18="g1">${window.CHIEN?CHIEN.tile():`<div class="v18-gart">${A.bg("forest")}<div class="v18-gh">${A.hero(g.cls||"knight",{wt:g.eq.w,at:g.eq.a,el:g.el||"earth"})}</div><div class="v18-gm">${A.mon("slime")}</div></div>`}
      <div class="v18-gtx"><div class="jp v18-gjp">言葉の冒険</div><h3>Phiêu lưu</h3><p>Chạy và chém liên tục giữa đàn quái. Chém đúng con mang chữ, nhặt kana ghép cách đọc, chạy qua cổng trợ từ, đứng đúng ô để phá khiên trùm. 7 vùng đất, mỗi ván 3–6 phút.</p>
      <div class="v18-gst">${window.CHIEN?CHIEN.moTa():`Nhân vật Lv ${g.lv}`}</div></div></button>
    <button type="button" class="v18-gcard g2" data-v18="g2">${window.G2U?`<div class="v18-gart g2-tile"><img class="a" src="${G2U.picURL("h_knight")}" alt=""><img class="b" src="${G2U.picURL("dragon")}" alt=""><span class="c">${G2U.card({id:"t1",t:"strike",ty:"atk",n:"Chém",jp:"斬",cost:1,w:"勇気",d:"Gây <b>6</b> sát thương"})}${G2U.card({id:"t2",t:"heavy",ty:"atk",n:"Trảm mạnh",jp:"断",cost:2,r:1,w:"挑戦",d:"Gây <b>14</b> sát thương"})}${G2U.card({id:"t3",t:"defend",ty:"def",n:"Đỡ đòn",jp:"守",cost:1,w:"守る",d:"Được <b>5</b> giáp"})}</span></div>`:`<div class="v18-gart">${A.bg("cave")}<div class="v18-cards"><span class="v18-mini atk jp">食べる</span><span class="v18-mini def jp">守る</span><span class="v18-mini sk jp">〜ながら</span></div><div class="v18-gm">${A.mon("ninetail")}</div></div>`}
      <div class="v18-gtx"><div class="jp v18-gjp">言葉の塔</div><h3>Tháp Bài (kiểu Slay the Spire)</h3><p>Chọn N5 / N4 / N3, đi qua 13 phòng rẽ nhánh. Mỗi lượt 3 năng lượng, rút 5 lá bài tiếng Nhật; xem ý định của quái rồi kéo lá vào con cần đánh. Ra các từ nối nhau để ghép <b class="jp">役</b>, nhận phước thần, đặt cược câu khó, thắng rồi thì leo <b class="jp">段</b> khó hơn. Một lượt chơi khoảng 15–25 phút.</p>
      <div class="v18-gst">${r?"Đang có lượt chơi dở · bấm để chơi tiếp":`Đã chơi ${g.g2.runs||0} lượt · thắng ${g.g2.wins||0}`}</div></div></button>
  </div>
  <div class="v18-energy">${A.ic.bolt.replace("currentColor","#FCC419")}<div><b>Năng lượng dự trữ: ${g.en||0}/10</b><small>Làm bài trong sổ: mỗi câu đúng nạp 1 ⚡, xong hết nhiệm vụ hôm nay được thêm 5 ⚡. Vào trận ở Phiêu lưu sẽ mang theo tối đa 4 ⚡ để dùng kỹ năng ngay từ đầu.</small></div></div></div>` };
ACT.g1=()=>{ const g=M(); if(!g.cls) return show("pickcls"); show("g1") };
ACT.g2=()=>{ if(typeof SCREENS.g2home==="function") show("g2home"); else toast("Chưa nạp được Tháp Bài (data/v18-g2.js)") };

/* ================= GAME 1: NỘI DUNG ================= */
const REG=[
  {k:"forest",n:"Rừng Khởi Đầu",jp:"始まりの森",src:"n5",kinds:[["mean",3],["word",2],["read",2]],L:[1,7],mons:["slime","shroom","bat"],boss:"kingslime",t:16,d:"Từ vựng N5: nghĩa, từ, cách đọc"},
  {k:"swamp",n:"Đầm Sương Mù",jp:"霧の沼",src:"n4",kinds:[["mean",3],["word",2],["read",2],["listen",1]],L:[8,15],mons:["frog","kappa","wisp"],boss:"kappalord",t:15,d:"Từ vựng N4 và nghe"},
  {k:"plain",n:"Thảo Nguyên Gió",jp:"風の草原",src:"n3",kinds:[["mean",3],["word",2],["hv",2]],L:[16,24],mons:["wolf","goblin","hornet"],boss:"silverwolf",t:14,d:"1800 từ N3: nghĩa, từ, âm Hán Việt"},
  {k:"cave",n:"Hang Pha Lê",jp:"水晶の洞窟",src:"n3",kinds:[["read",3],["listen",2],["hv",1],["mean",1]],L:[25,33],mons:["golem","spider","cbat"],boss:"crystalgolem",t:14,d:"Đọc chữ Hán N3, nghe"},
  {k:"ruins",n:"Phế Tích Cát",jp:"砂の遺跡",src:"n3",kinds:[["cloze",3],["part",3],["mean",1]],L:[34,42],mons:["skeleton","scorpion","mummy"],boss:"gashadokuro",t:13,d:"Câu: điền từ, điền trợ từ"},
  {k:"volcano",n:"Núi Lửa Đỏ",jp:"炎の火山",src:"n3",kinds:[["gmean",2],["gpat",2],["gcloze",2],["cloze",1]],L:[43,52],mons:["oni","salamander","lavagolem"],boss:"oniking",t:13,d:"139 mẫu ngữ pháp N3"},
  {k:"sky",n:"Thành Trên Mây",jp:"天空の城",src:"n3",kinds:[["mean",1],["read",2],["cloze",2],["part",1],["gcloze",2],["gpat",1],["order",1]],L:[53,64],mons:["tengu","kitsune","darkknight"],boss:"dragon",t:12,d:"Tổng hợp mọi dạng, sắp xếp câu"}
];
V.REG=REG;
const CLS={knight:{hp:1.25,atk:.95,def:8,crit:0},warrior:{hp:1.05,atk:1.2,def:3,crit:.02},archer:{hp:1,atk:1.05,def:2,crit:.12,fast:1.5},mage:{hp:.95,atk:1.1,def:0,crit:.03,en:1}};
const WT={atk:[0,8,18,32,52,80,115,160],hp:[0,30,70,120,190,280,390,520],def:[0,4,10,18,28,40,55,75],price:[0,120,350,800,1600,3000,5500,9000],req:[1,1,5,10,16,22,30,40]};
const WNAME={knight:"Kiếm",warrior:"Rìu",archer:"Cung",mage:"Trượng"}, ANAME={knight:"Giáp",warrior:"Giáp",archer:"Áo",mage:"Áo choàng"};
const CHARM={
  hour:{n:"Đồng hồ cát",jp:"砂時計",price:400,r:0,d:"+3 giây mỗi câu"},
  ward:{n:"Bùa hộ thân",jp:"お守り",price:500,r:0,em:"🧿",d:"Câu sai đầu tiên mỗi trận: quái không đánh được"},
  thunder:{n:"Bút sấm",jp:"雷の筆",price:600,r:1,em:"🖌️",d:"Combo chạm 3, 6, 9…: giáng thêm một tia sét bằng 60% sức đánh"},
  ring:{n:"Nhẫn chí mạng",jp:"会心の指輪",price:700,r:1,d:"+12% tỉ lệ chí mạng"},
  neko:{n:"Mèo thần tài",jp:"招き猫",price:900,r:1,d:"+30% xu thưởng sau trận"},
  life:{n:"Ngọc hồi sinh",jp:"命の玉",price:1200,r:2,d:"Mỗi câu đúng hồi 3% máu"},
  quick:{n:"Ấn học giả",jp:"学者の印",price:1500,r:2,em:"📜",d:"Trả lời nhanh (trong 40% thời gian): thêm 1 ⚡"},
  phoenix:{n:"Lông phượng hoàng",jp:"鳳凰の羽",price:2500,r:3,d:"Gục lần đầu trong trận thì hồi sinh 50% máu"},
  oni:{n:"Mặt nạ Oni",jp:"鬼の面",price:3000,r:3,em:"👹",d:"Khi máu dưới 35%: sát thương ×1.5"},
  eye:{n:"Mắt rồng",jp:"龍の目",price:4000,r:3,d:"Vào trận với +3 ⚡; sai 1 câu không mất combo (1 lần/trận)"}
};
const RAR=["Thường","Hiếm","Quý","Huyền thoại"];
const SKILL={
  smash:{n:"Đòn mạnh",jp:"強撃",e:2,price:0,d:"Sát thương ×2.5",ic:"sword"},
  heal:{n:"Hồi phục",jp:"回復",e:2,price:0,d:"Hồi 30% máu",ic:"heart"},
  guard:{n:"Thánh khiên",jp:"聖盾",e:3,price:300,d:"Chặn hoàn toàn 2 đòn tiếp theo",ic:"shield"},
  fireball:{n:"Hỏa cầu",jp:"火球",e:4,price:600,el:"fire",d:"×4 hệ Hỏa + bỏng 3 lượt",ic:"fire"},
  thunder:{n:"Lôi kích",jp:"雷撃",e:4,price:900,el:"elec",d:"×3 hệ Lôi + quái choáng 1 lượt",ic:"bolt"},
  drain:{n:"Hút máu",jp:"吸血",e:3,price:1200,d:"×2, hồi máu bằng 60% sát thương",ic:"heart"},
  freeze:{n:"Ngưng thời gian",jp:"時止め",e:3,price:1500,d:"Tắt đồng hồ 3 câu, bỏ 2 đáp án sai",ic:"ask"},
  ult:{n:"Tuyệt kỹ",jp:"必殺技",e:8,price:2500,d:"×7 sát thương, hoạt ảnh riêng từng nhân vật",ic:"skull"}
};
const ITEM={
  pot:{n:"Bình máu",jp:"回復薬",price:25,d:"Hồi 40% máu",em:"🧪"},
  ful:{n:"Tiên dược",jp:"万能薬",price:70,d:"Hồi đầy máu, xoá trạng thái xấu",em:"⚗️"},
  doll:{n:"Búp bê thế mạng",jp:"身代わり人形",price:90,d:"Tự dùng khi gục: hồi sinh 50% máu",em:"🎎"},
  fifty:{n:"Cuộn gợi ý",jp:"知恵の巻物",price:30,d:"Bỏ 2 đáp án sai",em:"📜"},
  rage:{n:"Thuốc cuồng nộ",jp:"激怒の薬",price:40,d:"×2 công trong 3 câu, mỗi câu mất 4% máu",em:"🔥"},
  iron:{n:"Thuốc da sắt",jp:"鉄皮の薬",price:40,d:"Nhận ½ sát thương trong 3 câu",em:"🛡️"},
  haste:{n:"Thuốc thần tốc",jp:"迅速の薬",price:30,d:"+6 giây mỗi câu trong 4 câu, công ×0.8",em:"💨"},
  weak:{n:"Bột suy yếu",jp:"弱体の粉",price:40,d:"Quái giảm ½ sức đánh trong 3 câu",em:"🌫️"},
  book:{n:"Sách kinh nghiệm",jp:"経験の書",price:120,d:"+150 XP cho nhân vật (dùng ngoài trận)",em:"📘"}
};
const PERS={brave:{n:"Dũng cảm",atk:1.15,cd:4},timid:{n:"Nhút nhát",atk:.9,cd:3},sturdy:{n:"Cứng cáp",atk:1,cd:4,hp:1},swift:{n:"Nhanh nhẹn",atk:1,cd:3},calm:{n:"Điềm tĩnh",atk:.95,cd:4,heal:1},fierce:{n:"Hung dữ",atk:1.25,cd:5}};
const PET_SP={fire:"Phun lửa ×3",water:"Sóng nước ×2.4 + hồi 6% máu",plant:"Hồi 12% máu cho bạn",elec:"Sấm sét ×2 + choáng",earth:"Dựng khiên chặn 1 đòn",air:"Gió xoáy ×1.8 + 1 ⚡"};
V.G1={CLS,WT,CHARM,SKILL,ITEM,PERS};

const xpNeed=lv=>Math.round(24*Math.pow(lv,1.45));
function stats(){ const g=M(), c=CLS[g.cls]||CLS.knight; const we=g.own.w[g.eq.w]||0, ae=g.own.a[g.eq.a]||0;
  const max=Math.round((90+14*(g.lv-1))*c.hp+WT.hp[g.eq.a]*(1+.1*ae)); const atk=Math.round((10+2.4*(g.lv-1))*c.atk+WT.atk[g.eq.w]*(1+.1*we)); const def=Math.round(c.def+WT.def[g.eq.a]*(1+.1*ae));
  return {max,atk,def,crit:.06+(c.crit||0)+(g.eq.c==="ring"?.12:0),fast:c.fast||1.25,el:g.el||(A.HERO[g.cls]||A.HERO.knight).el} }
V.stats=stats;
function gainXP(n){ const g=M(); n=Math.round(n); g.xp+=n; let up=0; while(g.xp>=xpNeed(g.lv)&&g.lv<99){ g.xp-=xpNeed(g.lv); g.lv++; up++ } return up }
function heroSVG(o){ const g=M(); return A.hero(g.cls||"knight",Object.assign({wt:g.eq.w,at:g.eq.a,el:stats().el},o||{})) }
function regionOpen(r){ return r===0||(M().st[(r-1)+"-5"]||0)>0 }
function stageOpen(r,s){ return regionOpen(r)&&(s===0||(M().st[r+"-"+(s-1)]||0)>0) }
function stageCfg(r,s){ const R=REG[r]; const L0=R.L[0], L1=R.L[1];
  if(s===5) return {boss:true,waves:[{sp:R.boss,L:L1+2,kind:"boss"}]};
  const L=Math.round(L0+(L1-L0)*s/5); const n=s<2?2:3; const waves=[];
  for(let i=0;i<n;i++) waves.push({sp:R.mons[(s+i)%3],L:L+(i===n-1&&s>=3?1:0),kind:(s===4&&i===n-1)?"elite":"n"});
  return {waves} }
/* v19: sức quái tăng theo 0.4 × cấp hiển thị (trước là 1.0) để khớp tốc độ lên cấp của nhân vật; boss máu dày hơn nhưng đánh nhẹ hơn */
function monStats(w){ const Le=1+(w.L-1)*.4; const k=w.kind==="boss"?4.6:w.kind==="elite"?1.7:1; const df=(BT&&BT.mode==="arena")?null:safe(()=>window.V20ADV&&V20ADV.diff(),null); return {max:Math.round((26+10*Le)*k*(df?df.hp:1)),atk:Math.round((6+3*Le)*(w.kind==="boss"?1.15:w.kind==="elite"?1.1:1)*(df?df.atk:1))} }
V.monStats=monStats;

/* ---------- chọn nhân vật ---------- */
SCREENS.pickcls=function(m){ title("Chọn nhân vật"); const g=M();
  m.innerHTML=`<div class="v18-wrap"><h2 class="v18-h2">Chọn nhân vật của bạn</h2><p class="v18-lead">Đổi lúc nào cũng được ở tab Nhân vật; cấp độ, trang bị và kỹ năng giữ nguyên.</p>
  <div class="v18-cls">${Object.entries(A.HERO).map(([k,h])=>`<button type="button" class="v18-clsc ${g.cls===k?"on":""}" data-v18="cls" data-k="${k}">${A.hero(k,{wt:0,at:0,el:h.el})}<b>${h.n} <span class="jp">${h.jp}</span></b>${A.elBadge(h.el)}<small>${h.d}</small></button>`).join("")}</div></div>` };
ACT.cls=b=>{ const g=M(); const first=!g.cls; g.cls=b.dataset.k; if(!g.el||first) g.el=A.HERO[g.cls].el; g.els[g.el]=1; dirty(); SFX.ok(); if(first){ show("g1"); toast("Bắt đầu ở Rừng Khởi Đầu! Bấm vào chặng 1") } else show("g1","hero") };

/* ---------- màn Game 1 với các tab ---------- */
const TABS=[["map","Bản đồ"],["tower","Tháp"],["arena","Đấu trường"],["shop","Cửa hàng"],["team","Đồng đội"],["hero","Nhân vật"]];
/* v19: các tab mở dần theo tiến độ, mỗi lần mở kèm một dòng giải thích */
const TABREQ={shop:["0-0","Thắng chặng 1-1 để mở Cửa hàng","Cửa hàng","Xu kiếm được khi học trong sổ đổi được vũ khí, giáp, kỹ năng và bùa. Nên mua vũ khí bậc 1 trước: đánh mạnh hơn rõ rệt."],
  team:["0-1","Thắng chặng 1-2 để mở Đồng đội","Đồng đội","Thắng trận thì thu phục được một quái vừa hạ. Đồng đội đánh thêm một đòn sau mỗi câu bạn trả lời đúng."],
  hero:["0-2","Thắng chặng 1-3 để mở Nhân vật","Nhân vật và hệ","Đổi nhân vật và hệ ở đây. Đánh bằng hệ khắc chế quái thì gây ×1.5. Mỗi lần hạ boss mở thêm một hệ."],
  tower:["0-5","Hạ boss vùng 1 để mở Tháp","Tháp vô tận","Leo liên tục, mỗi tầng chỉ hồi 15% máu. Rút lui lúc nào cũng giữ được phần thưởng."],
  arena:["1-5","Hạ boss vùng 2 để mở Đấu trường","Đấu trường","Đấu tay đôi với một đối thủ: ai trả lời đúng trước thì được đánh."]};
function tabOpen(k){ const q=TABREQ[k]; return !q||(M().st[q[0]]>0) }
function introTabs(){ const g=M(); if(!g.seen){ g.seen={}; if(Object.keys(g.st||{}).length){ g.seen.intro=1; Object.keys(TABREQ).forEach(k=>{ if(tabOpen(k)) g.seen[k]=1 }); dirty(); return } }
  if(!g.seen.intro){ g.seen.intro=1; dirty(); return sheet(`<div class="v18-sh-top"><div><div class="eyebrow">Cách chơi</div><h3>Ba điều cần biết</h3></div><button type="button" class="v18-x" data-v18x>✕</button></div>
    <p class="small"><b>1.</b> Mỗi câu trả lời đúng là một nhát chém. Sai hoặc hết giờ thì quái đánh lại.</p><p class="small"><b>2.</b> Câu đúng nạp ⚡. Dùng ⚡ để tung kỹ năng hoặc hồi máu ở hàng nút bên dưới.</p><p class="small"><b>3.</b> Đi theo số chặng trên bản đồ: 1 → 5 rồi tới boss. Cửa hàng, đồng đội, tháp… sẽ mở dần khi bạn thắng các chặng đầu.</p>
    <button type="button" class="v18-go" data-v18x>Vào bản đồ</button>`) }
  const k=Object.keys(TABREQ).find(k=>tabOpen(k)&&!g.seen[k]); if(k){ g.seen[k]=1; dirty(); const q=TABREQ[k]; sheet(`<div class="v18-sh-top"><div><div class="eyebrow">Mở khoá mới</div><h3>${q[2]}</h3></div><button type="button" class="v18-x" data-v18x>✕</button></div><p class="small">${q[3]}</p><button type="button" class="v18-go" data-v18="tab" data-k="${k}" data-v18x>Xem ${q[2]}</button>`) } }
SCREENS.g1=function(m,tab){ if(tab) UI.tab=tab; const g=M(); if(!g.cls) return show("pickcls"); if(!tabOpen(UI.tab)) UI.tab="map"; title(`<span class="jp">言葉の冒険</span> Phiêu lưu`);
  const s=stats();
  m.innerHTML=`<div class="v18-g1"><div class="v18-bar"><div class="v18-me">${heroSVG()}<div><b>${esc((A.HERO[g.cls]||{}).n||"")} · Lv ${g.lv}</b><div class="v18-xp"><i style="width:${Math.round(100*g.xp/xpNeed(g.lv))}%"></i></div><small>❤ ${s.max} · ⚔ ${s.atk} · 🛡 ${s.def} · ${A.elBadge(s.el,16)} · ⚡ dự trữ ${g.en||0}</small></div></div></div>
  <div class="v18-tabs" role="tablist">${TABS.map(([k,l])=>`<button type="button" role="tab" aria-selected="${UI.tab===k}" data-v18="tab" data-k="${k}" class="${tabOpen(k)?"":"lock"}">${tabOpen(k)?l:"🔒 "+l}</button>`).join("")}</div><div id="v18tab"></div></div>`;
  const t=$("#v18tab",m); ({map:tabMap,tower:tabTower,arena:tabArena,shop:tabShop,team:tabTeam,hero:tabHero})[UI.tab](t); try{ introTabs() }catch(e){ console.error("[v18]",e) } };
ACT.tab=b=>{ const k=b.dataset.k; if(!tabOpen(k)) return toast(TABREQ[k][1]); UI.tab=k; show("g1") };
ACT.flip=()=>{ const B=BT; if(B&&B.live&&!B.lock&&B.q&&B.q.kind==="recall"){ B.flip=true; drawCard() } };
ACT.recall=b=>answer(b.dataset.k==="1"?"ok":"no");

/* ---------- BẢN ĐỒ ---------- */
const NODE_X=[70,170,290,330,220,120];
function nodePos(r,s){ const H=260, y0=A.MAP_H-r*H; const ys=[226,190,160,118,84,40]; const x=r%2?400-NODE_X[s]:NODE_X[s]; return {x,y:y0-H+ys[s]+ (s===5?-4:0)} }
function tabMap(t){ const g=M();
  let cur=null; for(let r=0;r<REG.length&&!cur;r++) for(let s=0;s<6;s++){ if(stageOpen(r,s)&&!(g.st[r+"-"+s]>0)){ cur=[r,s]; break } }
  const regs=REG.map((R,r)=>({locked:!regionOpen(r)}));
  let nodes="", path="";
  REG.forEach((R,r)=>{ for(let s=0;s<6;s++){ const p=nodePos(r,s); const st=g.st[r+"-"+s]||0, open=stageOpen(r,s), isCur=cur&&cur[0]===r&&cur[1]===s;
    nodes+=`<button type="button" class="v18-node ${s===5?"boss":""} ${open?"":"lock"} ${st?"done":""} ${isCur?"cur":""}" style="left:${(p.x/4).toFixed(2)}%;top:${(p.y/A.MAP_H*100).toFixed(3)}%" data-v18="stage" data-r="${r}" data-s="${s}" aria-label="Chặng ${r+1}-${s+1}">${s===5?A.ic.skull:`<span>${s+1}</span>`}${st?`<i class="v18-stars">${"★".repeat(st)}${"☆".repeat(3-st)}</i>`:""}</button>`;
    const q=s<5?nodePos(r,s+1):(r<REG.length-1?nodePos(r+1,0):null); if(q) path+=`<path d="M${p.x},${p.y} Q${(p.x+q.x)/2+((s+r)%2?24:-24)},${(p.y+q.y)/2} ${q.x},${q.y}" class="${stageOpen(r,s)&&g.st[r+"-"+s]?"on":""}"/>` }
    const ly=A.MAP_H-r*260-62; nodes+=`<div class="v18-rlab ${r%2?"l":"r"} ${regionOpen(r)?"":"lock"}" style="top:${(ly/A.MAP_H*100).toFixed(3)}%"><span class="jp">${R.jp}</span> ${R.n}${regionOpen(r)?"":" 🔒"}<small>${R.d}</small></div>` });
  t.innerHTML=`<div class="v18-map" id="v18map"><div class="v18-mapin">${A.mapSVG(regs)}<svg class="v18-mappath" viewBox="0 0 400 ${A.MAP_H}" preserveAspectRatio="xMidYMin meet">${path}</svg>${nodes}<div class="v18-mehere" id="v18mehere">${heroSVG()}</div></div></div>`;
  const tgt=cur?nodePos(cur[0],cur[1]):nodePos(0,0); const me=$("#v18mehere",t); if(me){ me.style.left=(tgt.x/4)+"%"; me.style.top=(tgt.y/A.MAP_H*100)+"%" }
  requestAnimationFrame(()=>{ const mp=$("#v18main"); const n=$(".v18-node.cur",t)||$(".v18-node",t); if(mp&&n){ const r=n.getBoundingClientRect(), mr=mp.getBoundingClientRect(); mp.scrollTop+=r.top-mr.top-mr.height*0.55 } }) }
ACT.stage=b=>{ const r=+b.dataset.r, s=+b.dataset.s; if(!stageOpen(r,s)) return toast(regionOpen(r)?"Qua chặng trước để mở chặng này":"Hạ boss vùng trước để mở vùng này"); stageSheet(r,s) };
function sheet(html){ const old=$("#v18sheet"); if(old) old.remove(); const d=document.createElement("div"); d.id="v18sheet"; d.className="v18-sheetbg"; d.innerHTML=`<div class="v18-sheet">${html}</div>`; d.addEventListener("click",e=>{ if(e.target===d||e.target.closest("[data-v18x]")) setTimeout(()=>d.remove(),0) }); root().appendChild(d); return d }
V.sheet=sheet;
function stageSheet(r,s){ const R=REG[r], cfg=stageCfg(r,s), g=M(), st=g.st[r+"-"+s]||0, s0=stats();
  const els=[...new Set(cfg.waves.map(w=>A.SP[w.sp].el))]; const good=Object.keys(A.EL).filter(e=>els.some(x=>A.mult(e,x)>1));
  sheet(`<div class="v18-sh-top"><div><div class="eyebrow jp">${R.jp}</div><h3>${R.n} · ${cfg.boss?"Boss":"Chặng "+(r+1)+"-"+(s+1)}</h3></div><button type="button" class="v18-x" data-v18x>✕</button></div>
    <div class="v18-prev">${cfg.waves.map(w=>{ const sp=A.SP[w.sp], ms=monStats(w); return `<div class="v18-pm ${w.kind}">${A.mon(w.sp,{elite:w.kind==="elite"})}<b>${sp.n}</b><small>Lv ${w.L} · ❤ ${ms.max} ${A.elBadge(sp.el,16)}</small></div>` }).join("")}</div>
    <p class="small">Dạng câu: <b>${R.d}</b> · ${M().opt.timer?`${R.t} giây mỗi câu`:"không tính giờ"}.</p>
    <p class="small">Hệ của bạn: ${A.elBadge(s0.el,18)} · ${good.length?`Nên dùng: ${good.map(e=>A.elBadge(e,18)).join(" ")} (gây ×1.5)`:""} <button type="button" class="v18-link" data-v18="tab" data-k="hero" data-v18x>đổi hệ</button></p>
    <p class="small">${st?`Đã đạt ${"★".repeat(st)}${"☆".repeat(3-st)}. `:""}★ thắng · ★★ đúng ≥80% · ★★★ đúng ≥90% và còn ≥50% máu.${cfg.boss&&!st?" Lần đầu hạ boss: mở vùng mới + mở khoá một hệ mới + thưởng lớn.":""}</p>
    <button type="button" class="v18-go" data-v18="fight" data-r="${r}" data-s="${s}" data-v18x>⚔ Vào trận</button>
    ${st?`<button type="button" class="v18-go dark" data-v18="fight" data-r="${r}" data-s="${s}" data-dark="1" data-v18x>🌑 Tắt đuốc: tự nhớ mọi câu · xu và kinh nghiệm ×1.5</button><p class="small muted" style="margin:6px 0 0">Tắt đuốc thì không có 4 phương án: bạn tự nhớ đáp án, lật thẻ rồi tự chấm. Khó hơn, nhưng là cách nhớ lâu nhất.</p>`:`<p class="small muted" style="margin:6px 0 0">Thắng chặng này một lần sẽ mở chế độ 🌑 Tắt đuốc (tự nhớ, thưởng ×1.5).</p>`}`) }
ACT.fight=b=>{ const r=+b.dataset.r, s=+b.dataset.s; startCamp(r,s,b.dataset.dark==="1") };

/* ================= TRẬN ĐẤU (dùng cho bản đồ, tháp, đấu trường) ================= */
let BT=null;
V.bt=()=>BT;
function stopBattle(lost){ if(!BT) return; clearTimeout(BT.tm); clearTimeout(BT.rt); clearTimeout(BT.nx); BT.live=false; if(lost) BT.dead=true }
function newHero(){ const s=stats(); const g=M(); const en=Math.min(4,g.en||0); g.en=(g.en||0)-en; return Object.assign({hp:s.max},s,{en:en+(g.eq.c==="eye"?3:0)}) }
function petNow(){ const g=M(); const p=g.tm[g.cp]; return p||null }
function petAtk(p){ return Math.round((4+1.6*p.lv)*((PERS[p.pe]||PERS.brave).atk)) }
function startCamp(r,s,dark){ qReady().then(()=>{ const R=REG[r], cfg=stageCfg(r,s); const g=M();
  BT={mode:"camp",r,s,back:"g1",bg:R.k,kinds:R.kinds,src:R.src,t:R.t,waves:cfg.waves,wi:0,boss:!!cfg.boss,hero:newHero(),combo:0,best:0,qn:0,ok:0,ng:0,wrong:[],keys:[],kills:[],buff:{},used:{},xp:0,gold:0,live:true,t0:Date.now(),pet:petNow(),petc:0,lv0:g.lv,stress:0,dark:!!dark};
  spawn(); show("battle") }) }
function startTower(){ qReady().then(()=>{ const g=M(); const kinds=[]; REG.forEach((R,r)=>{ if(regionOpen(r)) R.kinds.forEach(k=>kinds.push([k[0],k[1]])) });
  BT={mode:"tower",back:"g1",bg:"tower",kinds,src:"mix",t:14,floor:1,wi:0,waves:[],hero:newHero(),combo:0,best:0,qn:0,ok:0,ng:0,wrong:[],keys:[],kills:[],buff:{},used:{},xp:0,gold:0,live:true,t0:Date.now(),pet:petNow(),petc:0,lv0:g.lv};
  BT.waves=[towerWave(1)]; spawn(); show("battle") }) }
function towerWave(f){ const regs=REG.filter((R,r)=>regionOpen(r)); const R=pick(regs.length?regs:[REG[0]]); const boss=f%10===0, elite=!boss&&f%5===0; const pool=REG.flatMap((x,r)=>regionOpen(r)?x.mons:[]).concat(["slime","bat"]);
  return {sp:boss?pick(REG.filter((x,r)=>regionOpen(r)).map(x=>x.boss).concat(["kingslime"])):pick(pool),L:2+Math.floor(f*1.6),kind:boss?"boss":elite?"elite":"n",tint:f>20?(f*37)%360:0} }
const RANKS=[{n:"Đồng",c:"#C9853F",p:.6,t:[6.5,9.5],min:0},{n:"Bạc",c:"#AEB8C4",p:.68,t:[5.5,8.5],min:100},{n:"Vàng",c:"#FFC93C",p:.76,t:[4.8,7.5],min:250},{n:"Bạch kim",c:"#5FE0E8",p:.83,t:[4,6.5],min:450},{n:"Kim cương",c:"#7F9CFF",p:.89,t:[3.4,5.6],min:700},{n:"Huyền thoại",c:"#FF5C8A",p:.94,t:[2.8,4.6],min:1000}];
const RIVALS=["Kenji","Yuki","Sakura","Haruto","Ren","Aoi","Daichi","Mei","Sora","Hina","Takumi","Rin"];
function rankOf(p){ let i=0; RANKS.forEach((r,k)=>{ if(p>=r.min) i=k }); return i }
function startArena(){ qReady().then(()=>{ const g=M(); const rk=rankOf(g.ar.pts), R=RANKS[rk]; const cls=pick(Object.keys(A.HERO)); const src=["n5","n4","n3"][[5,4,3].indexOf(g.ar.lv)]||"n3";
  const kinds=src==="n3"?[["mean",3],["word",2],["read",2],["hv",1],["cloze",1]]:[["mean",3],["word",2],["read",2]];
  BT={mode:"arena",back:"g1",bg:"arena",kinds,src,t:12,rk,rival:{n:pick(RIVALS),cls,hp:100,max:100,wt:Math.min(7,rk+1),at:Math.min(7,rk+1),el:A.HERO[cls].el},hero:Object.assign(newHero(),{hp:100,max:100}),combo:0,rcombo:0,best:0,qn:0,ok:0,ng:0,wrong:[],keys:[],kills:[],buff:{},used:{},xp:0,gold:0,live:true,t0:Date.now(),petc:0,lv0:g.lv};
  BT.mon=null; show("battle") }) }
function spawn(){ const w=BT.waves[BT.wi]; const ms=monStats(w); BT.mon={sp:w.sp,L:w.L,kind:w.kind,el:A.SP[w.sp].el,hp:ms.max,max:ms.max,atk:ms.atk,stun:0,burn:0,rage:0,tint:w.tint||0}; safe(()=>window.V20ADV&&V20ADV.onSpawn(BT.mon,BT)) }

/* ---------- vẽ màn trận ---------- */
SCREENS.battle=function(m){ if(!BT){ return show("g1") } const B=BT; const g=M();
  title(B.mode==="arena"?`Đấu trường · <span style="color:${RANKS[B.rk].c}">${RANKS[B.rk].n}</span>`:B.mode==="tower"?`<span class="jp">無限の塔</span> Tháp vô tận`:`${REG[B.r].n} · ${B.boss?"Boss":"Chặng "+(B.r+1)+"-"+(B.s+1)}`);
  const sk=g.bar.filter(k=>g.sk[k]&&SKILL[k]);
  m.innerHTML=`<div class="v18-bt"><div class="v18-scene" id="v18scene">${A.bg(B.bg)}
    <div class="v18-hud l"><div class="v18-nm">${esc(B.mode==="arena"?"Bạn":(A.HERO[g.cls]||{}).n)} <small>Lv ${g.lv}</small> ${A.elBadge(B.hero.el,16)}</div><div class="v18-hp"><i id="v18hhp"></i><b id="v18hhpt"></b></div><div class="v18-en" id="v18en"></div><div class="v18-st" id="v18hst"></div></div>
    <div class="v18-hud r"><div class="v18-nm" id="v18mnm"></div><div class="v18-hp red"><i id="v18mhp"></i><b id="v18mhpt"></b></div><div class="v18-st" id="v18mst"></div>${B.mode==="arena"?`<div class="v18-think" id="v18think"><i></i><small>Đối thủ đang nghĩ…</small></div>`:""}</div>
    <div class="v18-wave" id="v18wave"></div><div class="v18-combo" id="v18combo"></div>
    <div class="v18-f hero" id="v18hero">${heroSVG()}</div>${B.pet?`<div class="v18-f pet" id="v18pet">${A.mon(B.pet.sp)}</div>`:""}
    <div class="v18-f foe" id="v18foe"></div><div class="v18-fx" id="v18fx"></div><div class="v18-banner" id="v18banner"></div></div>
  <div class="v18-card" id="v18card"></div>
  <div class="v18-acts"><div class="v18-skills">${sk.map(k=>{ const S0=SKILL[k]; return `<button type="button" class="v18-sk" data-v18="skill" data-k="${k}" title="${esc(S0.d)}">${A.ic[S0.ic]||""}<b>${S0.n}</b><small>${S0.e}⚡</small></button>` }).join("")}</div>${B.mode==="tower"?`<button type="button" class="v18-btn2 ghost" data-v18="retreat">Rút lui, giữ thưởng</button>`:""}
    <div class="v18-items" id="v18items"></div></div></div>`;
  drawFoe(); hud(); items(); nextQ() };
function drawFoe(){ const B=BT, f=$("#v18foe"); if(!f) return; if(B.mode==="arena"){ f.className="v18-f foe rival"; f.innerHTML=A.hero(B.rival.cls,{wt:B.rival.wt,at:B.rival.at,el:B.rival.el,dark:1}); return }
  const mo=B.mon; f.className="v18-f foe "+(mo.kind==="boss"?"boss":"")+" enter"; f.innerHTML=A.mon(mo.sp,{elite:mo.kind==="elite",tint:mo.tint}); setTimeout(()=>f.classList.remove("enter"),500) }
/* v19c: thanh Căng thẳng kiểu Darkest Dungeon — sai và hết giờ làm căng thẳng tăng, đúng thì giảm; chạm 100 thì Hoảng loạn (hoặc 25% Kiên định) */
function stressAdd(n){ const B=BT; if(!B||B.mode==="arena") return; const was=B.stress||0; B.stress=clamp(was+n,0,100);
  if(was<100&&B.stress>=100&&!B.resolve){ if(Math.random()<.25){ B.stress=40; B.buff.rage=Math.max(B.buff.rage||0,2); healHero(B.hero.max*.2,true); banner('<span class="jp">覚醒!</span> Kiên định: hồi 20% máu, 2 đòn tới ×2',"gold") } else { B.resolve="panic"; banner('<span class="jp">動揺…</span> Hoảng loạn: sát thương −30% tới khi căng thẳng xuống dưới 60') } }
  if(B.resolve==="panic"&&B.stress<60){ B.resolve=null; toastFx("Đã bình tĩnh lại") } }
function stressHud(){ const B=BT; if(!B||B.mode==="arena") return; const en=$("#v18en"); if(!en) return; let el=$("#v18stress"); if(!el){ el=document.createElement("div"); el.id="v18stress"; en.after(el) }
  const v=Math.round(B.stress||0); el.className="v18-stress"+(B.resolve==="panic"?" panic":v>=70?" hi":""); el.innerHTML=`<span>${B.resolve==="panic"?"Hoảng loạn":"Căng thẳng"}</span><i><u style="width:${v}%"></u></i><b>${v}</b>` }
function hud(){ const B=BT; if(!B) return; setTimeout(stressHud,0); const h=B.hero; const set=(id,p,t)=>{ const a=$("#"+id), b=$("#"+id+"t"); if(a) a.style.width=clamp(p,0,100)+"%"; if(b) b.textContent=t };
  set("v18hhp",100*h.hp/h.max,`${Math.max(0,Math.round(h.hp))}/${h.max}`);
  const en=$("#v18en"); if(en) en.innerHTML=Array.from({length:10},(_,i)=>`<i class="${i<h.en?"on":""}"></i>`).join("")+`<small>${h.en}⚡</small>`;
  const he=$("#v18hero"); if(he) he.classList.toggle("shielded",!!B.buff.shield); const hs=$("#v18hst"); if(hs) hs.innerHTML=[B.buff.shield?`<span>🛡×${B.buff.shield}</span>`:"",B.buff.rage?`<span>🔥${B.buff.rage}</span>`:"",B.buff.iron?`<span>🛡️${B.buff.iron}</span>`:"",B.buff.haste?`<span>💨${B.buff.haste}</span>`:"",B.buff.freeze?`<span>⏸${B.buff.freeze}</span>`:""].join("");
  if(!$("#v18mnm")) return;
  if(B.mode==="arena"){ const r=B.rival; $("#v18mnm").innerHTML=`${esc(r.n)} <small>${RANKS[B.rk].n}</small> ${A.elBadge(r.el,16)}`; set("v18mhp",100*r.hp/r.max,`${Math.max(0,Math.round(r.hp))}/${r.max}`) }
  else { const mo=B.mon, sp=A.SP[mo.sp]; $("#v18mnm").innerHTML=`${mo.kind==="elite"?"✦ ":""}${esc(sp.n)} <small>Lv ${mo.L}</small> ${A.elBadge(mo.el,16)}`; set("v18mhp",100*mo.hp/mo.max,`${Math.max(0,Math.round(mo.hp))}/${mo.max}`);
    const ms=$("#v18mst"); if(ms) ms.innerHTML=[mo.burn?`<span>🔥${mo.burn}</span>`:"",mo.stun?`<span>💫</span>`:"",B.buff.weak?`<span>🌫️${B.buff.weak}</span>`:"",mo.rage?`<span class="bad">怒</span>`:""].join("") }
  const w=$("#v18wave"); if(w) w.textContent=B.mode==="tower"?`Tầng ${B.floor}`:B.mode==="arena"?`Đấu tay đôi`:B.boss?"BOSS":`Đợt ${B.wi+1}/${B.waves.length}`;
  const c=$("#v18combo"); if(c){ c.innerHTML=B.combo>=2?`<b>${B.combo}</b><span class="jp">コンボ</span>`:""; c.classList.toggle("hot",B.combo>=5) }
  $$(".v18-sk[data-k]").forEach(b=>{ const S0=SKILL[b.dataset.k]; b.disabled=!B.live||h.en<S0.e||B.lock; b.classList.toggle("ready",h.en>=S0.e) }) }
function items(){ const B=BT, g=M(), box=$("#v18items"); if(!box) return; const list=Object.keys(ITEM).filter(k=>k!=="book"&&(g.inv[k]||0)>0);
  box.innerHTML=list.length?list.map(k=>`<button type="button" class="v18-it" data-v18="item" data-k="${k}" title="${esc(ITEM[k].n+": "+ITEM[k].d)}"><span>${ITEM[k].em}</span><b>${g.inv[k]}</b></button>`).join(""):`<small class="muted">Chưa có vật phẩm · mua ở Cửa hàng</small>` }

/* ---------- câu hỏi ---------- */
function qKinds(){ const B=BT; if(B.mode!=="camp"||!B.boss) return B.kinds; const mo=B.mon; if(mo&&mo.rage&&B.qn%3===2&&(PL.sen||[]).length) return ["order"]; return B.kinds }
function qSrc(){ const B=BT; if(B.src!=="mix") return B.src; const opn=REG.map((R,r)=>regionOpen(r)?R.src:null).filter(Boolean); return pick(opn.length?opn:["n5"]) }
function qTime(q){ const B=BT, g=M(); if(!g.opt.timer&&B.mode!=="arena") return 0; let t=B.mode==="tower"?Math.max(9,14-Math.floor(B.floor/10)):B.t; t+=(q.extra||0); if(g.eq.c==="hour") t+=3; if(B.buff.haste) t+=6; return t }
function nextQ(){ const B=BT; if(!B||!B.live) return; B.lock=false; B.pick=null; B.qn++; B.ord=[]; B.waiting=false;
  let q=null; for(let i=0;i<6&&!q;i++) q=makeQAny(qKinds(),qSrc()); B.q=q; if(!q){ $("#v18card").innerHTML=`<div class="v18-err">Chưa nạp được dữ liệu câu hỏi. Kiểm tra data/kx-data.js.</div>`; return }
  B.flip=false; if(B.mode==="camp"&&(B.dark||(B.mon&&B.mon.kind==="boss"&&B.mon.hp<=B.mon.max*.3))&&q.kind!=="order"&&!q.auto&&q.opts&&q.opts[q.ans]!=null){ q.rk=q.kind; q.kind="recall"; q.label=B.dark?"Đuốc tắt · tự nhớ":"Đòn kết liễu · tự nhớ" }
  q.t=q.kind==="recall"?0:qTime(q); q.start=Date.now(); B.fifty=null;
  drawCard(); hud();
  if(q.auto) setTimeout(()=>sayJP(q.say),250);
  if(q.t&&!B.buff.freeze) startTimer(q.t); else { const tb=$("#v18tbar"); if(tb) tb.classList.add("off") }
  if(B.mode==="arena") rivalThink() }
function drawCard(){ const B=BT, q=B.q, c=$("#v18card"); if(!c) return;
  let body;
  if(q.kind==="order"){ B.ord=B.ord||[]; body=`<div class="v18-ordline" id="v18ordline">${B.ord.map((i,k)=>`<button type="button" class="v18-chunk on" data-v18="ordundo" data-k="${k}">${q.chunks[i]}</button>`).join("")||'<span class="muted small">Bấm các cụm theo đúng thứ tự</span>'}</div><div class="v18-ordpool">${q.order.filter(i=>!B.ord.includes(i)).map((i,k)=>`<button type="button" class="v18-chunk" data-v18="ord" data-i="${i}"><span class="bub">${k+1}</span>${q.chunks[i]}</button>`).join("")}</div>` }
  else if(q.kind==="recall") body=B.flip?`<div class="v18-recall"><div class="v18-rans">${q.opts[q.ans]}</div><p class="small muted">Bạn đã nhớ ra đúng đáp án này chưa? Chấm thật lòng.</p><div class="v18-opts"><button type="button" class="v18-opt" data-v18="recall" data-k="0"><span class="tx">Chưa nhớ</span></button><button type="button" class="v18-opt ok" data-v18="recall" data-k="1"><span class="tx">Nhớ đúng</span></button></div></div>`:`<div class="v18-recall"><p class="small muted">${B.dark?"Đuốc tắt: không có phương án.":"Boss sắp gục. Lần này không có phương án:"} Tự nhớ đáp án trong đầu rồi mới lật.</p><button type="button" class="v18-go" data-v18="flip">Lật đáp án</button></div>`;
  else body=`<div class="v18-opts">${q.opts.map((o,k)=>`<button type="button" class="v18-opt" data-v18="ans" data-k="${k}" ${B.fifty&&B.fifty.includes(k)?"disabled":""}><span class="bub">${k+1}</span><span class="tx">${o}</span></button>`).join("")}</div>`;
  c.innerHTML=`<div class="v18-cardhd"><span>${esc(q.label)}</span><span>Câu ${B.qn}</span></div><div class="v18-prompt">${q.prompt}</div>${body}<div class="v18-tbar" id="v18tbar"><i></i></div><div class="v18-fb" id="v18fb"></div>` }
function startTimer(sec){ const B=BT; const bar=$("#v18tbar i"); if(bar){ bar.style.transition="none"; bar.style.width="100%"; void bar.offsetWidth; bar.style.transition=`width ${sec}s linear`; bar.style.width="0%" }
  clearTimeout(B.tm); B.tm=setTimeout(()=>{ if(BT===B&&B.live&&!B.lock) answer(-1) },sec*1000) }
function stopTimer(){ const B=BT; clearTimeout(B.tm); clearTimeout(B.rt); const bar=$("#v18tbar i"); if(bar){ const w=getComputedStyle(bar).width; bar.style.transition="none"; bar.style.width=w } const th=$("#v18think i"); if(th){ const w=getComputedStyle(th).width; th.style.transition="none"; th.style.width=w } }
ACT.ans=b=>{ if(!BT||BT.lock) return; answer(+b.dataset.k) };
ACT.ord=b=>{ const B=BT; if(!B||B.lock) return; B.ord.push(+b.dataset.i); SFX.card(); drawCardKeepTimer(); if(B.ord.length===B.q.chunks.length){ const ok=B.ord.every((v,i)=>v===i); answer(ok?"ok":"ng") } };
ACT.ordundo=b=>{ const B=BT; if(!B||B.lock) return; B.ord.splice(+b.dataset.k,1); drawCardKeepTimer() };
function drawCardKeepTimer(){ const B=BT; const bar=$("#v18tbar i"); const w=bar?bar.style.width:""; const left=B.q.t?Math.max(0,B.q.t-(Date.now()-B.q.start)/1000):0; drawCard(); if(B.q.t&&!B.buff.freeze&&left>0){ const nb=$("#v18tbar i"); if(nb){ nb.style.transition="none"; nb.style.width=(100*left/B.q.t)+"%"; void nb.offsetWidth; nb.style.transition=`width ${left}s linear`; nb.style.width="0%" } } else { const tb=$("#v18tbar"); if(tb&&!B.q.t) tb.classList.add("off") } }

/* ---------- trả lời ---------- */
function answer(k){ const B=BT; if(!B||!B.live||B.lock) return; if(B.q&&B.q.kind==="recall"&&k!=="ok"&&k!=="no") return; B.lock=true; stopTimer(); const q=B.q; const g=M();
  const ok=(q.kind==="order"||q.kind==="recall")?k==="ok":k===q.ans; const fast=ok&&q.t&&(Date.now()-q.start)/1000<=q.t*0.4;
  if(q.kind==="recall") $$(".v18-opt").forEach(el=>{ el.disabled=true }); else if(q.kind!=="order") $$(".v18-opt").forEach((el,i)=>{ el.disabled=true; if(i===q.ans) el.classList.add("right"); else if(i===k) el.classList.add("wrong") });
  else { const line=$("#v18ordline"); if(line) line.classList.add(ok?"right":"wrong") }
  gradeQ(q.kind==="recall"?Object.assign({},q,{kind:q.rk}):q,ok); B.keys.push(q.key);
  if(ok){ stressAdd(fast?-9:-6); B.ok++; B.combo++; B.best=Math.max(B.best,B.combo); SFX.ok(); const h=B.hero; const add=1+(B.combo%5===0?1:0)+(g.cls==="mage"&&Math.random()<.5?1:0); h.en=Math.min(10,h.en+add);
    if(g.eq.c==="quick"&&fast){ h.en=Math.min(10,h.en+1); toastFx("📜 Ấn học giả: +1 ⚡") }
    if(g.eq.c==="thunder"&&B.combo%3===0&&B.mode!=="arena"&&B.mon&&B.mon.hp>0){ const td=Math.max(1,Math.round(h.atk*.6)); B.mon.hp-=td; toastFx("🖌️ Bút sấm!"); safe(()=>{ SFX.crit(); flashScene&&flashScene() }); dmgNum("foe","⚡"+td,"crit") }
    safe(()=>V13.onAnswer({ok:true,combo:B.combo,mood:fast?"proud":"happy"})); if(g.eq.c==="life") healHero(h.max*.03,true);
    B.xp+=4+Math.floor(((B.mon&&B.mon.L)||5)/3); if(M().opt.voice&&q.say&&!q.auto) sayJP(q.say);
    fb(true,q,fast);
    if(B.mode==="arena") return arenaHit(true,fast);
    heroAttack(q.kind==="recall"&&!B.dark?1.6:1,{fast,after:()=>petAct(()=>afterHit())}) }
  else { stressAdd(k===-1?25:18); B.ng++; if(B.combo&&g.eq.c==="eye"&&!B.used.eye){ B.used.eye=1; toastFx("Mắt rồng giữ combo!") } else B.combo=0; SFX.bad(); if(q.key&&!B.wrong.find(x=>x.key===q.key)) B.wrong.push({key:q.key,info:q.info});
    safe(()=>V13.onAnswer({ok:false,combo:0})); fb(false,q,false,k===-1);
    if(B.mode==="arena") return arenaHit(false);
    if(g.eq.c==="ward"&&!B.used.ward){ B.used.ward=1; banner("🧿 Bùa hộ thân chặn đòn!"); safe(()=>shieldFx($("#v18hero"))); hud(); return waitNext() }
    if(B.mon.stun){ B.mon.stun=0; banner("Quái bị choáng, không đánh được!"); hud(); return waitNext() }
    monAttack(()=>{ if(!B.live) return; waitNext() }) } }
function fb(ok,q,fast,timeout){ const el=$("#v18fb"); if(!el) return; el.className="v18-fb "+(ok?"ok":"ng");
  el.innerHTML=`<div class="v18-fbh">${ok?(fast?"Nhanh! ":"")+"Đúng":timeout?"Hết giờ":"Sai rồi"}</div><div class="v18-fbi">${q.info||""}</div><div class="v18-fbr">${q.say?`<button type="button" class="v18-memo" data-v18="say">🔊</button>`:""}${memoBtn(q.key)}${ok?"":`<button type="button" class="v18-next" data-v18="next">Tiếp (Enter)</button>`}</div>` }
function waitNext(){ const B=BT; B.waiting=true; hud() }
ACT.next=()=>{ const B=BT; if(!B||!B.waiting) return; B.waiting=false; if(B.live) nextQ() };
function afterHit(){ const B=BT; if(!B||!B.live) return; hud(); if(B.mon.hp<=0) return monDie(); B.nx=setTimeout(()=>{ if(BT===B&&B.live) nextQ() },1050) }

/* ---------- hiệu ứng ---------- */
function fxLayer(){ return $("#v18fx") }
function dmgNum(who,txt,cls){ const L=fxLayer(); if(!L) return; const d=document.createElement("div"); d.className="v18-dmg "+(cls||"")+" "+who; d.innerHTML=txt; d.style.left=(who==="foe"?rnd(66,76):rnd(18,28))+"%"; d.style.top=rnd(32,44)+"%"; L.appendChild(d); setTimeout(()=>d.remove(),1100) }
V.dmgNum=dmgNum;
function slash(col){ const L=fxLayer(); if(!L) return; const s=document.createElement("div"); s.className="v18-slash"; s.innerHTML=`<svg viewBox="0 0 100 100"><path d="M15,80 Q50,10 90,30" stroke="${col||"#fff"}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M15,80 Q50,10 90,30" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`; L.appendChild(s); setTimeout(()=>s.remove(),450) }
function proj(cls,from,to,col){ const L=fxLayer(); if(!L) return; const p=document.createElement("div"); p.className="v18-proj "+cls; p.style.setProperty("--x0",from+"%"); p.style.setProperty("--x1",to+"%"); if(col) p.style.setProperty("--c",col); L.appendChild(p); setTimeout(()=>p.remove(),520) }
function shake(){ const s=$("#v18scene"); if(!s) return; s.classList.remove("shake"); void s.offsetWidth; s.classList.add("shake") }
function flash(id,cls){ const e=$("#"+id); if(!e) return; e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); setTimeout(()=>e.classList.remove(cls),520) }
function banner(t,cls){ const b=$("#v18banner"); if(!b) return; b.className="v18-banner show "+(cls||""); b.innerHTML=t; clearTimeout(b._t); b._t=setTimeout(()=>b.classList.remove("show"),1400) }
function toastFx(t){ banner(t,"sm") }
V.fx={dmgNum,slash,proj,shake,flash,banner};

/* ================= HOẠT CẢNH ĐÁNH NHAU (lao tới chém, quái vồ, phép, nổ, tan biến) ================= */
function scn(){ return $("#v18scene") }
function bx(el){ const s=scn(); if(!s||!el||!el.isConnected) return null; const S0=s.getBoundingClientRect(), r=el.getBoundingClientRect(); return {x:r.left-S0.left,y:r.top-S0.top,w:r.width,h:r.height,cx:r.left-S0.left+r.width/2,cy:r.top-S0.top+r.height/2,W:S0.width,H:S0.height} }
function play(el,kf,o){ if(!el||typeof el.animate!=="function") return null; try{ return el.animate(kf,o) }catch(e){ return null } }
function fxAt(cls,x,y,html){ const L=fxLayer(); if(!L) return null; const d=document.createElement("div"); d.className=cls; d.style.left=x+"px"; d.style.top=y+"px"; if(html) d.innerHTML=html; L.appendChild(d); return d }
function sparks(x,y,col,n,dist){ for(let i=0;i<n;i++){ const a=Math.random()*Math.PI*2, r=(dist||60)*rnd(.45,1.15); const d=fxAt("v18-spark",x,y); if(!d) return; d.style.background=i%3?col:"#fff"; const s=rnd(4,10); d.style.width=d.style.height=s+"px"; d.style.boxShadow=`0 0 8px ${col}`;
  play(d,[{transform:"translate(-50%,-50%) scale(1)",opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*r}px),calc(-50% + ${Math.sin(a)*r}px)) scale(.2)`,opacity:0}],{duration:rnd(380,650),easing:"cubic-bezier(.15,.85,.3,1)",fill:"forwards"}); setTimeout(()=>d.remove(),700) } }
function ring(x,y,col,size){ const d=fxAt("v18-ring",x,y); if(!d) return; d.style.borderColor=col; const s=size||90; play(d,[{width:"0px",height:"0px",opacity:1,borderWidth:"12px"},{width:s+"px",height:s+"px",opacity:0,borderWidth:"2px"}],{duration:440,easing:"ease-out",fill:"forwards"}); setTimeout(()=>d.remove(),470) }
function arc(x,y,col,ang,size,flip){ const s=size||150; const d=fxAt("v18-arc",x,y,`<svg viewBox="0 0 100 100"><path d="M8,80 Q44,2 94,28" stroke="${col}" stroke-width="13" fill="none" stroke-linecap="round" opacity=".9"/><path d="M8,80 Q44,2 94,28" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round"/></svg>`); if(!d) return; d.style.width=d.style.height=s+"px"; d.style.transform=`translate(-50%,-50%) rotate(${ang||0}deg) scaleX(${flip?-1:1})`; setTimeout(()=>d.remove(),440) }
function claws(x,y,size){ const d=fxAt("v18-claw",x,y,`<svg viewBox="0 0 100 100"><path d="M18,8 L56,92 M40,4 L78,88 M62,4 L98,76" stroke="#FF3B3B" stroke-width="10" stroke-linecap="round"/><path d="M18,8 L56,92 M40,4 L78,88 M62,4 L98,76" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></svg>`); if(!d) return; const s=size||90; d.style.width=d.style.height=s+"px"; setTimeout(()=>d.remove(),520) }
function knock(el,dir,big){ play(el,[{transform:"translateX(0)",filter:"brightness(3) saturate(0)"},{transform:`translateX(${dir*(big?34:16)}px) rotate(${dir*(big?9:4)}deg)`,filter:"brightness(1.5)",offset:.22},{transform:`translateX(${dir*(big?12:6)}px)`,filter:"none",offset:.55},{transform:"translateX(0)",filter:"none"}],{duration:big?560:400,easing:"ease-out"}) }
function flashScene(col,op){ const d=fxAt("v18-flashs",0,0); if(!d) return; d.style.background=col||"#fff"; play(d,[{opacity:op||.7},{opacity:0}],{duration:380,fill:"forwards"}); setTimeout(()=>d.remove(),400) }
function zoomAt(x,y){ const s=scn(); if(!s) return; s.style.transformOrigin=`${x}px ${y}px`; play(s,[{transform:"scale(1)"},{transform:"scale(1.07)",offset:.25},{transform:"scale(1)"}],{duration:460,easing:"ease-out"}) }
function boom(x,y,col,big){ ring(x,y,col,big?220:140); setTimeout(()=>ring(x,y,"#fff",big?150:90),60); sparks(x,y,col,big?26:16,big?130:85); sparks(x,y,"#FFF3B0",big?10:6,big?80:50); flashScene(col,.35); shake() }
function impact(el,col,o){ o=o||{}; const t=bx(el); if(!t) return; const dir=o.dir||1; const x=t.cx-dir*t.w*.06, y=t.y+t.h*.52;
  if(o.arc!==false){ arc(x,y,col,rnd(-40,20),t.w*(o.big?1.55:1.2),dir<0); if(o.big) setTimeout(()=>arc(x,y,"#fff",rnd(110,160),t.w*1.3,dir<0),70) }
  sparks(x,y,col,o.big?18:11,o.big?95:62); ring(x,y,col,o.big?150:95); knock(el,dir,o.big); if(o.big){ shake(); zoomAt(x,y) } }
/* đánh cận chiến: lấy đà → lao tới → vung vũ khí → bật về. Trả về thời gian (ms); onImpact chạy lúc trúng đòn */
function strike(att,tgt,o,onImpact){ o=o||{}; const a=bx(att), t=bx(tgt); const D=Math.round((o.dur||640)*1.2);
  if(!a||!t){ setTimeout(()=>onImpact&&onImpact(),200); return 400 }
  const dir=t.cx>a.cx?1:-1; const dx=dir>0?(t.x+t.w*.22)-(a.x+a.w*.72):(t.x+t.w*.78)-(a.x+a.w*.28);
  /* v19: lấy đà 0–14%, lao tới 14–34%, áp sát và ra đòn 34–62%, lùi về 62–100% */
  play(att,[{transform:"translate(0,0)"},{transform:`translate(${-dir*18}px,4px) scale(.93,1.07)`,offset:.14,easing:"cubic-bezier(.5,0,.9,.4)"},{transform:`translate(${dx}px,0) scale(1.05,.96)`,offset:.34},{transform:`translate(${dx+dir*7}px,0) scale(1.03,.98)`,offset:.42},{transform:`translate(${dx}px,0) scale(1)`,offset:.62,easing:"ease-out"},{transform:`translate(${dx*.4}px,-14px)`,offset:.84},{transform:"translate(0,0)"}],{duration:D,easing:"linear"});
  const w=att.querySelector(".v18-wpn"); if(w) play(w,[{transform:"rotate(0)"},{transform:"rotate(-85deg)",offset:.3},{transform:"rotate(100deg)",offset:.42},{transform:"rotate(70deg)",offset:.62},{transform:"rotate(0)"}],{duration:D,easing:"linear"});
  else { const body=att.querySelector(".v18-body"); if(body){ body.style.transformBox="fill-box"; body.style.transformOrigin="50% 100%"; play(body,[{transform:"scale(1,1)"},{transform:"scale(1.16,.84)",offset:.14},{transform:"scale(.88,1.14) rotate("+(-dir*8)+"deg)",offset:.36},{transform:"scale(1.1,.9)",offset:.46},{transform:"scale(1,1)",offset:.62},{transform:"scale(1,1)"}],{duration:D,easing:"linear"}) } }
  setTimeout(()=>{ try{ onImpact&&onImpact() }catch(e){ console.error("[v18]",e) } },D*.39); return D }
/* đòn bắn: cung / pháp trượng / phun lửa của quái */
function shoot(att,tgt,o,onImpact){ o=o||{}; const a=bx(att), t=bx(tgt); if(!a||!t){ setTimeout(()=>onImpact&&onImpact(),250); return 450 }
  const dir=t.cx>a.cx?1:-1; const T=o.dur||300;
  play(att,[{transform:"translate(0,0)"},{transform:`translate(${-dir*12}px,-4px) scale(1.04)`,offset:.3},{transform:`translate(${dir*8}px,0)`,offset:.5},{transform:"translate(0,0)"}],{duration:460});
  const w=att.querySelector(".v18-wpn"); if(w) play(w,[{transform:"rotate(0)"},{transform:"rotate(-30deg)",offset:.35},{transform:"rotate(14deg)",offset:.55},{transform:"rotate(0)"}],{duration:460});
  const x0=dir>0?a.x+a.w*.86:a.x+a.w*.14, y0=a.y+a.h*.42, x1=t.cx, y1=t.y+t.h*.5, col=o.col||"#FCC419";
  setTimeout(()=>{ const p=fxAt("v18-shot "+(o.kind||"orb")+(o.big?" big":""),x0,y0); if(!p){ onImpact&&onImpact(); return } p.style.setProperty("--c",col);
    const ang=Math.atan2(y1-y0,x1-x0)*180/Math.PI;
    play(p,[{transform:`translate(-50%,-50%) rotate(${ang}deg) scale(.5)`},{transform:`translate(calc(-50% + ${x1-x0}px),calc(-50% + ${y1-y0}px)) rotate(${ang}deg) scale(1)`}],{duration:T,easing:"ease-in",fill:"forwards"});
    if(o.kind!=="arrow"){ let k=0; const iv=setInterval(()=>{ k++; if(k>7){ clearInterval(iv); return } const f=k/8; sparks(x0+(x1-x0)*f,y0+(y1-y0)*f,col,2,16) },T/8) }
    setTimeout(()=>{ p.remove(); try{ onImpact&&onImpact() }catch(e){ console.error("[v18]",e) } },T) },150);
  return 150+T+160 }
function bolt(tgt){ const t=bx(tgt), L=fxLayer(); if(!t||!L) return; const x=t.cx; const pts=[]; let y=-10, cx=x+rnd(-40,40); while(y<t.y+t.h*.5){ pts.push(cx.toFixed(0)+","+y.toFixed(0)); y+=rnd(16,30); cx=x+rnd(-28,28) } pts.push(x+","+(t.y+t.h*.5));
  const d=document.createElement("div"); d.className="v18-bolt"; d.innerHTML=`<svg width="100%" height="100%"><polyline points="${pts.join(" ")}" stroke="#FFE76A" stroke-width="14" fill="none" stroke-linejoin="round" opacity=".55"/><polyline points="${pts.join(" ")}" stroke="#fff" stroke-width="5" fill="none" stroke-linejoin="round"/></svg>`; L.appendChild(d); flashScene("#FFF8C0",.6); setTimeout(()=>d.remove(),420) }
function splash(txt,col){ const s=scn(); if(!s) return; const d=fxAt("v18-splash",0,0,txt); if(!d) return; d.style.color=col||"#FFC93C"; setTimeout(()=>d.remove(),900) }
function dim(ms){ const d=fxAt("v18-dim",0,0); if(!d) return; play(d,[{opacity:0},{opacity:.6,offset:.15},{opacity:.6,offset:.8},{opacity:0}],{duration:ms||1000,fill:"forwards"}); setTimeout(()=>d.remove(),(ms||1000)+30) }
/* chiêu tuyệt kỹ: màn tối, chữ 必殺, lao tới chém 5 nhát chéo rồi nổ */
function ultimate(att,tgt,col,onImpact){ dim(1300); splash('<span class="jp">必殺</span>',col); const t=bx(tgt);
  setTimeout(()=>{ strike(att,tgt,{dur:900},()=>{ const tt=bx(tgt)||t; if(!tt){ onImpact(); return } const x=tt.cx, y=tt.y+tt.h*.5; [-50,40,-10,70,-80].forEach((a,i)=>setTimeout(()=>{ arc(x+rnd(-14,14),y+rnd(-14,14),i%2?"#fff":col,a,tt.w*1.4,i%2===1); sparks(x,y,col,6,70); SFX.hit() },i*75));
    setTimeout(()=>{ boom(x,y,col,true); knock(tgt,1,true); onImpact() },400) }) },350) }
/* nhảy lên bổ xuống */
function slam(att,tgt,col,onImpact){ const a=bx(att), t=bx(tgt); if(!a||!t){ setTimeout(onImpact,300); return } const dx=(t.x+t.w*.2)-(a.x+a.w*.7);
  play(att,[{transform:"translate(0,0)"},{transform:"translate(-10px,6px) scale(.92,1.08)",offset:.14},{transform:`translate(${dx*.5}px,-90px) rotate(-8deg)`,offset:.38},{transform:`translate(${dx}px,-70px) rotate(14deg)`,offset:.52},{transform:`translate(${dx}px,0) rotate(0)`,offset:.62},{transform:`translate(${dx}px,0)`,offset:.74},{transform:"translate(0,0)"}],{duration:880,easing:"ease-in-out"});
  const w=att.querySelector(".v18-wpn"); if(w) play(w,[{transform:"rotate(0)"},{transform:"rotate(-120deg)",offset:.45},{transform:"rotate(110deg)",offset:.62},{transform:"rotate(0)"}],{duration:880});
  setTimeout(()=>{ const tt=bx(tgt)||t; const gy=tt.y+tt.h*.92; for(let i=0;i<10;i++) sparks(tt.cx+rnd(-tt.w*.5,tt.w*.5),gy,"#C9A27A",2,40); ring(tt.cx,gy,"#E8D9A8",tt.w*1.6); impact(tgt,col,{big:true}); onImpact() },880*.62) }
function healFx(el,col){ const t=bx(el); if(!t) return; for(let i=0;i<12;i++){ const d=fxAt("v18-plus",t.x+rnd(t.w*.1,t.w*.9),t.y+rnd(t.h*.4,t.h*.95),"+"); if(!d) return; d.style.color=col||"#7FE0A0"; play(d,[{transform:"translate(-50%,0) scale(.6)",opacity:0},{opacity:1,offset:.2},{transform:"translate(-50%,-70px) scale(1.2)",opacity:0}],{duration:rnd(700,1100),delay:i*45,fill:"forwards"}); setTimeout(()=>d.remove(),1700) } ring(t.cx,t.y+t.h*.6,col||"#7FE0A0",t.w*1.4) }
function shieldFx(el){ const t=bx(el); if(!t) return; ring(t.cx,t.y+t.h*.55,"#7FD4FF",t.w*1.6); sparks(t.cx,t.y+t.h*.55,"#BFE3FF",10,t.w*.7) }
function drainFx(from,to,cb){ const a=bx(from), b=bx(to); if(!a||!b){ cb&&cb(); return } for(let i=0;i<6;i++){ const d=fxAt("v18-spark",a.cx+rnd(-10,10),a.y+a.h*.5+rnd(-10,10)); if(!d) break; d.style.background="#FF4D6D"; d.style.width=d.style.height="10px"; d.style.boxShadow="0 0 10px #FF4D6D"; play(d,[{transform:"translate(-50%,-50%)"},{transform:`translate(calc(-50% + ${b.cx-a.cx}px),calc(-50% + ${b.y+b.h*.5-a.y-a.h*.5-40}px))`,offset:.6},{transform:`translate(calc(-50% + ${b.cx-a.cx}px),calc(-50% + ${b.y+b.h*.5-a.y-a.h*.5}px))`,opacity:0}],{duration:620,delay:i*60,fill:"forwards",easing:"ease-in-out"}); setTimeout(()=>d.remove(),1100) } setTimeout(()=>cb&&cb(),700) }
function roar(el){ play(el,[{transform:"scale(1)"},{transform:"scale(1.12) translateY(-6px)",offset:.4},{transform:"scale(1)"}],{duration:360}); shake() }
function dieFx(el,col){ const t=bx(el); if(!t) return; const x=t.cx, y=t.y+t.h*.55; sparks(x,y,col,24,110); sparks(x,y,"#fff",10,70); ring(x,y,col,t.w*1.8);
  for(let i=0;i<5;i++){ const c=fxAt("v18-coinfx",x+rnd(-20,20),y); if(!c) break; c.innerHTML=safe(()=>V13ART.coin(18),"🪙"); play(c,[{transform:"translate(-50%,-50%) scale(.5)",opacity:0},{transform:`translate(calc(-50% + ${rnd(-60,60)}px),calc(-50% - ${rnd(50,90)}px)) scale(1)`,opacity:1,offset:.45},{transform:`translate(calc(-50% + ${rnd(-70,70)}px),calc(-50% - ${rnd(10,30)}px)) scale(.9)`,opacity:0}],{duration:900,delay:i*50,fill:"forwards",easing:"ease-out"}); setTimeout(()=>c.remove(),1200) } }
const ANIM={strike,shoot,impact,sparks,ring,arc,claws,knock,boom,bolt,ultimate,slam,healFx,shieldFx,drainFx,roar,dieFx,flashScene,splash,dim,box:bx};
V.anim=ANIM;

function heroAttack(mult,o){ const B=BT, h=B.hero, mo=B.mon, g=M(); o=o||{};
  const el=o.el||h.el; const em=A.mult(el,mo.el); let crit=Math.random()<h.crit+(o.fast&&g.cls==="archer"?.08:0);
  let d=h.atk*mult*(1+.08*Math.min(B.combo,10))*(o.fast?h.fast:1)*(crit?1.8:1)*em*(B.buff.rage?2:1)*(B.buff.haste?.8:1)*(g.eq.c==="oni"&&h.hp<h.max*.35?1.5:1)*(B.resolve==="panic"?.7:1)*rnd(.92,1.08); d=Math.max(1,Math.round(d)); if(g.eq.c==="oni"&&h.hp<h.max*.35) toastFx("👹 Mặt nạ Oni ×1.5");
  const cf=!o.fx&&B.mode!=="arena"&&B.combo>0&&B.combo%5===0&&safe(()=>window.V20ADV.combo[g.cls],null); if(cf) d=Math.round(d*1.5);
  const ranged=g.cls==="archer"||g.cls==="mage"; const col=A.EL[el].c; const H=$("#v18hero"), F=$("#v18foe"); const big=crit||mult>=2.5;
  const hit=(noFx)=>{ if(!BT||BT!==B) return; mo.hp-=d; if(!noFx) impact(F,col,{big,arc:!ranged||o.fx==="slam"}); else knock(F,1,big); crit?SFX.crit():SFX.hit();
    dmgNum("foe",`${crit?'<small class="jp">会心!</small>':""}${d}${em>1?'<small>Hiệu quả!</small>':em<1?'<small>Kém hiệu quả</small>':""}`,crit?"crit":em>1?"eff":"");
    if(B.buff.rage){ h.hp-=h.max*.04; if(h.hp<1) h.hp=1 } tickBuffs(); hud(); if(o.after) o.after() };
  const U=o.fx==="ult"?safe(()=>window.V20ADV.ult[g.cls],null):null;
  if(U) U(H,F,col,()=>hit(true));
  else if(o.fx==="ult") ultimate(H,F,col,()=>hit(true));
  else if(cf) cf(H,F,col,()=>hit(true));
  else if(o.fx==="slam") slam(H,F,col,()=>hit(true));
  else if(o.fx==="bolt"){ shoot(H,F,{kind:"spark",col:"#FFE76A",dur:120},()=>{}); setTimeout(()=>{ bolt(F); const t=bx(F); if(t) boom(t.cx,t.y+t.h*.5,"#FFE76A"); hit(true) },420) }
  else if(o.fx==="fire") shoot(H,F,{kind:"orb",col:"#FF6B3D",big:true,dur:420},()=>{ const t=bx(F); if(t) boom(t.cx,t.y+t.h*.5,"#FF6B3D",true); hit(true) });
  else if(ranged) shoot(H,F,{kind:g.cls==="archer"?"arrow":"orb",col,big},()=>hit());
  else strike(H,F,{dur:big?720:640},()=>hit());
  return d }
function petAct(cb){ const B=BT, p=B.pet; if(!p||B.mon.hp<=0) return cb(); B.petc++; const pr=PERS[p.pe]||PERS.brave; const el=A.SP[p.sp].el; const em=A.mult(el,B.mon.el); const special=B.petc%pr.cd===0;
  const pe=$("#v18pet"), F=$("#v18foe"), col=A.EL[el].c;
  const run=()=>{ if(!BT||BT!==B||!B.live) return; let d=0, txt="";
    if(special){ const h=B.hero;
      if(el==="fire") d=petAtk(p)*3; else if(el==="water"){ d=petAtk(p)*2.4; healHero(h.max*.06) } else if(el==="plant"){ healHero(h.max*.12); healFx($("#v18hero")) } else if(el==="elec"){ d=petAtk(p)*2; B.mon.stun=1; bolt(F) } else if(el==="earth"){ B.buff.shield=(B.buff.shield||0)+1; shieldFx($("#v18hero")) } else if(el==="air"){ d=petAtk(p)*1.8; h.en=Math.min(10,h.en+1) }
      txt=`<small>${esc(A.SP[p.sp].n)}: ${PET_SP[el].split(" ")[0]}</small>`; SFX.skill() } else d=petAtk(p);
    if(d){ d=Math.max(1,Math.round(d*em*rnd(.9,1.1))); B.mon.hp-=d; impact(F,col,{big:special,arc:false}); claws((bx(F)||{cx:0}).cx,(bx(F)||{y:0,h:0}).y+(bx(F)||{h:0}).h*.45,60); dmgNum("foe",`${txt}${d}`,"pet") } else if(txt) dmgNum("hero",txt,"heal");
    hud(); cb() };
  if(special&&(el==="fire"||el==="water")) shoot(pe,F,{kind:"orb",col,big:true,dur:320},run); else if(pe) strike(pe,F,{dur:540},run); else setTimeout(run,200) }
function healHero(n,quiet){ const h=BT.hero; const a=Math.min(h.max-h.hp,Math.round(n)); if(a<=0) return 0; h.hp+=a; if(!quiet){ dmgNum("hero","+"+a,"heal"); SFX.heal() } hud(); return a }
function tickBuffs(){ const b=BT.buff; ["rage","iron","haste","weak","freeze"].forEach(k=>{ if(b[k]>0) b[k]-- }) }
function monAttack(cb){ const B=BT, mo=B.mon, h=B.hero; const F=$("#v18foe"), H=$("#v18hero"); const col=A.EL[mo.el].c; const boss=mo.kind==="boss";
  const land=()=>{ if(!BT||BT!==B) return; const t=bx(H);
    const sm=B.sigMul||1, sp=B.sigPierce; B.sigMul=1; B.sigPierce=0;
    if(B.buff.shield&&!sp){ B.buff.shield--; SFX.block(); shieldFx(H); dmgNum("hero","Chặn!","block"); hud(); return cb&&cb() }
    const em=A.mult(mo.el,h.el); let d=mo.atk*sm*em*(100/(100+h.def))*(B.buff.iron?.5:1)*(B.buff.weak?.5:1)*(mo.rage?1.3:1)*rnd(.9,1.1); d=Math.max(1,Math.round(d));
    h.hp-=d; tickBuffs(); if(t){ claws(t.cx,t.y+t.h*.5,t.w*(boss?1.2:.85)); sparks(t.cx,t.y+t.h*.5,col,boss?14:8,boss?80:55) } knock(H,-1,boss||em>1); shake(); SFX.hurt(); dmgNum("hero",`-${d}${em>1?"<small>Hiệu quả!</small>":""}`,"hurt"); hud();
    if(h.hp<=0) return heroDown(cb); cb&&cb() };
  const go=()=>{ if(!BT||BT!==B) return; const SG=safe(()=>window.V20ADV.monSig(mo,B,F,H,col,land),null); if(SG) return; if((mo.sp==="salamander"||mo.sp==="dragon"||mo.sp==="wisp"||mo.sp==="kitsune"||mo.sp==="ninetail")&&Math.random()<.6) shoot(F,H,{kind:"orb",col,big:boss,dur:360},land); else strike(F,H,{dur:boss?760:620},land) };
  if(boss||mo.rage){ roar(F); setTimeout(go,380) } else go() }
function heroDown(cb){ const B=BT, h=B.hero, g=M();
  if(g.eq.c==="phoenix"&&!B.used.phoenix){ B.used.phoenix=1; h.hp=Math.round(h.max*.5); banner("鳳凰 Phượng hoàng hồi sinh!","gold"); SFX.heal(); hud(); return cb&&cb() }
  if((g.inv.doll||0)>0){ g.inv.doll--; h.hp=Math.round(h.max*.5); banner("Búp bê thế mạng đỡ đòn!","gold"); SFX.heal(); items(); hud(); dirty(); return cb&&cb() }
  h.hp=0; hud(); endBattle(false) }
function monDie(){ const B=BT, mo=B.mon, g=M(); const foe=$("#v18foe"); if(foe){ dieFx(foe,A.SP[mo.sp].p.a); setTimeout(()=>foe.classList.add("die"),120) } banner(`<span class="jp">撃破!</span> Hạ ${esc(A.SP[mo.sp].n)}`,"gold"); SFX.win();
  g.kill[mo.sp]=(g.kill[mo.sp]||0)+1; B.kills.push(mo.sp); B.xp+=(4+mo.L)*(mo.kind==="boss"?5:mo.kind==="elite"?2:1);
  if(B.mode==="tower"){ B.gold+=2+Math.floor(B.floor/4); if(B.floor%10===0){ B.gold+=40+B.floor*2; const it=pick(["pot","fifty","rage","iron","doll"]); g.inv[it]=(g.inv[it]||0)+1; banner(`Rương tầng ${B.floor}: +${ITEM[it].em} ${ITEM[it].n}`,"gold") } }
  B.nx=setTimeout(()=>{ if(BT!==B||!B.live) return;
    if(B.mode==="tower"){ B.floor++; B.waves=[towerWave(B.floor)]; B.wi=0; spawn(); healHero(B.hero.max*.15); drawFoe(); hud(); return nextQ() }
    B.wi++; if(B.wi>=B.waves.length) return endBattle(true);
    spawn(); healHero(B.hero.max*.1); drawFoe(); hud(); if(B.mode==="camp"&&campfire()) return; nextQ() },1200) }
function campfire(){ const B=BT; const list=B.wrong.filter(x=>!x.cf).slice(0,4); if(!list.length) return false; list.forEach(x=>{ x.cf=1 });
  const d=sheet(`<div class="v18-sh-top"><div><div class="eyebrow jp">焚き火</div><h3>Lửa trại: xem lại câu vừa sai</h3></div></div><p class="small">Đọc to ${list.length} mục dưới đây một lần trước khi đánh tiếp. Xem xong: căng thẳng −30, hồi thêm 10% máu.</p><div class="v18-cf">${list.map(x=>`<div class="v18-cfi">${typeof x.info==="string"?x.info:(x.info&&x.info.w?wordInfo(x.info):esc(String(x.key||"")))}</div>`).join("")}</div><button type="button" class="v18-go" data-v18="cfdone" data-v18x>Đã xem lại, đánh tiếp</button>`);
  d.addEventListener("click",e=>{ if(e.target===d) ACT.cfdone() }); return true }
ACT.cfdone=()=>{ const B=BT; if(!B||!B.live||B.cfbusy) return; B.cfbusy=true; setTimeout(()=>{ B.cfbusy=false },600); stressAdd(-30); healHero(B.hero.max*.1); hud(); nextQ() };

/* ---------- kỹ năng & vật phẩm ---------- */
ACT.skill=b=>{ const B=BT; if(!B||!B.live||B.lock||B.waiting) return; const k=b.dataset.k, S0=SKILL[k], h=B.hero, g=M(); if(h.en<S0.e) return; const lvl=g.sk[k]||1, pw=1+.25*(lvl-1);
  if(B.mode==="arena"&&!["heal","guard","smash"].includes(k)) return toast("Ở đấu trường chỉ dùng được Đòn mạnh, Hồi phục, Thánh khiên");
  h.en-=S0.e; SFX.skill(); banner(`<span class="jp">${S0.jp}</span> ${S0.n}`,"sk");
  if(k==="heal"){ healHero(h.max*.3*pw); healFx($("#v18hero")); return hud() }
  if(k==="guard"){ B.buff.shield=(B.buff.shield||0)+2+(lvl>=3?1:0); shieldFx($("#v18hero")); return hud() }
  if(k==="freeze"){ B.buff.freeze=3+lvl-1; stopTimer(); const tb=$("#v18tbar"); if(tb) tb.classList.add("off"); clearTimeout(B.rt); if(B.q&&B.q.kind!=="order"){ B.fifty=shuf([0,1,2,3].filter(i=>i!==B.q.ans)).slice(0,2); B.fifty.forEach(i=>{ const o=$$(".v18-opt")[i]; if(o) o.disabled=true }) } return hud() }
  if(B.mode==="arena"){ const d=Math.round(18*2*pw); B.lock=true; return slam($("#v18hero"),$("#v18foe"),A.EL[h.el].c,()=>{ B.lock=false; arenaDmg("rival",d,true,true); hud() }) }
  B.lock=true; stopTimer();
  const done=()=>{ B.lock=false; hud(); if(B.mon.hp<=0){ B.lock=true; return monDie() } if(B.q&&B.q.t&&!B.buff.freeze) startTimer(Math.max(4,B.q.t-(Date.now()-B.q.start)/1000)) };
  if(k==="smash") return heroAttack(2.5*pw,{fx:"slam",after:done});
  if(k==="fireball"){ heroAttack(4*pw,{el:"fire",fx:"fire",after:()=>{ B.mon.burn=3; done() }}); return }
  if(k==="thunder"){ heroAttack(3*pw,{el:"elec",fx:"bolt",after:()=>{ B.mon.stun=1; done() }}); return }
  if(k==="drain"){ const before=B.mon.hp; heroAttack(2*pw,{after:()=>{ drainFx($("#v18foe"),$("#v18hero"),()=>{ healHero((before-Math.max(0,B.mon.hp))*.6); healFx($("#v18hero"),"#FF8FA3") }); done() }}); return }
  if(k==="ult"){ heroAttack(7*pw,{fx:"ult",after:()=>{ safe(()=>window.V20ADV.ultAfter(g.cls,B)); done() }}); return } };
ACT.item=b=>{ const B=BT, g=M(), k=b.dataset.k; if(!B||!B.live||B.waiting&&k==="fifty") return; if(!(g.inv[k]>0)) return; const h=B.hero;
  if(k==="fifty"){ if(!B.q||B.q.kind==="order"||B.lock) return; B.fifty=shuf([0,1,2,3].filter(i=>i!==B.q.ans)).slice(0,2); B.fifty.forEach(i=>{ const o=$$(".v18-opt")[i]; if(o) o.disabled=true }) }
  else if(k==="pot"){ if(h.hp>=h.max) return toast("Máu đang đầy"); healHero(h.max*.4); healFx($("#v18hero")) }
  else if(k==="ful"){ healHero(h.max); healFx($("#v18hero"),"#FFE76A") }
  else if(k==="doll") return toast("Búp bê tự dùng khi bạn gục");
  else if(k==="rage") B.buff.rage=3; else if(k==="iron") B.buff.iron=3; else if(k==="haste") B.buff.haste=4; else if(k==="weak") B.buff.weak=3;
  g.inv[k]--; dirty(); SFX.heal(); banner(`${ITEM[k].em} ${ITEM[k].n}`,"sm"); items(); hud() };
/* bỏng: trừ máu quái mỗi câu */
const _next=nextQ;
nextQ=function(){ const B=BT; if(B&&B.live&&B.mon&&B.mon.burn>0&&B.qn>0){ B.mon.burn--; const d=Math.max(1,Math.round(B.hero.atk*.4)); B.mon.hp-=d; dmgNum("foe",`🔥${d}`,"burn"); if(B.mon.hp<=0){ hud(); B.lock=true; return monDie() } }
  if(B&&B.live&&B.mode==="camp"&&B.boss&&B.mon&&!B.mon.rage&&B.mon.hp<=B.mon.max/2){ B.mon.rage=1; banner(`<span class="jp">怒り</span> Boss nổi giận! Đòn đánh mạnh hơn, xuất hiện câu sắp xếp`,"bad"); shake() }
  return _next() };

/* ---------- đấu trường ---------- */
function rivalThink(){ const B=BT; const R=RANKS[B.rk]; const t=rnd(R.t[0],R.t[1])*(M().eq.c==="hour"?1.1:1); B.rtime=t; const th=$("#v18think i"); if(th){ th.style.transition="none"; th.style.width="0%"; void th.offsetWidth; th.style.transition=`width ${t}s linear`; th.style.width="100%" }
  clearTimeout(B.rt); B.rt=setTimeout(()=>{ if(BT!==B||!B.live||B.lock) return; const ok=Math.random()<R.p;
    if(ok){ B.lock=true; stopTimer(); $$(".v18-opt").forEach((el,i)=>{ el.disabled=true; if(i===B.q.ans) el.classList.add("right") }); B.combo=0; B.rcombo++; if(B.q.key&&!B.wrong.find(x=>x.key===B.q.key)) B.wrong.push({key:B.q.key,info:B.q.info}); B.keys.push(B.q.key);
      fbRival(); rivalAttack(()=>{ if(B.live) waitNext() }) }
    else { banner(`${esc(B.rival.n)} trả lời sai!`,"sm"); const th2=$("#v18think"); if(th2) th2.classList.add("miss") } },t*1000) }
function fbRival(){ const el=$("#v18fb"); if(!el) return; const q=BT.q; el.className="v18-fb ng"; el.innerHTML=`<div class="v18-fbh">Đối thủ nhanh hơn!</div><div class="v18-fbi">${q.info||""}</div><div class="v18-fbr">${memoBtn(q.key)}<button type="button" class="v18-next" data-v18="next">Tiếp (Enter)</button></div>` }
function arenaDmg(who,d,isSkill,noFx){ const B=BT; const H=$("#v18hero"), F=$("#v18foe");
  if(who==="rival"){ B.rival.hp-=d; if(!noFx) impact(F,A.EL[B.hero.el].c,{big:isSkill}); dmgNum("foe",String(d),isSkill?"crit":""); SFX.hit() }
  else { if(B.buff.shield){ B.buff.shield--; shieldFx(H); dmgNum("hero","Chặn!","block"); SFX.block(); hud(); return } B.hero.hp-=d; impact(H,A.EL[B.rival.el].c,{dir:-1}); shake(); SFX.hurt(); dmgNum("hero","-"+d,"hurt") }
  hud(); if(B.rival.hp<=0){ B.lock=true; if(F) dieFx(F,"#8C7AD9"); setTimeout(()=>endBattle(true),800); return true } if(B.hero.hp<=0){ B.lock=true; setTimeout(()=>endBattle(false),700); return true } return false }
function arenaHit(ok,fast){ const B=BT; const g=M();
  if(ok){ const gear=1+.03*g.eq.w; const crit=Math.random()<.1; const d=Math.round((16+Math.min(B.combo,8)*1.5)*(fast?1.3:1)*gear*(crit?1.6:1)*rnd(.9,1.1)); const H=$("#v18hero"), F=$("#v18foe");
    const fin=()=>{ B.rcombo=0; if(arenaDmg("rival",d,crit)) return; B.nx=setTimeout(()=>{ if(BT===B&&B.live) nextQ() },800) };
    if(g.cls==="archer"||g.cls==="mage") shoot(H,F,{kind:g.cls==="archer"?"arrow":"orb",col:A.EL[B.hero.el].c},fin); else strike(H,F,{},fin) }
  else rivalAttack(()=>{ if(B.live) waitNext() }) }
function rivalAttack(cb){ const B=BT; const H=$("#v18hero"), F=$("#v18foe"); const fin=()=>{ const gear=1-.025*g0().eq.a; const d=Math.round((15+Math.min(B.rcombo,8)*1.5+B.rk*1.5)*gear*rnd(.9,1.1)); if(arenaDmg("me",d)) return; cb&&cb() };
  if(B.rival.cls==="archer"||B.rival.cls==="mage") shoot(F,H,{kind:B.rival.cls==="archer"?"arrow":"orb",col:A.EL[B.rival.el].c},fin); else strike(F,H,{},fin) }
const g0=()=>M();

/* ---------- kết thúc trận ---------- */
function endBattle(win){ const B=BT; if(!B||B.ended) return; B.ended=true; stopBattle(); const g=M(); const acc=B.qn?B.ok/Math.max(1,B.ok+B.ng):0; let stars=0, gold=B.gold, msg=[], tame=null;
  if(B.mode==="camp"){ const key=B.r+"-"+B.s, first=!(g.st[key]>0);
    if(win){ stars=1+(acc>=.8?1:0)+(acc>=.9&&B.hero.hp>=B.hero.max*.5?1:0); g.st[key]=Math.max(g.st[key]||0,stars);
      gold+=B.boss?(first?60+40*B.r:20+10*B.r):(8+4*B.r+2*B.s)*(first?2:1);
      if(B.boss&&first){ const nx=["plant","water","fire","elec","air","earth","fire"][B.r]; const add=Object.keys(A.EL).find(e=>!g.els[e])||nx; g.els[add]=1; msg.push(`Mở khoá hệ ${A.elBadge(add,18)} ${A.EL[add].n} — đổi ở tab Nhân vật`); const it=["doll","ful","rage","iron","doll","ful","doll"][B.r]; g.inv[it]=(g.inv[it]||0)+2; msg.push(`+2 ${ITEM[it].em} ${ITEM[it].n}`); if(B.r<REG.length-1) msg.push(`Mở vùng mới: <b>${REG[B.r+1].n}</b>`) }
      if(Math.random()<.35){ const it=pick(["pot","pot","fifty","rage","iron","haste","weak"]); g.inv[it]=(g.inv[it]||0)+1; msg.push(`Nhặt được ${ITEM[it].em} ${ITEM[it].n}`) }
      const cand=[...new Set(B.kills)].filter(sp=>!A.SP[sp].boss||stars===3); if(cand.length) tame=cand }
    else gold=Math.round(gold*.5) }
  if(B.mode==="tower"){ const fl=B.floor-1; if(!win) gold=Math.round(gold*.5); if(fl>g.tw.best){ g.tw.best=fl; msg.push(`Kỷ lục mới: tầng ${fl}!`) } g.tw.n=(g.tw.n||0)+1 }
  if(B.mode==="arena"){ const R=RANKS[B.rk]; const d=win?25:-15; const before=rankOf(g.ar.pts); g.ar.pts=Math.max(0,g.ar.pts+d); g.ar[win?"w":"l"]++; g.ar.best=Math.max(g.ar.best,g.ar.pts); const after=rankOf(g.ar.pts);
    if(win){ gold+=12+6*B.rk; if(g.ar.day!==TODAY){ g.ar.day=TODAY; gold*=2; msg.push("Trận thắng đầu tiên hôm nay: ×2 xu") } } msg.push(`Điểm hạng ${d>0?"+":""}${d} → ${g.ar.pts}`); if(after>before) msg.push(`Lên hạng <b style="color:${RANKS[after].c}">${RANKS[after].n}</b>!`); if(after<before) msg.push(`Xuống hạng ${RANKS[after].n}`) }
  if(B.dark&&win){ gold*=1.5; B.xp=Math.round(B.xp*1.5); msg.push("🌑 Tắt đuốc: xu và kinh nghiệm ×1.5") }
  if(g.eq.c==="neko") gold*=1.3; gold=Math.round(gold);
  const up=gainXP(B.xp); if(B.pet){ const p=g.tm.find(x=>x.id===B.pet.id); if(p){ p.xp=(p.xp||0)+B.xp; while(p.xp>=xpNeed(p.lv)&&p.lv<g.lv+3){ p.xp-=xpNeed(p.lv); p.lv++ } } }
  const got=gold>0?earnX(Math.round(gold*(B.mode==="arena"?1:safe(()=>window.V20ADV.diff().rw,1))),"game"):0; dirty(); win?SFX.win():SFX.lose(); if(up) setTimeout(SFX.lvl,600);
  const wr=B.wrong.slice(0,12);
  const m=$("#v18main"); const card=$("#v18card"); if(!card) return;
  card.innerHTML=`<div class="v18-end ${win?"win":"lose"}"><div class="v18-endh jp">${win?"勝利":"敗北"}</div><h3>${B.mode==="tower"?(win?`Rút lui an toàn · qua ${B.floor-1} tầng`:`Gục ở tầng ${B.floor} · giữ ½ xu`):win?"Chiến thắng!":"Thua rồi — thử lại nhé"}</h3>
    ${B.mode==="camp"&&win?`<div class="v18-bigstars">${"★".repeat(stars)}<span>${"☆".repeat(3-stars)}</span></div>`:""}
    <div class="v18-endst"><div><b>${B.ok}/${B.ok+B.ng}</b><small>câu đúng</small></div><div><b>${Math.round(acc*100)}%</b><small>chính xác</small></div><div><b>${B.best}</b><small>combo cao nhất</small></div><div><b>+${got}</b><small>xu</small></div><div><b>+${Math.round(B.xp)}</b><small>XP${up?` · lên Lv ${g.lv}!`:""}</small></div></div>
    ${msg.length?`<ul class="v18-endmsg">${msg.map(x=>`<li>${x}</li>`).join("")}</ul>`:""}
    ${tame&&g.tm.length<6?`<div class="v18-tame"><b>Thu phục 1 quái làm đồng đội</b><small>Đồng đội đánh cùng bạn sau mỗi câu đúng và tung chiêu theo hệ.</small><div class="v18-tamel">${tame.map(sp=>`<button type="button" data-v18="tame" data-sp="${sp}">${A.mon(sp)}<b>${A.SP[sp].n}</b>${A.elBadge(A.SP[sp].el,16)}</button>`).join("")}</div></div>`:tame?`<p class="small muted">Đội đã đủ 6 — thả bớt ở tab Đồng đội để thu phục thêm.</p>`:""}
    ${wr.length?`<div class="v18-wr"><b>Cần xem lại (${wr.length})</b>${wr.map(x=>`<div class="v18-wri">${x.info}${memoBtn(x.key)}</div>`).join("")}<button type="button" class="v18-btn2" data-v18="toreview">Đưa ${wr.filter(x=>x.key&&!String(x.key).startsWith("g:")).length} từ sai vào ôn tập của sổ</button></div>`:""}
    <div class="v18-endbtn">${B.mode==="camp"?`<button type="button" class="v18-go" data-v18="again">${win?"Chơi lại":"Thử lại"}</button>${win&&B.s<5?`<button type="button" class="v18-go alt" data-v18="nextstage">Chặng tiếp →</button>`:""}`:B.mode==="tower"?`<button type="button" class="v18-go" data-v18="tower">Leo lại từ tầng 1</button>`:`<button type="button" class="v18-go" data-v18="arena">Trận tiếp</button>`}<button type="button" class="v18-go ghost" data-v18="tomap">Về ${B.mode==="camp"?"bản đồ":"sảnh"}</button></div></div>`;
  card.scrollIntoView({behavior:"smooth",block:"start"});
  const acts=$(".v18-acts"); if(acts) acts.hidden=true;
  safe(()=>V13.onResult(S,{n:B.ok+B.ng,p:acc,r:B.ok})) }
ACT.tame=b=>{ const g=M(); if(g.tm.length>=6) return; const sp=b.dataset.sp; const L=BT&&BT.waves?(BT.waves.find(w=>w.sp===sp)||{}).L||1:1; const p={id:"p"+Date.now().toString(36),sp,lv:Math.max(1,Math.min(g.lv,L)),xp:0,pe:pick(Object.keys(PERS))}; g.tm.push(p); if(g.cp<0) g.cp=g.tm.length-1; dirty(); SFX.win();
  const box=$(".v18-tame"); if(box) box.innerHTML=`<b>Đã thu phục ${A.SP[sp].n} (${PERS[p.pe].n})!</b><small>${g.cp===g.tm.length-1?"Đã đưa vào trận.":"Chọn ra trận ở tab Đồng đội."}</small>` };
ACT.toreview=b=>{ const n=addToReview((BT&&BT.wrong||[]).map(x=>x.key)); b.disabled=true; b.textContent=n?`Đã thêm ${n} từ vào ôn tập`:"Các từ này đã có trong ôn tập" };
ACT.again=()=>{ const B=BT; if(B&&B.mode==="camp") startCamp(B.r,B.s) };
ACT.nextstage=()=>{ const B=BT; if(B&&B.mode==="camp"&&stageOpen(B.r,B.s+1)) startCamp(B.r,B.s+1) };
ACT.tomap=()=>{ const md=BT&&BT.mode; BT=null; show("g1",md==="tower"?"tower":md==="arena"?"arena":"map") };
ACT.tower=()=>startTower(); ACT.arena=()=>startArena();
ACT.retreat=()=>{ const B=BT; if(B&&B.mode==="tower"&&B.live&&!B.ended){ if(!confirm("Rút lui và giữ phần thưởng?")) return; endBattle(true) } };

/* ---------- tab Tháp & Đấu trường ---------- */
function tabTower(t){ const g=M();
  t.innerHTML=`<div class="v18-panel v18-tw"><div class="v18-twart">${A.bg("tower")}<div class="v18-gm">${A.mon("darkknight")}</div></div><h3><span class="jp">無限の塔</span> Tháp vô tận</h3>
  <p>Leo càng cao càng tốt trong một mạch: máu không hồi đầy giữa các tầng (chỉ +15%). Câu hỏi trộn từ mọi vùng bạn đã mở. Tầng 5, 15, 25… có quái tinh anh; tầng 10, 20… có boss và rương báu.</p>
  <div class="v18-endst"><div><b>${g.tw.best||0}</b><small>kỷ lục</small></div><div><b>${g.tw.n||0}</b><small>lần leo</small></div></div>
  <button type="button" class="v18-go" data-v18="tower">⚔ Bắt đầu leo</button><p class="small muted">Trong trận có nút “Rút lui” để giữ phần thưởng đã nhặt.</p></div>` }
function tabArena(t){ const g=M(); const rk=rankOf(g.ar.pts), R=RANKS[rk], nx=RANKS[rk+1];
  t.innerHTML=`<div class="v18-panel"><div class="v18-arart">${A.bg("arena")}<div class="v18-gh">${heroSVG()}</div><div class="v18-gm rival">${A.hero("warrior",{wt:3,at:3,dark:1})}</div></div><h3><span class="jp">闘技場</span> Đấu trường đối kháng</h3>
  <p>Đấu tay đôi với đối thủ cùng trả lời một câu. Ai trả lời đúng trước thì đánh trúng. Bạn sai hoặc chậm hơn thì bị đánh lại. Hai bên cùng 100 máu; trang bị chỉ cộng thêm chút ít.</p>
  <div class="v18-rank" style="--c:${R.c}"><b>${R.n}</b><span>${g.ar.pts} điểm${nx?` · còn ${nx.min-g.ar.pts} điểm lên ${nx.n}`:""}</span><small>Thắng ${g.ar.w} · thua ${g.ar.l} · đối thủ hạng này đúng ~${Math.round(R.p*100)}%, nghĩ ${R.t[0]}–${R.t[1]} giây</small></div>
  <label class="small">Từ vựng đấu: <select data-v18c="arlv">${[5,4,3].map(l=>`<option value="${l}" ${g.ar.lv===l?"selected":""}>N${l}</option>`).join("")}</select></label>
  <button type="button" class="v18-go" data-v18="arena">⚔ Tìm đối thủ</button><p class="small muted">Thắng: +25 điểm hạng và xu (trận thắng đầu mỗi ngày ×2). Thua: −15 điểm.</p></div>` }
document.addEventListener("change",e=>{ const s=e.target.closest&&e.target.closest("[data-v18c]"); if(!s) return; const g=M(); const k=s.dataset.v18c;
  if(k==="arlv"){ g.ar.lv=+s.value; dirty() } else if(k.startsWith("opt:")){ g.opt[k.slice(4)]=s.checked?1:0; dirty() } });

/* ---------- tab Cửa hàng ---------- */
UI.shop="gear";
function tabShop(t){ const g=M(), cls=g.cls||"knight"; const seg=[["gear","Trang bị"],["skill","Kỹ năng"],["item","Vật phẩm"],["charm","Bùa"]];
  let body="";
  if(UI.shop==="gear"){ body=["w","a"].map(slot=>`<h4>${slot==="w"?WNAME[cls]+" (tăng công)":ANAME[cls]+" (tăng máu, thủ)"}</h4><div class="v18-shopl">${A.TIER.map((T,i)=>{ const own=g.own[slot][i]!=null, eq=g.eq[slot]===i, enh=g.own[slot][i]||0, lock=g.lv<WT.req[i];
      const stat=slot==="w"?`⚔ +${Math.round(WT.atk[i]*(1+.1*enh))}`:`❤ +${Math.round(WT.hp[i]*(1+.1*enh))} · 🛡 +${Math.round(WT.def[i]*(1+.1*enh))}`;
      const ec=i?Math.max(40,Math.round(WT.price[i]*.2*(enh+1))):30*(enh+1);
      return `<div class="v18-si ${eq?"eq":""}"><div class="v18-sart">${slot==="w"?A.hero(cls,{wt:i,at:g.eq.a,el:stats().el}):A.hero(cls,{wt:g.eq.w,at:i,el:stats().el})}</div><div class="v18-sx"><b>${slot==="w"?WNAME[cls]:ANAME[cls]} ${T.n}${enh?` +${enh}`:""}</b><small>${stat}${lock?` · cần Lv ${WT.req[i]}`:""}</small></div>
        <div class="v18-sb">${own?(eq?`<span class="v18-tag">Đang dùng</span>`:`<button type="button" class="v18-btn2" data-v18="equip" data-s="${slot}" data-i="${i}">Dùng</button>`)+(enh<10?`<button type="button" class="v18-btn2" data-v18="enh" data-s="${slot}" data-i="${i}">Cường hoá +${enh+1} · ${nf(ec)}</button>`:`<span class="v18-tag">+10 tối đa</span>`):`<button type="button" class="v18-btn2 buy" data-v18="buygear" data-s="${slot}" data-i="${i}" ${lock?"disabled":""}>${nf(WT.price[i])} xu</button>`}</div></div>` }).join("")}</div>`).join("") }
  else if(UI.shop==="skill"){ body=`<p class="small">Câu đúng cho 1 ⚡ (combo 5, 10… thêm 1 ⚡). Mang tối đa <b>4 kỹ năng</b> vào trận. Nâng cấp kỹ năng tới Lv 3: mỗi cấp mạnh thêm 25%.</p><div class="v18-shopl">${Object.entries(SKILL).map(([k,s])=>{ const lv=g.sk[k]||0, on=g.bar.includes(k), up=Math.max(150,Math.round((s.price||200)*.8*lv));
      return `<div class="v18-si ${on?"eq":""}"><div class="v18-sic">${A.ic[s.ic]||""}</div><div class="v18-sx"><b>${s.n} <span class="jp">${s.jp}</span>${lv?` · Lv ${lv}`:""}</b><small>${s.e} ⚡ · ${s.d}</small></div><div class="v18-sb">${lv?`<button type="button" class="v18-btn2" data-v18="skbar" data-k="${k}">${on?"Bỏ khỏi trận":"Mang vào trận"}</button>${lv<3?`<button type="button" class="v18-btn2" data-v18="skup" data-k="${k}">Lên Lv ${lv+1} · ${nf(up)}</button>`:""}`:`<button type="button" class="v18-btn2 buy" data-v18="skbuy" data-k="${k}">Mở · ${nf(s.price)} xu</button>`}</div></div>` }).join("")}</div>` }
  else if(UI.shop==="item"){ body=`<div class="v18-shopl">${Object.entries(ITEM).map(([k,s])=>`<div class="v18-si"><div class="v18-sic em">${s.em}</div><div class="v18-sx"><b>${s.n} <span class="jp">${s.jp}</span> · có ${g.inv[k]||0}</b><small>${s.d}</small></div><div class="v18-sb"><button type="button" class="v18-btn2 buy" data-v18="buyit" data-k="${k}">${nf(s.price)} xu</button>${k==="book"&&g.inv.book>0?`<button type="button" class="v18-btn2" data-v18="usebook">Đọc</button>`:""}</div></div>`).join("")}</div>` }
  else { body=`<p class="small">Đeo 1 bùa. Bùa có tác dụng ở mọi chế độ.</p><div class="v18-shopl">${Object.entries(CHARM).map(([k,s])=>{ const own=g.own.c[k], eq=g.eq.c===k; return `<div class="v18-si r${s.r||0} ${eq?"eq":""}"><div class="v18-sic em">${s.em||{hour:"⏳",ring:"💍",neko:"🐱",life:"💚",phoenix:"🪶",eye:"🐉"}[k]}</div><div class="v18-sx"><b>${s.n} <span class="jp">${s.jp}</span> <i class="v18-rar">${RAR[s.r||0]}</i></b><small>${s.d}</small></div><div class="v18-sb">${own?(eq?`<button type="button" class="v18-btn2" data-v18="charm" data-k="">Tháo</button>`:`<button type="button" class="v18-btn2" data-v18="charm" data-k="${k}">Đeo</button>`):`<button type="button" class="v18-btn2 buy" data-v18="buycharm" data-k="${k}">${nf(s.price)} xu</button>`}</div></div>` }).join("")}</div>` }
  t.innerHTML=`<div class="v18-panel"><div class="v18-seg">${seg.map(([k,l])=>`<button type="button" aria-pressed="${UI.shop===k}" data-v18="shopseg" data-k="${k}">${l}</button>`).join("")}</div><p class="small muted">Xu dùng chung với cửa hàng của sổ (kiếm bằng mọi câu trả lời đúng). Bạn có <b>${nf(coins())}</b> xu.</p>${body}</div>` }
ACT.shopseg=b=>{ UI.shop=b.dataset.k; show("g1","shop") };
ACT.buygear=b=>{ const g=M(), s=b.dataset.s, i=+b.dataset.i; if(g.lv<WT.req[i]) return toast("Cần Lv "+WT.req[i]); if(!spend(WT.price[i])) return toast("Chưa đủ xu"); g.own[s][i]=0; g.eq[s]=i; dirty(); toast("Đã mua và trang bị!"); show("g1","shop") };
ACT.equip=b=>{ const g=M(); g.eq[b.dataset.s]=+b.dataset.i; dirty(); SFX.ok(); show("g1","shop") };
ACT.enh=b=>{ const g=M(), s=b.dataset.s, i=+b.dataset.i, e=g.own[s][i]||0; if(e>=10) return; const c=i?Math.max(40,Math.round(WT.price[i]*.2*(e+1))):30*(e+1); if(!spend(c)) return toast("Chưa đủ xu"); g.own[s][i]=e+1; dirty(); SFX.lvl(); toast(`Cường hoá thành công: +${e+1}`); show("g1","shop") };
ACT.skbuy=b=>{ const g=M(), k=b.dataset.k; if(!spend(SKILL[k].price)) return toast("Chưa đủ xu"); g.sk[k]=1; if(g.bar.length<4) g.bar.push(k); dirty(); toast("Đã mở kỹ năng "+SKILL[k].n); show("g1","shop") };
ACT.skup=b=>{ const g=M(), k=b.dataset.k, lv=g.sk[k]||1; const c=Math.max(150,Math.round((SKILL[k].price||200)*.8*lv)); if(!spend(c)) return toast("Chưa đủ xu"); g.sk[k]=lv+1; dirty(); SFX.lvl(); show("g1","shop") };
ACT.skbar=b=>{ const g=M(), k=b.dataset.k; const i=g.bar.indexOf(k); if(i>=0) g.bar.splice(i,1); else { if(g.bar.length>=4) return toast("Tối đa 4 kỹ năng — bỏ bớt một kỹ năng trước"); g.bar.push(k) } dirty(); show("g1","shop") };
ACT.buyit=b=>{ const g=M(), k=b.dataset.k; if(!spend(ITEM[k].price)) return toast("Chưa đủ xu"); g.inv[k]=(g.inv[k]||0)+1; dirty(); show("g1","shop") };
ACT.usebook=()=>{ const g=M(); if(!(g.inv.book>0)) return; g.inv.book--; const up=gainXP(150); dirty(); if(up){ SFX.lvl(); toast("Lên Lv "+g.lv+"!") } else toast("+150 XP"); show("g1","shop") };
ACT.buycharm=b=>{ const g=M(), k=b.dataset.k; if(!spend(CHARM[k].price)) return toast("Chưa đủ xu"); g.own.c[k]=1; g.eq.c=k; dirty(); show("g1","shop") };
ACT.charm=b=>{ const g=M(); g.eq.c=b.dataset.k||""; dirty(); show("g1","shop") };

/* ---------- tab Đồng đội ---------- */
function tabTeam(t){ const g=M();
  t.innerHTML=`<div class="v18-panel"><h3>Đồng đội quái <small>${g.tm.length}/6</small></h3><p class="small">Thắng một chặng trên bản đồ thì được thu phục 1 quái đã hạ (boss chỉ thu phục được khi đạt ★★★). Đồng đội đánh theo bạn sau mỗi câu đúng, cứ vài câu đúng lại tung chiêu theo hệ. Chỉ 1 đồng đội ra trận.</p>
  ${g.tm.length?`<div class="v18-team">${g.tm.map((p,i)=>{ const sp=A.SP[p.sp], el=sp.el, pr=PERS[p.pe]||PERS.brave; return `<div class="v18-tmc ${g.cp===i?"on":""}">${A.mon(p.sp)}<b>${sp.n} · Lv ${p.lv}</b><small>${A.elBadge(el,16)} ${pr.n} · ⚔ ${petAtk(p)} · chiêu mỗi ${pr.cd} câu đúng</small><small class="muted">${PET_SP[el]}</small><div class="v18-xp"><i style="width:${Math.round(100*(p.xp||0)/xpNeed(p.lv))}%"></i></div><div class="row">${g.cp===i?`<button type="button" class="v18-btn2" data-v18="pet" data-i="-1">Cho nghỉ</button>`:`<button type="button" class="v18-btn2" data-v18="pet" data-i="${i}">Ra trận</button>`}<button type="button" class="v18-btn2 ghost" data-v18="release" data-i="${i}">Thả</button></div></div>` }).join("")}</div>`:`<div class="v18-empty">${A.mon("slime")}<p>Chưa có đồng đội. Thắng chặng 1-1 để thu phục Slime Lá!</p></div>`}
  <h4>Bảng khắc chế hệ</h4><div class="v18-elch">${Object.entries(A.EL).map(([k,e])=>`<div>${A.elBadge(k,20)} → mạnh với ${A.elBadge(e.strong,16)}, yếu với ${A.elBadge(e.weak,16)}</div>`).join("")}</div></div>` }
ACT.pet=b=>{ const g=M(); g.cp=+b.dataset.i; dirty(); show("g1","team") };
ACT.release=b=>{ const g=M(), i=+b.dataset.i; if(!confirm("Thả "+A.SP[g.tm[i].sp].n+" về tự nhiên?")) return; g.tm.splice(i,1); if(g.cp===i) g.cp=-1; else if(g.cp>i) g.cp--; dirty(); show("g1","team") };

/* ---------- tab Nhân vật ---------- */
function tabHero(t){ const g=M(), s=stats();
  const sp=Object.keys(A.SP);
  t.innerHTML=`<div class="v18-panel"><h3>Nhân vật</h3><div class="v18-cls sm">${Object.entries(A.HERO).map(([k,h])=>`<button type="button" class="v18-clsc ${g.cls===k?"on":""}" data-v18="cls" data-k="${k}">${A.hero(k,{wt:g.eq.w,at:g.eq.a,el:s.el})}<b>${h.n}</b><small>${h.d}</small></button>`).join("")}</div>
  <h4>Hệ đang dùng</h4><p class="small">Hệ quyết định đòn đánh của bạn mạnh/yếu với quái nào (×1.5 / ×0.5), và quái cùng hệ khắc bạn đánh đau hơn. Hạ boss mỗi vùng để mở thêm hệ, hoặc mua ngọc 300 xu.</p>
  <div class="v18-els">${Object.entries(A.EL).map(([k,e])=>{ const own=g.els[k]||(A.HERO[g.cls]||{}).el===k; return `<button type="button" class="v18-elb ${s.el===k?"on":""}" data-v18="${own?"setel":"buyel"}" data-k="${k}">${A.elBadge(k,26)}<b>${e.n}</b><small>${own?(s.el===k?"Đang dùng":"Dùng"):"300 xu"}</small></button>` }).join("")}</div>
  <h4>Chỉ số</h4><div class="v18-endst"><div><b>${g.lv}</b><small>cấp · ${g.xp}/${xpNeed(g.lv)} XP</small></div><div><b>${s.max}</b><small>máu</small></div><div><b>${s.atk}</b><small>công</small></div><div><b>${s.def}</b><small>thủ</small></div><div><b>${Math.round(s.crit*100)}%</b><small>chí mạng</small></div></div>
  <h4>Sổ quái vật · ${sp.filter(k=>g.kill[k]).length}/${sp.length}</h4><div class="v18-dex">${sp.map(k=>`<div class="${g.kill[k]?"":"unk"}" title="${g.kill[k]?esc(A.SP[k].n):"?"}">${A.mon(k)}<small>${g.kill[k]?`${esc(A.SP[k].n)} ×${g.kill[k]}`:"???"}</small></div>`).join("")}</div>
  <h4>Cài đặt</h4><label class="v18-chk"><input type="checkbox" data-v18c="opt:timer" ${g.opt.timer?"checked":""}> Tính giờ mỗi câu (trả lời nhanh được thưởng sát thương)</label><label class="v18-chk"><input type="checkbox" data-v18c="opt:ruby" ${g.opt.ruby?"checked":""}> Hiện furigana trong câu</label><label class="v18-chk"><input type="checkbox" data-v18c="opt:voice" ${g.opt.voice?"checked":""}> Đọc to từ sau mỗi câu đúng</label></div>` }
ACT.setel=b=>{ const g=M(); g.el=b.dataset.k; g.els[g.el]=1; dirty(); SFX.ok(); show("g1","hero") };
ACT.buyel=b=>{ const g=M(); if(!spend(300)) return toast("Chưa đủ xu"); g.els[b.dataset.k]=1; g.el=b.dataset.k; dirty(); show("g1","hero") };

/* ---------- bàn phím ---------- */
document.addEventListener("keydown",e=>{ const r=$("#v18"); if(!r||r.hidden||document.getElementById("kxmodal")) return; if(e.target.closest&&e.target.closest("input,select,textarea")) return;
  if(e.key==="Escape"){ const sh=$("#v18sheet"); if(sh){ sh.remove(); return } return ACT.back() }
  if(typeof V.onKey==="function"&&V.onKey(e)) return;
  const B=BT; if(UI.scr!=="battle"||!B) return;
  if(B.waiting&&(e.key==="Enter"||e.key===" ")){ e.preventDefault(); return ACT.next() }
  if(!B.live||B.lock||B.waiting) return; const n=+e.key;
  if(n>=1&&n<=6){ if(B.q&&B.q.kind==="order"){ const b=$$(".v18-ordpool .v18-chunk")[n-1]; if(b){ e.preventDefault(); ACT.ord(b) } } else if(B.q&&n<=B.q.opts.length){ const o=$$(".v18-opt")[n-1]; if(o&&!o.disabled){ e.preventDefault(); answer(n-1) } } } });

/* ================= MÓC VÀO SỔ ================= */
/* 1) câu đúng khi học trong sổ → nạp năng lượng dự trữ */
safe(()=>{ const _oa=V13.onAnswer; V13.onAnswer=function(fb){ const r=_oa.apply(this,arguments); try{ if(fb&&fb.ok&&!(BT&&BT.live)&&!($("#v18")&&!$("#v18").hidden)){ const g=M(); if((g.en||0)<10){ g.en=(g.en||0)+1; g.t=Date.now() } } }catch(e){} return r } });
/* 2) không bật popup của sổ khi đang đánh */
safe(()=>{ const _if=V12.inFocus; V12.inFocus=function(){ return !!($("#v18")&&!$("#v18").hidden)||_if.apply(this,arguments) } });
/* 3) thẻ ở tab Chơi & nhớ */
function promoHTML(){ const g=M(); const r=g.g2.run;
  return `<section class="sheet v18-promo"><div class="v18-pra">${A.bg("forest")}<div class="v18-gh">${A.hero(g.cls||"knight",{wt:g.eq.w,at:g.eq.a,el:g.el||"earth"})}</div><div class="v18-gm">${A.mon("kingslime")}</div></div>
  <div class="v18-prt"><div class="eyebrow">Mới · v18 · 2 trò chơi</div><h3 style="margin:2px 0 6px">⚔ Phiêu lưu đánh quái &amp; 🃏 Tháp Bài</h3><p class="small muted" style="margin:0 0 10px">Đánh quái bằng từ vựng, chữ Hán, câu và ngữ pháp. Câu đúng cho năng lượng để tung kỹ năng; xu kiếm trong sổ mua được trang bị.</p>
  <div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" data-v18open="g1">⚔ Phiêu lưu · Lv ${g.lv}</button><button type="button" class="btn" data-v18open="g2">🃏 Tháp Bài${r?" · chơi tiếp":""}</button></div></div></section>` }
const _gh=window.gmHub;
if(typeof _gh==="function") window.gmHub=function(m){ const r=_gh.apply(this,arguments); try{ if(m&&!$(".v18-promo",m)) m.insertAdjacentHTML("afterbegin",promoHTML()) }catch(e){ console.error("[v18]",e) } return r };
/* 4) dòng nhắc ở trang Hôm nay */
const _render=window.render;
window.render=function(){ const r=_render.apply(this,arguments); try{ if(view==="today"){ const m=$("#main"); if(m&&!$(".v18-today",m)){ const g=M(); const el=document.createElement("div"); el.className="v18-today"; el.innerHTML=`<button type="button" data-v18open="g1"><span>⚔</span><b>Phiêu lưu đánh quái</b><small>Lv ${g.lv} · ⚡ ${g.en||0}/10</small></button><button type="button" data-v18open="g2"><span>🃏</span><b>Tháp Bài</b><small>${g.g2.run?"đang chơi dở":"N5 · N4 · N3"}</small></button>`; const a=$(".m17-today",m); if(a) a.after(el); else m.prepend(el) } } }catch(e){ console.error("[v18]",e) } return r };
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-v18open]"); if(!b) return; e.preventDefault(); safe(()=>kxUnlock()); const k=b.dataset.v18open; open("hub"); if(k==="g1") ACT.g1(); else if(k==="g2") ACT.g2() });
V.ready18=true;
})();
