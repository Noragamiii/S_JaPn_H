/* Sổ luyện N3 — v23: phong cảnh Rừng Linh thú 言霊の森
   Vẽ lại 7 vùng bằng SVG nhiều lớp: trời theo giờ (bình minh, ban ngày, hoàng hôn, đêm), cảnh theo mùa
   (hoa anh đào, lá đỏ, tuyết), chi tiết kiểu Nhật (nhà mái tranh, cổng torii, đèn lồng, biển hiệu kana…)
   và chuyển động môi trường (mây trôi, sao lấp lánh, đom đóm, nước chảy, mưa, sét, tuyết rơi).
   Dùng: LTCANH.draw(k, night, {bt:1 sân đấu, fx:1 có hạt chuyển động, mini:1 ảnh nhỏ đứng yên}). */
(function(){
"use strict";
let UID=0;
const f=n=>Math.round(n*10)/10;
function hx(c){ c=String(c).replace("#",""); if(c.length===3) c=c.split("").map(x=>x+x).join(""); return [0,2,4].map(i=>parseInt(c.substr(i,2),16)) }
function mix(a,b,t){ const A=hx(a),B=hx(b); return "#"+A.map((v,i)=>Math.max(0,Math.min(255,Math.round(v+(B[i]-v)*t))).toString(16).padStart(2,"0")).join("") }
const lt=(c,t)=>mix(c,"#ffffff",t==null?.3:t), dk=(c,t)=>mix(c,"#141a3c",t==null?.3:t);
function rng(seed){ let s=(seed*9301+49297)%233280||7; return ()=>{ s=(s*9301+49297)%233280; return s/233280 } }
function todNow(){ const d=new Date(), h=d.getHours()+d.getMinutes()/60; return h>=18||h<5?"night":h<7?"dawn":h>=16.5?"dusk":"day" }
function seasonNow(){ const m=new Date().getMonth()+1; return m===12||m<=2?"winter":m<=5?"spring":m<=8?"summer":"autumn" }

const SKY={satoyama:["#58b4f5","#a9dcfb","#eef9ff"],kawabe:["#4fa9ee","#a3d9f7","#e8f8ff"],jinja:["#6aa6ea","#f5cfae","#ffeeda"],yoru:["#090c2c","#1c1f5e","#4b2f7c"],
  kaminari:["#272c4e","#4d5683","#8791b8"],kumo:["#5aa2f5","#b9d8ff","#ffe6f3"],ryuu:["#08343f","#17696c","#6fcabb"]};
const SKYT={night:["#060a28","#172059","#3a3b84"],dusk:["#2c3172","#c75f78","#ffb469"],dawn:["#5871c2","#eea1bd","#ffe2b3"]};

/* ---------- các mảnh dùng chung ---------- */
function hillD(y,amp,seed,n){ const r=rng(seed); n=n||4; const st=160/n; let d=`M0,${f(y-amp*r())}`; let px=0;
  for(let i=1;i<=n;i++){ const x=i*st, cy=y-amp*(r()*1.6-.3), ey=y-amp*r()*.8; d+=i===1?` Q${f(px+st/2)},${f(cy)} ${f(x)},${f(ey)}`:` T${f(x)},${f(ey)}`; px=x }
  return d+" V100 H0Z" }
function rangeD(y,amp,seed,n){ const r=rng(seed); n=n||7; const st=160/n; let d=`M0,${f(y)}`;
  for(let i=0;i<n;i++){ const x0=i*st, px=x0+st*(.35+r()*.3), py=y-amp*(.45+r()*.55); d+=` L${f(x0+st*.12)},${f(y-amp*.12*r())} L${f(px)},${f(py)} L${f(px+st*.16)},${f(py+amp*.22)} L${f(px+st*.26)},${f(py+amp*.12)}` }
  return d+` L160,${f(y)} V100 H0Z` }
function capD(y,amp,seed,n){ const r=rng(seed); n=n||7; const st=160/n; let d="";
  for(let i=0;i<n;i++){ const x0=i*st; r(); const px=x0+st*(.35+r()*.3), py=y-amp*(.45+r()*.55); const w=st*.14, h=amp*.2;
    d+=`M${f(px)},${f(py)} L${f(px+w)},${f(py+h)} L${f(px+w*.4)},${f(py+h*.7)} L${f(px)},${f(py+h*1.25)} L${f(px-w*.5)},${f(py+h*.7)} L${f(px-w)},${f(py+h)}Z` }
  return d }
const E=(cx,cy,rx,ry,c,x)=>`<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${c}"${x||""}/>`;
const C=(cx,cy,r,c,x)=>`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${c}"${x||""}/>`;
const R=(x,y,w,h,c,x2)=>`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${c}"${x2||""}/>`;
const Pt=(d,c,x)=>`<path d="${d}" fill="${c}"${x||""}/>`;
const Ln=(d,c,w,x)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x||""}/>`;
function cloud(x,y,s,c,op,dur){ return `<g class="cv-cl" style="animation-duration:${dur||60}s" opacity="${op==null?.95:op}">${E(x,y,11*s,3.2*s,c)}${E(x-5*s,y-1.8*s,5*s,3*s,c)}${E(x+2*s,y-3*s,6.4*s,4*s,c)}${E(x+8*s,y-1.4*s,4.4*s,2.6*s,c)}</g>` }
function tree(x,y,s,c,trunk){ return R(x-.55*s,y-3.4*s,1.1*s,3.6*s,trunk||"#7a5638")+C(x,y-5.6*s,3.5*s,c)+C(x-2.5*s,y-4*s,2.6*s,dk(c,.1))+C(x+2.5*s,y-4.2*s,2.8*s,c)+C(x-1*s,y-6.4*s,1.7*s,lt(c,.22)) }
function pine(x,y,s,c,snow){ let o=R(x-.5*s,y-2*s,s,2.2*s,"#6b4a33"); for(let i=0;i<3;i++){ const w=(4.2-i*.9)*s, yb=y-(1.6+i*2.6)*s; o+=Pt(`M${f(x)},${f(yb-4*s)} L${f(x+w)},${f(yb)} L${f(x-w)},${f(yb)}Z`,i%2?c:dk(c,.12)); if(snow) o+=Pt(`M${f(x)},${f(yb-4*s)} L${f(x+w*.42)},${f(yb-2.2*s)} L${f(x)},${f(yb-2.7*s)} L${f(x-w*.42)},${f(yb-2.2*s)}Z`,"#f6faff") } return o }
function cedar(x,y,h,w,c){ return R(x-w*.09,y-h*.2,w*.18,h*.22,"#5c3f2e")+Pt(`M${f(x)},${f(y-h)} Q${f(x+w*.62)},${f(y-h*.45)} ${f(x+w*.5)},${f(y-h*.12)} Q${f(x)},${f(y-h*.02)} ${f(x-w*.5)},${f(y-h*.12)} Q${f(x-w*.62)},${f(y-h*.45)} ${f(x)},${f(y-h)}Z`,c)+Pt(`M${f(x)},${f(y-h)} Q${f(x+w*.3)},${f(y-h*.5)} ${f(x+w*.1)},${f(y-h*.14)} Q${f(x-w*.1)},${f(y-h*.5)} ${f(x)},${f(y-h)}Z`,lt(c,.12)) }
function tufts(seed,n,y0,y1,c){ const r=rng(seed); let o=""; for(let i=0;i<n;i++){ const x=r()*160, y=y0+r()*(y1-y0), s=.7+r()*.8; o+=Ln(`M${f(x-1.2*s)},${f(y)} L${f(x-.6*s)},${f(y-2*s)} M${f(x)},${f(y)} L${f(x)},${f(y-2.8*s)} M${f(x+1.2*s)},${f(y)} L${f(x+.8*s)},${f(y-1.9*s)}`,c,.5) } return o }
function flowers(seed,n,y0,y1,cols){ const r=rng(seed); let o=""; for(let i=0;i<n;i++){ const x=r()*160, y=y0+r()*(y1-y0), c=cols[i%cols.length]; o+=C(x,y,.75,c)+C(x,y,.28,"#ffe066") } return o }
function stars(seed,n,ymax){ const r=rng(seed); let o=""; for(let i=0;i<n;i++){ const x=r()*160,y=r()*ymax,s=.25+r()*.55; o+=C(x,y,s,"#fff",` opacity="${f(.5+r()*.5)}"${i%3===0?` class="cv-tw" style="animation-delay:${f(r()*4)}s"`:""}`) } return o }
function glow(u,x,y,r,op){ return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#cvg${u})" opacity="${op==null?1:op}"/>` }
function lantern(u,x,y,s,lit,c){ c=c||"#ff5a4d"; return (lit?glow(u,x,y+2.4*s,7*s,.75):"")+R(x-1.1*s,y,2.2*s,.8*s,"#2b2238")+E(x,y+2.6*s,2.1*s,2.4*s,c)+Ln(`M${f(x-1)},${f(y+1.2*s)} V${f(y+4*s)} M${f(x+1)},${f(y+1.2*s)} V${f(y+4*s)}`,dk(c,.25),.25)+R(x-.9*s,y+4.7*s,1.8*s,.6*s,"#2b2238") }
function toro(u,x,y,s,lit,c){ c=c||"#b9bcc4"; return (lit?glow(u,x,y-5.4*s,7*s,.8):"")+R(x-1.8*s,y-1*s,3.6*s,1*s,dk(c,.15))+R(x-.8*s,y-4*s,1.6*s,3*s,c)+R(x-1.9*s,y-4.6*s,3.8*s,.7*s,dk(c,.1))+R(x-1.4*s,y-6.6*s,2.8*s,2*s,lit?"#ffd97a":dk(c,.25))+R(x-.25*s,y-6.6*s,.5*s,2*s,c)+Pt(`M${f(x-2.8*s)},${f(y-6.6*s)} Q${f(x)},${f(y-9.4*s)} ${f(x+2.8*s)},${f(y-6.6*s)}Z`,dk(c,.2))+C(x,y-8.6*s,.55*s,c) }
function torii(x,y,w,h,c){ const o=dk(c,.35), t=w*.09; return R(x-w*.36,y-h,t,h,c)+R(x+w*.36-t,y-h,t,h,c)+R(x-w*.36-.4,y-.9,t+.8,.9,"#2b2238")+R(x+w*.36-t-.4,y-.9,t+.8,.9,"#2b2238")
  +R(x-w*.44,y-h*.74,w*.88,h*.075,c)+Pt(`M${f(x-w*.56)},${f(y-h*1.04)} Q${f(x)},${f(y-h*.94)} ${f(x+w*.56)},${f(y-h*1.04)} L${f(x+w*.52)},${f(y-h*.9)} Q${f(x)},${f(y-h*.83)} ${f(x-w*.52)},${f(y-h*.9)}Z`,c)
  +Pt(`M${f(x-w*.58)},${f(y-h*1.07)} Q${f(x)},${f(y-h*.97)} ${f(x+w*.58)},${f(y-h*1.07)} L${f(x+w*.56)},${f(y-h*1.02)} Q${f(x)},${f(y-h*.92)} ${f(x-w*.56)},${f(y-h*1.02)}Z`,o)+R(x-t*.45,y-h*.9,t*.9,h*.17,c) }
function fall(kind,n,seed,cols){ const r=rng(seed); let o=""; for(let i=0;i<n;i++){ const x=r()*170-5, d=kind==="rain"?.5+r()*.5:kind==="snow"?7+r()*7:6+r()*6, dl=-r()*d, s=.6+r()*.8, c=cols[i%cols.length];
    const st=` class="cv-f cv-f-${kind}" style="animation-duration:${f(d)}s;animation-delay:${f(dl)}s"`;
    o+=`<g${st}>`+(kind==="rain"?`<path d="M${f(x)},-6 l-1.6,5" stroke="${c}" stroke-width=".35" opacity=".65"/>`:kind==="snow"?C(x,-3,.55*s,c,` opacity=".9"`):`<path d="M${f(x)},-3 q${f(1.2*s)},${f(-1.1*s)} ${f(2.2*s)},0 q${f(-1.1*s)},${f(1.3*s)} ${f(-2.2*s)},0Z" fill="${c}" class="cv-spin" style="animation-duration:${f(2+r()*3)}s"/>`)+`</g>` }
  return o }
function fireflies(u,n,seed,y0,y1){ const r=rng(seed); let o=""; for(let i=0;i<n;i++){ const x=8+r()*144,y=y0+r()*(y1-y0); o+=`<g class="cv-ff" style="animation-duration:${f(5+r()*6)}s;animation-delay:${f(-r()*8)}s">${glow(u,x,y,2.6,.9)}${C(x,y,.45,"#f6ffb0")}</g>` } return o }
function plat(kind,cx,cy,rx,T){ const ry=rx*.21; const sh=E(cx,cy+ry*.55,rx*1.03,ry*1.05,"#000",` opacity=".16"`);
  if(kind==="cloud") return sh+E(cx,cy,rx,ry,T("#ffffff"))+E(cx-rx*.5,cy-ry*.3,rx*.42,ry*.8,T("#ffffff"))+E(cx+rx*.45,cy-ry*.25,rx*.5,ry*.85,T("#ffffff"))+E(cx,cy+ry*.3,rx*.9,ry*.5,T("#dfeaff"),` opacity=".8"`);
  const P={grass:["#6fbf5a","#8fd673","#4c9a45"],stone:["#9aa0ae","#c2c7d2","#6e7483"],rock:["#5b6a86","#7f8dab","#3f4b66"],moss:["#3f8f7a","#5fb89c","#2a6a5c"],snow:["#e8f0fa","#ffffff","#b9c8de"],street:["#3b3f6b","#5a5f96","#25284a"]}[kind]||["#6fbf5a","#8fd673","#4c9a45"];
  return sh+E(cx,cy+ry*.32,rx,ry,T(P[2]))+E(cx,cy,rx,ry,T(P[0]))+E(cx,cy-ry*.12,rx*.82,ry*.66,T(P[1]),` opacity=".55"`)+E(cx-rx*.3,cy-ry*.25,rx*.3,ry*.22,"#fff",` opacity=".22"`) }

/* ---------- vẽ một vùng ---------- */
function draw(k,night,o){ o=o||{}; if(!SKY[k]) k="satoyama"; const u=++UID; const fx=!!o.fx&&!o.mini;
  const tod=o.tod||(k==="yoru"?"night":night?"night":todNow()); const sea=o.sea||seasonNow(); const N=tod==="night", W=sea==="winter";
  const nf={ryuu:.32,kumo:.46,yoru:0,kaminari:.4}[k]; const tf=nf==null?.58:nf;
  const T=c=>tod==="night"?mix(c,"#0e1540",tf):tod==="dusk"?mix(mix(c,"#ff8a50",.2),"#2a1f4a",.07):tod==="dawn"?mix(c,"#ffc2d6",.15):c;
  const G=c=>W&&!["kumo","ryuu","yoru","kaminari"].includes(k)?mix(c,"#e6eff9",.62):sea==="autumn"&&!["kumo","ryuu","yoru","kaminari"].includes(k)?mix(c,"#c9b25a",.22):c;   // màu đất theo mùa
  const L=c=>W?mix(c,"#dfeaf6",.5):sea==="autumn"?mix(c,"#e2622a",.62):sea==="spring"?c:c;                                             // màu tán lá theo mùa
  let sky=SKY[k]; if(tod!=="day"&&k!=="yoru"){ const t2=SKYT[tod]; const m={ryuu:.4,kaminari:.55,kumo:.8}[k]; sky=sky.map((c,i)=>mix(c,t2[i],m==null?1:m)) }
  const sunX=o.bt?83:118, sunY=o.bt?13:28;
  let s=`<svg class="lt-bg cv${o.mini?" cv-st":""}" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>`
    +`<linearGradient id="cvs${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset=".55" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient>`
    +`<radialGradient id="cvg${u}"><stop offset="0" stop-color="#fff3b0" stop-opacity=".95"/><stop offset=".4" stop-color="#ffd166" stop-opacity=".4"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient>`
    +`<radialGradient id="cvh${u}"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>`
    +`<linearGradient id="cvm${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".55"/></linearGradient>`
    +`<linearGradient id="cvw${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T("#bfeaff")}"/><stop offset="1" stop-color="${T("#4fa3e0")}"/></linearGradient>`
    +`</defs><rect width="160" height="100" fill="url(#cvs${u})"/>`;
  /* trời */
  if(N){ s+=stars(u*7+3,k==="yoru"?34:46,k==="kaminari"?0:52); if(k!=="kaminari"&&k!=="ryuu"){ s+=`<circle cx="${sunX}" cy="${sunY}" r="16" fill="url(#cvh${u})" opacity=".35"/>`+C(sunX,sunY,6.4,"#fff7d6")+C(sunX-2,sunY-1.4,1.2,"#f1e6b8",` opacity=".7"`)+C(sunX+1.8,sunY+1.6,.9,"#f1e6b8",` opacity=".7"`)+C(sunX+2.2,sunY-2.4,.6,"#f1e6b8",` opacity=".7"`) } }
  else if(k!=="kaminari"&&k!=="ryuu"){ const sy=tod==="day"?sunY:sunY+16, sc=tod==="day"?"#fff6c2":tod==="dusk"?"#ffd27a":"#ffe9c9"; s+=`<circle cx="${sunX}" cy="${sy}" r="${tod==="day"?20:26}" fill="url(#cvh${u})" opacity="${tod==="day"?.7:.85}"/>`+C(sunX,sy,tod==="day"?6:7.5,sc) }
  const cl=N?"#56609e":tod==="dusk"?"#ffc7a8":tod==="dawn"?"#ffe3ea":"#ffffff";

  if(k==="satoyama"){
    s+=cloud(26,17,1,cl,N?.5:.95,70)+cloud(132,24,.8,cl,N?.45:.9,90)+cloud(72,30,.6,cl,N?.35:.8,55);
    s+=Pt(rangeD(52,24,11,5),T("#a9bfe3"))+(W||true?Pt(capD(52,24,11,5),T("#f4f8ff"),` opacity="${W?1:.85}"`):"")+Pt(rangeD(54,14,5,7),T(mix("#8fb0d6","#9ed39a",.25)))+`<rect y="40" width="160" height="16" fill="url(#cvm${u})" opacity=".5"/>`;
    s+=Pt(hillD(54,7,21,4),T(G("#9bd98a")));
    /* ruộng bậc thang */
    for(let i=0;i<4;i++) s+=Ln(`M${90+i*3},${50+i*2.2} Q${116+i*2},${46+i*2.6} ${160},${50+i*2.4}`,T(G(i%2?"#7cc76e":"#b5e6a0")),1.3,` opacity=".9"`);
    s+=tree(12,53,1.25,T(L("#5cae58")))+tree(22,55,.95,T(L(sea==="spring"?"#ffb7d0":"#6dbb62")))+tree(86,53,.9,T(L(sea==="spring"?"#ffc4d8":"#62b45c")))+pine(98,54,.85,T("#3f8a56"),W)+pine(104,55,.65,T("#3a8050"),W);
    /* nhà mái tranh */
    const hx0=44,hy=52; s+=(N?glow(u,hx0+11,hy-4,13,.7):"")+R(hx0+1,hy-8,22,9,T("#f4e6c8"))+R(hx0+1,hy-8,22,1.2,T("#d9c8a3"))+Pt(`M${hx0-3},${hy-7.4} Q${hx0+4},${hy-18} ${hx0+12},${hy-19} Q${hx0+20},${hy-18} ${hx0+27},${hy-7.4}Z`,T(W?"#f2f6fc":"#b88955"))+Pt(`M${hx0+2},${hy-12} Q${hx0+12},${hy-21} ${hx0+22},${hy-12} Q${hx0+12},${hy-17} ${hx0+2},${hy-12}Z`,T(W?"#ffffff":"#cfa06a"))+R(hx0+9,hy-19.8,6,1.4,T("#8a6238"))
      +R(hx0+9.5,hy-5.6,4.4,6.6,T("#7a5233"))+R(hx0+3.4,hy-5.6,4,3.4,N?"#ffd97a":T("#9fd0e8"))+R(hx0+16.6,hy-5.6,4,3.4,N?"#ffd97a":T("#9fd0e8"))+Ln(`M${hx0+5.4},${hy-5.6} v3.4 M${hx0+18.6},${hy-5.6} v3.4`,T("#7a5233"),.35)+R(hx0-.4,hy+.6,25,1,T("#b9a27a"));
    s+=`<g class="cv-smk">${C(hx0+19,hy-20,1.3,T("#fff"),` opacity=".7"`)}${C(hx0+20,hy-23,1.7,T("#fff"),` opacity=".5"`)}${C(hx0+21.6,hy-26.6,2.1,T("#fff"),` opacity=".3"`)}</g>`;
    /* bù nhìn */
    s+=Ln("M76,57 V50 M72.6,52.2 H79.4",T("#8a6238"),.7)+C(76,49.4,1.3,T("#f4e6c8"))+Pt("M74.2,48.8 L76,46.4 L77.8,48.8Z",T("#d9a441"));
    s+=Pt(hillD(66,5,33,4),T(G("#7fca6c")))+Pt("M58,100 C54,88 70,80 64,70 C61,65 66,62 68,60 L71,60 C70,63 67,66 71,71 C79,81 70,90 78,100Z",T(W?"#e6dcc6":"#ead9ae"))
      +pine(134,70,1.1,T("#37804e"),W)+tree(146,71,1.15,T(L("#58a955")))+tree(4,72,1.3,T(L(sea==="spring"?"#ffb3cc":"#4f9f4f")));
    s+=Pt(hillD(80,4,45,3),T(G("#62b356")))+tufts(71,o.mini?8:22,80,98,T(G("#4a9645")))+(sea==="spring"||sea==="summer"?flowers(9,o.mini?6:18,80,97,sea==="spring"?["#ffb3cc","#fff","#ffd166"]:["#fff","#ffd166","#ff8fa3"]):"");
    if(fx){ s+=N&&!W?fireflies(u,9,5,48,90):""; s+=W?fall("snow",26,3,["#fff"]):sea==="spring"?fall("leaf",12,4,["#ffc2d6","#ffe3ec"]):sea==="autumn"?fall("leaf",10,6,["#e8590c","#f2a33a","#c92a2a"]):"" }
    if(o.bt) s+=plat(W?"snow":"grass",118,53,25,T)+plat(W?"snow":"grass",40,92,30,T);
  }
  else if(k==="kawabe"){
    s+=cloud(30,15,1.1,cl,N?.5:.95,80)+cloud(120,26,.7,cl,N?.4:.85,60);
    s+=Pt(rangeD(50,16,8,6),T("#a8c4e6"))+Pt(hillD(52,8,13,4),T(G("#9ad68c")))+`<rect y="38" width="160" height="16" fill="url(#cvm${u})" opacity=".45"/>`;
    s+=tree(108,51,1,T(L("#5fb15a")))+tree(120,52,.8,T(L("#6dbb62")))+pine(134,52,.9,T("#3f8a56"),W)+tree(148,53,1.1,T(L("#58a955")));
    s+=Pt(hillD(60,4,27,3),T(G("#84cc72")));
    /* sông */
    const rv="M20,56 C46,58 62,64 86,76 C104,85 118,94 124,100 L160,100 L160,76 C126,70 90,60 50,54 Z";
    s+=Pt(rv,`url(#cvw${u})`)+Pt("M20,56 C46,58 62,64 86,76 C104,85 118,94 124,100 L130,100 C122,92 106,83 90,75 C66,63 48,58 24,56Z",T("#ffffff"),` opacity=".35"`);
    for(let i=0;i<7;i++){ const x=52+i*14, y=60+i*5.4; s+=Ln(`M${x},${y} q3,-1 6,0`,"#fff",.5,` opacity=".7" class="cv-shim" style="animation-delay:${f(i*.5)}s"`)+Ln(`M${x+16},${y-1} q4,-1.2 8,0`,"#fff",.4,` opacity=".5" class="cv-shim" style="animation-delay:${f(i*.5+1.2)}s"`) }
    if(N) s+=E(118,80,7,1.6,"#fff7d6",` opacity=".5" class="cv-shim"`);
    /* cầu gỗ */
    s+=Ln("M14,55.4 Q32,47 50,53.6",T("#c0392b"),1.3)+Ln("M14,57.2 Q32,49 50,55.6",T("#8a2a20"),1)+Ln("M18,55 V58.6 M26,52.6 V57.6 M34,52 V57.2 M42,52.8 V57.4",T("#8a2a20"),.6);
    /* đá bước, bèo */
    s+=E(96,80,3.4,1.3,T("#8d96a8"))+E(106,84.6,3.8,1.4,T("#99a2b3"))+E(118,90,4.2,1.5,T("#8d96a8"))+E(140,82,2.6,.9,T("#6fbf5a"))+E(146,90,3,1,T("#7fca6c"))+C(146.6,89.4,.7,T("#ffb3cc"));
    /* liễu */
    s+=Ln("M8,74 C8,60 10,48 16,40",T("#6b4a33"),1.6)+Ln("M16,40 C22,36 28,38 30,44",T("#6b4a33"),1); for(let i=0;i<9;i++){ const x=10+i*2.6; s+=Ln(`M${x},${f(40-Math.sin(i/8*3.14)*3)} q${f(1.2-i*.2)},10 ${f(-1+i*.15)},${f(16+((i*7)%6))}`,T(L("#7fc96a")),.7,` class="cv-sw" style="animation-delay:${f(-i*.4)}s"`) }
    s+=Pt("M0,72 C20,66 44,70 70,80 C86,86 100,94 104,100 L0,100Z",T(G("#6fbf5a")))+Pt("M0,78 C24,74 50,80 72,90 C80,94 86,98 88,100 L0,100Z",T(G("#5fb04f")));
    /* lau sậy */
    for(let i=0;i<10;i++){ const x=70+i*3.2+((i*5)%3), y=82+i*1.7; s+=Ln(`M${f(x)},${f(y)} q-1,-5 .6,-9`,T(G("#4a9645")),.5,` class="cv-sw" style="animation-delay:${f(-i*.3)}s"`)+E(x+.6,y-9.6,.5,1.5,T("#8a6238")) }
    s+=tufts(17,o.mini?6:16,80,98,T(G("#4a9645")))+(sea==="spring"||sea==="summer"?flowers(31,o.mini?4:12,78,97,["#fff","#c9b6ff","#ffd166"]):"");
    if(fx){ s+=N&&!W?fireflies(u,11,9,50,88):""; s+=W?fall("snow",24,13,["#fff"]):sea==="spring"?fall("leaf",10,14,["#ffc2d6","#ffe3ec"]):sea==="autumn"?fall("leaf",10,16,["#e8590c","#f2a33a"]):"" }
    if(o.bt) s+=plat(W?"snow":"grass",118,53,25,T)+plat(W?"snow":"grass",40,92,30,T);
  }
  else if(k==="jinja"){
    s+=cloud(110,16,1,cl,N?.45:.9,75)+cloud(64,10,.6,cl,N?.35:.8,60);
    const cd=T("#2f6b4a"), cd2=T("#3d7f58"), cd3=T("#24573c");
    for(let i=0;i<12;i++){ const x=-4+i*15+((i*7)%5); s+=cedar(x,56,30+((i*11)%12),11,i%2?cd3:cd) }
    s+=`<rect y="34" width="160" height="24" fill="url(#cvm${u})" opacity=".4"/>`;
    for(let i=0;i<9;i++){ const x=4+i*20+((i*5)%7); if(x>26&&x<64) continue; s+=cedar(x,62,34+((i*13)%10),13,cd2) }
    s+=Pt("M0,60 Q80,55 160,60 V100 H0Z",T(G("#6aa860")));
    /* đền xa + bậc đá */
    s+=R(36,40.6,18,7.4,T("#f1e3cb"))+Pt("M31,41 Q45,31 59,41 L56,42.2 Q45,36 34,42.2Z",T(W?"#f2f6fc":"#4a5568"))+R(43,43.6,4,4.4,T("#7a2e2e"))+Pt("M35,48 L55,48 L60,62 L30,62Z",T("#c9ccd4"));
    for(let i=0;i<5;i++) s+=Ln(`M${f(34.4-i*1)},${f(50.6+i*2.6)} H${f(55.6+i*1)}`,T("#9aa0ae"),.4);
    /* torii lớn */
    s+=torii(45,66,34,25,T("#e03131"))+Ln("M34,49.2 Q45,52.6 56,49.2",T("#e9d8a6"),.9)+[38,42,48,52].map(x=>Pt(`M${x},${f(50.4+(Math.abs(45-x)<4?.8:0))} l-.9,2.6 l1.8,0Z`,"#fff")).join("");
    /* đường lát đá */
    s+=Pt("M30,62 L60,62 L86,100 L8,100Z",T("#d5d8de"))+Ln("M33,70 H66 M27,80 H72.6 M20,90 H79.6 M45,62 V100 M38,62 L27,100 M52,62 L66,100",T("#aab0bc"),.35);
    s+=toro(u,22,74,1.15,N||tod==="dusk")+toro(u,72,74,1.15,N||tod==="dusk")+toro(u,10,90,1.5,N||tod==="dusk")+toro(u,96,92,1.5,N||tod==="dusk");
    s+=tree(140,68,1.5,T(L(sea==="spring"?"#ffb3cc":"#e8794a")))+tree(152,74,1.2,T(L(sea==="spring"?"#ffc4d8":"#f2a33a")));
    s+=tufts(23,o.mini?5:14,66,98,T(G("#4f8f4a")));
    if(fx){ s+=N&&!W?fireflies(u,7,21,46,86):""; s+=W?fall("snow",24,23,["#fff"]):sea==="spring"?fall("leaf",12,24,["#ffc2d6","#ffe3ec"]):fall("leaf",sea==="autumn"?14:6,26,["#e8590c","#f2a33a","#c92a2a"]) }
    if(o.bt) s+=plat(W?"snow":"stone",118,53,25,T)+plat(W?"snow":"stone",40,92,30,T);
  }
  else if(k==="yoru"){
    s+=cloud(40,18,.9,"#3a3f85",.6,90)+cloud(126,30,.7,"#4a3f8a",.5,70);
    const r=rng(77);
    for(let i=0;i<9;i++){ const x=i*19-6, w=14+r()*5, h=22+r()*22; s+=R(x,58-h,w,h,"#141743")+(r()>.5?R(x+w*.3,58-h-3,w*.25,3,"#141743")+R(x+w*.4,58-h-7,.5,4,"#141743")+C(x+w*.4+.25,58-h-7,.5,"#ff5a4d",` class="cv-tw"`):"") ;
      for(let a2=0;a2<3;a2++) for(let b2=0;b2<Math.floor(h/6);b2++) if(r()>.6) s+=R(x+2+a2*4,58-h+3+b2*6,1.6,2,"#ffe9a8",` opacity=".35"`) }
    const cols=["#ffd97a","#ffd97a","#ff9ec7","#8fe3ff","#ffe9a8"];
    for(let i=0;i<7;i++){ const x=i*24-8, w=21, h=20+r()*22, y=62-h, bc=i%2?"#262a5e":"#1f2355"; s+=R(x,y,w,h,bc)+R(x,y,w,1.2,"#3a4084")+R(x+w-2.4,y,2.4,h,"#191c48",` opacity=".6"`)+(i%3===0?R(x+3,y-3.4,5,3.4,"#1f2355")+E(x+5.5,y-3.4,2.5,.8,"#2d3270"):"");
      for(let a2=0;a2<4;a2++) for(let b2=0;b2<Math.floor(h/5.4)-1;b2++) if(r()>.34) s+=R(x+2.4+a2*4.2,y+3.4+b2*5.4,2.6,3,cols[Math.floor(r()*cols.length)],` opacity="${f(.55+r()*.45)}"${r()>.86?` class="cv-tw"`:""}`);
      s+=R(x+1,60.4-6,w-2,1.2,["#e03131","#f08c00","#2f9e44","#1c7ed6"][i%4])+R(x+3,56,5,6,"#ffe9a8",` opacity=".85"`)+R(x+11,56.6,7,4.4,"#8fe3ff",` opacity=".5"`);
      if(W) s+=R(x-.4,y-.9,w+.8,1.4,"#eef3fb") }
    /* biển hiệu kana */
    const sign=(x,y,w,h,c,t,v)=>glow(u,x+w/2,y+h/2,Math.max(w,h)*.9,.5)+R(x,y,w,h,c,` rx=".6"`)+`<text x="${f(x+w/2)}" y="${f(v?y+3.6:y+h/2+1.2)}" font-size="3.2" font-weight="700" text-anchor="middle" fill="#fff" font-family="sans-serif"${v?` writing-mode="vertical-rl"`:""}>${v?"":t}</text>`+(v?t.split("").map((ch,i)=>`<text x="${f(x+w/2)}" y="${f(y+3.6+i*3.5)}" font-size="3.2" font-weight="700" text-anchor="middle" fill="#fff" font-family="sans-serif">${ch}</text>`).join(""):"");
    s+=sign(58,34,5,15,"#e03131","ラーメン",1)+sign(83,40,11,4.6,"#2f9e44","くすり")+sign(142,36,5,11.6,"#7048e8","ほんや",1);
    /* cột điện, dây */
    s+=R(100,28,1,34,"#0f1233")+R(97,31,7,.8,"#0f1233")+Ln("M0,34 Q50,42 100.5,31.4 Q130,40 160,33",`#0f1233`,.3)+Ln("M0,38 Q50,45 100.5,34 Q130,43 160,37",`#0f1233`,.25);
    /* dây đèn lồng */
    s+=Ln("M0,45 Q40,54 80,46 Q120,54 160,45","#2b2238",.3); for(let i=0;i<9;i++){ const x=8+i*18, y=46.4+Math.sin((i%4.5)/4.5*3.14)*3.6; s+=`<g class="cv-sw" style="animation-delay:${f(-i*.35)}s">${lantern(u,x,y,.72,1,i%3===1?"#ffb347":"#ff5a4d")}</g>` }
    /* đường phố */
    s+=R(0,62,160,38,"#2a2e5c")+R(0,62,160,1.6,"#474d92")+Pt("M0,67 H160 V100 H0Z","#20244c");
    for(let i=0;i<8;i++){ const x=8+i*21; s+=Pt(`M${x-3},67 h7 l3,33 h-13Z`,cols[i%cols.length],` opacity=".1"`) }
    for(let i=0;i<7;i++){ const x=58+i*7; s+=Pt(`M${x},72 h4 l${f((i-3)*.9+1.2)},9 h-${f(5.2)}Z`,"#d9def7",` opacity=".2"`) }
    s+=Ln("M0,88 H26 M44,88 H70 M112,88 H134 M150,88 H160","#565c9c",.9,` opacity=".5"`)+E(98,94,12,1.8,"#8fe3ff",` opacity=".12"`)+E(30,97,10,1.4,"#ff9ec7",` opacity=".12"`);
    s+=R(126,34,.9,30,"#0f1233")+Ln("M126.4,34 q4,-2 7,1","#0f1233",.7)+glow(u,134,36.5,9,.7)+E(134,36,1.6,.8,"#fff3b0")+Pt("M131,37 L137,37 L146,66 L122,66Z","#fff3b0",` opacity=".07"`);
    /* quán yatai */
    s+=glow(u,22,54,20,.55)+R(8,46,28,2,"#7a2e2e")+R(9,48,26,5.6,"#c92a2a")+[11.4,17,22.6,28.2].map((x,i)=>R(x,48,5,5.6,i%2?"#e03131":"#c92a2a")+`<text x="${x+2.5}" y="52.4" font-size="3" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="700">${"おでん屋"[i]}</text>`).join("")+R(9,53.6,1,10,"#5c3f2e")+R(34,53.6,1,10,"#5c3f2e")+R(8,60,28,4.4,"#8a6238")+R(8,60,28,.9,"#b88955")+C(14,58.6,1.5,"#f4e6c8")+C(20,58.8,1.3,"#f4e6c8")+`<g class="cv-smk">${C(27,56,1.1,"#fff",` opacity=".5"`)}${C(28,53,1.4,"#fff",` opacity=".3"`)}</g>`+lantern(u,38.6,47,.9,1);
    /* máy bán hàng */
    s+=glow(u,150,58,10,.5)+R(146,50,8,13,"#e8f1ff")+R(147,51.4,6,5,"#8fe3ff")+[147.6,149.6,151.6].map(x=>R(x,52,1.2,3.4,["#e03131","#2f9e44","#f08c00"][Math.round((x-147.6)/2)])).join("")+R(147,58,6,1,"#e03131");
    if(fx) s+=W?fall("snow",28,33,["#fff"]):sea==="spring"?fall("leaf",8,34,["#ffc2d6"]):"";
    if(o.bt) s+=plat("street",118,53,25,c=>c)+plat("street",40,92,30,c=>c);
  }
  else if(k==="kaminari"){
    const cc=T("#3a4068"), cc2=T("#4a5180");
    s+=`<g class="cv-bolt"><rect width="160" height="100" fill="#dfe6ff" opacity=".5"/>${Ln("M96,6 L88,24 L95,24 L84,44 L90,44 L82,58","#fff7c2",1.6)}${Ln("M95,24 L104,34 L100,34 L106,44","#fff7c2",.9)}</g>`;
    s+=`<g class="cv-bolt" style="animation-delay:-3.3s;animation-duration:9s">${Ln("M30,4 L26,16 L31,16 L24,30","#fff7c2",1)}</g>`;
    for(let i=0;i<7;i++){ const x=i*26-6; s+=cloud(x+8,10+((i*5)%6),1.5,i%2?cc:cc2,.95,50+i*6) } for(let i=0;i<5;i++) s+=cloud(i*36+12,20+((i*3)%4),1.1,T("#565f90"),.8,70+i*5);
    s+=Pt(rangeD(56,34,3,5),T("#6a7399"))+Pt(capD(56,34,3,5),T("#c9d1ea"),` opacity=".8"`)+Pt(rangeD(60,24,9,6),T("#58618a"))+`<rect y="40" width="160" height="22" fill="url(#cvm${u})" opacity=".25"/>`+Pt(rangeD(66,14,15,8),T("#4a5278"));
    s+=Pt("M0,66 Q40,62 80,66 T160,64 V100 H0Z",T("#565e85"))+Pt("M0,78 Q50,72 100,78 T160,76 V100 H0Z",T("#474e72"));
    /* cây khô, đá, tinh thể sét */
    s+=Ln("M14,80 C14,70 12,62 16,52 M15,64 L8,56 M15,60 L22,53 M16,54 L12,46 M16,54 L21,47",T("#2b2f4a"),1.2);
    const rk=(x,y,w,h,c)=>Pt(`M${x},${y} L${x+w*.2},${y-h} L${x+w*.62},${f(y-h*1.15)} L${x+w},${f(y-h*.3)} L${x+w*.9},${y}Z`,c)+Pt(`M${x+w*.2},${y-h} L${x+w*.62},${f(y-h*1.15)} L${x+w*.5},${f(y-h*.3)}Z`,lt(c,.18));
    s+=rk(58,72,12,7,T("#676f96"))+rk(140,84,16,9,T("#5a6288"))+rk(84,96,10,5,T("#5a6288"));
    const cry=(x,y,sz)=>glow(u,x,y-sz*2,sz*4.5,.8)+Pt(`M${x},${y} L${f(x-sz)},${f(y-sz*2.4)} L${x},${f(y-sz*4)} L${f(x+sz)},${f(y-sz*2.4)}Z`,"#ffe14d",` class="cv-tw"`)+Pt(`M${x},${y} L${x},${f(y-sz*4)} L${f(x+sz)},${f(y-sz*2.4)}Z`,"#fff3a0");
    s+=cry(66,73,1)+cry(150,84,1.3)+cry(4,92,1.2);
    s+=Ln("M30,90 l8,-3 l4,2 l9,-4 M96,86 l7,2 l5,-3",T("#353b5c"),.4);
    if(fx) s+=fall("rain",46,41,["#cfd8ff"]);
    if(o.bt) s+=plat("rock",118,53,25,T)+plat("rock",40,92,30,T);
  }
  else if(k==="kumo"){
    const c1=T("#ffffff"), c2=T("#eaf1ff"), c3=T("#d6e4ff");
    s+=`<circle cx="${sunX}" cy="${N?sunY:sunY+6}" r="34" fill="url(#cvh${u})" opacity=".5"/>`;
    [["#ff8fa3",62],["#ffb347",59.4],["#ffe066",56.8],["#8ce99a",54.2],["#74c0fc",51.6],["#b197fc",49]].forEach(([c,r])=>{ s+=`<path d="M${f(80-r)},64 A${r},${r} 0 0 1 ${f(80+r)},64" fill="none" stroke="${c}" stroke-width="2.4" opacity="${N?.35:.6}"/>` });
    /* mây vũ tích xa */
    const tower=(x,y,sz,c)=>E(x,y,14*sz,5*sz,c)+C(x-6*sz,y-4*sz,6*sz,c)+C(x+2*sz,y-8*sz,7.4*sz,c)+C(x+9*sz,y-3.6*sz,5.4*sz,c)+C(x-1*sz,y-13*sz,5*sz,c);
    s+=`<g opacity=".8">${tower(20,58,1.2,c3)}${tower(146,56,1.4,c3)}</g>`+cloud(60,20,.8,c1,.8,80)+cloud(118,14,.6,c1,.7,60);
    /* đảo nổi + torii */
    const isl=(x,y,w)=>Pt(`M${x-w},${y} Q${x},${y+w*1.1} ${x+w},${y} Z`,T("#b79a7a"))+Pt(`M${x-w*.5},${f(y+w*.3)} Q${x},${f(y+w*1.1)} ${x+w*.4},${f(y+w*.36)}Z`,T("#9c8062"))+E(x,y,w,w*.2,T("#8fd673"))+E(x-w*.3,y-.4,w*.5,w*.12,T("#b5e6a0"));
    s+=`<g class="cv-bob">${isl(40,36,13)}${torii(40,36,10,8,T("#e03131"))}${tree(31,36,.7,T("#ffb3cc"))}${pine(49,36,.55,T("#3f8a56"))}${Ln("M47,40 q1,8 -1,14","#fff",1.2,` opacity=".7" class="cv-flow"`)}</g>`;
    s+=`<g class="cv-bob" style="animation-delay:-2.5s">${isl(146,34,8)}${tree(146,34,.8,T("#8fd673"))}</g>`;
    /* chim */
    s+=`<g class="cv-cl" style="animation-duration:30s">${Ln("M70,30 q1.6,-1.6 3,0 q1.4,-1.6 3,0 M80,34 q1.2,-1.2 2.4,0 q1.2,-1.2 2.4,0",T("#5a6aa8"),.45)}</g>`;
    /* sàn mây */
    s+=tower(8,70,1.1,c2)+tower(84,66,1,c2)+tower(150,72,1.2,c2)+Pt("M0,70 Q12,62 26,68 Q38,60 52,67 Q66,59 80,67 Q94,60 108,67 Q122,60 136,67 Q150,61 160,68 V100 H0Z",c1);
    s+=Pt("M0,84 Q16,77 32,83 Q48,76 64,83 Q80,77 96,84 Q112,77 128,83 Q144,78 160,84 V100 H0Z",c2,` opacity=".9"`)+E(60,76,18,2,"#fff",` opacity=".7"`)+E(130,90,22,2.4,"#fff",` opacity=".6"`);
    for(let i=0;i<10;i++){ const x=(i*47)%160, y=40+((i*31)%50); s+=Pt(`M${x},${y-1.4} L${x+.4},${y-.4} L${x+1.4},${y} L${x+.4},${y+.4} L${x},${y+1.4} L${x-.4},${y+.4} L${x-1.4},${y} L${x-.4},${y-.4}Z`,"#fff",` class="cv-tw" style="animation-delay:${f(i*.37)}s"`) }
    if(o.bt) s+=plat("cloud",118,53,25,T)+plat("cloud",40,92,30,T);
  }
  else if(k==="ryuu"){
    const rk1=T("#124c4f"), rk2=T("#1a6263"), rk3=T("#0c3a40");
    s+=`<circle cx="72" cy="10" r="40" fill="url(#cvh${u})" opacity=".35"/>`;
    /* vách xa + thác */
    s+=Pt("M0,0 H160 V60 H0Z",T("#1d6e6c"),` opacity=".55"`)+Pt("M52,0 H94 L98,70 L48,70Z",T("#1a5f62"));
    s+=R(58,0,30,70,T("#dff8ff"))+R(58,0,30,70,`url(#cvm${u})`,` opacity=".6"`);
    for(let i=0;i<9;i++) s+=Ln(`M${f(60+i*3.3)},0 V70`,T(i%2?"#a9e6f5":"#ffffff"),i%3?.6:1,` class="cv-flow" style="animation-duration:${f(.7+((i*3)%5)*.12)}s" opacity=".85"`);
    /* shimenawa + shide */
    s+=Ln("M50,16 Q73,23 96,16",T("#e9d8a6"),1.3)+[58,66,73,80,88].map(x=>Pt(`M${x},${f(18.6+(Math.abs(73-x)<9?1.2:0))} l-1.1,3.4 l2.2,0Z`,"#fff")).join("");
    /* vách đá hai bên */
    s+=Pt("M0,0 H40 L50,20 L46,34 L54,50 L50,70 L0,74Z",rk1)+Pt("M0,0 H22 L30,22 L24,40 L32,58 L28,72 L0,74Z",rk3)+Pt("M160,0 H104 L96,18 L100,36 L94,52 L98,70 L160,72Z",rk1)+Pt("M160,0 H126 L120,24 L126,42 L120,60 L124,71 L160,72Z",rk3);
    s+=Ln("M36,10 L44,24 L40,36 L48,52 M10,30 L20,34 M112,14 L104,30 L108,44 L100,58 M140,36 L130,40",rk2,.6,` opacity=".8"`);
    /* dây leo, rêu */
    for(let i=0;i<6;i++){ const x=[6,16,34,118,134,150][i]; s+=Ln(`M${x},0 q${i%2?2:-2},${10+i*2} 0,${18+((i*7)%10)}`,T("#3f9a6a"),.7,` class="cv-sw" style="animation-delay:${-i*.5}s"`) }
    s+=E(26,22,5,1.6,T("#3f9a6a"))+E(130,24,6,1.6,T("#3f9a6a"))+E(42,50,4,1.3,T("#4aa878"))+E(104,52,4,1.3,T("#4aa878"));
    /* tinh thể */
    const cry=(x,y,sz,c)=>`<circle cx="${x}" cy="${f(y-sz*2)}" r="${f(sz*5)}" fill="url(#cvh${u})" opacity=".45"/>`+Pt(`M${x},${y} L${f(x-sz)},${f(y-sz*2.6)} L${x},${f(y-sz*4.4)} L${f(x+sz)},${f(y-sz*2.6)}Z`,c,` class="cv-tw"`)+Pt(`M${x},${y} L${x},${f(y-sz*4.4)} L${f(x+sz)},${f(y-sz*2.6)}Z`,lt(c,.4));
    s+=cry(12,66,1.2,"#63e6be")+cry(18,68,.8,"#74c0fc")+cry(148,64,1.3,"#63e6be")+cry(140,67,.8,"#b197fc")+cry(34,44,.7,"#74c0fc");
    /* hồ + sương */
    s+=Pt("M0,72 Q80,64 160,72 V100 H0Z",T("#2a8f8a"))+E(74,76,44,7,T("#7fe0d6"))+E(74,75,36,5,T("#c9fbf4"),` opacity=".8"`);
    for(let i=0;i<5;i++) s+=E(74,76,10+i*8,1.6+i*1.1,"none",` stroke="#fff" stroke-width=".4" opacity="${f(.6-i*.1)}" class="cv-shim" style="animation-delay:${i*.4}s"`);
    s+=`<g class="cv-mist">${E(60,69,20,4.4,"#fff",` opacity=".55"`)}${E(88,70,18,4,"#fff",` opacity=".5"`)}${E(74,66,14,3.6,"#fff",` opacity=".45"`)}</g>`;
    s+=Pt("M0,84 Q40,78 80,86 T160,82 V100 H0Z",T("#1f6f68"))+E(20,90,10,2.4,rk2)+E(146,94,12,2.6,rk2)+tufts(51,o.mini?4:10,84,98,T("#3f9a6a"));
    if(fx){ s+=fireflies(u,8,61,30,86) }
    if(o.bt) s+=plat("moss",118,53,25,T)+plat("moss",40,92,30,T);
  }
  /* viền tối nhẹ quanh cảnh để linh thú nổi lên */
  if(o.bt) s+=`<rect width="160" height="100" fill="url(#cvv${u})"/><defs><radialGradient id="cvv${u}" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#0b1030" stop-opacity="0"/><stop offset="1" stop-color="#0b1030" stop-opacity=".35"/></radialGradient></defs>`;
  return s+"</svg>" }

const css=document.createElement("style"); css.textContent=`
.cv .cv-cl{animation:cvCl 60s ease-in-out infinite alternate}
.cv .cv-tw{animation:cvTw 2.6s ease-in-out infinite}
.cv .cv-sw{transform-box:fill-box;transform-origin:50% 0;animation:cvSw 4s ease-in-out infinite alternate}
.cv .cv-shim{animation:cvTw 3.2s ease-in-out infinite}
.cv .cv-smk{animation:cvSmk 5s ease-out infinite}
.cv .cv-flow{stroke-dasharray:5 3;animation:cvFlow .9s linear infinite}
.cv .cv-ff{animation:cvFf 8s ease-in-out infinite}
.cv .cv-f{animation:cvFall 8s linear infinite}
.cv .cv-f-rain{animation-name:cvRain}
.cv .cv-spin{transform-box:fill-box;transform-origin:center;animation:cvSpin 3s linear infinite}
.cv .cv-bolt{opacity:0;animation:cvBolt 7s linear infinite}
.cv .cv-bob{animation:cvBob 6s ease-in-out infinite alternate}
.cv .cv-mist{animation:cvCl 14s ease-in-out infinite alternate}
.cv.cv-st *{animation:none!important}.cv.cv-st .cv-bolt{opacity:0}
@keyframes cvCl{from{transform:translateX(-7px)}to{transform:translateX(7px)}}
@keyframes cvTw{0%,100%{opacity:1}50%{opacity:.25}}
@keyframes cvSw{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}
@keyframes cvSmk{0%{transform:translate(0,2px);opacity:0}25%{opacity:1}100%{transform:translate(3px,-7px);opacity:0}}
@keyframes cvFlow{to{stroke-dashoffset:-8}}
@keyframes cvFf{0%,100%{transform:translate(0,0);opacity:.15}25%{transform:translate(5px,-4px);opacity:1}50%{transform:translate(-3px,-8px);opacity:.3}75%{transform:translate(-6px,-2px);opacity:1}}
@keyframes cvFall{0%{transform:translate(0,0)}50%{transform:translate(-9px,55px)}100%{transform:translate(4px,110px)}}
@keyframes cvRain{0%{transform:translate(0,0)}100%{transform:translate(-36px,112px)}}
@keyframes cvSpin{to{transform:rotate(360deg)}}
@keyframes cvBolt{0%,91%,100%{opacity:0}92%{opacity:1}93.5%{opacity:.15}95%{opacity:.9}97%{opacity:0}}
.lt-next{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 12px}
.lt-next>div{border-radius:16px;padding:10px 14px;border:2px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06)}
.lt-next .lt-nx2{border-color:#FFC93C;background:rgba(255,201,60,.1)}
.lt-next em{font-style:normal;font-size:11px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#FFE3A3}
.lt-next p{margin:4px 0 6px;line-height:1.55}.lt-next .jp{font-size:16px;line-height:2}.lt-next rt{font-size:.55em;color:#C9C3E6}.lt-next small{color:#C9C3E6}
.lt-tut ol{padding-left:20px;margin:8px 0}.lt-tut li{margin:7px 0;line-height:1.5}
@media (max-width:640px){.lt-next{grid-template-columns:1fr}}
@keyframes cvBob{from{transform:translateY(-1.2px)}to{transform:translateY(1.2px)}}`;
document.head.appendChild(css);
window.LTCANH={draw,todNow,seasonNow,plat};
})();
