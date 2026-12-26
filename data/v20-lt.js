/* Sổ luyện N3 — v20: Rừng Linh thú 言霊の森（ことだまのもり）
   Hai chế độ dùng chung một kiểu đánh:
   · Hành trình: 7 vùng, gặp linh thú hoang → đánh → ném bùa bắt; thắng người giữ đền để lấy huy hiệu.
   · Vượt Vũ Môn 登竜門: chạy theo lượt 50 đợt, sau mỗi đợt chọn 1 trong 3 phần thưởng, 10 đợt một boss.
   Mỗi đòn đánh, mỗi lần ném bùa đều phải trả lời một câu tiếng Nhật; chiêu càng mạnh câu càng khó. */
(function(){
"use strict";
const V=window.V18, A=window.LTART; if(!V||!A){ console.warn("[v20 lt] thiếu V18 hoặc LTART"); return }
const {$,$$,safe,pick,rnd,clamp,nf,shuf}=V.util; const SFX=V.sfx;
const H=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let SPD=1; const wait=ms=>new Promise(r=>setTimeout(r,ms/SPD));
const ri=(a,b)=>Math.floor(a+Math.random()*(b-a+1));
const today=()=>safe(()=>TODAY,new Date().toISOString().slice(0,10));

/* ================= dữ liệu lưu: S.m18.lt ================= */
const LDEF=()=>({vil:{a:{},acc:{},t:0,bo:0},st:"",tm:[],box:[],dex:{},shd:{},bag:{fuda:5,suzu:0,kin:0,kusuri:3,mizu:1,ame:0},bd:{},stk:0,best:0,bw:0,win:0,cat:0,day:"",run:null,t:0,sao:0,dt:{r:0,w:0,best:0},gfx:"auto",ne:"1",td:"1"});
function LS(){ const m=V.M(); let l=m.lt; if(!l||typeof l!=="object"||Array.isArray(l)) l=m.lt=LDEF(); const d=LDEF();
  for(const k in d){ if(k==="run") continue; if(l[k]==null||typeof l[k]!==typeof d[k]||Array.isArray(l[k])!==Array.isArray(d[k])) l[k]=d[k] }
  for(const k in d.bag) if(typeof l.bag[k]!=="number") l.bag[k]=0; if(l.run===undefined) l.run=null; return l }
function save(){ LS().t=Date.now(); V.dirty() }
function mergeLT(x){ if(!x||typeof x!=="object") return; const l=LS();
  Object.entries(x.dex||{}).forEach(([k,v])=>{ l.dex[k]=Math.max(l.dex[k]||0,+v||0) }); Object.entries(x.shd||{}).forEach(([k,v])=>{ if(v) l.shd[k]=1 }); Object.entries(x.bd||{}).forEach(([k,v])=>{ if(v) l.bd[k]=1 });
  l.best=Math.max(l.best||0,x.best||0); l.bw=Math.max(l.bw||0,x.bw||0);
  if((x.t||0)>(l.t||0)){ ["st","tm","box","bag","stk","win","cat","day","run","vil","sao","dt","gfx","ne","td"].forEach(k=>{ if(x[k]!==undefined) l[k]=x[k] }); l.t=x.t } }
const _ms=window.mergeState;
if(typeof _ms==="function") window.mergeState=function(inc){ const r=_ms.apply(this,arguments); try{ mergeLT(inc&&inc.m18&&inc.m18.lt) }catch(e){ console.error("[v20 lt]",e) } return r };

/* ================= tính cách (cũng là từ vựng) ================= */
const PE={genki:{k:"元気",r:"げんき",n:"Hăng hái",m:[1,1.1,.92,1]},nonbiri:{k:"のんびり",r:"のんびり",n:"Thong thả",m:[1.1,1,1,.9]},majime:{k:"真面目",r:"まじめ",n:"Nghiêm túc",m:[1,1,1,1]},
  sekkachi:{k:"せっかち",r:"せっかち",n:"Hấp tấp",m:[1,1,.92,1.1]},ganko:{k:"頑固",r:"がんこ",n:"Bướng bỉnh",m:[1,1,1.1,.92]},yasashii:{k:"優しい",r:"やさしい",n:"Hiền lành",m:[1.08,.94,1.04,1]},itazura:{k:"いたずら",r:"いたずら",n:"Nghịch ngợm",m:[.94,1.06,1,1.06]}};

/* ================= chiêu thức (mỗi chiêu là một từ) =================
   e: burn bỏng · stun tê · sleep ngủ · atkDn/defDn/spdDn hạ chỉ số đối thủ · atkUp tăng công mình · heal hồi máu · drain hút máu
      shield chắn nửa đòn tới · cure hồi máu + giải trạng thái · first ra đòn trước · dream ×2 khi đối thủ đang ngủ */
const MV={};
const mv=(id,k,r,vi,t,p,e,x)=>{ MV[id]={id,k,r,vi,t,p,e:e||"",x:x||0} };
mv("butsukaru","ぶつかる","ぶつかる","va chạm","none",40); mv("hikkaku","引っかく","ひっかく","cào","none",40); mv("kamitsuku","噛みつく","かみつく","cắn","none",60);
mv("hoeru","吠える","ほえる","sủa, gầm","none",0,"atkDn",1); mv("kakureru","隠れる","かくれる","ẩn nấp","none",0,"shield",1); mv("hirune","昼寝","ひるね","ngủ trưa","none",0,"heal",.5); mv("sumou","相撲","すもう","đấu vật sumo","none",70);
mv("happa","葉っぱ","はっぱ","lá cây","plant",40); mv("tsuru","蔓","つる","dây leo","plant",55,"drain",.5); mv("kougousei","光合成","こうごうせい","quang hợp","plant",0,"heal",.5);
mv("shinrinyoku","森林浴","しんりんよく","tắm rừng","plant",0,"cure",.35); mv("hanafubuki","花吹雪","はなふぶき","mưa hoa","plant",85); mv("kodamagaeshi","森の怒り","もりのいかり","cơn giận của rừng","plant",110);
mv("hibana","火花","ひばな","tia lửa","fire",40,"burn",.1); mv("takibi","焚き火","たきび","lửa trại","fire",60,"burn",.1); mv("kitsunebi_m","狐火","きつねび","lửa cáo","fire",75,"burn",.3);
mv("hanabi","花火","はなび","pháo hoa","fire",90); mv("homuranomai","焔の舞","ほむらのまい","vũ điệu ngọn lửa","fire",110,"burn",.2); mv("chagama","大地","だいち","sức mạnh đất mẹ","earth",110,"defDn",.2);
mv("mizushibuki","水しぶき","みずしぶき","bọt nước bắn","water",40); mv("awa","泡","あわ","bong bóng","water",50,"spdDn",.3); mv("niwakaame","にわか雨","にわかあめ","mưa rào","water",65);
mv("uzu","渦","うず","xoáy nước","water",80); mv("takinobori","滝登り","たきのぼり","vượt thác","water",100,"atkUp",.3); mv("amanogawa","天の川","あまのがわ","dải Ngân Hà","water",110);
mv("seidenki","静電気","せいでんき","tĩnh điện","elec",40,"stun",.3); mv("inazuma_m","稲妻","いなずま","tia chớp","elec",70,"stun",.2); mv("raimei","雷鳴","らいめい","sấm rền","elec",90);
mv("kaminaridaiko","落雷","らくらい","sét đánh","elec",110,"stun",.3); mv("raikou","七色","なないろ","bảy sắc cầu vồng","light",105,"stun",.2);
mv("dorodango","泥団子","どろだんご","viên bùn","earth",40,"spdDn",.3); mv("ishikoro","石ころ","いしころ","hòn sỏi","earth",55); mv("bakeru","丸まる","まるまる","cuộn tròn","earth",0,"shield",1);
mv("harazutsumi","踏ん張る","ふんばる","trụ vững","earth",0,"atkUp",1); mv("yamakuzure","山崩れ","やまくずれ","lở núi","earth",95);
mv("soyokaze_m","そよ風","そよかぜ","gió nhẹ","air",40); mv("habataki","羽ばたき","はばたき","vỗ cánh","air",55); mv("tsumujikaze_m","旋風","つむじかぜ","gió xoáy","air",70,"defDn",.2);
mv("tatsumaki","竜巻","たつまき","vòi rồng","air",100); mv("uchiwa","嵐の翼","あらしのつばさ","đôi cánh bão","air",105,"first",1);
mv("hikari","光","ひかり","tia sáng","light",45); mv("suzunone","鈴の音","すずのね","tiếng chuông","light",0,"cure",.35); mv("omamori","お守り","おまもり","bùa hộ mệnh","light",0,"shield",1);
mv("niji","虹","にじ","cầu vồng","light",80); mv("hinode","日の出","ひので","bình minh","light",95); mv("shishimai","星屑","ほしくず","bụi sao","light",100,"atkUp",.5);
mv("odokasu","脅かす","おどかす","hù dọa","shadow",50,"atkDn",.5); mv("yokaze","夜風","よかぜ","gió đêm","shadow",60); mv("komoriuta","子守唄","こもりうた","bài hát ru","shadow",0,"sleep",.75);
mv("tsukiakari","月明かり","つきあかり","ánh trăng","shadow",0,"heal",.4); mv("akumu","悪夢","あくむ","ác mộng","shadow",80,"dream",1); mv("bakeneko","三日月","みかづき","trăng lưỡi liềm","shadow",105); mv("yumekui","夢うつつ","ゆめうつつ","mơ màng","shadow",95,"drain",.5);
/* chiêu đặc trưng của dạng cuối — có hoạt cảnh tuyệt chiêu riêng */
const SIG=new Set(["kodamagaeshi","homuranomai","takinobori","kaminaridaiko","chagama","uchiwa","shishimai","bakeneko","yumekui","raikou","amanogawa"]);
/* học chiêu theo cấp: [cấp, chiêu, cần ít nhất dạng thứ mấy] */
const LSET={
  bun:[[1,"butsukaru"],[1,"happa"],[7,"kougousei"],[10,"tsuru"],[15,"kakureru"],[20,"hanafubuki"],[27,"shinrinyoku"],[32,"kodamagaeshi",3],[36,"hikari",3]],
  fox:[[1,"hikkaku"],[1,"hibana"],[6,"hoeru"],[10,"takibi"],[15,"kitsunebi_m",2],[21,"kamitsuku"],[25,"hanabi"],[32,"homuranomai",3]],
  kappa:[[1,"butsukaru"],[1,"mizushibuki"],[6,"awa"],[10,"kamitsuku"],[15,"niwakaame"],[21,"uzu"],[28,"kakureru",3],[32,"takinobori",3]],
  raiju:[[1,"hikkaku"],[1,"seidenki"],[7,"hoeru"],[11,"kamitsuku"],[15,"inazuma_m"],[22,"raimei"],[28,"tsumujikaze_m",3],[33,"kaminaridaiko",3]],
  tanuki:[[1,"butsukaru"],[1,"dorodango"],[6,"bakeru"],[11,"ishikoro"],[16,"harazutsumi"],[22,"yamakuzure"],[28,"tsuru",3],[33,"chagama",3]],
  bird:[[1,"butsukaru"],[1,"soyokaze_m"],[6,"kakureru"],[11,"habataki"],[16,"tsumujikaze_m"],[22,"tatsumaki"],[28,"niwakaame",3],[33,"uchiwa",3]],
  koma:[[1,"butsukaru"],[1,"hikari"],[6,"hoeru"],[11,"suzunone"],[15,"ishikoro"],[19,"omamori"],[24,"shishimai",2],[30,"hinode"]],
  cat:[[1,"hikkaku"],[1,"odokasu"],[6,"yokaze"],[11,"kamitsuku"],[16,"tsukiakari"],[22,"bakeneko",2],[28,"akumu"]],
  baku:[[1,"butsukaru"],[1,"komoriuta"],[6,"yokaze"],[11,"hirune"],[16,"akumu"],[22,"yumekui",2],[28,"hikari",2]],
  snail:[[1,"butsukaru"],[1,"happa"],[6,"kakureru"],[11,"awa"],[16,"kougousei"],[22,"niwakaame"],[28,"hanafubuki"]],
  capy:[[1,"butsukaru"],[1,"dorodango"],[6,"hirune"],[11,"mizushibuki"],[16,"ishikoro"],[22,"uzu",2],[28,"yamakuzure"]],
  kasa:[[1,"butsukaru"],[1,"mizushibuki"],[6,"awa"],[11,"kamitsuku"],[16,"niwakaame"],[22,"tsuru",2],[28,"uzu"]],
  fish:[[1,"butsukaru"],[1,"mizushibuki"],[8,"awa"],[14,"niwakaame"],[20,"uzu"],[26,"hanabi"]],
  fly:[[1,"hikari"],[1,"happa"],[8,"kakureru"],[14,"tsuru"],[20,"suzunone"],[26,"hinode"]],
  kirin:[[1,"hikari"],[1,"tatsumaki"],[1,"suzunone"],[1,"raikou"],[45,"hinode"]],
  dragon:[[1,"uzu"],[1,"tatsumaki"],[1,"takinobori"],[1,"amanogawa"]]};
/* ================= v23: nối dữ liệu lõi trận đấu (data/v23-data.js) ================= */
const X=window.LT23||{NAT:{},ABIL:{},ABT:{},ABSP:{},MOVES:[],PHYS:[],OLDX:{},FAM:{},FAMADD:{},JP:{},STN:{},STJ:{},WX:{},STL:{}};
/* v32: 36 chiêu mới, mỗi hệ hai chiêu (từ vựng N4–N2), tự học theo hệ của linh thú */
const V32M=[]; { const M=(id,k,r,vi,t,p,c,acc,pp,x)=>V32M.push(Object.assign({id:"n_"+id,k,r,vi,t,p,c,acc,pp,e:"",x:0},x||{}));
M("hinoko","火の粉","ひのこ","tàn lửa bay","fire",22,"s",95,20,{hits:[2,5],an:"shoot"}); M("funka","噴火","ふんか","núi lửa phun","fire",105,"s",90,5,{an:"pillar",st:{k:"burn",x:.2}});
M("suiryuu","水流","すいりゅう","dòng nước chảy","water",65,"s",100,20,{an:"beam"}); M("tsunami","津波","つなみ","sóng thần","water",110,"s",85,5,{an:"wave"});
M("ochiba","落ち葉","おちば","lá rụng","plant",60,"s",100,20,{an:"gust",ao:{part:"leaf",col:"#e8893a"}}); M("mankai","満開","まんかい","hoa nở rộ","plant",95,"s",95,8,{an:"burst",ao:{part:"petal",col:"#ff8fc0"},drain:.25});
M("kanden","感電","かんでん","điện giật","elec",55,"s",100,20,{an:"zap",st:{k:"stun",x:.4}}); M("raiu","雷雨","らいう","mưa dông","elec",105,"s",85,5,{an:"bolt"});
M("sunakemuri","砂煙","すなけむり","bụi cát mù mịt","earth",55,"s",100,20,{an:"gust",sg:[["t","acc",-1,.5]]}); M("jiware","地割れ","じわれ","nứt đất","earth",105,"p",85,5,{an:"quake"});
M("maiagaru","舞い上がる","まいあがる","bay vút lên","air",0,"t",0,10,{an:"aura",sp:"air",sg:[["u","spd",1,1]]}); M("kyuukouka","急降下","きゅうこうか","bổ nhào","air",95,"p",90,8,{an:"tackle"});
M("hoshizora","星空","ほしぞら","bầu trời sao","light",65,"s",100,20,{an:"rain",ao:{part:"star5"}}); M("yoake","夜明け","よあけ","rạng đông","light",100,"s",90,5,{an:"pillar"});
M("kagefumi","影踏み","かげふみ","giẫm bóng","shadow",65,"p",100,20,{an:"slash",st:{k:"flinch",x:.2}}); M("kurayami","暗闇","くらやみ","bóng tối","shadow",100,"s",90,5,{an:"smoke"});
M("renda","連打","れんだ","đánh liên tiếp","none",22,"p",95,20,{hits:[2,5],an:"punch"}); M("totsugeki","突撃","とつげき","xung phong","none",90,"p",95,10,{an:"tackle"});
M("shimo","霜","しも","sương giá","ice",50,"s",100,20,{an:"gust",st:{k:"freeze",x:.12}}); M("hyouga","氷河","ひょうが","sông băng","ice",105,"s",85,5,{an:"wave"});
M("dokunonuma","毒の沼","どくのぬま","đầm lầy độc","poison",65,"s",100,15,{an:"whirl",st:{k:"poison",x:.3}}); M("fushoku","腐食","ふしょく","ăn mòn","poison",95,"s",95,8,{an:"burst",sg:[["t","sd",-1,.3]]});
M("renzokugeri","連続蹴り","れんぞくげり","đá liên hồi","fight",25,"p",95,15,{hits:[2,5],an:"punch"}); M("hissatsu","必殺","ひっさつ","đòn kết liễu","fight",105,"p",85,5,{an:"slash",cr:1});
M("mure","群れ","むれ","bầy đàn","bug",24,"s",95,20,{hits:[2,5],an:"shoot"}); M("henshin","変身","へんしん","biến hình","bug",0,"t",0,10,{an:"aura",sg:[["u","atk",1,1],["u","sa",1,1]]});
M("jari","砂利","じゃり","sỏi đá","rock",22,"p",95,20,{hits:[2,5],an:"shoot"}); M("inseki","隕石","いんせき","thiên thạch","rock",110,"p",85,5,{an:"rockfall"});
M("yuurei","幽霊","ゆうれい","u linh","ghost",70,"s",100,15,{an:"smoke",st:{k:"confuse",x:.2}}); M("noroi","呪い","のろい","lời nguyền","ghost",0,"t",100,15,{an:"down",sg:[["t","def",-1,1],["t","sd",-1,1]]});
M("ryuunotsume","竜の爪","りゅうのつめ","vuốt rồng","dragon",75,"p",100,15,{an:"slash"}); M("ryuujin","竜神","りゅうじん","long thần","dragon",115,"s",85,5,{an:"whirl"});
M("yaiba","刃","やいば","lưỡi đao","steel",65,"p",100,20,{an:"crescent",cr:1}); M("tekken","鉄拳","てっけん","nắm đấm thép","steel",100,"p",90,5,{an:"punch"});
M("nendou","念動","ねんどう","dời vật bằng ý nghĩ","psychic",70,"s",100,15,{an:"whirl"}); M("mirai","未来","みらい","tương lai","psychic",105,"s",90,5,{an:"beam",ao:{rainbow:1}}) }
const V32T={}; V32M.forEach(m=>{ (V32T[m.t]=V32T[m.t]||[]).push(m.id) });
/* chiêu mới theo hệ: hệ chính học ở Lv 13 và 27, hệ phụ học ở Lv 20 */
const learn32=S=>{ const o=[], a=V32T[S.t[0]]||[], b=S.t[1]&&V32T[S.t[1]]||[]; if(a[0]) o.push([13,a[0]]); if(b[0]) o.push([20,b[0]]); if(a[1]) o.push([27,a[1]]); return o };
X.MOVES.concat(V32M).forEach(m=>{ MV[m.id]=m });
MV.__rest={id:"__rest",k:"休み",r:"やすみ",vi:"nghỉ lấy sức",t:"none",p:0,c:"t",e:"",x:0,pri:0,acc:0,pp:99};
Object.entries(X.OLDX).forEach(([id,o])=>{ if(MV[id]) Object.assign(MV[id],o) });
function normMove(m){ const e=m.e, x=m.x;
  if(!m.c) m.c=!m.p?"t":X.PHYS.includes(m.id)?"p":"s";
  if(e==="burn"||e==="stun") m.st=m.st||{k:e,x:x||1};
  else if(e==="sleep"){ m.st=m.st||{k:"sleep",x:1}; if(m.acc==null) m.acc=Math.round((x||1)*100) }
  else if(e==="atkDn"||e==="defDn"||e==="spdDn") m.sg=m.sg||[["t",e.slice(0,3),-1,m.p?x:1]];
  else if(e==="atkUp") m.sg=m.sg||[["u","atk",1,m.p?x:1]];
  else if(e==="heal") m.heal=m.heal||x; else if(e==="cure"){ m.heal=m.heal||x; m.sp=m.sp||"cure" }
  else if(e==="drain") m.drain=m.drain||x; else if(e==="shield") m.sp=m.sp||"shield"; else if(e==="dream") m.sp=m.sp||"dream";
  if(m.pri==null) m.pri=e==="first"?1:0;
  if(m.acc==null) m.acc=!m.p?(m.st||(m.sg&&m.sg[0][0]==="t")?100:0):m.p>=110?85:m.p>=100?90:m.p>=90?95:100;
  if(m.pp==null) m.pp=!m.p?20:m.p<=45?30:m.p<=60?25:m.p<=80?15:m.p<=95?10:5;
  if(m.ct==null) m.ct=m.c==="p"?1:0;
  m.dmg=m.p>0||m.sp==="level"||m.sp==="half"||m.sp==="counter"; return m }
Object.values(MV).forEach(normMove);
Object.entries(X.FAM).forEach(([k,v])=>{ LSET[k]=v });
Object.entries(X.FAMADD).forEach(([k,v])=>{ if(LSET[k]) LSET[k]=LSET[k].concat(v).filter(r=>MV[r[1]]).map((r,i)=>[r,i]).sort((a,b)=>a[0][0]-b[0][0]||a[1]-b[1]).map(r=>r[0]) });
Object.entries(X.NAT).forEach(([k,v])=>{ PE[k]=v });
const NATK=Object.keys(X.NAT);
const hsh=u=>{ let h=0; u=String(u); for(let i=0;i<u.length;i++) h=(h*31+u.charCodeAt(i))>>>0; return h };
const abOf=c=>{ if(c.ab&&X.ABIL[c.ab]) return c.ab; const S=SPc(c); const L=(S.ab&&S.ab.length?S.ab:X.ABSP[c.sp]||X.ABT[S.t[0]]||[]).filter(a=>X.ABIL[a]); return L.length?L[hsh(c.u)%L.length]:"" };
const genderOf=c=>SPc(c).leg?"":(hsh(c.u+"g")%2?"♂":"♀");
const jl=k=>X.JP[k]?`<span class="jp lt-jl">${X.JP[k]}</span> `:"";
/* v24: Công ĐB / Thủ ĐB riêng. 34 con có sẵn dùng bảng LT23.SPR; con tự thiết kế (hoặc con có sẵn đã đổi bộ chiêu) tự suy:
   Công ĐB = Công × (0.8 + 0.45 × tỉ lệ chiêu Đặc biệt trong bộ chiêu), Thủ ĐB = Thủ × hệ số theo hệ. Người chơi chỉ điền 4 chỉ số. */
const RDT={rock:.8,steel:.85,earth:.85,bug:.85,fight:.85,none:.95,fire:.95,elec:.95,air:.95,shadow:.95,poison:1,ice:1,dragon:1.05,water:1.1,plant:1.1,ghost:1.1,light:1.15,psychic:1.15};
function spRatioOf(t,hoc,sp){ const S=sp&&A.SP[sp]; if(S&&X.SPR&&X.SPR[sp]&&!S.tu&&(!S.hoc||S.hoc===S.art)&&(!hoc||hoc===S.art)) return X.SPR[sp];
  const L=LSET[hoc]||(S?LSET[S.hoc||S.art]:null)||[]; const dm=L.map(r=>MV[r[1]]).filter(m=>m&&m.dmg&&m.p>1); const sh=dm.length?dm.filter(m=>m.c==="s").length/dm.length:.5;
  const T=t&&t.length?t:["none"]; return [Math.round((.8+.45*sh)*100)/100,Math.round(T.reduce((a,x)=>a+(RDT[x]||1),0)/T.length*100)/100] }
const b6=sp=>{ const S=A.SP[sp], b=S.b; if(b.length>=6) return b; const r=spRatioOf(S.t,null,sp); return [b[0],b[1],b[2],Math.max(5,Math.round(b[1]*r[0])),Math.max(5,Math.round(b[2]*r[1])),b[3]] };
const hearts=c=>Math.min(5,Math.floor(((c&&c.fr)||0)/51));
/* v24: xác suất theo chỉ số gốc — chỉ số càng cao, xác suất càng cao (không bao giờ chắc chắn).
   f(b) = (b − 40) / 80 kẹp 0…1 · Tốc → Né · Công ĐB → Chính xác · (Công+Tốc)/2 → Chí mạng · Công → Xuyên giáp · Thủ → Chặn đòn · Thủ ĐB → Kháng · Máu → Gồng trụ. Hệ cộng thêm chút ít. */
const PRB=[["eva","回避","かいひ","Né đòn",5,.15],["acc","命中","めいちゅう","Chính xác",3,.15],["crit","会心","かいしん","Chí mạng",-1,.10],["pierce","貫通","かんつう","Xuyên giáp",1,.20],["block","受け流し","うけながし","Chặn đòn",2,.20],["res","抵抗","ていこう","Kháng hiệu ứng",4,.30],["endure","踏ん張り","ふんばり","Gồng trụ",0,.15]];
const TYB={air:{eva:.05},ghost:{eva:.04,res:.04},bug:{eva:.03},elec:{eva:.03},psychic:{acc:.05},ice:{acc:.03},fight:{crit:.04,pierce:.04},fire:{crit:.03},shadow:{crit:.04},dragon:{pierce:.05},rock:{block:.06},steel:{block:.05,res:.05},earth:{block:.04},water:{res:.04},light:{res:.05},poison:{res:.03},plant:{endure:.05},none:{endure:.03}};
function prof6(b,t){ const f=x=>clamp(((+x||0)-40)/80,0,1); const o={}; PRB.forEach(([k,,,,i,mxp])=>{ o[k]=mxp*f(i<0?((+b[1]||0)+(+b[5]||0))/2:b[i]) });
  (t||[]).forEach(x=>{ const a=TYB[x]; if(a) Object.keys(a).forEach(k=>o[k]+=a[k]) }); Object.keys(o).forEach(k=>o[k]=Math.round(clamp(o[k],0,.35)*1000)/1000); return o }
const prof=c=>prof6(b6(c.sp),SPc(c).t);
const pct=x=>Math.round(x*100)+"%";
function profHTML(c,b,t){ const o=c?prof(c):prof6(b,t); return `<div class="lt-prb">${PRB.map(([k,jp,r,n])=>`<span title="${n}: ${pct(o[k])}"><b class="jp">${jp}</b><small>${n}</small><i><b style="width:${Math.round(o[k]/.35*100)}%"></b></i><em>${pct(o[k])}</em></span>`).join("")}</div>` }

/* ================= vùng đất (Hành trình) ================= */
const AREA=[
  {k:"satoyama",jp:"里山",r:"さとやま",n:"Làng chân núi",src:"n5",L:[3,7],w:{donguri:25,soyo:25,yuge:18,tsubomi:12,futaba:4,hinoko:4,shizuku:4,hotaru:6},nt:{hotaru:18,koneko:6},g:{t:"庭師",r:"にわし",vi:"thợ làm vườn",n:"Ông Kenji",tm:[["donguri",7],["tsubomi",8],["soyo",9]]},bd:"芽"},
  {k:"kawabe",jp:"川辺",r:"かわべ",n:"Bờ sông",src:"n5",L:[7,12],w:{kingyo:20,kasa:20,tsubomi:16,yuge:14,shizuku:8,hotaru:8,kappa:3},nt:{hotaru:22,yume:8},g:{t:"船頭",r:"せんどう",vi:"người lái đò",n:"Chị Mizuki",tm:[["kingyo",12],["kasa",13],["kappa",14]]},bd:"水"},
  {k:"jinja",jp:"神社",r:"じんじゃ",n:"Đền thần",src:"n4",L:[11,17],w:{komainu:24,koneko:16,kasa:14,yume:14,tanuki:10,hinoko:8,donguri:8},nt:{koneko:20,yume:20},g:{t:"巫女",r:"みこ",vi:"người giữ đền",n:"Cô Sakura",tm:[["komainu",16],["koneko",17],["shishi",19]]},bd:"鈴"},
  {k:"yoru",jp:"夜の町",r:"よるのまち",n:"Phố đêm",src:"n4",L:[16,23],w:{koneko:16,yume:16,kitsunebi:10,karakasa:12,tanuki:14,kingyo:14,hotaru:10,nekomata:3},nt:{nekomata:6,baku:4},g:{t:"店主",r:"てんしゅ",vi:"chủ quán",n:"Bác Taro",tm:[["karakasa",21],["baku",22],["nekomata",24]]},bd:"月"},
  {k:"kaminari",jp:"雷山",r:"かみなりやま",n:"Núi Sấm",src:"n3",L:[22,30],w:{pachi:16,inazuma:12,tsumuji:16,tanuki:14,onsen:10,kitsunebi:10,shishi:6,wakaba:8,kappa:8},nt:{nekomata:6},g:{t:"山伏",r:"やまぶし",vi:"người tu trên núi",n:"Thầy Gen",tm:[["inazuma",27],["onsen",28],["tengu",30]]},bd:"雷"},
  {k:"kumo",jp:"雲の上",r:"くものうえ",n:"Trên mây",src:"n3",L:[30,40],w:{tsumuji:14,inazuma:12,karakasa:12,kitsunebi:10,wakaba:10,kappa:10,shishi:8,baku:8,raijuu:3,tengu:3},nt:{},g:{t:"風神",r:"ふうじん",vi:"thần gió",n:"Phong Thần",tm:[["raijuu",36],["homura",37],["taki",38]]},bd:"風"},
  {k:"ryuu",jp:"竜の滝",r:"りゅうのたき",n:"Thác Rồng",src:"n3",L:[38,48],w:{taki:12,homura:10,kodama:10,raijuu:10,tengu:10,bunbuku:10,nekomata:12,ajisai:12,onsen:12},nt:{},g:{t:"長老",r:"ちょうろう",vi:"trưởng lão",n:"Trưởng lão Rồng",tm:[["kodama",44],["bunbuku",44],["ajisai",45],["nekomata",45],["ryuu",48]]},bd:"竜"}];
/* dạng câu hỏi theo vùng và độ khó: e dễ (chiêu ≤ 50) · m vừa (55–80, ném bùa) · h khó (≥ 85) */
const KQ=[
  {e:[["mean",3],["word",2]],m:[["read",2],["mean",2],["listen",1]],h:[["read",2],["listen",2],["word",1]]},
  {e:[["mean",3],["word",2]],m:[["read",2],["listen",2],["word",1]],h:[["read",2],["listen",2],["part",1]]},
  {e:[["mean",3],["word",2]],m:[["read",2],["listen",1],["mean",1]],h:[["read",2],["part",2],["listen",1]]},
  {e:[["mean",2],["word",2],["read",1]],m:[["read",2],["listen",2],["part",1]],h:[["cloze",2],["part",2],["read",1]]},
  {e:[["mean",2],["word",2]],m:[["read",2],["hv",2],["listen",1]],h:[["cloze",2],["part",2],["read",1]]},
  {e:[["mean",2],["word",1],["hv",1]],m:[["read",2],["hv",1],["gmean",1]],h:[["cloze",2],["gcloze",2],["gpat",1],["part",1]]},
  {e:[["mean",1],["read",1],["hv",1]],m:[["read",2],["gmean",1],["gpat",1]],h:[["cloze",2],["gcloze",2],["part",1],["gpat",1]]}];
const TIER={e:"câu dễ",m:"câu vừa",h:"câu khó"};
const tierOf=m=>m.qt||(!m.p?"e":m.p<=50?"e":m.p<=80?"m":"h");

/* ================= túi đồ ================= */
const ITEM={fuda:{k:"お札",r:"おふだ",n:"Bùa giấy",m:1,p:15,d:"Ném để bắt linh thú. Tỉ lệ ×1."},suzu:{k:"鈴",r:"すず",n:"Bùa chuông",m:1.6,p:45,d:"Tỉ lệ bắt ×1.6."},kin:{k:"金のお札",r:"きんのおふだ",n:"Bùa vàng",m:2.6,p:120,d:"Tỉ lệ bắt ×2.6."},
  kusuri:{k:"薬",r:"くすり",n:"Thuốc",p:25,d:"Hồi 50% máu cho 1 linh thú."},mizu:{k:"湧き水",r:"わきみず",n:"Nước suối thiêng",p:50,d:"Hồi sinh 1 linh thú đã kiệt sức (50% máu)."},
  ame:{k:"飴",r:"あめ",n:"Kẹo chữ",d:"+1 cấp cho 1 linh thú. Nhận khi xong nhiệm vụ học mỗi ngày và khi thắng người giữ đền. (飴 あめ: kẹo — đồng âm với 雨 あめ: mưa)"}};
const CHARMS=["fuda","suzu","kin"];
ITEM.ishi={k:"進化の石",r:"しんかのいし",n:"Đá tiến hoá",d:"Dùng cho linh thú cần đá để tiến hoá. Nhận khi thắng người giữ đền lần đầu, khi chuỗi đúng đạt 20 (mỗi ngày một viên) và khi trứng nở."};

/* v36: vật cầm theo khi ra trận (c.it) */
const HI={hachi:{k:"鉢巻",r:"はちまき",n:"Khăn trán chiến",d:"Gây thêm 12% sát thương"},koura:{k:"甲羅",r:"こうら",n:"Mai rùa nhỏ",d:"Nhận ít hơn 12% sát thương"},hane:{k:"羽飾り",r:"はねかざり",n:"Trâm lông vũ",d:"Tốc +20%"},juzu:{k:"数珠",r:"じゅず",n:"Chuỗi hạt",d:"Cuối mỗi lượt hồi 1/16 máu"},tasuki:{k:"襷",r:"たすき",n:"Dải chéo vai",d:"Một lần mỗi trận: đang trên nửa máu mà trúng đòn chí tử thì trụ lại 1 máu"},fude:{k:"筆",r:"ふで",n:"Bút học trò",d:"+40% kinh nghiệm cho con đeo nó"}};
/* ================= linh thú: chỉ số, cấp, chiêu ================= */
const SPc=c=>A.SP[c.sp];
const bst=sp=>{ const b=A.SP[sp].b, t=b.reduce((a,x)=>a+x,0); return b.length>=6?Math.round(t*4/6):t };
function stat(c){ const B6=b6(c.sp), L=c.lv, iv=c.iv||[8,8,8,8], I6=iv.length>=6?iv:[iv[0],iv[1],iv[2],iv[1],iv[2],iv[3]]; const P=PE[c.pe]||PE.majime;
  const nmul=i=>P.m?[P.m[0],P.m[1],P.m[2],P.m[1],P.m[2],P.m[3]][i]:(i&&P.up===i&&P.dn!==i?1.1:i&&P.dn===i&&P.up!==i?.9:1);
  const hp=Math.floor((Math.floor((2*B6[0]+I6[0])*L/100)+L+10)*nmul(0)*(c.bm||1)*1.6);
  const o=[1,2,3,4,5].map(i=>Math.floor((Math.floor((2*B6[i]+I6[i])*L/100)+5)*nmul(i)));
  return {hp,atk:o[0],def:o[1],sa:o[2],sd:o[3],spd:o[4]} }
const mx=c=>stat(c).hp;
const need=L=>Math.floor(L*L*1.2+16);
function movesFor(sp,lv){ const S=A.SP[sp]; return (LSET[S.hoc||S.art]||LSET[S.art]||[]).concat(learn32(S)).map((r,i)=>[r,i]).sort((a,b)=>a[0][0]-b[0][0]||a[1]-b[1]).map(r=>r[0]).filter(x=>x[0]<=lv&&(!x[2]||S.v>=x[2])).map(x=>x[1]).filter((x,i,a)=>a.indexOf(x)===i) }
function learn(c,init){ const all=movesFor(c.sp,c.lv); if(init){ c.mv=all.slice(-4); c.kn=all.slice(0,-4); return [] }
  c.kn=c.kn||[]; const has=new Set(c.mv.concat(c.kn)); const fresh=all.filter(m=>!has.has(m)); fresh.forEach(m=>{ if(c.mv.length<4) c.mv.push(m); else c.kn.push(m) }); return fresh }
/* v22: tiến hoá có thể tách nhánh (kiểu một con gốc → nhiều dạng); S.nxs = [{to,ev,dk}] với dk "" | "ngay" | "dem" */
function branches(sp){ const S=A.SP[sp]; if(!S) return []; if(S.nxs) return S.nxs.filter(b=>A.SP[b.to]); return S.nx&&A.SP[S.nx]?[{to:S.nx,ev:S.ev,dk:""}]:[] }
const FRV=160;
function nexts(sp,lv,stone,c){ const n=isNight(), fr=c&&c.fr||0; return branches(sp).filter(b=>lv>=b.ev&&(b.dk==="da"?!!stone:b.dk==="tt"?fr>=FRV:(!b.dk||(b.dk==="dem")===n))) }
function evoFor(sp,lv){ let s=sp; for(let i=0;i<4;i++){ const n=nexts(s,lv); if(n.length) s=pick(n).to; else break } return s }
function newMon(sp,lv,o){ o=o||{}; const c={u:"m"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),sp,lv,xp:0,iv:[0,0,0,0,0,0].map(()=>ri(0,31)),pe:pick(NATK.length?NATK:Object.keys(PE)),sh:o.sh?(+o.sh||1):0,fr:0,mv:[],kn:[]};
  if(o.bm) c.bm=o.bm; learn(c,true); c.hp=mx(c); return c }
function gainXP(c,g){ const out={up:0,learned:[],evo:null}; if(c.hp<=0) return out; c.xp=(c.xp||0)+g;
  while(c.xp>=need(c.lv)&&c.lv<60){ const m0=mx(c); c.xp-=need(c.lv); c.lv++; out.up++; c.hp=Math.min(mx(c),c.hp+(mx(c)-m0)); out.learned.push(...learn(c)) }
  const n=nexts(c.sp,c.lv,0,c); if(n.length) out.evo=n[0].to; return out }
function evolve(c,to){ if(!to){ const n=nexts(c.sp,c.lv,0,c); to=n.length?n[0].to:null } if(!to||!A.SP[to]) return null; const r=mx(c)?c.hp/mx(c):1; const from=c.sp; c.sp=to; c.hp=Math.max(1,Math.round(mx(c)*r)); const lr=learn(c); const l=LS(); l.dex[c.sp]=2; if(c.sh) l.shd[c.sp]=1; return {from,to:c.sp,learned:lr} }
function nm(c,plain){ const S=SPc(c); return plain?S.k:`<b class="jp">${H(S.k)}</b>${c.sh?' <span class="lt-shiny" title="Màu hiếm">✦</span>':""}` }
function art(c,o){ const h=A.draw(c.sp,Object.assign({shiny:!!c.sh},o||{})); return c.sh>1?h.replace('<svg class="',`<svg style="filter:hue-rotate(${c.sh===2?110:230}deg) saturate(1.15)" class="lt-sh${c.sh} `):h }
function tyBadges(sp,sz){ return A.SP[sp].t.map(t=>A.badge(t,sz)).join("") }
function hpCls(r){ return r>.5?"":r>.2?" mid":" low" }

/* ================= phong cảnh từng vùng ================= */
const isNight=()=>{ const h=new Date().getHours(); return h>=18||h<5 };
const month=()=>new Date().getMonth()+1;
function bgArea(k,night,o){ if(window.LTCANH){ try{ return LTCANH.draw(k,night,o) }catch(e){ console.warn("[v23 canh]",e) } }
  const P={satoyama:["#bfe6ff","#fff5d6","#a5dc8f","#6fbf62","#8cc56f"],kawabe:["#c6ecff","#effbff","#a9dfa0","#7cc4c9","#9bd28c"],jinja:["#ffcfb8","#fff0db","#c8d9a6","#e7c79a","#d8c08f"],
    yoru:["#1d2350","#3d2f6e","#2c2f5a","#3a3d6b","#454a78"],kaminari:["#5d6a99","#aab6dc","#7a84a6","#8d97b5","#9aa3bd"],kumo:["#ffe6f4","#d8ecff","#ffffff","#f1f6ff","#e9f2ff"],ryuu:["#0f5a63","#5fc6c0","#2f7f6e","#3f9a83","#4aa58c"]}[k]||["#bfe6ff","#fff","#9c9","#6a6","#8b8"];
  let sky0=P[0],sky1=P[1]; if(night&&!["yoru","ryuu"].includes(k)){ sky0="#1b2552"; sky1="#4a4a86" }
  let s=`<svg class="lt-bg" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="lts${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky0}"/><stop offset="1" stop-color="${sky1}"/></linearGradient></defs><rect width="160" height="100" fill="url(#lts${k})"/>`;
  const dark=night||k==="yoru";
  if(dark){ s+=`<circle cx="128" cy="16" r="8" fill="#fff6cf"/><circle cx="131" cy="14" r="7" fill="${sky0}"/>`; for(let i=0;i<14;i++) s+=`<circle cx="${(i*37)%160}" cy="${(i*23)%40+3}" r="${i%3?0.5:0.9}" fill="#fff" opacity=".8"/>` }
  else if(k!=="kaminari") s+=`<circle cx="130" cy="18" r="9" fill="#fff3b0" opacity=".9"/>`;
  const hill=(y,c,a)=>`<path d="M0,${y} Q20,${y-a} 40,${y-2} T80,${y-1} T120,${y-3} T160,${y} V100 H0Z" fill="${c}"/>`;
  if(k==="kaminari") s+=`<path d="M0,62 L18,30 L32,48 L50,20 L70,52 L88,28 L104,46 L122,18 L140,44 L160,30 V100 H0Z" fill="#6c7697"/><path d="M96,10 L90,24 L96,24 L88,40" fill="none" stroke="#ffe14d" stroke-width="2.2"/>`;
  if(k==="ryuu") s+=`<path d="M0,20 L40,24 L44,100 L0,100Z" fill="#245f57"/><path d="M160,18 L118,24 L114,100 L160,100Z" fill="#245f57"/><rect x="62" y="0" width="34" height="100" fill="#d9f6ff" opacity=".9"/><path d="M64,0 V100 M72,0 V100 M80,0 V100 M88,0 V100" stroke="#9fdcef" stroke-width="1.2"/>`;
  if(k==="kumo"){ s+=`<path d="M10,60 A60,60 0 0 1 150,60" fill="none" stroke="#ff9db5" stroke-width="2.4" opacity=".7"/><path d="M14,60 A56,56 0 0 1 146,60" fill="none" stroke="#ffd66b" stroke-width="2.4" opacity=".7"/><path d="M18,60 A52,52 0 0 1 142,60" fill="none" stroke="#8fe08f" stroke-width="2.4" opacity=".7"/><path d="M22,60 A48,48 0 0 1 138,60" fill="none" stroke="#8fc7ff" stroke-width="2.4" opacity=".7"/>` }
  if(!["kaminari","ryuu","kumo"].includes(k)) s+=hill(46,dark?"#2d3566":P[2],10);
  if(k==="jinja") s+=`<g fill="#e5484d" stroke="#8a1f24" stroke-width=".8"><rect x="18" y="20" width="4" height="34"/><rect x="44" y="20" width="4" height="34"/><path d="M10,18 Q33,13 56,18 L56,22 L10,22Z"/><rect x="14" y="27" width="38" height="3"/></g>`;
  if(k==="yoru"){ for(let i=0;i<7;i++){ const x=i*24-4, h=18+((i*7)%14); s+=`<rect x="${x}" y="${50-h}" width="20" height="${h}" fill="#262a52"/>`; for(let j=0;j<3;j++) s+=`<rect x="${x+3+j*6}" y="${54-h}" width="3" height="3" fill="#ffd97a" opacity="${(i+j)%3?.9:.35}"/>` }
    s+=`<path d="M0,22 Q80,34 160,22" fill="none" stroke="#333" stroke-width=".5"/>`; for(let i=0;i<8;i++){ const x=10+i*20, y=24+Math.sin(i/7*Math.PI)*5; s+=`<ellipse cx="${x}" cy="${y+3}" rx="3" ry="4" fill="#ff5a5a"/><rect x="${x-2}" y="${y-1.2}" width="4" height="1.4" fill="#222"/>` } }
  if(k==="satoyama") s+=`<path d="M108,40 L120,30 L132,40Z" fill="#b8874f"/><rect x="111" y="40" width="18" height="10" fill="#f3e3c3"/><rect x="118" y="43" width="4" height="7" fill="#7a5233"/>`;
  s+=k==="kumo"?`<path d="M0,64 Q10,54 22,60 Q30,50 44,58 Q56,50 68,58 Q80,48 94,58 Q108,50 120,58 Q134,50 146,58 Q156,54 160,60 V100 H0Z" fill="#fff"/>`:hill(66,dark&&k!=="yoru"?"#2a3a55":P[3],6);
  if(k==="kawabe") s+=`<path d="M0,70 Q40,64 80,72 T160,68 V84 Q120,80 80,86 T0,82Z" fill="#7cc7ef"/><path d="M14,74 h10 M60,78 h12 M110,74 h10 M136,79 h8" stroke="#fff" stroke-width="1" opacity=".8"/>`;
  if(k==="ryuu") s+=`<ellipse cx="79" cy="66" rx="40" ry="6" fill="#e9fbff" opacity=".8"/>`;
  s+=`<path d="M0,76 Q80,70 160,76 V100 H0Z" fill="${dark&&k!=="yoru"?"#26334d":P[4]}"/>`;
  s+=`<ellipse cx="118" cy="53" rx="25" ry="5.4" fill="#000" opacity=".12"/><ellipse cx="118" cy="52" rx="24" ry="5" fill="#fff" opacity=".22"/><ellipse cx="40" cy="92" rx="30" ry="6" fill="#000" opacity=".12"/><ellipse cx="40" cy="91" rx="29" ry="5.6" fill="#fff" opacity=".2"/>`;
  return s+`</svg>` }

/* ================= phần chung giao diện ================= */
const T=t=>V.title(`<span class="jp">言霊の森</span> ${t||"Rừng Linh thú"}`);
let MODAL=null;
function modal(html,cls){ closeModal(); const r=$("#v18"); if(!r) return null; const w=document.createElement("div"); w.className="lt-modal "+(cls||""); w.innerHTML=`<div class="lt-mbox">${html}${cls==="evo"?"":`<button type="button" class="lt-mx" data-v18="${cls==="sum"?"ltdone":"ltmx"}" aria-label="Đóng">✕</button>`}</div>`; w.addEventListener("click",e=>{ if(e.target===w&&cls!=="evo"&&cls!=="sum") closeModal() }); r.appendChild(w); MODAL=w; return w }
function closeModal(){ if(MODAL){ MODAL.remove(); MODAL=null } }
V.act("ltmx",()=>closeModal());
function teamStrip(arr){ return `<div class="lt-strip">${[0,1,2,3,4,5].map(i=>{ const c=arr[i]; if(!c) return `<span class="lt-slot empty"></span>`; const r=c.hp/mx(c); return `<span class="lt-slot${c.hp<=0?" ko":""}">${art(c,c.hp<=0?{mood:"ko"}:{})}<small>Lv ${c.lv}</small><i class="lt-hpb${hpCls(r)}"><b style="width:${Math.round(100*clamp(r,0,1))}%"></b></i></span>` }).join("")}</div>` }
function sayBtn(t){ return `<button type="button" class="lt-say" data-v18="ltsay" data-t="${H(t)}" aria-label="Nghe">🔊</button>` }
V.act("ltsay",b=>V.say(b.dataset.t));
function dailyGift(){ const l=LS(); if(!l.st||l.day===today()) return; const all=safe(()=>misProgress(misToday()).all,false); if(!all) return; l.day=today(); l.bag.ame+=2; l.bag.fuda+=3; save(); setTimeout(()=>safe(()=>toast("Xong nhiệm vụ học hôm nay: +2 飴 kẹo chữ, +3 お札 bùa giấy")),300) }

/* ================= màn chính ================= */
const STARTERS=["futaba","hinoko","shizuku"];
V.screen("lt",function(m){ T(); const l=LS(); dailyGift(); if(l.st&&window.LTHANH&&!l.cu38){ if(l.n32!==1){ l.n32=1; l.tm.concat(l.box).forEach(c=>{ if(c&&A.SP[c.sp]) learn(c) }); save() } safe(vilTick); return LTHANH.sanh(m,{egg:()=>safe(()=>eggBox(l)+qlvBox(l),""),opt:()=>safe(()=>optBox(l),""),guide:()=>safe(()=>guideBox(l),"")}) } if(l.st&&l.n32!==1){ l.n32=1; let n=0; l.tm.concat(l.box).forEach(c=>{ if(c&&A.SP[c.sp]) n+=learn(c).length }); save(); if(n) setTimeout(()=>safe(()=>toast(`Linh thú của bạn vừa học thêm ${n} chiêu mới! Vào 👥 Đội & kho để đổi chiêu.`)),500) } safe(vilTick);
  if(!l.st){ m.innerHTML=`<div class="v18-wrap lt-wrap"><div class="lt-intro"><div class="jp lt-big">言霊の森へようこそ</div><p>Mỗi từ tiếng Nhật có một linh hồn, gọi là <b class="jp">言霊（ことだま）</b>. Trong khu rừng này, linh hồn của từ ngữ hiện hình thành những linh thú. Trả lời đúng tiếng Nhật thì linh thú của bạn ra đòn, ném bùa trúng thì kết bạn được với linh thú hoang.</p>
    <p class="small muted">Tên mỗi linh thú là một từ tiếng Nhật thật. Bắt được con nào là học thêm một từ, kèm câu ví dụ.</p></div>
    ${l.cu&&l.cu.st?`<div class="lt-undo"><span>Bạn vừa bắt đầu lại. Muốn quay về lượt chơi cũ (${l.cu.n||0} linh thú)?</span><button type="button" class="v18-btn2" data-v18="ltundo">↩ Lấy lại lượt chơi cũ</button></div>`:""}<div class="lt-guidecta">📘 <span>Lần đầu chơi game kiểu Pokémon? Xem <b>hướng dẫn cho người mới</b> (mỗi chương 1 phút, làm bài kiểm tra cuối có quà).</span><button type="button" class="v18-btn2 buy" data-v18="ltgo" data-s="ltguide">Xem hướng dẫn</button></div><h3>Chọn bạn đồng hành đầu tiên</h3><div class="lt-starters">${STARTERS.map(sp=>{ const S=A.SP[sp]; return `<button type="button" class="lt-scard" data-v18="ltstart" data-sp="${sp}">${A.draw(sp)}<div class="jp lt-nm">${S.k}<small>${S.r}</small></div><div>${tyBadges(sp)}</div><p class="small">${H(S.d)}</p><span class="v18-btn2 buy">Chọn ${S.k}</span></button>` }).join("")}</div>
    <p class="small muted lt-tri">Ba hệ khắc nhau thành vòng: <b class="jp">草</b> thắng <b class="jp">水</b>, <b class="jp">水</b> thắng <b class="jp">火</b>, <b class="jp">火</b> thắng <b class="jp">草</b>. Con nào cũng gặp lại được trong rừng, nên chọn con bạn thấy dễ thương nhất.</p><p style="text-align:center;margin:10px 0 0"><button type="button" class="v18-btn2" data-v18="ltgo" data-s="ltanh">🎨 Đổi hình & thêm linh thú</button></p></div>`; return }
  const caught=A.LIST.filter(id=>l.dex[id]===2).length, seen=A.LIST.filter(id=>l.dex[id]).length; const run=l.run;
  const th=safe(()=>window.V20TH.cur(),null);
  m.innerHTML=`<div class="v18-wrap lt-wrap">${th?`<div class="lt-thb">${V20TH.mascot(th)}<div><b>${H(th.n)}</b> <span class="jp">${H(th.jp)}</span><div class="small">${H(th.msg)}</div></div></div>`:""}${safe(()=>guideBox(l),"")}${safe(()=>eggBox(l)+qlvBox(l),"")}
  <div class="lt-top"><div>${teamStrip(l.tm)}</div><div class="lt-stats"><span>Sổ linh thú <b>${caught}</b>/${A.LIST.length} <small>(đã gặp ${seen})</small></span><span>Chuỗi đúng <b>${l.stk}</b> <small>(cao nhất ${l.best})</small></span><span><b class="jp">飴</b> ${l.bag.ame} · <b class="jp">お札</b> ${l.bag.fuda}</span></div>
    <div class="lt-badges">${AREA.map((a,i)=>`<span class="lt-bdg${l.bd[i]?" on":""}" title="Huy hiệu ${a.n}"><b class="jp">${a.bd}</b></span>`).join("")}</div></div>
  <div class="lt-modes">
    <div class="lt-mode"><h3><span class="jp">旅</span> Hành trình <small>${Object.keys(l.bd).length}/7 huy hiệu</small></h3><p class="small muted">Đi từng vùng, gặp linh thú hoang, bắt và nuôi lớn. Thắng người giữ đền để mở vùng tiếp theo. Ban đêm (sau 18 giờ) có linh thú khác xuất hiện.</p>
      <div class="lt-areas">${AREA.map((a,i)=>{ const open=i===0||l.bd[i-1]; return `<button type="button" class="lt-area${open?"":" lock"}" data-v18="ltarea" data-i="${i}" ${open?"":"disabled"}><div class="lt-athumb">${bgArea(a.k,false,{mini:1})}</div><div class="lt-atx"><b class="jp">${a.jp}</b> <small class="jp">${a.r}</small><span>${a.n} · Lv ${a.L[0]}–${a.L[1]}</span><small>${open?(l.bd[i]?`Đã có huy hiệu <b class="jp">${a.bd}</b>`:`Người giữ: ${a.g.n} (<span class="jp">${a.g.t}</span>)`):"🔒 Thắng vùng trước để mở"}</small></div></button>` }).join("")}</div></div>
    <div class="lt-mode run"><h3><span class="jp">登竜門</span> Vượt Vũ Môn <small>kỷ lục: đợt ${l.bw||0}/50</small></h3><p class="small muted">Cá chép vượt vũ môn hoá rồng. Mỗi lượt chơi đánh liên tiếp 50 đợt, sau mỗi đợt chọn 1 trong 3 phần thưởng, cứ 10 đợt có boss. Linh thú khởi đầu chọn từ những con đã bắt (tối đa 10 điểm). Con nào bắt được trong lượt cũng vào sổ và kho của bạn.</p>
      <button type="button" class="v18-btn2 buy" data-v18="ltrun">${run?`Chơi tiếp đợt ${run.w}`:"Bắt đầu lượt mới"}</button>
    <div class="lt-dcta"><h3><span class="jp">闘技場</span> Đấu trường <small>hạng <span class="jp">${RKN[Math.min(19,l.dt.r||0)]}</span> · ★ ${l.sao||0}</small></h3><p class="small muted">Trận 3 đấu 3, leo hạng từ <span class="jp">10級</span> tới <span class="jp">十段</span>. Luật hôm nay: <b class="jp">${ruleNow()[1]}</b>, ${H(ruleNow()[3].charAt(0).toLowerCase()+ruleNow()[3].slice(1))}.</p><button type="button" class="v18-btn2 buy" data-v18="ltgo" data-s="ltdau">⚔ Vào đấu trường</button></div></div>
  </div>${optBox(l)}
  <div class="lt-nav"><button type="button" class="v18-btn2${vilReady()?" buy":""}" data-v18="ltgo" data-s="ltvil">🏡 Làng linh thú${vilReady()?" · có đồ thu hoạch":""}</button><button type="button" class="v18-btn2" data-v18="ltgo" data-s="ltteam">👥 Đội & kho (${l.tm.length+l.box.length})</button><button type="button" class="v18-btn2" data-v18="ltgo" data-s="ltdex">📖 Sổ linh thú</button><button type="button" class="v18-btn2" data-v18="ltgo" data-s="ltanh">🎨 Đổi hình & thêm linh thú</button><button type="button" class="v18-btn2" data-v18="ltgo" data-s="ltshop">🛍 Cửa hàng</button><button type="button" class="v18-btn2" data-v18="ltgo" data-s="ltguide">📘 Hướng dẫn chơi</button><button type="button" class="v18-btn2" data-v18="ltgo" data-s="lthelp">📚 Tra cứu & bảng hệ</button><button type="button" class="v18-btn2" data-v18="ltgo" data-s="ltnew">🔄 Chơi lại từ đầu</button></div></div>` });
V.screen("ltBack",()=>V.show("hub"));
V.act("ltgo",b=>V.show(b.dataset.s));
["ltteam","ltdex","ltshop","lthelp","ltarea","ltrun"].forEach(s=>V.screen(s+"Back",()=>V.show("lt")));
V.act("ltstart",b=>{ const l=LS(); if(l.st) return; const sp=b.dataset.sp; const c=newMon(sp,5); l.st=sp; l.tm=[c]; l.dex[sp]=2; save(); SFX.win();
  modal(`<div class="lt-got">${art(c,{mood:"happy"})}<h3>Chào bạn mới: <span class="jp">${A.SP[sp].k}</span>!</h3><p><b class="jp">${A.SP[sp].k}（${A.SP[sp].r}）</b>: ${H(A.SP[sp].vi)}</p><p class="small">Túi đồ đã có 5 <b class="jp">お札</b> bùa giấy và 3 <b class="jp">薬</b> thuốc. Vào <b>里山 Làng chân núi</b> để gặp linh thú đầu tiên nhé.</p><button type="button" class="v18-btn2 buy" data-v18="ltmx">Lên đường</button></div>`); V.show("lt") });


/* ================= v23: cốt truyện ngắn + "việc tiếp theo" + hướng dẫn trận đầu ================= */
const rb=(k,r)=>`<ruby>${k}<rt>${r}</rt></ruby>`;
const TRUYEN=[
  [`${rb("言霊","ことだま")}の${rb("森","もり")}が、${rb("忘却","ぼうきゃく")}の${rb("霧","きり")}におおわれた。${rb("庭師","にわし")}のケンジさんに${rb("会","あ")}いに${rb("行","い")}こう。`,"Rừng Kotodama bị sương Lãng quên bao phủ. Hãy đi gặp ông Kenji, người thợ làm vườn."],
  [`${rb("川","かわ")}の${rb("水","みず")}がにごっている。${rb("船頭","せんどう")}のミズキさんを${rb("助","たす")}けよう。`,"Nước sông đang đục dần. Hãy giúp chị lái đò Mizuki."],
  [`${rb("神社","じんじゃ")}の${rb("鈴","すず")}が${rb("鳴","な")}らない。${rb("巫女","みこ")}のサクラさんに${rb("聞","き")}いてみよう。`,"Chuông ở đền không kêu nữa. Thử hỏi cô Sakura giữ đền xem."],
  [`${rb("町","まち")}の${rb("明","あ")}かりが${rb("消","き")}えそうだ。${rb("店主","てんしゅ")}のタロウさんを${rb("探","さが")}そう。`,"Đèn phố sắp tắt hết. Hãy tìm bác chủ quán Taro."],
  [`${rb("山","やま")}で${rb("雷","かみなり")}が${rb("止","と")}まらない。${rb("山伏","やまぶし")}のゲンさんと${rb("修行","しゅぎょう")}しよう。`,"Sấm trên núi không ngừng. Hãy tu luyện cùng thầy Gen."],
  [`${rb("雲","くも")}の${rb("上","うえ")}で、${rb("風神","ふうじん")}が${rb("待","ま")}っている。`,"Phong Thần đang đợi trên tầng mây."],
  [`${rb("滝","たき")}の${rb("奥","おく")}に${rb("長老","ちょうろう")}の${rb("竜","りゅう")}がいる。${rb("霧","きり")}のもとを${rb("見","み")}つけよう。`,"Sau thác nước là Trưởng lão Rồng. Hãy tìm ra nguồn gốc màn sương."],
  [`${rb("霧","きり")}は${rb("晴","は")}れた！ ${rb("次","つぎ")}は${rb("登竜門","とうりゅうもん")}に${rb("挑戦","ちょうせん")}しよう。`,"Sương đã tan! Tiếp theo hãy thử sức ở Vượt Vũ Môn."]];
function guideBox(l){ let i=0; while(i<7&&l.bd[i]) i++; const a=AREA[Math.min(i,6)]; const top=Math.max(1,...l.tm.map(c=>c.lv)); const n=l.tm.length+l.box.length; let todo, btn;
  const go=`<button type="button" class="v18-btn2 buy" data-v18="ltarea" data-i="${Math.min(i,6)}">Tới <span class="jp">${a.jp}</span> ${a.n} →</button>`;
  if(i>=7){ todo=`Bạn đã có đủ 7 huy hiệu. Thử <b>登竜門 Vượt Vũ Môn</b> (kỷ lục: đợt ${l.bw||0}/50), hoặc quay lại các vùng để bắt đủ Sổ linh thú.`; btn=`<button type="button" class="v18-btn2 buy" data-v18="ltrun">Vào Vượt Vũ Môn →</button>` }
  else { const need=a.g.tm[a.g.tm.length-1][1]-2;
    if(n<2&&i===0){ todo=`<b>Bắt linh thú đầu tiên.</b> Vào <span class="jp">${a.jp}</span> → bấm <b>🌿 Tìm linh thú hoang</b> → đánh cho nó yếu máu → bấm <b>🎴 Ném bùa</b>.`; btn=go }
    else if(n<3&&i===0){ todo=`<b>Bắt thêm cho đủ 3 linh thú khác hệ</b> (đang có ${n}). Đội nhiều hệ thì luôn có con khắc được đối thủ.`; btn=go }
    else if(top<need){ todo=`<b>Luyện đội lên Lv ${need}</b> ở <span class="jp">${a.jp}</span> (con mạnh nhất đang Lv ${top}). Thắng trận nào cũng được kinh nghiệm; làm xong nhiệm vụ học mỗi ngày được 2 kẹo <span class="jp">飴</span> (+1 cấp).`; btn=go }
    else { todo=`<b>Thách đấu ${H(a.g.n)}</b> (<span class="jp">${a.g.t}</span>) ở <span class="jp">${a.jp}</span> để lấy huy hiệu <b class="jp">${a.bd}</b>${i<6?` và mở vùng <span class="jp">${AREA[i+1].jp}</span>`:""}.`; btn=go } }
  const t=TRUYEN[Math.min(i,7)];
  if(!l.egg&&!l.eg1&&(l.cat||0)>=1){ l.eg1=1; l.egg={n:0,need:30}; save() }
  return `<div class="lt-next"><div class="lt-nx1"><em>Chương ${Math.min(i+1,8)}/8</em><p class="jp">${t[0]}</p><small>${t[1]}</small></div><div class="lt-nx2"><em>Việc tiếp theo</em><p>${todo}</p>${btn}</div></div>` }
function tutorial(){ const l=LS(); if(l.tut) return; l.tut=1; save();
  modal(`<div class="lt-tut"><h3>Trận đầu tiên: cách đánh</h3><ol>
   <li><b>⚔ Chọn một trong 4 chiêu</b><!--v32tut--> (phím 1–4), rồi <b>trả lời câu tiếng Nhật</b>. Đúng thì ra đòn, sai thì trượt. Trả lời <b>nhanh</b> thì chí mạng. Chiêu càng mạnh câu càng khó.</li>
   <li><b>Hệ khắc nhau</b>: nút chiêu có chữ <b>×2</b> là đang khắc đối thủ. Trên đầu đối thủ có dòng <b>“Sắp dùng”</b> cho biết lượt tới nó đánh gì.</li>
   <li><b>🎴 Ném bùa</b>: khi máu linh thú hoang còn ít (thanh máu vàng hoặc đỏ), ném bùa và trả lời đúng để bắt nó.</li>
   <li><b>🔁 Đổi</b> để đưa con khác ra, <b>🎒 Túi</b> để dùng thuốc. Hai việc này mất lượt.</li><li><b>⚠ Né đòn</b>: khi đối thủ ra chiêu, trả lời nhanh một câu 3 đáp án để né. Câu đúng còn tích khí <span class="jp">気</span> để dùng <b>Bay vút, Thủ thế, Liên kích</b>.</li></ol>
   <p class="small muted">Hướng dẫn đầy đủ (hệ, chỉ số, chiêu, bắt, tiến hoá…) ở nút <b>📘 Hướng dẫn chơi</b> trong sảnh.</p><button type="button" class="v18-btn2 buy" data-v18="ltmx">Bắt đầu</button></div>`) }

/* ================= màn vùng đất ================= */
let CUR_AREA=0;
function spawnTable(ai,night){ const a=AREA[ai]; const w=Object.assign({},a.w); if(night) Object.entries(a.nt||{}).forEach(([k,v])=>w[k]=(w[k]||0)+v);
  const mo=month(); if(mo===6||mo===7) ["tsubomi","ajisai","kasa","karakasa"].forEach(k=>{ if(w[k]) w[k]*=2 }); if(mo===7||mo===8) ["kingyo","hotaru"].forEach(k=>{ if(w[k]) w[k]*=2 });
  return w }
function wpick(w){ const e=Object.entries(w); const t=e.reduce((a,x)=>a+x[1],0); let r=Math.random()*t; for(const [k,v] of e){ r-=v; if(r<=0) return k } return e[0][0] }
V.screen("ltarea",function(m,i){ if(i!=null) CUR_AREA=+i; const ai=CUR_AREA, a=AREA[ai], l=LS(); const night=isNight(); T(a.n);
  const w=spawnTable(ai,night); const list=[...new Set(Object.keys(a.w).concat(Object.keys(a.nt||{})))];
  const lead=l.tm.find(c=>c.hp>0); const g=a.g;
  m.innerHTML=`<div class="v18-wrap lt-wrap"><div class="lt-hero">${bgArea(a.k,night,{fx:1})}<div class="lt-heroTx"><div class="jp lt-big">${a.jp}</div><b>${a.n}</b><small>Linh thú Lv ${a.L[0]}–${a.L[1]} · ${night?"🌙 Đang là ban đêm":"☀ Ban ngày"}</small></div></div>
  ${teamStrip(l.tm)}
  <div class="lt-acts"><button type="button" class="v18-btn2 buy" data-v18="ltwild" ${lead?"":"disabled"}>🌿 Đánh nhanh một trận</button>
  <button type="button" class="v18-btn2" data-v18="ltguard" ${lead?"":"disabled"}>⛩ ${l.bd[ai]?"Đấu lại":"Thách đấu"} <span class="jp">${g.t}</span> ${H(g.n)}</button>
  <button type="button" class="v18-btn2" data-v18="ltheal">♨ Nghỉ ở suối nước nóng</button></div>
  ${lead?"":`<p class="lt-warn">Cả đội đã kiệt sức. Nghỉ ở suối nước nóng để hồi đầy máu rồi đi tiếp.</p>`}
  <p class="small muted"><span class="jp">${g.t}（${g.r}）</span>: ${H(g.vi)}. ${l.bd[ai]?`Đấu lại thì người giữ đền mang đội mạnh hơn đội bạn 2 cấp, thắng được nhiều xu hơn.`:`Thắng để nhận huy hiệu <b class="jp">${a.bd}</b>, 2 kẹo chữ, 1 bùa chuông và mở vùng tiếp theo.`}</p>
  <h4>Linh thú ở vùng này</h4><div class="lt-seen">${list.map(sp=>{ const d=l.dex[sp]||0; const S=A.SP[sp]; const nt=(a.nt||{})[sp]&&!a.w[sp]; return `<button type="button" class="lt-mini${d?"":" un"}" data-v18="ltdexd" data-sp="${sp}" ${d?"":"disabled"}>${d?A.draw(sp):A.sil(sp)}<small class="jp">${d?S.k:"？？？"}</small>${d===2?'<i class="lt-caught" title="Đã bắt"></i>':""}${nt?'<em>đêm</em>':""}</button>` }).join("")}${ai===5?`<button type="button" class="lt-mini un" disabled>${A.sil("kirin")}<small>chuỗi ≥ 15</small></button>`:""}${ai===6?`<button type="button" class="lt-mini un" disabled>${A.sil("ryuu")}<small>sau trưởng lão</small></button>`:""}</div>
  <p class="small muted">Mùa mưa (tháng 6–7) gặp nhiều ốc cẩm tú cầu và ô giấy hơn. Mùa hè (tháng 7–8) nhiều cá vàng và đom đóm. Trả lời đúng liên tiếp càng nhiều thì càng dễ gặp linh thú màu hiếm ✦.</p></div>` });
V.act("ltarea",b=>V.show("ltarea",b.dataset.i));
V.act("ltheal",()=>{ const l=LS(); l.tm.forEach(c=>c.hp=mx(c)); save(); SFX.heal(); safe(()=>toast("♨ Cả đội đã hồi đầy máu")); V.show("ltarea") });
function shinyRoll(){ const l=LS(); if(Math.random()>=(1/80)*(1+Math.min(l.stk,30)/10)) return 0; const r=Math.random(); return r<.06?3:r<.25?2:1 }   // 3 tầng màu hiếm
function wildMon(ai,lvl){ const l=LS(); const a=AREA[ai]; let sp=wpick(spawnTable(ai,isNight()));
  if(ai===5&&l.stk>=15&&Math.random()<.05) sp="kirin"; if(ai===6&&l.bd[6]&&Math.random()<.04) sp="ryuu";
  let lv=lvl||ri(a.L[0],a.L[1]); const top=Math.max(1,...l.tm.map(c=>c.lv)); if(!lvl&&top>a.L[1]) lv+=Math.floor((top-a.L[1])/3);
  if(A.SP[sp].leg) lv=Math.max(lv,a.L[1]); let lure=0; if(!lvl&&(l.lure||0)>0){ l.lure--; lure=1; const t=Object.entries(spawnTable(ai,isNight())).filter(([k])=>A.SP[k]&&!A.SP[k].leg).sort((a,b)=>a[1]-b[1]); if(t.length) sp=t[0][0]; save() }
  sp=evoFor(sp,lv); const c=newMon(sp,lv,{sh:lure?Math.max(1,shinyRoll()):shinyRoll()}); if(lure) c.lure=1; return c }
const FIXN=6;
V.act("ltwild",()=>{ const l=LS(); const f=wildMon(CUR_AREA); begin({kind:"wild",ai:CUR_AREA,team:l.tm,foes:[f],bag:l.bag,back:"ltarea"}) });
V.act("ltguard",()=>{ const l=LS(), a=AREA[CUR_AREA]; const top=Math.max(...l.tm.map(c=>c.lv)); const again=!!l.bd[CUR_AREA];
  const ms=again?0:2*Math.min(3,((l.lose||{})[CUR_AREA])||0);
  const foes=a.g.tm.map(([sp,lv],i)=>{ const L=Math.max(2,(again?Math.max(lv,top+2+(i===a.g.tm.length-1?1:0)):lv)-ms); return newMon(again?evoFor(sp,L):sp,L) });
  begin({kind:"guard",ai:CUR_AREA,team:l.tm,foes,bag:l.bag,back:"ltarea",again,boss:a.g,mercy:ms}) });

/* ================= TRẬN ĐẤU ================= */
let B=null; /* v38: B.hn=1 khi trận thuộc chế độ Vượt Vũ Môn mới (LTHANH) */ const HN=()=>B&&B.hn&&window.LTHANH||null;
const side=()=>({st:"",sn:0,tx:0,stg:{atk:0,def:0,sa:0,sd:0,spd:0,acc:0,eva:0,crit:0},sh:0,cf:0,fl:0,bind:0,seed:0,prot:0,pc:0,chg:null,rest:0,ring:0,n:0,tn:0,tk:null});
const cur=()=>B.team[B.me], foe=()=>B.foes[B.fi];
const stg=n=>n>=0?(2+n)/2:2/(2-n);
const stgA=n=>n>=0?(3+n)/3:3/(3-n);
const opp=w=>w==="me"?"foe":"me";
const SD=w=>w==="me"?B.ms:B.fs, MON=w=>w==="me"?cur():foe();
function begin(o){ closeModal(); B=Object.assign({fi:0,turn:0,busy:false,wrong:[],ok:0,n:0,xp:{},evo:[],coins:0,ms:side(),fs:side(),buff:{a:0,d:0},wx:null,pp:{},kz:0,slump:0,redo:{},combo:0,pw:1,acted:{},skip:null},o);
  B.me=B.team.findIndex(c=>c.hp>0); if(B.me<0){ safe(()=>toast("Cả đội đã kiệt sức — nghỉ ở suối nước nóng trước đã")); return }
  B.team.forEach(c=>B.xp[c.u]=0); B.kz=Math.min(100,Math.min(40,hearts(cur())*8)+30*(B.buff.z||0)); B.ki=Math.min(5,1+(B.buff.i||0)); misPick(B); SPD=clamp((+LS().td||1)*(o.hn?1.2:1),.8,2.2); seen(foe()); V.show("ltb"); setTimeout(()=>intro(),60) }
function seen(c){ const l=LS(); if(!l.dex[c.sp]){ l.dex[c.sp]=1; save() } }
async function intro(){ if(!B) return; const f=foe(), S=SPc(f);
  if(B.kind==="guard") msg(`<b>${H(B.boss.n)}</b> (<span class="jp">${B.boss.t}</span>) thách đấu! Ra trận đầu tiên: ${nm(f)} Lv ${f.lv}.${B.mercy?` <small class="muted">(Đã nương tay sau lần bạn thua: đội đối thủ −${B.mercy} cấp.)</small>`:""}`);
  else if(B.kind==="run"&&B.mo) msg(B.mo); else if(B.kind==="run"&&B.bossWave) msg(`Đợt ${B.wave} — <b>boss</b> ${nm(f)} Lv ${f.lv} chắn đường!`);
  else msg(`${f.lure?"🎯 <b>Phần thưởng sửa điểm yếu!</b> ":""}${f.sh?"✦ Linh thú <b>màu hiếm</b>! ":""}Một ${nm(f)} <span class="jp small">（${S.r}）</span> hoang xuất hiện!${B.kind==="run"?` · Đợt ${B.wave}`:""}`);
  if(f.sh) SFX.lvl(); if(SN()){ await LTSAN.enter("foe",inf(f,isBoss())); if(!B) return; await wait(260); if(!B) return; msg(`${nm(cur())}, ra trận!`); await LTSAN.enter("me",inf(cur())); if(!B) return; B.on=1; paint() } else { el("foe")&&el("foe").animate([{transform:"translateX(40%)",opacity:0},{transform:"none",opacity:1}],{duration:420,easing:"ease-out"}); await wait(500) }
  if(!B) return; if(B.rule==="rain"||B.rule==="sun") await setWx(B.rule,99); else if(AREA[B.ai||0].k==="kaminari"&&B.kind!=="run"&&!B.dt) await setWx("rain",8); if(!B) return; await entry("foe"); if(!B) return; await entry("me"); if(!B) return; nextTurn(); if(B&&B.kind==="wild") safe(tutorial) }
function effOf(m,U,Tg){ if(!m.dmg) return 1; let e=m.sp==="level"||m.sp==="half"||m.sp==="counter"?(A.mult(m.t,SPc(Tg).t)===0?0:1):A.mult(m.t,SPc(Tg).t); const ab=abOf(Tg);
  if((ab==="bayluon"&&m.t==="earth")||(ab==="hutnuoc"&&m.t==="water")||(ab==="hutdien"&&m.t==="elec")||(ab==="batlua"&&m.t==="fire")||(ab==="anco"&&m.t==="plant")) e=0; if(B&&m.t==="earth"&&((Tg===cur()&&B.ms.air)||(Tg===foe()&&B.fs.air))) e=0; return e }
function pickIntent(){ const f=foe(), me=cur(), fs=B.fs, ms=B.ms; if(fs.rest) return "__rest"; if(fs.chg&&MV[fs.chg]) return fs.chg;
  const sc=f.mv.filter(id=>MV[id]&&!(fs.tn&&!MV[id].dmg)).map(id=>{ const m=MV[id]; let s;
    if(m.dmg){ s=(m.sp==="level"?40:m.sp==="half"?60:m.p)*(m.hits?3:1)*effOf(m,f,me)*(SPc(f).t.includes(m.t)?1.5:1)*((m.acc||100)/100); if(m.sp==="charge"||m.sp==="recharge") s*=.6; if(m.sp==="firstturn"&&fs.n>0) s=0; if(m.pri>0&&me.hp<mx(me)*.25) s*=1.6;
      if(m.sp==="fr") s=Math.max(20,(f.fr||0)*.4);
      if(m.sp==="counter"){ const a=stat(me), ph=a.atk>=a.sa; s=(m.ctr==="a"||(m.ctr==="p")===ph)?(f.hp>mx(f)*.45?62:12):5 }
      if(m.sp==="dragtail"&&Object.values(ms.stg).some(v=>v>=2)) s*=1.6 }
    else { s=10; if(m.heal) s=f.hp<mx(f)*.5?90:4;
      if(m.st) s=(m.st.k==="confuse"?ms.cf:ms.st)?2:({sleep:75,stun:60,toxic:60,poison:50,burn:55,freeze:60,confuse:50}[m.st.k]||40);
      if(m.sg){ const g=m.sg[0], sd=g[0]==="u"?fs:ms, v=sd.stg[g[1]]||0; s=g[2]>0?(v<2?52-v*14:6):(v>-2?42+v*10:5); if(g[0]==="u"&&f.hp<mx(f)*.35) s*=.4 }
      if(m.sp==="protect") s=fs.pc?3:26; if(m.sp==="shield") s=fs.sh?3:38; if(m.wx) s=B.wx&&B.wx.k===m.wx?1:44; if(m.sp==="seed") s=ms.seed||SPc(me).t.includes("plant")?1:55;
      if(m.sp==="haze") s=Object.values(ms.stg).some(v=>v>0)?70:3; if(m.sp==="roar") s=B.team.filter(x=>x.hp>0).length>1?(Object.values(ms.stg).some(v=>v>=2)?85:6):0; if(m.sp==="taunt") s=ms.tn?1:(me.mv.filter(id=>MV[id]&&!MV[id].dmg).length>=2?46:10); if(m.sp==="focus") s=fs.stg.crit?2:30; if(m.sp==="ring") s=fs.ring?1:34; if(m.sp==="air") s=fs.air?1:30; if(m.sp==="cure") s=(fs.st||f.hp<mx(f)*.6)?70:8 }
    return [id,s*rnd(.75,1.25)] });
  if(!sc.length) return "butsukaru"; sc.sort((a,b)=>b[1]-a[1]); return Math.random()<.15?pick(sc)[0]:sc[0][0] }
function nextTurn(){ if(!B) return; B.turn++; B.busy=false; B.ward=0; B.brk=0; B.dm=null; if(B.turn>1&&!B.fs.air&&!B.fs.chg&&!B.fs.st&&SPc(foe()).t.some(t=>["air","ghost","dragon","psychic"].includes(t))&&Math.random()<.14){ B.fs.air=2; msg(`${nm(foe())} <b class="jp">飛翔！</b> vút lên cao: chiêu hệ <span class="jp">土</span> không tới, đòn áp sát yếu đi.`) } B.intent=pickIntent(); paint(); SN()&&LTSAN.home();
  if(B.ms.rest){ B.busy=true; panel("wait"); setTimeout(()=>B&&resolve({k:"mv",m:"__rest",ok:true,auto:1}),350); return }
  if(B.ms.chg&&MV[B.ms.chg]){ B.busy=true; panel("wait"); const id=B.ms.chg; setTimeout(()=>B&&resolve({k:"mv",m:id,ok:true,auto:1}),350); return }
  panel("menu") }

/* ================= v32: SÂN ĐẤU 2.5D + LỐI CHƠI MỚI =================
   Hình do data/v32-san.js vẽ (LTSAN). Tắt được ở sảnh: Đồ hoạ → Kiểu cũ. */
const SN=()=>window.LTSAN&&LTSAN.on()?window.LTSAN:null;
const KJ=/[\u4e00-\u9fff々]/;
const kjOf=s=>[...String(s||"")].filter(c=>KJ.test(c));
const vibe=c=>{ const b=b6(c.sp), p=c.pe; return b[5]>=75||p==="sekkachi"||p==="genki"?"fast":b[2]>=75||p==="ganko"?"heavy":p==="itazura"||b[1]>=80?"wild":"calm" };
const inf=(c,boss)=>({u:c.u,sp:c.sp,key:c.sp+"|"+(c.sh||0),art:m=>art(c,!m||m==="normal"?{}:{mood:m}),t:SPc(c).t,ab:abOf(c),b:SPc(c).b,v:SPc(c).v,leg:SPc(c).leg,sh:c.sh,boss:!!boss,vb:vibe(c),...(SPc(c).da&&window.LTDA&&LTDA.D[SPc(c).da]?(d=>({da:SPc(c).da,key:"da|"+SPc(c).da,size:clamp((boss?3.35:2.7)/(d[5]*.0341),.95,2.1),an:"tho",cx:.5,hh:Math.min(1.25,d[5]*.0105*1.05)}))(LTDA.D[SPc(c).da]):{})});
const isBoss=()=>!!B&&((B.kind==="guard"&&B.fi===B.foes.length-1)||(B.kind==="run"&&B.bossWave));

/* ---------- 奥義: tuyệt kỹ riêng của từng con, ghép từ hai từ thật (hệ + chỉ số mạnh nhất) ---------- */
const OG_E={fire:[["猛火","もうか","lửa dữ"],["烈火","れっか","lửa rực"],["炎上","えんじょう","bốc cháy"],["灼熱","しゃくねつ","nóng rực"],["火山","かざん","núi lửa"]],water:[["激流","げきりゅう","dòng nước xiết"],["大波","おおなみ","sóng lớn"],["洪水","こうずい","lũ lụt"],["海流","かいりゅう","dòng hải lưu"],["豪雨","ごうう","mưa như trút"]],plant:[["新緑","しんりょく","lá xanh non"],["大樹","たいじゅ","cây cổ thụ"],["花嵐","はなあらし","bão hoa"],["森林","しんりん","rừng rậm"],["満開","まんかい","hoa nở rộ"]],
  elec:[["雷光","らいこう","ánh chớp"],["落雷","らくらい","sét đánh"],["電撃","でんげき","điện giật"],["高圧","こうあつ","cao áp"],["閃光","せんこう","tia loé"]],earth:[["大地","だいち","đất mẹ"],["地震","じしん","động đất"],["土砂","どしゃ","đất đá"],["砂漠","さばく","sa mạc"],["山脈","さんみゃく","dãy núi"]],air:[["突風","とっぷう","gió giật"],["旋風","せんぷう","gió lốc"],["台風","たいふう","bão"],["疾風","しっぷう","gió nhanh"],["大空","おおぞら","bầu trời rộng"]],
  light:[["日光","にっこう","ánh mặt trời"],["夜明け","よあけ","bình minh"],["光線","こうせん","tia sáng"],["銀河","ぎんが","dải ngân hà"],["希望","きぼう","hy vọng"]],shadow:[["暗闇","くらやみ","bóng tối"],["真夜中","まよなか","nửa đêm"],["日食","にっしょく","nhật thực"],["月影","つきかげ","bóng trăng"],["沈黙","ちんもく","im lặng"]],none:[["全力","ぜんりょく","hết sức"],["必死","ひっし","liều mình"],["本気","ほんき","nghiêm túc thật sự"],["勇気","ゆうき","dũng khí"],["情熱","じょうねつ","nhiệt huyết"]],
  ice:[["吹雪","ふぶき","bão tuyết"],["氷山","ひょうざん","núi băng"],["真冬","まふゆ","giữa mùa đông"],["雪崩","なだれ","tuyết lở"],["氷河","ひょうが","sông băng"]],poison:[["猛毒","もうどく","kịch độc"],["毒霧","どくぎり","sương độc"],["沼地","ぬまち","đầm lầy"],["毒針","どくばり","kim độc"],["毒草","どくそう","cỏ độc"]],fight:[["気合","きあい","khí thế"],["鉄拳","てっけん","nắm đấm sắt"],["闘志","とうし","ý chí chiến đấu"],["根性","こんじょう","gan lì"],["必勝","ひっしょう","quyết thắng"]],
  bug:[["大群","たいぐん","đàn đông"],["羽音","はおと","tiếng vỗ cánh"],["脱皮","だっぴ","lột xác"],["昆虫","こんちゅう","côn trùng"],["変身","へんしん","biến hình"]],rock:[["岩石","がんせき","đá tảng"],["落石","らくせき","đá rơi"],["隕石","いんせき","thiên thạch"],["化石","かせき","hoá thạch"],["噴石","ふんせき","đá núi lửa"]],ghost:[["幻","まぼろし","ảo ảnh"],["亡霊","ぼうれい","vong hồn"],["怪談","かいだん","chuyện ma"],["黄昏","たそがれ","hoàng hôn"],["秘密","ひみつ","bí mật"]],
  dragon:[["竜巻","たつまき","vòi rồng"],["天空","てんくう","bầu trời"],["伝説","でんせつ","truyền thuyết"],["王者","おうじゃ","bậc vương giả"],["宇宙","うちゅう","vũ trụ"]],steel:[["鋼鉄","こうてつ","thép"],["金属","きんぞく","kim loại"],["歯車","はぐるま","bánh răng"],["武器","ぶき","vũ khí"],["機械","きかい","máy móc"]],psychic:[["念力","ねんりき","sức mạnh ý niệm"],["予感","よかん","linh cảm"],["夢中","むちゅう","mê mải"],["想像","そうぞう","tưởng tượng"],["神秘","しんぴ","thần bí"]]};
const OG_S={hp:["怒涛","どとう","cuồn cuộn như sóng dữ"],atk:["一撃","いちげき","một đòn quyết định"],def:["鉄壁","てっぺき","vững như thành sắt"],sa:["爆発","ばくはつ","bùng nổ"],sd:["結界","けっかい","kết giới"],spd:["一閃","いっせん","loé lên một nhát"],all:["乱舞","らんぶ","điệu múa cuồng"]};
const OG_X={fire:["burn",.3],elec:["stun",.3],ice:["freeze",.2],poison:["toxic",.4],ghost:["confuse",.3],psychic:["confuse",.3],shadow:["flinch",.3],rock:["flinch",.3],fight:["flinch",.3]};
function ougi(c){ const id="ougi_"+c.sp; if(MV[id]) return MV[id]; const S=SPc(c), t=S.t[0]&&OG_E[S.t[0]]?S.t[0]:"none", b=b6(c.sp), K=["hp","atk","def","sa","sd","spd"], h=hsh(c.sp+"奥義"); const mxv=Math.max(...b), sum=b.reduce((a,x)=>a+x,0)/6; const st=mxv-sum<6?"all":K[b.indexOf(mxv)]; const e=OG_E[t][h%OG_E[t].length], s=OG_S[st], x=OG_X[t];
  return MV[id]=normMove({id,k:e[0]+s[0],r:e[1]+s[1],vi:`${e[2]}, ${s[2]}`,t,p:95+5*Math.min(4,S.v||1)+(S.leg?10:0),c:b[1]>=b[3]?"p":"s",e:"",x:0,acc:0,pp:99,ct:0,ougi:1,w:[e,s],st:x?{k:x[0],x:x[1]}:undefined}) }

/* ---------- 熟練: chiêu dùng đúng nhiều lần thì thuần thục hơn ---------- */
const MMN=[10,30,60]; const mmLv=(c,id)=>{ const n=((c&&c.mm)||{})[id]||0; return MMN.filter(x=>n>=x).length };
function mmUp(c,id){ if(!c||!MV[id]||id==="butsukaru") return; c.mm=c.mm&&typeof c.mm==="object"?c.mm:{}; const a=mmLv(c,id); c.mm[id]=(c.mm[id]||0)+1; const b=mmLv(c,id); if(b>a) setTimeout(()=>safe(()=>toast(`${SPc(c).k}: ${MV[id].k} 熟練 bậc ${b}! Sát thương +${b*5}%`)),900) }

/* ---------- 気 khí: đúng thì tích, tiêu để dùng kỹ năng ---------- */
const KI={fly:{k:"飛翔",r:"ひしょう",n:"Bay vút",c:2,d:"Bay cao 2 lượt: chiêu hệ 土 không tới, đòn áp sát chỉ còn 60%, đòn của bạn ×1.2 (bổ nhào từ trên cao)."},
  ward:{k:"構え",r:"かまえ",n:"Thủ thế",c:1,d:"Lượt này câu né đòn thêm 3 giây; né được thì phản đòn 反撃."},
  chain:{k:"連撃",r:"れんげき",n:"Liên kích",c:3,d:"Đòn đánh tới nối tiếp tối đa 4 câu hỏi nhanh, mỗi câu đúng thêm một đòn 35%."}};
const kiAdd=n=>{ if(!B) return; if(B.rule==="ki") n*=2; B.ki=clamp((B.ki||0)+n,0,5) };
function kiBar(){ return `<div class="lt-ki" title="気（き）Khí: trả lời đúng +1, nhanh +2. Dùng cho Bay vút, Thủ thế, Liên kích."><span class="jp">気</span>${[1,2,3,4,5].map(i=>`<i class="${(B.ki||0)>=i?"on":""}"></i>`).join("")}</div>` }
V.act("ltki",b=>{ if(!B||B.busy) return; const id=b.dataset.k, K=KI[id]; if(!K||(B.ki||0)<K.c) return; if((id==="fly"&&B.ms.air)||(id==="ward"&&B.ward)||(id==="chain"&&B.chain)) return; B.ki-=K.c; SFX.skill();
  if(id==="fly"){ B.ms.air=2; B.flyN=(B.flyN||0)+1; msg(`${nm(cur())} <b class="jp">飛翔！</b> bay vút lên cao: chiêu hệ <span class="jp">土</span> không với tới, đòn của bạn mạnh hơn.`); SN()&&LTSAN.say("me","飛翔","Bay vút!","#8fe9ff") }
  else if(id==="ward"){ B.ward=1; msg(`${nm(cur())} <b class="jp">構え</b> vào thế thủ: câu né đòn thêm giờ, né được thì phản đòn.`); SN()&&(LTSAN.say("me","構え","Thủ thế","#ffd86b"),LTSAN.guard("me",SPc(cur()).t[0],900)) }
  else { B.chain=1; msg(`${nm(cur())} dồn khí cho <b class="jp">連撃</b> Liên kích! Chọn một chiêu gây sát thương.`); SN()&&LTSAN.say("me","連撃","Sẵn sàng liên kích","#ff9d6b") }
  paint(); panel("menu") });

/* ---------- câu hỏi chớp nhoáng (né đòn, liên kích, đối chiêu): 3 đáp án, vài giây ---------- */
let QQ=null;
function quickQ(o){ const x=window.LTHOC?safe(()=>LTHOC.nhanh(o),null):null; if(x) return x; if(HN()){ const q=safe(()=>LTHANH.nhanh(),null); if(q) return q } const P=qPlan("e"); const kinds=B.rule==="read"?[["read",1]]:[["mean",3],["word",2],["read",2]]; let q=null; const rk=B.wrong.filter(k=>k&&!String(k).startsWith("g:")&&!B.redo[k]); if(rk.length&&Math.random()<.35){ const k=rk[rk.length-1]; q=qFor(k,Math.random()<.5?"mean":"word"); if(q) B.redo[k]=1 }
  for(let i=0;i<4&&!q;i++) q=V.makeQAny(kinds,P.lv); if(!q) q=V.makeQ("mean","n5"); if(!q) return null; const ds=shuf(q.opts.map((x,i)=>i).filter(i=>i!==q.ans)).slice(0,2), ix=shuf([q.ans].concat(ds)); return Object.assign({},q,{opts:ix.map(i=>q.opts[i]),ans:ix.indexOf(q.ans),lv:P.lv}) }
function quick(o){ return new Promise(res=>{ if(!B){ res({ok:false}); return } const q=quickQ(o); if(!q){ res({ok:true,fast:false}); return } const secs=(o.secs||7)+(q.extra||0)*.5; const p=$("#ltpanel"); if(!p){ res({ok:false}); return } B.pn="quick";
  p.innerHTML=`<div class="lt-q qk ${o.cls||""}"><div class="lt-ql"><b class="qk-t">${o.title}</b>${o.sub?`<span class="lt-qnote">${o.sub}</span>`:""}</div><div class="lt-qp">${String(q.prompt).replace(/data-v18="say"/g,'data-v18="ltqqsay"')}</div><div class="lt-qo three">${q.opts.map((x,i)=>`<button type="button" data-v18="ltqq" data-i="${i}"><kbd>${i+1}</kbd><span>${x}</span></button>`).join("")}</div><div class="lt-timer"><i id="ltbar"></i></div></div>`;
  if(q.auto) setTimeout(()=>V.say(q.say),200); const t0=performance.now(); QQ={q,res,t0,secs}; const tick=()=>{ if(!QQ||QQ.q!==q) return; const r=(performance.now()-t0)/1000/secs, bar=$("#ltbar"); if(bar) bar.style.width=Math.max(0,100-r*100)+"%"; if(r>=1){ qqAns(-1); return } QQ.raf=requestAnimationFrame(tick) }; QQ.raf=requestAnimationFrame(tick) }) }
function qqAns(i){ const Q=QQ; if(!Q||!B) return; QQ=null; cancelAnimationFrame(Q.raf); const q=Q.q, ok=i===q.ans, used=(performance.now()-Q.t0)/1000/Q.secs, fast=ok&&used<.48; const l=LS(); B.n++; V.gradeQ(q,ok); if(q.xong) safe(()=>q.xong(ok)); if(HN()) safe(()=>LTHANH.dap(q,ok,fast,1)); if(q.lv) adPush(l,q.lv,ok);
  $$("#ltpanel .lt-qo button").forEach((x,j)=>{ x.disabled=true; if(j===q.ans) x.classList.add("ok"); else if(j===i) x.classList.add("bad") });
  if(ok){ B.ok++; B.slump=0; B.cs=(B.cs||0)+1; B.mxs=Math.max(B.mxs||0,B.cs); if(fast) B.fastN=(B.fastN||0)+1; l.stk++; if(l.stk>l.best) l.best=l.stk; B.kz=Math.min(100,(B.kz||0)+(fast?14:9)); kiAdd(fast?2:1); SFX.ok(); safe(()=>{ const c=cur(); c.fr=Math.min(255,(c.fr||0)+1); eggTick(l) }) } else { B.slump=(B.slump||0)+1; B.cs=0; l.stk=0; B.kz=Math.min(100,(B.kz||0)+4); SFX.bad(); if(q.key) B.wrong.push(q.key) }
  const box=document.createElement("div"); box.className="lt-qi "+(ok?"ok":"bad"); box.innerHTML=`<b>${ok?(fast?"Nhanh quá!":"Đúng!"):i<0?"Hết giờ!":"Chưa đúng."}</b> ${q.info||""}`; const w=$("#ltpanel .lt-q"); if(w) w.appendChild(box); paint(); setTimeout(()=>Q.res({ok,fast}),ok?380:1700) }
V.act("ltqq",b=>qqAns(+b.dataset.i)); V.act("ltqqsay",()=>{ if(QQ) V.say(QQ.q.say) });

/* ---------- né đòn chủ động ---------- */
function dodgeOn(){ if(!B||["sleep","freeze"].includes(B.ms.st)) return false; const v=String(LS().ne||"1"); return v==="1"||(v==="h"&&Math.random()<.5) }
async function dodgeAsk(m,U){ msg(`⚠ ${nm(U)} sắp tung <b class="jp">${m.k}</b>（${m.r}）— <b>né mau!</b>`); SN()&&LTSAN.tell("foe",m.t); const r=await quick({cls:"qk-ne",title:'<span class="jp">回避</span> Né đòn!',sub:B.ward?"Thủ thế: thêm 3 giây, né được thì phản đòn":"Đúng và nhanh: né hẳn · Đúng: đỡ bớt hơn nửa",secs:7+(B.ward?3:0)}); if(!B) return {}; panel("wait"); return r }
async function counterHit(){ const U=cur(), T=foe(); if(!B||U.hp<=0||T.hp<=0) return; const m=Object.assign({},MV.butsukaru,{k:"反撃",r:"はんげき",vi:"phản đòn",t:SPc(U).t[0],p:55,an:pick(["slash","tackle","punch"]),dmg:1,acc:0}); msg(`<b class="jp">反撃！</b> ${nm(U)} phản đòn ngay!`); await atkFx("me",m); const r=dmg(U,T,B.ms,B.fs,m,false,"me"); T.hp=Math.max(0,T.hp-r.d); const h=hitFx("foe",r.tm,false); popNum("foe","-"+r.d,""); paint(); await h; await wait(260) }

/* ---------- liên kích ---------- */
async function chainQ(m){ B.chain=0; const T=foe(); let n=0; for(let i=0;i<4&&B&&T.hp>0&&cur().hp>0;i++){ const r=await quick({cls:"qk-ch",title:`<span class="jp">連撃</span> Liên kích ${i+1}/4`,sub:"Đúng thì nối thêm một đòn!",secs:6}); if(!B) return; if(!r.ok) break; n++; await atkFx("me",Object.assign({},m,{id:"",p:55,an:m.c==="p"?pick(["slash","tackle","punch"]):pick(["shoot","gust","zap"])})); if(!B) return; const x=dmg(cur(),T,B.ms,B.fs,m,false,"me"), d=Math.max(1,Math.round(x.d*.35)); T.hp=Math.max(0,T.hp-d); const h=hitFx("foe",x.tm,false); popNum("foe","-"+d,""); paint(); SN()&&LTSAN.say("me",`${n+1}連`,"","#ff9d6b",{s:46}); await h }
  if(!B) return; B.chainBest=Math.max(B.chainBest||0,n); panel("wait"); if(n){ msg(`<b class="jp">連撃</b> Nối thêm ${n} đòn!`); await wait(420) } }

/* ---------- đối chiêu ---------- */
async function clashSeq(m,f){ msg(`<b class="jp">対決！</b> <b class="jp">${m.k}</b> và <b class="jp">${f.k}</b> đâm sầm vào nhau. Trả lời để đẩy lùi đối thủ!`); if(SN()){ LTSAN.say("me","対決","Đối chiêu!","#ffe066",{x:0,y:3.1}); LTSAN.clash(m,f) } await wait(620); let v=0;
  for(let i=0;i<3&&B;i++){ const r=await quick({cls:"qk-cl",title:`<span class="jp">対決</span> Đẩy lùi! ${i+1}/3`,sub:`<span class="qk-m"><i style="width:${Math.round(50+v*50)}%"></i></span>`,secs:7}); if(!B) return null; v=clamp(v+(r.ok?(r.fast?.55:.4):-.45),-1,1); SN()&&LTSAN.clashSet(v); await wait(280); if(Math.abs(v)>=.8) break }
  if(!B) return null; panel("wait"); const win=v>0; if(win) B.clN=(B.clN||0)+1; SN()&&await LTSAN.clashEnd(win); if(!B) return null; msg(win?`<b class="jp">押し勝った！</b> ${nm(cur())} đẩy bật đòn của đối thủ!`:`<b class="jp">押し負けた…</b> Đòn của ${nm(foe())} mạnh hơn!`); return win }

/* ---------- boss thức tỉnh: ba phong ấn chữ Hán ---------- */
async function awakenBoss(){ B.awk=1; const P=qPlan("e"); const ws=shuf((safe(()=>V.pool(P.lv),[])||[]).filter(y=>y&&y.vi&&y.w&&y.w.length<=4&&kjOf(y.w).length)); const S=HN()?safe(()=>LTHANH.phong(),[]):[]; if(S.length<3) ws.some(y=>{ const ch=kjOf(y.w)[0]; if(!S.some(s=>s.ch===ch)) S.push({w:y.w,r:y.r,ch}); return S.length>=3 }); if(S.length<3) return; const f=foe(); B.seal=S; B.sealN=3; B.fs.stg.atk=clamp(B.fs.stg.atk+1,-6,6); B.fs.stg.sa=clamp(B.fs.stg.sa+1,-6,6);
  msg(`<b class="jp lt-jl">覚醒！</b> ${nm(f)} thức tỉnh sau ba phong ấn: ${S.map(s=>`<b class="jp">${H(s.w)}</b>`).join("・")}. Sát thương lên nó chỉ còn ⅓ cho tới khi phá hết phong ấn.`); if(SN()) await LTSAN.awaken(S.map(s=>s.ch)); else await wait(900); if(!B) return; paint(); await wait(700) }
async function sealBreak(n){ if(!B||!B.seal||!B.seal.length) return; const k=Math.min(n,B.seal.length), out=B.seal.splice(0,k); if(SN()) LTSAN.breakSeal(k); else SFX.crit(); msg(`Phá phong ấn ${out.map(s=>`<b class="jp">${H(s.w)}</b>${s.r&&s.r!==s.w?`（${H(s.r)}）`:""}`).join(", ")}! ${B.seal.length?`Còn ${B.seal.length} phong ấn.`:"<b>Đã phá hết!</b>"}`); paint(); await wait(650);
  if(B&&!B.seal.length){ B.fs.fl=1; B.brk=1; SN()&&LTSAN.state("foe",{seal:0}); msg(`${nm(foe())} choáng váng: mất lượt này và nhận thêm 30% sát thương!`); await wait(600) } }

/* ---------- ba nhiệm vụ sao mỗi trận ---------- */
const MIS=[["s4","Đúng 4 câu liên tiếp",b=>(b.mxs||0)>=4],["f3","Trả lời nhanh 3 câu",b=>(b.fastN||0)>=3],["pf","Né hoàn hảo 1 lần",b=>(b.pfN||0)>=1,()=>String(LS().ne||"1")!=="0"],["nk","Không linh thú nào gục",b=>!b.koN],["tm","Thắng trong {n} lượt",b=>b.turn<=b.tmx],["sp","Đánh trúng chỗ khắc hệ",b=>(b.supN||0)>=1],["fl","Dùng 飛翔 Bay vút",b=>(b.flyN||0)>=1],["ch","Nối được 2 đòn 連撃",b=>(b.chainBest||0)>=2],["ug","Tung tuyệt kỹ 奥義",b=>(b.ugN||0)>=1,b=>b.kind!=="wild"],["ac","Đúng từ 80% câu hỏi",b=>b.n>=3&&b.ok/b.n>=.8]];
function misPick(b){ b.tmx=b.kind==="guard"?5*b.foes.length:5; const L=shuf(MIS.filter(m=>!m[3]||m[3](b))); b.mis=L.slice(0,3).map(m=>m[0]) }
const misName=(b,id)=>{ const m=MIS.find(x=>x[0]===id); return m?m[1].replace("{n}",b.tmx):"" };
const misOk=(b,id)=>{ const m=MIS.find(x=>x[0]===id); return !!(m&&safe(()=>m[2](b),false)) };
const CHEST=[["ame",2,"2 飴 kẹo chữ"],["fuda",5,"5 お札 bùa giấy"],["suzu",2,"2 鈴 bùa chuông"],["kusuri",4,"4 薬 thuốc"],["mizu",2,"2 湧き水 nước suối thiêng"],["ishi",1,"1 進化の石 đá tiến hoá"],["kin",1,"1 金のお札 bùa vàng"]];
function starsOf(b,win){ const l=LS(); if(!b.mis) return ""; const L=b.mis.map(id=>[misName(b,id),win&&misOk(b,id)]), n=L.filter(x=>x[1]).length; let ch=""; if(n){ const a=Math.floor((l.sao||0)/12); l.sao=(l.sao||0)+n; if(Math.floor(l.sao/12)>a){ const c=pick(CHEST); l.bag[c[0]]=(l.bag[c[0]]||0)+c[1]; ch=`<p class="lt-chest">🎁 Đủ ${Math.floor(l.sao/12)*12} sao: mở rương được <b>${c[2]}</b>!</p>` } }
  return `<div class="lt-stars">${L.map(([t,ok])=>`<span class="${ok?"on":""}">${ok?"★":"☆"} ${H(t)}</span>`).join("")}<small>Tổng ${l.sao||0} sao · còn ${12-((l.sao||0)%12)} sao tới rương kế tiếp</small></div>${ch}` }

/* ---------- 闘技場 đấu trường xếp hạng ---------- */
const RKN=["10級","9級","8級","7級","6級","5級","4級","3級","2級","1級","初段","二段","三段","四段","五段","六段","七段","八段","九段","十段"];
const JOB=[["漁師","りょうし","ngư dân"],["大工","だいく","thợ mộc"],["農家","のうか","nhà nông"],["運転手","うんてんしゅ","tài xế"],["料理人","りょうりにん","đầu bếp"],["美容師","びようし","thợ làm tóc"],["歌手","かしゅ","ca sĩ"],["画家","がか","hoạ sĩ"],["記者","きしゃ","phóng viên"],["作家","さっか","nhà văn"],["俳優","はいゆう","diễn viên"],["通訳","つうやく","phiên dịch"],["医者","いしゃ","bác sĩ"],["消防士","しょうぼうし","lính cứu hoả"],["警察官","けいさつかん","cảnh sát"],["弁護士","べんごし","luật sư"],["教授","きょうじゅ","giáo sư"],["船長","せんちょう","thuyền trưởng"],["忍者","にんじゃ","ninja"],["達人","たつじん","bậc thầy"]];
const RULE=[["none","通常","つうじょう","Ngày thường: không có luật riêng"],["rain","雨の日","あめのひ","Trời mưa suốt trận"],["ki","気の日","きのひ","Khí 気 nhận gấp đôi"],["read","漢字の日","かんじのひ","Chỉ hỏi cách đọc chữ Hán, sát thương của bạn ×1.15"],["sun","晴れの日","はれのひ","Nắng gắt suốt trận"],["fast","速さの日","はやさのひ","Trả lời nhanh: chí mạng mạnh hơn (×1.25)"],["none","通常","つうじょう","Ngày thường: không có luật riêng"]];
const ruleNow=()=>RULE[new Date().getDay()];
function dtTeam(r){ const l=LS(); const lv=l.tm.concat(l.box).map(c=>c.lv).sort((a,b)=>b-a).slice(0,3), L0=lv.reduce((a,x)=>a+x,0)/Math.max(1,lv.length); const L=clamp(Math.round(L0)-3+Math.floor(r/4),4,60); const pool=shuf(A.LIST.filter(id=>{ const S=A.SP[id]; return S&&!S.leg&&!S.pv })); const T=pool.slice(0,3).map((sp,i)=>{ const v=Math.max(3,L+(i===2?1:0)); return newMon(evoFor(sp,v),v) }); return T }
V.screen("ltdau",function(m){ T("Đấu trường"); const l=LS(), d=l.dt, r=Math.min(19,d.r||0), J=JOB[r], R=ruleNow(); const lead=l.tm.length;
  m.innerHTML=`<div class="v18-wrap lt-wrap"><div class="lt-dau"><div class="lt-dauh"><div class="jp lt-big">闘技場</div><small class="jp">とうぎじょう</small><b>Đấu trường xếp hạng 3 đấu 3</b></div><div class="lt-rank"><span class="jp">${RKN[r]}</span><small>Hạng hiện tại${d.w?` · thắng liền ${d.w}`:""}</small></div></div>
  <div class="lt-ranks">${RKN.map((x,i)=>`<i class="jp${i<r?" on":i===r?" now":""}">${x}</i>`).join("")}</div>
  <div class="lt-next"><div class="lt-nx1"><em>Đối thủ tiếp theo</em><p><b class="jp">${J[0]}</b>（<span class="jp">${J[1]}</span>） ${H(J[2])} ${sayBtn(J[1])}</p><small>Đội 3 con ngang cấp đội mạnh nhất của bạn; con cuối sẽ <b class="jp">覚醒</b> thức tỉnh.</small></div><div class="lt-nx2"><em>Luật hôm nay</em><p><b class="jp">${R[1]}</b>（<span class="jp">${R[2]}</span>）: ${H(R[3])}</p><small>Mỗi ngày trong tuần một luật.</small></div></div>
  <p class="small muted">3 con đầu trong đội của bạn ra trận, được hồi đầy máu trước và sau trận. Thắng thì lên hạng, thua không bị tụt. Thưởng xu tăng theo hạng, cứ 5 hạng được một món quà.</p><div class="lt-t3">${teamStrip(l.tm.slice(0,3))}</div>
  <div class="lt-acts"><button type="button" class="v18-btn2 buy" data-v18="ltdaugo" ${lead?"":"disabled"}>⚔ Vào đấu trường</button><button type="button" class="v18-btn2" data-v18="ltgo" data-s="ltteam">👥 Sắp lại đội</button></div></div>` });
V.screen("ltdauBack",()=>V.show("lt"));
V.act("ltdaugo",()=>{ const l=LS(), r=Math.min(19,l.dt.r||0), J=JOB[r], R=ruleNow(); if(!l.tm.length) return; const tm=l.tm.slice(0,3); tm.forEach(c=>c.hp=mx(c)); let nb=0; while(nb<6&&l.bd[nb]) nb++; begin({kind:"guard",dt:1,again:1,ai:nb,team:tm,foes:dtTeam(r),bag:l.bag,back:"ltdau",boss:{t:J[0],r:J[1],vi:J[2],n:J[2].charAt(0).toUpperCase()+J[2].slice(1),tm:[]},rule:R[0],rk:r}) });
function dtEnd(b,win){ const l=LS(), d=l.dt; b.team.forEach(c=>c.hp=mx(c)); if(!win){ d.w=0; return {c:0,h:`<p>Chưa thắng được hạng <b class="jp">${RKN[b.rk]}</b>. Hạng của bạn vẫn giữ nguyên, thử lại lúc nào cũng được.</p>`} } d.w=(d.w||0)+1; const up=b.rk===d.r&&d.r<19; if(up) d.r++; d.best=Math.max(d.best||0,d.r); let g=""; if(up&&d.r%5===0){ const c=CHEST[Math.min(CHEST.length-1,2+Math.floor(d.r/5))]; l.bag[c[0]]=(l.bag[c[0]]||0)+c[1]; g=` Quà lên hạng: <b>${c[2]}</b>.` }
  return {c:18+4*b.rk+Math.min(20,2*d.w),h:`<p class="lt-rankup">${up?`Lên hạng <b class="jp">${RKN[d.r]}</b>!`:`Giữ vững hạng <b class="jp">${RKN[d.r]}</b>.`} Thắng liền ${d.w} trận.${g}</p>`} }

/* ---------- tuỳ chọn hiển thị ---------- */
const OPTS={gfx:["Đồ hoạ",[["auto","Tự động"],["dep","Đẹp nhất"],["nhe","Nhẹ máy"],["cu","Kiểu cũ"]]],ne:["Câu hỏi né đòn",[["1","Luôn có"],["h","Lúc có lúc không"],["0","Tắt"]]],td:["Tốc độ trận",[["1","Thường"],["1.5","Nhanh"]]]};
function optBox(l){ return `<details class="lt-opt"><summary>⚙ Tuỳ chọn trận đấu</summary>${Object.entries(OPTS).map(([k,[n,L]])=>`<div class="lt-qlv"><span>${n}:</span>${L.map(([v,t])=>`<button type="button" class="v18-btn2${String(l[k])===v?" buy":""}" data-v18="ltopt" data-k="${k}" data-x="${v}">${t}</button>`).join("")}</div>`).join("")}<button type="button" class="v18-link" data-v18="g2src">Nguồn tranh và hiệu ứng</button></details>` }
V.act("ltopt",b=>{ const l=LS(); l[b.dataset.k]=b.dataset.x; save(); V.show("lt"); const d=$(".lt-opt"); if(d) d.open=true });
function help32(){ return `<div class="lt-h23 lt-h32"><h4>Mới ở v39: học ngay trong lúc đánh</h4><ul class="lt-help">
  <li><b class="jp">敵の動き</b> <b>Đọc ý địch:</b> địch báo đòn bằng một câu tiếng Nhật. Hiểu câu thì biết nên nhảy, cúi, lùi, né sang bên, đỡ hay áp sát.</li>
  <li><b class="jp">名を呼ぶ</b> <b>Gọi tên:</b> ném bùa thì ghép kana thành cách đọc của một từ đang học.</li>
  <li><b class="jp">奥義</b> <b>Tuyệt kỹ:</b> xếp lại một câu cho đúng thứ tự để tung đòn hợp lực.</li>
  <li><b class="jp">連撃</b> <b>Liên kích:</b> cứ 3 lần trả lời đúng thì được nối đòn: chia động từ sang thể て, た, ない, ば để nối thêm đòn.</li>
  <li><b class="jp">技の名</b> <b>Tên chiêu:</b> chiêu dùng vài lần sẽ hỏi lại tên. Đúng 3 lần là thuộc, chiêu mạnh thêm 10% và nút chiêu ẩn nghĩa để bạn tự đọc.</li>
  <li><b class="jp">物語</b> <b>Truyện theo chặng:</b> thắng một đợt mở một câu, hết chặng thì trả lời đọc hiểu để lấy thưởng. Truyện đã đọc nằm ở Kệ truyện.</li></ul><h4>Mới ở v38: Vượt Vũ Môn kiểu mới</h4><ul class="lt-help">
  <li><b class="jp">登竜門</b> <b>Đánh liền tay:</b> 5 chặng, mỗi chặng 10 đợt. Đợt 5 gặp trùm nhỏ, đợt 8 gặp người huấn luyện, đợt 10 gặp trùm. Qua 50 đợt là vượt vũ môn.</li>
  <li><b>6 từ đang luyện:</b> mọi câu hỏi trong trận xoay quanh 6 từ này. Đúng 3 lần ở ít nhất 2 dạng câu thì từ đó thuộc, từ khác vào thay ngay.</li>
  <li><b class="jp">言霊</b> <b>Linh hồn của từ:</b> thuộc động từ thì đánh mạnh hơn, danh từ thì chịu đòn tốt hơn, tính từ thì dễ chí mạng hơn.</li>
  <li><b class="jp">守</b> <b>Thế thủ của trùm:</b> mỗi câu đúng làm vỡ 1 khiên, trả lời nhanh vỡ 2. Vỡ hết thì trùm mất lượt và nhận 1,5 lần sát thương.</li>
  <li><b>Sau mỗi đợt</b> chọn 1 trong 3 món. Đồ cùng loại cộng dồn. Trả lời đúng một câu thì được đổi 3 món khác.</li>
  <li><b>Thua cũng không mất gì của sổ:</b> từ đã thuộc vẫn tính vào lịch ôn, và đổi ra <b>hồn chữ</b> để nâng cấp cho lượt sau.</li></ul><h4>Mới ở v32–v34: sân đấu mới</h4><ul class="lt-help">
  <li><b>Sân đấu và hiệu ứng:</b> mỗi vùng có cảnh riêng, mỗi con đứng trên một ụ đất; chiêu của từng hệ có vụ nổ, sét, băng, lốc riêng. Máy yếu thì chọn Đồ hoạ “Nhẹ máy”.</li>
  <li><b class="jp">回避</b>（かいひ）<b>Né đòn:</b> khi đối thủ ra chiêu, bạn có vài giây trả lời một câu 3 đáp án. Đúng và nhanh: né hẳn. Đúng: chỉ nhận 45%. Sai: trúng đủ đòn. Tắt hoặc giảm bớt ở ⚙ Tuỳ chọn trận đấu.</li>
  <li><b class="jp">気</b>（き）<b>Khí</b> (5 ô dưới thanh máu): mỗi câu đúng +1, đúng nhanh +2. Dùng cho <b class="jp">飛翔</b> Bay vút (2 khí), <b class="jp">構え</b> Thủ thế (1 khí), <b class="jp">連撃</b> Liên kích (3 khí). Dùng kỹ năng không mất lượt.</li>
  <li><b class="jp">奥義</b>（おうぎ）<b>Tuyệt kỹ:</b> mỗi linh thú có một tuyệt kỹ riêng theo hệ và chỉ số mạnh nhất. Thanh <span class="jp">絆</span> đầy thì bấm ✨ Hợp lực để tung.</li>
  <li><b>36 chiêu mới</b>, mỗi hệ hai chiêu: linh thú tự học theo hệ ở Lv 13, 20 và 27. Con đã qua cấp đó thì được học bù, vào 👥 Đội & kho để đổi chiêu.</li>
  <li><b class="jp">対決</b>（たいけつ）<b>Đối chiêu:</b> đôi khi hai chiêu đâm vào nhau. Trả lời tối đa 3 câu để đẩy lùi; thắng thì đòn ×1.4 và chặn luôn đòn đối thủ.</li>
  <li><b class="jp">覚醒</b>（かくせい）<b>Thức tỉnh:</b> con cuối của người giữ đền, boss Vượt Vũ Môn và đấu trường sẽ bọc mình bằng 3 phong ấn. Mỗi câu đúng phá 1 phong ấn (nhanh phá 2); phá hết thì nó mất lượt và nhận thêm sát thương.</li>
  <li><b class="jp">熟練</b>（じゅくれん）<b>Thuần thục:</b> dùng đúng một chiêu 10, 30, 60 lần thì sát thương +5%, +10%, +15%.</li>
  <li><b>Sao nhiệm vụ:</b> mỗi trận có 3 nhiệm vụ nhỏ. Cứ 12 sao mở một rương quà.</li>
  <li><b class="jp">闘技場</b>（とうぎじょう）<b>Đấu trường:</b> leo hạng từ 10級 tới 十段, mỗi ngày một luật khác nhau.</li></ul></div>` }

/* ---------- vẽ màn trận ---------- */
function stChips(s){ const L=X.STL; let h=""; if(s.st&&L[s.st]) h+=`<span class="lt-st ${s.st}" title="${L[s.st][0]}（${L[s.st][1]}）">${L[s.st][2]}</span>`; if(s.cf) h+=`<span class="lt-st confuse">Lú</span>`; if(s.sh) h+='<span class="lt-st sh">Chắn</span>'; if(s.seed) h+='<span class="lt-st seed">Hạt</span>'; if(s.bind) h+='<span class="lt-st bind">Trói</span>'; if(s.ring) h+='<span class="lt-st sh">Rễ</span>'; if(s.air) h+=`<span class="lt-st air" title="Đang bay: chiêu hệ 土 không tới, đòn áp sát còn 60%">飛 ${s.air}</span>`; if(s.tn) h+=`<span class="lt-st sg dn" title="Bị chế nhạo: chỉ dùng được chiêu gây sát thương">Chế nhạo ${s.tn}</span>`;
  return h+Object.entries(s.stg).filter(([k,v])=>v).map(([k,v])=>`<span class="lt-st sg ${v>0?"up":"dn"}">${X.STN[k]||k}${v>0?"+":"−"}${Math.abs(v)}</span>`).join("") }
function hud(who){ const c=who==="me"?cur():foe(); if(!c) return ""; const s=who==="me"?B.ms:B.fs; const r=clamp(c.hp/mx(c),0,1); const ab=abOf(c), g=genderOf(c);
  let intent=""; if(who==="foe"&&B.intent&&MV[B.intent]){ const m=MV[B.intent]; const e=m.dmg?effOf(m,c,cur()):1; intent=`<div class="lt-intent">Sắp dùng: <b class="jp">${m.k}</b> ${A.badge(m.t,10)}${m.p?` ${m.p}`:""}${m.pri>0?' <em class="hot">đánh trước</em>':""}${e>1?' <em class="hot">×'+e+' với bạn!</em>':e===0?' <em>×0</em>':e<1?' <em>×'+e+'</em>':""}</div>` }
  return `<div class="lt-hud ${who}"><div class="lt-hn">${nm(c)}${g?` <i class="lt-g ${g==="♂"?"m":"f"}">${g}</i>`:""}${who==="me"&&hearts(c)?`<i class="lt-hrt" title="Thân thiết ${c.fr}/255">${"♥".repeat(hearts(c))}</i>`:""} <small class="jp">${SPc(c).r}</small><span class="lt-lv">Lv ${c.lv}</span></div><div class="lt-hty">${tyBadges(c.sp,10)}${ab?`<span class="lt-ab" title="${H(X.ABIL[ab].n)}: ${H(X.ABIL[ab].d)}"><b class="jp">${X.ABIL[ab].k}</b></span>`:""}${who==="foe"&&cur()?(()=>{ const dg=dodgeP(cur(),c); return dg>=.02?`<span class="lt-st sg up" title="Xác suất né đòn của ${H(SPc(c).k)} trước ${H(SPc(cur()).k)} (Tốc cao thì né giỏi; Công ĐB cao của bạn làm giảm). Trả lời nhanh để chắc chắn trúng.">Né ${pct(dg)}</span>`:"" })():""}${stChips(s)}</div><div class="lt-hpb big${hpCls(r)}"><b style="width:${Math.round(r*100)}%"></b></div>${who==="me"?`<div class="lt-hpn">${Math.max(0,c.hp)}/${mx(c)}<i class="lt-xpb"><b style="width:${Math.round(100*(c.xp||0)/need(c.lv))}%"></b></i></div>${kzBar()}${kiBar()}`:B.seal&&B.seal.length?`<div class="lt-seal"><span class="jp">封印</span>${B.seal.map(x=>`<b class="jp">${H(x.w)}</b>`).join("")}</div>`:""}${intent}${who==="foe"&&B.kind==="guard"?`<div class="lt-left">${B.foes.map((x,i)=>`<i class="${x.hp<=0?"ko":i===B.fi?"on":""}"></i>`).join("")}</div>`:""}</div>` }
V.screen("ltb",function(m){ if(!B) return V.show("lt"); T(B.hn?`Vượt Vũ Môn · đợt ${B.wave}`:B.dt?"Đấu trường "+`<span class="jp">${RKN[B.rk]}</span>`:B.kind==="guard"?"Thách đấu":B.kind==="run"?`Vượt Vũ Môn · đợt ${B.wave}`:"Linh thú hoang"); const k=AREA[B.ai].k; const gfx=String(LS().gfx||"auto"); const use=gfx!=="cu"&&!!window.LTSAN&&!B.noSan;
  const html=u=>`<div class="lt-bt${u?" v32":""}"><div class="lt-scene" id="ltscene">${u?"":bgArea(k,B.kind!=="run"&&isNight(),{bt:1,fx:1})}<div class="lt-mon foe" id="ltfoe"></div><div class="lt-mon me" id="ltme"></div><div id="lthf"></div><div id="lthm"></div><div class="lt-fx" id="ltfx"></div><div class="lt-wxl" id="ltwx" hidden></div>${u?`<div class="lt-tn" id="lttn"></div>`:""}</div>
  <div class="lt-msg" id="ltmsg"></div><div class="lt-panel" id="ltpanel"></div></div>`;
  m.innerHTML=html(use); if(use){ const ok=safe(()=>LTSAN.mount($("#ltscene"),{zone:B.dt?"dojo":k,night:B.kind!=="run"&&isNight(),sea:B.hn?["spring","summer","autumn","winter"][Math.floor(((B.wave||1)-1)/10)%4]:undefined,tod:B.hn&&k!=="yoru"?["day","dawn","day","day","dusk"][(B.wave||0)%5]:undefined,q:gfx,wx:B.wx&&B.wx.k,calm:safe(()=>matchMedia("(prefers-reduced-motion:reduce)").matches,false)}),false); if(!ok){ B.noSan=1; m.innerHTML=html(false) } else { LTSAN.speed(SPD); if(B.on){ LTSAN.put("foe",inf(foe(),isBoss()),true); LTSAN.put("me",inf(cur()),true) } } } paint() });
V.screen("ltbBack",()=>{ if(!B) return V.show("lt");
  if(B.kind==="guard"&&!confirm("Bỏ cuộc trận thách đấu?")) return; if(B.hn){ const b=B; B=null; stopTimer(); QQ=null; LTHANH.roi(b); return } if(B.kind==="run"){ saveRun(); const b=B; B=null; stopTimer(); return V.show("ltrun") }
  if(B.dt) B.team.forEach(c=>c.hp=mx(c)); const back=B.back; B=null; stopTimer(); V.show(back||"lt") });
function kzBar(){ const v=Math.round(clamp(B.kz||0,0,100)); return `<div class="lt-kz${v>=100?" full":""}" title="Thanh 絆（きずな）gắn kết: đầy khi bạn trả lời đúng nhiều. Đầy thì dùng ✨ Hợp lực; từ 30 có thể nhờ linh thú gợi ý."><span class="jp">絆</span><i><b style="width:${v}%"></b></i><small>${v>=100?"Hợp lực!":v}</small></div>` }
function paint(){ if(!B) return; const f=$("#ltfoe"), me=$("#ltme"); if(!f) return; const S=SN(); if(S){ const st=s=>s.st==="toxic"?"poison":s.st||(s.cf?"confuse":""); if(B.on){ S.state("me",{st:st(B.ms),low:cur().hp>0&&cur().hp<=mx(cur())*.25,sh:!!B.ms.sh,soar:!!B.ms.air}); S.state("foe",{st:st(B.fs),low:foe().hp>0&&foe().hp<=mx(foe())*.25,sh:!!B.fs.sh,soar:!!B.fs.air}) }
    const pv=B.pv=B.pv||{}; [["foe","#lthf",foe()],["me","#lthm",cur()]].forEach(([w,q,c])=>{ const e=$(q); e.innerHTML=hud(w); const r=Math.round(100*clamp(c.hp/mx(c),0,1)), o=pv[w]&&pv[w].u===c.u?pv[w].r:r; pv[w]={u:c.u,r}; const h=e.querySelector(".lt-hpb.big"); if(h&&o!==r){ const g=document.createElement("i"); g.className="gh"; g.style.width=Math.max(o,r)+"%"; h.insertBefore(g,h.firstChild); const b=h.querySelector("b"); if(r>o) b.style.width=o+"%"; requestAnimationFrame(()=>requestAnimationFrame(()=>{ g.style.width=r+"%"; b.style.width=r+"%" })) } });
    const tn=$("#lttn"); if(tn) tn.innerHTML=`<b class="jp">${B.turn||1}ターン目</b>${B.mis?`<span>${B.mis.map(id=>`<i class="${misOk(B,id)&&!["nk","tm","ac"].includes(id)?"on":""}" title="${H(misName(B,id))}">★</i>`).join("")}</span>`:""}${B.rule&&B.rule!=="none"?`<em class="jp">${ruleNow()[1]}</em>`:""}`; if(HN()) safe(()=>LTHANH.hud()); return }
  if(f.dataset.u!==foe().u||f.dataset.sp!==foe().sp){ f.innerHTML=art(foe()); f.dataset.u=foe().u; f.dataset.sp=foe().sp; f.style.opacity=foe().hp>0?1:0 }
  if(me.dataset.u!==cur().u||me.dataset.sp!==cur().sp){ me.innerHTML=art(cur()); me.dataset.u=cur().u; me.dataset.sp=cur().sp; me.style.opacity=1 }
  $("#lthf").innerHTML=hud("foe"); $("#lthm").innerHTML=hud("me"); try{ if(window.LTFX){ const au=s=>s.st==="toxic"?"poison":s.st||(s.cf?"confuse":""); LTFX.aura("me",au(B.ms),cur().hp>0); LTFX.aura("foe",au(B.fs),foe().hp>0) } }catch(x){} }
function msg(h){ const e=$("#ltmsg"); if(e) e.innerHTML=h }
function panel(k,arg){ const p=$("#ltpanel"); if(!p||!B) return; B.pn=k; const c=cur(), f=foe(); const wild=B.kind!=="guard";
  if(k==="menu"&&$(".lt-bt.v32")){ B.combo=0; const L=c.mv.filter(id=>MV[id]), blk=m=>B.ms.tn&&!m.dmg, all=L.every(id=>blk(MV[id])); const kz=(B.kz||0)>=100, og=ougi(c); const kb=(id,on)=>{ const K=KI[id]; return `<button type="button" class="lt-kib${on?" act":""}" data-v18="ltki" data-k="${id}" ${on||(B.ki||0)<K.c?"disabled":""} title="${H(K.d)}"><b class="jp">${K.k}</b><span>${K.n}</span><em>${on?"đang bật":"気"+K.c}</em></button>` };
    p.innerHTML=`${kz?`<button type="button" class="lt-ogb" style="--c:${A.TY[og.t].c}" data-v18="ltog"><span class="jp">奥義</span><b class="jp">${og.k}</b><small><span class="jp">${og.r}</span> · ${H(og.vi)}</small><em>✨ Hợp lực</em></button>`:""}<div class="lt-deck"><div class="lt-moves">${L.map((id,i)=>mvBtn(c,f,id,{blk:blk(MV[id]),i})).join("")}${all?`<button type="button" class="v18-btn2" data-v18="ltmv" data-i="-1">💥 Lao vào (<span class="jp">体当たり</span>)</button>`:""}</div><div class="lt-side"><div class="lt-kis">${kb("fly",!!B.ms.air)}${kb("ward",!!B.ward)}${kb("chain",!!B.chain)}</div><div class="lt-sbs">${B.kind!=="guard"&&!B.nc?`<button type="button" data-v18="ltp" data-p="catch">🎴 Ném bùa</button>`:""}<button type="button" data-v18="ltp" data-p="sw">🔁 Đổi</button><button type="button" data-v18="ltp" data-p="bag">🎒 Túi</button>${B.kind==="wild"?`<button type="button" data-v18="ltflee">🏃 Chạy</button>`:""}</div></div></div>`; return }
  if(k==="menu"){ B.combo=0; p.innerHTML=`<div class="lt-menu">${(B.kz||0)>=100?`<button type="button" class="lt-big1 lt-kzb" data-v18="ltp" data-p="combo"><span class="jp">合わせ技</span> ✨ Hợp lực</button>`:""}<button type="button" class="lt-big1" data-v18="ltp" data-p="mv">⚔ Chiêu thức</button><button type="button" data-v18="ltp" data-p="catch" ${wild?"":"disabled"} title="${wild?"":"Không bắt được linh thú của người khác"}">🎴 Ném bùa</button><button type="button" data-v18="ltp" data-p="sw">🔁 Đổi</button><button type="button" data-v18="ltp" data-p="bag">🎒 Túi</button>${B.kind==="wild"?`<button type="button" data-v18="ltflee">🏃 Chạy</button>`:""}</div>`; return }
  if(k==="mv"||k==="combo"){ const cb=k==="combo"; B.combo=cb?1:0; const blkOf=m=>(B.ms.tn&&!m.dmg)||(cb&&!m.dmg); const allBlk=c.mv.filter(id=>MV[id]).every(id=>blkOf(MV[id])); p.innerHTML=`${cb?`<p class="lt-kzt"><b class="jp">合わせ技</b> Hợp lực: chọn một chiêu gây sát thương. Bạn trả lời <b>câu khó hơn một bậc</b>; đúng thì sức mạnh ×1.5 và chắc chắn trúng, sai thì linh thú vẫn tự ra đòn bình thường.</p>`:B.ms.tn?`<p class="small">${nm(c)} đang bị chế nhạo: chỉ dùng được chiêu gây sát thương (còn ${B.ms.tn} lượt).</p>`:""}<div class="lt-moves">${c.mv.filter(id=>MV[id]).map((id,i)=>{ const m=MV[id]; const e=m.dmg?effOf(m,c,f):1; const ti=cb?upT(tierOf(m)):tierOf(m); const pl=ppLeft(c,id); const blk=blkOf(m); return `<button type="button" class="lt-mvb${pl<=0?" nopp":""}${blk?" blk":""}" style="--c:${A.TY[m.t].c}" data-v18="ltmv" data-i="${c.mv.indexOf(id)}" ${blk?"disabled":""}><b class="jp">${m.k}</b><small class="jp">${m.r}</small><span>${H(m.vi)}</span><em><samp class="jp lt-cat ${m.c}">${CATJ[m.c][0]}</samp> ${A.TY[m.t].k} · ${m.p?`sức ${m.sp==="fr"?Math.max(20,Math.round((c.fr||0)*.4)):m.p}`:m.dmg?(m.sp==="counter"?"phản đòn":"đặc biệt"):effTxt(m)}${m.acc?` · ${m.acc}%`:""} · ${TIER[ti]}</em><samp class="pp">PP ${Math.max(0,pl)}/${m.pp}</samp>${e>1?'<i class="up">×'+e+"</i>":e===0?'<i class="dn">×0</i>':e<1?'<i class="dn">×'+e+"</i>":""}${SIG.has(id)?'<i class="sig">tuyệt chiêu</i>':""}</button>` }).join("")}</div>${allBlk&&!cb?`<button type="button" class="v18-btn2" data-v18="ltmv" data-i="-1">💥 Lao vào (<span class="jp">体当たり</span>, không tốn PP)</button>`:""}<button type="button" class="v18-btn2 ghost" data-v18="ltp" data-p="menu">← Quay lại</button>`; return }
  if(k==="catch"){ const r=Math.round(100*catchP(f,"fuda",false)); p.innerHTML=`<p class="small">Ném bùa cũng phải trả lời đúng một câu <b>vừa</b>. Máu linh thú hoang càng thấp, nó đang ngủ hoặc bị tê thì càng dễ bắt. Ước tính với bùa giấy: <b>${r}%</b>.</p><div class="lt-items">${CHARMS.map(id=>{ const I=ITEM[id], n=B.bag[id]||0; return `<button type="button" class="lt-itb" data-v18="ltcatch" data-c="${id}" ${n?"":"disabled"}><b class="jp">${I.k}</b><small>${I.n} ×${I.m}</small><em>còn ${n}</em></button>` }).join("")}</div><button type="button" class="v18-btn2 ghost" data-v18="ltp" data-p="menu">← Quay lại</button>`; return }
  if(k==="sw"||k==="force"||k==="pivot"){ p.innerHTML=`${k==="force"?`<p><b>${nm(cur())} đã kiệt sức.</b> Chọn linh thú ra trận tiếp:</p>`:k==="pivot"?`<p><b>${nm(cur())}</b> đánh xong quay về. Chọn linh thú vào thay:</p>`:`<p class="small">Đổi linh thú mất lượt này, đối thủ vẫn ra đòn.</p>`}<div class="lt-swl">${B.team.map((x,i)=>`<button type="button" class="lt-swb" data-v18="ltsw" data-i="${i}" ${x.hp<=0||i===B.me?"disabled":""}>${art(x,x.hp<=0?{mood:"ko"}:{})}<b>${nm(x)} Lv ${x.lv}</b><small>${tyBadges(x.sp,9)}</small><i class="lt-hpb${hpCls(x.hp/mx(x))}"><b style="width:${Math.round(100*clamp(x.hp/mx(x),0,1))}%"></b></i></button>`).join("")}</div>${k==="sw"?`<button type="button" class="v18-btn2 ghost" data-v18="ltp" data-p="menu">← Quay lại</button>`:k==="pivot"?`<button type="button" class="v18-btn2 ghost" data-v18="ltsw" data-i="-1">Thôi, ở lại sân</button>`:""}`; return }
  if(k==="bag"){ p.innerHTML=`<div class="lt-items">${["kusuri","mizu","ame"].map(id=>{ const I=ITEM[id], n=B.bag[id]||0; return `<button type="button" class="lt-itb" data-v18="ltp" data-p="target" data-it="${id}" ${n?"":"disabled"}><b class="jp">${I.k}</b><small>${I.n}</small><em>còn ${n}</em></button>` }).join("")}</div><p class="small muted">Dùng đồ không cần trả lời câu hỏi nhưng mất lượt.</p><button type="button" class="v18-btn2 ghost" data-v18="ltp" data-p="menu">← Quay lại</button>`; return }
  if(k==="target"){ const it=arg; B.it=it; p.innerHTML=`<p class="small">Dùng <b class="jp">${ITEM[it].k}</b> cho:</p><div class="lt-swl">${B.team.map((x,i)=>{ const ok=it==="mizu"?x.hp<=0:x.hp>0&&(it==="ame"||x.hp<mx(x)); return `<button type="button" class="lt-swb" data-v18="ltuse" data-i="${i}" ${ok?"":"disabled"}>${art(x,x.hp<=0?{mood:"ko"}:{})}<b>${nm(x)} Lv ${x.lv}</b><i class="lt-hpb${hpCls(x.hp/mx(x))}"><b style="width:${Math.round(100*clamp(x.hp/mx(x),0,1))}%"></b></i></button>` }).join("")}</div><button type="button" class="v18-btn2 ghost" data-v18="ltp" data-p="bag">← Quay lại</button>`; return }
  if(k==="wait"){ p.innerHTML=`<div class="lt-wait"><i></i><i></i><i></i></div>` } }
/* một nút chiêu trên bàn điều khiển mới */
function mvBtn(c,f,id,o){ const m=MV[id], e=m.dmg?effOf(m,c,f):1, pl=ppLeft(c,id), lv=mmLv(c,id), n=o.i+1; return `<button type="button" class="lt-mvb${pl<=0?" nopp":""}${o.blk?" blk":""}" style="--c:${A.TY[m.t].c}" data-v18="ltmv" data-i="${c.mv.indexOf(id)}" ${o.blk?"disabled":""}><span class="lt-mvk jp">${A.TY[m.t].k}</span><b class="jp">${m.k}${lv?`<sup title="熟練 thuần thục bậc ${lv}">${"★".repeat(lv)}</sup>`:""}<small class="jp">${m.r}</small></b>${window.LTHOC&&LTHOC.sap(id)>=1?`<span class="lt-mvv hc-an" title="${H(m.vi)}">${LTHOC.biet(id)?"✓ đã thuộc, +10%":"nghĩa là gì nhỉ?"}</span>`:`<span class="lt-mvv">${H(m.vi)}</span>`}<em><samp class="jp lt-cat ${m.c}">${CATJ[m.c][0]}</samp> ${m.p?`sức ${m.sp==="fr"?Math.max(20,Math.round((c.fr||0)*.4)):m.p}`:m.dmg?(m.sp==="counter"?"phản đòn":"đặc biệt"):effTxt(m)} · ${TIER[tierOf(m)]}</em><samp class="pp">PP ${Math.max(0,pl)}/${m.pp}</samp><kbd>${n}</kbd>${e>1?'<i class="up">×'+e+"</i>":e===0?'<i class="dn">×0</i>':e<1?'<i class="dn">×'+e+"</i>":""}${SIG.has(id)?'<i class="sig">tuyệt chiêu</i>':""}</button>` }
V.act("ltog",()=>{ if(!B||B.busy||(B.kz||0)<100) return; const c=cur(), m=ougi(c); B.busy=true; B.kz=0; B.combo=0; paint(); msg(`${jl("kz")}✨ <b>Hợp lực!</b> Bạn và ${nm(c)} dồn sức cho tuyệt kỹ <b class="jp">${m.k}</b>（${m.r}）. Trả lời câu khó hơn: đúng thì ×1.5 và chắc chắn trúng!`); ask("m",(ok,fast)=>{ if(ok){ B.ugN=(B.ugN||0)+1; safe(()=>{ c.fr=Math.min(255,(c.fr||0)+3) }) } resolve({k:"mv",m:m.id,ok:true,fast:ok&&fast,combo:ok?2:1,nopp:1}) },{combo:1,act:"og"}) });
const CATJ={p:["物理","ぶつり","Vật lý"],s:["特殊","とくしゅ","Đặc biệt"],t:["変化","へんか","Trạng thái"]};
const ppLeft=(c,id)=>{ if(!B) return MV[id].pp; const k=c.u+"|"+id; return B.pp[k]==null?MV[id].pp:B.pp[k] };
function effTxt(m){ const o=[]; const who={u:"mình",t:"đối thủ"};
  if(m.st) o.push(`${m.st.x<1?Math.round(m.st.x*100)+"% ":""}gây ${({burn:"bỏng",stun:"tê",sleep:"ngủ",poison:"độc",toxic:"độc nặng",freeze:"đóng băng",confuse:"lú lẫn",flinch:"chùn"})[m.st.k]||m.st.k}`);
  (m.sg||[]).forEach(g=>o.push(`${g[3]<1?Math.round(g[3]*100)+"% ":""}${X.STN[g[1]]||g[1]} ${who[g[0]]} ${g[2]>0?"+":"−"}${Math.abs(g[2])}`));
  if(m.heal) o.push(`hồi ${Math.round(m.heal*100)}% máu`); if(m.drain) o.push(`hút ${Math.round(m.drain*100)}% sát thương`); if(m.rc) o.push(`phản đòn ${Math.round(m.rc*100)}%`);
  if(m.hits) o.push(`đánh ${m.hits[0]}–${m.hits[1]} lần`); if(m.pri>0) o.push("đánh trước"); if(m.pri<0) o.push("đánh sau cùng"); if(m.sp==="counter") o.push(`trả lại ×${m.mul||2} sát thương ${m.ctr==="p"?"Vật lý ":m.ctr==="s"?"Đặc biệt ":""}vừa nhận trong lượt`); if(m.cr) o.push("dễ chí mạng"); if(m.wx) o.push(`gọi ${X.WX[m.wx].n.toLowerCase()} 5 lượt`);
  const SP={protect:"chặn mọi đòn lượt này",shield:"chắn nửa đòn tới",cure:"giải trạng thái",dream:"×2 khi đối thủ ngủ",charge:"tích lực 1 lượt rồi đánh",recharge:"đánh xong nghỉ 1 lượt",seed:"gieo hạt hút máu mỗi lượt",bind:"trói, mất máu mỗi lượt",haze:"xoá mọi thay đổi chỉ số",focus:"chí mạng +2",ring:"mỗi lượt hồi 1/16 máu",air:"bay cao 2 lượt",dblStatus:"×2 khi đối thủ có trạng thái",level:"sát thương = cấp của mình",half:"lấy nửa máu hiện có",firstturn:"chỉ dùng được ở lượt đầu ra sân",rage:"sau đó tự lú lẫn",wheal:"nắng thì hồi nhiều hơn",uturn:"đánh xong đổi sang linh thú khác",roar:"thổi bay đối thủ: hoang thì bỏ chạy, có đồng đội thì buộc đổi",dragtail:"đánh xong hất đối thủ ra, buộc đổi",taunt:"chế nhạo: 3 lượt đối thủ chỉ dùng được chiêu gây sát thương",fr:"sức mạnh = thân thiết × 0.4 (20–102)"}[m.sp]; if(SP) o.push(SP);
  return o.join(", ")||"hỗ trợ" }
V.act("ltp",b=>{ if(!B||B.busy) return; SFX.card(); panel(b.dataset.p,b.dataset.it) });

/* ---------- câu hỏi ---------- */
let QT=null;
function stopTimer(){ if(QT){ cancelAnimationFrame(QT.raf); QT=null } if(QQ){ cancelAnimationFrame(QQ.raf); QQ=null } }
/* v24: độ khó tự điều chỉnh. Game nhớ 24 câu gần nhất của từng mức (l.ad); ở chế độ "Tự điều chỉnh":
   đúng < 50% → phần lớn câu hạ một bậc · đúng < 62% → thỉnh thoảng hạ · đúng ≥ 85% → thỉnh thoảng câu vượt cấp (sát thương ×1.2).
   Sai 2 câu liền trong trận → câu gỡ dễ hơn + thêm giờ; linh thú hay nhắc lại đúng từ bạn vừa sai. */
const LVS=["n5","n4","n3"];
const upT=t=>t==="e"?"m":"h";
function adOf(l){ if(!l.ad||typeof l.ad!=="object"||Array.isArray(l.ad)) l.ad={}; return l.ad }
function accOf(l,k){ const s=String(adOf(l)[k]||""); return s.length>=8?[...s].filter(x=>x==="1").length/s.length:null }
function adPush(l,k,ok){ const a=adOf(l); a[k]=(String(a[k]||"")+(ok?"1":"0")).slice(-24) }
function adSummary(l){ const t=LVS.map(k=>{ const a=accOf(l,k); return a==null?"":`${k.toUpperCase()} ${Math.round(a*100)}%` }).filter(Boolean); return t.length?`Trong game bạn đang đúng: ${t.join(" · ")}`:"Trả lời vài câu để game đo trình độ của bạn" }
function qPlan(tier,o){ const l=LS(), ai=B.ai||0, ql=l.qlv||"auto", fixed=LVS.includes(ql), base=fixed?ql:AREA[ai].src, bi=LVS.indexOf(base), acc=accOf(l,base), sl=B.slump||0;
  let lv=base, kinds=KQ[ai][tier], extra=0, note="";
  if(o&&o.combo){ if(!fixed&&bi<2) lv=LVS[bi+1]; kinds=KQ[Math.min(6,ai+1)][tier]; note="Câu hợp lực" }
  else if(!fixed){ const r=Math.random();
    if(sl>=2&&bi>0){ lv=LVS[bi-1]; note="Câu gỡ: dễ hơn một bậc" }
    else if(acc!=null&&acc<.5&&bi>0&&r<.7) lv=LVS[bi-1];
    else if(acc!=null&&acc<.62&&bi>0&&r<.4) lv=LVS[bi-1];
    else if(acc!=null&&acc>=.85&&String(adOf(l)[base]||"").length>=12&&bi<2&&r<.3){ lv=LVS[bi+1]; note="Câu vượt cấp: sát thương ×1.2" } }
  if(!(o&&o.combo)&&(sl>=2||(acc!=null&&acc<.55))){ kinds=KQ[ai].e; extra=4 } if(B.rule==="read") kinds=[["read",1]];
  return {lv,kinds,extra,note,up:LVS.indexOf(lv)>bi&&!(o&&o.combo),base} }
function qFor(key,kind){ let x=null, src="n3"; for(const k of LVS){ const pl=safe(()=>V.pool(k),[])||[]; x=pl.find(y=>y.w===key); if(x){ src=k; break } } if(!x||!x.vi) return null;
  const ds=shuf((V.pool(src)||[]).filter(y=>y.vi&&y.w!==x.w&&y.vi!==x.vi)).slice(0,3); if(ds.length<3) return null; const o=shuf([x].concat(ds));
  const info=`<b class="jp">${H(x.w)}</b>${x.r&&x.r!==x.w?` <span class="jp">（${H(x.r)}）</span>`:""} · ${H(x.vi)}`;
  if(kind==="word") return {kind,label:"Từ tiếng Nhật nào có nghĩa này?",prompt:`<div class="v18-qv">${H(x.vi)}</div>`,opts:o.map(y=>`<span class="jp">${H(y.w)}</span>`),ans:o.indexOf(x),key:x.w,info,say:x.w};
  return {kind:"mean",label:"Chọn nghĩa đúng",prompt:`<div class="v18-qw jp">${H(x.w)}</div>${x.r&&x.r!==x.w?`<div class="v18-qs jp">${H(x.r)}</div>`:""}`,opts:o.map(y=>H(y.vi)),ans:o.indexOf(x),key:x.w,info,say:x.w} }
function ask(tier,cb,o){ const P=qPlan(tier,o); const src=P.lv; const kinds=P.kinds; SN()&&LTSAN.aim("me");
  let q=window.LTHOC?safe(()=>LTHOC.tuy(tier,o),null):null; const TY=!!q; if(!q&&HN()) q=safe(()=>LTHANH.hoi(tier,o),null); if(q){ P.note=""; P.up=false; P.extra=0 } if(!q&&B.seal&&B.seal.length&&!(o&&o.combo)){ q=qFor(B.seal[0].w,Math.random()<.6?"mean":"word"); if(q){ P.note=`Phong ấn 「${B.seal[0].w}」: đúng thì phá, nhanh thì phá 2`; P.up=false } } const rk=B.wrong.filter(k=>k&&!String(k).startsWith("g:")&&!B.redo[k]);
  if(!q&&rk.length&&!(o&&o.combo)&&Math.random()<((B.slump||0)>=1?.6:.15)){ const k=rk[rk.length-1]; q=qFor(k,Math.random()<.5?"mean":"word"); if(q){ B.redo[k]=1; P.note="Linh thú nhắc lại từ bạn vừa sai"; P.redo=1; P.up=false } }
  for(let i=0;i<4&&!q;i++){ q=V.makeQAny(kinds,src); if(q&&q.kind==="order") q=null } if(!q) q=V.makeQ("mean","n5"); if(!q){ cb(true,false,null); return }
  B.q=q; B.qcb=cb; B.qm=P; B.hinted=0; const secs=q.secs||(tier==="h"?18:tier==="m"?15:12)+(q.extra||0)+P.extra;
  const p=$("#ltpanel"); p.innerHTML=`<div class="lt-q"><div class="lt-ql">${H(q.label)} ${q.kt?LTHANH.nhan(q):TY?"":`<span class="lt-tier ${tier}">${TIER[tier]}</span>`}${!q.kt&&!TY&&(src!==P.base||o&&o.combo)?` <span class="lt-tier lv">${src.toUpperCase()}</span>`:""}${P.note?` <span class="lt-qnote">${H(P.note)}</span>`:""}${(B.kz||0)>=30&&q.opts&&q.opts.length>=4&&!(o&&o.combo)?`<button type="button" class="lt-hintb" data-v18="lthint" title="Tốn 30 絆">💡 Nhờ ${H(SPc(cur()).k)} gợi ý</button>`:""}</div>${q.tuy?q.html:`<div class="lt-qp">${String(q.prompt).replace(/data-v18="say"/g,'data-v18="ltqsay"')}</div><div class="lt-qo">${q.opts.map((o,i)=>`<button type="button" data-v18="ltans" data-i="${i}"><kbd>${i+1}</kbd><span>${o}</span></button>`).join("")}</div>`}<div class="lt-timer"><i id="ltbar"></i></div></div>`;
  if(q.tuy) q.gan($("#ltpanel .lt-q"),ok=>{ if(B&&B.q===q) answer(ok?0:1) }); if(q.auto) setTimeout(()=>V.say(q.say),250);
  const t0=performance.now(); QT={t0,secs}; const tick=()=>{ if(!QT) return; const r=(performance.now()-t0)/1000/secs; const bar=$("#ltbar"); if(bar) bar.style.width=Math.max(0,100-r*100)+"%"; if(r>=1){ answer(-1); return } QT.raf=requestAnimationFrame(tick) }; QT.raf=requestAnimationFrame(tick) }
V.act("ltqsay",()=>{ if(B&&B.q) V.say(B.q.say) });
V.act("lthint",b=>{ if(!B||!B.q||!QT||B.hinted||(B.kz||0)<30) return; B.kz-=30; B.hinted=1; const q=B.q; const wr=shuf(q.opts.map((x,i)=>i).filter(i=>i!==q.ans)).slice(0,2); $$("#ltpanel .lt-qo button").forEach((x,j)=>{ if(wr.includes(j)){ x.disabled=true; x.classList.add("lt-off") } }); b.disabled=true; b.textContent=`💡 ${SPc(cur()).k} loại bớt 2 đáp án sai`; SFX.card(); paint() });
V.act("ltans",b=>answer(+b.dataset.i));
function answer(i){ if(!B||!B.q||!QT) return; const used=(performance.now()-QT.t0)/1000/QT.secs; stopTimer(); const q=B.q, ok=i===q.ans, fast=ok&&used<.35&&!B.hinted; const cb=B.qcb, meta=B.qm||{}; B.q=null; B.n++; if(ok){ B.cs=(B.cs||0)+1; B.mxs=Math.max(B.mxs||0,B.cs); if(fast) B.fastN=(B.fastN||0)+1; kiAdd(fast?2:1); if(B.seal&&B.seal.length) B.sealHit=fast?2:1; if(SN()){ const w=String(q.key||""); LTSAN.word("me",w&&!w.startsWith("g:")?w:"正解",fast) } } else B.cs=0;
  $$("#ltpanel .lt-qo button").forEach((x,j)=>{ x.disabled=true; if(j===q.ans) x.classList.add("ok"); else if(j===i) x.classList.add("bad") });
  const wasWeak=!!q.key&&!String(q.key).startsWith("g:")&&safe(()=>!!((V.M().wk||{})[q.key])||(((S.ws||{})[q.key]||{}).x||0)>=1,false); let fixTxt="";
  V.gradeQ(q,ok); if(q.xong) safe(()=>q.xong(ok)); if(HN()) safe(()=>LTHANH.dap(q,ok,fast)); const l=LS(); if(ok&&wasWeak){ l.fx=(l.fx||0)+1; if(l.fx>=FIXN){ l.fx=0; l.lure=Math.min(3,(l.lure||0)+1); fixTxt=`<div class="lt-fix">🎯 Bạn đã sửa được ${FIXN} từ từng sai! Lần gặp linh thú hoang tới sẽ là <b>linh thú hiếm</b> ✦</div>`; SFX.lvl() } else fixTxt=`<div class="lt-fix">🎯 Từ bạn từng sai, giờ đã đúng! (${l.fx}/${FIXN} tới linh thú hiếm)</div>` } if(meta.lv&&!meta.redo) adPush(l,meta.lv,ok); B.slump=ok?0:(B.slump||0)+1; { const h=hearts(cur()); const k0=B.kz||0; B.kz=Math.min(100,k0+(ok?(fast?30:20)*(h>=2?1.25:1):8)); if(B.kz>=100&&k0<100&&!B.kzTold){ B.kzTold=1; setTimeout(()=>safe(()=>toast("絆 đã đầy! Bấm ✨ Hợp lực để cùng linh thú tung đòn ×1.5")),600) } paint() }
  if(ok){ B.ok++; l.stk++; if(l.stk>l.best) l.best=l.stk; SFX.ok(); safe(()=>{ const c=cur(); c.fr=Math.min(255,(c.fr||0)+(fast?2:1)); eggTick(l) }) } else { l.stk=0; SFX.bad(); if(q.key) B.wrong.push(q.key) }
  const box=document.createElement("div"); box.className="lt-qi "+(ok?"ok":"bad"); box.innerHTML=`<b>${ok?(fast?"Đúng và nhanh! Chí mạng ×1.4":"Đúng!"):i<0?"Hết giờ!":"Chưa đúng."}</b> ${q.info||""} ${V.memoBtn(q.key)}${fixTxt}${ok?"":`<button type="button" class="v18-btn2 buy" data-v18="ltnext">Tiếp tục</button>`}`;
  ($("#ltpanel .lt-q")||$("#ltpanel")).appendChild(box); if(q.say&&!q.auto&&ok) safe(()=>V.say(q.say));
  B.after=()=>cb(ok,fast,meta); if(ok) setTimeout(()=>{ if(B&&B.after){ const f=B.after; B.after=null; f() } },950/SPD) }
V.act("ltnext",()=>{ if(B&&B.after){ const f=B.after; B.after=null; f() } });
const prevKey=V.onKey;
V.onKey=function(e){ if(RV&&RV.q&&!RV.done1&&MODAL){ const n=+e.key; if(n>=1&&n<=4){ rvAns(n-1); return true } }
  if(V.UI.scr==="ltb"&&B){ const n=+e.key; if(QT&&n>=1&&n<=9&&B.q&&B.q.tuy){ safe(()=>B.q.phim(n)); return true } if(QT&&n>=1&&n<=4){ answer(n-1); return true } if(QQ&&n>=1&&n<=3){ qqAns(n-1); return true } if(B.pn==="menu"&&!B.busy&&!MODAL&&n>=1&&n<=4&&$(".lt-deck")){ const x=$$(".lt-deck .lt-mvb")[n-1]; if(x&&!x.disabled){ x.click(); return true } } if(B.after&&(e.key==="Enter"||e.key===" ")){ const f=B.after; B.after=null; f(); return true } }
  return typeof prevKey==="function"?prevKey(e):false };

/* ---------- hành động của người chơi ---------- */
V.act("ltmv",b=>{ if(!B||B.busy) return; const ix=+b.dataset.i; const id=ix<0?"butsukaru":cur().mv[ix]; if(!id||!MV[id]) return; const m=MV[id]; const c=cur();
  if(B.ms.tn&&!m.dmg){ msg(`${nm(c)} đang bị chế nhạo: chỉ dùng được chiêu gây sát thương.`); return }
  const cb=B.combo&&m.dmg; if(B.combo&&!m.dmg) return; B.busy=true;
  if(ix<0){ msg(`${nm(c)} chuẩn bị lao vào. Trả lời đúng để ra đòn!`); ask("e",(ok,fast,mt)=>resolve({k:"mv",m:id,ok,fast,nopp:1,up:mt&&mt.up})); return }
  if(m.sp==="firstturn"&&B.ms.n>0){ B.busy=false; msg(`<b class="jp">${m.k}</b> chỉ dùng được ở lượt đầu tiên ra sân.`); return }
  if(ppLeft(c,id)<=0){ msg(`<b class="jp">${m.k}</b> đã hết PP. Trả lời đúng một câu để hồi lại PP (không mất lượt).`); ask("m",ok=>{ if(!B) return; if(ok){ B.pp[c.u+"|"+id]=Math.max(1,Math.ceil(m.pp/2)); msg(`Đã hồi ${Math.ceil(m.pp/2)} PP cho <b class="jp">${m.k}</b>.`); SFX.heal() } else msg("Chưa hồi được PP."); B.busy=false; panel("mv") }); return }
  if(cb){ B.kz=0; B.combo=0; paint(); msg(`${jl("kz")}✨ <b>Hợp lực!</b> Bạn và ${nm(c)} cùng tung <b class="jp">${m.k}</b>（${m.r}）. Trả lời câu khó hơn: đúng thì ×1.5 và chắc chắn trúng!`); ask(upT(tierOf(m)),(ok,fast)=>{ if(ok) safe(()=>{ c.fr=Math.min(255,(c.fr||0)+3) }); resolve({k:"mv",m:id,ok:true,fast:ok&&fast,combo:ok?2:1}) },{combo:1}); return }
  msg(`${nm(c)} chuẩn bị dùng <b class="jp">${m.k}</b>（${m.r}）. Trả lời đúng để ra đòn!`); ask(tierOf(m),(ok,fast,mt)=>{ const h=hearts(c); if(!ok&&m.dmg&&h>=1&&Math.random()<Math.min(.4,.08*h)) return resolve({k:"mv",m:id,ok:true,weak:1}); if(ok&&B&&window.LTHOC&&LTHOC.duNhip(fast)) B.chain=1; resolve({k:"mv",m:id,ok,fast,up:mt&&mt.up}) },{act:"mv",id}) });
V.act("ltcatch",b=>{ if(!B||B.busy||B.kind==="guard"||B.nc) return; const c=b.dataset.c; if(!(B.bag[c]>0)) return; B.busy=true; msg(`Chuẩn bị ném <b class="jp">${ITEM[c].k}</b>. Trả lời đúng để ném trúng!`); ask("m",ok=>resolve({k:"catch",c,ok}),{act:"bat"}) });
V.act("ltsw",b=>{ if(B&&B.pn==="pivot"&&B.pivRes){ const i=+b.dataset.i; if(i>=0&&(!B.team[i]||B.team[i].hp<=0||i===B.me)) return; const r=B.pivRes; B.pivRes=null; r(i); return }
  if(!B||(B.busy&&B.pn!=="force")) return; const i=+b.dataset.i; if(!B.team[i]||B.team[i].hp<=0) return;
  if(B.pn==="force"){ swapIn(i); B.busy=true; panel("wait"); msg(`${nm(cur())}, ra trận!`); (async()=>{ await appear(); if(!B) return; paint(); if(!SN()) await wait(450); await entry("me"); if(B) nextTurn() })(); return }
  B.busy=true; resolve({k:"sw",i}) });
V.act("ltuse",b=>{ if(!B||B.busy) return; B.busy=true; resolve({k:"it",it:B.it,i:+b.dataset.i}) });
V.act("ltflee",()=>{ if(!B||B.busy||B.kind!=="wild") return; msg("Đã rút lui an toàn."); SFX.card(); const back=B.back; B=null; save(); setTimeout(()=>V.show(back||"lt"),500) });

function spdOf(c,s){ const ab=abOf(c), w=B.wx&&B.wx.k; return stat(c).spd*(c.it==="hane"?1.2:1)*(B&&B.buff&&B.buff.s&&s===B.ms?1+.15*B.buff.s:1)*stg(s.stg.spd)*(s.st==="stun"?.5:1)*((ab==="boinhanh"&&w==="rain")||(ab==="dieplu"&&w==="sun")||(ab==="luotcat"&&w==="sand")?2:1) }
function swapIn(i){ const o=cur(); if(o){ o._st={st:B.ms.st,sn:B.ms.sn,tx:B.ms.tx}; if(abOf(o)==="taisinh"&&o.hp>0) o.hp=Math.min(mx(o),o.hp+Math.floor(mx(o)/3)) } B.me=i; B.ms=side(); const n=cur(); if(n._st){ B.ms.st=n._st.st; B.ms.sn=n._st.sn; B.ms.tx=n._st.tx } }
async function setWx(k,n){ if(!B) return; B.wx=k?{k,n:n||5}:null; safe(()=>SN()?LTSAN.weather(k):window.LTFX&&LTFX.weather&&LTFX.weather(k)); paintWx(); if(k){ msg(`${jl(k)}Trời chuyển: <b class="jp">${X.WX[k].k}</b>（${X.WX[k].r}）${X.WX[k].n}.`); await wait(750) } }
function paintWx(){ const e=$("#ltwx"); if(!e) return; const w=B&&B.wx; e.innerHTML=w?`<b class="jp">${X.WX[w.k].k}</b> ${X.WX[w.k].n} · ${w.n>50?"suốt trận":w.n+" lượt"}`:""; e.hidden=!w }
async function entry(who){ if(!B) return; const c=MON(who); if(!c||c.hp<=0) return; const ab=abOf(c); const tag=()=>`<span class="lt-abm">[<b class="jp">${X.ABIL[ab].k}</b> ${H(X.ABIL[ab].n)}]</span> `;
  if(ab==="dedoa"){ msg(tag()+`${nm(c)} làm đối thủ chùn tay.`); await wait(500); await boost(opp(who),"atk",-1,who) }
  else if(ab==="goimua"&&!(B.wx&&B.wx.k==="rain")){ msg(tag()); await setWx("rain",5) }
  else if(ab==="goinang"&&!(B.wx&&B.wx.k==="sun")){ msg(tag()); await setWx("sun",5) } }
async function boost(vw,st,d,src){ const s=SD(vw), c=MON(vw); if(!c||c.hp<=0) return false;
  if(d<0&&src&&src!==vw&&Math.random()<prof(c).res/2){ msg(`${jl("resist")}<b class="jp">抵抗</b> ${X.STN[st]} của ${nm(c)} không bị hạ.`); await wait(500); return false }
  if(d<0&&src&&src!==vw&&abOf(c)==="thantrong"){ msg(`<span class="lt-abm">[<b class="jp">${X.ABIL.thantrong.k}</b>]</span> Chỉ số của ${nm(c)} không bị hạ.`); await wait(500); return false }
  const v0=s.stg[st]||0, v1=clamp(v0+d,st==="crit"?0:-6,st==="crit"?3:6); if(v1===v0){ msg(`${X.STN[st]} của ${nm(c)} không ${d>0?"tăng":"giảm"} thêm được nữa.`); await wait(450); return false }
  s.stg[st]=v1; safe(()=>(SN()||window.LTFX)&&(SN()||LTFX).eff(d>0?(st==="def"||st==="sd"?"defUp":st==="spd"?"spdUp":"atkUp"):"atkDn",d>0?vw:opp(vw)));
  msg(`<span class="jp lt-jl">${X.STJ[st]||""}${X.JP[d>0?(Math.abs(d)>1?"up2":"up"):(Math.abs(d)>1?"dn2":"dn")]||""}</span> ${X.STN[st]} của ${nm(c)} ${d>0?"tăng":"giảm"}${Math.abs(d)>1?" mạnh":""}!`); paint(); await wait(620); return true }
async function inflict(k,vw,quiet){ const s=SD(vw), c=MON(vw); if(!c||c.hp<=0) return false; const T=SPc(c).t, ab=abOf(c); const no=async t=>{ if(!quiet){ msg(t||`${jl("fail")}Không có tác dụng với ${nm(c)}.`); await wait(500) } return false };
  const resist=async()=>{ if(Math.random()<prof(c).res){ msg(`${jl("resist")}<b class="jp">抵抗</b> ${nm(c)} gồng mình chống lại được!`); await wait(600); return true } return false };
  if(k==="flinch"){ if(Math.random()<prof(c).res) return false; s.fl=1; return true }
  if(k==="confuse"){ if(s.cf) return no(`${nm(c)} đang lú lẫn sẵn rồi.`); if(await resist()) return false; s.cf=ri(2,5); FXE("confuse",opp(vw)); msg(`${jl("confuse")}${nm(c)} bị lú lẫn!`); paint(); await wait(650); return true }
  if(s.st) return no(`${nm(c)} đang có trạng thái khác rồi.`);
  if((k==="burn"&&T.includes("fire"))||(k==="stun"&&T.includes("elec"))||(k==="freeze"&&T.includes("ice"))||((k==="poison"||k==="toxic")&&(T.includes("poison")||T.includes("steel")))) return no();
  if((k==="sleep"&&ab==="matngu")||((k==="poison"||k==="toxic")&&ab==="miendoc")||(k==="stun"&&ab==="deodai")||(k==="freeze"&&B.wx&&B.wx.k==="sun")) return no(`<span class="lt-abm">[<b class="jp">${ab&&X.ABIL[ab]?X.ABIL[ab].k:"晴れ"}</b>]</span> ${nm(c)} không bị ảnh hưởng.`);
  if(await resist()) return false;
  s.st=k; s.sn=k==="sleep"?ri(1,3):0; s.tx=0; FXE(k==="toxic"?"poison":k,opp(vw));
  msg(`${jl(k)}${nm(c)} ${({burn:"bị bỏng",stun:"bị tê liệt",sleep:"ngủ thiếp đi… zZ",poison:"trúng độc",toxic:"trúng độc nặng",freeze:"bị đóng băng"})[k]}!`); paint(); await wait(650); return true }
async function resolve(act){ panel("wait"); const fm=MV[B.intent]||MV.butsukaru; let first=true;
  if(act.k==="mv"){ const m=MV[act.m]; const pa=m.pri||0, pb=fm.pri||0; first=pa!==pb?pa>pb:spdOf(cur(),B.ms)>=spdOf(foe(),B.fs) }
  B.ms.fl=0; B.fs.fl=0; B.ms.prot=0; B.fs.prot=0; B.ms.tk=null; B.fs.tk=null; B.acted={}; B.skip=HN()&&LTHANH.vo()?"foe":null; if(B.sealHit){ const n=B.sealHit; B.sealHit=0; await sealBreak(n); if(!B) return }
  const mine=async()=>{ if(act.k==="sw"){ msg(`Về đi ${nm(cur())}!`); await leave(); swapIn(act.i); msg(`${nm(cur())}, ra trận!`); await appear(); if(!B) return; paint(); if(!SN()) await wait(550); await entry("me"); return }
    if(act.k==="it") return useItem(act.it,act.i);
    if(act.k==="catch") return doCatch(act.c,act.ok);
    return useMove("me",act.m,act) };
  let cl=null; const theirs=async()=>{ if(foe().hp<=0||cur().hp<=0) return; return useMove("foe",B.intent,cl===false?{ok:true,cl:1.2,na:1}:{ok:true}) };
  let ord=first?[["me",mine],["foe",theirs]]:[["foe",theirs],["me",mine]]; const am=act.k==="mv"&&MV[act.m]; const cold=s=>["sleep","freeze"].includes(s.st)||s.fl||s.cf||s.chg;
  /* 対決: hai chiêu đâm vào nhau */
  if(am&&act.ok&&!act.auto&&!act.combo&&!act.weak&&am.dmg&&fm.dmg&&am.p>1&&fm.p>1&&B.intent!=="__rest"&&am.sp!=="charge"&&fm.sp!=="charge"&&B.turn-(B.lc||0)>2&&Math.random()<.2&&!cold(B.ms)&&!cold(B.fs)&&effOf(am,cur(),foe())>0&&effOf(fm,foe(),cur())>0&&String(LS().ne||"1")!=="0"){ B.lc=B.turn; cl=await clashSeq(am,fm); if(!B) return; if(cl){ act.cl=1.4; act.na=1; ord=[["me",mine]] } else ord=[["foe",theirs]] }
  for(const [w,step] of ord){ if(!B) return; if(B.skip===w){ B.skip=null; continue } B.acted[w]=1; const r=await step(); if(r==="caught"||r==="gone"||!B) return; if(await faints()) return; if(isBoss()&&!B.awk&&foe().hp>0&&foe().hp<=mx(foe())*.55){ await awakenBoss(); if(!B) return } }
  await endTurn() }
async function faints(){ if(!B) return true; if(B.hn&&cur().hp<=0) await LTHANH.hoiSinh(cur()); if(!B) return true; const f=foe(), c=cur();
  if(f.hp<=0){ B.seal=null; msg(`${nm(f)} đã kiệt sức!`); await faintFx("foe"); if(!B) return true; await wait(500); await giveXP(f); if(!B) return true;
    if(B.fi<B.foes.length-1){ B.fi++; B.fs=side(); B.ms.seed=0; B.ms.bind=0; seen(foe()); if(!SN()) paint(); msg(`${B.kind==="guard"?H(B.boss.n)+" gọi ra":"Tiếp theo:"} ${nm(foe())} Lv ${foe().lv}!`); await appearFoe(); if(!B) return true; paint(); if(!SN()) await wait(800); await entry("foe"); if(!B) return true; if(c.hp<=0) return forceSwitch(); nextTurn(); return true }
    if(SN()&&c.hp>0){ LTSAN.cheer("me"); await wait(950); if(!B) return true } finish("win"); return true }
  if(c.hp<=0){ B.koN=(B.koN||0)+1; await faintFx("me"); msg(`${nm(c)} đã kiệt sức…`); await wait(600); return forceSwitch() }
  return false }
function forceSwitch(){ if(B.team.some(x=>x.hp>0)){ B.busy=false; panel("force"); return true } finish("lose"); return true }
async function endTurn(){ if(!B) return; const chip=async(who,d,txt,cls)=>{ const c=MON(who); d=Math.max(1,Math.round(d)); c.hp=Math.max(0,c.hp-d); popNum(who,"-"+d,cls||"burn"); msg(txt.replace("{d}",d)); paint(); await wait(520) };
  for(const who of ["me","foe"]){ const s=SD(who), c=MON(who); if(!c||c.hp<=0) continue; const o=MON(opp(who)), ab=abOf(c), T=SPc(c).t; s.n++;
    if(s.air>0){ s.air--; if(!s.air){ msg(`${nm(c)} đáp xuống đất.`); paint(); await wait(380) } }
    if(s.tn>0){ s.tn--; if(!s.tn){ msg(`${nm(c)} đã hết bị chế nhạo.`); paint(); await wait(380) } }
    if(who==="me"&&s.st&&hearts(c)>=4&&Math.random()<.2){ s.st=""; s.sn=0; s.tx=0; msg(`${nm(c)} lắc mình thoát khỏi trạng thái xấu để bạn khỏi lo!`); paint(); await wait(550) }
    if(s.st==="burn"){ FXE("burn",opp(who)); await chip(who,mx(c)/16,`${nm(c)} bị bỏng, mất {d} máu.`) }
    else if(s.st==="poison"){ FXE("poison",opp(who)); await chip(who,mx(c)/8,`${nm(c)} bị độc, mất {d} máu.`) }
    else if(s.st==="toxic"){ s.tx=Math.min(15,(s.tx||0)+1); FXE("poison",opp(who)); await chip(who,mx(c)*s.tx/16,`Độc ngấm sâu hơn: ${nm(c)} mất {d} máu.`) }
    if(c.hp>0&&s.seed&&o&&o.hp>0){ const d=Math.max(1,Math.round(mx(c)/8)); safe(()=>(SN()||window.LTFX)&&(SN()||LTFX).drain(opp(who))); await chip(who,d,`Hạt tầm gửi hút {d} máu của ${nm(c)}.`); o.hp=Math.min(mx(o),o.hp+d); popNum(opp(who),"+"+d,"heal"); paint() }
    if(c.hp>0&&s.bind>0){ s.bind--; await chip(who,mx(c)/8,`${nm(c)} bị siết chặt, mất {d} máu.`); if(!s.bind){ msg(`${nm(c)} đã thoát ra.`); await wait(350) } }
    if(c.hp>0&&B.wx&&B.wx.k==="sand"&&!T.some(t=>["earth","rock","steel"].includes(t))) await chip(who,mx(c)/16,`Bão cát quất vào ${nm(c)}: mất {d} máu.`);
    if(c.hp>0&&c.hp<mx(c)&&(s.ring||c.it==="juzu"||(ab==="hungmua"&&B.wx&&B.wx.k==="rain"))){ const h=Math.max(1,Math.round(mx(c)/16)); c.hp=Math.min(mx(c),c.hp+h); popNum(who,"+"+h,"heal"); paint(); await wait(300) }
    if(c.hp>0&&ab==="tangtoc"&&s.stg.spd<6){ s.stg.spd++; paint() } }
  if(B.wx){ B.wx.n--; if(B.wx.n<=0){ msg(`${jl("wxend")}Thời tiết trở lại bình thường.`); await setWx(null); await wait(500) } else paintWx() }
  if(B.hn){ await LTHANH.cuoiLuot(); if(!B) return } if(await faints()) return; nextTurn() }

/* ---------- ra đòn ---------- */
async function useMove(who,id,o){ const m=MV[id]||MV.butsukaru; const U=MON(who), Tg=MON(opp(who)), us=SD(who), ts=SD(opp(who)), tw=opp(who), mine=who==="me";
  if(id==="__rest"){ us.rest=0; msg(`${jl("rest")}${nm(U)} đang lấy lại sức.`); await wait(700); return }
  if(mine&&!o.ok&&!o.auto){ msg(`${jl("miss")}${nm(U)} dùng <b class="jp">${m.k}</b> nhưng trượt mất!`); B.chain=0; await missFx("me"); us.chg=null; return }
  if(us.st==="sleep"){ if(mine){ us.st=""; us.sn=0; msg(`${jl("wake")}Trả lời đúng đã đánh thức ${nm(U)}!`); paint(); await wait(500) } else { us.sn--; if(us.sn<0){ us.st=""; msg(`${jl("wake")}${nm(U)} đã tỉnh dậy!`); paint(); await wait(450) } else { msg(`${nm(U)} đang ngủ say… zZ`); await wait(700); return } } }
  if(us.st==="freeze"){ if(m.t==="fire"||(mine?(o.fast||Math.random()<.5):Math.random()<.2)){ us.st=""; msg(`${jl("thaw")}${nm(U)} đã tan băng!`); paint(); await wait(450) } else { msg(`${nm(U)} bị đóng băng, không cử động được!${mine?" (Trả lời nhanh thì chắc chắn tan băng.)":""}`); await wait(750); us.chg=null; return } }
  if(us.fl){ us.fl=0; msg(`${jl("flinch")}${nm(U)} chùn bước, không ra đòn được!`); await wait(700); us.chg=null; return }
  if(us.st==="stun"&&!(mine&&o.fast)&&Math.random()<.25){ msg(`${nm(U)} bị tê, không cử động được!`); FXE("stun",tw); await wait(700); us.chg=null; return }
  if(us.cf>0){ us.cf--; if(!us.cf){ msg(`${nm(U)} đã hết lú lẫn.`); paint(); await wait(400) } else if(!(mine&&o.fast)&&Math.random()<.33){ const a=stat(U); const d=Math.max(1,Math.round(((2*U.lv/5+2)*40*a.atk/Math.max(1,a.def))/50+2)); U.hp=Math.max(0,U.hp-d); msg(`${nm(U)} lú lẫn tự đánh trúng mình!`); await hitFx(who,1,false); popNum(who,"-"+d,""); paint(); await wait(600); us.chg=null; return } }
  if(us.tn&&!m.dmg){ msg(`${jl("taunt")}${nm(U)} đang bị chế nhạo, không dùng được <b class="jp">${m.k}</b>!`); await wait(700); us.chg=null; return }
  if(mine&&!o.auto&&!o.nopp){ const k=U.u+"|"+id; B.pp[k]=ppLeft(U,id)-1 }
  if(m.sp==="charge"&&!us.chg&&!(id==="nikkou"&&B.wx&&B.wx.k==="sun")){ us.chg=id; msg(`${jl("charge")}${nm(U)} đang tích lực cho <b class="jp">${m.k}</b>!`); safe(()=>(SN()||window.LTFX)&&(SN()||LTFX).move(who,{id:"",t:m.t,p:0,e:"",an:"charge"})); await wait(800); return }
  us.chg=null; const selfT=!m.dmg&&!m.st&&!(m.sg||[]).some(g=>g[0]==="t")&&!["seed","bind","haze","taunt","roar"].includes(m.sp)||m.sp==="haze";
  const sig=SIG.has(id)||(mine&&o.combo===2); msg(`${mine&&o.combo===2?`<b class="jp lt-jl">合わせ技！</b> `:""}${mine&&o.weak?`${jl("tryhard")}Bạn trả lời chưa đúng, nhưng ${nm(U)} vẫn gắng ra đòn vì bạn (sức ½)! `:""}${nm(U)} dùng <b class="jp">${m.k}</b>（${m.r}）— ${H(m.vi)}!`);
  if(!selfT&&ts.prot){ await wait(400); msg(`${jl("blocked")}${nm(Tg)} đã tự bảo vệ, đòn không trúng!`); safe(()=>(SN()||window.LTFX)&&(SN()||LTFX).move(tw,{id:"",t:"none",p:0,e:"",an:"shield"})); await wait(700); return }
  const sure=mine&&(o.fast||o.combo===2)||o.na;
  /* 回避: người chơi trả lời nhanh để né đòn của đối thủ */
  let dz=null; B.dm=mine?null:(o.cl||null); const airT=ts.air&&m.ct; if(!mine&&!o.cl&&m.dmg&&!selfT&&effOf(m,U,Tg)>0&&dodgeOn()){ dz=await dodgeAsk(m,U); if(!B) return "gone"; if(dz.ok&&B.seal&&B.seal.length){ await sealBreak(1); if(!B) return "gone" }
    if(dz.fast){ B.pfN=(B.pfN||0)+1; msg(`<b class="jp">見切り！</b> ${nm(Tg)} né gọn <b class="jp">${m.k}</b>!`); const g=SN(); if(g){ setTimeout(()=>B&&LTSAN.on()&&LTSAN.dodge("me",true),(sig?2650:620)/SPD); await (sig?ultFx(who,m,{ev:1}):atkFx(who,m,{ev:1})) } else await dodgeFx("me"); if(!B) return "gone"; await wait(260); if(B.ward) await counterHit(); return }
    B.dm=dz.ok?.45:1; if(dz.ok&&SN()) LTSAN.guard("me",SPc(Tg).t[0],3200) }
  if(!selfT&&m.acc){ let a=m.acc*stgA(clamp((us.stg.acc||0)-(ts.stg.eva||0),-6,6)); if(mine) a=sure?100:a+(100-a)/2; if(Math.random()*100>=a){ if(Math.random()<prof(U).acc){ B.accTxt=1 } else { msg(`${jl("miss")}Đòn của ${nm(U)} trượt mất!`); if(SN()&&m.dmg){ await atkFx(who,m,{ev:1}); LTSAN.num(tw,"Trượt","miss"); await wait(420) } else { await wait(300); await missFx(who) } return } } }
  if(!selfT&&m.dmg&&!sure){ const dg=dodgeP(U,Tg); if(dg>0&&Math.random()<dg){ await wait(250); msg(`${jl("dodge")}${nm(Tg)} nhanh nhẹn né được đòn! <small class="muted">(回避 ${pct(dg)}${mine?" · trả lời nhanh để chắc chắn trúng":""})</small>`); if(SN()){ await atkFx(who,m,{ev:1}); LTSAN.num(tw,"Né!","miss"); await wait(420) } else await dodgeFx(tw); B.accTxt=0; return } }
  if(m.sp==="counter"){ const tk=us.tk; if(!tk||!tk.d||(m.ctr!=="a"&&tk.c!==m.ctr)){ await wait(300); msg(`${jl("fail")}Nhưng chẳng có đòn ${m.ctr==="p"?"Vật lý ":m.ctr==="s"?"Đặc biệt ":""}nào để phản lại!`); await wait(700); return } }
  const eff=effOf(m,U,Tg);
  if(m.dmg&&eff===0){ if(sig) await ultFx(who,m); else await atkFx(who,m); const ab=abOf(Tg); msg(`${jl("none")}Không có tác dụng với ${nm(Tg)}.`);
    if(ab==="hutnuoc"||ab==="hutdien"){ const h=Math.round(mx(Tg)/4); Tg.hp=Math.min(mx(Tg),Tg.hp+h); popNum(tw,"+"+h,"heal"); paint() } await wait(650);
    if(ab==="batlua") await boost(tw,"sa",1); if(ab==="anco") await boost(tw,"atk",1); return }
  const fxo={lv:mine?mmLv(U,id):0,dive:!!(us.air&&m.ct)}; if(o.na){} else if(sig) await ultFx(who,m,fxo); else await atkFx(who,m,fxo); if(!B) return "gone";
  if(mine&&o.ok&&!o.auto&&!o.weak) mmUp(U,id);
  if(m.dmg){ const hits=m.hits?[2,2,2,3,3,3,4,5][ri(0,7)]:1; let total=0, done=0, tmv=1, anyCrit=false, anyP=0, anyB=0; B.pw=mine?(o.combo===2?1.5:1)*(o.weak?.5:1)*(o.up?1.2:1)*(o.cl||1)*(us.air?1.2:1)*(1+.05*mmLv(U,id)+(mine&&window.LTHOC&&LTHOC.biet(id)?.1:0))*(B.rule==="read"?1.15:1)*(B.rule==="fast"&&o.fast?1.25:1)*(o.fast&&B.buff.q?1+.18*B.buff.q:1):us.air?1.15:1; const fdk=(!mine&&B.dm!=null?B.dm*(dz?1.2:1):1)*(airT?.6:1)*(mine&&B.seal&&B.seal.length?.35:1)*(mine&&B.brk?1.3:1);
    for(let h=0;h<hits&&Tg.hp>0&&U.hp>0;h++){ const cst=Math.min(3,(us.stg.crit||0)+(m.cr||0)+(abOf(U)==="sieumay"?1:0)); let crit=(mine&&!!o.fast&&h===0)||Math.random()<[1/24,1/8,1/2,1][cst]+prof(U).crit+(mine?.08*(B.buff.c||0):0); const fixd=m.sp==="counter"||m.sp==="level"||m.sp==="half"; B.pierce=!fixd&&Math.random()<prof(U).pierce; if(abOf(Tg)==="vocung"||m.sp==="counter"||m.sp==="level"||m.sp==="half") crit=false;
      const r=dmg(U,Tg,us,ts,m,crit,who); let d=r.d; tmv=r.tm; if(fdk!==1) d=Math.max(1,Math.round(d*fdk)); if(mine&&r.tm>1&&h===0) B.supN=(B.supN||0)+1; if(ts.sh){ d=Math.max(1,Math.round(d/2)); ts.sh=0 } if(B.pierce) anyP=1; else if(!fixd&&Math.random()<prof(Tg).block){ d=Math.max(1,Math.round(d*.6)); anyB=1 } B.pierce=false;
      if(d>=Tg.hp&&Tg.it==="tasuki"&&Tg.hp>mx(Tg)/2&&!(B.tsk||(B.tsk={}))[Tg.u]){ B.tsk[Tg.u]=1; d=Tg.hp-1; setTimeout(()=>safe(()=>toast(`襷 Dải chéo vai: ${SPc(Tg).k} trụ lại 1 máu!`)),300) }
      if(d>=Tg.hp&&Tg.hp===mx(Tg)&&abOf(Tg)==="kiendinh"&&mx(Tg)>1){ d=Tg.hp-1; setTimeout(()=>safe(()=>toast(`${SPc(Tg).k}: 頑丈 Kiên định, trụ lại với 1 máu!`)),300) }
      else if(d>=Tg.hp&&Tg.hp>1&&!(B.endU&&B.endU[Tg.u])&&Math.random()<prof(Tg).endure){ d=Tg.hp-1; B.endU=B.endU||{}; B.endU[Tg.u]=1; setTimeout(()=>safe(()=>toast(`${SPc(Tg).k}: 踏ん張り Gồng trụ lại với 1 máu! ふんばった！`)),300) }
      else if(d>=Tg.hp&&!mine&&hearts(Tg)>=2&&Tg.hp>1&&Math.random()<.04*hearts(Tg)){ d=Tg.hp-1; setTimeout(()=>safe(()=>toast(`${SPc(Tg).k} gắng trụ lại vì bạn! もちこたえた！`)),300) }
      const dc=d; if(B.hn) d=LTHANH.chan(Tg,d,mine); void dc; Tg.hp=Math.max(0,Tg.hp-d); total+=d; done++; anyCrit=anyCrit||crit; if(h>0){ await wait(120); if(SN()&&h<4) LTSAN.flash("#ffffff",.12,90) } const hp=hitFx(tw,r.tm,crit,{block:anyB||(dz&&dz.ok)}); popNum(tw,"-"+d,crit?"crit":r.tm>1?"sup":""); paint(); await hp; if(!B) return "gone"; if(B.hn){ await LTHANH.sau(who,U,Tg,d,r.tm); if(!B) return "gone" } }
    B.pw=1; if(total>0) ts.tk={d:total,c:m.c};
    let t=tmv>1?` ${jl("sup")}Hiệu quả tuyệt vời!`:tmv<1?` ${jl("weak")}Không hiệu quả lắm…`:""; if(anyCrit) t=` ${jl("crit")}Chí mạng!`+t; if(anyP) t+=` <b class="lt-pp1">貫通 Xuyên giáp!</b>`; if(anyB) t+=` <b class="lt-pp2">受け流し ${H(SPc(Tg).k)} chặn bớt đòn!</b>`; if(B.accTxt){ t+=` <b class="lt-pp1">命中 Nhờ chính xác cao, đòn vẫn trúng!</b>`; B.accTxt=0 } if(hits>1) t+=` Trúng ${done} lần!`; if(dz&&dz.ok) t+=` <b class="lt-pp2">Đỡ được hơn nửa!</b>`; if(t) msg(`<b class="jp">${m.k}</b> trúng ${nm(Tg)}.${t}`); B.dm=null;
    if(mine&&total&&B.buff.l&&U.hp>0&&U.hp<mx(U)){ const hh=Math.max(1,Math.round(total*.1*B.buff.l)); U.hp=Math.min(mx(U),U.hp+hh); popNum(who,"+"+hh,"heal"); paint() }
    if(m.drain&&total){ safe(()=>(SN()||window.LTFX)&&(SN()||LTFX).drain(who)); const hh=Math.max(1,Math.round(total*m.drain)); U.hp=Math.min(mx(U),U.hp+hh); popNum(who,"+"+hh,"heal"); paint() }
    await wait(tmv!==1||anyCrit?700:440);
    if(m.rc&&total&&U.hp>0){ const d=Math.max(1,Math.round(total*m.rc)); U.hp=Math.max(0,U.hp-d); popNum(who,"-"+d,"burn"); msg(`${nm(U)} bị phản đòn, mất ${d} máu.`); paint(); await wait(500) }
    if(m.ct&&U.hp>0&&total){ const ab=abOf(Tg); const tag=a=>`<span class="lt-abm">[<b class="jp">${X.ABIL[a].k}</b>]</span> `;
      if(ab==="dagai"){ const d=Math.max(1,Math.round(mx(U)/8)); U.hp=Math.max(0,U.hp-d); popNum(who,"-"+d,"burn"); msg(tag(ab)+`${nm(U)} bị da gai cứa, mất ${d} máu.`); paint(); await wait(500) }
      else if(!us.st&&Math.random()<.3&&(ab==="thanlua"||ab==="tinhdien"||ab==="gaidoc")){ msg(tag(ab)); await inflict({thanlua:"burn",tinhdien:"stun",gaidoc:"poison"}[ab],who,true) } }
    if(m.sp==="bind"&&Tg.hp>0&&!ts.bind){ ts.bind=ri(4,5); msg(`${nm(Tg)} bị siết chặt!`); paint(); await wait(450) }
    if(mine&&B.chain&&!o.auto&&Tg.hp>0&&U.hp>0){ await chainQ(m); if(!B) return "gone" } if(dz&&dz.ok&&B.ward&&Tg.hp>0){ await counterHit(); if(!B) return "gone" } if(m.sp==="recharge") us.rest=1; if(m.sp==="rage"&&U.hp>0) await inflict("confuse",who,true) }
  else { /* chiêu trạng thái */
    if(m.sp==="protect"){ if(us.pc&&Math.random()<.67){ us.pc=0; msg(`${jl("fail")}Bảo vệ liên tiếp không thành!`); await wait(600); return } us.prot=1; us.pc=1; msg(`${jl("prot")}${nm(U)} vào thế bảo vệ.`); await wait(600); return }
    if(m.sp==="shield"){ us.sh=1; msg(`${nm(U)} dựng thế phòng thủ: đòn tới chỉ còn một nửa.`); paint(); await wait(600) }
    if(m.heal){ let k=m.heal; if(m.sp==="wheal"&&B.wx) k=B.wx.k==="sun"?.67:.25; const h=Math.round(mx(U)*k); U.hp=Math.min(mx(U),U.hp+h); if(m.sp==="cure"){ us.st=""; us.sn=0; us.cf=0 } popNum(who,"+"+h,"heal"); SFX.heal(); msg(`${nm(U)} hồi ${h} máu${m.sp==="cure"?" và hết mọi trạng thái xấu":""}.`); paint(); await wait(600) }
    if(m.wx) await setWx(m.wx,5);
    if(m.sp==="seed"){ if(SPc(Tg).t.includes("plant")||ts.seed){ msg(`${jl("fail")}Không gieo được hạt lên ${nm(Tg)}.`) } else { ts.seed=1; msg(`Hạt tầm gửi bám vào ${nm(Tg)}!`) } paint(); await wait(600) }
    if(m.sp==="haze"){ [us,ts].forEach(s=>Object.keys(s.stg).forEach(k=>s.stg[k]=0)); msg("Mọi thay đổi chỉ số đã bị xoá."); paint(); await wait(600) }
    if(m.sp==="focus") await boost(who,"crit",2); if(m.sp==="air"){ us.air=2; msg(`${nm(U)} bay vút lên cao!`); paint(); await wait(450) }
    if(m.sp==="ring"){ us.ring=1; msg(`${nm(U)} bén rễ, mỗi lượt sẽ hồi máu.`); paint(); await wait(600) }
    if(m.sp==="taunt"){ if(ts.tn){ msg(`${jl("fail")}${nm(Tg)} đang bị chế nhạo sẵn rồi.`) } else { ts.tn=4; FXE("atkDn",who); msg(`${jl("taunt")}${nm(Tg)} nổi cáu vì bị chế nhạo! 3 lượt tới chỉ dùng được chiêu gây sát thương.`) } paint(); await wait(700) }
    if(m.sp==="roar"){ const r=await blowAway(tw,false); if(r==="gone") return "gone" } }
  us.pc=m.sp==="protect"?us.pc:0;
  /* hiệu ứng kèm theo */
  const lucky=abOf(U)==="thienan"?2:1;
  if(m.st&&(m.dmg?Tg.hp>0:true)&&Math.random()<m.st.x*(m.dmg?lucky:1)) await inflict(m.st.k,tw,m.dmg);
  for(const g of (m.sg||[])){ const vw=g[0]==="u"?who:tw; if(MON(vw).hp>0&&Math.random()<g[3]*(m.dmg&&g[0]==="t"?lucky:1)) await boost(vw,g[1],g[2],who) }
  if(!B) return "gone";
  if(m.sp==="dragtail"&&MON(tw)&&MON(tw).hp>0&&MON(who).hp>0) await blowAway(tw,true);
  if(m.sp==="uturn"&&MON(who)&&MON(who).hp>0) await pivot(who) }
/* v24: đổi chỗ sau đòn (とんぼ返り, 一撃離脱, 引き潮) */
async function pivot(who){ if(!B) return;
  if(who==="me"){ if(!B.team.some((x,i)=>x.hp>0&&i!==B.me)) return; await wait(300); msg(`${jl("pivot")}${nm(cur())} quay về! Chọn linh thú vào thay.`);
    const i=await new Promise(res=>{ B.pivRes=res; panel("pivot") }); if(!B) return; panel("wait"); if(i<0){ msg(`${nm(cur())} ở lại sân.`); await wait(400); return }
    await leave(); swapIn(i); msg(`${nm(cur())}, ra trận!`); await appear(); if(!B) return; paint(); if(!SN()) await wait(550); await entry("me"); return }
  const j=B.foes.findIndex((x,k)=>k>B.fi&&x.hp>0); if(j<0) return; await swapFoe(j,`${jl("pivot")}${nm(foe())} quay về!`) }
async function swapFoe(j,txt){ const o=foe(); o._st={st:B.fs.st,sn:B.fs.sn,tx:B.fs.tx}; const e=el("foe");
  msg(txt); if(SN()) await LTSAN.leave("foe"); else if(e) await e.animate([{transform:"none",opacity:1},{transform:"translateX(40%) scale(.6)",opacity:0}],{duration:320,fill:"forwards"}).finished.catch(()=>{});
  const t=B.foes[B.fi]; B.foes[B.fi]=B.foes[j]; B.foes[j]=t; B.fs=side(); const n=foe(); if(n._st){ B.fs.st=n._st.st; B.fs.sn=n._st.sn; B.fs.tx=n._st.tx; delete n._st }
  seen(n); if(!SN()) paint(); msg(`${B.boss?H(B.boss.n)+" đưa ra":"Ra sân:"} ${nm(n)} Lv ${n.lv}!`); await appearFoe(); if(!B) return; paint(); if(!SN()) await wait(700); await entry("foe") }
/* v24: thổi bay / hất văng (突風, 雄叫び, 投げ飛ばす) */
async function blowAway(vw,hit){ if(!B) return; const c=MON(vw); if(!c||c.hp<=0) return; const e=el(vw);
  const fly=async()=>{ SFX.card(); if(SN()) await LTSAN.blow(vw); else if(e) await e.animate([{transform:"none",opacity:1},{transform:`translate(${vw==="foe"?70:-70}%,-45%) rotate(${vw==="foe"?50:-50}deg) scale(.35)`,opacity:0}],{duration:560,easing:"ease-in",fill:"forwards"}).finished.catch(()=>{}) };
  const no=async()=>{ if(!hit){ msg(`${jl("fail")}${nm(c)} bám trụ, không bị thổi bay.`); await wait(650) } };
  if(vw==="foe"){
    if(B.kind==="wild"&&!hit){ await fly(); msg(`${jl("blown")}${nm(c)} bị thổi bay đi mất! Trận đấu kết thúc.`); await wait(1000); const back=B.back; B=null; stopTimer(); save(); V.show(back||"lt"); return "gone" }
    if(B.kind!=="guard") return no();
    const js=B.foes.map((x,k)=>k>B.fi&&x.hp>0?k:-1).filter(k=>k>=0); if(!js.length) return no();
    if(!B.acted.foe) B.skip="foe"; await fly(); await swapFoe(pick(js),`${jl("blown")}${nm(c)} bị hất văng khỏi sân!`); return }
  const is=B.team.map((x,k)=>x.hp>0&&k!==B.me?k:-1).filter(k=>k>=0); if(!is.length) return no();
  if(!B.acted.me) B.skip="me"; await fly(); msg(`${jl("blown")}${nm(c)} bị hất văng khỏi sân!`); await wait(500); swapIn(pick(is)); msg(`${nm(cur())} bị kéo ra trận!`); await appear(); if(!B) return; paint(); if(!SN()) await wait(650); await entry("me") }
function dmg(U,Tg,us,ts,m,crit,who){ if(m.sp==="level") return {d:Math.max(1,U.lv),tm:1}; if(m.sp==="counter") return {d:Math.max(1,Math.round((us.tk?us.tk.d:1)*(m.mul||2))),tm:1}; if(m.sp==="half") return {d:Math.max(1,Math.floor(Tg.hp/2)),tm:1};
  const a=stat(U), b=stat(Tg), bf=B.buff||{a:0,d:0}, ph=m.c==="p", abU=abOf(U), abT=abOf(Tg), w=B.wx&&B.wx.k, TU=SPc(U).t, TT=SPc(Tg).t;
  let atk=(ph?a.atk:a.sa)*stg(crit?Math.max(0,us.stg[ph?"atk":"sa"]):us.stg[ph?"atk":"sa"])*(who==="me"?1+.1*bf.a:1), def=(ph?b.def:b.sd)*stg(crit||B.pierce?Math.min(0,ts.stg[ph?"def":"sd"]):ts.stg[ph?"def":"sd"])*(who==="foe"?1+.1*bf.d:1); if(B.pierce) def*=.5;
  if(ph&&us.st==="burn"&&abU!=="ganda") atk*=.5; if(ph&&us.st&&abU==="ganda") atk*=1.5;
  if(w==="sand"&&!ph&&TT.includes("rock")) def*=1.5; if(w==="snow"&&ph&&TT.includes("ice")) def*=1.5;
  let p=m.sp==="fr"?Math.max(20,Math.round((U.fr||0)*.4)):m.p; p*=B.pw||1; if(m.sp==="dream"&&ts.st==="sleep") p*=2; if(m.sp==="dblStatus"&&ts.st) p*=2; if(abU==="kythuat"&&p<=60) p*=1.5;
  const base=((2*U.lv/5+2)*p*atk/Math.max(1,def))/50+2; const stab=TU.includes(m.t)?(abU==="thichung"?2:1.5):1; const tm=A.mult(m.t,TT);
  let k=stab*tm*(crit?1.5:1)*rnd(.85,1)*(U.it==="hachi"?1.12:1)*(Tg.it==="koura"?.88:1);
  if(w==="rain") k*=m.t==="water"?1.5:m.t==="fire"?.5:1; if(w==="sun") k*=m.t==="fire"?1.5:m.t==="water"?.5:1;
  if(abU==="bocphat"&&U.hp<=mx(U)/3&&m.t===TU[0]) k*=1.5; if(abT==="modaay"&&(m.t==="fire"||m.t==="ice")) k*=.5; if(abT==="vayday"&&Tg.hp===mx(Tg)) k*=.5; if(B&&B.hn) k*=LTHANH.mul(U,Tg,m,crit,who,tm);
  return {d:Math.max(1,Math.round(base*k)),tm} }
const FXE=(e,who)=>{ try{ const G=SN()||window.LTFX; G&&G.eff(e,who) }catch(x){} };
async function effect(){ /* v23: đã gộp vào useMove / inflict / boost */ }

/* ---------- túi đồ trong trận ---------- */
async function useItem(it,i){ const c=B.team[i]; if(!(B.bag[it]>0)) return; B.bag[it]--;
  if(it==="kusuri"){ const h=Math.round(mx(c)*.5); c.hp=Math.min(mx(c),c.hp+h); if(i===B.me){ B.ms.st=""; B.ms.sn=0; B.ms.cf=0 } else delete c._st; msg(`Dùng <b class="jp">薬</b>: ${nm(c)} hồi ${h} máu.`); if(i===B.me) popNum("me","+"+h,"heal") }
  else if(it==="mizu"){ c.hp=Math.round(mx(c)*.5); msg(`Dùng <b class="jp">湧き水</b>: ${nm(c)} tỉnh lại!`) }
  else if(it==="ame"){ const r=gainXP(c,need(c.lv)-(c.xp||0)); msg(`${nm(c)} ăn <b class="jp">飴</b>, lên Lv ${c.lv}!`); SFX.lvl(); if(r.evo&&!B.evo.includes(c)) B.evo.push(c); r.learned.forEach(x=>safe(()=>toast(`${SPc(c).k} học được ${MV[x].k}（${MV[x].r}）`))) }
  SFX.heal(); paint(); save(); await wait(700) }

/* ---------- ném bùa bắt ---------- */
function catchP(f,c,boss){ const S=SPc(f); const st=B.fs.st; let p=S.cr*(1-.66*f.hp/mx(f))*ITEM[c].m*(st==="sleep"||st==="freeze"?2:st==="stun"||st==="poison"||st==="toxic"?1.5:st==="burn"?1.3:1)*(f.bm?.6:1)*(B.hn?LTHANH.bat():1);
  if(S.leg) p=Math.max(p,.05*ITEM[c].m*(1-.66*f.hp/mx(f))); return clamp(p,.03,.96) }
async function doCatch(c,ok){ const f=foe(); B.bag[c]--; save();
  if(SN()){ if(!ok){ await LTSAN.charm(c,false); if(!B) return "gone"; msg("Bùa bay trượt mất rồi…"); await wait(420); LTSAN.home(); return } const p=catchP(f,c), s3=Math.cbrt(p); let k=0; while(k<3&&Math.random()<s3) k++; msg("Bùa trúng rồi! Giữ lấy nào…"); await LTSAN.charm(c,true,k,k>=3); if(!B) return "gone";
    if(k>=3){ SFX.win(); msg(`Kết bạn thành công với ${nm(f)}!`); await wait(700); caught(f); return "caught" } SFX.bad(); msg(k===2?"Suýt nữa thì được!":k===1?"Nó thoát ra rồi!":"Nó vùng ra ngay lập tức!"); await wait(600); return }
  const sc=$("#ltscene"); const t=document.createElement("div"); t.className="lt-charm "+c; t.innerHTML=`<span class="jp">縁</span>`; sc.appendChild(t);
  if(!ok){ await t.animate([{left:"22%",top:"78%",transform:"translate(-50%,-50%) rotate(0)"},{left:"60%",top:"6%",transform:"translate(-50%,-50%) rotate(400deg)"},{left:"96%",top:"20%",opacity:0,transform:"translate(-50%,-50%) rotate(700deg)"}],{duration:700,easing:"ease-out"}).finished.catch(()=>{}); t.remove(); msg(`Bùa bay trượt mất rồi…`); await wait(500); return }
  await t.animate([{left:"22%",top:"78%",transform:"translate(-50%,-50%) rotate(0) scale(.8)"},{left:"50%",top:"6%",transform:"translate(-50%,-50%) rotate(360deg) scale(1)"},{left:"74%",top:"30%",transform:"translate(-50%,-50%) rotate(720deg) scale(1.1)"}],{duration:650,easing:"ease-in-out"}).finished.catch(()=>{});
  const fe=el("foe"); flash("#fff"); await fe.animate([{transform:"none",filter:"none",opacity:1},{transform:"translateY(-6%) scale(.2)",filter:"brightness(3)",opacity:0}],{duration:420,fill:"forwards"}).finished.catch(()=>{});
  await t.animate([{top:"30%"},{top:"46%"}],{duration:300,easing:"cubic-bezier(.3,1.6,.6,1)",fill:"forwards"}).finished.catch(()=>{});
  const p=catchP(f,c); const s3=Math.cbrt(p); let k=0; while(k<3&&Math.random()<s3) k++;
  for(let i=0;i<Math.min(k,3);i++){ msg("."+".".repeat(i)); SFX.block(); await t.animate([{transform:"translate(-50%,-50%) rotate(0)"},{transform:"translate(-50%,-50%) rotate(-22deg)"},{transform:"translate(-50%,-50%) rotate(18deg)"},{transform:"translate(-50%,-50%) rotate(0)"}],{duration:520}).finished.catch(()=>{}); await wait(260) }
  if(k>=3){ t.classList.add("got"); SFX.win(); burst([74,46],"light",14); msg(`Kết bạn thành công với ${nm(f)}!`); await wait(900); t.remove(); caught(f); return "caught" }
  t.remove(); fe.animate([{transform:"scale(.2)",opacity:0,filter:"brightness(3)"},{transform:"none",opacity:1,filter:"none"}],{duration:380,fill:"forwards"}); SFX.bad();
  msg(k===2?"Suýt nữa thì được!":k===1?"Nó thoát ra rồi!":"Nó vùng ra ngay lập tức!"); await wait(700); return }
function caught(f){ const l=LS(); l.dex[f.sp]=2; if(f.sh) l.shd[f.sp]=1; l.cat++; delete f.bm; delete f.lure; f.hp=Math.max(1,Math.min(f.hp,mx(f)));
  let where; if(B.kind==="run"){ const copy=JSON.parse(JSON.stringify(f)); copy.u+="k"; copy.hp=mx(copy); l.box.push(copy); if(B.team.length<6){ B.team.push(f); where="vào đội của lượt chơi này (và một bản sao đã vào kho của bạn)" } else where="vào kho của bạn" }
  else if(l.tm.length<6){ l.tm.push(f); where="vào đội" } else { l.box.push(f); where="vào kho (đội đã đủ 6)" }
  B.caughtMsg=where; save(); finish("caught") }

/* ---------- kinh nghiệm, tiến hoá ---------- */
async function giveXP(f){ const g=Math.max(4,Math.round(bst(f.sp)/4*f.lv/5*(B.kind==="wild"?1:1.4)*(f.bm?1.3:1))); const act=cur(); const out=[];
  B.team.forEach(c=>{ if(c.hp<=0) return; const x=Math.round((c===act?g:g/2)*(c.it==="fude"?1.4:1)*(1+.3*(B.buff.x||0))*(B.hn?LTHANH.xp():1)); B.xp[c.u]=(B.xp[c.u]||0)+x; const r=gainXP(c,x); if(r.up) out.push([c,r]); if(r.evo&&!B.evo.includes(c)) B.evo.push(c) });
  msg(`${nm(act)} nhận ${g} kinh nghiệm.`); paint(); await wait(450);
  for(const [c,r] of out){ SFX.lvl(); msg(`${nm(c)} lên <b>Lv ${c.lv}</b>!${r.learned.length?` Học được ${r.learned.map(x=>`<b class="jp">${MV[x].k}</b>（${MV[x].r}）`).join(", ")}.`:""}`); paint(); await wait(800) }
  save() }
let EVO_PICK=null;
function evoScene(list,done){ const c=list.shift(); if(!c){ done(); return } const opts=nexts(c.sp,c.lv,0,c); if(!opts.length){ evoScene(list,done); return }
  if(opts.length>1&&!(c._to&&opts.some(o=>o.to===c._to))){ modal(`<div class="lt-evo"><p>Ơ kìa… <b class="jp">${SPc(c).k}</b> đang phát sáng! Bạn muốn nó tiến hoá thành dạng nào?</p><div class="lt-evch">${opts.map(o=>`<button type="button" class="lt-mini" data-v18="ltevpick" data-to="${o.to}">${A.draw(o.to,{shiny:!!c.sh})}<small class="jp">${H(A.SP[o.to].k)}</small><span>${tyBadges(o.to,11)}</span></button>`).join("")}</div><button type="button" class="v18-btn2" data-v18="ltevlater">Để sau</button></div>`,"evo");
    EVO_PICK=to=>{ EVO_PICK=null; if(to){ c._to=to; list.unshift(c) } closeModal(); evoScene(list,done) }; return }
  const from=c.sp, to=c._to&&opts.some(o=>o.to===c._to)?c._to:opts[0].to; delete c._to; const w=modal(`<div class="lt-evo"><p>Ơ kìa… <b class="jp">${A.SP[from].k}</b> đang phát sáng!</p><div class="lt-evst"><div class="a">${art(c)}</div><div class="b">${A.draw(to,{shiny:!!c.sh})}</div></div><div class="lt-evtx"></div></div>`,"evo"); const a=w.querySelector(".a"), b=w.querySelector(".b");
  SFX.skill(); let i=0; const steps=[520,440,360,300,240,200,170,140,120,110]; const tick=()=>{ if(i>=steps.length){ const r=evolve(c,to); save(); a.style.opacity=0; b.style.opacity=1; b.classList.remove("wh"); b.animate([{transform:"scale(1.3)",filter:"brightness(3)"},{transform:"none",filter:"none"}],{duration:600}); SFX.win();
      const N=A.SP[to]; w.querySelector(".lt-evtx").innerHTML=`<h3>${A.SP[from].k} đã tiến hoá thành <span class="jp">${N.k}</span>!</h3><p><b class="jp">${N.k}（${N.r}）</b>: ${H(N.vi)} ${sayBtn(N.r)}</p><p class="jp small">${H(N.jx)}</p><p class="small muted">${H(N.jv)}</p>${r&&r.learned.length?`<p class="small">Học được: ${r.learned.map(x=>`<b class="jp">${MV[x].k}</b>（${MV[x].r}）`).join(", ")}</p>`:""}<button type="button" class="v18-btn2 buy" data-v18="ltevok">Tuyệt quá!</button>`; V.say(N.r); return }
    const on=i%2===0; a.classList.add("wh"); b.classList.add("wh"); a.style.opacity=on?0:1; b.style.opacity=on?1:0; i++; setTimeout(tick,steps[i-1]) };
  setTimeout(tick,700); EVO_NEXT=()=>{ closeModal(); evoScene(list,done) } }
let EVO_NEXT=null; V.act("ltevok",()=>{ const f=EVO_NEXT; EVO_NEXT=null; if(f) f() });

/* ---------- kết thúc trận ---------- */
function finish(res){ const b=B; stopTimer(); const l=LS(); if(!b) return; b.busy=true;
  b.team.forEach(c=>{ delete c._st }); let coins=0, extra=""; const win0=res==="win"||res==="caught"; b.starH=starsOf(b,win0);
  if(res==="win"||res==="caught"){ b.team.forEach(c=>{ if(b.xp[c.u]&&c.hp>0) c.fr=Math.min(255,(c.fr||0)+2) }); if(b.kind==="guard"&&l.lose) delete l.lose[b.ai]; l.win++; coins=b.kind==="guard"?(b.again?25:40):b.kind==="run"?(b.bossWave?15:3):3+Math.floor(foe().lv/4) }
  if(res==="win"&&b.kind==="guard"&&!b.again){ l.bd[b.ai]=1; l.bag.ame+=2; l.bag.suzu+=1; l.bag.ishi=(l.bag.ishi||0)+1; if(!l.egg) l.egg={n:0,need:30}; extra=`<p class="lt-badgeWin"><span class="lt-bdg on big"><b class="jp">${AREA[b.ai].bd}</b></span> Nhận huy hiệu <b class="jp">${AREA[b.ai].bd}</b>, 2 <b class="jp">飴</b> kẹo chữ và 1 <b class="jp">鈴</b> bùa chuông!${b.ai<6?` Vùng <b class="jp">${AREA[b.ai+1].jp}</b> ${AREA[b.ai+1].n} đã mở.`:" Bạn đã là nhà vô địch của 言霊の森! Rồng 竜 giờ có thể xuất hiện ở Thác Rồng."}</p>` }
  if(b.dt){ const D=dtEnd(b,res==="win"); coins=D.c; extra=D.h } extra+=b.starH||""; if(coins){ const tb=safe(()=>window.V20TH.bonus(),1)||1; coins=Math.round(coins*tb); V.earn(coins,"linh thú") }
  if(b.kind==="run") return runAfter(res,coins);
  if(res==="lose"&&!b.dt){ l.tm.forEach(c=>c.hp=mx(c)); extra=`<p>Cả đội đã kiệt sức và được đưa về suối nước nóng hồi phục. Ôn lại các từ sai rồi thử lại nhé!</p>`;
    if(b.kind==="guard"&&!b.again){ if(!l.lose||typeof l.lose!=="object") l.lose={}; const n=Math.min(3,(l.lose[b.ai]||0)+1); l.lose[b.ai]=n; extra+=`<p class="small">Lần sau <b>${H(b.boss.n)}</b> sẽ nương tay hơn: đội đối thủ <b>−${2*n} cấp</b>. Mẹo: luyện thêm vài trận hoang để lên cấp, chọn linh thú khắc hệ, dùng ✨ Hợp lực khi thanh 絆 đầy.</p>` } }
  save(); const f=foe(); const xp=b.team.filter(c=>b.xp[c.u]).map(c=>`${nm(c)} +${b.xp[c.u]} KN`).join(" · ");
  const wr=[...new Set(b.wrong)]; const lead=b.team[b.me]&&b.team[b.me].hp>0?b.team[b.me]:b.team.find(c=>c.hp>0)||b.team[0];
  const head=res==="caught"?`<div class="lt-got">${art(f,{mood:"happy"})}<h3>Đã kết bạn với <span class="jp">${SPc(f).k}</span>!</h3><p><b class="jp">${SPc(f).k}（${SPc(f).r}）</b>: ${H(SPc(f).vi)} ${sayBtn(SPc(f).r)}</p><p class="jp small">${H(SPc(f).jx)}</p><p class="small muted">${H(SPc(f).jv)}</p><p class="small">Đã đưa ${b.caughtMsg}.</p></div>`
    :res==="win"?`<h3>Thắng rồi!</h3>`:`<h3>Thua mất rồi…</h3>`;
  const body=`${head}${extra}<p class="small">${b.ok}/${b.n} câu đúng${coins?` · +${coins} xu`:""}${xp?`<br>${xp}`:""}</p>${wr.length?`<p class="small">Từ trả lời sai: ${wr.map(k=>`<span class="jp">${H(String(k).startsWith("g:")?"(ngữ pháp)":k)}</span>`).join("、")}</p><button type="button" class="v18-btn2" data-v18="ltrev">Đưa ${wr.length} từ sai vào ôn tập</button>`:""}${wr.filter(k=>!String(k).startsWith("g:")).length&&lead?`<button type="button" class="v18-btn2 buy" data-v18="ltrv0">🔁 Ôn lại ${wr.filter(k=>!String(k).startsWith("g:")).length} từ cùng ${H(SPc(lead).k)} (+KN, +♥)</button>`:""}<button type="button" class="v18-btn2 buy" data-v18="ltdone">Tiếp tục</button>`;
  DONE={wr,back:b.back,mon:lead}; const evo=b.evo.slice(); B=null;
  const showSum=()=>modal(`<div class="lt-sum">${body}</div>`,"sum"); if(evo.length) evoScene(evo,showSum); else showSum() }
let DONE=null;
V.act("ltrev",b=>{ if(!DONE) return; const n=V.addToReview(DONE.wr); b.disabled=true; b.textContent=n?`Đã thêm ${n} từ vào ôn tập`:"Các từ này đã có trong lịch ôn" });
V.act("ltdone",()=>{ closeModal(); RV=null; const d=DONE; DONE=null; V.show(d&&d.back||"lt") });
/* v24: ôn lại các từ vừa sai cùng linh thú — đúng thì linh thú nhận KN và thân thiết; còn sai thì tự vào lịch ôn của sổ */
let RV=null;
V.act("ltrv0",()=>{ if(!DONE) return; const ks=[...new Set(DONE.wr.filter(k=>k&&!String(k).startsWith("g:")))]; if(!ks.length) return; RV={ks:shuf(ks),i:0,ok:0,xp:0,miss:[],mon:DONE.mon}; rvQ() });
function rvQ(){ const r=RV; if(!r) return; r.q=null; r.done1=0; while(r.i<r.ks.length&&!r.q){ r.q=qFor(r.ks[r.i],Math.random()<.5?"mean":"word"); if(!r.q) r.i++ } if(!r.q) return rvEnd();
  const c=r.mon; modal(`<div class="lt-rv"><div class="lt-rvh">${c?`<div class="lt-rva">${art(c,{mood:"happy"})}</div>`:""}<div><b>Ôn lại cùng ${c?nm(c):"linh thú"}</b><br><small>Câu ${r.i+1}/${r.ks.length} · đúng ${r.ok}</small></div></div><div class="lt-q"><div class="lt-ql">${H(r.q.label)}</div><div class="lt-qp">${r.q.prompt}</div><div class="lt-qo">${r.q.opts.map((o,i)=>`<button type="button" data-v18="ltrva" data-i="${i}"><kbd>${i+1}</kbd><span>${o}</span></button>`).join("")}</div><div id="ltrvi"></div></div></div>`,"sum") }
function rvAns(i){ const r=RV; if(!r||!r.q||r.done1) return; r.done1=1; const q=r.q, ok=i===q.ans, c=r.mon; V.gradeQ(q,ok);
  $$(".lt-rv .lt-qo button").forEach((x,j)=>{ x.disabled=true; if(j===q.ans) x.classList.add("ok"); else if(j===i) x.classList.add("bad") });
  if(ok){ r.ok++; SFX.ok(); if(c){ c.fr=Math.min(255,(c.fr||0)+2); r.xp+=Math.max(3,Math.round(need(c.lv)*.06)) } } else { SFX.bad(); r.miss.push(q.key) }
  const box=$("#ltrvi"); if(box) box.innerHTML=`<div class="lt-qi ${ok?"ok":"bad"}"><b>${ok?"Đúng rồi!":"Chưa đúng."}</b> ${q.info||""} <button type="button" class="v18-btn2 buy" data-v18="ltrvn">${r.i+1<r.ks.length?"Câu tiếp":"Xong"}</button></div>`; safe(()=>V.say(q.say)) }
V.act("ltrva",b=>rvAns(+b.dataset.i));
V.act("ltrvn",()=>{ if(!RV) return; RV.i++; rvQ() });
function rvEnd(){ const r=RV; RV=null; if(!r) return; const c=r.mon; let t=""; if(c&&r.xp){ const o=gainXP(c,r.xp); if(o.up) t=` ${nm(c)} lên <b>Lv ${c.lv}</b>!`; if(o.learned.length) t+=` Học được ${o.learned.map(x=>`<b class="jp">${MV[x].k}</b>`).join(", ")}.`; if(o.evo) t+=" Đã đủ điều kiện tiến hoá: vào 👥 Đội & kho để tiến hoá." }
  const n=r.miss.length?safe(()=>V.addToReview(r.miss),0):0; save(); SFX.win();
  modal(`<div class="lt-sum"><h3>Ôn xong!</h3>${c?`<div class="lt-rva big">${art(c,{mood:"happy"})}</div>`:""}<p>${r.ok}/${r.ks.length} câu đúng${c?` · ${nm(c)} +${r.xp} KN · thân thiết +${r.ok*2}`:""}.${t}</p>${r.miss.length?`<p class="small">${r.miss.length} từ còn sai đã nằm trong lịch ôn tập của sổ${n?"":" (đã có sẵn)"}. Gặp lại trong trận sau, linh thú sẽ nhắc bạn.</p>`:`<p class="small">Nhớ hết rồi, tuyệt vời!</p>`}<button type="button" class="v18-btn2 buy" data-v18="ltdone">Tiếp tục</button></div>`,"sum") }

/* ---------- hiệu ứng ---------- */
function el(who){ return $(who==="me"?"#ltme":"#ltfoe") }
const POS={me:[26,68],foe:[74,30]};
const PROJ={fire:'<svg viewBox="0 0 40 40"><path d="M20,2C24,12 34,14 30,26C28,34 12,36 10,26C8,18 16,14 20,2Z" fill="#ff6b3d"/><path d="M20,14C22,20 26,22 24,28C22,32 16,32 16,27C15,23 19,20 20,14Z" fill="#ffe066"/></svg>',
  water:'<svg viewBox="0 0 40 40"><path d="M20,3C26,14 32,20 32,27A12,12 0 0 1 8,27C8,20 14,14 20,3Z" fill="#5ab4ff" stroke="#fff" stroke-width="2"/></svg>',
  plant:'<svg viewBox="0 0 40 40"><path d="M6,34C6,14 22,4 36,4C36,20 24,34 6,34Z" fill="#4cbb5c" stroke="#fff" stroke-width="2"/><path d="M8,32L30,10" stroke="#2f7a3a" stroke-width="1.6"/></svg>',
  elec:'<svg viewBox="0 0 40 40"><path d="M23,2L8,22H18L14,38L32,16H22Z" fill="#ffe14d" stroke="#7b6cff" stroke-width="2"/></svg>',
  earth:'<svg viewBox="0 0 40 40"><path d="M6,24L12,8L28,6L36,20L28,34L12,34Z" fill="#b5793e" stroke="#6e4d3d" stroke-width="2"/></svg>',
  air:'<svg viewBox="0 0 40 40"><path d="M6,20C6,10 30,6 32,18C33,26 18,28 18,20C18,15 26,15 25,20" fill="none" stroke="#2fb8c9" stroke-width="4" stroke-linecap="round"/></svg>',
  light:'<svg viewBox="0 0 40 40"><path d="M20,2L24,16L38,20L24,24L20,38L16,24L2,20L16,16Z" fill="#ffd34a" stroke="#fff" stroke-width="2"/></svg>',
  shadow:'<svg viewBox="0 0 40 40"><path d="M26,4A16,16 0 1 0 36,28A13,13 0 1 1 26,4Z" fill="#8a5cc4" stroke="#e6d6ff" stroke-width="2"/></svg>',
  none:'<svg viewBox="0 0 40 40"><path d="M20,2L25,14L38,14L28,22L32,36L20,28L8,36L12,22L2,14L15,14Z" fill="#fff" stroke="#8d8a99" stroke-width="2"/></svg>'};
function fxL(){ return $("#ltfx") }
function popNum(who,txt,cls){ if(SN()){ LTSAN.num(who,txt,cls); return } const L=fxL(); if(!L) return; const d=document.createElement("div"); d.className="lt-num "+(cls||""); d.textContent=txt; const [x,y]=POS[who]; d.style.left=x+rnd(-6,6)+"%"; d.style.top=y-8+"%"; L.appendChild(d); setTimeout(()=>d.remove(),1100) }
function flash(c){ const L=fxL(); if(!L) return; const d=document.createElement("div"); d.className="lt-flash"; d.style.background=c||"#fff"; L.appendChild(d); d.animate([{opacity:.85},{opacity:0}],{duration:380}).finished.then(()=>d.remove()).catch(()=>d.remove()) }
function burst(pos,t,n){ const L=fxL(); if(!L) return; const c=A.TY[t]?A.TY[t].c:"#fff"; n=n||9;
  const ring=document.createElement("div"); ring.className="lt-ring"; ring.style.cssText=`left:${pos[0]}%;top:${pos[1]}%;border-color:${c}`; L.appendChild(ring); ring.animate([{transform:"translate(-50%,-50%) scale(.2)",opacity:1},{transform:"translate(-50%,-50%) scale(2.2)",opacity:0}],{duration:480}).finished.then(()=>ring.remove()).catch(()=>ring.remove());
  for(let i=0;i<n;i++){ const p=document.createElement("i"); p.className="lt-pt"; p.style.cssText=`left:${pos[0]}%;top:${pos[1]}%;background:${c}`; L.appendChild(p); const a=Math.random()*Math.PI*2, r=rnd(30,80);
    p.animate([{transform:"translate(-50%,-50%) scale(1)",opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*r}px),calc(-50% + ${Math.sin(a)*r}px)) scale(.2)`,opacity:0}],{duration:rnd(380,620),easing:"ease-out"}).finished.then(()=>p.remove()).catch(()=>p.remove()) } }
async function atkFx(who,m,o){ if(SN()) return LTSAN.move(who,m,o); if(window.LTFX) return LTFX.move(who,m); const e=el(who); if(!e) return; const dir=who==="me"?1:-1;
  if(!m.p){ buffFx(who); await wait(300); return }
  if(m.t==="none"||m.p<=55&&m.t!=="elec"){ await e.animate([{transform:"none"},{transform:`translate(${28*dir}%,${-20*dir}%) scale(1.06)`},{transform:"none"}],{duration:380,easing:"ease-in-out"}).finished.catch(()=>{}); return }
  e.animate([{transform:"none"},{transform:`translate(${-6*dir}%,${3*dir}%) scale(1.04,.96)`},{transform:"none"}],{duration:260});
  const L=fxL(); const p=document.createElement("div"); p.className="lt-proj"; p.innerHTML=PROJ[m.t]||PROJ.none; L.appendChild(p); const [x0,y0]=POS[who], [x1,y1]=POS[who==="me"?"foe":"me"];
  const n=m.p>=80?3:1; for(let i=1;i<n;i++){ const q=p.cloneNode(true); L.appendChild(q); q.animate([{left:x0+"%",top:y0+"%",transform:"translate(-50%,-50%) scale(.5)"},{left:x1+rnd(-6,6)+"%",top:y1+rnd(-6,6)+"%",transform:"translate(-50%,-50%) scale(1.1) rotate(200deg)"}],{duration:420+i*90,easing:"ease-in"}).finished.then(()=>q.remove()).catch(()=>q.remove()) }
  await p.animate([{left:x0+"%",top:y0+"%",transform:"translate(-50%,-50%) scale(.5) rotate(0)"},{left:(x0+x1)/2+"%",top:Math.min(y0,y1)-10+"%",transform:"translate(-50%,-50%) scale(1) rotate(180deg)"},{left:x1+"%",top:y1+"%",transform:"translate(-50%,-50%) scale(1.25) rotate(360deg)"}],{duration:460,easing:"ease-in"}).finished.catch(()=>{}); p.remove() }
async function ultFx(who,m,o){ if(SN()) return LTSAN.move(who,m,Object.assign({sig:1},o)); if(window.LTFX) return LTFX.move(who,m,{sig:1}); const L=fxL(); const e=el(who); const c=A.TY[m.t].c;
  const ban=document.createElement("div"); ban.className="lt-ult"; ban.style.setProperty("--c",c); ban.innerHTML=`<div class="jp">${m.k}</div><small>${m.r} · ${H(m.vi)}</small>`; L.appendChild(ban);
  ban.animate([{transform:"translateX(-60%) skewX(-12deg)",opacity:0},{transform:"translateX(0) skewX(-12deg)",opacity:1,offset:.2},{transform:"translateX(0) skewX(-12deg)",opacity:1,offset:.8},{transform:"translateX(60%) skewX(-12deg)",opacity:0}],{duration:1200}).finished.then(()=>ban.remove()).catch(()=>ban.remove());
  SFX.skill(); e&&e.animate([{filter:"none",transform:"none"},{filter:`drop-shadow(0 0 14px ${c}) brightness(1.4)`,transform:"scale(1.12)"},{filter:"none",transform:"none"}],{duration:900});
  await wait(700); const tgt=POS[who==="me"?"foe":"me"];
  for(let i=0;i<5;i++){ const p=document.createElement("div"); p.className="lt-proj big"; p.innerHTML=PROJ[m.t]||PROJ.none; L.appendChild(p); const sx=tgt[0]+rnd(-22,22);
    p.animate([{left:sx+"%",top:"-12%",transform:"translate(-50%,-50%) scale(.6) rotate(0)"},{left:tgt[0]+rnd(-6,6)+"%",top:tgt[1]+rnd(-4,6)+"%",transform:"translate(-50%,-50%) scale(1.3) rotate(300deg)"}],{duration:380+i*70,easing:"ease-in",delay:i*70}).finished.then(()=>{ p.remove(); burst(tgt,m.t,6) }).catch(()=>p.remove()) }
  await wait(760); flash(c) }
async function hitFx(who,tm,crit,o){ if(SN()){ SFX[crit?"crit":"hit"](); return LTSAN.hit(who,tm,crit,o) } const e=el(who); if(!e) return; if(tm>1||crit){ flash(crit?"#fff":A.TY.fire.c+"55") }
  SFX[crit?"crit":"hit"](); burst(POS[who],"none",crit?12:6); const s=$("#ltscene"); if(crit&&s) s.animate([{transform:"none"},{transform:"translate(3px,-2px)"},{transform:"translate(-3px,2px)"},{transform:"none"}],{duration:260});
  await e.animate([{transform:"none",filter:"none"},{transform:"translateX(-7%) rotate(-4deg)",filter:"brightness(2.4) saturate(.3)"},{transform:"translateX(6%) rotate(3deg)",filter:"brightness(1.6)"},{transform:"none",filter:"none"}],{duration:360}).finished.catch(()=>{});
  const svg=e.querySelector("svg"); if(svg&&tm>=1){ const c=who==="me"?cur():foe(); if(c){ e.innerHTML=art(c,{mood:"hurt"}); setTimeout(()=>{ if(B&&e.isConnected&&c.hp>0) e.innerHTML=art(c) },520) } } }
function dodgeP(U,Tg){ return Math.max(0,prof(Tg).eva-prof(U).acc/2) }
async function dodgeFx(who){ if(SN()){ LTSAN.dodge(who,true); await wait(500); return } const e=el(who); SFX.card(); popNum(who,"Né!","miss"); if(e) await e.animate([{transform:"none",opacity:1},{transform:`translateX(${who==="foe"?18:-18}%) skewX(-8deg)`,opacity:.45},{transform:"none",opacity:1}],{duration:380,easing:"ease-out"}).finished.catch(()=>{}); await wait(250) }
async function missFx(who){ if(SN()){ SFX.bad(); LTSAN.num(who,"Trượt","miss"); await LTSAN.whiff(who); return } const t=el(who==="me"?"foe":"me"); SFX.bad(); popNum(who==="me"?"foe":"me","Trượt","miss"); if(t) await t.animate([{transform:"none"},{transform:"translateX(14%)"},{transform:"none"}],{duration:320}).finished.catch(()=>{}); await wait(300) }
function buffFx(who){ const e=el(who); if(!e) return; e.animate([{filter:"none"},{filter:"drop-shadow(0 0 12px #ffe066) brightness(1.3)"},{filter:"none"}],{duration:700}); burst(POS[who],"light",6) }
function healFx(who){ const e=el(who); if(!e) return; e.animate([{filter:"none"},{filter:"drop-shadow(0 0 14px #69db7c) brightness(1.25)"},{filter:"none"}],{duration:700}); burst(POS[who],"plant",8) }
async function faintFx(who){ if(SN()){ SFX.hurt(); await LTSAN.faint(who); return } const e=el(who); if(!e) return; const c=who==="me"?cur():foe(); if(c) e.innerHTML=art(c,{mood:"ko"}); SFX.hurt();
  await e.animate([{transform:"none",opacity:1},{transform:"translateY(18%) scale(.9,.7)",opacity:0}],{duration:600,fill:"forwards"}).finished.catch(()=>{}) }
async function leave(){ if(SN()) return LTSAN.leave("me"); const e=el("me"); if(e) await e.animate([{transform:"none",opacity:1},{transform:"translateX(-30%) scale(.5)",opacity:0}],{duration:320,fill:"forwards"}).finished.catch(()=>{}) }
async function appear(){ if(SN()){ B.ward=0; return LTSAN.enter("me",inf(cur())) } const e=el("me"); if(!e) return; e.getAnimations().forEach(a=>a.cancel()); e.dataset.u=""; paint(); e.style.opacity=1; e.animate([{transform:"scale(.3)",opacity:0,filter:"brightness(3)"},{transform:"none",opacity:1,filter:"none"}],{duration:420}) }
async function appearFoe(){ if(SN()) return LTSAN.enter("foe",inf(foe(),isBoss())); const e=el("foe"); if(!e) return; e.style.opacity=1; e.getAnimations().forEach(a=>a.cancel()); e.animate([{transform:"translateX(40%)",opacity:0},{transform:"none",opacity:1}],{duration:420}) }

/* ================= VƯỢT VŨ MÔN (chạy theo lượt) ================= */
const cost=sp=>A.SP[sp].leg?8:clamp(Math.round((bst(sp)-160)/30)+1,1,7);
const RW=[ {k:"fuda",n:"3 お札 bùa giấy",w:20,f:r=>r.bag.fuda+=3}, {k:"suzu",n:"1 鈴 bùa chuông",w:12,f:r=>r.bag.suzu+=1}, {k:"kin",n:"1 金のお札 bùa vàng",w:4,f:r=>r.bag.kin+=1},
  {k:"kusuri",n:"2 薬 thuốc",w:16,f:r=>r.bag.kusuri+=2}, {k:"mizu",n:"1 湧き水 nước suối thiêng",w:8,f:r=>r.bag.mizu+=1}, {k:"heal",n:"♨ Hồi đầy máu cả đội",w:10,f:r=>r.tm.forEach(c=>c.hp=mx(c))},
  {k:"ame",n:"飴 Kẹo chữ: cả đội +1 cấp",w:8,f:r=>r.tm.forEach(c=>{ const x=gainXP(c,need(c.lv)-(c.xp||0)); if(x.evo) RUNEVO.push(c) })},
  {k:"atk",n:"力のお守り Bùa sức mạnh: cả đội +10% sát thương (cộng dồn)",w:8,f:r=>r.buff.a++}, {k:"def",n:"守りのお守り Bùa hộ thân: nhận ít hơn 10% sát thương (cộng dồn)",w:8,f:r=>r.buff.d++},
  {k:"coin",n:"+20 xu",w:5,f:()=>V.earn(20,"linh thú")},
  {k:"c",r:1,n:"会心の護符 Bùa chí mạng: +8% cơ hội chí mạng (cộng dồn)",w:7,f:r=>r.buff.c=(r.buff.c||0)+1}, {k:"l",r:2,n:"生命の牙 Răng sinh mệnh: hồi máu bằng 10% sát thương gây ra (cộng dồn)",w:4,f:r=>r.buff.l=(r.buff.l||0)+1},
  {k:"s",r:1,n:"疾風の羽 Lông gió: cả đội Tốc +15% (cộng dồn)",w:6,f:r=>r.buff.s=(r.buff.s||0)+1}, {k:"q",r:1,n:"速読の書 Sách đọc nhanh: trả lời nhanh thì đòn mạnh thêm 18% (cộng dồn)",w:7,f:r=>r.buff.q=(r.buff.q||0)+1},
  {k:"i",r:1,n:"気の泉 Suối khí: vào trận có thêm 1 気 (cộng dồn)",w:5,f:r=>r.buff.i=(r.buff.i||0)+1}, {k:"z",r:1,n:"絆の糸 Sợi gắn kết: vào trận thanh 絆 có sẵn thêm 30",w:5,f:r=>r.buff.z=(r.buff.z||0)+1},
  {k:"x",r:1,n:"修行の鉢巻 Khăn tu luyện: kinh nghiệm +30% (cộng dồn)",w:5,f:r=>r.buff.x=(r.buff.x||0)+1}, {k:"h",r:2,n:"大地の息吹 Hơi thở của đất: sau mỗi đợt cả đội hồi 12% máu (cộng dồn)",w:4,f:r=>r.buff.h=(r.buff.h||0)+1},
  {k:"it",r:2,n:"持ち物 Vật cầm theo ngẫu nhiên cho con đầu đội (chỉ trong lượt này)",w:6,f:r=>{ const c=r.tm.find(x=>!x.it)||r.tm[0]; c.it=pick(Object.keys(HI)) }}];
const BFN={a:["力","Sức mạnh"],d:["守","Hộ thân"],c:["会心","Chí mạng"],l:["牙","Hút máu"],s:["風","Tốc"],q:["速読","Đọc nhanh"],i:["気","Khí"],z:["絆","Gắn kết"],x:["修行","Kinh nghiệm"],h:["息吹","Hồi sau đợt"]};
let RUNEVO=[];
function saveRun(){ const l=LS(); if(B&&B.kind==="run"&&l.run){ l.run.tm=B.team; l.run.bag=B.bag } save() }
let PICK=[];
V.screen("ltrun",function(m){ T("Vượt Vũ Môn"); const l=LS(); const r=l.run;
  if(r){ m.innerHTML=`<div class="v18-wrap lt-wrap"><div class="lt-hero">${bgArea(AREA[biome(r.w)].k,false,{fx:1})}<div class="lt-heroTx"><div class="jp lt-big">登竜門</div><b>Đợt ${r.w}/50 · ${AREA[biome(r.w)].n}</b><small>${r.w%10===0?"Đợt boss!":`Boss tiếp theo ở đợt ${Math.ceil(r.w/10)*10}`}</small></div></div>${teamStrip(r.tm)}
    <p class="small">Túi: ${["fuda","suzu","kin","kusuri","mizu"].map(k=>`<b class="jp">${ITEM[k].k}</b> ${r.bag[k]||0}`).join(" · ")} </p><div class="lt-bfs">${Object.entries(BFN).filter(([k])=>r.buff[k]>0).map(([k,x])=>`<span><b class="jp">${x[0]}</b> ${x[1]} ×${r.buff[k]}</span>`).join("")||`<span class="muted">Chưa có phước nào</span>`}</div>
    <div class="lt-acts"><button type="button" class="v18-btn2 buy" data-v18="ltwave">Vào đợt ${r.w}</button><button type="button" class="v18-btn2 ghost" data-v18="ltquit">Bỏ lượt chơi này</button></div></div>`; return }
  const cand=A.LIST.filter(sp=>l.dex[sp]===2); PICK=PICK.filter(sp=>cand.includes(sp)); const used=PICK.reduce((a,sp)=>a+cost(sp),0);
  m.innerHTML=`<div class="v18-wrap lt-wrap"><h3><span class="jp">登竜門（とうりゅうもん）</span> Vượt Vũ Môn</h3><p class="small">Chọn linh thú khởi đầu cho lượt chơi, tổng tối đa <b>10 điểm</b>. Con càng mạnh càng tốn điểm, và tất cả đều bắt đầu ở <b>Lv 5</b>. Cấp lên trong lượt chơi chỉ dùng cho lượt đó. Con bắt được thì vào sổ và kho của bạn mãi mãi. Kỷ lục: đợt <b>${l.bw||0}</b>.</p>
  <div class="lt-budget"><b>${used}</b>/10 điểm · ${PICK.length}/6 con</div>
  <div class="lt-pick">${cand.map(sp=>{ const on=PICK.includes(sp), c=cost(sp); const can=on||(used+c<=10&&PICK.length<6); return `<button type="button" class="lt-mini${on?" on":""}" data-v18="ltpk" data-sp="${sp}" ${can?"":"disabled"}>${A.draw(sp,{shiny:!!l.shd[sp]})}<small class="jp">${A.SP[sp].k}</small><em>${c} điểm</em></button>` }).join("")}</div>
  <button type="button" class="v18-btn2 buy" data-v18="ltgorun" ${PICK.length?"":"disabled"}>Bắt đầu với ${PICK.length} linh thú</button></div>` });
V.act("ltrun",()=>V.show(window.LTHANH?"hn":"ltrun"));
V.act("ltpk",b=>{ const sp=b.dataset.sp; const i=PICK.indexOf(sp); if(i>=0) PICK.splice(i,1); else PICK.push(sp); SFX.card(); V.show("ltrun") });
V.act("ltgorun",()=>{ const l=LS(); if(!PICK.length) return; l.run={w:1,tm:PICK.map(sp=>{ const c=newMon(sp,5,{sh:!!l.shd[sp]}); return c }),bag:{fuda:5,suzu:1,kin:0,kusuri:2,mizu:1,ame:0},buff:{a:0,d:0}}; PICK=[]; save(); V.show("ltrun") });
V.act("ltquit",()=>{ if(!confirm("Bỏ lượt chơi này? Linh thú đã bắt vẫn ở trong kho.")) return; const l=LS(); l.run=null; save(); V.show("ltrun") });
const biome=w=>w>=50?6:Math.min(4,Math.floor((w-1)/10));
V.act("ltwave",()=>{ const l=LS(), r=l.run; if(!r) return; if(!r.tm.some(c=>c.hp>0)){ r.tm.forEach(c=>c.hp=Math.round(mx(c)*.5)) }
  const ai=biome(r.w), wl=4+Math.floor(r.w*.92); let foes, boss=false;
  if(r.w>=50){ foes=[newMon("ryuu",54,{bm:1.6,sh:shinyRoll()})]; boss=true }
  else if(r.w%10===0){ boss=true; const g=AREA[ai].g.tm; const [sp]=g[g.length-1]; foes=[newMon(evoFor(sp,wl+3),wl+3,{bm:1.6})] }
  else { let sp=wpick(AREA[ai].w); if(r.w>40&&l.stk>=15&&Math.random()<.05) sp="kirin"; const lv=wl+ri(-1,1); foes=[newMon(evoFor(sp,lv),lv,{sh:shinyRoll()})] }
  begin({kind:"run",ai,team:r.tm,foes,bag:r.bag,buff:r.buff,wave:r.w,bossWave:boss,back:"ltrun"}) });
function runAfter(res,coins){ if(B.hn){ const b=B; B=null; return LTHANH.xong(res,b,coins) } const l=LS(), r=l.run; const b=B; B=null; if(!r){ V.show("ltrun"); return } r.tm=b.team; r.bag=b.bag;
  const wr=[...new Set(b.wrong)]; const evo=b.evo.slice();
  if(res==="lose"){ const w=r.w; l.bw=Math.max(l.bw||0,w-1); l.run=null; save(); DONE={wr,back:"ltrun"};
    const body=`<h3>Lượt chơi kết thúc ở đợt ${w}</h3><p>Kỷ lục của bạn: đợt <b>${l.bw}</b>. Linh thú đã bắt vẫn ở trong sổ và kho.</p><p class="small">${b.ok}/${b.n} câu đúng ở trận cuối.</p>${wr.length?`<button type="button" class="v18-btn2" data-v18="ltrev">Đưa ${wr.length} từ sai vào ôn tập</button>`:""}<button type="button" class="v18-btn2 buy" data-v18="ltdone">Về sảnh</button>`;
    modal(`<div class="lt-sum">${body}</div>`,"sum"); return }
  const was=r.w; l.bw=Math.max(l.bw||0,was);
  if(was>=50&&(res==="win"||res==="caught")){ l.run=null; l.bag.ame+=5; l.bag.kin+=1; save(); DONE={wr,back:"lt"}; const go=()=>modal(`<div class="lt-sum"><div class="lt-got">${A.draw("ryuu",{mood:"happy"})}<h3>Cá chép đã hoá rồng!</h3><p>Bạn đã vượt đủ 50 đợt của <b class="jp">登竜門</b>.${res==="caught"?" Rồng <b class=\"jp\">竜</b> đã thành bạn đồng hành của bạn!":""} Thưởng: 5 <b class="jp">飴</b> và 1 <b class="jp">金のお札</b>.</p><p class="jp small">この試験は医者になるための登竜門だ。</p><p class="small muted">Kỳ thi này là cửa ải để trở thành bác sĩ.</p></div><button type="button" class="v18-btn2 buy" data-v18="ltdone">Tuyệt vời!</button></div>`,"sum"); if(evo.length) evoScene(evo,go); else go(); return }
  r.w++; if(r.buff.h) r.tm.forEach(c=>{ if(c.hp>0) c.hp=Math.min(mx(c),c.hp+Math.round(mx(c)*.12*r.buff.h)) }); save(); const opts=[]; const pool=RW.slice(); while(opts.length<3&&pool.length){ const t=pool.reduce((a,x)=>a+x.w,0); let x=Math.random()*t; let k=0; for(;k<pool.length;k++){ x-=pool[k].w; if(x<=0) break } opts.push(pool.splice(Math.min(k,pool.length-1),1)[0]) }
  RWO=opts; DONE={wr,back:"ltrun"};
  const show=()=>modal(`<div class="lt-sum"><h3>${res==="caught"?`Đã bắt ${SPc(b.foes[b.fi]).k}!`:"Qua đợt "+was+"!"} ${coins?`<small>+${coins} xu</small>`:""}</h3>${res==="caught"?`<p class="small">${H(SPc(b.foes[b.fi]).k)}（${SPc(b.foes[b.fi]).r}）: ${H(SPc(b.foes[b.fi]).vi)} — đã đưa ${b.caughtMsg}.</p>`:""}${b.starH||""}<p>Chọn một phần thưởng:</p><div class="lt-rw">${opts.map((o,i)=>`<button type="button" class="lt-rwb r${o.r||0}" data-v18="ltrw" data-i="${i}">${H(o.n)}</button>`).join("")}</div>${wr.length?`<button type="button" class="v18-btn2" data-v18="ltrev">Đưa ${wr.length} từ sai vào ôn tập</button>`:""}</div>`,"sum");
  if(evo.length) evoScene(evo,show); else show() }
let RWO=[];
V.act("ltrw",b=>{ const l=LS(), r=l.run; const o=RWO[+b.dataset.i]; if(!r||!o) return; RUNEVO=[]; o.f(r); RWO=[]; save(); SFX.coin(); closeModal(); const ev=RUNEVO.slice(); RUNEVO=[]; if(ev.length) evoScene(ev,()=>{ closeModal(); V.show("ltrun") }); else V.show("ltrun") });

/* ================= ĐỘI & KHO ================= */
V.screen("ltteam",function(m){ T("Đội & kho"); const l=LS(); const card=(c,where,i)=>{ const S=SPc(c), r=clamp(c.hp/mx(c),0,1); return `<button type="button" class="lt-tc" data-v18="ltmon" data-w="${where}" data-i="${i}">${art(c,c.hp<=0?{mood:"ko"}:{})}<div><b>${nm(c)}</b> <small class="jp">${S.r}</small><span>Lv ${c.lv} · ${tyBadges(c.sp,10)}</span><i class="lt-hpb${hpCls(r)}"><b style="width:${Math.round(r*100)}%"></b></i><i class="lt-xpb"><b style="width:${Math.round(100*(c.xp||0)/need(c.lv))}%"></b></i></div></button>` };
  m.innerHTML=`<div class="v18-wrap lt-wrap"><h3>Đội <small>${l.tm.length}/6 · con đầu tiên ra trận trước</small></h3><div class="lt-team">${l.tm.map((c,i)=>card(c,"tm",i)).join("")}</div>
  <h3>Kho <small>${l.box.length} con</small></h3>${l.box.length?`<div class="lt-team">${l.box.map((c,i)=>card(c,"box",i)).join("")}</div>`:`<p class="small muted">Khi đội đủ 6 con, linh thú mới bắt sẽ vào kho.</p>`}
  <p class="small muted">Túi: ${Object.keys(ITEM).map(k=>`<b class="jp">${ITEM[k].k}</b> ${l.bag[k]||0}`).join(" · ")}</p></div>` });
V.act("ltmon",b=>monDetail(b.dataset.w,+b.dataset.i));
function monDetail(w,i){ const l=LS(); const c=l[w][i]; if(!c) return; const S=SPc(c), st=stat(c), P=PE[c.pe]||PE.majime;
  const br=branches(c.sp), can=nexts(c.sp,c.lv,0,c).length; const nxt=br.length?br.map(b=>`<b class="jp">${H(A.SP[b.to].k)}</b> ở Lv ${b.ev}${b.dk==="dem"?" (ban đêm)":b.dk==="ngay"?" (ban ngày)":b.dk==="da"?" + 進化の石":b.dk==="tt"?` + thân thiết ♥♥♥ (${Math.min(c.fr||0,FRV)}/${FRV})`:""}`).join(" hoặc ").replace(/^/,"Tiến hoá thành ")+(can?" (đã đủ điều kiện).":"."):"Dạng cuối.";
  modal(`<div class="lt-det"><div class="lt-detA">${art(c)}<div class="jp lt-nm">${S.k}<small>${S.r}</small></div><div>${tyBadges(c.sp)}</div></div><div class="lt-detB">
    <p><b class="jp">${S.k}（${S.r}）</b>: ${H(S.vi)} ${sayBtn(S.r)}</p><p class="small">Lv ${c.lv}${genderOf(c)?" · "+genderOf(c):""}${c.sh?` · ✦ màu hiếm${c.sh>1?" bậc "+c.sh:""}`:""} · KN ${c.xp||0}/${need(c.lv)} · Tính cách <b class="jp">${P.k}</b>（${P.r}）${H(P.n)}${P.up&&P.up!==P.dn?` <span class="muted">(${["","Công","Thủ","Công ĐB","Thủ ĐB","Tốc"][P.up]} +10%, ${["","Công","Thủ","Công ĐB","Thủ ĐB","Tốc"][P.dn]} −10%)</span>`:""}</p>${abOf(c)?`<p class="small">Đặc tính <b class="jp">${X.ABIL[abOf(c)].k}</b>（${X.ABIL[abOf(c)].r}）${H(X.ABIL[abOf(c)].n)}: ${H(X.ABIL[abOf(c)].d)}</p>`:""}${(()=>{ const o=ougi(c); return `<p class="small">Tuyệt kỹ <b class="jp">奥義 ${o.k}</b>（${o.r}）${H(o.vi)} · ${A.TY[o.t].k} sức ${o.p} · tung khi thanh <span class="jp">絆</span> đầy ${sayBtn(o.r)}</p>` })()}<h4>Xác suất theo chỉ số <small class="muted">(chỉ số gốc nào cao thì xác suất đó cao; không bao giờ chắc chắn)</small></h4>${profHTML(c)}<p class="small">Thân thiết ${"♥".repeat(Math.min(5,Math.floor((c.fr||0)/50)))}${"♡".repeat(5-Math.min(5,Math.floor((c.fr||0)/50)))} <span class="muted">(${c.fr||0}/255 · tăng khi bạn trả lời đúng lúc nó ra trận, khi thắng và khi ôn bài cùng nó. ♥ càng nhiều: thanh 絆 đầy nhanh hơn, nó gắng ra đòn dù bạn trả lời sai, gắng trụ 1 máu, tự giải trạng thái; chiêu 恩返し mạnh dần)</span></p>
    <div class="lt-statg"><span>Máu <b>${Math.max(0,c.hp)}/${st.hp}</b></span><span>Công <b>${st.atk}</b></span><span>Thủ <b>${st.def}</b></span><span>Công ĐB <b>${st.sa}</b></span><span>Thủ ĐB <b>${st.sd}</b></span><span>Tốc <b>${st.spd}</b></span></div><p class="small">${nxt}</p>
    <div class="lt-hi"><b class="jp">持ち物</b> ${c.it&&HI[c.it]?`<span><b class="jp">${HI[c.it].k}</b> ${HI[c.it].n}: ${HI[c.it].d}</span>`:`<span class="muted">chưa đeo gì</span>`}<button type="button" class="v18-btn2" data-v18="lthi" data-w="${w}" data-i="${i}">${c.it?"Đổi":"Chọn vật cầm theo"}</button></div>
    <h4>Chiêu đang dùng <small>(bấm chiêu đã học bên dưới để thay)</small></h4><div class="lt-mvl">${c.mv.map((id,j)=>mvChip(id,`data-v18="ltmvsel" data-w="${w}" data-i="${i}" data-j="${j}"`,SWAP&&SWAP.j===j&&SWAP.c===c.u,c)).join("")}</div>
    ${(c.kn||[]).length?`<h4>Chiêu đã học</h4><div class="lt-mvl">${c.kn.map((id,j)=>mvChip(id,`data-v18="ltmvkn" data-w="${w}" data-i="${i}" data-j="${j}"`,0,c)).join("")}</div>`:""}
    <div class="lt-acts">${w==="tm"&&i>0?`<button type="button" class="v18-btn2" data-v18="ltlead" data-i="${i}">Đưa lên đầu</button>`:""}${w==="tm"&&l.tm.length>1?`<button type="button" class="v18-btn2" data-v18="ltmove" data-w="tm" data-i="${i}">Cất vào kho</button>`:""}${w==="box"&&l.tm.length<6?`<button type="button" class="v18-btn2" data-v18="ltmove" data-w="box" data-i="${i}">Đưa vào đội</button>`:""}
    <button type="button" class="v18-btn2" data-v18="ltcandy" data-w="${w}" data-i="${i}" ${l.bag.ame>0?"":"disabled"}>Cho ăn <span class="jp">飴</span> (${l.bag.ame})</button>${nexts(c.sp,c.lv,0,c).length?`<button type="button" class="v18-btn2 buy" data-v18="ltevonow" data-w="${w}" data-i="${i}">Tiến hoá ngay</button>`:""}${nexts(c.sp,c.lv,1,c).some(b=>b.dk==="da")?`<button type="button" class="v18-btn2${l.bag.ishi>0?" buy":""}" data-v18="ltstone" data-w="${w}" data-i="${i}" ${l.bag.ishi>0?"":"disabled"}>Dùng <span class="jp">進化の石</span> (${l.bag.ishi||0})</button>`:""}
    ${l.tm.length+l.box.length>1?`<button type="button" class="v18-btn2 ghost" data-v18="ltfree" data-w="${w}" data-i="${i}">Thả về rừng</button>`:""}</div>
    <p class="jp small">${H(S.jx)}</p><p class="small muted">${H(S.jv)}</p></div></div>`,"det") }
function mvChip(id,attr,on,c){ const m=MV[id]; return `<button type="button" class="lt-mvc${on?" on":""}" style="--c:${A.TY[m.t].c}" ${attr}><b class="jp">${m.k}</b><small class="jp">${m.r}</small><span>${H(m.vi)} · ${A.TY[m.t].k} ${m.sp==="fr"?"sức theo thân thiết":m.p?m.p:effTxt(m)}${c&&(c.mm||{})[id]?` · 熟練 ${"★".repeat(mmLv(c,id))||"0"} (${c.mm[id]} lần)`:""}</span></button>` }
let SWAP=null;
V.act("lthi",b=>{ const l=LS(), w=b.dataset.w, i=+b.dataset.i, c=l[w][i]; if(!c) return; l.hi=l.hi||{}; modal(`<h3>Vật cầm theo cho <span class="jp">${H(SPc(c).k)}</span></h3><div class="lv-hbs">${c.it?`<button type="button" class="lv-hb" data-v18="lthiset" data-w="${w}" data-i="${i}" data-k=""><b>Tháo ra</b><small>Cất lại vào túi</small></button>`:""}${Object.entries(HI).map(([k,x])=>`<button type="button" class="lv-hb" data-v18="lthiset" data-w="${w}" data-i="${i}" data-k="${k}" ${l.hi[k]>0?"":"disabled"}><b class="jp">${x.k}</b><small class="jp">${x.r}</small><b>${x.n}</b><small>${x.d}</small><small>còn ${l.hi[k]||0}</small></button>`).join("")}</div><p class="small muted">Chế vật cầm theo ở <b>Làng linh thú → 作業台 Chế đồ</b>.</p>`) });
V.act("lthiset",b=>{ const l=LS(), w=b.dataset.w, i=+b.dataset.i, c=l[w][i], k=b.dataset.k; if(!c) return; l.hi=l.hi||{}; if(k&&!(l.hi[k]>0)) return; if(c.it) l.hi[c.it]=(l.hi[c.it]||0)+1; if(k){ l.hi[k]--; c.it=k } else delete c.it; save(); SFX.card(); monDetail(w,i) });
V.act("ltmvsel",b=>{ const l=LS(); const c=l[b.dataset.w][+b.dataset.i]; SWAP={c:c.u,j:+b.dataset.j}; monDetail(b.dataset.w,+b.dataset.i) });
V.act("ltmvkn",b=>{ const l=LS(); const w=b.dataset.w, i=+b.dataset.i; const c=l[w][i]; const j=+b.dataset.j; const slot=SWAP&&SWAP.c===c.u?SWAP.j:(c.mv.length<4?c.mv.length:c.mv.length-1);
  const nw=c.kn[j]; if(slot<c.mv.length){ const old=c.mv[slot]; c.mv[slot]=nw; c.kn[j]=old } else { c.mv.push(nw); c.kn.splice(j,1) } SWAP=null; save(); SFX.card(); monDetail(w,i) });
V.act("ltlead",b=>{ const l=LS(); const i=+b.dataset.i; const c=l.tm.splice(i,1)[0]; l.tm.unshift(c); save(); closeModal(); V.show("ltteam") });
V.act("ltmove",b=>{ const l=LS(); const w=b.dataset.w, i=+b.dataset.i; if(w==="tm"){ if(l.tm.length<=1) return; l.box.push(l.tm.splice(i,1)[0]) } else { if(l.tm.length>=6) return; l.tm.push(l.box.splice(i,1)[0]) } save(); closeModal(); V.show("ltteam") });
V.act("ltcandy",b=>{ const l=LS(); if(l.bag.ame<=0) return; const w=b.dataset.w, i=+b.dataset.i; const c=l[w][i]; l.bag.ame--; const r=gainXP(c,need(c.lv)-(c.xp||0)); SFX.lvl(); save(); r.learned.forEach(x=>safe(()=>toast(`${SPc(c).k} học được ${MV[x].k}（${MV[x].r}）`)));
  if(r.evo) evoScene([c],()=>{ closeModal(); V.show("ltteam") }); else monDetail(w,i) });
V.act("ltstone",b=>{ const l=LS(); const w=b.dataset.w, i=+b.dataset.i, c=l[w][i]; if(!c||!(l.bag.ishi>0)) return; const opts=nexts(c.sp,c.lv,1,c).filter(x=>x.dk==="da"); if(!opts.length) return;
  const doIt=to=>{ l.bag.ishi--; const from=c.sp; const r=evolve(c,to); save(); SFX.win(); const N=A.SP[to]; modal(`<div class="lt-got">${art(c,{mood:"happy"})}<h3>${H(A.SP[from].k)} đã tiến hoá thành <span class="jp">${H(N.k)}</span>!</h3><p><b class="jp">${H(N.k)}（${H(N.r)}）</b>: ${H(N.vi)} ${sayBtn(N.r)}</p>${r&&r.learned.length?`<p class="small">Học được: ${r.learned.map(x=>`<b class="jp">${MV[x].k}</b>`).join(", ")}</p>`:""}<button type="button" class="v18-btn2 buy" data-v18="ltstoneok">Tuyệt quá!</button></div>`) };
  if(opts.length===1) return doIt(opts[0].to);
  STONE_PICK=doIt; modal(`<div class="lt-evo"><p>Dùng <b class="jp">進化の石</b> cho <b class="jp">${H(SPc(c).k)}</b>. Chọn dạng tiến hoá:</p><div class="lt-evch">${opts.map(o=>`<button type="button" class="lt-mini" data-v18="ltstone2" data-to="${o.to}">${A.draw(o.to,{shiny:!!c.sh})}<small class="jp">${H(A.SP[o.to].k)}</small><span>${tyBadges(o.to,11)}</span></button>`).join("")}</div><button type="button" class="v18-btn2" data-v18="ltmx">Để sau</button></div>`,"evo") });
let STONE_PICK=null;
V.act("ltstone2",b=>{ const f=STONE_PICK; STONE_PICK=null; if(f) f(b.dataset.to) });
V.act("ltstoneok",()=>{ closeModal(); V.show("ltteam") });
/* trứng linh thú: nở bằng số câu trả lời đúng */
function help24(){ return `<div class="lt-h23 lt-h24"><h4>Mới ở v24: bạn và linh thú cùng chiến đấu</h4><ul class="lt-help">
  <li><b class="jp">絆</b>（きずな）<b>Thanh gắn kết</b> dưới máu linh thú của bạn: trả lời đúng +20 (nhanh +30), sai vẫn +8. Từ 30: bấm <b>💡 Nhờ linh thú gợi ý</b> trong câu hỏi để nó loại bớt 2 đáp án sai. Đầy 100: bấm <b>✨ Hợp lực</b> <span class="jp">合わせ技</span>, trả lời câu khó hơn một bậc; đúng thì chiêu ×1.5 và chắc chắn trúng, sai thì linh thú vẫn ra đòn bình thường.</li>
  <li><b>Thân thiết ♥</b> (5 tim, mỗi tim 51 điểm): ♥ trở lên đôi khi vẫn gắng ra đòn (sức ½) dù bạn trả lời sai · ♥♥ thanh 絆 đầy nhanh hơn và có thể trụ lại 1 máu · ♥♥♥♥ đôi khi tự giải trạng thái xấu. Có dòng tiến hoá bằng <b>thân thiết ♥♥♥ (160)</b>.</li>
  <li><b>Độ khó tự điều chỉnh</b> (chọn "Tự điều chỉnh" ở hàng Mức câu hỏi): game nhớ tỉ lệ đúng từng mức. Đúng ít thì câu dễ hơn một bậc, đúng nhiều thì thỉnh thoảng có <b>câu vượt cấp</b> (sát thương ×1.2). Sai 2 câu liền: câu gỡ dễ hơn, thêm giờ, và linh thú hay <b>hỏi lại đúng từ bạn vừa sai</b>.</li>
  <li><b>Thua người giữ đền</b> không sao: lần sau họ nương tay, đội đối thủ −2 cấp mỗi lần thua (tối đa −6). Sau trận có nút <b>🔁 Ôn lại cùng linh thú</b> các từ vừa sai: đúng thì linh thú được KN và thân thiết.</li>
  <li><b>Chiêu hiếm:</b> <span class="jp">とんぼ返り・一撃離脱・引き潮</span> đánh xong đổi linh thú · <span class="jp">突風・雄叫び</span> thổi bay (linh thú hoang bỏ chạy, người giữ đền buộc đổi) · <span class="jp">投げ飛ばす</span> đánh rồi hất văng · <span class="jp">返し技・鏡返し・倍返し</span> trả lại sát thương vừa nhận (đánh sau cùng) · <span class="jp">嘲る</span> chế nhạo 3 lượt · <span class="jp">恩返し</span> càng thân thiết càng mạnh. Đối thủ cũng dùng được, xem dòng "Sắp dùng" để né.</li>
  <li><b>Xác suất theo chỉ số</b> (chỉ số gốc càng cao xác suất càng cao, không bao giờ chắc chắn): Tốc → <span class="jp">回避</span> Né đòn · Công ĐB → <span class="jp">命中</span> Chính xác (giảm né của đối thủ, chiêu dễ trượt vẫn có cơ hội trúng) · Công + Tốc → <span class="jp">会心</span> Chí mạng · Công → <span class="jp">貫通</span> Xuyên giáp (bỏ qua ½ Thủ, xuyên cả chặn đòn) · Thủ → <span class="jp">受け流し</span> Chặn đòn (chỉ nhận 60%) · Thủ ĐB → <span class="jp">抵抗</span> Kháng hiệu ứng · Máu → <span class="jp">踏ん張り</span> Gồng trụ 1 máu (1 lần/trận). Hệ cộng thêm chút ít (風 né, 岩/鋼 chặn, 超 chính xác, 闘 chí mạng…). Ô máu đối thủ hiện "Né x%"; trả lời <b>nhanh</b> hoặc Hợp lực thì chắc chắn trúng. Xem bảng xác suất ở Đội & kho.</li>
  <li><b>Câu hỏi theo quá trình học của bạn</b> (mọi game dùng chung): ưu tiên từ bạn hay sai trong game và trong phần luyện chính, từ đến hạn ôn, dạng bài bạn đúng thấp (đọc kanji, nghe, trợ từ, ngữ pháp…), mẫu ngữ pháp của tuần đang học và mẫu hay sai. Trả lời đúng một từ bạn từng sai = <b>sửa điểm yếu</b>; sửa đủ 6 từ thì lần gặp tới là <b>linh thú hiếm, có màu lạ</b>.</li>
  <li><b>Công ĐB / Thủ ĐB</b> giờ là chỉ số riêng. Linh thú bạn tự thiết kế vẫn chỉ cần 4 chỉ số; game tự tính Công ĐB, Thủ ĐB theo bộ chiêu và hệ.</li></ul></div>` }
function help23(){ return `<div class="lt-h23"><h4>Mới ở v23: trận đấu kiểu Pokémon</h4><ul class="lt-help">
  <li><b>18 hệ</b>, khắc ×2, kháng ×½, và có hệ <b>miễn hẳn ×0</b> (ví dụ 雷 không đánh được 土, 土 không đánh được 風).</li>
  <li>Chiêu chia 3 loại: <b class="jp">物理</b>（ぶつり）Vật lý dùng Công đánh vào Thủ · <b class="jp">特殊</b>（とくしゅ）Đặc biệt dùng Công ĐB đánh vào Thủ ĐB · <b class="jp">変化</b>（へんか）Trạng thái không gây sát thương.</li>
  <li><b>Độ chính xác và PP.</b> Trả lời đúng thì chiêu vẫn có thể trượt nếu độ chính xác thấp; trả lời <b>nhanh</b> thì chắc chắn trúng và chí mạng. Mỗi chiêu dùng được số lần PP mỗi trận; hết PP thì trả lời một câu để hồi.</li>
  <li><b>Trạng thái:</b> <span class="jp">火傷</span> bỏng (mất 1/16 máu mỗi lượt, đòn Vật lý còn ½) · <span class="jp">麻痺</span> tê (Tốc ½, 25% đứng im) · <span class="jp">眠り</span> ngủ · <span class="jp">毒</span> độc (mất 1/8) · <span class="jp">猛毒</span> độc nặng (tăng dần) · <span class="jp">氷</span> đóng băng · <span class="jp">混乱</span> lú lẫn (33% tự đánh mình). Linh thú của bạn đang ngủ, đóng băng, tê hay lú lẫn: trả lời <b>nhanh</b> thì vượt qua được.</li>
  <li><b>Thời tiết</b> 5 lượt: <span class="jp">雨</span> mưa (水 mạnh, 火 yếu) · <span class="jp">晴れ</span> nắng (火 mạnh, 水 yếu) · <span class="jp">砂嵐</span> bão cát · <span class="jp">雪</span> tuyết. Ở 雷山 trời luôn mưa lúc vào trận.</li>
  <li><b>Đặc tính</b> <span class="jp">特性</span>: mỗi linh thú có một khả năng luôn bật (hiện cạnh hệ trong trận; xem giải thích ở Đội & kho). <b>Tính cách</b> tăng một chỉ số 10% và giảm một chỉ số 10%.</li>
  <li><b>Thân thiết</b> tăng mỗi câu bạn trả lời đúng khi linh thú đang ra trận. <b>Trứng</b> nở sau 30 câu đúng. <b class="jp">進化の石</b> đá tiến hoá dùng cho linh thú cần đá.</li></ul></div>` }
function eggTick(l){ if(l.stk===20&&l.d20!==today()){ l.d20=today(); l.bag.ishi=(l.bag.ishi||0)+1; safe(()=>toast("Chuỗi đúng 20! Nhận 1 進化の石 Đá tiến hoá")) } if(l.egg&&l.egg.n<l.egg.need) l.egg.n++ }
function eggBox(l){ if(!l.egg) return ""; const r=Math.min(1,l.egg.n/l.egg.need); return `<div class="lt-egg"><span class="lt-eggi${r>=1?" rdy":""}">🥚</span><div><b>Trứng linh thú</b> <span class="jp">卵（たまご）</span><div class="lt-hpb"><b style="width:${Math.round(r*100)}%"></b></div><small>${r>=1?"Trứng đang rung lên!":`Trả lời đúng thêm ${l.egg.need-l.egg.n} câu trong trận để trứng nở.`}</small></div>${r>=1?`<button type="button" class="v18-btn2 buy" data-v18="ltegg">Ấp nở!</button>`:""}</div>` }
V.act("ltegg",()=>{ const l=LS(); if(!l.egg||l.egg.n<l.egg.need) return; let top=0; while(top<6&&l.bd[top]) top++; const pool=[]; for(let i=0;i<=Math.min(top,6);i++) Object.keys(AREA[i].w).concat(Object.keys(AREA[i].nt||{})).forEach(sp=>{ const S=A.SP[sp]; if(S&&!S.pv&&!S.leg) pool.push(sp) });
  const eg=l.egg; const fresh=pool.filter(sp=>l.dex[sp]!==2); const sp=eg.sp&&A.SP[eg.sp]?eg.sp:pick(fresh.length?fresh:pool.length?pool:["futaba"]); const r=Math.random(); const c=newMon(sp,5,{sh:eg.sp?(Math.random()<(eg.sh||.03)?(r<.2?3:r<.5?2:1):0):r<.02?3:r<.06?2:r<.14?1:0}); const c2=newMon(sp,5); c.iv=eg.iv&&eg.iv.length===6?eg.iv.slice():c.iv.map((v,i)=>Math.max(v,c2.iv[i])); if(eg.pe&&PE[eg.pe]) c.pe=eg.pe; if(eg.mv&&MV[eg.mv]&&!c.mv.includes(eg.mv)){ if(c.mv.length<4) c.mv.push(eg.mv); else c.kn.push(eg.mv) } c.fr=60; c.hp=mx(c);
  l.egg=null; l.bag.ishi=(l.bag.ishi||0)+1; l.dex[sp]=2; if(c.sh) l.shd[sp]=1; if(l.tm.length<6) l.tm.push(c); else l.box.push(c); save(); SFX.win();
  modal(`<div class="lt-got">${art(c,{mood:"happy"})}<h3>Trứng nở ra <span class="jp">${H(A.SP[sp].k)}</span>${c.sh?" ✦":""}!</h3><p><b class="jp">${H(A.SP[sp].k)}（${H(A.SP[sp].r)}）</b>: ${H(A.SP[sp].vi)} ${sayBtn(A.SP[sp].r)}</p><p class="small">${eg.sp?`Nó thừa hưởng chỉ số tốt của bố mẹ${eg.mv&&MV[eg.mv]?` và biết sẵn chiêu <b class="jp">${MV[eg.mv].k}</b>`:""}.`:"Linh thú nở từ trứng có chỉ số cá thể tốt hơn và thân thiết sẵn với bạn."} Bạn cũng nhận 1 <b class="jp">進化の石</b>.</p><button type="button" class="v18-btn2 buy" data-v18="ltmx">Chào bạn mới!</button></div>`); V.show("lt") });
V.act("ltqlv",b=>{ const l=LS(); l.qlv=b.dataset.k; save(); V.show("lt") });
function qlvBox(l){ const cur=l.qlv||"auto"; return `${!l.gq&&(l.win||0)<8?`<div class="lt-guidecta">📘 <span>Mới chơi? Đọc <b>hướng dẫn cho người mới</b> để hiểu hệ, chỉ số, chiêu thức… chơi sẽ vui hơn. Làm bài kiểm tra cuối hướng dẫn để nhận quà.</span><button type="button" class="v18-btn2 buy" data-v18="ltgo" data-s="ltguide">Xem hướng dẫn</button></div>`:""}<div class="lt-qlv"><span>Mức câu hỏi trong trận:</span>${[["auto","Tự điều chỉnh"],["n5","N5"],["n4","N4"],["n3","N3"]].map(([k,n])=>`<button type="button" class="v18-btn2${cur===k?" buy":""}" data-v18="ltqlv" data-k="${k}">${n}</button>`).join("")}<span class="lt-qsp"></span><button type="button" class="v18-btn2" data-v18="ltgo" data-s="ltanh">🎨 Đổi hình & thêm linh thú</button><button type="button" class="v18-btn2" data-v18="ltgo" data-s="ltguide">📘 Hướng dẫn chơi</button>${safe(()=>V.weakNote(),"")}<small class="lt-qad">🎯 Sửa từ yếu ${l.fx||0}/${FIXN} tới linh thú hiếm${l.lure?` · <b>đang có ${l.lure} lượt linh thú hiếm chờ bạn!</b>`:""}. ${cur==="auto"?"Tự điều chỉnh theo vùng và theo tỉ lệ đúng của bạn. ":"Cố định mức này, không tự hạ/nâng. "}${adSummary(l)}</small></div>` }
V.act("ltevpick",b=>{ if(EVO_PICK) EVO_PICK(b.dataset.to) });
V.act("ltevlater",()=>{ if(EVO_PICK) EVO_PICK(null) });
V.act("ltevonow",b=>{ const l=LS(); const c=l[b.dataset.w][+b.dataset.i]; evoScene([c],()=>{ closeModal(); V.show("ltteam") }) });
V.act("ltfree",b=>{ const l=LS(); const w=b.dataset.w, i=+b.dataset.i; const c=l[w][i]; if(c.it){ l.hi=l.hi||{}; l.hi[c.it]=(l.hi[c.it]||0)+1; delete c.it } if(!confirm(`Thả ${SPc(c).k} về rừng? Không lấy lại được.`)) return; l[w].splice(i,1); if(!l.tm.length&&l.box.length) l.tm.push(l.box.shift()); save(); closeModal(); V.show("ltteam") });

/* ================= SỔ LINH THÚ ================= */
V.screen("ltdex",function(m){ T("Sổ linh thú"); const l=LS(); const caught=A.LIST.filter(id=>l.dex[id]===2).length;
  m.innerHTML=`<div class="v18-wrap lt-wrap"><h3><span class="jp">図鑑（ずかん）</span> Sổ linh thú <small>đã bắt ${caught}/${A.LIST.length} · màu hiếm ${Object.keys(l.shd).length}</small></h3><p class="small muted">Mỗi linh thú là một từ. Bấm vào con đã gặp để nghe cách đọc, xem nghĩa và câu ví dụ. <button type="button" class="v18-btn2" data-v18="ltgo" data-s="ltanh">🎨 Đổi hình & thêm linh thú</button></p>
  <div class="lt-dex">${A.LIST.map((id,i)=>{ const d=l.dex[id]||0, S=A.SP[id]; return `<button type="button" class="lt-mini${d?"":" un"}" data-v18="ltdexd" data-sp="${id}" ${d?"":"disabled"}><em class="no">${String(i+1).padStart(3,"0")}</em>${d?A.draw(id,{shiny:!!l.shd[id]}):A.sil(id)}<small class="jp">${d?S.k:"？？？"}</small>${d===2?'<i class="lt-caught"></i>':""}</button>` }).join("")}</div></div>` });
V.act("ltdexd",b=>{ const sp=b.dataset.sp, S=A.SP[sp], l=LS(); if(!l.dex[sp]) return; const where=AREA.filter(a=>a.w[sp]||(a.nt||{})[sp]).map(a=>`<span class="jp">${a.jp}</span> ${a.n}${!a.w[sp]?" (đêm)":""}`).join(", ")||(sp==="kirin"?"Trên mây, khi chuỗi đúng ≥ 15":sp==="ryuu"?"Thác Rồng sau khi thắng trưởng lão; đợt 50 Vượt Vũ Môn":"Tiến hoá từ dạng trước");
  let s=sp; while(A.SP[s].pv&&A.SP[A.SP[s].pv]) s=A.SP[s].pv; const rows=[[s]], lab={}; for(let k=0;k<4;k++){ const nx=[]; rows[k].forEach(x=>branches(x).forEach(b=>{ if(!nx.includes(b.to)){ nx.push(b.to); lab[b.to]=`Lv ${b.ev}${b.dk==="dem"?" · đêm":b.dk==="ngay"?" · ngày":b.dk==="da"?" · đá":""}` } })); if(!nx.length) break; rows.push(nx) } const chain=[].concat(...rows);
  modal(`<div class="lt-det"><div class="lt-detA">${A.draw(sp,{shiny:!!l.shd[sp]})}<div class="jp lt-nm">${S.k}<small>${S.r}</small></div><div>${tyBadges(sp)}</div>${l.dex[sp]===2?'<p class="small">✔ Đã bắt</p>':'<p class="small muted">Mới gặp, chưa bắt</p>'}</div><div class="lt-detB">
   <p><b class="jp">${S.k}（${S.r}）</b>: ${H(S.vi)} ${sayBtn(S.r)}</p>${S.d?`<p>${H(S.d)}</p>`:""}${S.jx?`<p class="jp">${H(S.jx)} ${sayBtn(S.jx)}</p><p class="small muted">${H(S.jv)}</p>`:""}
   <p class="small">Gặp ở: ${where}</p>${chain.length>1?`<div class="lt-chain">${rows.map(g=>`<div class="lt-chg">${g.map(x=>`<span>${l.dex[x]?A.draw(x):A.sil(x)}<small class="jp">${l.dex[x]?H(A.SP[x].k):"？"}</small>${lab[x]?`<em>${lab[x]}</em>`:""}</span>`).join("")}</div>`).join("<b>›</b>")}</div>`:""}
   <p class="small">Chỉ số gốc: Máu ${S.b[0]} · Công ${S.b[1]} · Thủ ${S.b[2]} · Tốc ${S.b[3]}</p></div></div>`,"det") });

/* ================= CỬA HÀNG & HƯỚNG DẪN ================= */
V.screen("ltshop",function(m){ T("Cửa hàng"); const l=LS();
  m.innerHTML=`<div class="v18-wrap lt-wrap"><h3><span class="jp">お店（おみせ）</span> Cửa hàng <small>dùng xu của sổ</small></h3><div class="lt-shop">${["fuda","suzu","kin","kusuri","mizu"].map(k=>{ const I=ITEM[k]; return `<div class="lt-shi"><b class="jp">${I.k}</b><small class="jp">${I.r}</small><span>${H(I.n)}</span><p class="small muted">${H(I.d)}</p><span>Đang có: ${l.bag[k]||0}</span><button type="button" class="v18-btn2 buy" data-v18="ltbuy" data-k="${k}" ${V.coins()>=I.p?"":"disabled"}>Mua · ${I.p} xu</button></div>` }).join("")}</div>
  <p class="small muted"><b class="jp">飴</b> kẹo chữ không bán: nhận 2 viên mỗi ngày khi xong nhiệm vụ học trong sổ, và khi thắng người giữ đền.</p></div>` });
V.act("ltbuy",b=>{ const k=b.dataset.k, I=ITEM[k]; if(!V.spend(I.p)) return safe(()=>toast("Chưa đủ xu — làm bài trong sổ để kiếm thêm")); LS().bag[k]++; save(); V.show("ltshop") });
/* ================= v23: chơi lại từ đầu ================= */
const NEWK=["st","tm","box","bag","vil","run","stk","win","cat","bd","egg","eg1","tut"];
const cp=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x));
function snapLT(l){ const o={t:Date.now(),n:l.tm.length+l.box.length}; NEWK.forEach(k=>{ if(l[k]!==undefined) o[k]=cp(l[k]) }); return o }
function putLT(l,o){ const d=LDEF(); NEWK.forEach(k=>{ if(o&&o[k]!==undefined) l[k]=cp(o[k]); else if(d[k]!==undefined) l[k]=cp(d[k]); else delete l[k] }) }
V.screen("ltnew",function(m){ T("Chơi lại từ đầu"); const l=LS(); const n=l.tm.length+l.box.length, nd=Object.values(l.dex).filter(v=>v>=2).length, nb=Object.keys(l.bd).length;
  m.innerHTML=`<div class="v18-wrap lt-wrap"><h3>🔄 Chơi lại từ đầu</h3><p>Bắt đầu một hành trình mới: chọn lại linh thú khởi đầu, đi lại từ <b>Chương 1</b>.</p>
  <div class="lt-newg"><div><b>Sẽ làm mới</b><ul><li>Đội & kho: ${n} linh thú</li><li>Túi đồ, làng linh thú, trứng</li><li>Huy hiệu khu rừng (${nb}) và chương truyện</li><li>Lượt Vượt Vũ Môn đang dở, chuỗi trả lời đúng</li></ul></div>
  <div><b>Vẫn giữ</b><ul><li>📖 Sổ linh thú (${nd} loài đã bắt), kỷ lục</li><li>🎨 Hình & linh thú bạn tự thiết kế</li><li>Mức câu hỏi, tiến độ học các phần khác</li></ul></div></div>
  ${l.cu&&l.cu.st?`<div class="lt-undo"><span>Đang cất 1 lượt chơi cũ (${l.cu.n||0} linh thú).</span><button type="button" class="v18-btn2" data-v18="ltundo">↩ Đổi về lượt chơi cũ</button></div>`:""}<p class="small muted">Lượt chơi hiện tại được cất lại 1 bản. Ở màn chọn linh thú khởi đầu có nút <b>↩ Lấy lại lượt chơi cũ</b> nếu bạn đổi ý.</p>
  <div class="lt-nav"><button type="button" class="v18-btn2 buy" data-v18="ltnewok">🔄 Chơi lại, chọn linh thú khởi đầu</button><button type="button" class="v18-btn2" data-v18="ltgo" data-s="lt">Huỷ</button></div></div>` });
V.act("ltnewok",()=>{ const l=LS(); if(l.st) l.cu=snapLT(l); putLT(l,null); save(); V.show("lt") });
V.act("ltundo",()=>{ const l=LS(); const o=l.cu; if(!o||!o.st) return; const now=l.st?snapLT(l):null; putLT(l,o); if(now) l.cu=now; else delete l.cu; save(); V.show("lt") });
V.screen("lthelp",function(m){ T("Cách chơi"); const ts=Object.keys(A.TY).filter(t=>t!=="none");
  m.innerHTML=`<div class="v18-wrap lt-wrap"><h3>Tra cứu cách chơi</h3><p><button type="button" class="v18-btn2 buy" data-v18="ltgo" data-s="ltguide">📘 Hướng dẫn cho người mới (từng bước, có bảng hệ bấm thử)</button></p>${help32()}${help24()}${help23()}<ul class="lt-help">
  <li><b>Ra đòn = trả lời câu hỏi.</b> Chọn chiêu xong sẽ hiện một câu tiếng Nhật. Đúng thì đòn trúng, đúng trong 35% thời gian đầu thì <b>chí mạng ×1.5</b>, sai thì trượt và bạn thấy ngay đáp án.</li>
  <li><b>Chiêu càng mạnh, câu càng khó.</b> Chiêu sức ≤ 50 hỏi câu dễ (nghĩa, từ). Chiêu 55–80 hỏi câu vừa (cách đọc, nghe). Chiêu ≥ 85 hỏi câu khó (điền từ, trợ từ, ngữ pháp).</li>
  <li><b>Xem ý định của đối thủ.</b> Dòng "Sắp dùng" cho biết chiêu tiếp theo của nó. Thấy ×2 thì nên đổi sang linh thú chịu được hệ đó.</li>
  <li><b>Bắt linh thú:</b> đánh cho yếu, ru ngủ hoặc làm tê, rồi ném bùa và trả lời đúng một câu vừa. Bùa chuông và bùa vàng dễ bắt hơn.</li>
  <li><b>Bị ngủ hay bị tê?</b> Linh thú của bạn vẫn ra đòn được nếu bạn trả lời đúng, và trả lời đúng sẽ đánh thức nó.</li>
  <li><b>Lên cấp → học chiêu mới → tiến hoá.</b> Chuỗi 3 dạng tiến hoá ở Lv 12 và 26, chuỗi 2 dạng ở Lv 18. Chiêu đặc trưng của dạng cuối có hoạt cảnh tuyệt chiêu riêng.</li>
  <li><b>Màu hiếm ✦:</b> trung bình 1/80. Chuỗi trả lời đúng càng dài, cơ hội càng cao (tối đa gấp 4 lần).</li>
  <li><b>Từ trả lời sai</b> được ghi lại. Cuối trận bấm "Đưa vào ôn tập" để chúng quay lại trong lịch ôn của sổ.</li></ul>
  <h3>Bảng hệ <small>hàng = hệ của chiêu, cột = hệ của linh thú bị đánh</small></h3><div class="lt-chart"><table><tr><th></th>${ts.map(t=>`<th>${A.badge(t,11)}</th>`).join("")}</tr>${ts.map(a=>`<tr><th>${A.badge(a,11)}</th>${ts.map(d=>{ const v=A.mult(a,[d]); return `<td class="${v>1?"up":v<1?"dn":""}">${v>1?"×2":v<1?"½":""}</td>` }).join("")}</tr>`).join("")}</table></div>
  <p class="small muted">Linh thú hai hệ thì nhân cả hai: chiêu ×2 vào cả hai hệ thành ×4. Chiêu cùng hệ với linh thú dùng nó mạnh thêm 25%.</p></div>` });


/* ================= LÀNG LINH THÚ 里（さと）— linh thú trong kho làm việc ================= */
const STN=[{k:"hatake",jp:"畑",r:"はたけ",n:"Ruộng",t:["plant","earth","bug","rock"],out:"kusuri",per:1,d:"Hệ 草 / 土 / 虫 / 岩 trồng thảo dược → 薬 thuốc",c:"#5FA85A"},
  {k:"ido",jp:"井戸",r:"いど",n:"Giếng",t:["water","ice","poison","dragon"],out:"mizu",per:.5,d:"Hệ 水 / 氷 / 毒 / 竜 múc nước → 湧き水 nước suối thiêng (2 phần ra 1 chai)",c:"#3D9BFF"},
  {k:"koubou",jp:"工房",r:"こうぼう",n:"Xưởng",t:["fire","elec","steel","fight"],out:"fuda",per:1,d:"Hệ 火 / 雷 / 鋼 / 闘 viết bùa → お札, thỉnh thoảng ra 鈴",c:"#E8590C"},
  {k:"mihari",jp:"見張り台",r:"みはりだい",n:"Chòi canh",t:["air","light","shadow","ghost","psychic","none"],out:"coin",per:6,d:"Hệ 風 / 光 / 影 / 霊 / 超 / 無 đi tuần nhặt xu (mỗi phần 6 xu)",c:"#7B6CFF"},
  {k:"hayashi",jp:"林",r:"はやし",n:"Rừng gỗ",t:["bug","fight","none"],out:"m:go",per:1,d:"Hệ 虫 / 闘 / 無 đốn cây → 木材 gỗ",c:"#8a9a3c"},
  {k:"saiseki",jp:"採石場",r:"さいせきじょう",n:"Mỏ đá",t:["rock","steel","poison"],out:"m:da",per:1,d:"Hệ 岩 / 鋼 / 毒 khai đá → 石材 đá",c:"#8d97a6"},
  {k:"horaana",jp:"洞穴",r:"ほらあな",n:"Hang tinh thể",t:["psychic","ghost","ice","dragon"],out:"m:tt",per:.34,d:"Hệ 超 / 霊 / 氷 / 竜 tìm trong hang → 水晶 tinh thể (3 phần ra 1)",c:"#3fa9d8"}];
const CAP=12, stLv=k=>{ const v=LS().vil; return Math.min(3,(v.lv&&v.lv[k])||1) }, capOf=k=>CAP+6*(stLv(k)-1);
const rate=c=>.5+c.lv/20;
function vilTick(){ const l=LS(), v=l.vil; if(!v.a) v.a={}; if(!v.acc) v.acc={}; const now=Date.now(); if(!v.t){ v.t=now; return }
  const ids=new Set(l.box.map(c=>c.u)); Object.keys(v.a).forEach(u=>{ if(!ids.has(u)) delete v.a[u] }); if(v.ex&&!v.ex.us.some(u=>ids.has(u)||l.tm.some(c=>c.u===u))) v.ex=null;
  let h=Math.min(12,(now-v.t)/3.6e6)+(v.bo||0)/60; v.bo=0; v.t=now; if(h<=0) return;
  STN.forEach(st=>{ const ws=l.box.filter(c=>v.a[c.u]===st.k); const r=ws.reduce((a,c)=>a+rate(c),0); v.acc[st.k]=Math.max(v.acc[st.k]||0,Math.min(capOf(st.k),(v.acc[st.k]||0)+r*h*(1+.25*(stLv(st.k)-1)))) }) }
function vilReady(){ const v=LS().vil; return STN.some(st=>!st.out.startsWith("m:")&&(v.acc&&v.acc[st.k]||0)>=1) }
V.screen("ltvil",function(m){ T("Làng linh thú"); vilTick(); const l=LS(), v=l.vil, STN2=STN.filter(s=>!s.out.startsWith("m:")); Object.keys(v.a||{}).forEach(u=>{ if(!STN2.some(s=>s.k===v.a[u])) delete v.a[u] }); save();
  m.innerHTML=`<div class="v18-wrap lt-wrap"><h3><span class="jp">里（さと）</span> Làng linh thú</h3><p class="small muted">Linh thú trong <b>kho</b> được giao việc theo hệ. Đồ làm ra tự tích theo thời gian thật (tối đa ${CAP} phần mỗi chỗ, khoảng nửa ngày). Mỗi câu trả lời đúng khi học trong sổ cho cả làng thêm 3 phút làm việc${v.bo?` · đang dồn <b>${Math.round(v.bo)} phút</b>`:""}.</p>
  <div class="lt-vil">${STN2.map(st=>{ const ws=l.box.filter(c=>v.a[c.u]===st.k); const acc=v.acc[st.k]||0; const r=ws.reduce((a,c)=>a+rate(c),0);
    return `<div class="lt-stn" style="--c:${st.c}"><div class="lt-stnh"><b class="jp">${st.jp}</b><small class="jp">${st.r}</small><span>${st.n}</span></div><p class="small">${st.d}</p>
      <div class="lt-wk">${ws.map(c=>`<button type="button" class="lt-wkm" data-v18="ltunwork" data-u="${c.u}" title="Cho nghỉ">${art(c)}<small>Lv ${c.lv}</small></button>`).join("")}${ws.length<3?`<button type="button" class="lt-wkm add" data-v18="ltwork" data-k="${st.k}">＋<small>giao việc</small></button>`:""}</div>
      <div class="lt-hpb big"><b style="width:${Math.round(100*acc/CAP)}%;background:${st.c}"></b></div><div class="small">${acc.toFixed(1)}/${CAP} phần · ${r?`${r.toFixed(1)} phần/giờ`:"chưa có ai làm"}</div>
      <button type="button" class="v18-btn2 buy" data-v18="lthv" data-k="${st.k}" ${acc>=1?"":"disabled"}>Thu hoạch ${Math.floor(acc*(st.out==="mizu"?.5:1)*(st.out==="coin"?6:1))||""} ${st.out==="coin"?"xu":ITEM[st.out].k}</button></div>` }).join("")}</div>
  ${l.box.length?"":`<p class="lt-warn">Kho đang trống. Khi đội đủ 6 con, linh thú mới bắt sẽ vào kho, hoặc bạn tự cất bớt ở màn Đội & kho, rồi quay lại giao việc.</p>`}</div>` });
V.screen("ltvilBack",()=>V.show("lt"));
V.act("ltwork",b=>{ const l=LS(), st=STN.find(x=>x.k===b.dataset.k); const ok=l.box.filter(c=>!l.vil.a[c.u]&&SPc(c).t.some(t=>st.t.includes(t)));
  modal(`<h3>Giao việc ở <span class="jp">${st.jp}</span> ${st.n}</h3><p class="small muted">Chỉ linh thú hệ ${st.t.map(t=>A.TY[t].k).join(" / ")} đang ở kho làm được việc này. Cấp càng cao làm càng nhanh.</p>${ok.length?`<div class="lt-swl">${ok.map(c=>`<button type="button" class="lt-swb" data-v18="ltdowork" data-u="${c.u}" data-k="${st.k}">${art(c)}<b>${nm(c)} Lv ${c.lv}</b><small>${tyBadges(c.sp,9)}</small><small>${rate(c).toFixed(2)} phần/giờ</small></button>`).join("")}</div>`:`<p>Chưa có linh thú hợp hệ trong kho.</p>`}`) });
V.act("ltdowork",b=>{ vilTick(); const l=LS(); l.vil.a[b.dataset.u]=b.dataset.k; save(); closeModal(); SFX.card(); if(!(window.LTGAME.vilRe&&LTGAME.vilRe())) V.show("ltvil") });
V.act("ltunwork",b=>{ vilTick(); const l=LS(); delete l.vil.a[b.dataset.u]; save(); if(!(window.LTGAME.vilRe&&LTGAME.vilRe())) V.show("ltvil") });
V.act("lthv",b=>{ vilTick(); const l=LS(), st=STN.find(x=>x.k===b.dataset.k); const acc=l.vil.acc[st.k]||0; const n=Math.floor(acc); if(n<1) return;
  let got; const back=()=>{ if(!(window.LTGAME.vilRe&&LTGAME.vilRe())) V.show("ltvil") }; if(st.out.startsWith("m:")){ const x=Math.floor(n*st.per); if(x<1) return; const mk=st.out.slice(2); l.mt=l.mt||{go:0,da:0,qua:0,tt:0}; l.mt[mk]=(l.mt[mk]||0)+x; l.vil.acc[st.k]=acc-x/st.per; save(); SFX.coin(); safe(()=>toast("Thu hoạch: "+x+" "+({go:"木材",da:"石材",tt:"水晶"})[mk])); return back() } if(st.out==="coin"){ const x=n*st.per; V.earn(x,"làng linh thú"); got=`${x} xu` } else if(st.out==="mizu"){ const x=Math.floor(n*st.per); if(x<1) return; l.bag.mizu+=x; l.vil.acc[st.k]=acc-x/st.per; got=`${x} 湧き水`; save(); SFX.coin(); safe(()=>toast("Thu hoạch: "+got)); return back() }
  else { l.bag[st.out]+=n; got=`${n} ${ITEM[st.out].k}`; if(st.out==="fuda"){ const s2=[...Array(n)].filter(()=>Math.random()<.12).length; if(s2){ l.bag.suzu+=s2; got+=` + ${s2} 鈴` } } }
  l.vil.acc[st.k]=acc-n; save(); SFX.coin(); safe(()=>toast("Thu hoạch: "+got)); back() });
safe(()=>{ const _oa=V13.onAnswer; if(typeof _oa!=="function") return; V13.onAnswer=function(fb){ const r=_oa.apply(this,arguments); try{ const ov=$("#v18"); if(fb&&fb.ok&&!(ov&&!ov.hidden)){ const l=LS(); if(l.st){ l.vil.bo=Math.min(240,(l.vil.bo||0)+3) } } }catch(e){} return r } });

/* ================= gắn vào sảnh trò chơi và trang Hôm nay ================= */
function hubCard(){ const l=LS(); const caught=A.LIST.filter(id=>l.dex[id]===2).length; const lead=l.tm[0];
  return `<button type="button" class="v18-gcard lt-gcard" data-v18="ltopen"><div class="v18-gart lt-gart">${bgArea("satoyama",false)}<div class="lt-gmons">${A.draw(lead?lead.sp:"futaba",{shiny:lead&&!!lead.sh})}${A.draw(lead?"komainu":"hinoko")}${A.draw(lead?"kasa":"shizuku")}</div></div>
    <div class="v18-gtx"><div class="jp v18-gjp">言霊の森</div><h3>Rừng Linh thú (bắt & nuôi linh thú)</h3><p>34 linh thú tự thiết kế, tên mỗi con là một từ tiếng Nhật. Trả lời đúng để ra đòn, ném bùa để bắt, nuôi lên cấp cho tiến hoá, thắng người giữ đền. Có thêm chế độ Vượt Vũ Môn 50 đợt.</p>
    <div class="v18-gst">${l.st?`Sổ linh thú ${caught}/${A.LIST.length} · ${Object.keys(l.bd).length}/7 huy hiệu · kỷ lục đợt ${l.bw||0}`:"Chưa bắt đầu · chọn bạn đồng hành đầu tiên"}</div></div></button>` }
V.act("ltopen",()=>V.show("lt"));
function inject(){ const g=$("#v18main .v18-games"); if(g&&!$(".lt-gcard",g)){ g.insertAdjacentHTML("beforeend",hubCard()) }
  const pr=$(".v18-promo:not(.lt-promo)"); if(pr&&!$(".lt-promo")) pr.insertAdjacentHTML("beforebegin",promoHTML()) }
safe(()=>{ new MutationObserver(()=>safe(inject)).observe(document.body,{childList:true,subtree:true}) });
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-v18open]"); if(!b||b.dataset.v18open!=="lt") return; setTimeout(()=>safe(()=>V.show("lt")),0) });
function promoHTML(){ const l=LS(); const caught=A.LIST.filter(id=>l.dex[id]===2).length; const lead=l.tm[0];
  const trio=lead?[lead.sp,(l.tm[1]||{}).sp||"komainu",(l.tm[2]||{}).sp||"kasa"]:["futaba","hinoko","shizuku"];
  return `<section class="sheet v18-promo lt-promo"><div class="v18-pra">${bgArea("satoyama",isNight())}<div class="lt-gmons">${trio.map((sp,i)=>A.draw(sp,{shiny:i===0&&lead&&!!lead.sh})).join("")}</div></div>
  <div class="v18-prt"><div class="eyebrow">Mới · v20 · trò chơi thứ ba</div><h3 style="margin:2px 0 6px">🌸 Rừng Linh thú <span class="jp">言霊の森</span></h3>
  <p class="small muted" style="margin:0 0 8px">Bắt và nuôi ${A.LIST.length} linh thú, tên mỗi con là một từ tiếng Nhật. Mỗi đòn đánh, mỗi lần ném bùa là một câu hỏi; lên cấp thì tiến hoá. Có Hành trình 7 vùng, Vượt Vũ Môn 50 đợt và Làng linh thú.</p>
  <div class="small lt-pstat">${l.st?`<span>Sổ linh thú <b>${caught}/${A.LIST.length}</b></span><span>Huy hiệu <b>${Object.keys(l.bd).length}/7</b></span><span>Kỷ lục Vượt Vũ Môn <b>đợt ${l.bw||0}</b></span>`:`<span>Chưa bắt đầu: vào để chọn bạn đồng hành đầu tiên.</span>`}</div>
  <div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" data-v18open="lt">🌸 Vào Rừng Linh thú</button></div></div></section>` }
const _render=window.render;
if(typeof _render==="function") window.render=function(){ const r=_render.apply(this,arguments); safe(()=>{ const pr=$("#main .v18-promo:not(.lt-promo)"); if(pr&&!$("#main .lt-promo")) pr.insertAdjacentHTML("beforebegin",promoHTML()) }); safe(()=>{ if(typeof view!=="undefined"&&view==="today"){ const t=$("#main .v18-today"); if(t&&!$("[data-v18open='lt']",t)){ const l=LS(); t.insertAdjacentHTML("beforeend",`<button type="button" data-v18open="lt"><span>🌸</span><b>Rừng Linh thú</b><small>${l.st?`sổ ${A.LIST.filter(id=>l.dex[id]===2).length}/${A.LIST.length}`:"bắt & nuôi linh thú"}</small></button>`) } } }); return r };
/* chấm một câu hỏi ngoài trận: ghi vào lịch ôn, chuỗi đúng, trứng, thân thiết */
function gradeOut(q,ok){ V.gradeQ(q,ok); const l=LS(); if(ok){ l.stk++; if(l.stk>l.best) l.best=l.stk; eggTick(l); const c=l.tm[0]; if(c) c.fr=Math.min(255,(c.fr||0)+1) } else l.stk=0; save() }
window.LTGAME={HI,x38:{inflict:(k,w)=>inflict(k,w,true),boost,quick,paint:()=>paint(),popNum,panel,evoScene,modal,closeModal,runAll:()=>B,setB:b=>{B=b},CHARMS,bgArea,tyBadges,teamStrip,hpCls,sayBtn,wpick,spawnTable,RW,vilReady,RKN,ruleNow,abOf,DONE:d=>{DONE=d},T,hitFx,msg},x36:{save,newMon,wildMon,mx,art,nm,SPc,tyBadges,modal,closeModal,hearts,isNight,evoFor,shinyRoll,bst,KQ,gainXP,need,rate,STN,vilTick,capOf,stLv,grade:gradeOut},ITEM,PE,ougi,quick:()=>QQ,ask:()=>QT,opt:OPTS,help32,LS,MV,AREA,LSET,newMon,stat,gainXP,evolve,begin,cost,branches,nexts,spRatioOf,b6,hearts,qFor,prof6,PRB,save:()=>save(),bt:()=>B};
})();
