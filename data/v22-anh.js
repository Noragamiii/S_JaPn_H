/* Sổ luyện N3 — v22: Đổi hình & thêm linh thú (Rừng Linh thú 言霊の森)
   · Thay hình vẽ sẵn bằng ảnh bạn tự thiết kế, theo từng dạng tiến hoá (kèm ảnh màu hiếm nếu muốn).
     Game tự xoá nền trắng, cắt sát, thu về 320×320 và căn chân chạm đất.
   · Thêm dòng linh thú mới: 1 dạng, nhiều dạng, hoặc tách nhánh (một dạng gốc → nhiều dạng).
   Ảnh và dữ liệu nằm trong thư mục linh-thu/ cạnh index.html (danh-sach.js + ảnh .webp).
   Ghi thẳng vào thư mục sổ khi mở sổ bằng Chrome / Edge trên máy tính (File System Access);
   trình duyệt khác thì tải gói linh-thu.zip để tự giải nén vào thư mục sổ. */
(function(){
"use strict";
const A=window.LTART, V=window.V18, G=window.LTGAME;
if(!A||!V||!G){ console.warn("[v22] thiếu LTART / V18 / LTGAME"); return }
const H=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safe=(f,d)=>{ try{ return f() }catch(e){ return d } };
const $=s=>document.querySelector(s);
const DIRN="linh-thu", OUT=320;
const note=t=>{ if(typeof window.toast==="function") safe(()=>window.toast(t)); const s=$("#ltaMsg"); if(s) s.textContent=t };

/* ================= dữ liệu ================= */
let D=window.LT_ANH; if(!D||typeof D!=="object"||Array.isArray(D)) D={};
D.v=1; if(!D.anh||typeof D.anh!=="object") D.anh={}; if(!Array.isArray(D.moi)) D.moi=[]; if(!D.sua||typeof D.sua!=="object"||Array.isArray(D.sua)) D.sua={};
const BUILTIN=A.LIST.slice();
/* thông số gốc của 34 linh thú có sẵn + nơi xuất hiện gốc, để sửa rồi vẫn trả về được */
const ORIG={}; BUILTIN.forEach(id=>{ const S=A.SP[id]; ORIG[id]={k:S.k,r:S.r,vi:S.vi,d:S.d||"",jx:S.jx||"",jv:S.jv||"",t:S.t.slice(),b:S.b.slice(),cr:S.cr,leg:S.leg||0,art:S.art,pv:S.pv,nx:S.nx,ev:S.ev} });
const ORIGA=G.AREA.map(a=>({w:Object.assign({},a.w),nt:Object.assign({},a.nt||{})}));
function origWhere(id){ return ORIGA.map((s,i)=>s.w[id]?G.AREA[i].jp:s.nt[id]?G.AREA[i].jp+" (đêm)":"").filter(Boolean).join(", ") }
const BLOB={};            // ảnh vừa ghi trong phiên này: "id" / "id|s" → objectURL (tránh bộ nhớ đệm cũ)
let CUST=[];              // id các linh thú tự thêm đang đăng ký
const X23=window.LT23||{FAMN:{},FAMT:{}};
const TYPES=A.TYPES||["none","plant","fire","water","elec","earth","air","light","shadow"];
const FAMS={bun:"草 Cỏ: lá, quang hợp, dây leo, mưa hoa",fox:"火 Lửa: tia lửa, lửa trại, pháo hoa",kappa:"水 Nước: bọt nước, bong bóng, xoáy nước",
  raiju:"雷 Điện: tĩnh điện, tia chớp, sấm rền",tanuki:"土 Đất: viên bùn, hòn sỏi, lở núi",bird:"風 Gió: gió nhẹ, vỗ cánh, vòi rồng",
  koma:"光 Sáng: tia sáng, tiếng chuông, bùa hộ mệnh",cat:"影 Bóng tối: hù doạ, gió đêm, ánh trăng",baku:"影 Bóng tối: hát ru, ác mộng, mơ màng",
  snail:"草+水: lá, bong bóng, mưa hoa",capy:"土+水: bùn, ngủ trưa, xoáy nước",kasa:"水+草: bọt nước, dây leo, xoáy nước",
  fish:"水: bọt nước, mưa rào, pháo hoa",fly:"光+草: tia sáng, lá, bình minh",kirin:"Huyền thoại 光+風: chiêu mạnh ngay từ đầu",dragon:"Huyền thoại 水+風: chiêu mạnh ngay từ đầu"};
Object.assign(FAMS,X23.FAMN);
/* v24: Công ĐB / Thủ ĐB tự tính để người thiết kế xem trước (không phải điền) */
function spxTxt(f){ const b=f.b||[50,50,50,50]; const r=safe(()=>G.spRatioOf(f.t,f.hoc||(ED&&ED.goc?null:famFor((f.t||["none"])[0])),ED&&ED.goc?f.id:null),null)||[1,1]; const sa=Math.round((+b[1]||0)*r[0]), sd=Math.round((+b[2]||0)*r[1]); const P=safe(()=>G.prof6([b[0],b[1],b[2],sa,sd,b[3]],f.t),null); return `→ tự tính: Công ĐB ${sa} · Thủ ĐB ${sd}${P?` · Né ${Math.round(P.eva*100)}% · Chính xác ${Math.round(P.acc*100)}% · Chí mạng +${Math.round(P.crit*100)}% · Xuyên giáp ${Math.round(P.pierce*100)}% · Chặn ${Math.round(P.block*100)}% · Kháng ${Math.round(P.res*100)}% · Gồng ${Math.round(P.endure*100)}%`:""}` }
const famFor=t=>X23.FAMT[t]||({plant:"bun",fire:"fox",water:"kappa",elec:"raiju",earth:"tanuki",air:"bird",light:"koma",shadow:"cat"})[t]||"koma";
const CR=[[.45,"Dễ"],[.35,"Vừa"],[.2,"Khó"],[.06,"Rất khó"],[.03,"Huyền thoại"]];
const RARE=[[14,"thường gặp"],[8,"ít gặp"],[4,"hiếm"]];

/* linh thú tự thêm nhưng máy này chưa có dữ liệu (ví dụ tiến độ đồng bộ từ máy khác): hiện tạm, không làm hỏng sổ */
const PH={};
A.SP=new Proxy(A.SP,{get(t,k){ if(k in t) return t[k]; if(typeof k==="string"&&k.indexOf("tu_")===0) return PH[k]||(PH[k]={id:k,k:"？",r:"",vi:"linh thú tự thiết kế chưa có trên máy này (hãy cập nhật sổ)",art:"koma",v:1,g:1,t:["none"],b:[50,50,50,50],cr:.3,d:"",jx:"",jv:""}); return undefined }});

/* ================= vẽ: ảnh riêng thay hình vẽ sẵn ================= */
const baseDraw=A.draw; let FU=0;
function imgUrl(id,sh){ const e=D.anh[id]; if(!e) return null; if(sh) return e.s?(BLOB[id+"|s"]||`${DIRN}/${e.s}?${e.hs||""}`):null; return e.f?(BLOB[id]||`${DIRN}/${e.f}?${e.h||""}`):null }
const spk=(x,y,r,i)=>`<path class="lt-tw" style="animation-delay:${i*.3}s" fill="#ffe066" d="M${x},${y-r}Q${x},${y} ${x+r},${y}Q${x},${y} ${x},${y+r}Q${x},${y} ${x-r},${y}Q${x},${y} ${x},${y-r}Z"/>`;
/* linh thú tự thêm chưa có ảnh: mượn tạm hình vẽ sẵn cùng hệ, đúng tầng tiến hoá */
const STAND={plant:["futaba","wakaba","kodama"],fire:["hinoko","kitsunebi","homura"],water:["shizuku","kappa","taki"],elec:["pachi","inazuma","raijuu"],earth:["donguri","tanuki","bunbuku"],air:["soyo","tsumuji","tengu"],light:["komainu","shishi","shishi"],shadow:["koneko","nekomata","nekomata"],none:["komainu","shishi","shishi"]};
A.draw=(id,o)=>{ o=o||{}; const e=D.anh[id]; if(!e||!e.f||o.goc){ const S=A.SP[id]; if(S&&S.tu&&!o.goc){ const L=STAND[S.t[0]]||STAND.none; return baseDraw(L[Math.min(2,(S.v||1)-1)],o) } return baseDraw(id,o) }
  const S=A.SP[id]||{}; const own=!!(o.shiny&&e.s); const url=imgUrl(id,own); const u="ltf"+(++FU); let fl="", fa="";
  if(o.cls&&/lt-sil/.test(o.cls)){ fl=`<filter id="${u}"><feColorMatrix type="matrix" values="0 0 0 0 .17 0 0 0 0 .18 0 0 0 0 .33 0 0 0 .92 0"/></filter>`; fa=` filter="url(#${u})"` }
  else if(o.shiny&&!own){ fl=`<filter id="${u}" color-interpolation-filters="sRGB"><feColorMatrix type="hueRotate" values="${+e.hue||150}"/><feColorMatrix type="saturate" values="1.2"/></filter>`; fa=` filter="url(#${u})"` }
  else if(o.mood==="ko"){ fl=`<filter id="${u}"><feColorMatrix type="saturate" values=".25"/></filter>`; fa=` filter="url(#${u})"` }
  const dc=e.d==="l"?" s2":e.d==="r"?" lt-fr":""; const an=anOf(id,S,e);
  return `<svg class="lt-svg lt-img${dc} lt-an-${an}${o.cls?" "+o.cls:""}" style="--ltd:${anDur(S,an)}s;--ltp:-${anPh(id)}s" viewBox="0 0 100 100" aria-hidden="true">${fl?`<defs>${fl}</defs>`:""}<g class="lt-shadow"><ellipse cx="50" cy="93" rx="${S.g===1?20:26}" ry="3.6" opacity=".13"/></g><g class="lt-b"><image href="${H(url)}" x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid meet"${fa}/></g>${o.shiny?spk(12,14,4.6,0)+spk(88,20,3.6,1)+spk(90,70,2.6,2):""}</svg>` };

/* v26: mỗi linh thú dùng ảnh có kiểu chuyển động riêng (tự chọn theo hệ, đổi được ở ✎ Chỉnh ảnh) */
const ANS={"":"Tự động theo hệ",tho:"Thở, nhún nhẹ",dam:"Thở nặng, chắc nịch",nhay:"Nhảy tưng tưng",phong:"Phồng xẹp tròn trịa",bay:"Bay lượn",lo:"Lơ lửng",chap:"Chập chờn như ma",boi:"Bơi, uốn lượn",dua:"Đung đưa như cây",lac:"Lắc lư rình rập",truon:"Trườn uốn mình",xoay:"Xoay nghiêng",rung:"Run rẩy (kén, vỏ)",dien:"Toé điện",lua:"Rực lửa",hut:"Hào quang huyền thoại",dung:"Đứng yên"};
/* luật tự chọn: theo hệ, rồi theo chỉ số (Tốc cao → nhảy, Thủ cao + chậm → thở nặng) — linh thú thêm sau tự theo luật này */
function anAuto(S){ const t=S.t||["none"], b=S.b||[50,50,50,50]; if(S.leg) return "hut"; if(t.includes("air")) return "bay";
  const m=({water:"boi",plant:"dua",elec:"dien",fire:"lua",light:"lo",shadow:"lac"})[t[0]]; if(m) return m;
  if(+b[3]>=80) return "nhay"; if(+b[2]>=75&&+b[3]<=55) return "dam"; return "tho" }
function anOf(id,S,e){ return e&&e.an&&ANS[e.an]?e.an:anAuto(S) }
function anDur(S,an){ const sp=+((S.b||[])[3])||60; const base={tho:2.6,dam:3.4,nhay:1.9,phong:2.8,bay:2.2,lo:3.4,chap:3.2,boi:3,dua:3.4,lac:2.6,truon:2.6,xoay:4,rung:1.6,dien:2.4,lua:2.4,hut:3.6,dung:3}[an]||2.6; return Math.max(1.4,base*(1.28-Math.min(110,sp)/250)).toFixed(2) }
/* v26b: hạt hiệu ứng quanh linh thú, theo hệ chính (6 hạt) + hệ phụ (3 hạt) + huyền thoại (hào quang) */
const FXS={"":"Tự động theo hệ",la:"Lá bay (草)",tan:"Tàn lửa (火)",bot:"Bong bóng (水)",set:"Tia điện (雷)",bui:"Bụi đất (土)",gio:"Vệt gió (風)",sao:"Lấp lánh (光)",khoi:"Khói đêm (影)",hao:"Hào quang",khong:"Không có hiệu ứng"};
const FXT={plant:"la",fire:"tan",water:"bot",elec:"set",earth:"bui",air:"gio",light:"sao",shadow:"khoi"};
const FXBACK={bui:1,khoi:1,hao:1};
function fxList(S,e){ if(e&&e.fx==="khong") return []; if(e&&e.fx&&FXS[e.fx]) return [[e.fx,6]].concat(S&&S.leg&&e.fx!=="hao"?[["hao",1]]:[]);
  const t=(S&&S.t)||["none"], L=[]; if(FXT[t[0]]) L.push([FXT[t[0]],6]); if(t[1]&&FXT[t[1]]&&FXT[t[1]]!==FXT[t[0]]) L.push([FXT[t[1]],3]); if(S&&S.leg) L.push(["hao",1]); return L }
function rng(seed){ let h=seed>>>0||1; return ()=>{ h^=h<<13; h>>>=0; h^=h>>17; h^=h<<5; h>>>=0; return (h%10000)/10000 } }
const R2=(r,a,b)=>+(a+r()*(b-a)).toFixed(2);
function px(k,r,i){ const dl=`animation-delay:-${R2(r,0,4)}s;animation-duration:${{la:R2(r,4,6.5),tan:R2(r,1.6,2.6),bot:R2(r,2.4,3.6),set:R2(r,1.8,3.2),bui:R2(r,1.8,2.8),gio:R2(r,1.4,2.3),sao:R2(r,1.6,2.8),khoi:R2(r,3,4.6),hao:2.8}[k]}s`;
  const g=(x,y,inner)=>`<g transform="translate(${x} ${y})">${inner}</g>`;
  if(k==="la"){ const c=["#69db7c","#40c057","#a9e34b","#8ce99a"][i%4]; return g(R2(r,14,86),R2(r,6,30),`<path class="lt-px lt-px-la" style="${dl};--sx:${R2(r,-10,10)}" fill="${c}" d="M0,-2.4Q2.1,0 0,2.4Q-2.1,0 0,-2.4Z"/>`) }
  if(k==="tan"){ const c=["#ffa94d","#ff922b","#ffd43b","#ff6b6b"][i%4]; return g(R2(r,28,72),R2(r,66,84),`<circle class="lt-px lt-px-tan" style="${dl};--sx:${R2(r,-6,6)}" r="${R2(r,1,1.8)}" fill="${c}"/>`) }
  if(k==="bot"){ return g(R2(r,18,82),R2(r,74,90),`<g class="lt-px lt-px-bot" style="${dl};--sx:${R2(r,-4,4)}"><circle r="${R2(r,1.5,2.6)}" fill="rgba(165,216,255,.22)" stroke="#a5d8ff" stroke-width=".6"/><circle cx="-.6" cy="-.6" r=".5" fill="#fff" opacity=".8"/></g>`) }
  if(k==="set"){ return g(R2(r,14,86),R2(r,18,78),`<path class="lt-px lt-px-set" style="${dl}" fill="none" stroke="#ffe066" stroke-width="1.1" stroke-linejoin="round" d="M0,0l2.4,2.6l-2,1.2l3,3.6"/>`) }
  if(k==="bui"){ return g(R2(r,28,72),R2(r,89,94),`<circle class="lt-px lt-px-bui" style="${dl};--sx:${R2(r,-12,12)}" r="${R2(r,1.8,3)}" fill="rgba(176,142,102,.5)"/>`) }
  if(k==="gio"){ return g(R2(r,12,70),R2(r,22,78),`<path class="lt-px lt-px-gio" style="${dl}" fill="none" stroke="rgba(255,255,255,.75)" stroke-width=".8" stroke-linecap="round" d="M-9,0Q0,-2.2 9,0"/>`) }
  if(k==="sao"){ const z=R2(r,1.4,2.6); return g(R2(r,12,88),R2(r,10,74),`<path class="lt-px lt-px-sao" style="${dl}" fill="${["#fff3bf","#ffe066","#e5dbff"][i%3]}" d="M0,${-z}Q0,0 ${z},0Q0,0 0,${z}Q0,0 ${-z},0Q0,0 0,${-z}Z"/>`) }
  if(k==="khoi"){ return g(R2(r,26,74),R2(r,70,88),`<ellipse class="lt-px lt-px-khoi" style="${dl};--sx:${R2(r,-5,5)}" rx="${R2(r,3.5,6)}" ry="${R2(r,2.4,3.4)}" fill="rgba(132,94,247,.3)"/>`) }
  if(k==="hao"){ return `<ellipse class="lt-px lt-px-hao" style="${dl}" cx="50" cy="92" rx="30" ry="5" fill="none" stroke="rgba(255,224,102,.8)" stroke-width="1.2"/>` }
  return "" }
function fxSvg(id,S,e){ const L=fxList(S,e); if(!L.length) return ["",""]; let h=11; for(const c of String(id)) h=(h*33+c.charCodeAt(0))>>>0; const r=rng(h); let b="", f="";
  L.forEach(([k,n])=>{ let s=""; for(let i=0;i<n;i++) s+=px(k,r,i); if(FXBACK[k]) b+=s; else f+=s }); if(L.some(x=>x[0]==="hao")){ let s=""; for(let i=0;i<3;i++) s+=px("sao",r,i); f+=s }
  return [b?`<g class="lt-amb">${b}</g>`:"",f?`<g class="lt-amb">${f}</g>`:""] }
function anPh(id){ let h=7; for(const c of String(id)) h=(h*31+c.charCodeAt(0))>>>0; return ((h%300)/100).toFixed(2) }

const draw0=A.draw;
A.draw=(id,o)=>{ o=o||{}; const out=draw0(id,o); if(o.goc||o.mood==="ko"||(o.cls&&/lt-sil/.test(o.cls))) return out; const S=A.SP[id]; if(!S) return out;
  const [b,f]=fxSvg(id,S,D.anh[id]); if(!b&&!f) return out; const i=out.indexOf('<g class="lt-b">'), j=out.lastIndexOf("</svg>"); if(i<0||j<0) return out;
  return out.slice(0,i)+b+out.slice(i,j)+f+out.slice(j) };

/* ================= đăng ký linh thú tự thêm ================= */
function fById(line,id){ return (line.forms||[]).find(z=>z.id===id) }
function depthOf(line,f){ let d=1, x=f; while(x&&x.tu&&fById(line,x.tu)&&d<8){ x=fById(line,x.tu); d++ } return d }
/* v25: dạng tự thêm nối vào sau một dòng có sẵn → cộng thêm số tầng của dòng gốc */
function extBase(line,f){ let x=f, k=0; while(x&&x.tu&&fById(line,x.tu)&&k<8){ x=fById(line,x.tu); k++ } if(!x||!x.tu||!ORIG[x.tu]) return 0; let b=1, y=A.SP[x.tu]; while(y&&y.pv&&A.SP[y.pv]&&b<8){ y=A.SP[y.pv]; b++ } return b }
function cleanB(b){ return [0,1,2,3].map(i=>Math.max(10,Math.min(160,Math.round(+((b||[])[i])||50)))) }
function applySua(){
  // trả 34 con có sẵn về gốc
  BUILTIN.forEach(id=>{ const S=A.SP[id], O=ORIG[id]; ["k","r","vi","d","jx","jv","cr"].forEach(k=>S[k]=O[k]); S.t=O.t.slice(); S.b=O.b.slice(); if(O.leg) S.leg=O.leg; else delete S.leg; delete S.hoc; delete S.nxs; delete S.pv; delete S.nx; delete S.ev });
  G.AREA.forEach((a,i)=>{ Object.keys(a.w).forEach(k=>delete a.w[k]); Object.assign(a.w,ORIGA[i].w); if(a.nt||Object.keys(ORIGA[i].nt).length){ a.nt=a.nt||{}; Object.keys(a.nt).forEach(k=>delete a.nt[k]); Object.assign(a.nt,ORIGA[i].nt) } });
  // sơ đồ tiến hoá: gốc, rồi đè phần đã sửa
  const par={}; BUILTIN.forEach(id=>{ const O=ORIG[id]; if(O.pv&&ORIG[O.pv]) par[id]={tu:O.pv,ev:ORIG[O.pv].ev,dk:""} });
  Object.entries(D.sua).forEach(([id,d])=>{ if(!ORIG[id]||!d) return; const S=A.SP[id];
    ["k","r","vi"].forEach(k=>{ if(typeof d[k]==="string"&&d[k].trim()) S[k]=d[k].trim() }); ["d","jx","jv"].forEach(k=>{ if(typeof d[k]==="string") S[k]=d[k] });
    if(Array.isArray(d.t)){ const t=d.t.filter((x,i,a)=>A.TY[x]&&a.indexOf(x)===i).slice(0,2); if(t.length) S.t=t }
    if(Array.isArray(d.b)) S.b=cleanB(d.b); if(+d.cr) S.cr=Math.max(.01,Math.min(.9,+d.cr)); if(d.leg!=null){ if(d.leg) S.leg=1; else delete S.leg } if(d.hoc&&FAMS[d.hoc]) S.hoc=d.hoc;
    if("tu" in d){ if(d.tu&&ORIG[d.tu]&&d.tu!==id) par[id]={tu:d.tu,ev:(par[id]||{}).ev||18,dk:""}; else delete par[id] }
    if(par[id]){ if(+d.ev) par[id].ev=Math.max(2,Math.min(60,+d.ev)); if(d.dk==="dem"||d.dk==="ngay"||d.dk==="da"||d.dk==="tt") par[id].dk=d.dk }
    if(d.o&&typeof d.o==="object"){ G.AREA.forEach(a=>{ delete a.w[id]; if(a.nt) delete a.nt[id] }); const o=d.o; if(o.a>=0&&G.AREA[o.a]){ const a=G.AREA[o.a]; if(o.dem){ a.nt=a.nt||{}; a.nt[id]=+o.w||8 } else a.w[id]=+o.w||8 } } });
  Object.entries(par).forEach(([id,p])=>{ let x=p.tu, k=0; while(x&&k<9){ if(x===id) return; x=par[x]&&par[x].tu; k++ } A.SP[id].pv=p.tu; const P=A.SP[p.tu]; (P.nxs=P.nxs||[]).push({to:id,ev:p.ev,dk:p.dk}) });
  BUILTIN.forEach(id=>{ const S=A.SP[id]; if(S.nxs&&S.nxs.length){ S.nx=S.nxs[0].to; S.ev=S.nxs[0].ev } else delete S.nxs }) }
function register(){
  CUST.forEach(id=>{ delete A.SP[id] }); CUST=[];
  applySua();
  const order=[];
  D.moi.forEach(line=>{ const fs=(line.forms||[]).filter(f=>f&&f.id); if(!fs.length) return; const maxd=Math.max(...fs.map(f=>depthOf(line,f)));
    fs.forEach(f=>{ const xb=extBase(line,f), dep=depthOf(line,f)+xb, kids=fs.filter(z=>z.tu===f.id); const t=(f.t||[]).filter((x,i,a)=>A.TY[x]&&a.indexOf(x)===i).slice(0,2);
      const g=xb?Math.min(3,dep):maxd===1?(f.leg?3:2):maxd===2?(dep===1?1:3):Math.min(3,dep);
      const S={id:f.id,k:f.k||"？",r:f.r||"",vi:f.vi||"",art:FAMS[f.hoc]?f.hoc:famFor(t[0]),v:Math.min(3,dep),g,t:t.length?t:["none"],b:cleanB(f.b),cr:Math.max(.01,Math.min(.9,+f.cr||.3)),
        d:f.d||"",jx:f.jx||"",jv:f.jv||"",leg:f.leg?1:0,tu:1,nxs:kids.map(z=>({to:z.id,ev:Math.max(2,Math.min(60,+z.ev||18)),dk:z.dk==="dem"||z.dk==="ngay"||z.dk==="da"||z.dk==="tt"?z.dk:""}))};
      if(f.tu&&fById(line,f.tu)) S.pv=f.tu; if(kids[0]){ S.nx=kids[0].id; S.ev=S.nxs[0].ev }
      if(f.tu&&!fById(line,f.tu)&&ORIG[f.tu]&&f.tu!==f.id){ const P=A.SP[f.tu]; S.pv=f.tu; P.nxs=(P.nxs||[]).filter(z=>z.to!==f.id).concat({to:f.id,ev:Math.max(2,Math.min(60,+f.ev||18)),dk:f.dk==="dem"||f.dk==="ngay"||f.dk==="da"||f.dk==="tt"?f.dk:""}); P.nx=P.nxs[0].to; P.ev=P.nxs[0].ev }
      A.SP[f.id]=S; CUST.push(f.id);
      const o=f.o; if(o&&o.a>=0&&G.AREA[o.a]){ const a=G.AREA[o.a]; if(o.dem){ a.nt=a.nt||{}; a.nt[f.id]=+o.w||8 } else a.w[f.id]=+o.w||8 } });
    // thứ tự trong sổ: dạng gốc rồi lần lượt các nhánh
    const root=fs.filter(f=>!f.tu||!fById(line,f.tu)); let q=root.slice(); const seen=new Set();
    while(q.length){ const f=q.shift(); if(seen.has(f.id)) continue; seen.add(f.id); order.push(f.id); q=q.concat(fs.filter(z=>z.tu===f.id)) }
    fs.forEach(f=>{ if(!seen.has(f.id)) order.push(f.id) }) });
  A.LIST.length=0; BUILTIN.forEach(x=>A.LIST.push(x)); order.forEach(x=>A.LIST.push(x)) }
register();

/* ================= ghi file vào thư mục sổ ================= */
const CAN_FS=typeof window.showDirectoryPicker==="function";
let HANDLE=null, OKDIR=false; const DL={}, DLX=new Set();
function idb(){ return new Promise((res,rej)=>{ const r=indexedDB.open("sln3-v22",1); r.onupgradeneeded=()=>r.result.createObjectStore("kv"); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error) }) }
async function kv(k,v){ const db=await idb(); return new Promise(res=>{ const tx=db.transaction("kv",v===undefined?"readonly":"readwrite"), st=tx.objectStore("kv"); const q=v===undefined?st.get(k):st.put(v,k); q.onsuccess=()=>res(q.result); q.onerror=()=>res(null) }) }
async function perm(h,ask){ const o={mode:"readwrite"}; try{ if(await h.queryPermission(o)==="granted") return true; if(ask&&await h.requestPermission(o)==="granted") return true }catch(e){} return false }
async function has(d,n,dir){ try{ if(dir) await d.getDirectoryHandle(n); else await d.getFileHandle(n); return true }catch(e){ return false } }
async function findSo(d){ if(await has(d,"index.html")&&await has(d,"data",1)) return d; for(const n of ["So-luyen-N3-web-GitHub","SoLuyenN3"]){ try{ const c=await d.getDirectoryHandle(n); if(await has(c,"index.html")) return c }catch(e){} } return null }
async function getDir(ask){ const d=await getDir0(ask); OKDIR=!!d; return d }
async function getDir0(ask){
  if(HANDLE&&await perm(HANDLE,ask)) return HANDLE;
  if(!HANDLE){ try{ const h=await kv("soDir"); if(h) HANDLE=h }catch(e){} }
  if(HANDLE&&await perm(HANDLE,ask)) return HANDLE;
  if(!ask||!CAN_FS) return null;
  let d; try{ d=await window.showDirectoryPicker({id:"so-luyen-n3",mode:"readwrite"}) }catch(e){ return null }
  const so=await findSo(d); if(!so){ alert("Thư mục vừa chọn không phải thư mục sổ (cần có index.html và thư mục data). Hãy chọn thư mục So-luyen-N3-web-GitHub."); return null }
  if(location.protocol==="file:"){ const here=decodeURIComponent(location.pathname.split("/").slice(-2,-1)[0]||""); if(here&&here!==so.name&&!confirm(`Sổ đang mở từ thư mục "${here}" nhưng bạn chọn "${so.name}". Vẫn ghi vào "${so.name}"?`)) return null }
  HANDLE=so; await kv("soDir",so).catch(()=>{}); return so }
async function wfile(name,data){
  if(!CAN_FS){ DL[name]=data; DLX.delete(name); return }
  const d=await getDir(true); if(!d) throw new Error("Chưa kết nối thư mục sổ");
  const ld=await d.getDirectoryHandle(DIRN,{create:true}); const fh=await ld.getFileHandle(name,{create:true}); const w=await fh.createWritable(); await w.write(data); await w.close() }
async function rmfile(name){ if(!name) return; if(!CAN_FS){ delete DL[name]; DLX.add(name); return } try{ const d=await getDir(true); const ld=await d.getDirectoryHandle(DIRN); await ld.removeEntry(name) }catch(e){} }
function manifestText(){ return "/* Linh thú tự thiết kế cho Sổ luyện N3 — tệp do mục \"Đổi hình & thêm linh thú\" trong game tự ghi.\n   anh: ảnh thay cho từng linh thú (f ảnh thường, s ảnh màu hiếm, d hướng nhìn) · sua: thông số đã sửa của linh thú có sẵn · moi: các dòng linh thú tự thêm. */\nwindow.LT_ANH="+JSON.stringify(D,null,1)+";\n" }
async function saveManifest(){ await wfile("danh-sach.js",manifestText()) }

/* ================= xử lý ảnh: xoá nền, cắt sát, căn vào khung ================= */
async function loadSrc(src){
  const url=typeof src==="string"?src:URL.createObjectURL(src); const img=new Image(); img.src=url; await img.decode();
  const k=Math.min(1,640/Math.max(img.naturalWidth,img.naturalHeight)); const w=Math.max(1,Math.round(img.naturalWidth*k)), h=Math.max(1,Math.round(img.naturalHeight*k));
  const c=document.createElement("canvas"); c.width=w; c.height=h; const x=c.getContext("2d",{willReadFrequently:true}); x.drawImage(img,0,0,w,h);
  let px=null; try{ px=x.getImageData(0,0,w,h).data }catch(e){}
  return {w,h,px,img,url,auto:px?analyze(px,w,h):{bg:false,col:null}} }
function analyze(px,w,h){ const n=Math.max(2,Math.min(8,Math.floor(Math.min(w,h)/20))); const cs=[]; let tr=0;
  [[0,0],[w-n,0],[0,h-n],[w-n,h-n]].forEach(([x0,y0])=>{ let r=0,g=0,b=0,a=0,k=0; for(let y=y0;y<y0+n;y++) for(let x=x0;x<x0+n;x++){ const i=(y*w+x)*4; r+=px[i]; g+=px[i+1]; b+=px[i+2]; a+=px[i+3]; k++ } if(a/k<40) tr++; cs.push([r/k,g/k,b/k]) });
  if(tr>=3) return {bg:false,col:null,alpha:true};
  const col=[0,1,2].map(j=>cs.reduce((s,c)=>s+c[j],0)/4); let md=0; cs.forEach(a=>cs.forEach(b=>{ md=Math.max(md,Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])) }));
  return {bg:md<60,col} }
function flood(px,w,h,col,tol){ const n=w*h, t2=tol*tol, seen=new Uint8Array(n), st=new Int32Array(n); let sp=0;
  const d2=i=>{ const a=i*4, r=px[a]-col[0], g=px[a+1]-col[1], b=px[a+2]-col[2]; return r*r+g*g+b*b };
  const push=i=>{ if(!seen[i]&&(px[i*4+3]<16||d2(i)<=t2)){ seen[i]=1; st[sp++]=i } };
  for(let x=0;x<w;x++){ push(x); push((h-1)*w+x) } for(let y=0;y<h;y++){ push(y*w); push(y*w+w-1) }
  while(sp){ const i=st[--sp], x=i%w; if(x>0) push(i-1); if(x<w-1) push(i+1); if(i>=w) push(i-w); if(i<n-w) push(i+w) }
  for(let i=0;i<n;i++) if(seen[i]) px[i*4+3]=0;
  for(let i=0;i<n;i++){ if(seen[i]) continue; const x=i%w; if(!((x>0&&seen[i-1])||(x<w-1&&seen[i+1])||(i>=w&&seen[i-w])||(i<n-w&&seen[i+w]))) continue;
    const a=Math.max(0,Math.min(1,(Math.sqrt(d2(i))-tol)/(tol*1.2))); if(a>=1) continue; const o=i*4; if(a<.05){ px[o+3]=0; continue }
    for(let c=0;c<3;c++) px[o+c]=Math.max(0,Math.min(255,(px[o+c]-col[c]*(1-a))/a)); px[o+3]=Math.round(px[o+3]*a) } }
function proc(S,o){ const {w,h}=S; const out=document.createElement("canvas"); out.width=out.height=OUT; const ctx=out.getContext("2d");
  let src, x0=0,y0=0,x1=w-1,y1=h-1;
  if(S.px){ const px=new Uint8ClampedArray(S.px); if(o.bg&&S.auto.col) flood(px,w,h,S.auto.col,o.tol);
    x0=w; y0=h; x1=-1; y1=-1; for(let y=0;y<h;y++) for(let x=0;x<w;x++) if(px[(y*w+x)*4+3]>24){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y }
    if(x1<0){ x0=0; y0=0; x1=w-1; y1=h-1 }
    src=document.createElement("canvas"); src.width=w; src.height=h; src.getContext("2d").putImageData(new ImageData(px,w,h),0,0) }
  else src=S.img;
  const sx=S.px?1:S.img.naturalWidth/w; const bw=x1-x0+1, bh=y1-y0+1;
  const k=Math.min(o.sc/100*OUT/bh,.93*OUT/bh,.98*OUT/bw); const dw=bw*k, dh=bh*k;
  ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality="high"; ctx.drawImage(src,x0*sx,y0*sx,bw*sx,bh*sx,(OUT-dw)/2,.94*OUT-dh,dw,dh); return out }
function enc(cv){ return new Promise(res=>cv.toBlob(b=>{ if(b&&b.type==="image/webp") res({blob:b,ext:"webp"}); else cv.toBlob(p=>res({blob:p,ext:"png"}),"image/png") },"image/webp",.86)) }
function defSc(id){ const S=A.SP[id]||{}; if(S.leg) return 92; return {1:62,2:76,3:90}[S.g]||76 }

/* ================= cửa sổ nổi riêng ================= */
let MW=null;
function mod(html){ unmod(); const r=$("#v18"); if(!r) return null; const w=document.createElement("div"); w.className="lt-modal v22m"; w.innerHTML=`<div class="lt-mbox">${html}<button type="button" class="lt-mx" data-v18="ltaclose" aria-label="Đóng">✕</button></div>`; r.appendChild(w); MW=w; return w }
function unmod(){ if(MW){ MW.remove(); MW=null } }
let ED_DONE=null;
V.act("ltaclose",()=>{ if(ED_DONE){ const f=ED_DONE; ED_DONE=null; f(null) } unmod() });

/* trình chỉnh ảnh: trả về {blob,ext,d,sc,bg,tol} hoặc {d} (chỉ đổi hướng) hoặc null */
function editor(id,title,src,def){ return new Promise(async res=>{
  let S; try{ S=await loadSrc(src) }catch(e){ note("Không mở được ảnh này."); res(null); return }
  const only=!S.px&&def.onlyDir; const o={bg:def.bg!=null?def.bg:S.auto.bg,tol:def.tol||42,sc:def.sc||defSc(id),d:def.d||"",an:def.an||"",fx:def.fx||""};
  const w=mod(`<div class="lt-ed"><h3 style="margin:0 0 6px">${title}</h3>
   <div class="lt-edpv"><div class="lt-edbox lt-edl"><i class="a"></i><span>nền sáng</span></div><div class="lt-edbox lt-edd"><i class="a"></i><span>nền tối</span></div>
    <div class="lt-edbox lt-eds"><i class="me"></i><i class="foe"></i><span>trong trận: bên bạn · bên đối thủ</span></div></div>
   ${only?`<p class="small muted">Trên máy này không đọc lại được ảnh đã lưu (sổ mở từ file). Ở đây chỉ đổi được hướng nhìn; muốn chỉnh cỡ / nền thì chọn lại ảnh gốc ở khay ảnh rồi bấm vào ô linh thú.</p>`:""}
   <div class="lt-edctl">${only?"":`<label><input type="checkbox" id="edBg" ${o.bg?"checked":""} ${S.auto.col?"":"disabled"}> Xoá nền ${S.auto.alpha?"(ảnh đã trong suốt)":S.auto.col?"":"(không nhận ra màu nền)"}</label>
    <label>Độ nhạy xoá nền <input type="range" id="edTol" min="10" max="120" value="${o.tol}"></label>
    <label>Cỡ trong khung <input type="range" id="edSc" min="35" max="100" value="${o.sc}"> <b id="edScV">${o.sc}%</b></label>`}
    <label>Hướng nhìn <select id="edDir"><option value="">Nhìn thẳng</option><option value="l">Quay sang trái</option><option value="r">Quay sang phải</option></select></label>
    <label>Chuyển động <select id="edAn">${Object.keys(ANS).map(k=>`<option value="${k}">${ANS[k]}${k===""&&A.SP[id]?" ("+ANS[anAuto(A.SP[id])]+")":""}</option>`).join("")}</select></label>
    <label>Hiệu ứng <select id="edFx">${Object.keys(FXS).map(k=>`<option value="${k}">${FXS[k]}${k===""&&A.SP[id]?" ("+(fxList(A.SP[id],{}).map(x=>FXS[x[0]].replace(/ \(.*\)/,"")).join(" + ")||"không có")+")":""}</option>`).join("")}</select></label></div>
   <p class="small muted" style="margin:4px 0">Gợi ý cỡ: dạng đầu ~62%, dạng giữa ~76%, dạng cuối ~90%, để thấy rõ con lớn dần khi tiến hoá.</p>
   <div><button type="button" class="v18-btn2 buy" data-v18="ltaedok">Dùng ảnh này</button><button type="button" class="v18-btn2" data-v18="ltaclose">Huỷ</button></div></div>`);
  if(!w){ res(null); return }
  w.querySelector("#edDir").value=o.d; w.querySelector("#edAn").value=o.an; w.querySelector("#edFx").value=o.fx;
  let cv=null, url="";
  const upd=()=>{ if(!only){ cv=proc(S,o); url=cv.toDataURL() } else url=S.url;
    const im=f=>`<img src="${url}" style="${f?"transform:scaleX(-1)":""}">`;
    w.querySelector(".lt-edl .a").innerHTML=im(); w.querySelector(".lt-edd .a").innerHTML=im();
    w.querySelector(".lt-eds .me").innerHTML=im(o.d==="l"); w.querySelector(".lt-eds .foe").innerHTML=im(o.d==="r");
    const v=w.querySelector("#edScV"); if(v) v.textContent=o.sc+"%" };
  const bind=(sel,k,f)=>{ const e=w.querySelector(sel); if(e) e.addEventListener(e.type==="range"?"input":"change",()=>{ o[k]=f(e); upd() }) };
  bind("#edBg","bg",e=>e.checked); bind("#edTol","tol",e=>+e.value); bind("#edSc","sc",e=>+e.value); bind("#edDir","d",e=>e.value); bind("#edAn","an",e=>e.value); bind("#edFx","fx",e=>e.value);
  upd();
  ED_DONE=res;
  V.act("ltaedok",async()=>{ const f=ED_DONE; ED_DONE=null; if(!f) return; if(only){ unmod(); f({d:o.d,an:o.an,fx:o.fx}); return } const r=await enc(cv); unmod(); f(Object.assign(r,{d:o.d,an:o.an,fx:o.fx,sc:o.sc,bg:o.bg,tol:o.tol})) }) }) }

/* ================= khay ảnh của bạn ================= */
let TRAY=[], SEL=-1;
const natural=(a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true,sensitivity:"base"});
function setTray(files){ TRAY.forEach(t=>URL.revokeObjectURL(t.url)); TRAY=[...files].filter(f=>/^image\//.test(f.type)||/\.(jpe?g|png|webp|gif|bmp)$/i.test(f.name)).sort(natural).map(f=>({name:f.name,file:f,url:URL.createObjectURL(f),used:""})); SEL=-1 }
let PICK1=null;
function inputs(){ if($("#ltaDirIn")) return;
  const a=document.createElement("input"); a.type="file"; a.id="ltaDirIn"; a.hidden=true; a.setAttribute("webkitdirectory",""); a.multiple=true;
  a.addEventListener("change",()=>{ setTray(a.files); a.value=""; V.show(V.UI.scr==="ltmoi"?"ltmoi":"ltanh") });
  const b=document.createElement("input"); b.type="file"; b.id="ltaOneIn"; b.hidden=true; b.accept="image/*";
  b.addEventListener("change",()=>{ const f=b.files[0]; b.value=""; if(PICK1){ const p=PICK1; PICK1=null; p(f||null) } });
  document.body.append(a,b) }
function pickOne(){ return new Promise(res=>{ inputs(); PICK1=res; $("#ltaOneIn").click() }) }
async function srcFor(){ if(SEL>=0&&TRAY[SEL]){ const t=TRAY[SEL]; return {file:t.file,name:t.name,t} } const f=await pickOne(); return f?{file:f,name:f.name}:null }
function trayHTML(){ return `<div class="lt-tray">${TRAY.length?TRAY.map((t,i)=>`<button type="button" class="lt-tim${i===SEL?" on":""}" data-v18="ltasel" data-i="${i}" title="${H(t.name)}"><img src="${t.url}" alt=""><small>${H(t.name)}</small>${t.used?`<em>✓ ${H(t.used)}</em>`:""}</button>`).join(""):`<p class="small muted" style="margin:6px">Chưa có ảnh. Bấm <b>📂 Chọn thư mục ảnh</b> để mở thư mục chứa ảnh bạn thiết kế (600×600 .jpg là được).</p>`}</div>` }
V.act("ltasel",b=>{ const i=+b.dataset.i; SEL=SEL===i?-1:i; document.querySelectorAll(".lt-tim").forEach((e,k)=>e.classList.toggle("on",k===SEL)) });
V.act("ltadir",()=>{ inputs(); $("#ltaDirIn").click() });

/* ================= lưu / bỏ ảnh của một linh thú ================= */
async function saveImg(id,sh,r,srcName,noMan){ const e=D.anh[id]||(D.anh[id]={});
  if(r.blob){ const name=`${id}${sh?"-hiem":""}.${r.ext}`, old=sh?e.s:e.f; await wfile(name,r.blob); if(old&&old!==name) await rmfile(old);
    const h=Date.now().toString(36), key=sh?id+"|s":id; if(BLOB[key]) URL.revokeObjectURL(BLOB[key]); BLOB[key]=URL.createObjectURL(r.blob);
    if(sh){ e.s=name; e.hs=h } else { e.f=name; e.h=h; if(srcName) e.src=srcName; if(r.sc) e.sc=r.sc } }
  if(!sh&&r.d!=null){ if(r.d) e.d=r.d; else delete e.d }
  if(!sh&&r.an!=null){ if(r.an) e.an=r.an; else delete e.an }
  if(!sh&&r.fx!=null){ if(r.fx) e.fx=r.fx; else delete e.fx }
  if(!noMan) await saveManifest() }
async function dropImg(id,noMan){ const e=D.anh[id]; if(!e) return; await rmfile(e.f); await rmfile(e.s); delete D.anh[id]; delete BLOB[id]; delete BLOB[id+"|s"]; if(!noMan) await saveManifest() }
async function needDir(){ if(!CAN_FS) return true; const d=await getDir(true); if(!d){ note("Chưa kết nối thư mục sổ nên chưa lưu được."); return false } return true }

async function putImg(id,sh){ const s=await srcFor(); if(!s) return; const S=A.SP[id]; const e=D.anh[id]||{};
  const r=await editor(id,`${sh?"Ảnh màu hiếm cho":"Ảnh cho"} <span class="jp">${H(S.k)}</span> <small class="muted">#${String(A.LIST.indexOf(id)+1).padStart(3,"0")} · ${H(s.name)}</small>`,s.file,{d:e.d,an:e.an,fx:e.fx,sc:sh&&e.sc?e.sc:undefined});
  if(!r||!await needDir()) return; try{ await saveImg(id,sh,r,s.name); if(s.t) s.t.used=String(A.LIST.indexOf(id)+1).padStart(3,"0"); SEL=-1; note(`Đã lưu ảnh cho ${S.k}.`) }catch(err){ note("Lỗi khi lưu: "+err.message) } V.show("ltanh") }
V.act("ltaput",b=>putImg(b.dataset.sp,false));
V.act("ltahiem",b=>{ if(!(D.anh[b.dataset.sp]||{}).f){ note("Thay ảnh thường trước, rồi mới thêm ảnh màu hiếm."); return } putImg(b.dataset.sp,true) });
V.act("ltaed",async b=>{ const id=b.dataset.sp, e=D.anh[id]; if(!e||!e.f) return putImg(id,false);
  const t=TRAY.find(x=>x.name===e.src); const src=t?t.file:imgUrl(id,false); const S=A.SP[id];
  const r=await editor(id,`Chỉnh ảnh <span class="jp">${H(S.k)}</span>`,src,{d:e.d,an:e.an,fx:e.fx,sc:e.sc,onlyDir:!t}); if(!r||!await needDir()) return;
  try{ await saveImg(id,false,r,t?t.name:null); note("Đã lưu.") }catch(err){ note("Lỗi khi lưu: "+err.message) } V.show("ltanh") });
V.act("ltaundo",async b=>{ const id=b.dataset.sp; if(!await needDir()) return; if(!confirm(`Bỏ ảnh riêng của ${A.SP[id].k}, quay về hình vẽ sẵn?`)) return; await dropImg(id); note("Đã về hình gốc."); V.show("ltanh") });

/* tự ghép cả khay ảnh theo tên file: 001.jpg, 002-hiem.jpg, 双葉.jpg, futaba.png … */
function parseName(n){ let s=n.replace(/\.[^.]+$/,"").normalize("NFC").trim(), sh=false; const m=s.match(/^(.*?)[\s_-]+(hiem|hiếm|shiny)$/i); if(m){ s=m[1]; sh=true }
  let id=null; const d=s.match(/^#?0*(\d{1,3})$/); if(d) id=A.LIST[+d[1]-1]||null;
  if(!id){ const low=s.toLowerCase(); id=A.LIST.find(x=>x.toLowerCase()===low)||A.LIST.find(x=>A.SP[x].k===s)||A.LIST.find(x=>A.SP[x].r===s)||null }
  return id?{id,sh}:null }
V.act("ltaauto",async()=>{ if(!TRAY.length){ note("Chọn thư mục ảnh trước."); return }
  const plan=[]; TRAY.forEach(t=>{ const p=parseName(t.name); if(p) plan.push(Object.assign({t},p)) }); plan.sort((a,b)=>a.sh-b.sh);
  if(!plan.length){ alert("Không file nào đặt tên theo số (001.jpg, 002.jpg…) hoặc theo tên linh thú (双葉.jpg…). Bấm từng ảnh rồi bấm vào ô linh thú để thay."); return }
  if(!await needDir()) return;
  if(!confirm(`Ghép ${plan.length} ảnh theo tên file:\n`+plan.slice(0,14).map(p=>`#${String(A.LIST.indexOf(p.id)+1).padStart(3,"0")} ${A.SP[p.id].k}${p.sh?" (màu hiếm)":""} ← ${p.t.name}`).join("\n")+(plan.length>14?`\n… và ${plan.length-14} ảnh nữa`:"")+"\n\nGame tự xoá nền và căn cỡ; sau đó vẫn chỉnh từng con được.")) return;
  let ok=0;
  for(const p of plan){ note(`Đang xử lý ${ok+1}/${plan.length}: ${p.t.name}`);
    try{ if(p.sh&&!(D.anh[p.id]||{}).f) continue; const S=await loadSrc(p.t.file); const e=D.anh[p.id]||{}; const o={bg:S.auto.bg,tol:42,sc:p.sh&&e.sc?e.sc:defSc(p.id)};
      const r=await enc(proc(S,o)); r.sc=o.sc; await saveImg(p.id,p.sh,r,p.t.name,true); p.t.used=String(A.LIST.indexOf(p.id)+1).padStart(3,"0"); ok++ }catch(err){ console.warn("[v22]",p.t.name,err) } }
  try{ await saveManifest() }catch(err){ note("Lỗi khi lưu danh sách: "+err.message) }
  V.show("ltanh"); note(`Đã ghép ${ok}/${plan.length} ảnh. Bấm ✎ ở từng con nếu muốn chỉnh cỡ hoặc hướng nhìn.`) });
V.act("ltaconn",async()=>{ const d=await getDir(true); note(d?`Đã kết nối thư mục sổ: ${d.name}`:"Chưa kết nối."); V.show(V.UI.scr) });

/* tải gói (trình duyệt không ghi thẳng được vào thư mục) */
const CT=(()=>{ const a=[]; for(let n=0;n<256;n++){ let c=n; for(let k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; a[n]=c>>>0 } return a })();
function crc(u){ let c=0xFFFFFFFF; for(let i=0;i<u.length;i++) c=CT[(c^u[i])&255]^(c>>>8); return (c^0xFFFFFFFF)>>>0 }
function zip(fs){ const en=new TextEncoder(), ps=[], cd=[]; let off=0, cl=0;
  fs.forEach(([n,d])=>{ const nm=en.encode(n), c=crc(d), l=new DataView(new ArrayBuffer(30)), h=new DataView(new ArrayBuffer(46));
    l.setUint32(0,0x04034b50,true); l.setUint16(4,20,true); l.setUint16(6,0x0800,true); l.setUint16(12,23917,true); l.setUint32(14,c,true); l.setUint32(18,d.length,true); l.setUint32(22,d.length,true); l.setUint16(26,nm.length,true);
    ps.push(new Uint8Array(l.buffer),nm,d);
    h.setUint32(0,0x02014b50,true); h.setUint16(4,20,true); h.setUint16(6,20,true); h.setUint16(8,0x0800,true); h.setUint16(14,23917,true); h.setUint32(16,c,true); h.setUint32(20,d.length,true); h.setUint32(24,d.length,true); h.setUint16(28,nm.length,true); h.setUint32(42,off,true);
    cd.push(new Uint8Array(h.buffer),nm); cl+=46+nm.length; off+=30+nm.length+d.length });
  const e=new DataView(new ArrayBuffer(22)); e.setUint32(0,0x06054b50,true); e.setUint16(8,fs.length,true); e.setUint16(10,fs.length,true); e.setUint32(12,cl,true); e.setUint32(16,off,true);
  return new Blob(ps.concat(cd,[new Uint8Array(e.buffer)]),{type:"application/zip"}) }
V.act("ltazip",async()=>{ const en=new TextEncoder(), fs=[[DIRN+"/danh-sach.js",en.encode(manifestText())]];
  for(const [n,d] of Object.entries(DL)){ if(n==="danh-sach.js") continue; fs.push([DIRN+"/"+n,d instanceof Blob?new Uint8Array(await d.arrayBuffer()):en.encode(String(d))]) }
  if(DLX.size) fs.push([DIRN+"/CAN-XOA.txt",en.encode("Các ảnh cũ không còn dùng, có thể xoá trong thư mục linh-thu:\n"+[...DLX].join("\n")+"\n")]);
  const a=document.createElement("a"); a.href=URL.createObjectURL(zip(fs)); a.download="linh-thu.zip"; document.body.appendChild(a); a.click(); a.remove();
  note("Đã tải linh-thu.zip: giải nén vào thư mục sổ (cạnh index.html), đồng ý ghi đè.") });

/* ================= màn "Đổi hình & thêm linh thú" ================= */
const num=id=>String(A.LIST.indexOf(id)+1).padStart(3,"0");
function lineRows(root){ const rows=[[root]], lab={}; for(let k=0;k<5;k++){ const nx=[]; rows[k].forEach(x=>G.branches(x).forEach(b=>{ if(!nx.includes(b.to)){ nx.push(b.to); lab[b.to]=`Lv ${b.ev}${b.dk==="dem"?" · đêm":b.dk==="ngay"?" · ngày":b.dk==="da"?" · đá":b.dk==="tt"?" · ♥":""}` } })); if(!nx.length) break; rows.push(nx) } return {rows,lab} }
function allLines(){ const seen=new Set(), out=[];
  A.LIST.forEach(id=>{ if(seen.has(id)) return; let r=id; for(let k=0;k<8&&A.SP[r].pv&&A.SP[A.SP[r].pv];k++) r=A.SP[r].pv; const L=lineRows(r); [].concat(...L.rows).forEach(x=>seen.add(x)); seen.add(id); out.push(Object.assign({root:r},L)) });
  return out }
function card(id,lab){ const S=A.SP[id], e=D.anh[id]||{}; return `<div class="lt-fc${e.f?" own":""}"><em class="no">#${num(id)}</em>
  <button type="button" class="lt-fcart" data-v18="ltaput" data-sp="${id}" title="Bấm để thay ảnh (ảnh đang chọn ở khay, hoặc chọn file)">${A.draw(id)}</button>
  <b class="jp">${H(S.k)}</b><small>${H(S.vi)}</small>${lab?`<i>${H(lab)}</i>`:""}
  <div class="lt-fcb"><button type="button" data-v18="ltaput" data-sp="${id}" title="Thay ảnh">🖼</button>${e.f?`<button type="button" data-v18="ltaed" data-sp="${id}" title="Chỉnh cỡ / hướng nhìn">✎</button><button type="button" data-v18="ltahiem" data-sp="${id}" title="Ảnh màu hiếm${e.s?" (đã có)":""}">${e.s?"✦":"✧"}</button><button type="button" data-v18="ltaundo" data-sp="${id}" title="Về hình gốc">↺</button>`:""}</div></div>` }
let TRIED=false;
V.screen("ltanh",function(m){ V.title(`<span class="jp">言霊の森</span> Đổi hình & thêm linh thú`); inputs(); if(CAN_FS&&!TRIED){ TRIED=true; getDir(false).then(d=>{ if(d&&V.UI.scr==="ltanh") V.show("ltanh") }).catch(()=>{}) }
  const own=Object.keys(D.anh).filter(k=>D.anh[k].f&&A.SP[k]).length; const pend=!CAN_FS&&Object.keys(DL).length;
  m.innerHTML=`<div class="v18-wrap lt-wrap lt-ws">
  <p class="small muted" style="margin:0 0 6px">Thay hình bất kỳ linh thú nào bằng ảnh bạn thiết kế, hoặc thêm dòng linh thú mới. Bấm một ảnh ở khay rồi bấm vào ô linh thú để thay; game tự xoá nền trắng và căn cỡ. Đặt tên file theo số (<b>001.jpg</b>, <b>002-hiem.jpg</b> cho màu hiếm…) thì bấm <b>✨ Tự ghép</b> là xong cả thư mục. Đang dùng ảnh riêng: <b>${own}</b> · linh thú tự thêm: <b>${CUST.length}</b>.</p>
  <div class="lt-wsbar">${CAN_FS?`<button type="button" class="v18-btn2${OKDIR?"":" buy"}" data-v18="ltaconn">${OKDIR?`📁 Thư mục sổ: ${H(HANDLE.name)} ✓`:"📁 Kết nối thư mục sổ"}</button>`:`<span class="small muted">Trình duyệt này không ghi thẳng vào thư mục được: sau khi thay, bấm <b>Tải linh-thu.zip</b> và giải nén vào thư mục sổ. (Chrome / Edge trên máy tính thì ghi thẳng được.)</span>`}
   <button type="button" class="v18-btn2" data-v18="ltadir">📂 Chọn thư mục ảnh</button><button type="button" class="v18-btn2" data-v18="ltaauto" ${TRAY.length?"":"disabled"}>✨ Tự ghép theo tên file</button>
   <button type="button" class="v18-btn2 buy" data-v18="ltanew">＋ Thêm linh thú mới</button>${pend?`<button type="button" class="v18-btn2 buy" data-v18="ltazip">⬇ Tải linh-thu.zip (${Object.keys(DL).length} file)</button>`:""}</div>
  <p class="small" id="ltaMsg" style="min-height:1.4em;margin:4px 0;color:#FFE3A3"></p>
  ${trayHTML()}
  <div class="lt-lines">${allLines().map(L=>{ const cu=L.root.indexOf("tu_")===0; const ids=[].concat(...L.rows);
    return `<div class="lt-line${cu?" cu":""}"><div class="lt-lhd"><b>#${num(ids[0])}${ids.length>1?"–"+num(ids[ids.length-1]):""}</b> ${L.rows.map(g=>g.map(x=>`<span class="jp">${H(A.SP[x].k)}</span>`).join(" / ")).join(" → ")}${cu?` <span class="lt-tag">tự thêm</span><button type="button" class="v18-btn2" data-v18="ltaedit" data-l="${H(lineOf(L.root).id)}">✎ Sửa thông số</button>`:`${ids.some(x=>D.sua[x])?' <span class="lt-tag">đã sửa</span>':""}<button type="button" class="v18-btn2" data-v18="ltaedit" data-g="${L.root}">✎ Sửa thông số</button>`}</div>
     <div class="lt-forms">${L.rows.map(g=>`<div class="lt-col">${g.map(x=>card(x,L.lab[x])).join("")}</div>`).join(`<b class="lt-arr">›</b>`)}</div></div>` }).join("")}</div></div>` });
V.screen("ltanhBack",()=>V.show("lt"));

/* ================= thêm / sửa dòng linh thú ================= */
function lineOf(fid){ return D.moi.find(l=>(l.forms||[]).some(f=>f.id===fid)) }
let ED=null;  // {line, pend:{fid:{n:{…},s:{…}}}, isNew, gone:[]}
const newId=()=>"tu_"+Date.now().toString(36).slice(-5)+Math.random().toString(36).slice(2,4);
function suggest(line,f){ const d=depthOf(line,f), md=Math.max(...line.forms.map(z=>depthOf(line,z)));
  const T=md===1?(f.leg?390:230):md===2?[195,310][d-1]||310:[185,250,330][d-1]||330;
  const w=[1,1,1,1].map(()=>.85+Math.random()*.3), s=w.reduce((a,b)=>a+b,0); f.b=w.map(x=>Math.round(x/s*T)); f.b[0]+=T-f.b.reduce((a,b)=>a+b,0);
  f.cr=md===1?(f.leg?.03:.25):md===2?[.35,.1][d-1]||.1:[.45,.2,.06][d-1]||.06 }
function newForm(line,i){ const f={id:line.id+"_"+(++line.nf),k:"",r:"",vi:"",t:[],hoc:"koma",b:[50,50,50,50],cr:.3,o:null,leg:0,d:"",jx:"",jv:""};
  if(i>0){ const p=line.forms[i-1]; f.tu=p.id; f.ev=depthOf(line,p)===1?18:26; f.t=(p.t||[]).slice(); f.hoc=p.hoc;
    if(depthOf(line,p)===2){ if(+p.ev===18) p.ev=12 } }
  else f.o={a:0,w:8,dem:0};
  line.forms.push(f); suggest(line,f); return f }
V.act("ltanew",()=>{ const line={id:newId(),nf:0,forms:[]}; newForm(line,0); ED={line,pend:{},isNew:true,gone:[]}; V.show("ltmoi") });
function gocLine(root){ const L=lineRows(root), ids=[].concat(...L.rows); const forms=ids.map(id=>{ if(!ORIG[id]){ const xl=lineOf(id), xf=xl&&fById(xl,id); return xf?Object.assign(JSON.parse(JSON.stringify(xf)),{o:xf.o?Object.assign({},xf.o):{a:-1,w:8,dem:0}}):null }
    const S=A.SP[id], d=D.sua[id]||{}; const p=S.pv&&ids.includes(S.pv)?S.pv:""; const br=p?(A.SP[p].nxs||[{to:id,ev:A.SP[p].ev,dk:""}]).find(x=>x.to===id)||{ev:A.SP[p].ev,dk:""}:null;
    return {id,k:S.k,r:S.r,vi:S.vi,t:S.t.slice(),b:S.b.slice(),cr:S.cr,leg:S.leg?1:0,hoc:S.hoc||S.art,_hoc:1,d:S.d||"",jx:S.jx||"",jv:S.jv||"",tu:p,ev:br?br.ev:undefined,dk:br?br.dk:"",o:d.o?Object.assign({},d.o):{a:-2,w:8,dem:0}} });
  const ex=D.moi.find(l=>l.ext===root); return {id:ex?ex.id:newId(),nf:ex?(+ex.nf||ex.forms.length):0,root,goc:1,forms:forms.filter(Boolean)} }
V.act("ltaedit",b=>{ if(b.dataset.g){ ED={line:gocLine(b.dataset.g),pend:{},isNew:false,gone:[],goc:true}; V.show("ltmoi"); return } const l=D.moi.find(x=>x.id===b.dataset.l); if(!l) return; ED={line:JSON.parse(JSON.stringify(l)),pend:{},isNew:false,gone:[]}; V.show("ltmoi") });
function opt(v,t,cur){ return `<option value="${H(v)}"${String(v)===String(cur)?" selected":""}>${H(t)}</option>` }
function tyOpts(cur,blank){ return (blank?opt("","— không —",cur):"")+TYPES.map(t=>opt(t,`${A.TY[t].k} ${A.TY[t].n}`,cur)).join("") }
function chartHTML(){ const ts=TYPES.filter(t=>t!=="none"); return `<table class="lt-chart"><tr><th>Đánh bằng</th><th>Mạnh với ×2</th><th>Yếu trước ×½</th></tr>${ts.map(t=>`<tr><td>${A.badge(t,11)}</td><td>${A.CH[t][0].map(x=>A.badge(x,11)).join("")}</td><td>${A.CH[t][1].map(x=>A.badge(x,11)).join("")}</td></tr>`).join("")}</table><p class="small muted">Linh thú 2 hệ thì nhân dồn (×4, ×¼). Chiêu cùng hệ với linh thú mạnh thêm ×1,25. Hệ 無 Thường không khắc ai, không bị ai khắc.</p>` }
function prevImg(f,sh){ const p=(ED.pend[f.id]||{})[sh?"s":"n"]; if(p) return p.url; const e=D.anh[f.id]; if(!e) return null; return imgUrl(f.id,sh) }
function formCard(f,i){ const line=ED.line, md=depthOf(line,f), pi=prevImg(f,false), ps=prevImg(f,true); const b=f.b||[50,50,50,50]; const o=f.o||{a:-1,w:8,dem:0};
  return `<div class="lt-mf" data-i="${i}"><div class="lt-mfhd"><b>Dạng ${i+1}</b> <small class="muted">${!f.tu?"dạng gốc":`tầng ${md}`}${A.LIST.includes(f.id)?` · #${num(f.id)}`:" · mới"}${D.sua[f.id]?" · đã sửa":""}</small>${i>0&&!(ED.goc&&ORIG[f.id])?`<button type="button" class="v18-btn2" data-v18="ltamdel" data-i="${i}">✕ Bỏ dạng này</button>`:""}</div>
   <div class="lt-mfart"><button type="button" class="lt-mfimg" data-v18="ltamimg" data-i="${i}" title="Chọn ảnh">${pi?`<img src="${H(pi)}" alt="">`:ED.goc?A.draw(f.id,{goc:1}):`<span>＋ Ảnh</span>`}</button>
    <div><button type="button" class="v18-btn2" data-v18="ltamimg" data-i="${i}">🖼 ${pi?"Đổi ảnh":"Chọn ảnh"}</button><button type="button" class="v18-btn2" data-v18="ltamhiem" data-i="${i}" ${pi?"":"disabled"}>${ps?"✦ Đổi ảnh màu hiếm":"✧ Ảnh màu hiếm"}</button>
    <p class="small muted" style="margin:2px 0">${pi?"":ED.goc?"Đang dùng hình vẽ sẵn của game.":"Chưa có ảnh: game dùng hình vẽ tạm cùng hệ."}${ps?"":" Không có ảnh màu hiếm thì game tự đổi màu ảnh thường."}</p></div></div>
   <div class="lt-mfg">
    <label>Tên tiếng Nhật *<input data-f="k" value="${H(f.k)}" placeholder="子狐"></label>
    <label>Cách đọc (hiragana) *<input data-f="r" value="${H(f.r)}" placeholder="こぎつね"></label>
    <label>Nghĩa tiếng Việt<input data-f="vi" value="${H(f.vi)}" placeholder="cáo con"></label>
    <label>Hệ chính *<select data-f="t0">${tyOpts((f.t||[])[0]||"",false).replace("<option",'<option value="" '+((f.t||[])[0]?"":"selected ")+'disabled>— chọn —</option><option')}</select></label>
    <label>Hệ phụ<select data-f="t1">${tyOpts((f.t||[])[1]||"",true)}</select></label>
    ${i>0?`<label>Tiến hoá từ<select data-f="tu">${ED.goc?opt("","— không (thành dạng gốc riêng)",f.tu||""):""}${line.forms.slice(0,i).map((z,k)=>opt(z.id,`Dạng ${k+1}${z.k?" · "+z.k:""}`,f.tu)).join("")}</select></label>
    ${f.tu?`<label>ở cấp<input type="number" data-f="ev" min="2" max="60" value="${+f.ev||18}"></label>
    <label>Điều kiện<select data-f="dk">${opt("","Chỉ cần đủ cấp",f.dk||"")}${opt("ngay","Lên cấp vào ban ngày",f.dk||"")}${opt("dem","Lên cấp vào ban đêm (sau 18h)",f.dk||"")}${opt("da","Đủ cấp + dùng 進化の石 Đá tiến hoá",f.dk||"")}${opt("tt","Đủ cấp + thân thiết ♥♥♥ (160/255)",f.dk||"")}</select></label>`:""}`:""}
   </div>
   <div class="lt-mfst"><span>Chỉ số gốc</span>${["Máu","Công","Thủ","Tốc"].map((n,k)=>`<label>${n}<input type="number" data-f="b${k}" min="10" max="160" value="${b[k]}"></label>`).join("")}<b class="sum">Tổng ${b.reduce((a,c)=>a+(+c||0),0)}</b><small class="spx" title="Không cần điền: game tự tính từ Công / Thủ, bộ chiêu và hệ">${spxTxt(f)}</small><button type="button" class="v18-btn2" data-v18="ltamgoi" data-i="${i}">Gợi ý</button></div>
   <div class="lt-mfg">
    <label>Độ khó bắt<select data-f="cr">${CR.map(([v,t])=>opt(v,t,f.cr)).join("")}${CR.some(c=>c[0]===+f.cr)?"":opt(f.cr,"Tuỳ chỉnh "+f.cr,f.cr)}</select></label>
    <label>Gặp ở<select data-f="oa">${ED.goc&&ORIG[f.id]?opt(-2,"Giữ như cũ"+(origWhere(f.id)?": "+origWhere(f.id):" (không gặp ngoài rừng)"),o.a):""}${opt(-1,"Không gặp ngoài rừng",o.a)}${G.AREA.map((a,k)=>opt(k,`${a.jp} ${a.n} · Lv ${a.L[0]}–${a.L[1]}`,o.a)).join("")}</select></label>
    <label>Độ hiếm<select data-f="ow">${RARE.map(([v,t])=>opt(v,t,o.w)).join("")}</select></label>
    <label>Lúc nào<select data-f="od">${opt(0,"Cả ngày lẫn đêm",o.dem?1:0)}${opt(1,"Chỉ ban đêm (sau 18h)",o.dem?1:0)}</select></label>
    <label>Bộ chiêu<select data-f="hoc">${Object.keys(FAMS).map(k=>opt(k,FAMS[k],f.hoc)).join("")}</select></label>
    <label class="ck"><input type="checkbox" data-f="leg" ${f.leg?"checked":""}> Huyền thoại</label>
   </div>
   <details><summary>Mô tả và câu ví dụ (không bắt buộc)</summary><div class="lt-mfg">
    <label class="w">Mô tả<textarea data-f="d" rows="2">${H(f.d)}</textarea></label>
    <label class="w">Câu ví dụ tiếng Nhật (có tên con)<input data-f="jx" value="${H(f.jx)}" placeholder="子狐が森で遊んでいる。"></label>
    <label class="w">Nghĩa câu<input data-f="jv" value="${H(f.jv)}" placeholder="Cáo con đang chơi trong rừng."></label></div></details></div>` }
function treeHTML(){ const line=ED.line, roots=line.forms.filter(f=>!f.tu); const lv=[]; let cur=roots;
  for(let k=0;k<6&&cur.length;k++){ lv.push(cur); cur=line.forms.filter(f=>cur.some(c=>c.id===f.tu)) }
  return `<div class="lt-tree">${lv.map(g=>`<div class="lt-col">${g.map(f=>{ const i=line.forms.indexOf(f), p=prevImg(f,false); return `<div class="lt-tn">${p?`<img src="${H(p)}" alt="">`:ED.goc?A.draw(f.id,{goc:1}):`<span class="ph">?</span>`}<small>Dạng ${i+1}${f.k?" · "+H(f.k):""}</small>${f.tu?`<em>Lv ${+f.ev||"?"}${f.dk==="dem"?" · đêm":f.dk==="ngay"?" · ngày":f.dk==="da"?" · đá":f.dk==="tt"?" · ♥":""}</em>`:""}</div>` }).join("")}</div>`).join(`<b class="lt-arr">›</b>`)}</div>` }
V.screen("ltmoi",function(m){ if(!ED) return V.show("ltanh"); inputs(); V.title(`<span class="jp">言霊の森</span> ${ED.isNew?"Thêm linh thú mới":ED.goc?"Sửa thông số linh thú có sẵn":"Sửa dòng linh thú"}`); const line=ED.line;
  m.innerHTML=`<div class="v18-wrap lt-wrap lt-ws lt-moi">
   ${ED.goc?"":`<p class="small muted" style="margin:0 0 6px">Thêm từng dạng từ trái sang phải. Dạng 2 trở đi chọn <b>tiến hoá từ dạng nào, ở cấp mấy</b>; nhiều dạng cùng tiến hoá từ một dạng thì thành nhánh, và khi đủ điều kiện người chơi được chọn nhánh. Chỉ cần ảnh, tên và hệ; các mục khác đã điền sẵn theo mức của game.</p>`}
   ${treeHTML()}
   ${ED.goc?`<p class="small" style="margin:0 0 6px;color:#FFE3A3">Đây là dòng có sẵn của game. Sửa gì cũng được; bấm <b>↺ Về thông số gốc</b> để trả lại như ban đầu (ảnh riêng và dạng tự thêm giữ nguyên). Muốn dòng có thêm tầng tiến hoá thì bấm <b>＋ Thêm dạng</b>: dạng mới tiến hoá tiếp từ dạng bạn chọn. Tên mới nên vẫn là một từ tiếng Nhật thật để học.</p>`:""}
   <div class="lt-wsbar"><button type="button" class="v18-btn2" data-v18="ltamadd">＋ Thêm dạng</button><button type="button" class="v18-btn2" data-v18="ltadir">📂 Chọn thư mục ảnh</button>
    <button type="button" class="v18-btn2 buy" data-v18="ltamsave">💾 Lưu dòng linh thú</button><button type="button" class="v18-btn2" data-v18="ltamcancel">Huỷ</button>${ED.goc?`<button type="button" class="v18-btn2" data-v18="ltamreset">↺ Về thông số gốc</button>`:ED.isNew?"":`<button type="button" class="v18-btn2" data-v18="ltamrm">🗑 Xoá cả dòng</button>`}</div>
   <p class="small" id="ltaMsg" style="min-height:1.4em;margin:4px 0;color:#FFE3A3"></p>
   ${TRAY.length?`<p class="small muted" style="margin:0">Bấm một ảnh ở khay rồi bấm ô ảnh của dạng để dùng ảnh đó (không chọn ảnh nào thì sẽ mở hộp chọn file).</p>${trayHTML()}`:""}
   <details class="lt-chartw"><summary>Bảng hệ khắc nhau</summary>${chartHTML()}</details>
   <div class="lt-mfs">${line.forms.map(formCard).join("")}</div></div>`;
  const box=m.querySelector(".lt-mfs");
  const upd=e=>{ const el=e.target, k=el.dataset&&el.dataset.f; if(!k) return; const cardEl=el.closest(".lt-mf"); const i=+cardEl.dataset.i, f=line.forms[i]; if(!f) return; const v=el.type==="checkbox"?el.checked:el.value;
    if(k==="t0"){ f.t=[v].concat((f.t||[]).slice(1).filter(x=>x!==v)); if(!f._hoc) f.hoc=famFor(v); const h=cardEl.querySelector('[data-f="hoc"]'); if(h) h.value=f.hoc }
    else if(k==="t1"){ f.t=[(f.t||[])[0]||"none"].concat(v&&v!==(f.t||[])[0]?[v]:[]) }
    else if(/^b\d$/.test(k)){ f.b=f.b||[50,50,50,50]; f.b[+k[1]]=+v||0; const s=cardEl.querySelector(".sum"); if(s) s.textContent="Tổng "+f.b.reduce((a,c)=>a+(+c||0),0) }
    else if(k==="oa"||k==="ow"||k==="od"){ f.o=f.o||{a:-1,w:8,dem:0}; f.o[{oa:"a",ow:"w",od:"dem"}[k]]=+v }
    else if(k==="cr"||k==="ev") f[k]=+v;
    else if(k==="hoc"){ f.hoc=v; f._hoc=1 }
    else if(k==="tu"){ f.tu=v; const p=fById(line,v); if(p) f.ev=depthOf(line,p)>=2?26:18; else { f.ev=undefined; f.dk="" } e.type==="change"&&V.show("ltmoi") }
    else if(k==="leg") f.leg=v?1:0;
    else f[k]=v;
    { const sx=cardEl.querySelector(".spx"); if(sx) sx.textContent=spxTxt(f) }
    if(e.type==="change"&&(k==="k"||k==="ev"||k==="dk")){ const t=m.querySelector(".lt-tree"); if(t) t.outerHTML=treeHTML() } };
  box.addEventListener("input",upd); box.addEventListener("change",upd) });
V.screen("ltmoiBack",()=>{ if(confirm("Bỏ các thay đổi chưa lưu?")){ ED=null; V.show("ltanh") } });
V.act("ltamcancel",()=>{ ED=null; V.show("ltanh") });
V.act("ltamadd",()=>{ if(!ED) return; if(ED.line.forms.length>=12){ note("Tối đa 12 dạng một dòng."); return } newForm(ED.line,ED.line.forms.length); V.show("ltmoi"); setTimeout(()=>{ const c=document.querySelectorAll(".lt-mf"); c[c.length-1]&&c[c.length-1].scrollIntoView({behavior:"smooth",block:"start"}) },50) });
V.act("ltamdel",b=>{ const line=ED.line, i=+b.dataset.i, f=line.forms[i]; if(!f||i===0||(ED.goc&&ORIG[f.id])) return; if(!confirm(`Bỏ dạng ${i+1}${f.k?" ("+f.k+")":""}?`)) return;
  line.forms.forEach(z=>{ if(z.tu===f.id) z.tu=f.tu }); line.forms.splice(i,1); delete ED.pend[f.id]; ED.gone.push(f.id); V.show("ltmoi") });
V.act("ltamgoi",b=>{ const f=ED.line.forms[+b.dataset.i]; if(f){ suggest(ED.line,f); V.show("ltmoi") } });
async function formImg(i,sh){ const f=ED.line.forms[i]; if(!f) return; const s=await srcFor(); if(!s) return;
  const prev=(ED.pend[f.id]||{}).n, e=D.anh[f.id]||{}; const tmp=A.SP[f.id]; const g=(()=>{ const md=Math.max(...ED.line.forms.map(z=>depthOf(ED.line,z))), d=depthOf(ED.line,f); return md===1?(f.leg?3:2):md===2?(d===1?1:3):Math.min(3,d) })();
  const sc=sh?((prev&&prev.sc)||e.sc):(f.leg?92:{1:62,2:76,3:90}[g]);
  const r=await editor(f.id,`${sh?"Ảnh màu hiếm":"Ảnh"} cho dạng ${i+1}${f.k?` <span class="jp">${H(f.k)}</span>`:""} <small class="muted">${H(s.name)}</small>`,s.file,{d:sh?(prev&&prev.d)||e.d:(prev&&prev.d)||e.d,sc});
  if(!r||!r.blob) return; r.url=URL.createObjectURL(r.blob); r.src=s.name; ED.pend[f.id]=ED.pend[f.id]||{}; ED.pend[f.id][sh?"s":"n"]=r; if(s.t) s.t.used="dạng "+(i+1); SEL=-1; V.show("ltmoi") }
V.act("ltamimg",b=>formImg(+b.dataset.i,false));
V.act("ltamhiem",b=>formImg(+b.dataset.i,true));
function owned(ids){ const l=G.LS(); return [].concat(l.tm||[],l.box||[]).filter(c=>ids.includes(c.sp)) }
V.act("ltamsave",async()=>{ const line=ED.line; const bad=[]; if(ED.goc){ const own=owned(ED.gone.filter(id=>!ORIG[id])); if(own.length){ alert(`Bạn đang nuôi ${own.length} linh thú thuộc dạng đã bỏ. Hãy thả chúng trước (Đội & kho), hoặc giữ lại dạng đó.`); return } }
  line.forms.forEach((f,i)=>{ if(!String(f.k||"").trim()) bad.push(`Dạng ${i+1}: chưa có tên tiếng Nhật`); if(!String(f.r||"").trim()) bad.push(`Dạng ${i+1}: chưa có cách đọc`); if(!(f.t||[])[0]) bad.push(`Dạng ${i+1}: chưa chọn hệ`) });
  if(bad.length){ alert("Còn thiếu:\n"+bad.join("\n")); return }
  if(!await needDir()) return;
  const noImg=line.forms.filter(f=>!(ED.goc&&ORIG[f.id])&&!prevImg(f,false)).map(f=>`Dạng ${line.forms.indexOf(f)+1}`); if(noImg.length&&!confirm(`${noImg.join(", ")} chưa có ảnh (game sẽ dùng hình vẽ tạm). Vẫn lưu?`)) return;
  if(ED.goc){ try{ note("Đang lưu…");
      for(const [fid,p] of Object.entries(ED.pend)){ if(p.n) await saveImg(fid,false,p.n,p.n.src,true); if(p.s) await saveImg(fid,true,p.s,p.s.src,true) }
      line.forms.forEach(f=>{ const O=ORIG[f.id]; if(!O) return; const d={};
        ["k","r","vi","d","jx","jv"].forEach(k=>{ const v=String(f[k]||"").trim(); if(v!==String(O[k]||"").trim()) d[k]=v });
        const t=(f.t||[]).filter(Boolean); if(t.join()!==O.t.join()) d.t=t; const bb=cleanB(f.b); if(bb.join()!==O.b.join()) d.b=bb;
        if(+f.cr!==+O.cr) d.cr=+f.cr; if(!!f.leg!==!!O.leg) d.leg=f.leg?1:0; if(f.hoc&&f.hoc!==O.art) d.hoc=f.hoc;
        const otu=O.pv||""; if((f.tu||"")!==otu) d.tu=f.tu||""; if(f.tu){ const pe=ORIG[f.tu]&&f.tu===otu?ORIG[f.tu].ev:null; if(+f.ev!==pe) d.ev=+f.ev||18; if(f.dk) d.dk=f.dk }
        if(f.o&&f.o.a!==-2) d.o={a:+f.o.a,w:+f.o.w||8,dem:f.o.dem?1:0};
        if(Object.keys(d).length) D.sua[f.id]=d; else delete D.sua[f.id] });
      for(const id of ED.gone) if(!ORIG[id]) await dropImg(id,true);
      const xs=JSON.parse(JSON.stringify(line.forms.filter(f=>!ORIG[f.id]),(k,v)=>k==="_hoc"?undefined:v)); xs.forEach(f=>{ f.k=String(f.k).trim(); f.r=String(f.r).trim(); f.t=(f.t||[]).filter(Boolean); if(!f.o||f.o.a<0) f.o=null });
      let ex=D.moi.find(l=>l.ext===line.root);
      if(xs.length){ if(!ex){ ex={id:line.id,ext:line.root,nf:0,forms:[]}; D.moi.push(ex) } ex.forms=xs; ex.nf=Math.max(+line.nf||0,xs.length) } else if(ex) D.moi=D.moi.filter(l=>l!==ex);
      register(); await saveManifest(); Object.values(ED.pend).forEach(p=>{ p.n&&URL.revokeObjectURL(p.n.url); p.s&&URL.revokeObjectURL(p.s.url) });
      const nm=line.forms[0].k; ED=null; V.show("ltanh"); note(`Đã lưu thông số dòng ${nm}.`) }
    catch(err){ note("Lỗi khi lưu: "+err.message) } return }
  const own=owned(ED.gone); if(own.length){ alert(`Bạn đang nuôi ${own.length} linh thú thuộc dạng đã bỏ. Hãy thả chúng trước (Đội & kho), hoặc giữ lại dạng đó.`); return }
  try{ note("Đang lưu…");
    for(const id of ED.gone) await dropImg(id,true);
    for(const [fid,p] of Object.entries(ED.pend)){ if(!line.forms.some(f=>f.id===fid)) continue; if(p.n) await saveImg(fid,false,p.n,p.n.src,true); if(p.s) await saveImg(fid,true,p.s,p.s.src,true) }
    const clean=JSON.parse(JSON.stringify(line,(k,v)=>k==="_hoc"?undefined:v)); clean.forms.forEach(f=>{ f.k=String(f.k).trim(); f.r=String(f.r).trim(); f.t=(f.t||[]).filter(Boolean); if(!f.tu){ delete f.tu; delete f.ev; delete f.dk } if(!f.o||f.o.a<0) f.o=null });
    const k=D.moi.findIndex(x=>x.id===line.id); if(k>=0) D.moi[k]=clean; else D.moi.push(clean);
    register(); await saveManifest(); Object.values(ED.pend).forEach(p=>{ p.n&&URL.revokeObjectURL(p.n.url); p.s&&URL.revokeObjectURL(p.s.url) });
    const nm=clean.forms[0].k; ED=null; V.show("ltanh"); note(`Đã lưu dòng ${nm}: ${clean.forms.length} dạng, số #${num(clean.forms[0].id)}${clean.forms.length>1?"–"+num(clean.forms[clean.forms.length-1].id):""}.`) }
  catch(err){ note("Lỗi khi lưu: "+err.message) } });
V.act("ltamreset",async()=>{ if(!ED||!ED.goc) return; if(!await needDir()) return; if(!confirm("Trả cả dòng này về thông số gốc của game? (Ảnh riêng giữ nguyên.)")) return;
  ED.line.forms.forEach(f=>{ delete D.sua[f.id] }); register(); await saveManifest(); ED=null; V.show("ltanh"); note("Đã trả về thông số gốc.") });
V.act("ltamrm",async()=>{ const line=D.moi.find(x=>x.id===ED.line.id); if(!line) return; const ids=line.forms.map(f=>f.id); const own=owned(ids);
  if(own.length){ alert(`Bạn đang nuôi ${own.length} linh thú thuộc dòng này. Hãy thả chúng trước (Đội & kho).`); return }
  if(!await needDir()) return; if(!confirm(`Xoá cả dòng ${line.forms[0].k} (${ids.length} dạng) và ảnh của nó?`)) return;
  for(const id of ids) await dropImg(id,true); D.moi=D.moi.filter(x=>x!==line); register(); await saveManifest(); ED=null; V.show("ltanh"); note("Đã xoá dòng linh thú.") });

/* ================= giao diện ================= */
const css=document.createElement("style"); css.textContent=`
.lt-mon.foe .lt-svg.lt-fr{transform:scaleX(-1)}
.lt-svg.lt-img image{image-rendering:auto}
.lt-img .lt-b{animation-duration:var(--ltd,2.6s);animation-delay:var(--ltp,0s)}
.lt-img.lt-an-bay .lt-b{animation:ltAnBay var(--ltd) ease-in-out var(--ltp) infinite}
.lt-img.lt-an-bay .lt-shadow,.lt-img.lt-an-lo .lt-shadow,.lt-img.lt-an-hut .lt-shadow{transform-box:fill-box;transform-origin:50% 50%;animation:ltAnSh var(--ltd) ease-in-out var(--ltp) infinite}
.lt-img.lt-an-lo .lt-b{animation:ltAnLo var(--ltd) ease-in-out var(--ltp) infinite}
.lt-img.lt-an-boi .lt-b{animation:ltAnBoi var(--ltd) ease-in-out var(--ltp) infinite}
.lt-img.lt-an-dua .lt-b{animation:ltAnDua var(--ltd) ease-in-out var(--ltp) infinite}
.lt-img.lt-an-dien .lt-b{animation:ltAnDien var(--ltd) linear var(--ltp) infinite}
.lt-img.lt-an-lua .lt-b{animation:ltAnLua var(--ltd) ease-in-out var(--ltp) infinite}
.lt-img.lt-an-hut .lt-b{animation:ltAnHut var(--ltd) ease-in-out var(--ltp) infinite}
.lt-img.lt-an-dung .lt-b{animation:none}
.lt-img.lt-an-dam .lt-b{animation:ltAnDam var(--ltd) ease-in-out var(--ltp) infinite}
.lt-img.lt-an-nhay .lt-b{animation:ltAnNhay var(--ltd) ease-in-out var(--ltp) infinite}
.lt-img.lt-an-phong .lt-b{animation:ltAnPhong var(--ltd) ease-in-out var(--ltp) infinite}
.lt-img.lt-an-chap .lt-b{animation:ltAnChap var(--ltd) ease-in-out var(--ltp) infinite}
.lt-img.lt-an-lac .lt-b{animation:ltAnLac var(--ltd) ease-in-out var(--ltp) infinite}
.lt-img.lt-an-truon .lt-b{animation:ltAnTruon var(--ltd) ease-in-out var(--ltp) infinite}
.lt-img.lt-an-xoay .lt-b{transform-origin:50% 55%;animation:ltAnXoay var(--ltd) ease-in-out var(--ltp) infinite}
.lt-img.lt-an-rung .lt-b{animation:ltAnRung var(--ltd) linear var(--ltp) infinite}
.lt-img.lt-an-chap .lt-shadow,.lt-img.lt-an-nhay .lt-shadow{transform-box:fill-box;transform-origin:50% 50%;animation:ltAnSh var(--ltd) ease-in-out var(--ltp) infinite}
@keyframes ltAnDam{0%,100%{transform:none}50%{transform:translateY(1%) scale(1.035,.965)}}
@keyframes ltAnNhay{0%,55%,100%{transform:none}65%{transform:scale(1.05,.94)}75%{transform:translateY(-9%) scale(.96,1.05)}87%{transform:scale(1.04,.96)}}
@keyframes ltAnPhong{0%,100%{transform:scale(1)}50%{transform:scale(1.045,1.03)}}
@keyframes ltAnChap{0%,100%{transform:translateY(-2%);opacity:.95}30%{opacity:.6}50%{transform:translateY(-7%);opacity:.9}70%{opacity:.55}}
@keyframes ltAnLac{0%,100%{transform:rotate(-3.5deg)}50%{transform:rotate(3.5deg) translateY(-1%)}}
@keyframes ltAnTruon{0%,100%{transform:skewX(-5deg) translateX(-1%)}50%{transform:skewX(5deg) translateX(1%) scale(1,.98)}}
@keyframes ltAnXoay{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg) translateY(-3%)}}
@keyframes ltAnRung{0%,70%,100%{transform:none}74%{transform:translateX(-1%) rotate(-1deg)}78%{transform:translateX(1%) rotate(1deg)}82%{transform:translateX(-.8%)}86%{transform:translateX(.8%)}90%{transform:none}}
.lt-amb{display:none}.lt-mon .lt-amb,.lt-fxon .lt-amb,.lt-fc:hover .lt-amb{display:inline}.lt-sil .lt-amb{display:none!important}
.lt-px{transform-box:fill-box;transform-origin:50% 50%;animation-timing-function:ease-in-out;animation-iteration-count:infinite}
.lt-px-la{animation-name:ltPxLa}.lt-px-tan{animation-name:ltPxTan}.lt-px-bot{animation-name:ltPxBot}.lt-px-set{animation-name:ltPxSet;animation-timing-function:steps(1)}
.lt-px-bui{animation-name:ltPxBui}.lt-px-gio{animation-name:ltPxGio;animation-timing-function:linear}.lt-px-sao{animation-name:ltPxSao}.lt-px-khoi{animation-name:ltPxKhoi}.lt-px-hao{animation-name:ltPxHao}
@keyframes ltPxLa{0%{transform:translate(0,0) rotate(0);opacity:0}12%{opacity:1}50%{transform:translate(calc(var(--sx)*1px),26px) rotate(160deg)}88%{opacity:.9}100%{transform:translate(calc(var(--sx)*-.6px),56px) rotate(320deg);opacity:0}}
@keyframes ltPxTan{0%{transform:translate(0,0) scale(1);opacity:0}15%{opacity:1}100%{transform:translate(calc(var(--sx)*1px),-44px) scale(.3);opacity:0}}
@keyframes ltPxBot{0%{transform:translate(0,0) scale(.6);opacity:0}15%{opacity:.95}50%{transform:translate(calc(var(--sx)*1px),-24px) scale(1)}90%{opacity:.8}100%{transform:translate(calc(var(--sx)*-1px),-50px) scale(1.15);opacity:0}}
@keyframes ltPxSet{0%,100%{opacity:0;transform:scale(.6)}8%{opacity:1;transform:scale(1.1)}12%{opacity:.2}16%{opacity:1;transform:scale(.9) rotate(20deg)}22%{opacity:0}}
@keyframes ltPxBui{0%{transform:translate(0,0) scale(.4);opacity:0}20%{opacity:.8}100%{transform:translate(calc(var(--sx)*1px),-4px) scale(1.7);opacity:0}}
@keyframes ltPxGio{0%{transform:translateX(-14px);opacity:0}30%,60%{opacity:.85}100%{transform:translateX(18px);opacity:0}}
@keyframes ltPxSao{0%,100%{transform:scale(0) rotate(0);opacity:0}40%{transform:scale(1.1) rotate(45deg);opacity:1}60%{transform:scale(.8) rotate(90deg);opacity:.8}}
@keyframes ltPxKhoi{0%{transform:translate(0,0) scale(.8);opacity:0}25%{opacity:.75}100%{transform:translate(calc(var(--sx)*1px),-30px) scale(1.9);opacity:0}}
@keyframes ltPxHao{0%,100%{transform:scale(.85);opacity:.35}50%{transform:scale(1.08);opacity:.95}}
.lt-mon .lt-img.lt-an-dien{animation:ltAnDienF calc(var(--ltd)*1.5) steps(1) var(--ltp) infinite}
.lt-mon .lt-img.lt-an-lua{animation:ltAnLuaF var(--ltd) ease-in-out var(--ltp) infinite}
.lt-mon .lt-img.lt-an-hut{animation:ltAnHutF var(--ltd) ease-in-out var(--ltp) infinite}
.lt-img.lt-sil .lt-b,.lt-img.lt-sil,.lt-img.lt-sil .lt-shadow{animation:none!important}
@keyframes ltAnBay{0%,100%{transform:translateY(-3%) rotate(-2deg)}50%{transform:translateY(-9%) rotate(2deg)}}
@keyframes ltAnSh{0%,100%{transform:scale(.85)}50%{transform:scale(.68);opacity:.6}}
@keyframes ltAnLo{0%,100%{transform:translateY(-2%);opacity:1}50%{transform:translateY(-7%);opacity:.82}}
@keyframes ltAnBoi{0%,100%{transform:translateX(-1.5%) rotate(-2deg) scale(1,1)}50%{transform:translateX(1.5%) rotate(2deg) scale(1.02,.98)}}
@keyframes ltAnDua{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg) scale(1.01,.99)}}
@keyframes ltAnDien{0%,100%{transform:none}40%{transform:translateY(-2%) scale(1.02,.98)}84%{transform:none}86%{transform:translateX(-1.2%)}88%{transform:translateX(1.2%)}90%{transform:translateX(-.8%)}92%{transform:none}}
@keyframes ltAnDienF{0%,84%,94%,100%{filter:none}86%,90%{filter:brightness(1.35) drop-shadow(0 0 4px #ffe066)}}
@keyframes ltAnLua{0%,100%{transform:none}50%{transform:translateY(-2.5%) scale(1.025,.975)}}
@keyframes ltAnLuaF{0%,100%{filter:drop-shadow(0 0 2px rgba(255,120,40,.35))}50%{filter:drop-shadow(0 0 7px rgba(255,120,40,.8))}}
@keyframes ltAnHut{0%,100%{transform:translateY(-1%)}50%{transform:translateY(-5%) scale(1.015)}}
@keyframes ltAnHutF{0%,100%{filter:drop-shadow(0 0 3px rgba(255,230,120,.45))}50%{filter:drop-shadow(0 0 10px rgba(255,230,120,.95))}}
@media (prefers-reduced-motion:reduce){.lt-img .lt-b,.lt-img,.lt-img .lt-shadow{animation:none!important}.lt-amb{display:none!important}}
.lt-chain{flex-wrap:wrap}.lt-chg{display:flex;flex-direction:column;gap:4px}
.lt-evch{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px;margin:10px 0}.lt-evch .lt-mini svg{max-width:96px}.lt-evch .lt-mini span{display:flex;gap:2px;flex-wrap:wrap;justify-content:center}
.lt-ws .lt-wsbar{display:flex;flex-wrap:wrap;align-items:center;gap:2px;margin:4px 0}
.lt-tray{display:flex;gap:6px;overflow-x:auto;padding:6px 2px 8px;margin:4px 0 10px;border:1px dashed rgba(255,255,255,.2);border-radius:12px;min-height:60px}
.lt-tim{flex:0 0 84px;position:relative;display:flex;flex-direction:column;align-items:center;padding:4px;border-radius:10px;border:2px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:inherit;cursor:pointer}
.lt-tim.on{border-color:#FFC93C;background:rgba(255,201,60,.18)}.lt-tim img{width:72px;height:72px;object-fit:contain;background:#fff;border-radius:6px}
.lt-tim small{font-size:10px;max-width:78px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lt-tim em{position:absolute;top:2px;right:2px;font-size:9px;font-style:normal;background:#23734F;color:#fff;border-radius:6px;padding:0 4px}
.lt-lines{display:flex;flex-direction:column;gap:10px}
.lt-line{border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:8px;background:rgba(255,255,255,.03)}.lt-line.cu{border-color:rgba(255,201,60,.45)}
.lt-lhd{font-size:13px;margin:0 0 6px;display:flex;flex-wrap:wrap;align-items:center;gap:6px}.lt-tag{font-size:10px;background:#FFC93C;color:#2B2238;border-radius:8px;padding:1px 6px;font-weight:800}
.lt-forms,.lt-tree{display:flex;align-items:center;gap:6px;overflow-x:auto}.lt-col{display:flex;flex-direction:column;gap:6px}.lt-arr{color:#A9A3C9;font-size:20px}
.lt-fc{position:relative;width:118px;display:flex;flex-direction:column;align-items:center;text-align:center;padding:6px 4px;border-radius:12px;border:2px solid rgba(255,255,255,.1);background:rgba(255,255,255,.05)}
.lt-fc.own{border-color:rgba(105,219,124,.6)}.lt-fc em.no{position:absolute;left:6px;top:3px;font-style:normal;font-size:10px;color:#A9A3C9}
.lt-fcart{width:96px;height:96px;padding:0;border:0;background:none;cursor:pointer}.lt-fcart svg{width:96px}
.lt-fc b{font-size:15px}.lt-fc small{font-size:10px;color:#C9C3E6;line-height:1.2}.lt-fc i{font-size:10px;font-style:normal;color:#FFE3A3}
.lt-fcb{display:flex;gap:2px;margin-top:3px}.lt-fcb button{min-width:28px;height:26px;border-radius:8px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:inherit;cursor:pointer;font-size:13px}
.lt-ed .lt-edpv{display:grid;grid-template-columns:1fr 1fr 1.6fr;gap:6px}
.lt-edbox{position:relative;aspect-ratio:1;border-radius:12px;overflow:hidden;border:1px solid rgba(255,255,255,.15)}.lt-edbox span{position:absolute;left:0;right:0;bottom:2px;text-align:center;font-size:10px;opacity:.75}
.lt-edl{background:repeating-conic-gradient(#fff 0 25%,#e9ecf3 0 50%) 0 0/16px 16px;color:#333}.lt-edd{background:#232B5A}
.lt-eds{aspect-ratio:1.6;background:linear-gradient(#9fd3ff,#dff3ff 55%,#8fcf7a 55%,#6fb15c)}.lt-eds i{position:absolute;width:42%;bottom:6%}.lt-eds i.me{left:4%}.lt-eds i.foe{right:4%;bottom:30%;width:34%}
.lt-edbox img{width:100%;display:block}.lt-edl .a,.lt-edd .a{position:absolute;inset:0}
.lt-edctl{display:flex;flex-direction:column;gap:4px;margin:8px 0;font-size:13px}.lt-edctl input[type=range]{width:160px;vertical-align:middle}
.v18 .lt-moi input,.v18 .lt-moi select,.v18 .lt-moi textarea,.v18 .lt-ed select{font:inherit;font-size:13px;color:#F3F1FF!important;background:#2E3770!important;border:1px solid rgba(255,255,255,.28);border-radius:8px;padding:4px 6px;max-width:100%;height:auto!important;min-height:30px;box-shadow:none}
.v18 .lt-moi input[type=checkbox]{min-height:0;width:auto}
.v18 .lt-moi input::placeholder,.v18 .lt-moi textarea::placeholder{color:#A9A3D6;opacity:1}
.v18 .lt-moi select,.v18 .lt-ed select{background:#2E3770!important;color-scheme:dark}
.v18 .lt-moi option,.v18 .lt-ed option,.v18 .lt-moi optgroup{background:#2E3770!important;color:#F3F1FF!important}
.v18 .lt-moi option:checked,.v18 .lt-ed option:checked{background:#4A56A8!important}
.v18 .lt-moi option:disabled{color:#D6D2F0!important}
.lt-mfs{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:10px;margin-top:8px}
.lt-mf{min-width:0;border:1px solid rgba(255,255,255,.15);border-radius:14px;padding:10px;background:rgba(255,255,255,.04)}
.lt-mfhd{display:flex;align-items:center;gap:6px;margin:0 0 6px}.lt-mfhd button{margin-left:auto}
.lt-mfart{display:flex;gap:8px;align-items:center}.lt-mfimg{flex:0 0 88px;height:88px;border-radius:12px;border:2px dashed rgba(255,255,255,.3);background:rgba(255,255,255,.06);color:inherit;cursor:pointer;padding:0}.lt-mfimg img{width:100%;height:100%;object-fit:contain}
.lt-mfg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 8px;margin:8px 0}.v18 .lt-mfg select,.v18 .lt-mfg input:not([type=checkbox]),.v18 .lt-mfg textarea{width:100%;box-sizing:border-box}.lt-mfg label{display:flex;flex-direction:column;font-size:11px;color:#C9C3E6;gap:2px}.lt-mfg label.w{grid-column:1/-1}.lt-mfg label.ck{flex-direction:row;align-items:center;gap:6px}
.lt-mfst{display:flex;flex-wrap:wrap;align-items:flex-end;gap:6px;font-size:11px;color:#C9C3E6}.lt-mfst label{display:flex;flex-direction:column}.v18 .lt-mfst input{width:58px;box-sizing:border-box}.lt-mfst .sum{color:#FFE3A3;font-size:12px}.lt-mfst .spx{flex-basis:100%;color:#BFB8E6;font-size:11px}
.lt-tree{margin:6px 0;padding:6px;border-radius:12px;background:rgba(255,255,255,.04)}.lt-tn{display:flex;flex-direction:column;align-items:center;width:84px;font-size:10px}.lt-tn img,.lt-tn .ph,.lt-tn svg{width:56px;height:56px;object-fit:contain}.lt-mfimg svg{width:100%;height:100%}.lt-tn .ph{display:grid;place-items:center;border:1px dashed rgba(255,255,255,.3);border-radius:10px}.lt-tn em{font-style:normal;color:#FFE3A3}
.lt-chart{border-collapse:collapse;font-size:12px;margin:6px 0}.lt-chart td,.lt-chart th{padding:2px 6px;border-bottom:1px solid rgba(255,255,255,.1);text-align:left}
details summary{cursor:pointer;font-size:13px}
@media (max-width:560px){.lt-ed .lt-edpv{grid-template-columns:1fr 1fr}.lt-eds{grid-column:1/-1}.lt-mfs{grid-template-columns:1fr}}`;
document.head.appendChild(css);

window.V22ANH={data:()=>D,register,parseName};
})();
