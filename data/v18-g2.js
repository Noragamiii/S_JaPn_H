/* Sổ luyện N3 — v18 Game 2 「言葉の塔」 Tháp Bài (lối chơi kiểu Slay the Spire)
   v33: làm lại toàn bộ hình ảnh và thao tác (sân canvas LTSAN, tay bài kéo thả, nhiều quái một trận, bản đồ giấy da); hình trong data/v33-thap.js.
   v35: cơ chế roguelike (役 ghép bộ từ, phước thần, đặt cược, quà khởi đầu, 段, thư phòng, thử thách ngày).
   Chọn N5 / N4 / N3 → bản đồ 13 phòng rẽ nhánh → đánh quái bằng lá bài tiếng Nhật (3 năng lượng, rút 5 lá,
   quái báo trước ý định) → nhận thẻ từ mới / bùa → điểm nghỉ để ôn → boss cuối chương. */
(function(){
"use strict";
const V=window.V18, A=window.V18ART; if(!V||!A||!window.G2U) return;
const {$,$$,safe,pick,rnd,clamp,nf,shuf,bare,isKj,short}=V.util;
const M=V.M, SFX=V.sfx;
const LV={n5:{n:"N5",d:"Từ vựng N5 · mới bắt đầu",hp:70,boss:"kingslime",norm:["slime","rat","shroom","bat","frog","wisp"],elite:["kappa","goblin","boar"],bg:["forest","swamp"]},
          n4:{n:"N4",d:"Từ vựng N4 · trợ từ",hp:66,boss:"silverwolf",norm:["wolf","rat","croc","cat","hornet","goblin","wisp"],elite:["golem","spider","jinn"],bg:["swamp","plain"]},
          n3:{n:"N3",d:"1800 từ N3 · ngữ pháp N3",hp:62,boss:"dragon",norm:["wolf","goblin","spider","skeleton","scorpion","mummy","ghoul","salamander","wyvern"],elite:["darkknight","lavagolem","tengu","rider","yeti","spectre"],bg:["cave","ruins","volcano"]}};
/* ---------- lá bài ---------- */
const CARD={
  strike:{n:"Chém",jp:"斬",ty:"atk",c:1,r:0,d:u=>`Gây ${u?9:6} sát thương`},
  twin:{n:"Song kiếm",jp:"双",ty:"atk",c:1,r:1,d:u=>`Gây ${u?5:4} sát thương 2 lần`},
  sweep:{n:"Quét ngang",jp:"払",ty:"atk",c:1,r:1,d:u=>`Gây ${u?7:5} sát thương cho mọi quái, rút 1 lá`},
  dart:{n:"Phi tiêu độc",jp:"毒",ty:"atk",c:1,r:1,d:u=>`Gây ${u?4:3} sát thương, ${u?4:3} Độc`},
  bash:{n:"Đập vỡ",jp:"砕",ty:"atk",c:2,r:0,d:u=>`Gây ${u?10:8} sát thương, Dễ vỡ ${u?3:2}`},
  heavy:{n:"Trảm mạnh",jp:"断",ty:"atk",c:2,r:2,d:u=>`Gây ${u?19:14} sát thương`},
  chain:{n:"Liên hoàn",jp:"連",ty:"atk",c:1,r:2,d:u=>`Gây ${u?4:3} × số lá đã ra đúng lượt này`},
  defend:{n:"Đỡ đòn",jp:"守",ty:"def",c:1,r:0,d:u=>`Được ${u?8:5} giáp`},
  wall:{n:"Tường sắt",jp:"壁",ty:"def",c:2,r:1,d:u=>`Được ${u?16:12} giáp`},
  parry:{n:"Phản đòn",jp:"返",ty:"def",c:1,r:1,d:u=>`Được ${u?6:4} giáp, gây ${u?6:4} sát thương`},
  study:{n:"Ôn bài",jp:"習",ty:"skl",c:1,r:0,d:u=>`Rút ${u?3:2} lá`},
  focus:{n:"Tập trung",jp:"集",ty:"skl",c:0,r:1,d:u=>`+1 năng lượng${u?", rút 1 lá":""}`},
  curse:{n:"Bùa yếu",jp:"弱",ty:"skl",c:1,r:1,d:u=>`Địch bị Yếu ${u?3:2} lượt (đánh −25%)`},
  bandage:{n:"Băng bó",jp:"癒",ty:"skl",c:1,r:1,d:u=>`Hồi ${u?8:5} máu · dùng xong bỏ khỏi trận`,ex:1},
  power:{n:"Sức mạnh",jp:"力",ty:"pow",c:1,r:2,g:1,d:u=>`+${u?3:2} Sức mạnh cả trận`},
  thorns:{n:"Giáp gai",jp:"棘",ty:"pow",c:1,r:2,g:1,d:u=>`Đầu mỗi lượt +${u?4:3} giáp`},
  zen:{n:"Thiền",jp:"禅",ty:"pow",c:2,r:2,g:1,d:u=>`Mỗi lượt +1 năng lượng${u?" (giá 1)":""}`},
  /* v19d: 4 lá mới + Lá Quên (sinh ra từ câu trả lời sai, không có trong phần thưởng) */
  breath:{n:"Thở sâu",jp:"息",ty:"skl",c:0,r:0,d:u=>`Được ${u?5:3} giáp, rút 1 lá`},
  memo:{n:"Ghi nhớ",jp:"記",ty:"def",c:1,r:1,d:u=>`Giáp = ${u?3:2} × số câu đúng trong trận (tối đa ${u?24:16})`},
  finish:{n:"Chốt hạ",jp:"決",ty:"atk",c:1,r:2,d:u=>`Gây ${u?7:5} sát thương. Đang Nhập tâm: ×3`},
  exam:{n:"Kiểm tra",jp:"試",ty:"atk",c:2,r:2,d:u=>`Gây ${u?8:6} sát thương, +${u?5:4} cho mỗi Lá Quên đã xoá`},
  renga:{n:"Liên câu",jp:"連歌",ty:"atk",c:1,r:0,d:u=>`Gây ${u?9:6} sát thương. Nếu lá này ghép được 役: rút 1 lá`},
  kawari:{n:"Thế thân",jp:"変わり身",ty:"def",c:1,r:1,d:u=>`Được ${u?8:5} giáp. Lần trả lời sai kế tiếp trong trận vẫn tính là đúng`},
  jisho:{n:"Từ điển",jp:"辞書",ty:"pow",c:1,r:1,d:u=>`Suốt trận: lá ghép được 役 trên tay sáng lên`},
  kagami:{n:"Gương soi",jp:"鏡",ty:"skl",c:1,r:1,d:u=>`Được ${u?7:4} giáp, chép thêm 1 lá ngẫu nhiên trên tay (dùng một lần)`},
  tsuna:{n:"Dây nối",jp:"綱",ty:"skl",c:0,r:1,ex:1,d:u=>`Lá kế tiếp chắc chắn thành しりとり${u?", rút 1 lá":""}`},
  tamashii:{n:"Dồn hồn",jp:"魂",ty:"atk",c:1,r:1,d:u=>`Gây ${u?5:4} sát thương, đánh thêm 1 lần cho mỗi 2 役 đã ghép trong trận (tối đa 4 lần)`},
  mikiri:{n:"Nhìn thấu",jp:"見切り",ty:"skl",c:1,r:1,d:u=>`Nếu quái sắp tấn công: ${u?14:10} giáp. Nếu không: rút ${u?3:2} lá`},
  hanko:{n:"Đóng dấu",jp:"判子",ty:"atk",c:1,r:1,d:u=>`Gây ${u?7:5} sát thương, +2 cho mỗi lá đã thuộc trong bộ bài (tối đa +12)`},
  kotodama:{n:"Ngôn linh",jp:"言霊",ty:"pow",c:2,r:2,d:u=>`Suốt trận: mỗi 役 ghép được gây ${u?6:4} sát thương cho mọi quái`},
  hissatsu:{n:"Tất sát",jp:"必殺",ty:"atk",c:3,r:2,d:u=>`Gây ${u?32:24} sát thương. Mỗi 役 đã ghép trong lượt giảm giá 1`},
  kyuushuu:{n:"Hấp thụ",jp:"吸収",ty:"atk",c:2,r:2,d:u=>`Gây ${u?13:9} sát thương, hồi máu bằng nửa sát thương gây ra`},
  shugyo:{n:"Khổ luyện",jp:"修行",ty:"skl",c:1,r:2,ex:1,d:u=>`Nâng cấp vĩnh viễn ${u?2:1} lá ngẫu nhiên trên tay`},
  forget:{n:"Quên",jp:"忘",ty:"crs",c:0,r:9,d:u=>`Từ bạn vừa sai. Đúng: xoá lá này, rút 1 lá. Sai: mất 3 máu`}
};
const RELIC={
  loupe:{n:"Kính lúp",jp:"虫眼鏡",d:"Lá trên tay ghép được 役 sẽ sáng lên"},
  dice:{n:"Xúc xắc",jp:"賽子",d:"Mỗi lượt được đặt cược 2 lần"},
  umbrella:{n:"Ô giấy",jp:"和傘",d:"Đòn đầu tiên trúng bạn mỗi trận chỉ còn một nửa"},
  clock:{n:"Đồng hồ cát",jp:"砂時計",d:"Cứ 3 lượt, mọi quái mất 9 máu"},
  brush:{n:"Bút lông",jp:"筆",d:"役 đầu tiên mỗi lượt cho +1 năng lượng"},
  oni:{n:"Mặt nạ quỷ",jp:"鬼の面",d:"Mỗi lượt +1 năng lượng, nhưng mỗi câu sai mất 3 máu"},
  koi:{n:"Cá chép",jp:"鯉",d:"Mỗi tinh anh hạ được: vào trận với +1 Sức mạnh (tối đa 3)"},
  bonsai:{n:"Bonsai",jp:"盆栽",d:"Nghỉ ở lửa trại cũng nâng cấp ngẫu nhiên 1 lá"},
  windmill:{n:"Chong chóng",jp:"風車",d:"Lá đầu tiên mỗi trận có tác dụng 2 lần"},
  gong:{n:"Chiêng đồng",jp:"銅鑼",d:"Cuối lượt, mỗi năng lượng còn thừa cho 4 giáp"},
  seal:{n:"Ấn son",jp:"朱印",d:"Thuộc một lá chỉ cần đúng 2 lần thay vì 3"},
  inro:{n:"Túi thuốc",jp:"薬袋",d:"Mang được 3 lọ thuốc, nhận ngay 1 lọ"},
  crane:{n:"Hạc giấy",jp:"折り鶴",d:"Thuộc một lá: hồi 4 máu"},
  lantern:{n:"Đèn lồng",jp:"提灯",em:"🏮",d:"+1 năng lượng ở lượt đầu mỗi trận"},
  frog:{n:"Ếch may mắn",jp:"蛙",em:"🐸",d:"+12 vàng sau mỗi trận"},
  bell:{n:"Chuông gió",jp:"風鈴",em:"🎐",d:"Hồi 5 máu sau mỗi trận"},
  tiger:{n:"Mắt hổ",jp:"虎の目",em:"🐯",d:"Đánh trúng điểm yếu ×2.5 (thay vì ×2)"},
  bamboo:{n:"Khiên tre",jp:"竹の盾",em:"🎋",d:"Bắt đầu mỗi trận với 8 giáp"},
  magatama:{n:"Ngọc Magatama",jp:"勾玉",em:"🟢",d:"+12 máu tối đa"},
  fan:{n:"Quạt giấy",jp:"扇",em:"🪭",d:"Mỗi lượt rút 6 lá"},
  daruma:{n:"Búp bê Daruma",jp:"だるま",em:"🔴",d:"Lần gục đầu tiên: đứng dậy với 30% máu"},
  taiko:{n:"Trống Taiko",jp:"太鼓",em:"🥁",d:"Mỗi 3 lá tấn công trong 1 lượt: +1 Sức mạnh"},
  scroll:{n:"Cuộn bí kíp",jp:"巻物",em:"📜",d:"Mỗi trận, câu trả lời sai đầu tiên vẫn tính là đúng"}
};
const POT={heal:{n:"Thuốc hồi máu",em:"🧪",d:"Hồi 15 máu"},energy:{n:"Thuốc năng lượng",em:"⚡",d:"+2 năng lượng lượt này"},draw:{n:"Thuốc trí nhớ",em:"🧠",d:"Rút 3 lá"},block:{n:"Thuốc giáp",em:"🛡️",d:"+12 giáp"}};
/* v19e: bùa có độ hiếm + 10 bùa mới; 3 thuốc mới; mỗi loài quái một chiêu riêng */
Object.assign(RELIC,{
  omamori:{n:"Bùa hộ mệnh",jp:"お守り",em:"🧧",d:"Lá Quên trả lời sai không làm mất máu"},
  maneki:{n:"Mèo thần tài",jp:"招き猫",em:"🐱",d:"Thắng trận mà không sai câu nào: +25 vàng"},
  tea:{n:"Ấm trà",jp:"急須",em:"🍵",d:"Đầu mỗi trận hồi 4 máu"},
  kite:{n:"Diều giấy",jp:"凧",em:"🪁",d:"Lượt đầu mỗi trận rút thêm 2 lá"},
  katana:{n:"Kiếm Katana",jp:"刀",em:"🗡️",d:"Lá tấn công đầu tiên mỗi lượt +4 sát thương"},
  ink:{n:"Nghiên mực",jp:"硯",em:"🖋️",d:"Mỗi lần xoá một Lá Quên: +6 giáp, +8 vàng"},
  sakura:{n:"Cành anh đào",jp:"桜",em:"🌸",d:"Cứ đúng 4 câu liên tiếp: hồi 3 máu"},
  torii:{n:"Cổng Torii",jp:"鳥居",em:"⛩️",d:"Đầu mỗi trận quái bị Dễ vỡ 2 lượt"},
  kitsune:{n:"Mặt nạ cáo",jp:"狐面",em:"🦊",d:"Quái không làm bạn bị Độc, mất năng lượng hay rút ít lá"},
  abacus:{n:"Bàn tính",jp:"そろばん",em:"🧮",d:"Nhập tâm chỉ cần đúng 2 lá"}
});
const RRAR={loupe:2,dice:1,umbrella:1,clock:1,brush:3,oni:3,koi:3,bonsai:2,windmill:2,gong:1,seal:2,inro:1,crane:1,lantern:1,frog:1,bell:1,bamboo:1,magatama:1,omamori:1,maneki:1,tea:1,tiger:2,taiko:2,scroll:2,kite:2,katana:2,ink:2,sakura:2,torii:2,fan:3,daruma:3,kitsune:3,abacus:3};
const RARN={1:"Thường",2:"Hiếm",3:"Huyền thoại"};
const rarTag=k=>`<i class="v18-g2rar g2r${RRAR[k]||1}">${RARN[RRAR[k]||1]}</i>`;
const has=k=>!!(R&&R.relics.includes(k));
function relicFx(k){ const el=$(`#g2rel [data-k="${k}"]`); if(!el) return; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop") }
Object.assign(POT,{
  cure:{n:"Thuốc giải",em:"💊",d:"Xoá Độc, Yếu, Dễ vỡ và mọi hiệu ứng xấu trên người bạn"},
  sake:{n:"Rượu sake",em:"🍶",d:"+3 Sức mạnh trong trận này"},
  hint:{n:"Kính lúp",em:"🔍",d:"Lượt này hiện nghĩa của mọi lá trên tay"}
});
const TRAIT={
  slime:{n:"Dính nhớp",d:"Chiêu Nhầy: lượt sau bạn rút ít hơn 1 lá.",mv:{a:.6,slow:1,nm:"Nhầy"}},
  shroom:{n:"Bào tử độc",d:"Chiêu Bào tử: bạn bị 3 Độc. Độc trừ máu đầu mỗi lượt rồi giảm 1.",mv:{pz:3,d:4,nm:"Bào tử"}},
  bat:{n:"Hút máu",d:"Đòn trúng bạn bao nhiêu máu thì nó hồi bấy nhiêu. Có giáp thì nó không hút được.",drain:1},
  frog:{n:"Lưỡi dính",d:"Chiêu Lưỡi dính: lượt sau bạn mất 1 năng lượng.",mv:{a:.6,sap:1,nm:"Lưỡi dính"}},
  wisp:{n:"Ảo ảnh",d:"Lá tấn công trả lời sai không gây sát thương cho nó (bình thường còn một nửa).",noHalf:1},
  kappa:{n:"Đĩa nước",d:"Mỗi lần bạn trả lời sai, đĩa nước trên đầu nó đầy lại: nó được 5 giáp.",shell:5},
  goblin:{n:"Cướp vàng",d:"Mỗi đòn trúng bạn lấy 6 vàng. Hạ được nó thì lấy lại hết.",steal:6},
  wolf:{n:"Hăng máu",d:"Khi còn dưới nửa máu: +3 Sức mạnh.",rage:3},
  hornet:{n:"Ngòi độc",d:"Mỗi đòn trúng bạn gây thêm 2 Độc. Có giáp thì không dính độc.",venom:2},
  golem:{n:"Da đá",d:"Cuối mỗi lượt của nó: +6 giáp.",rock:6},
  spider:{n:"Giăng tơ",d:"Chiêu Giăng tơ: lượt sau bạn rút ít hơn 1 lá và mất 1 năng lượng.",mv:{slow:1,sap:1,d:6,nm:"Giăng tơ"}},
  skeleton:{n:"Ráp xương",d:"Lần đầu bị hạ, nó đứng dậy với 30% máu.",revive:1},
  scorpion:{n:"Đuôi độc",d:"Chiêu Chích độc: bạn bị 4 Độc.",mv:{a:.5,pz:4,nm:"Chích độc"}},
  mummy:{n:"Lời nguyền",d:"Chiêu Nguyền: một từ bạn từng trả lời sai quay lại thành Lá Quên.",mv:{curse:1,d:5,nm:"Nguyền"}},
  salamander:{n:"Lông lửa",d:"Mỗi lá tấn công bạn ra làm bạn bỏng 1 máu.",burn:1},
  darkknight:{n:"Tụ lực",d:"Cứ 3 lượt có một lượt tụ lực, lượt ngay sau chém rất mạnh. Thấy ⏳ thì chuẩn bị giáp.",charge:1},
  lavagolem:{n:"Dung nham",d:"Mỗi lá tấn công bạn ra làm bạn bỏng 2 máu. Cuối mỗi lượt của nó: +4 giáp.",burn:2,rock:4},
  tengu:{n:"Chế giễu",d:"Mỗi lần bạn trả lời sai, nó +1 Sức mạnh.",taunt:1},
  kingslime:{n:"Phân tách",d:"Khi còn nửa máu: +20 giáp, và bạn rút ít hơn 1 lá trong 2 lượt.",split:1},
  silverwolf:{n:"Tiếng hú",d:"Khi còn dưới nửa máu: +4 Sức mạnh. Mỗi lần bạn trả lời sai: +1 Sức mạnh.",rage:4,taunt:1},
  rat:{n:"Gặm nhấm",d:"Mỗi đòn trúng bạn tha mất 4 vàng. Hạ được nó thì lấy lại hết.",steal:4},
  boar:{n:"Húc",d:"Cứ 3 lượt có một lượt lấy đà, lượt ngay sau húc rất mạnh. Thấy đồng hồ cát thì chuẩn bị giáp.",charge:1},
  croc:{n:"Ngoạm chặt",d:"Đòn trúng bạn bao nhiêu máu thì nó hồi bấy nhiêu. Có giáp thì nó không hồi được.",drain:1},
  cat:{n:"Nhạo báng",d:"Mỗi lần bạn trả lời sai, nó +1 Sức mạnh.",taunt:1},
  jinn:{n:"Sấm rền",d:"Chiêu Sấm rền: tay bạn tê đi, lượt sau mất 1 năng lượng và rút ít hơn 1 lá.",mv:{sap:1,slow:1,d:8,nm:"Sấm rền"}},
  ghoul:{n:"Lưỡi độc",d:"Mỗi đòn trúng bạn gây thêm 2 Độc. Có giáp thì không dính độc.",venom:2},
  wyvern:{n:"Gió lốc",d:"Chiêu Gió lốc: vừa đánh vừa thổi bay bài, lượt sau bạn rút ít hơn 1 lá.",mv:{a:.7,slow:1,nm:"Gió lốc"}},
  rider:{n:"Lăn lửa",d:"Cứ 3 lượt có một lượt lấy đà, lượt ngay sau lăn tới rất mạnh.",charge:1},
  yeti:{n:"Lông dày",d:"Cuối mỗi lượt của nó: +5 giáp. Khi còn dưới nửa máu: +3 Sức mạnh.",rock:5,rage:3},
  spectre:{n:"Trảm ảnh",d:"Chiêu Trảm ảnh: gây sát thương và biến một từ bạn từng sai thành Lá Quên.",mv:{a:.7,curse:1,nm:"Trảm ảnh"}},
  dragon:{n:"Hơi thở lửa",d:"Cứ 4 lượt tụ hơi một lần, lượt ngay sau phun rất mạnh. Mỗi lần bạn trả lời sai, nó được 4 giáp.",charge:1,shell:4}
};
const trait=e=>{ if(!e) return {}; const t=TRAIT[e.sp]||{}, a=e.af; if(!a) return t; if(e._tr) return e._tr; const o=Object.assign({},t,a); o.n=t.n?`${t.n} · ${a.n}`:a.n; o.d=t.d?`${t.d} <br><b>${a.n}:</b> ${a.d}`:a.d; ["rock","shell"].forEach(k=>{ if(t[k]&&a[k]) o[k]=t[k]+a[k] }); return e._tr=o };
const flowNeed=()=>has("abacus")||gl("d_kaze")?2:3;
V.G2={CARD,RELIC,POT,LV,dbg:()=>({F,R})};

let R=null, F=null; // R: lượt chơi (lưu), F: trận đang đánh (không lưu)
const save=()=>{ const g=M(); g.g2.run=R; V.dirty() };
const uid=()=>Math.random().toString(36).slice(2,8);
function wmap(src){ const m={}; V.pool(src).forEach(x=>{ if(!m[x.w]) m[x.w]=x }); if(window.KT&&KT.on()&&R) (R.deck||[]).map(c=>c.w).concat(R.wrong||[],(R.kho||[]).map(x=>x.w)).forEach(w=>{ if(w&&!String(w).startsWith("g:")) m[w]=safe(()=>KT.info(w),null)||m[w]||{w,r:"",vi:"?"} }); return m }
/* v38: từ trên lá bài lấy từ kho đang học (data/v38-tu.js). R.kho: hàng đợi từ của lượt chơi, R.wl: đã trả lời tới đâu, R.kk: nhãn của từ */
const TU=()=>window.KT&&KT.on()?window.KT:null;
function khoNap(n){ const K=TU(); if(!K) return; R.kho=R.kho||[]; R.kk=R.kk||{}; R.wl=R.wl||{}; const ex=R.deck.map(c=>c.w).concat(R.kho.map(x=>x.w)); const cu=Object.values(R.kk).filter(k=>k==="moi").length; K.lay(n||14,{ex,lv:R.lv,moi:Math.max(0,(R.kho.length?2:4)-0)}).forEach(x=>{ R.kho.push(x); R.kk[x.w]=x.k; if(!WM[x.w]||x.k!=="them") WM[x.w]=K.info(x.w) }); void cu }
function khoLay(){ if(!TU()) return null; R.kho=R.kho||[]; const have=new Set(R.deck.map(c=>c.w)); let x; for(let t=0;t<2;t++){ while((x=R.kho.shift())){ if(!have.has(x.w)&&WM[x.w]) return x.w } khoNap(12) } return null }
let WM={};
function wordOf(c){ if(String(c.w).startsWith("g:")){ const g=safe(()=>KX.G[+c.w.slice(2)],null); return g?{w:g.t,vi:short(g.vi,40),g:1}:{w:"?",vi:"?"} } return WM[c.w]||{w:c.w,r:"",vi:"?"} }
function freshWord(exclude){ const kw=khoLay(); if(kw) return kw; const pool=V.pool(R.lv); const ws=S.ws||{}; const ex=new Set(exclude||R.deck.map(c=>c.w));
  const cand=pool.filter(x=>!ex.has(x.w)); const due=cand.filter(x=>{ const s=ws[x.w]; return s&&s.b<7&&s.d<=TODAY }); const wk=cand.filter(x=>M().wk[x.w]);
  const r=Math.random(); const x=(r<.25&&wk.length)?pick(wk):(r<.55&&due.length)?pick(due):pick(cand.slice(0,R.lv==="n3"?1800:700)); return x?x.w:pick(pool).w }
function freshGram(){ const G=safe(()=>KX.G,[])||[]; if(!G.length) return null; const have=new Set(R.deck.map(c=>c.w)); const g=pick(G.filter(x=>!have.has("g:"+x.i)).concat(G)); return "g:"+g.i }
function mkCard(t,w){ return {id:uid(),t,w:w||(CARD[t].g&&R.lv==="n3"?freshGram():null)||freshWord(),up:0} }

/* ================= v35: CƠ CHẾ ROGUELIKE =================
   役 ghép bộ từ · 神 phước thần · quà khởi đầu · đặt cược · 段 độ khó · 書斎 mở khoá · thử thách mỗi ngày · thuộc lá */
/* ---------- sổ dài hạn: ngọc, mở khoá, bậc khó ---------- */
const META=()=>{ const g=M().g2; if(!g.un) g.un={}; if(g.jade==null) g.jade=Math.min(60,(g.runs||0)*6+(g.wins||0)*20); if(!g.asc) g.asc={}; if(!g.dai) g.dai={}; return g };
const LAB={
  hp:{n:"Rèn thể lực",jp:"体力",i:"u_hp",c:[8,16,28],d:l=>`Máu khởi đầu +${l*4}`},
  gold:{n:"Ống heo",jp:"貯金",i:"u_gold",c:[8,16],d:l=>`Vàng khởi đầu +${l*25}`},
  yaku:{n:"Vở nối từ",jp:"連歌帳",i:"u_yk",c:[12,22,36],d:l=>`${l} 役 ngẫu nhiên khởi đầu ở cấp 2`},
  roll:{n:"Quay lại",jp:"もう一度",i:"u_roll",c:[12,24],d:l=>`Mỗi lượt chơi được đổi lựa chọn ${l} lần (lá thưởng hoặc phước thần)`},
  gift:{n:"Hòm quà lớn",jp:"贈り物",i:"m_chest",c:[14],d:()=>"Quà khởi đầu có 4 món để chọn thay vì 3"},
  pot:{n:"Túi thuốc sẵn",jp:"薬箱",i:"p_heal",c:[15],d:()=>"Khởi đầu có thêm 1 lọ thuốc ngẫu nhiên"},
  cardA:{n:"Bộ lá Nối Hồn",jp:"札 · 一",i:"c_tamashii",c:[10],d:()=>"4 lá mới: Dây nối, Dồn hồn, Nhìn thấu, Đóng dấu"},
  cardB:{n:"Bộ lá Tất Sát",jp:"札 · 二",i:"c_hissatsu",c:[18],d:()=>"4 lá mới: Ngôn linh, Tất sát, Hấp thụ, Khổ luyện"},
  relA:{n:"Kho bùa phố cổ",jp:"護符 · 一",i:"r_loupe",c:[10],d:()=>"4 bùa mới: Kính lúp, Xúc xắc, Ô giấy, Đồng hồ cát"},
  relB:{n:"Kho bùa đền thiêng",jp:"護符 · 二",i:"r_oni",c:[18],d:()=>"4 bùa mới: Bút lông, Mặt nạ quỷ, Cá chép, Bonsai"},
  godT:{n:"Cổng Trăng",jp:"月の門",i:"g_tsuki",c:[16],d:()=>"Thần Mặt Trăng Tsukuyomi bắt đầu xuất hiện, chuyên về phòng thủ"}
};
const LOCK={tsuna:"cardA",tamashii:"cardA",mikiri:"cardA",hanko:"cardA",kotodama:"cardB",hissatsu:"cardB",kyuushuu:"cardB",shugyo:"cardB",loupe:"relA",dice:"relA",umbrella:"relA",clock:"relA",brush:"relB",oni:"relB",koi:"relB",bonsai:"relB",tsuki:"godT"};
const openK=k=>!LOCK[k]||!!META().un[LOCK[k]];
const ul=k=>META().un[k]||0;
const DAN=["","Quái +12% máu","Tinh anh và boss vào trận với +1 Sức mạnh","Lửa trại chỉ hồi 20% máu","Bắt đầu với 1 Lá Quên","Mọi đòn của quái +1 sát thương","Cửa hàng đắt hơn 20%","Boss có dạng thứ hai: gục rồi đứng dậy với 40% máu","Máu tối đa −10"];
const asc=()=>R&&R.asc||0;
const MODS={yk:{g:1,n:"Gió thơ",jp:"詩の風",d:"Thưởng của mọi 役 mạnh gấp rưỡi"},rich:{g:1,n:"Trúng số",jp:"大当たり",d:"Bắt đầu với thêm 120 vàng"},bless:{g:1,n:"Lễ hội",jp:"お祭り",d:"Mọi phước thần nhận được cao hơn 1 bậc"},draw:{g:1,n:"Tay nhanh",jp:"早業",d:"Mỗi lượt rút thêm 1 lá"},
  thick:{n:"Quái lực lưỡng",jp:"巨体",d:"Quái +25% máu"},glass:{n:"Thân thuỷ tinh",jp:"硝子",d:"Máu tối đa còn 70%"},fog:{n:"Sương mù",jp:"霧",d:"Bắt đầu với 3 Lá Quên"},rush:{n:"Quái nóng vội",jp:"短気",d:"Mọi đòn của quái +2 sát thương"}};
const mod=k=>!!(R&&R.mod&&R.mod.includes(k));
const dayKey=()=>{ const d=new Date(); return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate() };
const seeded=(n,f)=>{ const o=Math.random; let s=(n%2147483646)+1; Math.random=()=>(s=s*16807%2147483647)/2147483647; for(let i=0;i<5;i++) Math.random(); try{ return f() }finally{ Math.random=o } };
const daily=()=>seeded(dayKey(),()=>{ const k=Object.keys(MODS); return {cls:pick(CLS),mod:[pick(k.filter(x=>MODS[x].g)),pick(k.filter(x=>!MODS[x].g))]} });

/* ---------- âm đầu, âm cuối, chữ Hán của một từ ---------- */
const SMK={"ぁ":"あ","ぃ":"い","ぅ":"う","ぇ":"え","ぉ":"お","っ":"つ","ゃ":"や","ゅ":"ゆ","ょ":"よ","ゎ":"わ"};
const DKT={}; [..."がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ"].forEach((c,i)=>{ DKT[c]=[..."かきくけこさしすせそたちつてとはひふへほはひふへほ"][i] });
const hira=s=>String(s||"").replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const KNC={};
/* {rd: cách đọc hiragana, f/l: âm đầu/cuối đã bỏ dấu đục, fr/lr: đúng như chữ, kj:[chữ Hán], kt: từ katakana} */
function kanaOf(w){ const key=w.w+"|"+(w.r||""); if(KNC[key]!==undefined) return KNC[key]; let o=null; if(!w.g){ const cut=s=>String(s||"").replace(/[（(][^）)]*[）)]/g,"").split(/[\/／・、,]/)[0]; const rd=hira(cut(w.r||w.w)).replace(/[^ぁ-んー]/g,""), b=rd.replace(/ー+$/,""); if(b){ const n=c=>{ c=SMK[c]||c; return DKT[c]||c }, fr=b[0], lr=SMK[b[b.length-1]]||b[b.length-1]; const t=cut(w.w); o={w:w.w,rd,f:n(fr),l:n(lr),fr,lr,kj:[...new Set([...t].filter(c=>/[一-龯々]/.test(c)))],kt:/^[ァ-ヶー]+$/.test(t)} } } return KNC[key]=o }
const kc=c=>c&&kanaOf(wordOf(c));

/* ---------- 役 ---------- */
const YK={
  shiri:{n:"Nối từ",jp:"しりとり",ch:"繋",c:"#ff9d3d",how:"Từ này bắt đầu bằng âm cuối của từ vừa ra. Dấu đục bỏ qua: か nối được với が. Từ kết thúc bằng ん thì đứt mạch.",ex:"い<u>ぬ</u> → <u>ぬ</u>の",v:l=>`Lá mạnh thêm ${25+25*l}%, mỗi lần nối liền tiếp thêm 25%`},
  in:{n:"Cùng vần",jp:"韻",ch:"韻",c:"#ff7ab8",how:"Kết thúc bằng cùng một âm với từ vừa ra.",ex:"さか<u>な</u> · は<u>な</u>",v:l=>`+${2+2*l} giáp`},
  atama:{n:"Cùng đầu",jp:"頭韻",ch:"頭",c:"#4fd0a0",how:"Bắt đầu bằng cùng một âm với từ vừa ra.",ex:"<u>や</u>ま · <u>や</u>さい",v:l=>`Rút 1 lá (tối đa 2 lần mỗi lượt)${l>1?`, +${2*(l-1)} giáp`:""}`},
  doji:{n:"Chung chữ Hán",jp:"同字",ch:"字",c:"#ffd43b",how:"Có chung một chữ Hán với bất kỳ từ nào đã ra trong lượt.",ex:"<u>学</u>生 · 大<u>学</u>",v:l=>`Lá mạnh thêm ${50+50*l}%`},
  gai:{n:"Ngoại lai",jp:"外来語",ch:"外",c:"#6fb8ff",how:"Từ katakana thứ hai trở đi trong lượt.",ex:"コーヒー · バス",v:l=>`Sét đánh mọi quái ${2+3*l}`}
};
const YKK=Object.keys(YK), ykL=k=>R&&R.yk&&R.yk[k]||1;
function yakuList(k){ const ch=F.ch||[]; if(!k||!ch.length&&!F.wild) return []; const p=ch[ch.length-1], o=[]; if(ch.some(x=>x.w===k.w)) return [];
  if(p&&k.f===p.l&&p.l!=="ん"||F.wild) o.push("shiri"); if(p&&k.l===p.l) o.push("in"); if(p&&k.f===p.f) o.push("atama"); if(ch.some(x=>x.kj.some(c=>k.kj.includes(c)))) o.push("doji"); if(k.kt&&ch.some(x=>x.kt)) o.push("gai"); return o }
const ykHint=()=>F&&(has("loupe")||F.p.jisho||F.peek);
/* ra lá đúng: tính 役, trả về phần cộng thêm (0.5 = +50%) */
function yakuOn(c){ const k=kc(c); if(!k) return 0; const L=yakuList(k), prev=F.ch[F.ch.length-1]; let add=0, bl=0; const p=F.p, km=mod("yk")?1.5:1, tx=[];
  if(L.includes("shiri")){ F.shi=(F.shi||0)+1; const v=(.25+.25*ykL("shiri")+.25*(F.shi-1)+gv("be1"))*km; add+=v; tx.push(["shiri",`+${Math.round(v*100)}%`]); if(gl("d_fue")) drawX(1); if(F.wild&&!(prev&&k.f===prev.l)) F.wild=0; else if(F.wild) F.wild=0; R.st.ch=Math.max(R.st.ch||0,F.shi+1) } else F.shi=0;
  if(L.includes("doji")){ const v=(.5+.5*ykL("doji"))*km; add+=v; tx.push(["doji",`+${Math.round(v*100)}%`]) }
  if(L.includes("in")){ const v=Math.round((2+2*ykL("in"))*km); bl+=v; tx.push(["in",`+${v} giáp`]) }
  if(L.includes("atama")){ const v=Math.round(2*(ykL("atama")-1)*km); bl+=v; if((F.atN||0)<2){ F.atN=(F.atN||0)+1; drawX(1); tx.push(["atama","rút 1 lá"]) } else tx.push(["atama",v?`+${v} giáp`:""]) }
  if(L.includes("gai")){ const v=Math.round((2+3*ykL("gai"))*km); alive().forEach(x=>bolt(x,v)); tx.push(["gai",`sét ${v}`]) }
  if(L.length){ const n=L.length; F.ykT+=n; F.ykF+=n; R.st.yk=(R.st.yk||0)+n; L.forEach(x=>{ R.ykc=R.ykc||{}; R.ykc[x]=(R.ykc[x]||0)+1 }); if(gl("be2")) bl+=gv("be2")*n; if(p.koto) alive().forEach(x=>bolt(x,p.koto*n,"light")); if(gl("d_fuku")){ R.gold+=3*n; num("me","+"+3*n+" vàng","heal") } if(has("brush")&&!F.brush){ F.brush=1; F.en++; relicFx("brush") } if(bl){ p.blk+=bl; SFX.block() } ykPop(tx,prev,k); SFX.crit() }
  F.ch.push(k); return add }
function ykPop(tx,prev,k){ const r=$("#g2root"); if(!r) return; $$(".g2-ykp",r).forEach(x=>x.remove()); const d=document.createElement("div"); d.className="g2-ykp"; const mk=(s,a,b)=>{ let t=esc(s); if(a) t=`<u>${esc(s[0])}</u>`+esc(s.slice(1)); if(b){ const q=s.replace(/ー+$/,""), i=q.length-1; t=(a&&i===0?`<u>${esc(q[0])}</u>`:(a?`<u>${esc(q[0])}</u>`+esc(q.slice(1,i)):esc(q.slice(0,i)))+(i>0||!a?`<u>${esc(q[i])}</u>`:""))+esc(s.slice(q.length)) } return t }; const ids=tx.map(x=>x[0]); const sh=ids.includes("shiri"), vn=ids.includes("in"), at=ids.includes("atama");
  d.innerHTML=`<div class="r">${tx.map(([id,v],i)=>`<span class="s" style="--c:${YK[id].c};animation-delay:${i*.13}s"><i class="jp">${YK[id].ch}</i><b class="jp">${YK[id].jp}</b><em>${YK[id].n}</em>${v?`<strong>${v}</strong>`:""}</span>`).join("")}</div>${prev?`<p class="jp">${mk(prev.rd,at,sh||vn)}<i>→</i>${mk(k.rd,sh||at,vn)}</p>`:""}${F.shi>1?`<div class="cb">${F.shi} nối liền!</div>`:""}`; r.appendChild(d); setTimeout(()=>d.remove(),1900) }
function ykHUD(){ const b=$("#g2yk"); if(!b||!F) return; const p=F.ch&&F.ch[F.ch.length-1]; let h=""; if(F.wild) h=`<div class="t"><span class="k jp w">？</span></div><p>Lá tới chắc chắn thành <b class="jp">しりとり</b></p>`; else if(p) h=`<div class="t"><span class="k jp">${esc(p.fr)}</span><i>･･･</i><span class="k jp e${p.l==="ん"?" x":""}">${esc(p.lr)}</span></div><p>${p.l==="ん"?`Hết ở ん: đứt mạch nối`:`Nối tiếp: bắt đầu bằng <b class="jp">${esc(p.lr)}</b>`}</p>`; else if(F.turn<=2&&!(R.st.yk>3)) h=`<p>Ra các từ nối nhau để ghép <b>役</b></p>`; if(F.ykT) h+=`<span class="n">役 ×${F.ykT}</span>`; if(b._h!==h){ b._h=h; b.innerHTML=h; b.hidden=!h } }
V.act("g2ykb",()=>{ if(!R) return; V.sheet(`<div class="v18-sh-top"><div><div class="eyebrow">Ghép bộ từ trong cùng một lượt</div><h3>Bảng 役</h3></div><button type="button" class="v18-x" data-v18x>✕</button></div><p class="small">Mỗi lá trả lời đúng được so với các từ đã ra trong lượt. Trên tay chỉ hiện chữ, nên phải nhớ cách đọc mới thấy được bộ.</p><div class="g2-ykl">${YKK.map(k=>ykRow(k)).join("")}</div>${godSheet()}`) });
const ykRow=(k,act)=>`<${act?`button type="button" data-v18="${act}" data-k="${k}"`:"div"} class="g2-ykr" style="--c:${YK[k].c}"><i class="jp">${YK[k].ch}</i><span><b>${YK[k].n} <em class="jp">${YK[k].jp}</em><strong>cấp ${ykL(k)}${act?` → ${ykL(k)+1}`:""}</strong></b><small>${YK[k].how}</small><small class="ex jp">${YK[k].ex}</small><small class="v">${act?`${YK[k].v(ykL(k))} → <b>${YK[k].v(ykL(k)+1)}</b>`:YK[k].v(ykL(k))}${R.ykc&&R.ykc[k]?` · đã ghép ${R.ykc[k]} lần`:""}</small></span></${act?"button":"div"}>`;
const ykUp=(k,n)=>{ R.yk=R.yk||{}; R.yk[k]=ykL(k)+(n||1) };

/* từ nào trong bộ bài ghép được với lá này */
function linksOf(c,deck){ const k=kc(c); if(!k) return []; const o=[]; (deck||R.deck).forEach(x=>{ if(x.id===c.id) return; const q=kc(x); if(!q||q.w===k.w||o.some(z=>z.w===q.w)) return; const t=q.kj.some(z=>k.kj.includes(z))?"doji":q.l===k.f&&q.l!=="ん"||k.l===q.f&&k.l!=="ん"?"shiri":""; if(t) o.push({w:q.w,t}) }); return o.sort((a,b)=>(a.t==="doji"?0:1)-(b.t==="doji"?0:1)) }
/* từ mới ưu tiên ghép được với bộ bài đang có */
function linkWord(p){ if(!R||!R.deck.length) return null; if(TU()){ const have=new Set(R.deck.map(c=>c.w)), K0=R.deck.map(kc).filter(Boolean); if(!(R.kho||[]).length) khoNap(12); if(Math.random()>p) return null; const i=(R.kho||[]).slice(0,6).findIndex(x=>{ if(have.has(x.w)||!WM[x.w]) return false; const k=kanaOf(WM[x.w]); return k&&K0.some(q=>q.l===k.f&&q.l!=="ん"||k.l===q.f&&k.l!=="ん"||q.kj.some(z=>k.kj.includes(z))) }); return i>=0?R.kho.splice(i,1)[0].w:null } if(Math.random()>p) return null; const K=R.deck.map(kc).filter(Boolean), have=new Set(R.deck.map(c=>c.w)), P=V.pool(R.lv); if(!K.length) return null; const S0=S.ws||{}; let best=null, bs=-1; const lim=R.lv==="n3"?1800:P.length; for(let i=0;i<90;i++){ const x=P[Math.floor(Math.random()*Math.min(lim,P.length))]; if(!x||have.has(x.w)) continue; const k=kanaOf(x); if(!k) continue; let s=0; K.forEach(q=>{ if(q.kj.some(z=>k.kj.includes(z))) s+=2; if(q.l===k.f&&q.l!=="ん"||k.l===q.f&&k.l!=="ん") s+=1 }); if(!s) continue; if(M().wk[x.w]) s+=1.5; else { const z=S0[x.w]; if(z&&z.b<7&&z.d<=TODAY) s+=1 } s+=Math.random()*1.5; if(s>bs){ bs=s; best=x.w } } return best }

/* ---------- 神 phước thần ---------- */
const GOD={
  raijin:{n:"Raijin",jp:"雷神",vi:"Thần Sấm",c:["#ffe45c","#5a2ac0"],s:"雷のように素早く答えなさい。",sv:"Hãy trả lời nhanh như sấm chớp."},
  fujin:{n:"Fujin",jp:"風神",vi:"Thần Gió",c:["#8dffd2","#0e6656"],s:"風は止まらない。前へ進みなさい。",sv:"Gió không dừng lại. Hãy tiến lên phía trước."},
  ama:{n:"Amaterasu",jp:"天照",vi:"Nữ thần Mặt Trời",c:["#ffd58a","#c0440e"],s:"明けない夜はありません。",sv:"Không có đêm nào mà không sáng."},
  susa:{n:"Susanoo",jp:"素戔嗚",vi:"Thần Bão Biển",c:["#8fd4ff","#123a92"],s:"嵐を恐れるな。力を貸そう。",sv:"Đừng sợ bão. Ta cho mượn sức."},
  benzai:{n:"Benzaiten",jp:"弁財天",vi:"Nữ thần Âm nhạc và Ngôn từ",c:["#ffb4de","#8c1f60"],s:"美しい言葉は人の心を動かします。",sv:"Lời đẹp làm lòng người rung động."},
  inari:{n:"Inari",jp:"稲荷",vi:"Thần Lúa, chủ của bầy cáo",c:["#ffc678","#a62c12"],s:"努力すれば、必ず実ります。",sv:"Cố gắng thì nhất định sẽ kết trái."},
  tsuki:{n:"Tsukuyomi",jp:"月読",vi:"Thần Mặt Trăng",c:["#d6dcff","#2a3278"],s:"月は静かに見守っています。",sv:"Mặt trăng đang lặng lẽ dõi theo."}
};
const pc=x=>Math.round(x*100)+"%";
const BOON={
  rai1:{g:"raijin",n:"Sấm đáp lời",jp:"雷鳴",v:[2,4,6],d:v=>`Mỗi câu đúng, sét đánh một quái ${v}`},
  rai2:{g:"raijin",n:"Trống sấm",jp:"雷太鼓",v:[7,11,16],d:v=>`Khi Nhập tâm, sét đánh mọi quái ${v}`},
  rai3:{g:"raijin",n:"Tĩnh điện",jp:"静電気",v:[4,7,11],d:v=>`Quái đánh trúng máu bạn thì bị giật ${v}`},
  rai4:{g:"raijin",n:"Chớp mở màn",jp:"稲妻",v:[6,10,15],d:v=>`Vào trận, mọi quái mất ${v} máu`},
  fu1:{g:"fujin",n:"Gió thuận",jp:"追い風",v:[4,3,2],d:v=>`Lá thứ ${v} mỗi lượt không tốn năng lượng`},
  fu2:{g:"fujin",n:"Gió lưu luyến",jp:"名残の風",v:[1,2,3],d:v=>`Cuối lượt giữ lại ${v} lá bên trái nhất trên tay`},
  fu3:{g:"fujin",n:"Gió xoáy",jp:"つむじ風",v:[3,5,7],d:v=>`Mỗi lần rút thêm lá giữa lượt: +${v} giáp`},
  fu4:{g:"fujin",n:"Bước đầu nhanh",jp:"疾風",v:[1,2,3],d:v=>`Lượt đầu mỗi trận rút thêm ${v} lá`},
  am1:{g:"ama",n:"Nắng sớm",jp:"朝日",v:[3,5,8],d:v=>`Thắng trận: hồi ${v} máu`},
  am2:{g:"ama",n:"Can đảm",jp:"勇気",v:[3,5,7],d:v=>`Thắng cược: hồi ${v} máu`},
  am3:{g:"ama",n:"Hào quang",jp:"後光",v:[1,2,3],d:v=>v>1?`${v} lượt đầu mỗi trận: +1 năng lượng`:"Lượt đầu mỗi trận: +1 năng lượng"},
  am4:{g:"ama",n:"Sưởi thép",jp:"温もり",v:[2,3,5],d:v=>`Lá đã nâng cấp gây thêm ${v} sát thương`},
  su1:{g:"susa",n:"Lưỡi gươm bão",jp:"嵐の剣",v:[1,2,3],d:v=>`Lá tấn công +${v} sát thương`},
  su2:{g:"susa",n:"Liều mình",jp:"背水",v:[3,5,7],d:v=>`Khi còn dưới nửa máu: lá tấn công +${v} sát thương`},
  su3:{g:"susa",n:"Dứt điểm",jp:"止め",v:[.1,.15,.2],d:v=>`Quái thường và tinh anh còn dưới ${pc(v)} máu thì gục luôn khi trúng đòn`},
  su4:{g:"susa",n:"Sóng dữ",jp:"荒波",v:[.35,.5,.7],d:v=>`Lá tấn công giá 2 trở lên lan ${pc(v)} sát thương sang quái khác`},
  be1:{g:"benzai",n:"Đàn nối từ",jp:"琵琶",v:[.25,.4,.6],d:v=>`しりとり mạnh thêm ${pc(v)}`},
  be2:{g:"benzai",n:"Khúc hộ thân",jp:"守り歌",v:[2,3,5],d:v=>`Mỗi 役 ghép được: +${v} giáp`},
  be3:{g:"benzai",n:"Tai thính",jp:"地獄耳",v:[.4,.7,1],d:v=>v>=1?"Mỗi lượt, lá ghép được 役 đều sáng lên":`Mỗi lượt có ${pc(v)} cơ hội: lá ghép được 役 sáng lên`},
  be4:{g:"benzai",n:"Thuộc lòng",jp:"暗記",v:[6,10,15],d:v=>`Khi thuộc một lá: +${v} giáp và rút 1 lá`},
  in1:{g:"inari",n:"Cáo nhặt vàng",jp:"狐の小判",v:[1,2,3],d:v=>`Mỗi câu đúng: +${v} vàng (tối đa ${v*8} mỗi trận)`},
  in2:{g:"inari",n:"Mùa bội thu",jp:"豊作",v:[.3,.5,.8],d:v=>`Vàng sau trận +${pc(v)}`},
  in3:{g:"inari",n:"Lửa cáo",jp:"狐火",v:[7,11,16],d:v=>`Khi xoá được một Lá Quên, mọi quái mất ${v} máu`},
  in4:{g:"inari",n:"Của để dành",jp:"蓄え",v:[60,45,30],d:v=>`Cứ ${v} vàng đang giữ: lá tấn công +1 sát thương (tối đa 5)`},
  ts1:{g:"tsuki",n:"Trăng khuyết",jp:"三日月",v:[.3,.5,.75],d:v=>`Giữ lại ${pc(v)} giáp sang lượt sau`},
  ts2:{g:"tsuki",n:"Đêm lạnh",jp:"寒夜",v:[1,2,3],d:v=>`Vào trận, mọi quái bị Yếu ${v}`},
  ts3:{g:"tsuki",n:"Bóng che",jp:"月影",v:[4,6,9],d:v=>`Trả lời sai vẫn được ${v} giáp`},
  ts4:{g:"tsuki",n:"Gương bạc",jp:"銀の鏡",v:[2,3,4],d:v=>`Lá phòng thủ +${v} giáp`},
  /* phước đôi: cần có phước của cả hai vị */
  d_kaze:{g:"raijin",h:"fujin",n:"Phong thần Lôi thần",jp:"風神雷神",duo:1,d:()=>"Chỉ cần đúng 2 lá là Nhập tâm, và sét đánh mọi quái 6"},
  d_hitsuki:{g:"ama",h:"tsuki",n:"Nhật Nguyệt",jp:"日月",duo:1,d:()=>"Lượt lẻ hồi 2 máu, lượt chẵn +7 giáp"},
  d_iwato:{g:"ama",h:"susa",n:"Hang đá mở cửa",jp:"天の岩戸",duo:1,d:()=>"Một lần mỗi lượt chơi: sắp gục thì đứng dậy với 40% máu"},
  d_fuku:{g:"inari",h:"benzai",n:"Phúc Lộc",jp:"福の神",duo:1,d:()=>"Mỗi 役 ghép được: +3 vàng"},
  d_arashi:{g:"raijin",h:"susa",n:"Bão Sấm",jp:"雷雨",duo:1,d:()=>"Lá tấn công trả lời đúng có 25% cơ hội ra hai lần"},
  d_fue:{g:"fujin",h:"benzai",n:"Sáo Gió",jp:"風の笛",duo:1,d:()=>"Mỗi しりとり: rút 1 lá"},
  d_yako:{g:"tsuki",h:"inari",n:"Cáo Đêm",jp:"夜狐",duo:1,d:()=>"Đánh trúng Điểm yếu: ×3 thay vì ×2"}
};
const gl=k=>R&&R.gods&&R.gods[k]||0, gv=k=>{ const l=gl(k); return l?BOON[k].v[Math.min(l,3)-1]:0 };
const hasGod=g=>!!(R.gods&&Object.keys(R.gods).some(k=>R.gods[k]&&(BOON[k].g===g||BOON[k].h===g)));
const RAR=["","並","珍","極"], RARV=["","thường","hiếm","quý"];
const crest=(g,cls)=>`<span class="g2-crest ${cls||""}" style="--a:${GOD[g].c[0]};--b:${GOD[g].c[1]}">${ic("g_"+g)}</span>`;
function boonOpts(g){ const own=k=>gl(k); const base=Object.keys(BOON).filter(k=>BOON[k].g===g&&!BOON[k].duo&&own(k)<3); const o=shuf(base).slice(0,3).map(k=>{ const fl=R.done.length, x=Math.random(); let l=own(k)?own(k)+1:x<.06+fl*.012?3:x<.3+fl*.025?2:1; if(!own(k)&&mod("bless")) l++; return {k,l:Math.min(3,l)} }); const du=Object.keys(BOON).filter(k=>BOON[k].duo&&!own(k)&&(BOON[k].g===g||BOON[k].h===g)&&hasGod(BOON[k].g)&&hasGod(BOON[k].h)); if(du.length&&Math.random()<.6) o[Math.min(o.length,2)]={k:pick(du),l:1}; return o }
function godPair(){ const w=Object.keys(GOD).filter(g=>openK(g)&&Object.keys(BOON).some(k=>BOON[k].g===g&&!BOON[k].duo&&gl(k)<3)); const pk=ex=>{ const L=w.filter(g=>g!==ex); let t=L.reduce((a,g)=>a+(hasGod(g)?1.7:1),0)*Math.random(); for(const g of L){ t-=hasGod(g)?1.7:1; if(t<=0) return g } return L[L.length-1] }; const a=pk(), b=pk(a); return [a,b].filter(Boolean) }
const PAT=`<pattern id="g2pt" width="36" height="18" patternUnits="userSpaceOnUse"><g fill="none" stroke="#fff" stroke-width="1.3" opacity=".22">${[[0,18],[36,18],[18,9],[18,27],[0,0],[36,0]].map(([x,y])=>[17,11,5].map(r=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")).join("")}</g></pattern>`;
function boonArt(k){ const b=BOON[k], [a,c]=GOD[b.g].c, d=b.h?GOD[b.h].c:[a,c], u="ga"+k; const rays=[...Array(18)].map((_,i)=>{ const q=i/18*6.283, w=.055; return `M100,74L${100+Math.cos(q-w)*170},${74+Math.sin(q-w)*170}L${100+Math.cos(q+w)*170},${74+Math.sin(q+w)*170}Z` }).join("");
  const em=(g,x,s,ik)=>`<g transform="translate(${x-256*s},${74-256*s}) scale(${s})"><path d="${U.IC[ik||"g_"+g]}" fill="${GOD[g].c[1]}" stroke="${GOD[g].c[1]}" stroke-width="44" stroke-linejoin="round"/><path d="${U.IC[ik||"g_"+g]}" fill="url(#${u}m)"/></g>`;
  return `<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${PAT.replace("g2pt",u+"p")}<radialGradient id="${u}g" cx=".5" cy=".5" r=".72"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${a}" stop-opacity=".5"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><linearGradient id="${u}m" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff3c8"/><stop offset="1" stop-color="${a}"/></linearGradient><linearGradient id="${u}b" x1="0" x2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${d[1]}"/></linearGradient></defs><rect width="200" height="150" fill="url(#${u}b)"/><rect width="200" height="150" fill="url(#${u}p)"/><path d="${rays}" fill="#fff" opacity=".1"/><rect width="200" height="150" fill="url(#${u}g)"/><circle cx="100" cy="74" r="${b.h?0:54}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.5"/>${b.h?em(b.g,62,.155)+em(b.h,140,.155):em(b.g,100,.17,"b_"+k)}</svg>` }
function boonCard(o,act){ const b=BOON[o.k], cur=gl(o.k), g=GOD[b.g]; return `<${act?`button type="button" data-v18="${act}" data-k="${o.k}"`:"div"} class="g2-gb ${b.duo?"duo":"l"+o.l}" style="--a:${g.c[0]};--b:${g.c[1]}"><span class="art">${boonArt(o.k)}<i class="jp rr">${b.duo?"合":RAR[o.l]}</i>${b.duo?"":crest(b.g,"cn")}</span><b>${b.n}</b><span class="jp nm">${b.jp}</span><small>${b.d(b.v?b.v[o.l-1]:0).replace(/(\d+%?)/g,"<strong>$1</strong>")}</small><em>${b.duo?`Phước đôi · ${g.n} và ${GOD[b.h].n}`:cur?`Bậc ${cur} → ${o.l}`:`Bậc ${o.l} · ${RARV[o.l]}`}</em></${act?"button":"div"}>` }
function godSheet(){ const L=Object.keys(R.gods||{}).filter(k=>R.gods[k]); return L.length?`<h4>Phước thần đang có</h4><div class="g2-gbs mini">${L.map(k=>boonCard({k,l:Math.min(3,R.gods[k])}).replace(/<em>.*?<\/em>/,`<em>${BOON[k].duo?"Phước đôi":"Bậc "+R.gods[k]}</em>`)).join("")}</div>`:"" }
V.act("g2godinfo",b=>{ const k=b.dataset.k, o=BOON[k]; if(o) V.fx.banner(`<b>${o.n}</b> · ${o.d(o.v?gv(k):0)}`,"sm") });
/* màn chọn: 2 cổng → 3 phước */
V.screen("g2god",function(m){ V.title("Đền thần"); if(!R.god){ R.god={pair:godPair()}; save() } const s=R.god; let h="";
  if(s.q){ const q=s.q; h=`<div class="v18-wrap"><div class="v18-panel v18-rvq"><div class="v18-cardhd"><span>Khấn thần</span><span>${esc(q.label)}</span></div><div class="v18-prompt">${q.prompt}</div><div class="v18-opts">${q.opts.map((o,i)=>`<button type="button" class="v18-opt" data-v18="g2prayans" data-k="${i}"><span class="bub">${i+1}</span><span class="tx">${o}</span></button>`).join("")}</div><div id="g2prfb"></div></div></div>` }
  else if(!s.g) h=`<div class="g2-gate">${ribbon("Hai cổng đền","神の鳥居")}<p>Mỗi vị thần cho một kiểu phước khác nhau. Chọn một cổng.</p><div class="g2-gts">${s.pair.map(g=>`<button type="button" class="g2-gt" data-v18="g2gate" data-k="${g}" style="--a:${GOD[g].c[0]};--b:${GOD[g].c[1]}"><span class="tr"><svg viewBox="0 0 200 190" aria-hidden="true"><path d="M8,20Q100,46 192,20L188,44Q100,64 12,44Z" fill="#d8402c"/><path d="M4,12Q100,40 196,12L194,24Q100,50 6,24Z" fill="#2a1418"/><path d="M26,72H174V88H26Z" fill="#c43624"/><path d="M42,50H60L56,190H34Z" fill="#d8402c"/><path d="M140,50H158L166,190H144Z" fill="#b8301f"/><path d="M90,56H110V74H90Z" fill="#2a1418"/></svg>${crest(g,"xl")}</span><b>${GOD[g].n} <i class="jp">${GOD[g].jp}</i></b><small>${GOD[g].vi}</small><em>${GODK[g]}</em>${hasGod(g)?`<u>đã có phước của vị này</u>`:""}</button>`).join("")}</div></div>`;
  else { const g=GOD[s.g]; h=`<div class="g2-god"><div class="g2-gh">${crest(s.g,"lg")}<div><b>${g.n} <span class="jp">${g.jp}</span></b><p class="jp">${g.s}</p><small>${g.sv}</small></div><button type="button" class="g2-sayb" data-v18="g2gsay" title="Nghe">♪</button></div><div class="g2-gbs">${s.opts.map(o=>boonCard(o,"g2boon")).join("")}</div><div class="g2-gf">${s.pray?`<span class="ok">${s.pray>0?"Lời khấn được nghe: mọi phước lên 1 bậc":"Khấn chưa thành: mất một lựa chọn"}</span>`:s.opts.some(o=>!BOON[o.k].duo&&o.l<3)?`<button type="button" class="g2-btn" data-v18="g2pray">${ic("u_pray")}Khấn <small>trả lời 1 câu: đúng thì mọi phước lên 1 bậc, sai thì mất 1 lựa chọn</small></button>`:""}${R.rr>0?`<button type="button" class="g2-btn" data-v18="g2greroll">${ic("u_roll")}Đổi phước <small>còn ${R.rr} lần</small></button>`:""}<button type="button" class="g2-btn no" data-v18="g2godno">Đi tiếp, không nhận</button></div></div>` }
  m.innerHTML=`<div class="g2-sl">${h}</div>`; inRoom(m,"god") });
const GODK={raijin:"Sét, đánh nhiều quái",fujin:"Rút bài, thêm lượt ra lá",ama:"Hồi máu, năng lượng",susa:"Sát thương lớn",benzai:"Ghép 役, học thuộc",inari:"Vàng, xoá Lá Quên",tsuki:"Giáp, làm yếu quái"};
V.act("g2gate",b=>{ const s=R.god; if(!s||s.g) return; s.g=b.dataset.k; s.opts=boonOpts(s.g); if(LS()) LTSAN.flash&&LTSAN.flash(GOD[s.g].c[0],.4,420); SFX.skill(); save(); V.show("g2god") });
V.act("g2gsay",()=>{ const s=R.god; if(s&&s.g) V.say(GOD[s.g].s) });
V.act("g2greroll",()=>{ const s=R.god; if(!s||!s.g||!(R.rr>0)) return; R.rr--; s.opts=boonOpts(s.g); s.pray=0; SFX.card(); save(); V.show("g2god") });
V.act("g2pray",()=>{ const s=R.god; if(!s||s.pray||s.q) return; s.q=makeEvQ(); if(!s.q){ s.pray=1; s.opts.forEach(o=>{ if(!BOON[o.k].duo) o.l=Math.min(3,o.l+1) }) } save(); V.show("g2god") });
V.act("g2prayans",b=>{ const s=R.god, q=s&&s.q; if(!q||q.done) return; q.done=1; const k=+b.dataset.k, ok=k===q.ans; markOpts(".v18-rvq",q.ans,k); V.gradeQ(q,ok); if(ok){ SFX.ok(); s.pray=1; s.opts.forEach(o=>{ if(!BOON[o.k].duo) o.l=Math.min(3,o.l+1) }) } else { SFX.bad(); if(q.key&&!R.wrong.includes(q.key)) R.wrong.push(q.key); s.pray=-1; if(s.opts.length>1) s.opts.splice(Math.floor(Math.random()*s.opts.length),1) } save(false); $("#g2prfb").innerHTML=fbHTML(ok,ok?"Thần đã nghe thấy: mọi phước lên 1 bậc":"Chưa đúng: mất một lựa chọn",q,"g2prayn") });
V.act("g2prayn",()=>{ const s=R.god; if(!s) return; s.q=null; save(); V.show("g2god") });
V.act("g2boon",b=>{ const s=R.god, o=s&&s.opts&&s.opts.find(x=>x.k===b.dataset.k); if(!o) return; R.gods=R.gods||{}; R.gods[o.k]=BOON[o.k].duo?1:o.l; SFX.win(); $$("#v18 .g2-gb").forEach(x=>{ x.disabled=true; x.classList.toggle("take",x===b); x.classList.toggle("fade",x!==b) }); const bk=s.back; R.god=null; save(); setTimeout(()=>godDone(bk),760) });
V.act("g2godno",()=>{ const bk=R.god&&R.god.back; R.god=null; godDone(bk) });
function godDone(bk){ if(bk==="map"){ save(); return V.show("g2map") } roomDone() }
const markOpts=(sel,ans,k)=>$$(sel+" .v18-opt").forEach((el,i)=>{ el.disabled=true; if(i===ans) el.classList.add("right"); else if(i===k) el.classList.add("wrong") });
const fbHTML=(ok,t,q,act)=>`<div class="v18-fb ${ok?"ok":"ng"}"><div class="v18-fbh">${t}</div><div class="v18-fbi">${q.info||""}</div>${q.key?V.memoBtn(q.key):""}<button type="button" class="v18-next" data-v18="${act}">Tiếp (Enter)</button></div>`;

/* ---------- quà khởi đầu ---------- */
const rareK=()=>Object.keys(CARD).filter(k=>CARD[k].r===2&&openK(k));
const GIFT={
  hp:{n:"Bữa cơm no",jp:"ご飯",i:"u_hp",d:"Máu tối đa +10",go:()=>{ R.max+=10; R.hp+=10 }},
  gold:{n:"Túi tiền rơi",jp:"財布",i:"u_gold",d:"+110 vàng",go:()=>{ R.gold+=110 }},
  rel:{n:"Bùa may mắn",jp:"お守り",i:"r_omamori",d:"Nhận 1 bùa ngẫu nhiên",go:()=>addRelic(randRelic())},
  up:{n:"Đá mài",jp:"砥石",i:"u_anvil",d:"Nâng cấp ngẫu nhiên 3 lá",go:()=>shuf(R.deck.filter(c=>!c.up)).slice(0,3).forEach(c=>c.up=1)},
  yaku:{n:"Tập thơ nối từ",jp:"連歌集",i:"u_yk",d:"2 役 ngẫu nhiên lên 1 cấp",go:()=>shuf(YKK).slice(0,2).forEach(k=>ykUp(k))},
  card:{n:"Cuộn sách hiếm",jp:"秘伝書",i:"r_scroll",d:"Nhận 1 lá hiếm đã nâng cấp",go:()=>{ const c=mkCard(pick(rareK())); c.up=1; R.deck.push(c) }},
  pots:{n:"Hai lọ thuốc",jp:"薬二つ",i:"p_draw",d:"Nhận 2 lọ thuốc ngẫu nhiên",go:()=>{ while(R.pots.length<potMax()) R.pots.push(pick(Object.keys(POT))) }},
  xrel:{x:1,n:"Khế ước với quỷ",jp:"鬼の契約",i:"c_curse",d:"Nhận 1 bùa quý",m:"Máu tối đa −12",go:()=>{ const L=Object.keys(RELIC).filter(k=>RRAR[k]===3&&openK(k)&&!R.relics.includes(k)); addRelic(pick(L)); R.max-=12; R.hp=Math.min(R.hp,R.max) }},
  xgod:{x:1,n:"Lời thề với thần",jp:"誓い",i:"m_god",d:"Chọn ngay 1 phước thần",m:"2 Lá Quên vào bộ bài",go:()=>{ addForgetN(2); R.god={pair:godPair(),back:"map"}; return "g2god" }},
  xcard:{x:1,n:"Vay sách cổ",jp:"古書",i:"u_book",d:"Nhận 3 lá hiếm",m:"Mất hết vàng và 10 máu",go:()=>{ shuf(rareK()).slice(0,3).forEach(t=>R.deck.push(mkCard(t))); R.gold=0; R.hp=Math.max(1,R.hp-10) }},
  xthin:{x:1,n:"Buông bỏ",jp:"断捨離",i:"u_cut",d:"Bỏ 4 lá Chém và Đỡ đòn",m:"Mất 12 máu",go:()=>{ const a=shuf(R.deck.filter(c=>c.t==="strike")).slice(0,2).concat(shuf(R.deck.filter(c=>c.t==="defend")).slice(0,2)).map(c=>c.id); R.deck=R.deck.filter(c=>!a.includes(c.id)); R.hp=Math.max(1,R.hp-12) }}
};
function addForgetN(n){ const w=shuf(R.deck.filter(c=>c.t!=="forget"&&WM[c.w])).slice(0,n); w.forEach(c=>R.deck.push({id:uid(),t:"forget",w:c.w,up:0})) }
V.screen("g2gift",function(m){ if(!R||!R.gift) return V.show("g2map"); V.title("Quà khởi đầu"); m.innerHTML=`<div class="g2x room gift"><div class="g2-cv" id="g2cv"></div>${topBar()}<div class="g2-ov"><div class="g2-win">${ribbon("Quà khởi đầu","旅立ちの贈り物")}${R.mod?`<div class="g2-mods">${R.mod.map(k=>`<span class="${MODS[k].g?"g":"b"}"><b>${MODS[k].n} <i class="jp">${MODS[k].jp}</i></b>${MODS[k].d}</span>`).join("")}</div>`:""}<p class="g2-sub">Trước cổng tháp có vài món quà. Chỉ được mang theo một.</p><div class="g2-gfs">${R.gift.map((k,i)=>{ const g=GIFT[k]; return `<button type="button" class="g2-gi${g.x?" x":""}" data-v18="g2gift" data-k="${k}" style="animation-delay:${i*.09}s"><span>${ic(g.i)}</span><b>${g.n}</b><i class="jp">${g.jp}</i><small>${g.d}</small>${g.m?`<em>Đổi lại: ${g.m}</em>`:""}</button>` }).join("")}</div></div></div></div>`; roomScene("gift") });
V.act("g2gift",b=>{ const g=GIFT[b.dataset.k]; if(!g||!R.gift) return; R.gift=null; const to=g.go(); SFX.win(); save(); $$("#v18 .g2-gi").forEach(x=>{ x.disabled=true; x.classList.add(x===b?"take":"fade") }); setTimeout(()=>V.show(to||"g2map"),650) });

/* ---------- 書斎 mở khoá ---------- */
V.act("g2lab",()=>labSheet());
function labSheet(){ const g=META(); V.sheet(`<div class="v18-sh-top"><div><div class="eyebrow">Mở khoá giữ mãi giữa các lượt chơi</div><h3>Thư phòng <span class="jp">書斎</span></h3></div><button type="button" class="v18-x" data-v18x>✕</button></div><div class="g2-jade">${ic("u_jade")}<b>${g.jade}</b> ngọc <small>Mỗi lượt chơi đều được ngọc, kể cả khi thua. Đi xa, hạ tinh anh, ghép nhiều 役, chọn 段 cao thì được nhiều hơn.</small></div><div class="g2-lab">${Object.entries(LAB).map(([k,x])=>{ const l=ul(k), mx=l>=x.c.length, c=x.c[l]; return `<button type="button" class="g2-lb${mx?" done":g.jade>=c?" can":""}" data-v18="g2buy" data-k="${k}" ${mx||g.jade<c?"disabled":""}><span>${ic(x.i)}</span><b>${x.n} <i class="jp">${x.jp}</i></b><small>${x.d(Math.min(l+1,x.c.length))}</small><em>${mx?"Đã có":`${ic("u_jade")}${c}`}${x.c.length>1?`<u>${x.c.map((_,i)=>`<i class="${i<l?"f":""}"></i>`).join("")}</u>`:""}</em></button>` }).join("")}</div>`) }
V.act("g2buy",b=>{ const g=META(), k=b.dataset.k, x=LAB[k], l=ul(k); if(!x||l>=x.c.length||g.jade<x.c[l]) return; g.jade-=x.c[l]; g.un[k]=l+1; V.dirty(); SFX.win(); const s=$("#v18sheet"); if(s) s.remove(); if(V.UI.scr==="g2home") V.show("g2home"); labSheet() });
V.act("g2asc",b=>{ const mx=META().asc[PREF.lv]||0; PREF.asc=clamp((PREF.asc||0)+(+b.dataset.k),0,mx); SFX.card(); V.show("g2home") });
V.act("g2ascinfo",()=>V.sheet(`<div class="v18-sh-top"><div><div class="eyebrow">Thắng một 段 thì mở 段 kế tiếp của cấp đó</div><h3>Độ khó <span class="jp">段位</span></h3></div><button type="button" class="v18-x" data-v18x>✕</button></div><ol class="g2-dan">${DAN.slice(1).map((d,i)=>`<li class="${i<(PREF.asc||0)?"on":""}">${d}</li>`).join("")}</ol><p class="small">Các điều kiện cộng dồn. Mỗi 段 thêm 15% ngọc.</p>`));
V.act("g2daily",()=>{ const d=daily(), done=META().dai.k===dayKey(); V.sheet(`<div class="v18-sh-top"><div><div class="eyebrow">Mỗi ngày một bản đồ giống nhau cho mọi lần chơi</div><h3>Thử thách hôm nay <span class="jp">日替わり</span></h3></div><button type="button" class="v18-x" data-v18x>✕</button></div><div class="g2-day"><img src="${U.picURL("h_"+d.cls)}" alt=""><div><p>Nhân vật: <b>${A.HERO[d.cls].n}</b> · cấp <b>${LV[PREF.lv].n}</b></p><div class="g2-mods">${d.mod.map(k=>`<span class="${MODS[k].g?"g":"b"}"><b>${MODS[k].n} <i class="jp">${MODS[k].jp}</i></b>${MODS[k].d}</span>`).join("")}</div><p class="small">${done?`Hôm nay bạn đã chơi: tầng ${META().dai.fl}. Chơi lại vẫn được, ngọc tính như thường.`:"Lần đầu trong ngày được gấp đôi ngọc."}</p><button type="button" class="v18-go" data-v18="g2new" data-k="${PREF.lv}" data-day="1">Vào thử thách</button></div></div>`) });

/* ---------- dựng một lượt chơi ---------- */
const potMax=()=>R&&R.relics&&R.relics.includes("inro")?3:2;
function newRun(k,day){ const L=LV[k], g=META(), D=day?daily():null; WM=wmap(k); const cls=D?D.cls:CLS.includes(PREF.cls)?PREF.cls:"knight"; const as=day?0:clamp(PREF.asc||0,0,g.asc[k]||0); let hp=L.hp+ul("hp")*4-(as>=8?10:0); if(D&&D.mod.includes("glass")) hp=Math.round(hp*.7);
  R={v:35,lv:k,hp,max:hp,gold:60+ul("gold")*25+(D&&D.mod.includes("rich")?120:0),deck:[],relics:[CREL[cls]],pots:["heal"],map:D?seeded(dayKey()+7,genMap):genMap(),pos:null,done:[],wrong:[],learned:[],t0:Date.now(),st:{f:0,ok:0,ng:0,yk:0,el:0,ch:0},cls,asc:as,yk:{},gods:{},rr:ul("roll"),mod:D?D.mod:null,day:D?dayKey():0};
  ["strike","strike","strike","strike","strike","defend","defend","defend","defend","bash"].forEach(t=>R.deck.push(mkCard(t,linkWord(.75)||undefined))); shuf(YKK).slice(0,ul("yaku")).forEach(x=>ykUp(x)); if(ul("pot")) R.pots.push(pick(Object.keys(POT))); if(as>=4) addForgetN(1); if(D&&D.mod.includes("fog")) addForgetN(3);
  const G=Object.keys(GIFT), good=shuf(G.filter(x=>!GIFT[x].x)).slice(0,ul("gift")?3:2); R.gift=good.concat(pick(G.filter(x=>GIFT[x].x))); g.runs=(g.runs||0)+1; save() }
/* lượt chơi lưu từ bản cũ: thêm phần còn thiếu */
function fixRun(){ if(!R) return; R.yk=R.yk||{}; R.gods=R.gods||{}; R.asc=R.asc||0; R.st=R.st||{f:0,ok:0,ng:0}; if(R.rr==null) R.rr=ul("roll") }

/* ---------- trận: phần cộng thêm ---------- */
const AFX=[{n:"Bọc thép",d:"Vào trận với 14 giáp.",blk:14},{n:"Cuồng nộ",d:"Vào trận với +2 Sức mạnh.",str:2},{n:"Bất tử",d:"Lần đầu bị hạ, nó đứng dậy với 30% máu.",revive:1},{n:"Hút máu",d:"Đòn trúng bạn bao nhiêu máu thì nó hồi bấy nhiêu.",drain:1},{n:"Vỏ chữ",d:"Mỗi lần bạn trả lời sai, nó được 5 giáp.",shell:5},{n:"Hộ pháp",d:"Cuối mỗi lượt của nó: +5 giáp.",rock:5}];
function bolt(e,d,t){ if(!e||e.dead||e.hp<=0||!(d>0)) return; const bl=Math.min(e.blk,d); e.blk-=bl; e.hp-=d-bl; const L=LS(); if(L){ L.efx&&L.efx(t||"elec",e.who); L.num(e.who,d-bl?d-bl:"Chặn "+bl,d-bl?"":"miss") } else num(e.who,d-bl,"") }
const anyFoe=()=>{ const a=alive(); return a.length?pick(a):null };
function drawX(n){ const a=F.hand.length; drawN(n); if(F.hand.length>a&&gl("fu3")){ F.p.blk+=gv("fu3") } }
const plusAtk=c=>(gl("su1")?gv("su1"):0)+(gl("su2")&&R.hp<=R.max/2?gv("su2"):0)+(gl("in4")?Math.min(5,Math.floor(R.gold/gv("in4"))):0)+(c&&c.up&&gl("am4")?gv("am4"):0);
const plusDef=c=>c&&CARD[c.t].ty==="def"&&gl("ts4")?gv("ts4"):0;
const betMax=()=>1+(has("dice")?1:0);
/* đủ số lần trả lời đúng thì thuộc lá: lên cấp, rồi được ấn vàng */
const mNeed=()=>has("seal")?2:3;
function learn(c){ if(c.tmp||c.t==="forget") return; c.m=(c.m||0)+1; const n=mNeed(); if(c.m<n||c.sl) return; const w=wordOf(c); c.m=0; c.mk=1; if(!c.up) c.up=1; else c.sl=1; if(gl("be4")){ F.p.blk+=gv("be4"); drawX(1) } setTimeout(()=>{ if(F&&F.live) V.fx.banner(`<span class="jp">覚えた!</span> Thuộc <b class="jp">${esc(bare(w.w))}</b>: ${c.sl?"lá được ấn vàng, mạnh thêm 25%":"lá lên cấp"}`,"gold") },1500) }
/* ---------- đặt cược 勝負 ---------- */
const mora=s=>s.match(/[ぁ-んー][ゃゅょぁぃぅぇぉ]?/g)||[];
const NEAR=[["か","が"],["き","ぎ"],["く","ぐ"],["け","げ"],["こ","ご"],["さ","ざ"],["し","じ"],["す","ず"],["せ","ぜ"],["そ","ぞ"],["た","だ"],["て","で"],["と","ど"],["は","ば"],["ひ","び"],["ふ","ぶ"],["へ","べ"],["ほ","ぼ"],["ち","し"],["つ","っ"],["う","お"],["い","え"],["しゅ","しょ"],["じゅ","じょ"],["きゅ","きょ"],["ちゅ","ちょ"],["りゅ","りょ"],["ひゃ","ひょ"],["ん","う"],["る","ろ"],["ね","れ"],["ぬ","め"],["わ","れ"]];
function hardQ(c){ const w=wordOf(c); if(w.g){ const G=KX.G, g=G[+c.w.slice(2)], o=shuf([g].concat(shuf(G.filter(x=>x!==g&&short(x.vi,40)!==short(g.vi,40))).slice(0,4))); return {label:"Mẫu ngữ pháp này nghĩa là?",prompt:`<span class="jp">${esc(g.t)}</span>`,opts:o.map(x=>esc(short(x.vi,40))),ans:o.indexOf(g),key:c.w,info:`<b class="jp">${esc(g.t)}</b> · ${esc(g.vi)}`,bet:1} }
  const info=`<b class="jp">${esc(w.w)}</b>${w.r&&w.r!==w.w?`（${esc(w.r)}）`:""} · ${esc(w.vi)}`, k=kanaOf(w), t=k?mora(k.rd):[];
  if(isKj(w.w)&&t.length>=2&&t.length<=7&&/^[ぁ-んー]+$/.test(k.rd)){ const ex=[], add=x=>{ if(x&&!t.includes(x)&&!ex.includes(x)&&ex.length<Math.min(4,8-t.length+1)) ex.push(x) }; shuf(t).forEach(x=>{ const n=NEAR.find(a=>a.includes(x)); if(n) add(n[0]===x?n[1]:n[0]) }); shuf([..."うんいつしきとかたなり"]).forEach(add); return {label:"Ghép cách đọc",prompt:esc(bare(w.w)),tl:shuf(t.concat(ex)).map((x,i)=>({x,i})),ansT:k.rd,n:t.length,key:w.w,info,sub:w.vi,bet:1} }
  const P=V.pool(R.lv), L0=[...bare(w.w)].length, o=shuf([w].concat(shuf(P.filter(x=>x.w!==w.w&&x.vi!==w.vi&&Math.abs([...x.w].length-L0)<=1)).slice(0,4))); return {label:"Từ nào mang nghĩa này?",prompt:esc(w.vi),vi:1,opts:o.map(x=>`<span class="jp">${esc(bare(x.w))}</span>`),ans:o.indexOf(w),key:w.w,info,bet:1} }
const BETS=15;
function quizHTML(){ const {q,c,tl}=F.q; const can=!q.bet&&!F.q.b&&!F.q.pr&&c.t!=="forget"&&(F.betN||0)<betMax(); let body;
  if(q.tl){ const pk=tl||[]; body=`<div class="g2-tls">${[...Array(q.n)].map((_,i)=>`<span class="${pk[i]!=null?"f":""}">${pk[i]!=null?esc(q.tl[pk[i]].x):""}</span>`).join("")}</div><div class="g2-tlo">${q.tl.map((t,i)=>`<button type="button" data-v18="g2tile" data-k="${i}" ${pk.includes(i)?"disabled":""}>${esc(t.x)}</button>`).join("")}</div><button type="button" class="v18-link" data-v18="g2tback">Xoá một ô (phím Backspace)</button>` }
  else body=`<div class="v18-qzo g2-qo">${q.opts.map((o,i)=>`<button type="button" class="v18-opt" data-v18="g2ans" data-k="${i}"><span class="bub">${i+1}</span><span class="tx">${o}</span></button>`).join("")}</div>`;
  return `<div class="g2-qz${q.bet?" bet":""}${/^(word|scene|cloze|listen)$/.test(q.kind)?" giau":""}"><div class="g2-qc">${cardHTML(c)}</div><div class="g2-qb">${q.bet?`<div class="g2-tm"><i style="animation-duration:${BETS}s"></i></div>`:""}<div class="g2-qh">${esc(q.label)}${q.bet?`<b>Cược: lực +60%</b>`:""}${F.q.b?`<b class="k8-hai">Câu ${F.q.b}/2</b>`:""}${TU()&&R.kk&&R.kk[c.w]?KT.nhan(R.kk[c.w]):""}</div><div class="g2-qp${q.vi?" vi":" jp"}">${q.prompt}</div>${q.sub?`<div class="g2-qs">${esc(q.sub)}</div>`:""}${body}<div class="g2-qf">${can?`<button type="button" class="g2-betb" data-v18="g2bet"><b><span class="jp">勝負</span> Đặt cược</b><small>Câu khó hơn, ${BETS} giây. Đúng: lực +60%. Sai: lá mất tác dụng, −4 máu</small></button>`:""}${q.bet||F.q.b===2||F.q.pr?"":`<button type="button" class="v18-link" data-v18="g2cancel">Huỷ, chọn lá khác</button>`}</div></div></div>` }
V.act("g2bet",()=>{ if(!F||!F.q||F.q.done||F.q.q.bet||(F.betN||0)>=betMax()) return; F.betN=(F.betN||0)+1; const c=F.q.c; F.q={q:hardQ(c),c,tl:[]}; SFX.skill(); const z=$("#g2quiz"); z.innerHTML=quizHTML(); const me=F.q; me.tm=setTimeout(()=>{ if(F&&F.q===me&&!me.done){ V.fx.banner("Hết giờ","sm"); settle(false,-1) } },BETS*1000) });
V.act("g2tile",b=>tile(+b.dataset.k)); V.act("g2tback",()=>{ if(F&&F.q&&!F.q.done&&F.q.tl&&F.q.tl.length){ F.q.tl.pop(); tileUp() } });
function tile(i){ const Q=F&&F.q; if(!Q||Q.done||!Q.q.tl||!Q.q.tl[i]||Q.tl.includes(i)||Q.tl.length>=Q.q.n) return; Q.tl.push(i); SFX.card(); tileUp(); if(Q.tl.length===Q.q.n) settle(Q.tl.map(k=>Q.q.tl[k].x).join("")===Q.q.ansT,-1) }
function tileUp(){ const Q=F.q; $$("#g2quiz .g2-tls span").forEach((e,i)=>{ const v=Q.tl[i]; e.textContent=v!=null?Q.q.tl[v].x:""; e.className=v!=null?"f":"" }); $$("#g2quiz .g2-tlo button").forEach((e,i)=>{ e.disabled=Q.tl.includes(i) }) }

/* ---------- sự kiện mới ---------- */
const PICKC=(t,L,act)=>pickSheet(t,L,act);
const EV2={
  poet:{n:"Thi sĩ nối từ",jp:"連歌師",i:"e_poet",d:"Một thi sĩ mời bạn chơi しりとり 5 lượt: chọn từ có âm đầu trùng với âm cuối của từ trước. Đúng từ 4 câu, thi sĩ nâng cho bạn một 役.",o:[{t:"Chơi",go:()=>{ R.ev.stage="ren"; R.ev.i=0; R.ev.ok=0; R.ev.q=null }}]},
  tanuki:{n:"Sòng xúc xắc của chồn",jp:"狸の賭場",i:"e_tanuki",d:"Chồn lửng tanuki lắc cốc: “Trả lời đúng một câu, ta trả gấp đôi.”",o:[{t:"Cược 40 vàng",off:()=>R.gold<40,go:()=>{ R.ev.bet=40; evq1() }},{t:"Cược tất tay",off:()=>R.gold<10,go:()=>{ R.ev.bet=R.gold; evq1() }}]},
  box:{n:"Chiếc hòm bị nguyền",jp:"呪いの箱",i:"e_box",d:"Chiếc hòm rỉ rên khe khẽ. Bên trong có ánh sáng của một lá bùa.",o:[{t:"Mở hòm",s:"Nhận 1 bùa, thêm 2 Lá Quên",go:()=>{ const k=randRelic(); addRelic(k); addForgetN(2); evEnd(k?`Nhận bùa <b>${RELIC[k].n}</b>: ${RELIC[k].d}. Hai từ cũ nhoè đi thành Lá Quên.`:"Hòm rỗng, chỉ có bụi.") }},{t:"Phá hòm lấy gỗ",s:"+25 vàng",go:()=>{ R.gold+=25; evEnd("Bán gỗ được 25 vàng.") }}]},
  onsen:{n:"Suối nước nóng",jp:"温泉",i:"e_onsen",d:"Hơi nước bốc lên giữa rừng tre. Bạn chỉ có thời gian cho một việc.",o:[{t:"Ngâm mình",s:"Hồi 40% máu",go:()=>{ const h=Math.min(R.max-R.hp,Math.round(R.max*.4)); R.hp+=h; evEnd(`Khoan khoái! Hồi ${h} máu.`) }},{t:"Gột rửa",s:"Xoá mọi Lá Quên và bỏ 1 lá tự chọn",go:()=>{ R.deck=R.deck.filter(c=>c.t!=="forget"); save(); PICKC("Chọn lá muốn bỏ",R.deck,"g2evrm") }}]},
  duel:{n:"Kiếm khách lang thang",jp:"浪人",i:"e_duel",d:"“Đằng kia có một con tinh anh. Dám đánh thì đi, thưởng về bạn cả.”",o:[{t:"Nhận lời",s:"Đánh một tinh anh, thắng được bùa và phước thần",go:()=>{ R.ev=null; save(); startFight("elite"); return 1 }}]},
  mirror:{n:"Hồ gương",jp:"鏡の池",i:"e_mirror",d:"Mặt hồ phản chiếu bộ bài của bạn, nhưng hình trong nước hơi khác.",o:[{t:"Soi gương",s:"Nhân đôi 1 lá tự chọn",go:()=>{ PICKC("Chọn lá muốn nhân đôi",R.deck.filter(c=>c.t!=="forget"),"g2evdup") }},{t:"Thả bài xuống hồ",s:"Đổi 3 lá Chém hoặc Đỡ đòn thành lá ngẫu nhiên",go:()=>{ const L=shuf(R.deck.filter(c=>c.t==="strike"||c.t==="defend")).slice(0,3); L.forEach(c=>{ const n=cardChoices(0)[0]; c.t=n.t; if(CARD[c.t].g&&R.lv==="n3") c.w=n.w }); evEnd(L.length?`Ba lá hoá thành: ${L.map(c=>`<b>${CARD[c.t].n}</b>`).join(", ")}.`:"Không có lá nào đổi được.") }}]},
  tome:{n:"Cuốn bí truyền cháy dở",jp:"燃える秘伝書",i:"e_tome",d:"Cuốn sách đang cháy. Thò tay vào thì bỏng, nhưng chữ bên trong rất quý.",o:[{t:"Giật lấy sách",s:"−8 máu, chọn 1 役 lên 2 cấp",go:()=>{ R.hp=Math.max(1,R.hp-8); R.ev.stage="yk"; R.ev.up=2 }},{t:"Đọc vội qua lửa",s:"Nâng cấp ngẫu nhiên 1 lá",go:()=>{ const c=shuf(R.deck.filter(x=>!x.up&&x.t!=="forget"))[0]; if(c) c.up=1; evEnd(c?`Lá <b>${CARD[c.t].n}</b> (<span class="jp">${esc(bare(wordOf(c).w))}</span>) đã lên cấp.`:"Chữ cháy mất rồi.") }}]}
};
function evEnd(t){ R.ev.stage="done"; R.ev.res=t }
function evq1(){ R.ev.stage="one"; R.ev.q=makeEvQ(); if(!R.ev.q) evEnd("Chồn ngủ gật mất rồi.") }
/* câu nối từ: cur là từ đang đứng */
function renQ(e){ const P=V.pool(R.lv), rnd1=()=>P[Math.floor(Math.random()*P.length)]; const okL=k=>k&&k.l!=="ん"; let cur=e.cur&&WM[e.cur], k=cur&&kanaOf(cur); const nexts=k0=>P.filter(x=>{ const q=kanaOf(x); return q&&q.f===k0.l&&x.w!==k0.w&&!(e.used||[]).includes(x.w) }); let N=okL(k)?nexts(k):[]; for(let i=0;i<60&&N.length<3;i++){ cur=rnd1(); k=kanaOf(cur); N=okL(k)?nexts(k):[] } if(!N.length) return null; const goodN=N.filter(x=>okL(kanaOf(x))), a=pick(goodN.length?goodN:N), used=new Set([cur.w,a.w]); const bad=shuf(P.filter(x=>{ const q=kanaOf(x); return q&&q.f!==k.l&&!used.has(x.w) })).slice(0,3), o=shuf([a].concat(bad)); e.used=(e.used||[]).concat(cur.w,a.w); return {cur:cur.w,cr:k.rd,lr:k.lr,cv:cur.vi,opts:o.map(x=>x.w),ans:o.indexOf(a),key:a.w,info:o.map(x=>`<b class="jp">${esc(x.w)}</b>（${esc(kanaOf(x).rd)}）${esc(x.vi)}`).join("<br>")} }
V.act("g2renans",b=>{ const e=R.ev, q=e&&e.q; if(!q||q.done) return; q.done=1; const k=+b.dataset.k, ok=k===q.ans; markOpts(".v18-rvq",q.ans,k); V.gradeQ({key:q.key},ok); if(ok){ e.ok++; SFX.ok() } else { SFX.bad(); if(!R.wrong.includes(q.key)) R.wrong.push(q.key) } e.cur=q.key; $("#g2evfb").innerHTML=fbHTML(ok,ok?"Nối được rồi":"Chưa nối được",{info:q.info,key:q.key},"g2rennext") });
V.act("g2rennext",()=>{ const e=R.ev; if(!e) return; e.i++; e.q=null; if(e.i>=5){ if(e.ok>=4){ e.stage="yk"; e.up=1 } else if(e.ok>=2){ R.gold+=e.ok*10; evEnd(`Nối đúng ${e.ok}/5. Thi sĩ tặng ${e.ok*10} vàng.`) } else evEnd(`Nối đúng ${e.ok}/5. Thi sĩ cười: “Lần sau nhé!”`) } save(); V.show("g2event") });
V.act("g2evyk",b=>{ const e=R.ev; if(!e||e.stage!=="yk") return; const k=b.dataset.k; ykUp(k,e.up||1); SFX.win(); evEnd(`役 <b>${YK[k].n}</b> <span class="jp">${YK[k].jp}</span> lên cấp ${ykL(k)}: ${YK[k].v(ykL(k))}.`); save(); V.show("g2event") });
V.act("g2ev2",b=>{ const e=R.ev, d=e&&EV2[e.id], o=d&&d.o[+b.dataset.i]; if(!o||e.stage||o.off&&o.off()) return; SFX.card(); if(o.go()) return; save(); if(!$("#v18sheet")||R.ev&&R.ev.stage) V.show("g2event") });
V.act("g2evone",b=>{ const e=R.ev, q=e&&e.q; if(!q||q.done) return; q.done=1; const k=+b.dataset.k, ok=k===q.ans; markOpts(".v18-rvq",q.ans,k); V.gradeQ(q,ok); const g=Math.min(R.gold,e.bet||0); if(ok){ R.gold+=g; SFX.win() } else { R.gold-=g; SFX.bad(); if(q.key&&!R.wrong.includes(q.key)) R.wrong.push(q.key) } e.won=ok; $("#g2evfb").innerHTML=fbHTML(ok,ok?`Đúng! Chồn đẩy ra ${g} vàng`:`Sai mất rồi, mất ${g} vàng`,q,"g2evonen") });
V.act("g2evonen",()=>{ const e=R.ev; if(!e) return; e.q=null; evEnd(e.won?"Chồn gãi đầu: “Giỏi chữ quá, ta đóng sòng đây!”":"Chồn vỗ bụng cười khà khà."); save(); V.show("g2event") });
const shut=()=>{ const s=$("#v18sheet"); if(s) s.remove() };
V.act("g2evrm",b=>{ const c=cardById(b.dataset.id); if(!c||!R.ev||R.ev.stage) return; R.deck=R.deck.filter(x=>x.id!==c.id); shut(); evEnd(`Đã gột sạch Lá Quên và bỏ lá <b>${CARD[c.t].n}</b>.`); save(); V.show("g2event") });
V.act("g2evdup",b=>{ const c=cardById(b.dataset.id); if(!c||!R.ev||R.ev.stage) return; R.deck.push(Object.assign({},c,{id:uid(),m:0})); shut(); evEnd(`Có thêm một lá <b>${CARD[c.t].n}</b> mang từ <b class="jp">${esc(bare(wordOf(c).w))}</b>.`); save(); V.show("g2event") });
function ev2Screen(m,ev){ const e=R.ev; let h="";
  if(e.stage==="ren"){ const q=e.q||(e.q=renQ(e)); if(!q){ evEnd("Thi sĩ bí từ mất rồi, tặng bạn 30 vàng."); R.gold+=30; save(); return V.show("g2event") } const rd=q.cr.replace(/ー+$/,""); h=`<div class="v18-panel v18-rvq"><div class="v18-cardhd"><span>Nối từ <span class="jp">しりとり</span></span><span>${e.i+1}/5 · đúng ${e.ok}</span></div><div class="g2-ren"><b class="jp">${esc(q.cur)}</b><span class="jp">${esc(rd.slice(0,-1))}<u>${esc(rd.slice(-1))}</u>${esc(q.cr.slice(rd.length))}</span><small>${esc(q.cv)}</small></div><p class="g2-rq">Từ nào đọc bắt đầu bằng <b class="jp">${esc(q.lr)}</b>?</p><div class="v18-opts">${q.opts.map((o,i)=>`<button type="button" class="v18-opt" data-v18="g2renans" data-k="${i}"><span class="bub">${i+1}</span><span class="tx jp">${esc(bare(o))}</span></button>`).join("")}</div><div id="g2evfb"></div></div>` }
  else if(e.stage==="one"){ const q=e.q; h=`<div class="v18-panel v18-rvq"><div class="v18-cardhd"><span>${esc(ev.n)} · cược ${e.bet} vàng</span><span>${esc(q.label)}</span></div><div class="v18-prompt">${q.prompt}</div><div class="v18-opts">${q.opts.map((o,i)=>`<button type="button" class="v18-opt" data-v18="g2evone" data-k="${i}"><span class="bub">${i+1}</span><span class="tx">${o}</span></button>`).join("")}</div><div id="g2evfb"></div></div>` }
  else if(e.stage==="yk") h=`<div class="v18-panel"><h3>Chọn 役 để nâng cấp</h3><div class="g2-ykl">${YKK.map(k=>ykRow(k,"g2evyk").replace(`→ ${ykL(k)+1}<`,`→ ${ykL(k)+(e.up||1)}<`).replace(`<b>${YK[k].v(ykL(k)+1)}</b>`,`<b>${YK[k].v(ykL(k)+(e.up||1))}</b>`)).join("")}</div></div>`;
  else if(e.stage==="done") h=`<div class="v18-panel g2-evp"><span class="g2-evi">${ic(ev.i)}</span><h3>${esc(ev.n)} <span class="jp">${ev.jp}</span></h3><p>${e.res}</p><button type="button" class="v18-go" data-v18="g2evdone">Tiếp tục</button></div>`;
  else h=`<div class="v18-panel g2-evp"><span class="g2-evi">${ic(ev.i)}</span><h3>${esc(ev.n)} <span class="jp">${ev.jp}</span></h3><p>${ev.d}</p><div class="g2-evo">${ev.o.map((o,i)=>`<button type="button" class="g2-eb" data-v18="g2ev2" data-i="${i}" ${o.off&&o.off()?"disabled":""}><b>${o.t}</b>${o.s?`<small>${o.s}</small>`:""}</button>`).join("")}<button type="button" class="g2-eb no" data-v18="g2evdone"><b>Đi tiếp</b></button></div></div>`;
  m.innerHTML=`<div class="v18-wrap">${h}</div>`; inRoom(m,"event") }

/* ---------- bản đồ ---------- */
const ROWS=13, COLS=4;
function genMap(){ const nodes={}, edges=new Set(); const key=(r,c)=>r+":"+c;
  for(let p=0;p<4;p++){ let c=p===0?0:p===1?COLS-1:Math.floor(Math.random()*COLS); for(let r=0;r<ROWS;r++){ nodes[key(r,c)]=nodes[key(r,c)]||{r,c,ty:""}; if(r<ROWS-1){ const nc=clamp(c+pick([-1,0,1]),0,COLS-1); edges.add(key(r,c)+">"+key(r+1,nc)); c=nc } } }
  Object.values(nodes).forEach(n=>{ const r=n.r; let ty;
    if(r===0) ty="fight"; else if(r===ROWS-1) ty="rest"; else if(r===2) ty="god"; else if(r===8) ty="chest";
    else { const x=Math.random(); if(r>=4&&x<.14) ty="elite"; else if(r>=3&&x<.26) ty="rest"; else if(r>=2&&x<.36) ty="shop"; else if(r>=4&&x<.48) ty="god"; else if(x<(r>=4?.6:.5)) ty="event"; else ty="fight" }
    if(r===6&&ty!=="rest"&&Math.random()<.5) ty="rest"; n.ty=ty });
  return {nodes,edges:[...edges]} }
const ICON={fight:A.ic.sword,elite:A.ic.elite,rest:A.ic.rest,shop:A.ic.shop,event:A.ic.ask,god:A.ic.ask,chest:A.ic.chest,boss:A.ic.skull};
const enMax=()=>3+(F?F.p.zen:0)+(has("oni")?1:0);
const T41=window.THAP41||null;
const TYN={fight:"Quái",elite:"Tinh anh",rest:"Điểm nghỉ · ôn tập",shop:"Cửa hàng",event:"Sự kiện",god:"Đền thần",chest:"Rương báu",boss:"Boss"};
function nextNodes(){ if(R.cur) return [R.cur]; if(!R.pos) return Object.values(R.map.nodes).filter(n=>n.r===0).map(n=>n.r+":"+n.c); if(R.pos==="boss") return []; const n=R.map.nodes[R.pos]; if(n.r===ROWS-1) return ["boss"]; return R.map.edges.filter(e=>e.startsWith(R.pos+">")).map(e=>e.split(">")[1]) }

/* ---------- màn chính Game 2 ---------- */
/* ================= v33: TRẬN BÀI TRÊN SÂN CANVAS (LTSAN) + TAY BÀI KÉO THẢ ================= */
const U=window.G2U, ic=U.ic; const SPX=k=>U.TM[k]||A.SP[k]||{n:"?",jp:"?"};
const WHOF=["foe","foe2","foe3"]; const alive=()=>F?F.es.filter(x=>x.hp>0&&!x.dead):[];
const LS=()=>window.LTSAN&&LTSAN.on()?window.LTSAN:null; const wt=ms=>new Promise(r=>setTimeout(r,ms));
const ZONE={n5:"t5",n4:"t4",n3:"t3"};
const HK={knight:{t:"light",an:"slash"},warrior:{t:"fire",an:"slash"},archer:{t:"air",an:"shoot"},mage:{t:"elec",an:"zap"}}; const hk=()=>HK[R&&R.cls]||HK.knight;
const heroPic=()=>"h_"+(HK[R&&R.cls]?R.cls:"knight");
const TALL=()=>innerWidth<innerHeight*.8; /* điện thoại cầm dọc */
const homesOf=n=>TALL()?{me:[-2.85,0,.1],foe:n===1?[2.3,0,.1]:n===2?[.95,0,.4]:[.05,0,.3],foe2:n===2?[3.1,0,-.2]:[1.72,0,-.2],foe3:[3.4,0,.3]}:({me:[-4,0,0],foe:n===1?[3.75,0,.1]:n===2?[2.5,0,.35]:[1.35,0,.5],foe2:n===2?[5,0,-.2]:[3.35,0,-.3],foe3:[5.3,0,.45]});
const HZ={h_knight:.86,h_warrior:.9,h_archer:.84,h_mage:.84};
const heroInf=()=>{ const k=heroPic(); return {u:"hero",key:"h|"+k,art:()=>U.pic(k),da:"m_"+k,t:[hk().t],b:[50,50,50,50],v:2,size:HZ[k]*(TALL()?.81:1),vb:"calm",an:"tho",hh:(U.NGU[k]||[1])[0]} };
const foeInf=e=>{ const S=SPX(e.sp), z=(S.z||1)*(F&&F.es.length===2?.92:F&&F.es.length===3?.86:1)*(TALL()?F&&F.es.length===3?.68:.82:1); return {u:e.who+e.sp,key:"q|"+e.sp,art:()=>U.pic(e.sp,1),t:[S.t||"none"],b:[50,50,50,50],v:2,size:z,vb:e.kind==="fight"?"calm":"heavy",aura:e.kind!=="fight",an:S.fly?"bay":S.gh?"chap":"tho",da:U.DA["m_"+e.sp]?"m_"+e.sp:null,hh:S.h||.92} };
/* gắn cảnh nền cho một phòng; trả về true nếu vẽ được */
function scene(room,n){ const box=$("#g2cv"); if(!box||!window.LTSAN) return false; const ok=safe(()=>LTSAN.mount(box,{style:"thap",zone:ZONE[R?R.lv:"n5"]||"t5",room,homes:homesOf(n||1),q:String((M().lt||{}).gfx||"auto").replace("cu","nhe"),calm:safe(()=>matchMedia("(prefers-reduced-motion:reduce)").matches,false)}),false); if(ok) LTSAN.speed(1.45); else box.innerHTML=`<div class="g2-nocv">${U.pic(heroPic())}${F?F.es.map(e=>U.pic(e.sp,1)).join(""):""}</div>`; return ok }
const num=(w,txt,cls)=>{ const L=LS(); if(L) L.num(w,String(txt).replace(/<[^>]+>/g," ").trim(),cls||""); else V.fx.dmgNum(w==="me"?"hero":"foe",txt,cls) };
const enemies=ty=>{ const L=LV[R.lv], fl=R.done.length; if(ty!=="fight") return [enemyFor(ty)]; const x=Math.random(), n=fl<1?1:fl>=3&&x<.24?3:x<.58?2:1; const small=["rat","bat","slime","hornet","spider","wisp","skeleton","goblin","frog"].filter(k=>L.norm.includes(k)), src=n===3&&small.length?small:L.norm; const same=Math.random()<.4, a=pick(src); const out=[]; for(let i=0;i<n;i++){ const e=enemyFor("fight"); if(n>1){ e.sp=same?a:pick(src); e.el=SPX(e.sp).t; e.k=n===2?.74:.56; e.max=e.hp=Math.max(9,Math.round(e.hp*(n===2?.64:.46))); e.turn=i%2 } out.push(e) } return out };

/* ================= v33: BẢN ĐỒ VÀ CÁC PHÒNG ================= */
const CLS=["knight","warrior","archer","mage"], CREL={knight:"bamboo",warrior:"katana",archer:"kite",mage:"lantern"};
const PREF={lv:"",cls:"",asc:0};
async function roomScene(room,npc,z,mood){ if(!scene(room,1)) return; if(room==="god") return; const T=TALL(); if(room==="gift"){ LTSAN.homes({me:[-5.6,0,.2]}); if(!T) LTSAN.put("me",heroInf(),true); return } LTSAN.homes(npc?{me:[.3,0,.3],foe:[T?1.1:4,0,.1]}:room==="rest"?{me:[T?-2.1:-5.1,0,.2]}:room==="chest"?{me:[T?-2.2:-3.6,0,0]}:{me:[T?-2.4:-3.9,0,0]}); if(!(npc&&(T||room==="shop"||innerWidth<innerHeight*1.5))) LTSAN.put("me",heroInf(),true); if(npc) LTSAN.put("foe",{u:npc,key:"n|"+npc,art:()=>U.pic(npc,1),da:"m_"+npc,t:["none"],b:[50,50,50,50],v:2,size:(z||1.15)*.9*(T?.8:1),vb:"calm",an:"tho",hh:(U.NGU[npc]||[1])[0]},true); if(mood) setTimeout(()=>{ if(LS()) mood==="win"?LTSAN.cheer("me"):LTSAN.faint("me") },mood==="win"?700:500) }
const ribbon=(vi,jp)=>`<div class="g2-rib"><b>${vi}</b><span class="jp">${jp}</span></div>`;

/* ---------- sảnh: chọn cấp và nhân vật ---------- */
V.screen("g2home",function(m){ V.title(`<span class="jp">言葉の塔</span> Tháp Bài`); const g=M(); R=g.g2.run||null; if(R) WM=wmap(R.lv);
  if(R){ fixRun(); return V.show(R.gift?"g2gift":R.god&&R.god.back?"g2god":"g2map") } META(); PREF.lv=PREF.lv||(g.g2.last&&g.g2.last.lv)||"n3"; PREF.cls=CLS.includes(PREF.cls)?PREF.cls:CLS.includes(g.g2.cls)?g.g2.cls:CLS.includes(g.cls)?g.cls:"knight"; const L=LV[PREF.lv], mxA=META().asc[PREF.lv]||0, dd=daily(); PREF.asc=clamp(PREF.asc||0,0,mxA);
  m.innerHTML=`<div class="g2x home"><div class="g2-cv" id="g2cv"></div><div class="g2-hm"><div class="g2-logo"><span class="jp">言葉の塔</span><b>THÁP BÀI</b></div>
  <div class="g2-lvs">${Object.entries(LV).map(([k,l])=>`<button type="button" class="g2-lv ${k}${k===PREF.lv?" on":""}" data-v18="g2plv" data-k="${k}"><img src="${U.picURL(l.boss)}" alt=""><b>${l.n}</b><small>${l.d}</small><i>Boss: ${SPX(l.boss).n} <span class="jp">${SPX(l.boss).jp}</span></i>${g.g2.best[k]?`<em>${g.g2.best[k]>=14?"★ đã thắng":"tới tầng "+g.g2.best[k]}</em>`:""}</button>`).join("")}</div>
  <div class="g2-cls">${CLS.map(k=>`<button type="button" class="g2-cl${k===PREF.cls?" on":""}" data-v18="g2pcls" data-k="${k}"><img src="${U.picURL("h_"+k)}" alt=""><b>${(A.HERO[k]||{n:k}).n}</b><small>${ic("r_"+CREL[k])} ${RELIC[CREL[k]].n}</small></button>`).join("")}</div>
  <p class="g2-cltx"><b>${(A.HERO[PREF.cls]||{}).n}</b> khởi đầu với bùa <b>${RELIC[CREL[PREF.cls]].n}</b>: ${RELIC[CREL[PREF.cls]].d}.</p>
  <div class="g2-mt"><button type="button" class="g2-m1" data-v18="g2lab">${ic("u_book")}<span><b>Thư phòng <i class="jp">書斎</i></b><small>${ic("u_jade")}${g.g2.jade} ngọc${Object.keys(LAB).some(k=>LAB[k].c[ul(k)]<=g.g2.jade)?" · mở khoá được":""}</small></span></button>
  <div class="g2-m1 dan"><button type="button" data-v18="g2asc" data-k="-1" ${PREF.asc<1?"disabled":""} aria-label="Giảm độ khó">−</button><span data-v18="g2ascinfo" role="button" tabindex="0"><b>${PREF.asc?`<i class="jp">${PREF.asc}段</i>`:"Thường"}</b><small>${PREF.asc?DAN[PREF.asc]:mxA?`Mở tới ${mxA}段`:"Thắng để mở 段"}</small></span><button type="button" data-v18="g2asc" data-k="1" ${PREF.asc>=mxA?"disabled":""} aria-label="Tăng độ khó">+</button></div>
  <button type="button" class="g2-m1" data-v18="g2daily">${ic("u_cal")}<span><b>Thử thách hôm nay</b><small>${g.g2.dai.k===dayKey()?"Đã chơi hôm nay":dd.mod.map(k=>MODS[k].n).join(" · ")}</small></span></button></div>
  <button type="button" class="g2-go" data-v18="g2new" data-k="${PREF.lv}">Leo tháp ${L.n}${PREF.asc?` · ${PREF.asc}段`:""}</button>
  <details class="g2-how"><summary>Cách chơi</summary><ul><li>Mỗi lá bài mang một từ tiếng Nhật. <b>Kéo lá vào quái</b> (hoặc bấm) rồi trả lời nhanh: đúng thì lá đủ sức, sai thì còn một nửa.</li><li>Mỗi lượt 3 năng lượng, rút 5 lá. Biểu tượng trên đầu quái cho biết lượt tới nó làm gì. Giáp chỉ giữ một lượt.</li><li><b>Điểm yếu</b> là nghĩa của một từ trên tay bạn. Tìm đúng lá đó để đánh ×2 mà không phải trả lời.</li><li><b>役 ghép bộ</b>: trong một lượt, ra các từ nối nhau (しりとり), cùng vần, cùng âm đầu, chung chữ Hán hoặc cùng là katakana thì được thưởng thêm.</li><li><b>Đặt cược 勝負</b>: đổi sang câu khó hơn để lá mạnh thêm 60%, sai thì mất trắng lá đó.</li><li><b>Thuộc lá</b>: trả lời đúng một lá 3 lần thì lá lên cấp, thêm 3 lần nữa thì được ấn vàng.</li><li><b>Đền thần</b>: chọn 1 trong 3 phước. Có phước của hai vị hợp nhau thì có thể gặp phước đôi.</li><li>Lửa trại: nghỉ hồi máu, ôn từ đã sai để nâng cấp lá, hoặc luyện nối từ để nâng 役. Thắng boss tầng 14 là xong.</li></ul><p>Đã chơi ${g.g2.runs||0} lượt, thắng ${g.g2.wins||0}.</p></details><button type="button" class="v18-link g2-src" data-v18="g2src">Nguồn tranh</button></div></div>`;
  const R0=R; R={lv:PREF.lv,cls:PREF.cls,hp:1,max:1,relics:[],pots:[],done:[]}; if(scene("boss",1)){ LTSAN.homes({me:[-5.2,0,.4],foe:[5.3,0,.2]}); LTSAN.put("me",heroInf(),true); LTSAN.put("foe",Object.assign(foeInf({who:"foe",sp:L.boss,kind:"boss"}),{size:(SPX(L.boss).z||1.4)*.96}),true) } R=R0 });
V.act("g2plv",b=>{ PREF.lv=b.dataset.k; SFX.card(); V.show("g2home") });
V.act("g2pcls",b=>{ PREF.cls=b.dataset.k; const g=M(); g.g2.cls=PREF.cls; V.dirty(); SFX.card(); V.show("g2home") });
V.act("g2src",()=>V.sheet(U.credits()));
V.act("g2new",b=>{ Promise.all([V.ready(),window.KT?KT.ready():0]).then(()=>{ const s=$("#v18sheet"); if(s) s.remove(); newRun(b.dataset.k,!!b.dataset.day); SFX.ok(); V.show("g2gift") }) });
V.act("g2quit",()=>{ if(!confirm("Bỏ lượt chơi này? Tiến độ của lượt sẽ mất (từ đã học vẫn giữ).")) return; const g=M(); g.g2.run=null; R=null; V.dirty(); V.show("g2home") });

/* ---------- bản đồ giấy da ---------- */
const jit=(r,c,k)=>{ const x=Math.sin(r*127.1+c*311.7+k*74.7+(R.t0%997))*43758.5453; return x-Math.floor(x)-.5 };
function mapHTML(act){ const nx=act?nextNodes():[], RH=98, W=760, H=ROWS*RH+270; const P=(r,c)=>[W/2+(c-1.5)*158+jit(r,c,1)*54, H-70-r*RH+jit(r,c,2)*34]; const bp=[W/2,112]; let ln="", nd="";
  const path=(a,b,on)=>{ const dx=b[0]-a[0], dy=b[1]-a[1], l=Math.hypot(dx,dy), k0=30/l, k1=34/l, mx=(a[0]+b[0])/2+dy*.06, my=(a[1]+b[1])/2-dx*.06; return `<path d="M${a[0]+dx*k0},${a[1]+dy*k0}Q${mx},${my} ${b[0]-dx*k1},${b[1]-dy*k1}" class="${on?"on":""}"/>` }; const dn=k=>R.done.includes(k)||R.pos===k;
  R.map.edges.forEach(e=>{ const [x,y]=e.split(">"), a=R.map.nodes[x], b=R.map.nodes[y]; ln+=path(P(a.r,a.c),P(b.r,b.c),dn(x)&&(dn(y)||nx.includes(y))) }); Object.values(R.map.nodes).filter(n=>n.r===ROWS-1).forEach(n=>{ ln+=path(P(n.r,n.c),[bp[0],bp[1]+58],dn(n.r+":"+n.c)&&nx.includes("boss")) });
  Object.values(R.map.nodes).forEach(n=>{ const k=n.r+":"+n.c, [x,y]=P(n.r,n.c), can=nx.includes(k), d=dn(k), here=R.pos===k&&!R.cur||R.cur===k, s=n.ty==="elite"?.108:.092; nd+=`<g class="g2-mn ${n.ty}${can?" can":""}${d?" done":""}${here?" here":""}" transform="translate(${x.toFixed(1)},${y.toFixed(1)})" ${can?`data-v18="g2go" data-k="${k}" role="button" tabindex="0"`:""}><title>${TYN[n.ty]}</title>${can?`<circle class="pu" r="33"/>`:""}<circle class="hit" r="34"/><g class="ico">${n.ty==="event"?`<text y="17" text-anchor="middle" font-size="50" font-weight="900">?</text>`:`<path d="${U.IC["m_"+n.ty]}" transform="scale(${s}) translate(-256,-256)"/>`}</g>${d?`<path class="ring" d="M-27,6C-32,-22 -4,-36 16,-27C36,-17 32,20 9,28C-14,34 -34,18 -26,-6"/>`:""}</g>` });
  const bc=nx.includes("boss"); nd+=`<g class="g2-mn boss${bc?" can":""}" transform="translate(${bp[0]},${bp[1]})" ${bc?`data-v18="g2go" data-k="boss" role="button" tabindex="0"`:""}><title>Boss: ${esc(SPX(LV[R.lv].boss).n)}</title>${bc?`<circle class="pu" r="88"/>`:""}<image href="${U.picURL(LV[R.lv].boss)}" x="-92" y="-104" width="184" height="184"/></g>`;
  return `<svg class="g2-msv" viewBox="0 0 ${W} ${H}"><g class="ln">${ln}</g>${nd}</svg>` }
V.screen("g2map",function(m){ if(!R) return V.show("g2home"); V.title(`<span class="jp">言葉の塔</span> ${LV[R.lv].n} · tầng ${R.done.length}/14`);
  m.innerHTML=`<div class="g2x map ${ZONE[R.lv]}">${topBar()}<div class="g2-mapw"><div class="g2-paper">${mapHTML(true)}</div><aside class="g2-leg"><b>Chú giải</b>${["fight","elite","rest","shop","event","god","chest"].map(k=>`<span>${ic("m_"+k)}${TYN[k]}</span>`).join("")}${R.cur?`<p>Bạn đang dừng giữa một phòng. Bấm phòng đang sáng để vào lại.</p>`:""}<button type="button" class="v18-link" data-v18="g2quit">Bỏ lượt chơi</button></aside></div></div>`;
  requestAnimationFrame(()=>{ const c=$(".g2-mn.can",m), w=$(".g2-mapw",m); if(c&&w){ const r=c.getBoundingClientRect(), q=w.getBoundingClientRect(); w.scrollTop+=r.top-q.top-q.height*.62 } }) });
V.screen("g2mapBack",()=>V.show("hub"));
V.act("g2go",b=>{ const k=b.dataset.k; R.cur=k; save(); SFX.card(); const ty=k==="boss"?"boss":R.map.nodes[k].ty; enterRoom(ty) });
function roomDone(){ if(R.godNext){ const n=R.godNext; R.godNext=0; R.god={pair:godPair()}; void n; save(); return V.show("g2god") } if(R.cur){ R.pos=R.cur; if(R.cur!=="boss"&&!R.done.includes(R.cur)) R.done.push(R.cur) } R.cur=null; save(); V.show("g2map") }
function enterRoom(ty){ if(R.rew) return V.show("g2reward"); if(R.god||ty==="god") return V.show("g2god"); if(ty==="fight"||ty==="elite"||ty==="boss") return startFight(ty); if(ty==="rest") return V.show("g2rest"); if(ty==="shop"){ R.shop=null; return V.show("g2shop") } if(ty==="event") return V.show("g2event"); if(ty==="chest") return V.show("g2chest") }
V.act("g2deck",()=>{ V.sheet(`<div class="v18-sh-top"><h3>Bộ bài · ${R.deck.length} lá</h3><button type="button" class="v18-x" data-v18x>✕</button></div><div class="v18-deck">${R.deck.slice().sort((a,b)=>a.t.localeCompare(b.t)).map(c=>cardHTML(c,{show:1})).join("")}</div>`) });

/* ---------- lá bài: HTML ---------- */
function cost(c){ const C=CARD[c.t]; let v=c.t==="zen"&&c.up?1:c.t==="jisho"&&c.up?0:C.c; if(F){ if(c.t==="hissatsu") v=Math.max(0,v-(F.ykT||0)); if(gl("fu1")&&F.played+1===gv("fu1")) v=0 } return v }
function cardHTML(c,o){ o=o||{}; const C=CARD[c.t], w=wordOf(c); let d=C.d(c.up); d=o.fight&&F&&(C.ty==="atk"||c.t==="parry")?d.replace(/(gây |Gây )(\d+)/,(x,a,n)=>{ const v=Math.round(calc(+n,{plus:(has("katana")&&!F.katana&&C.ty==="atk"?4:0)+(C.ty==="atk"?plusAtk(c):0)})*(c.sl?1.25:1)); return a+`<b class="${v>+n?"hi":v<+n?"lo":""}">${v}</b>` }):d.replace(/(\d+)/g,"<b>$1</b>");
  return U.card({id:c.id,t:c.t,ty:C.ty,n:C.n,jp:C.jp,cost:cost(c),up:c.up,w:bare(w.w),rd:w.r&&w.r!==w.w?w.r:"",vi:w.vi,show:o.show,d,weak:o.weak,cls:o.cls,r:C.r>2?0:C.r,idx:o.idx,yk:o.yk,m:c.t==="forget"||c.tmp?null:c.sl?0:c.m||0,mn:mNeed(),sl:c.sl,nh:TU()&&R&&R.kk&&KT.NH[R.kk[c.w]]&&R.kk[c.w]!=="them"&&c.t!=="forget"?(R.wl&&R.wl[c.w]&&R.wl[c.w].t?"":R.kk[c.w]):"",attr:o.act?`data-v18="${o.act}" role="button" tabindex="0"`:`role="img"`}) }

/* ---------- trận đấu ---------- */
function enemyFor(ty){ const L=LV[R.lv], fl=R.done.length; let sp, hp, kind=ty;
  if(ty==="boss"){ sp=L.boss; hp={n5:235,n4:275,n3:320}[R.lv] }
  else if(ty==="elite"){ sp=pick(L.elite); hp=Math.round(rnd(80,96)+fl*3) }
  else { sp=pick(L.norm); hp=Math.round(rnd(26,36)+fl*1.6) }
  hp=Math.round(hp*(asc()>=1?1.12:1)*(mod("thick")?1.25:1)*(ty==="fight"?1.05+fl*.04:1));
  const af=ty==="elite"?pick(AFX.filter(a=>!(TRAIT[sp]||{})[Object.keys(a).find(k=>k!=="n"&&k!=="d")])):null;
  return {af,sp,el:SPX(sp).t,hp,max:hp,blk:af&&af.blk||0,str:(af&&af.str||0)+(asc()>=2&&ty!=="fight"?1:0),weak:0,vuln:0,poison:0,kind,turn:0,fl} }
const BDM={n5:15,n4:17,n3:19};
function intent0(e){ const fl=e.fl, base=Math.max(2,Math.round((e.kind==="boss"?BDM[R.lv]:e.kind==="elite"?11+Math.floor(fl/1.9):6+Math.floor(fl/1.5))*(e.k||1))); const t=e.turn;
  if(e.kind==="boss"){ const cyc=[{a:base},{d:14,debuff:"weak"},{a:Math.round(base*.5),x:3},{buff:3},{a:base+8}]; return cyc[t%cyc.length] }
  if(e.kind==="elite"){ const cyc=[{a:base+2},{buff:2,d:6},{a:Math.round(base*.6),x:2},{a:base,debuff:"vuln"}]; return cyc[t%cyc.length] }
  const r=Math.random(); if(t===0) return {a:base}; if(r<.18) return {d:6+Math.floor(fl/2),a:Math.round(base*.6)}; if(r<.3) return {debuff:pick(["weak","vuln"]),a:Math.round(base*.5)}; if(r<.42) return {buff:1,d:4}; if(r<.55) return {a:Math.round(base*.55),x:2}; return {a:base+Math.floor(Math.random()*3)} }
function intent(e){ const o=intentB(e), x=(asc()>=5?1:0)+(mod("rush")?2:0); if(TU()&&o.a!=null) o.a=Math.round(o.a*1.22); if(x&&o.a!=null) o.a+=x; return o }
function intentB(e){ const it=intent0(e), T=trait(e), t=e.turn, fl=e.fl, boss=e.kind==="boss"; const base=Math.max(2,Math.round((boss?BDM[R.lv]:e.kind==="elite"?11+Math.floor(fl/1.9):6+Math.floor(fl/1.5))*(e.k||1)));
  if(T.charge){ const n=boss?4:3; if(t%n===n-2) return {charge:1,d:boss?10:8,nm:"Tụ lực"}; if(t%n===n-1) return {a:boss?32:Math.round((base+2)*1.8),nm:boss?"Hơi thở lửa":"Đòn dồn lực"} }
  if(T.mv&&t%3===1){ const m=T.mv, o={nm:m.nm}; if(m.a) o.a=Math.max(2,Math.round(base*m.a)); ["d","pz","sap","slow","curse"].forEach(k=>{ if(m[k]) o[k]=m[k] }); return o }
  return it }
function mvText(i,e){ const im=has("kitsune"); return [i.nm?`<b>${i.nm}</b>`:"",i.d?`🛡 ${SPX(e.sp).n} thủ ${i.d}`:"",i.buff?`✨ +${i.buff} sức mạnh`:"",i.debuff?`☠ Bạn bị ${i.debuff==="weak"?"Yếu":"Dễ vỡ"}`:"",i.charge?"⏳ lượt sau ra đòn rất mạnh":"",(i.pz||i.sap||i.slow)&&im?"🦊 Mặt nạ cáo chặn được":"",i.pz&&!im?`☠ bạn bị ${i.pz} Độc`:"",i.sap&&!im?`⚡ lượt sau −${i.sap} năng lượng`:"",i.slow&&!im?`🂠 lượt sau rút ít hơn ${i.slow} lá`:"",i.curse?"忘 một từ cũ thành Lá Quên":""].filter(Boolean) }
function traitMove(i){ const p=F.p; if(i.pz||i.sap||i.slow){ if(has("kitsune")) relicFx("kitsune"); else { if(i.pz) p.poison=(p.poison||0)+i.pz; if(i.sap) p.sap=(p.sap||0)+i.sap; if(i.slow) p.slow=(p.slow||0)+i.slow } } if(i.curse) curseForget() }
function traitHit(e,d){ const T=trait(e); if(!(d>0)) return; if(T.drain){ const h=Math.min(e.max-e.hp,d); if(h>0){ e.hp+=h; num(e.who,"+"+h,"heal") } } if(T.venom&&!has("kitsune")) F.p.poison=(F.p.poison||0)+T.venom;
  if(T.steal){ const g=Math.min(R.gold,T.steal); if(g>0){ R.gold-=g; e.stolen=(e.stolen||0)+g; V.fx.banner(`${SPX(e.sp).n} lấy mất ${g} vàng`,"sm") } } }
function traitWrong(e,atk){ const T=trait(e), m=[]; if(T.shell){ e.blk+=T.shell; m.push(`+${T.shell} giáp`) } if(T.taunt){ e.str+=T.taunt; m.push(`+${T.taunt} Sức mạnh`) } if(T.noHalf&&atk) m.push("đòn trả lời sai không trúng"); if(m.length) V.fx.banner(`<b>${T.n}</b> · ${m.join(", ")}`,"sm") }
function traitTick(e,p){ const T=trait(e); if(e.half||e.hp<=0||e.hp>e.max/2) return; e.half=1; if(T.rage){ e.str+=T.rage; V.fx.banner(`<b>${T.n}</b> · ${SPX(e.sp).n} +${T.rage} Sức mạnh`,"sm") }
  if(T.split){ e.blk+=20; if(!has("kitsune")) p.slow=(p.slow||0)+2; V.fx.banner(`<b>${T.n}</b> · +20 giáp, bạn rút ít hơn 1 lá trong 2 lượt`,"sm") } }
function traitChip(e){ const T=trait(e); return T.n?`<span class="trait" data-v18="g2trait" role="button" tabindex="0">✦ ${T.n}</span>`:"" }
V.act("g2trait",()=>{ if(!F) return; const e=F.e, T=trait(e); if(!T.n) return; V.sheet(`<div class="v18-sh-top"><div><div class="eyebrow">Chiêu riêng của ${esc(SPX(e.sp).n)}</div><h3>✦ ${T.n}</h3></div><button type="button" class="v18-x" data-v18x>✕</button></div><p>${T.d}</p><button type="button" class="v18-go" data-v18x>Đã hiểu</button>`) });
V.act("g2relinfo",b=>{ const r=RELIC[b.dataset.k]; if(r) V.fx.banner(`<b>${r.n}</b> · ${r.d}`,"sm") });
V.act("g2rels",()=>{ if(!R||!R.relics.length) return; V.sheet(`<div class="v18-sh-top"><h3>Bùa đang mang · ${R.relics.length}</h3><button type="button" class="v18-x" data-v18x>✕</button></div><div class="v18-shopl">${R.relics.map(k=>`<div class="v18-si g2r${RRAR[k]||1}"><div class="v18-sic">${ic("r_"+k)}</div><div class="v18-sx"><b>${RELIC[k].n} <span class="jp">${RELIC[k].jp}</span>${rarTag(k)}</b><small>${RELIC[k].d}</small></div></div>`).join("")}</div>`) });
function fightIntro(){ ["lantern","bamboo","kite","tea","torii"].forEach(k=>{ if(has(k)) relicFx(k) }); setTimeout(()=>{ if(F&&F.live&&F.turn===1){ const T=trait(F.e); if(T.n) V.fx.banner(`✦ <b>${T.n}</b> · ${T.d}`,"sm") } },700) }
function startFight(ty){ Promise.all([V.ready(),window.KT?KT.ready():0]).then(()=>{ WM=wmap(R.lv); R.wl=R.wl||{}; R.kk=R.kk||{}; const es=enemies(ty); es.forEach((x,i)=>{ x.who=WHOF[i] });
  F={ty,es,ti:0,p:{blk:R.relics.includes("bamboo")?8:0,str:0,weak:0,vuln:0,thorns:0,zen:0},draw:shuf(R.deck.map(c=>c.id)),hand:[],disc:[],exh:[],en:3,turn:0,played:0,okTurn:0,atkTurn:0,scrollUsed:0,ch:[],ykT:0,ykF:0,tmp:[],betN:0,live:true,ok:0,ng:0,wrong:[],weak:null,lock:false}; Object.defineProperty(F,"e",{get(){ return this.es[this.ti] },configurable:true});
  if(has("tea")) R.hp=Math.min(R.max,R.hp+4); if(has("torii")) F.es.forEach(x=>x.vuln=2); if(gl("ts2")) F.es.forEach(x=>x.weak=gv("ts2")); if(has("koi")) F.p.str+=Math.min(3,R.st.el||0); V.show("g2fight"); startTurn(); fightIntro(); if(gl("rai4")){ const f0=F; setTimeout(()=>{ if(F!==f0||!F.live) return; alive().forEach(x=>bolt(x,gv("rai4"))); if(!sweepDead()) paint() },1150) } try{ introG2() }catch(e){ console.error("[v18]",e) } }) }
function cardById(id){ return R.deck.find(c=>c.id===id)||F&&F.tmp&&F.tmp.find(c=>c.id===id) }
V.g2room=enterRoom; V.g2cost=cost; V.g2st=()=>({R,F,play,sweepDead,paint,intent,TRAIT,RELIC,POT,startTurn,endTurn,randRelic,startFight,YK,YKK,GOD,BOON,EV2,GIFT,LAB,AFX,yakuList,kanaOf,kc,hardQ,META,settle,openK,RRAR,CARD,addRelic,newRun,daily,roomDone,godPair,boonOpts,save});
function drawN(n){ for(let i=0;i<n;i++){ if(!F.draw.length){ if(!F.disc.length) break; F.draw=shuf(F.disc); F.disc=[] } if(F.hand.length>=10) break; F.hand.push(F.draw.pop()) } }
function startTurn(){ F.turn++; F.pw=[]; F.played=0; F.okTurn=0; F.flow=0; F.atkTurn=0; F.ch=[]; F.ykT=0; F.shi=0; F.atN=0; F.brush=0; F.betN=0; F.wild=0; F.p.blk=(F.keep||0)+((F.turn===1&&R.relics.includes("bamboo"))?8:0); F.keep=0; if(F.p.thorns) F.p.blk+=F.p.thorns;
  F.en=enMax()+(F.turn===1&&R.relics.includes("lantern")?1:0)+(gl("am3")&&F.turn<=gv("am3")?1:0); F.katana=0; F.reveal=0; let dn=R.relics.includes("fan")?6:5; if(F.turn===1&&has("kite")) dn+=2; if(F.turn===1&&gl("fu4")) dn+=gv("fu4"); if(mod("draw")) dn++; F.peek=gl("be3")&&Math.random()<gv("be3")?1:0; if(gl("d_hitsuki")){ if(F.turn%2){ const h=Math.min(2,R.max-R.hp); R.hp+=h; if(h) setTimeout(()=>num("me","+"+h,"heal"),500) } else F.p.blk+=7 }
  { const p=F.p, msg=[]; if(p.poison>0){ R.hp=Math.max(1,R.hp-p.poison); msg.push("☠ Độc −"+p.poison+" máu"); p.poison-- } if(p.sap>0){ F.en=Math.max(1,F.en-1); p.sap--; msg.push("⚡ lượt này −1 năng lượng") } if(p.slow>0){ dn--; p.slow--; msg.push("🂠 lượt này rút ít hơn 1 lá") } if(msg.length) setTimeout(()=>{ if(F&&F.live) V.fx.banner(msg.join(" · "),"sm") },900) }
  drawN(dn);
  F.es.forEach(x=>{ if(!x.dead) x.int=intent(x) }); pickWeak(); if(has("clock")&&F.turn%3===0){ relicFx("clock"); alive().forEach(x=>bolt(x,9,"light")); if(sweepDead()) return } paint(); if(F.turn===1) turnTxt(F.ty==="boss"?SPX(F.es[0].sp).n:F.ty==="elite"?"Tinh anh":"Vào trận",F.ty==="boss"?SPX(F.es[0].sp).jp:"戦闘開始",F.ty==="boss"?"bad":"") }
function pickWeak(){ const atk=F.hand.map(cardById).filter(c=>c&&CARD[c.t].ty==="atk"&&!String(c.w).startsWith("g:")); F.weak=atk.length&&Math.random()<.85?pick(atk).id:null }
/* ---------- thanh trên cùng ---------- */
function topBar(){ const L=LV[R.lv]; return `<div class="g2-top"><span class="g2-me"><img src="${U.picURL(heroPic())}" alt=""><b>${(A.HERO[R.cls]||A.HERO.knight).n}</b></span><span class="g2-hpv">${ic("u_hp")}<b id="g2hpv">${R.hp}/${R.max}</b></span><span class="g2-gold">${ic("u_gold")}<b id="g2gold">${R.gold}</b></span><span class="g2-pots" id="g2pots">${potHTML()}</span><span class="g2-fl"><b>${R.done.length+(R.cur?1:0)||1}</b><small>tầng · ${L.n}</small></span><span class="g2-sp"></span>${R.asc?`<span class="g2-danb jp" title="${esc(DAN.slice(1,R.asc+1).join(" · "))}">${R.asc}段</span>`:""}<button type="button" class="g2-tb yk jp" data-v18="g2ykb" title="Bảng 役 và phước thần">役</button>${V.UI.scr!=="g2map"?`<button type="button" class="g2-tb" data-v18="g2mapv" title="Xem bản đồ">${ic("u_map")}</button>`:""}<button type="button" class="g2-tb" data-v18="g2deck" title="Bộ bài">${ic("u_deck")}<i>${R.deck.length}</i></button></div><div class="g2-rels" id="g2rel">${relHTML()}</div>` }
const potHTML=()=>[...Array(potMax()).keys()].map(i=>{ const k=R.pots[i]; return k?`<button type="button" class="g2-pot p-${k}" data-v18="g2pot" data-k="${k}" title="${esc(POT[k].n+": "+POT[k].d)}">${ic("p_"+k)}</button>`:`<i class="g2-pot no">${ic("p_block")}</i>` }).join("");
const relHTML=()=>R.relics.map(k=>`<i data-v18="g2relinfo" data-k="${k}" class="g2r${RRAR[k]||1} rl-${k}" role="button" tabindex="0" title="${esc(RELIC[k].n+": "+RELIC[k].d)}">${ic("r_"+k)}</i>`).join("")+Object.keys(R.gods||{}).filter(k=>R.gods[k]).map(k=>`<i data-v18="g2godinfo" data-k="${k}" class="gb" style="--a:${GOD[BOON[k].g].c[0]};--b:${GOD[BOON[k].h||BOON[k].g].c[1]}" role="button" tabindex="0" title="${esc(BOON[k].n+": "+BOON[k].d(BOON[k].v?gv(k):0))}">${ic(BOON[k].duo?"g_"+BOON[k].g:"b_"+k)}${R.gods[k]>1?`<b>${R.gods[k]}</b>`:""}</i>`).join("");
V.act("g2mapv",()=>{ V.sheet(`<div class="v18-sh-top"><h3>Bản đồ</h3><button type="button" class="v18-x" data-v18x>✕</button></div><div class="g2-mapv">${mapHTML(false)}</div>`); setTimeout(()=>{ const h=$("#v18sheet .g2-mn.here,#v18sheet .g2-mn.now"); if(h) h.scrollIntoView({block:"center"}) },30) });
function turnTxt(vi,jp,cls){ const r=$(".g2x.fight"); if(!r) return; const o=$(".g2-turn",r); if(o) o.remove(); const d=document.createElement("div"); d.className="g2-turn "+(cls||""); d.innerHTML=`<b>${vi}</b><span class="jp">${jp}</span>`; r.appendChild(d); setTimeout(()=>d.remove(),1150) }

V.screen("g2fight",function(m){ if(!F) return V.show("g2map"); V.title(`<span class="jp">言葉の塔</span> ${TYN[F.ty]}`);
  m.innerHTML=`<div class="g2x fight" id="g2root"><div class="g2-cv" id="g2cv"></div>${topBar()}<div class="g2-mid"><div class="g2-weak" id="g2weak"></div><div class="g2-yk" id="g2yk" data-v18="g2ykb" role="button" tabindex="0" hidden></div></div><div id="g2acts"></div><svg id="g2arrow" aria-hidden="true"></svg>
  <div class="g2-en" id="g2en"></div><button type="button" class="g2-pile dr" id="g2drawp" data-v18="g2pile" data-k="draw" title="Chồng rút">${ic("u_draw")}<b id="g2dr">0</b></button><button type="button" class="g2-pile di" id="g2discp" data-v18="g2pile" data-k="disc" title="Chồng bỏ">${ic("u_disc")}<b id="g2di">0</b></button><button type="button" class="g2-pile ex" id="g2exp" data-v18="g2pile" data-k="exh" title="Đã loại khỏi trận" hidden>${ic("i_cur")}<b id="g2ex">0</b></button>
  <button type="button" class="g2-end" data-v18="g2end" id="g2endb">Kết thúc lượt<small>phím E</small></button><div class="g2-hand" id="g2hand"></div><div class="v18-banner g2-ban" id="v18banner"></div><div class="v18-fx" id="v18fx"></div><div class="g2-quiz" id="g2quiz" hidden></div></div>`;
  const root=$("#g2root"); scene(F.ty,F.es.length);
  F.H=U.Hand(root,{lock:()=>!F||F.lock||!F.live||!!F.q,foes:()=>{ const L=LS(); return alive().map(e=>{ const p=L&&L.pos(e.who); return p?{w:e.who,x:p.x,wd:p.w}:{w:e.who,x:root.clientWidth*.75,wd:200} }) },aim:w=>{ F&&F.es.forEach(e=>{ const n=$("#g2a-"+e.who); if(n) n.classList.toggle("aim",e.who===w); const a=LS()&&LTSAN._().act[e.who]; if(a) a.aim=e.who===w }) },nope:()=>{ V.fx.banner("Không đủ năng lượng","sm"); SFX.bad(); const o=$("#g2en"); if(o){ o.classList.remove("no"); void o.offsetWidth; o.classList.add("no") } },play:(id,w)=>{ const c=cardById(id); if(!F||F.lock||!F.live||!c) return; if(w){ const i=F.es.findIndex(x=>x.who===w); if(i>=0) F.ti=i } play(c) },fate:id=>F&&F.exh.includes(id)?(CARD[(cardById(id)||{}).t]||{}).ty==="pow"?"pow":"burn":F&&F.justPlayed===id?"play":cardById(id)?"disc":"burn"});
  const acts=$("#g2acts"); acts.innerHTML=`<div class="g2-a me" id="g2a-me"></div>`+F.es.map(e=>`<div class="g2-a foe ${e.kind}" id="g2a-${e.who}"></div>`).join("");
  const place=()=>{ const L=LS(); if(!L||!F) return; ["me",...F.es.map(e=>e.who)].forEach(w=>{ const n=$("#g2a-"+w), p=L.pos(w); if(!n||!p) return; const q=Math.round(p.x)+","+Math.round(p.y)+","+Math.round(p.top); if(n._q===q) return; n._q=q; n.style.left=p.x+"px"; n.style.top=p.y+"px"; n.style.setProperty("--h",Math.min(p.y-p.top,p.y-(TALL()?142:innerHeight<520?74:112))+"px"); n.style.setProperty("--w",Math.round(TALL()?clamp(p.w*.86,72,w==="me"?112:F.es.length===3?76:F.es.length===2?94:132):clamp(p.w*.86,104,250))+"px") }) };
  if(LS()){ LTSAN.onframe(place); (async()=>{ const f=F; await LTSAN.put("me",heroInf(),true); for(const e of f.es) if(!e.dead) LTSAN.put(e.who,foeInf(e),true); place() })() } else ["me",...F.es.map(e=>e.who)].forEach((w,i)=>{ const n=$("#g2a-"+w); n.style.left=(i?60+i*12:22)+"%"; n.style.top="58%" }) });
V.act("g2pile",b=>{ if(!F) return; const k=b.dataset.k, L=(k==="draw"?F.draw.slice().sort():k==="disc"?F.disc:F.exh).map(cardById).filter(Boolean); V.sheet(`<div class="v18-sh-top"><h3>${{draw:"Chồng rút",disc:"Chồng bỏ",exh:"Đã loại khỏi trận"}[k]} · ${L.length} lá</h3><button type="button" class="v18-x" data-v18x>✕</button></div><div class="v18-deck">${L.map(c=>cardHTML(c,{show:1})).join("")||'<p class="small muted">Trống.</p>'}</div>`) });

/* ---------- thanh máu, giáp, trạng thái, ý định ---------- */
const chip=(k,n,t,c)=>`<i class="g2-s ${c||""}" title="${esc(t)}">${ic(k)}<b>${n}</b></i>`;
function stHTML(o){ return [o.str?chip("i_buf",o.str,`Sức mạnh: mỗi đòn ${o.str>0?"+":""}${o.str} sát thương`,"bu"):"",o.weak?chip("i_weak",o.weak,"Yếu: gây ít hơn 25% sát thương","de"):"",o.vuln?chip("i_vuln",o.vuln,"Dễ vỡ: nhận thêm 50% sát thương","de"):"",o.poison?chip("i_poi",o.poison,"Độc: mất máu đầu lượt rồi giảm 1","po"):"",o.thorns?chip("c_thorns",o.thorns,"Giáp gai: thêm giáp đầu mỗi lượt","bu"):"",o.zen?chip("c_zen",o.zen,"Thiền: thêm năng lượng mỗi lượt","bu"):"",o.sap?chip("i_sap","−"+o.sap,"Lượt sau mất năng lượng","de"):"",o.slow?chip("i_slow","−"+o.slow,"Lượt sau rút ít lá hơn","de"):""].join("") }
function hpHTML(o,w,cur,max){ const r=clamp(100*cur/max,0,100); const pv=F.pv=F.pv||{}, old=pv[w]==null?r:pv[w]; pv[w]=r; return `<div class="g2-hp${o.blk?" blk":""}${o.poison?" poi":""}"><span><u style="width:${Math.max(old,r)}%" data-r="${r}"></u><b style="width:${r}%"></b></span><em>${Math.max(0,cur)}/${max}</em>${o.blk?`<i class="g2-bk">${ic("i_def")}<b>${o.blk}</b></i>`:""}</div>` }
function intentHTML(e){ const i=e.int; if(!i) return ""; const d=i.a!=null?Math.max(0,Math.round((i.a+e.str)*(e.weak?.75:1)*(F.p.vuln?1.5:1))):0, tot=d*(i.x||1); const p=[];
  if(i.a!=null) p.push(`<span class="at ${tot>=20?"xl":tot>=11?"lg":""}" title="Sắp tấn công: ${d}${i.x?" × "+i.x:""} sát thương">${ic(tot>=20?"i_big":i.x?"i_atk2":"i_atk")}<b>${d}${i.x?"×"+i.x:""}</b></span>`); if(i.d) p.push(`<span class="df" title="Sắp thủ ${i.d} giáp">${ic("i_def")}</span>`); if(i.buff) p.push(`<span class="bu" title="Sắp tăng ${i.buff} Sức mạnh">${ic("i_buf")}</span>`); if(i.debuff) p.push(`<span class="de" title="Sắp gây ${i.debuff==="weak"?"Yếu":"Dễ vỡ"} cho bạn">${ic(i.debuff==="weak"?"i_weak":"i_vuln")}</span>`); if(i.charge) p.push(`<span class="bu" title="Đang tụ lực: lượt sau đánh rất mạnh">${ic("i_chg")}</span>`); if(i.pz) p.push(`<span class="de" title="Sắp gây ${i.pz} Độc">${ic("i_poi")}</span>`); if(i.sap) p.push(`<span class="de" title="Lượt sau bạn mất ${i.sap} năng lượng">${ic("i_sap")}</span>`); if(i.slow) p.push(`<span class="de" title="Lượt sau bạn rút ít hơn ${i.slow} lá">${ic("i_slow")}</span>`); if(i.curse) p.push(`<span class="de" title="Sắp biến một từ cũ thành Lá Quên">${ic("i_cur")}</span>`);
  return p.join("") }
function paint(){ if(!F) return; const p=F.p; F.es.forEach(e=>{ if(!e.dead) traitTick(e,p) }); const S=LS();
  const me=$("#g2a-me"); if(me) me.innerHTML=hpHTML(p,"me",R.hp,R.max)+`<div class="g2-ss">${stHTML(p)}</div>`; if(S) S.state("me",{low:R.hp<=R.max*.25});
  F.es.forEach(e=>{ const n=$("#g2a-"+e.who); if(!n) return; if(e.dead){ if(!n.classList.contains("dead")) n.classList.add("dead"); return } const T=SPX(e.sp); n.innerHTML=`<div class="g2-int">${intentHTML(e)}</div>${hpHTML(e,e.who,e.hp,e.max)}<div class="g2-ss">${stHTML(e)}</div><div class="g2-nm"><span><b>${esc(T.n)}</b> <span class="jp">${esc(T.jp)}</span></span>${traitChip(e)}</div>`; if(S) S.state(e.who,{st:e.poison>0?"poison":"",low:e.hp<=e.max*.25}) });
  requestAnimationFrame(()=>requestAnimationFrame(()=>{ $$("#g2acts .g2-hp u").forEach(u=>{ u.style.width=u.dataset.r+"%" }) }));
  const set=(id,v)=>{ const e=$(id); if(e&&e.textContent!==String(v)) e.textContent=v }; set("#g2hpv",`${Math.max(0,R.hp)}/${R.max}`); set("#g2gold",R.gold); set("#g2dr",F.draw.length); set("#g2di",F.disc.length); set("#g2ex",F.exh.length); { const x=$("#g2exp"); if(x) x.hidden=!F.exh.length }
  { const rl=$("#g2rel"); if(rl&&rl.dataset.n!==String(R.relics.length)){ rl.dataset.n=R.relics.length; rl.innerHTML=relHTML() } const pt=$("#g2pots"), h=potHTML(); if(pt&&pt._h!==h){ pt._h=h; pt.innerHTML=h } }
  const wk=$("#g2weak"), wc=F.weak&&cardById(F.weak); if(wk) wk.innerHTML=wc&&F.hand.includes(F.weak)?`<small>Điểm yếu lượt này</small><b>${esc(wordOf(wc).vi)}</b><small>đánh bằng lá mang từ đó: ×2</small>`:"";
  const en=$("#g2en"); if(en){ const need=flowNeed(), k=F.flow?need:Math.min(F.okTurn||0,need); en.classList.toggle("zero",F.en<=0); en.innerHTML=`<svg viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="g2eg" cx=".4" cy=".32" r=".7"><stop offset="0" stop-color="#fff7d0"/><stop offset=".35" stop-color="#ffb52e"/><stop offset="1" stop-color="#7a1e06"/></radialGradient></defs><circle cx="60" cy="60" r="56" fill="#1a0f12" stroke="#e0b860" stroke-width="3"/><g class="sp"><path d="M60,10A50,50 0 0 1 110,60L98,58A38,38 0 0 0 60,22Z" fill="#ffb52e" opacity=".8"/><path d="M60,110A50,50 0 0 1 10,60L22,62A38,38 0 0 0 60,98Z" fill="#ff6a2e" opacity=".8"/></g><circle cx="60" cy="60" r="41" fill="url(#g2eg)" stroke="#2a1208" stroke-width="3"/></svg><b>${F.en}<small>/${enMax()}</small></b><span class="g2-flow${F.flow?" on":""}" title="Nhập tâm: đúng ${need} lá trong một lượt">${[0,1,2].slice(0,need).map(i=>`<i class="${i<k?"f":""}"></i>`).join("")}</span>` }
  ykHUD(); const hint=ykHint(); if(F.H) F.H.set(F.hand.map((id,i)=>{ const c=cardById(id); return c?{id,can:cost(c)<=F.en,aim:CARD[c.t].ty==="atk"&&c.t!=="sweep"||c.t==="parry"||c.t==="curse",html:cardHTML(c,{idx:i+1,show:F.reveal?1:0,fight:1,yk:hint&&yakuList(kc(c)).length?1:0})}:null }).filter(Boolean));
  const eb=$("#g2endb"); if(eb){ eb.disabled=F.lock; eb.classList.toggle("glow",!F.lock&&!F.hand.some(id=>{ const c=cardById(id); return c&&cost(c)<=F.en })) } }

/* ---------- ra lá ---------- */
function cardQ(c,oq){ const w=wordOf(c); if(!w.g&&TU()){ const d=KT.o(R.wl,c.w,R.kk[c.w]); const q=safe(()=>KT.q(c.w,d.s,Object.assign({sib:R.deck.map(x=>x.w).filter(x=>x!==c.w&&!String(x).startsWith("g:"))},oq||{})),null); if(q) return q }
  if(w.g){ const G=KX.G; const g=G[+c.w.slice(2)]; const others=shuf(G.filter(x=>x!==g&&short(x.vi,40)!==short(g.vi,40))).slice(0,2); const o=shuf([g].concat(others)); return {label:"Mẫu ngữ pháp này nghĩa là?",prompt:esc(g.t),opts:o.map(x=>esc(short(x.vi,40))),ans:o.indexOf(g),key:c.w,info:`<b class="jp">${esc(g.t)}</b> · ${esc(g.vi)}`} }
  const pool=V.pool(R.lv); const useRead=isKj(w.w)&&w.r&&w.r!==w.w&&Math.random()<.4;
  if(useRead){ const r=w.r.split(/[\/／・（(]/)[0]; const others=shuf(pool.filter(x=>x.r&&x.r!==r&&Math.abs(x.r.length-r.length)<=1)).slice(0,2).map(x=>x.r); const o=shuf([r].concat(others)); if(o.length<3) return null; return {label:"Chọn cách đọc",prompt:esc(w.w),opts:o.map(x=>`<span class="jp">${esc(x)}</span>`),ans:o.indexOf(r),key:w.w,info:`<b class="jp">${esc(w.w)}</b>（${esc(w.r)}）· ${esc(w.vi)}`} }
  const others=[]; for(const x of shuf(pool)){ if(others.length>=2) break; if(x.w!==w.w&&x.vi!==w.vi&&!others.includes(x.vi)) others.push(x.vi) } const o=shuf([w.vi].concat(others));
  return {label:"Từ này nghĩa là?",prompt:esc(bare(w.w)),opts:o.map(x=>esc(x)),ans:o.indexOf(w.vi),key:w.w,info:`<b class="jp">${esc(w.w)}</b>${w.r&&w.r!==w.w?`（${esc(w.r)}）`:""} · ${esc(w.vi)}`} }
V.act("g2ans",b=>{ if(!F||!F.q||F.q.done) return; if(F.q.pr) return doXong(+b.dataset.k); const k=+b.dataset.k; g2answer(k) });
function g2answer(k){ settle(k===F.q.q.ans,k) }
/* chấm câu hỏi của lá; ok0 = trả lời đúng thật */
function settle(ok0,k){ if(F.q&&F.q.pr) return doXong(k); const Q=F.q, {q,c}=Q; Q.done=1; clearTimeout(Q.tm); const real=ok0, bet=!!q.bet; let ok=ok0, soft="";
  markOpts("#g2quiz",q.ans,k); $$("#g2quiz .g2-tm i").forEach(x=>x.style.animationPlayState="paused"); if(q.tl){ const z=$("#g2quiz .g2-tls"); if(z) z.classList.add(real?"ok":"ng"); $$("#g2quiz .g2-tlo button").forEach(x=>x.disabled=true) }
  V.gradeQ(q,real); if(TU()&&q.key&&!String(q.key).startsWith("g:")){ const h=KT.hit(R.wl,q.key,real,q.kind); if(h.thuoc) thuocTu(q.key,h) } if(Q.b===1){ hoiHai(Q,real,k); return } if(Q.b===2){ F.hai=real&&Q.r1?1:0; if(!real&&Q.r1){ ok=true; soft="Đúng một trong hai câu: lá ra đủ sức" } } if(real){ F.ok++; R.st.ok++; SFX.ok(); safe(()=>V13.onAnswer({ok:true,combo:F.ok,mood:"happy"})); learn(c); if(gl("in1")&&(F.inG||0)<gv("in1")*8){ F.inG=(F.inG||0)+gv("in1"); R.gold+=gv("in1") } if(bet&&gl("am2")){ const h=Math.min(R.max-R.hp,gv("am2")); R.hp+=h; if(h) num("me","+"+h,"heal") } } else { F.ng++; R.st.ng++; SFX.bad(); if(!R.wrong.includes(q.key)) R.wrong.push(q.key); F.wrong.push(q); addForget(c); if(c.m) c.m--; safe(()=>V13.onAnswer({ok:false,combo:0})); if(gl("ts3")) F.p.blk+=gv("ts3"); if(has("oni")){ R.hp=Math.max(1,R.hp-3); num("me","−3","burn"); relicFx("oni") } }
  if(!ok&&F.sub){ F.sub=0; ok=true; soft="Thế thân: vẫn tính là đúng!" } else if(!ok&&R.relics.includes("scroll")&&!F.scrollUsed){ F.scrollUsed=1; ok=true; relicFx("scroll"); soft="Cuộn bí kíp: vẫn tính là đúng!" } if(soft) V.fx.banner(soft,"gold");
  const box=$("#g2quiz .g2-qb"); { const l=$("#g2quiz .g2-qf"); if(l) l.remove(); $$("#g2quiz .g2-qb>.v18-link").forEach(x=>x.remove()) } if(box) box.insertAdjacentHTML("beforeend",`<div class="v18-fb ${real?"ok":"ng"}"><div class="v18-fbh">${real?bet?"Thắng cược: lực +60%":"Đúng: lá ra đủ sức":ok?soft:bet?"Thua cược: lá mất tác dụng, −4 máu":"Sai: lá chỉ còn ½ tác dụng"}</div><div class="v18-fbi">${q.info}</div>${real?"":V.memoBtn(q.key)}</div>`);
  { const f0=F; setTimeout(()=>{ if(!F||F!==f0) return; const z=$("#g2quiz"); if(z){ z.hidden=true; z.innerHTML="" } F.q=null; resolve(c,ok,false,bet) },real?650:1900) } }

/* lá 2 năng lượng: hỏi thêm một câu nữa về chính từ đó, dạng khác. Đúng cả hai thì lá mạnh thêm 30% */
function hoiHai(Q,real,k){ const f0=F, c=Q.c; if(real){ F.ok++; R.st.ok++; SFX.ok(); learn(c) } else { F.ng++; R.st.ng++; SFX.bad(); if(!R.wrong.includes(Q.q.key)) R.wrong.push(Q.q.key); F.wrong.push(Q.q) }
  const box=$("#g2quiz .g2-qb"); $$("#g2quiz .g2-qf").forEach(x=>x.remove()); if(box) box.insertAdjacentHTML("beforeend",`<div class="v18-fb ${real?"ok":"ng"}"><div class="v18-fbh">${real?"Đúng! Thêm một câu nữa để lá mạnh hơn 30%":"Chưa đúng. Còn một câu để gỡ lại"}</div><div class="v18-fbi">${Q.q.info}</div></div>`);
  setTimeout(()=>{ if(!F||F!==f0||!F.live) return; const q=cardQ(c,{khac:({mean:"mean",word:"pick",read:"read",listen:"hear",cloze:"cloze",part:"tro"})[Q.q.kind]})||cardQ(c); if(!q){ F.q=null; const z=$("#g2quiz"); if(z){ z.hidden=true; z.innerHTML="" } return resolve(c,real,false) } F.q={q,c,b:2,r1:real}; const z=$("#g2quiz"); if(z){ z.innerHTML=quizHTML(); if(q.auto) V.say(q.say) } },real?900:2100) }
/* thuộc một từ trong lượt */
function thuocTu(w,h){ const K=TU(); R.st.th=(R.st.th||0)+1; R.gold+=h.moi?12:6; setTimeout(()=>{ if(F&&F.live) V.fx.banner(`<span class="jp">覚えた!</span> Thuộc <b class="jp">${esc(bare(w))}</b>${h.moi?": từ mới vào sổ, +12 vàng":" +6 vàng"}`,"gold") },1300) }
/* ĐỠ ĐÒN: quái đánh thì hỏi nhanh về từ vừa ra trong lượt. Đúng: sát thương còn một nửa; đúng trong nửa đầu: chặn hẳn đòn đầu tiên */
const DOS=9;
function doDon(e){ if(!TU()||(F.ddN||0)>=2) return Promise.resolve(null); if(T41&&(F.ddT=(F.ddT||0)+1)%2===0){ const G2=META(), q=safe(()=>T41.yQ(G2.yd||(G2.yd={})),null); if(q){ F.ddN=(F.ddN||0)+1; return moDo(e,q,"Đọc xem nó định làm gì để đỡ!","") } } const src=[...new Set((F.pw||[]).filter(w=>!(F.pdd||[]).includes(w)))]; const w=(src.length?src:shuf(Object.keys(R.wl||{}).filter(x=>R.wl[x].g&&WM[x])))[0]; if(!w) return Promise.resolve(null); const d=KT.o(R.wl,w,R.kk[w]); const q=safe(()=>KT.q(w,Math.max(1,d.s),{n:3,nhanh:1,sib:R.deck.map(x=>x.w).filter(x=>x!==w&&!String(x).startsWith("g:"))}),null); if(!q) return Promise.resolve(null); F.ddN=(F.ddN||0)+1; (F.pdd=F.pdd||[]).push(w); return moDo(e,q,"Trả lời đúng để đỡ đòn!",KT.nhan(R.kk[w])) }
function moDo(e,q,loi,nhan){ return new Promise(res=>{ const box=$("#g2quiz"); if(!box) return res(null); const s=DOS+(q.extra||0)+(q.auto?2:0); box.hidden=false; F.q={q,pr:1,res,t0:performance.now(),s}; const S0=SPX(e.sp);
    box.innerHTML=`<div class="g2-qz k8-do"><div class="g2-qb"><div class="k8-dh"><b class="jp">受け止めろ！</b><span>${esc(S0.n)} lao tới. ${loi}</span></div><div class="g2-tm"><i style="animation-duration:${s}s"></i></div><div class="g2-qh">${esc(q.label)}${nhan}</div><div class="g2-qp jp">${q.prompt}</div><div class="v18-qzo g2-qo k8-ba">${q.opts.map((o,i)=>`<button type="button" class="v18-opt" data-v18="g2ans" data-k="${i}"><span class="bub">${i+1}</span><span class="tx">${o}</span></button>`).join("")}</div></div></div>`; if(q.auto) V.say(q.say); const me=F.q; me.tm=setTimeout(()=>{ if(F&&F.q===me&&!me.done) doXong(-1) },s*1000) }) }
function doXong(k){ const Q=F.q; if(!Q||Q.done) return; Q.done=1; clearTimeout(Q.tm); const q=Q.q, ok=k===q.ans, fast=ok&&(performance.now()-Q.t0)/1000<Q.s*.45; markOpts("#g2quiz",q.ans,k); $$("#g2quiz .g2-tm i").forEach(x=>x.style.animationPlayState="paused"); if(q.yd!=null){ q.xong(ok); if(ok){ F.ok++; R.st.ok++; SFX.ok() } else { F.ng++; R.st.ng++; SFX.bad() } } else { V.gradeQ(q,ok); const h=KT.hit(R.wl,q.key,ok,q.kind); if(h.thuoc) thuocTu(q.key,h); if(ok){ F.ok++; R.st.ok++; SFX.ok() } else { F.ng++; R.st.ng++; SFX.bad(); if(!R.wrong.includes(q.key)) R.wrong.push(q.key); F.wrong.push(q) } }
  const box=$("#g2quiz .g2-qb"); if(box) box.insertAdjacentHTML("beforeend",`<div class="v18-fb ${ok?"ok":"ng"}"><div class="v18-fbh">${ok?fast?"Đỡ hoàn hảo! Chặn hẳn đòn này":"Đỡ được: chỉ còn nửa sát thương":k<0?"Hết giờ":"Không đỡ được"}</div><div class="v18-fbi">${q.info}</div></div>`); const f0=F; setTimeout(()=>{ if(F===f0){ const z=$("#g2quiz"); if(z){ z.hidden=true; z.innerHTML="" } F.q=null } Q.res({ok,fast}) },ok?620:2000) }
function play(c){ F.lock=true; SFX.card(); if(cost(c)>F.en){ F.lock=false; F.H&&F.H.layout(); return }
  if(F.weak===c.id){ if(TU()&&!String(c.w).startsWith("g:")){ const d=KT.o(R.wl,c.w,R.kk[c.w]); d.g=1; F.ok++; R.st.ok++; const h=KT.hit(R.wl,c.w,true,"word"); if(h.thuoc) thuocTu(c.w,h); (F.pw=F.pw||[]).unshift(c.w) } return resolve(c,true,true) }
  { const d=TU()&&!String(c.w).startsWith("g:")&&KT.o(R.wl,c.w,R.kk[c.w]); if(d&&!d.g&&(R.kk[c.w]==="moi"||KT.isNew(c.w)&&d.n===0&&R.kk[c.w]==="them"&&R.lv==="n3")){ d.g=1; return lamQuen(c) } if(d) d.g=1 }
  hoi(c) }
function hoi(c){ if(!String(c.w).startsWith("g:")&&c.t!=="forget") (F.pw=F.pw||[]).unshift(c.w); const q=cardQ(c); if(!q) return resolve(c,true,false); const hai=cost(c)>=2&&TU()&&!String(c.w).startsWith("g:")&&c.t!=="forget";
  const box=$("#g2quiz"); box.hidden=false; F.q={q,c,b:hai?1:0}; const el=F.H&&F.H.el(c.id); if(el) el.classList.add("ask");
  box.innerHTML=quizHTML(); if(q.auto) setTimeout(()=>V.say(q.say),220); paintLock() }
/* từ mới: xem hoàn cảnh, cách đọc, câu ví dụ, cách dùng rồi mới bị hỏi */
function lamQuen(c){ const box=$("#g2quiz"); box.hidden=false; F.q={q:{},c,done:1,mt:1}; const el=F.H&&F.H.el(c.id); if(el) el.classList.add("ask"); box.innerHTML=`<div class="g2-qz k8-mz">${KT.meet(c.w,{nhan:KT.nhan(R.kk[c.w]||"moi")})}<div class="k8-go"><button type="button" class="g2-btn k8-big" data-v18="g2meet">Nhớ rồi, hỏi đi</button></div></div>`; V.say(wordOf(c).r||c.w); paintLock() }
V.act("g2meet",()=>{ if(!F||!F.q||!F.q.mt) return; const c=F.q.c; F.q=null; hoi(c) });
const paintLock=()=>{ const eb=$("#g2endb"); if(eb) eb.disabled=F.lock };
V.act("g2cancel",()=>{ if(!F||!F.q||F.q.done||F.q.q.bet) return; const el=F.H&&F.H.el(F.q.c.id); if(el) el.classList.remove("ask"); F.q=null; { const z=$("#g2quiz"); if(z){ z.hidden=true; z.innerHTML="" } } F.lock=false; paint() });
const calc=(n,o)=>{ const e=o&&o.e||F.e; return Math.max(0,Math.round((n+F.p.str+(o&&o.plus||0))*(F.p.weak?.75:1)*(e&&e.vuln?1.5:1)*(o&&o.mult||1))) };
function dealToE(d,o){ o=o||{}; const e=o.e||F.e; if(!e||e.dead||e.hp<=0) return 0; d=calc(d,o); if(o.half) d=Math.round(d*(trait(e).noHalf?0:.5)); const blocked=Math.min(e.blk,d); e.blk-=blocked; const real=d-blocked; e.hp-=real; F.dl=(F.dl||0)+real; if(gl("su3")&&real>0&&e.hp>0&&e.kind!=="boss"&&e.hp<=e.max*gv("su3")){ e.hp=0; const L0=LS(); L0&&L0.fxk(e.who,"断","#8fd4ff") } const L=LS();
  if(L){ L.hit(e.who,o.weak?2:o.half?.5:1,!!o.weak,{block:blocked>0&&!real}); if(real||!blocked) L.num(e.who,real,o.weak?"crit":real>=14?"sup":""); if(blocked) L.num(e.who,"Chặn "+blocked,"miss") } else num(e.who,real,""); o.weak?SFX.crit():SFX.hit(); return real }
/* quái gục: ráp xương, trả vàng, chọn mục tiêu khác; hết quái thì thắng */
function sweepDead(){ if(!F||!F.live) return true; for(const x of F.es){ if(x.hp>0||x.dead) continue; if(trait(x).revive&&!x.revived){ x.revived=1; x.hp=Math.round(x.max*.3); x.poison=0; V.fx.banner(`<b>${x.af&&x.af.revive?"Bất tử":"Ráp xương"}</b> · ${SPX(x.sp).n} đứng dậy với ${x.hp} máu`,"sm"); if(LS()) LTSAN.hit(x.who,1,false); continue }
    if(x.kind==="boss"&&asc()>=7&&!x.ph2){ x.ph2=1; x.hp=Math.round(x.max*.4); x.str+=3; x.poison=0; x.weak=0; x.vuln=0; turnTxt("Dạng thứ hai","第二形態","bad"); if(LS()) LTSAN.hit(x.who,2,false); SFX.crit(); continue }
    x.dead=1; x.int=null; const g=M(); g.kill[x.sp]=(g.kill[x.sp]||0)+1; if(x.stolen){ R.gold+=x.stolen; num(x.who,"+"+x.stolen+" vàng","heal") } if(LS()) LTSAN.faint(x.who) }
  if(F.es.every(x=>x.dead)){ paint(); win(); return true } if(F.e.dead) F.ti=F.es.findIndex(x=>!x.dead); return false }
/* hoạt cảnh theo lá và theo nhân vật */
const MVK={strike:c=>({an:hk().an,p:60}),twin:c=>({an:hk().an==="slash"?"slash":"gust",p:80}),sweep:c=>({an:"crescent",p:60}),dart:c=>({an:"shoot",t:"poison",p:50}),bash:c=>({an:"punch",t:"earth",p:80}),heavy:c=>({an:hk().an==="slash"?"slash":"bolt",p:110}),chain:c=>({an:"slash",p:75}),finish:c=>({an:F.flow?"crescent":"slash",t:F.flow?"fire":hk().t,p:F.flow?120:70}),exam:c=>({an:"rain",t:"light",p:90}),renga:c=>({an:"slash",p:70}),tamashii:c=>({an:"gust",t:"ghost",p:80}),hanko:c=>({an:"punch",t:"fire",p:75}),hissatsu:c=>({an:"crescent",t:"light",p:120}),kyuushuu:c=>({an:"bite",t:"shadow",p:95}),parry:c=>({an:"slash",t:"steel",p:50})};
async function atkAnim(c,e,weak){ const L=LS(); if(!L) return; const k=(MVK[c.t]||MVK.strike)(c); await L.move("me",{id:"",k:CARD[c.t].jp,r:"",vi:"",t:k.t||hk().t,p:weak?Math.max(k.p,100):k.p,an:k.an},{tg:e.who}) }
function supAnim(c,ty){ const L=LS(); if(!L) return; const el={defend:"steel",wall:"rock",breath:"air",memo:"psychic",kawari:"shadow",kagami:"water",mikiri:"light"}[c.t]; if(el){ L.guard("me",el,900); return } if(c.t==="curse"){ L.eff("defDn","me"); return } if(c.t==="bandage") L.move("me",{id:"",t:"plant",p:0,an:"heal"}); else if(ty==="pow") L.move("me",{id:"",t:{power:"fire",thorns:"plant",zen:"psychic",kotodama:"elec",jisho:"light"}[c.t]||"light",p:0,an:"aura"}); else L.fxk("me",CARD[c.t].jp,"#8fd8ff") }

async function resolve(c,ok,weak,bet){ const f=F, C=CARD[c.t], u=c.up, half=!ok, e=F.e, p=F.p; const paid=cost(c); F.en-=paid; F.played++; F.dl=0;
  /* lá rời tay ngay để bay ra giữa sân */
  F.justPlayed=c.id; F.hand=F.hand.filter(id=>id!==c.id); if(c.t!=="forget"){ if(C.ex||C.ty==="pow"||c.tmp) F.exh.push(c.id); else F.disc.push(c.id) } if(F.weak===c.id) F.weak=null;
  if(ok){ F.okTurn++; if(F.okTurn>=flowNeed()&&!F.flow){ F.flow=1; if(has("abacus")) relicFx("abacus"); F.en+=1; F.flowDraw=1; V.fx.banner('<span class="jp">集中!</span> Nhập tâm: +1 năng lượng, rút 1 lá',"gold"); if(LS()) LTSAN.say("me","集中","Nhập tâm!","#ffe066"); const z=(gl("rai2")?gv("rai2"):0)+(gl("d_kaze")?6:0); if(z) alive().forEach(x=>bolt(x,z)) } if(gl("rai1")) bolt(anyFoe(),gv("rai1")) }
  const y0=F.ykT, yb=ok?yakuOn(c):0, made=F.ykT-y0; if(!ok) F.shi=0;
  const hai=F.hai?.3:0; F.hai=0; const pw=1+yb+hai+(ok&&bet?.6:0)+(c.sl?.25:0), wk=weak?(gl("d_yako")?3:2)+(R.relics.includes("tiger")?.5:0):1, mult=wk*pw; const O={half,mult,weak:weak||pw>=2,e,plus:0};
  { const T=trait(e); if(!ok) traitWrong(e,C.ty==="atk"); if(C.ty==="atk"){ O.plus=plusAtk(c); if(has("katana")&&!F.katana){ F.katana=1; O.plus+=4; relicFx("katana") } if(weak&&has("tiger")) relicFx("tiger"); if(T.burn){ R.hp=Math.max(1,R.hp-T.burn); num("me","−"+T.burn,"burn") } }
    if(ok){ F.streak=(F.streak||0)+1; if(has("sakura")&&F.streak%4===0){ const h=Math.min(R.max-R.hp,3); R.hp+=h; relicFx("sakura"); if(h>0) num("me","+"+h,"heal") } } else F.streak=0 }
  /* n: lượng giáp, máu (ăn theo 役, cược, ấn); k: số lá, số lượt (không nhân) */
  const n=v=>Math.round((half?Math.floor(v/2):v)*pw), k=v=>half?Math.floor(v/2):v, blk=v=>{ p.blk+=n(v)+(half?0:plusDef(c)); SFX.block() };
  paint(); if(sweepDead()) return; if(bet&&!ok){ R.hp=Math.max(1,R.hp-4); num("me","−4","burn"); if(LS()) LTSAN.hit("me",.5,false); paint(); await wt(420); if(F!==f||!F.live) return; F.lock=false; paint(); return }
  if(F.ykT>y0) await wt(420); if(F!==f||!F.live) return;
  if(C.ty==="atk"||c.t==="parry"){ await atkAnim(c,F.e,weak||pw>=2) } else { supAnim(c,C.ty); await wt(170) } if(F!==f||!F.live) return;
  O.e=F.e; let rep=1; if(F.played===1&&F.turn===1&&has("windmill")&&c.t!=="forget"){ rep++; relicFx("windmill") } if(gl("d_arashi")&&C.ty==="atk"&&ok&&Math.random()<.25){ rep++; V.fx.banner('<span class="jp">雷雨</span> Bão Sấm: ra đòn lần nữa',"sm") }
  for(let r=0;r<rep;r++){ if(r){ await wt(260); if(F!==f||!F.live) return; if(O.e.hp<=0){ const a=alive(); if(!a.length) break; O.e=a[0] } } const e=O.e;
  switch(c.t){
      case "strike": dealToE(u?9:6,O); break;
      case "twin": dealToE(u?5:4,O); await wt(190); if(F!==f) return; dealToE(u?5:4,O); break;
      case "sweep": alive().forEach(x=>dealToE(u?7:5,Object.assign({},O,{e:x}))); if(ok) drawX(1); break;
      case "dart": dealToE(u?4:3,O); e.poison+=n(u?4:3); break;
      case "bash": dealToE(u?10:8,O); e.vuln+=k(u?3:2); break;
      case "heavy": dealToE(u?19:14,O); break;
      case "chain": dealToE((u?4:3)*Math.max(1,F.okTurn),O); break;
      case "defend": blk(u?8:5); break;
      case "wall": blk(u?16:12); break;
      case "parry": blk(u?6:4); dealToE(u?6:4,O); break;
      case "study": drawX(k(u?3:2)||1); break;
      case "focus": F.en+=1; if(u&&ok) drawX(1); break;
      case "curse": e.weak+=k(u?3:2); break;
      case "bandage": { const h=Math.min(R.max-R.hp,n(u?8:5)); R.hp+=h; num("me","+"+h,"heal"); SFX.heal(); break }
      case "power": p.str+=k(u?3:2)||1; SFX.skill(); break;
      case "thorns": p.thorns+=k(u?4:3)||1; SFX.skill(); break;
      case "zen": p.zen+=1; F.en+=1; SFX.skill(); break;
      case "breath": blk(u?5:3); if(ok) drawX(1); break;
      case "memo": blk(Math.min(u?24:16,(u?3:2)*F.ok)); break;
      case "finish": dealToE(u?7:5,Object.assign({},O,{mult:mult*(F.flow?3:1)})); break;
      case "exam": dealToE((u?8:6)+(u?5:4)*(R.cleared||0),O); break;
      case "renga": dealToE(u?9:6,O); if(made) drawX(1); break;
      case "kawari": blk(u?8:5); if(ok) F.sub=1; break;
      case "jisho": p.jisho=1; SFX.skill(); break;
      case "kagami": { blk(u?7:4); const q=ok&&F.hand.length?cardById(pick(F.hand)):null; if(q&&F.hand.length<10){ const z=Object.assign({},q,{id:uid(),tmp:1}); F.tmp.push(z); F.hand.push(z.id) } break }
      case "tsuna": if(ok){ F.wild=1; if(u) drawX(1) } break;
      case "tamashii": { const t=1+Math.min(3,Math.floor((F.ykF||0)/2)); for(let i=0;i<t;i++){ if(i){ await wt(150); if(F!==f) return } if(O.e.hp<=0) break; dealToE(u?5:4,O) } break }
      case "mikiri": if(alive().some(x=>x.int&&x.int.a!=null)) blk(u?14:10); else drawX(k(u?3:2)||1); break;
      case "hanko": dealToE((u?7:5)+Math.min(12,2*R.deck.filter(x=>x.mk).length),O); break;
      case "kotodama": p.koto=(p.koto||0)+k(u?6:4); SFX.skill(); break;
      case "hissatsu": dealToE(u?32:24,O); break;
      case "kyuushuu": { const d=dealToE(u?13:9,O), h=Math.min(R.max-R.hp,Math.floor(d/2)); if(h>0){ R.hp+=h; num("me","+"+h,"heal"); SFX.heal() } break }
      case "shugyo": if(ok){ const L=shuf(F.hand.map(cardById).filter(x=>x&&!x.up&&x.t!=="forget"&&!x.tmp)).slice(0,u?2:1); L.forEach(x=>x.up=1); if(L.length) V.fx.banner(`<span class="jp">修行</span> ${L.map(x=>CARD[x.t].n).join(", ")} lên cấp`,"gold"); SFX.skill() } break;
      case "forget": if(ok){ R.cleared=(R.cleared||0)+1; if(has("ink")){ p.blk+=6; R.gold+=8; relicFx("ink") } R.deck=R.deck.filter(x=>x.id!==c.id); drawX(1); if(gl("in3")) alive().forEach(x=>bolt(x,gv("in3"),"fire")); V.fx.banner('<span class="jp">思い出した!</span> Nhớ lại rồi: xoá Lá Quên',"gold") } else { F.disc.push(c.id); if(has("omamori")){ relicFx("omamori"); V.fx.banner("Bùa hộ mệnh: không mất máu","sm") } else { R.hp=Math.max(1,R.hp-3); num("me","−3","burn") } SFX.bad() } break }
  }
  if(C.ty==="atk"&&gl("su4")&&C.c>=2&&F.dl>0){ const d=Math.round(F.dl*gv("su4")), L=alive().filter(x=>x!==O.e); if(d&&L.length) L.forEach(x=>bolt(x,d,"water")) }
  if(F.flowDraw){ F.flowDraw=0; drawX(1) } if(C.ty==="atk"){ F.atkTurn++; if(R.relics.includes("taiko")&&F.atkTurn%3===0){ p.str++; relicFx("taiko"); V.fx.banner("Trống Taiko: +1 Sức mạnh","sm") } }
  if(sweepDead()) return; paint(); await wt(C.ty==="atk"?230:120); if(F!==f||!F.live) return; F.lock=false; paint() }

/* ---------- lượt của quái ---------- */
V.act("g2end",()=>{ if(!F||F.lock||!F.live) return; endTurn() });
async function endTurn(){ F.ddN=0; F.pdd=[]; const f=F, p=F.p, ok=()=>F===f&&F.live; F.H&&F.H.cancel(); F.lock=true; F.justPlayed=null; if(has("gong")&&F.en>0){ p.blk+=4*F.en; relicFx("gong") } { const kp=F.hand.slice(0,gl("fu2")?gv("fu2"):0); F.disc.push(...F.hand.filter(id=>!kp.includes(id))); F.hand=kp } F.weak=null; ["weak","vuln"].forEach(k=>{ if(p[k]>0) p[k]-- }); paint(); await wt(260); if(!ok()) return; turnTxt("Lượt của quái","敵のターン","bad"); await wt(720);
  for(const e of f.es){ if(!ok()) return; if(e.dead) continue; const i=e.int||{}, S=SPX(e.sp), L=LS();
    if(e.poison>0){ e.hp-=e.poison; num(e.who,"−"+e.poison,"burn"); L&&L.eff("poison","me"); e.poison--; if(sweepDead()) return; if(e.dead){ await wt(500); continue } paint(); await wt(330); if(!ok()) return }
    e.blk=0; { const tx=mvText(i,e); if(tx.length) V.fx.banner(tx.join(" · "),"sm") }
    if(i.d){ e.blk+=i.d; if(L) L.guard(e.who,"steel",700); SFX.block() } if(i.buff){ e.str+=i.buff; if(L) L.move(e.who,{id:"",t:"fight",p:0,an:"aura"}) } if(i.debuff) p[i.debuff]=(p[i.debuff]||0)+2; if(i.debuff&&L&&i.a==null) L.eff("defDn",e.who); traitMove(i); if(i.charge&&L) L.move(e.who,{id:"",t:S.t,p:0,an:"charge"}); if(i.d||i.buff||i.debuff||i.charge||i.pz){ paint(); await wt(i.a!=null?260:620); if(!ok()) return }
    const hits=i.a!=null?(i.x||1):0; const dq=hits?await doDon(e):null; if(!ok()) return; if(dq&&dq.ok){ if(L) L.guard("me",dq.fast?"light":"steel",900); if(dq.fast) L&&L.say("me","受け流し","Đỡ hoàn hảo!","#ffe066") }
    for(let k=0;k<hits;k++){ if(!ok()) return; const big=i.nm&&trait(e).charge||i.a>=20; if(L) await L.move(e.who,{id:"",k:S.jp,r:S.r||"",vi:"",t:S.t||"none",p:big?115:e.kind==="fight"?55:80,an:k%2&&hits>1&&S.an==="slash"?"slash":S.an||"tackle"},{tg:"me"}); if(!ok()) return;
      let d=Math.round((i.a+e.str)*(e.weak?.75:1)*(p.vuln?1.5:1)); if(has("umbrella")&&!F.umb&&d>0){ F.umb=1; d=Math.ceil(d/2); relicFx("umbrella") } if(dq&&dq.ok) d=dq.fast&&k===0?0:Math.ceil(d/2); const bl=Math.min(p.blk,d); p.blk-=bl; d-=bl; R.hp-=d; traitHit(e,d); if(d>0&&gl("rai3")) bolt(e,gv("rai3")); if(d>0){ if(L) L.hit("me",d>=12?2:1,false,{block:bl>0}); SFX.hurt(); num("me","−"+d,d>=12?"sup":""); const r=$("#g2root"); if(r){ r.classList.remove("ouch"); void r.offsetWidth; r.classList.add("ouch") } } else { if(L){ L.guard("me","steel",500) } SFX.block(); num("me","Chặn!","miss") } paint();
      if(R.hp<=0){ if(R.relics.includes("daruma")&&!R.darumaUsed){ R.darumaUsed=1; R.hp=Math.round(R.max*.3); relicFx("daruma"); V.fx.banner("だるま Daruma đứng dậy!","gold"); SFX.heal(); paint() } else if(gl("d_iwato")&&!R.iwato){ R.iwato=1; R.hp=Math.round(R.max*.4); V.fx.banner('<span class="jp">天の岩戸</span> Ánh sáng kéo bạn đứng dậy!',"gold"); SFX.heal(); paint() } else return lose() } if(e.hp<=0){ if(sweepDead()) return; if(e.dead) break } await wt(hits>1?240:330) }
    if(!ok()) return; if(e.dead){ await wt(400); continue } if(trait(e).rock&&e.hp>0) e.blk+=trait(e).rock; ["weak","vuln"].forEach(k=>{ if(e[k]>0) e[k]-- }); e.turn++; e.int=null; paint(); await wt(160) }
  if(!ok()) return; F.keep=gl("ts1")?Math.floor(p.blk*gv("ts1")):0; F.lock=false; startTurn(); if(!ok()) return; turnTxt("Lượt của bạn","あなたのターン") }
function win(){ F.live=false; F.lock=true; F.H&&F.H.cancel(); F.disc.push(...F.hand); F.hand=[]; F.es.forEach(x=>x.int=null); paint(); V.fx.banner(`<span class="jp">撃破!</span> Hạ ${F.es.length>1?"hết quái":esc(SPX(F.es[0].sp).n)}`,"gold"); SFX.win(); setTimeout(()=>LS()&&LTSAN.cheer("me"),500);
  R.st.f++; const n=F.es.length; if(T41){ const S=META().ten||{}; const L=F.es.map(x=>x.sp).filter(k=>T41.TEN[k]).sort((a,b)=>(S[a]||0)-(S[b]||0)); R.ten=L.length?{k:L[0],pk:null}:null }
  let gold=F.ty==="boss"?100:F.ty==="elite"?Math.round(rnd(30,42)):Math.round(rnd(12,20)+(n-1)*5); if(R.relics.includes("frog")) gold+=12; if(has("maneki")&&F.ng===0) gold+=25; if(gl("in2")) gold=Math.round(gold*(1+gv("in2"))); R.gold+=gold; if(gl("am1")){ R.hp=Math.min(R.max,R.hp+gv("am1")) } if(F.ty==="elite"){ R.st.el=(R.st.el||0)+1; R.godNext=1 }
  if(R.relics.includes("bell")) R.hp=Math.min(R.max,R.hp+5);
  const rew={gold,cards:cardChoices(F.ty==="elite"||F.ty==="boss"?1:0),relic:F.ty==="elite"?randRelic():null,pot:Math.random()<(F.ty==="elite"?.6:.3)&&R.pots.length<potMax()?pick(Object.keys(POT)):null};
  if(TU()) rew.th=thayTu(); R.rew=rew; R.lastWrong=F.wrong.map(q=>({key:q.key,info:q.info})); save();
  setTimeout(()=>{ F=null; if(rew.relic&&!R.relics.includes(rew.relic)) addRelic(rew.relic); if(rew.pot&&R.pots.length<potMax()) R.pots.push(rew.pot); save(); if(R.cur==="boss") return finishRun(true); V.show("g2reward") },1900) }
function lose(){ F.live=false; F.lock=true; F.H&&F.H.cancel(); SFX.lose(); if(LS()) LTSAN.faint("me"); turnTxt("Bạn đã gục","敗北","bad"); setTimeout(()=>{ F=null; finishRun(false) },1700) }
/* v19d: trả lời sai một lá → từ đó quay lại thành Lá Quên (tối đa 4 lá, mỗi từ một lá) cho tới khi trả lời đúng */
function addForgetW(w){ if(!w||String(w).startsWith("g:")||!WM[w]) return false; if(R.deck.filter(x=>x.t==="forget").length>=4||R.deck.some(x=>x.t==="forget"&&x.w===w)) return false; const f={id:uid(),t:"forget",w,up:0}; R.deck.push(f); F.disc.push(f.id); return true }
function addForget(c){ if(!c||c.t==="forget") return; if(addForgetW(c.w)) setTimeout(()=>{ if(F&&F.live) V.fx.banner('<span class="jp">忘</span> Từ vừa sai thành một Lá Quên trong bộ bài',"sm") },1900) }
function curseForget(){ const cand=shuf(R.wrong.filter(k=>WM[k])).concat(shuf(R.deck.filter(c=>c.t!=="forget").map(c=>c.w))); for(const w of cand){ if(addForgetW(w)) return true } return false }
function introG2(){ const k="so-luyen-n3-g2intro"; let old=""; try{ old=localStorage.getItem(k)||""; if(old==="35a") return; localStorage.setItem(k,"35a") }catch(e){}
  const nw=`<div class="g2-in"><i class="jp" style="--c:#ff9d3d">役</i><p><b>Ghép bộ từ.</b> Trong một lượt, ra các từ nối nhau (<span class="jp">さか<u>な</u> → <u>な</u>つ</span>), cùng vần, cùng âm đầu, chung chữ Hán hay cùng là katakana thì được thưởng: đòn mạnh hơn, giáp, rút lá, sét. Bấm nút <b class="jp">役</b> trên cùng để xem bảng.</p></div>
    <div class="g2-in"><i class="jp" style="--c:#ff5a45">勝</i><p><b>Đặt cược.</b> Mỗi lượt một lần, đổi câu hỏi sang câu khó (ghép cách đọc, 15 giây). Đúng: lực +60%. Sai: mất trắng lá và 4 máu.</p></div>
    <div class="g2-in"><i class="jp" style="--c:#ffd43b">覚</i><p><b>Thuộc lá.</b> Ba chấm nhỏ trên lá là số lần bạn đã đúng từ đó. Đủ ba thì lá lên cấp, đủ thêm ba thì được ấn vàng.</p></div>
    <div class="g2-in"><i class="jp" style="--c:#6fd8a0">神</i><p><b>Phước thần.</b> Ở đền thần và sau mỗi tinh anh: chọn 1 trong 3 phước, dùng tới hết lượt chơi.</p></div>`;
  const bs=`<p class="small"><b>Kéo lá vào quái</b> để đánh, kéo lá thủ hoặc kỹ năng lên giữa sân để dùng. Bấm vào lá cũng được, hoặc phím 1–9; phím E kết thúc lượt.</p>
    <p class="small">Mỗi lượt có <b>3 năng lượng</b>. Ra lá thì trả lời câu hỏi về từ trên lá: đúng thì đủ sức, sai còn một nửa và từ đó quay lại thành <b>Lá Quên</b>. Đúng 3 lá trong một lượt là <b>Nhập tâm</b>: +1 năng lượng, rút 1 lá.</p>
    <p class="small">Biểu tượng trên đầu quái cho biết lượt tới nó làm gì. Nhãn vàng ✦ là chiêu riêng của nó, bấm để đọc.</p>`;
  V.sheet(`<div class="v18-sh-top"><div><div class="eyebrow">Tháp Bài · ${old?"mới ở bản 35":"cách chơi"}</div><h3>${old?"Bốn cơ chế mới":"Cách chơi"}</h3></div><button type="button" class="v18-x" data-v18x>✕</button></div>${old?nw:bs+nw}<button type="button" class="v18-go" data-v18x>Vào trận</button>`) }
function cardChoices(rare){ const ks=Object.keys(CARD).filter(k=>k!=="strike"&&k!=="defend"&&CARD[k].r<9&&openK(k)); const w=k=>{ const r=CARD[k].r; return r===0?3:r===1?(rare?3:4):(rare?3:1.2) };
  const out=[]; while(out.length<3){ const tot=ks.reduce((a,k)=>a+(out.includes(k)?0:w(k)),0); let x=Math.random()*tot; for(const k of ks){ if(out.includes(k)) continue; x-=w(k); if(x<=0){ out.push(k); break } } }
  const used=R.deck.map(c=>c.w); return out.map(t=>{ const c=mkCard(t,CARD[t].g&&R.lv==="n3"?undefined:linkWord(.6)||undefined); used.push(c.w); return c }) }
function randRelic(ex){ const left=Object.keys(RELIC).filter(k=>!R.relics.includes(k)&&k!==ex&&openK(k)); if(!left.length) return null; const w=k=>({1:5,2:3,3:1.2})[RRAR[k]||1]; let t=left.reduce((a,k)=>a+w(k),0)*Math.random(); for(const k of left){ t-=w(k); if(t<=0) return k } return left[left.length-1] }
function addRelic(k){ if(!k||R.relics.includes(k)) return; R.relics.push(k); if(k==="magatama"){ R.max+=12; R.hp+=12 } if(k==="inro"&&R.pots.length<3) R.pots.push(pick(Object.keys(POT))) }
const lkTag=c=>{ const L=linksOf(c); return L.length?`<div class="g2-lk"><b>役</b> ghép với ${L.slice(0,3).map(x=>`<span class="jp ${x.t}">${esc(bare(x.w))}</span>`).join(" ")}${L.length>3?` +${L.length-3}`:""}</div>`:"" };
V.screen("g2reward",function(m){ V.title("Phần thưởng"); const w=R.rew||{cards:[]};
  m.innerHTML=`<div class="g2x room dimd"><div class="g2-cv" id="g2cv"></div>${topBar()}<div class="g2-ov"><div class="g2-win">${ribbon("Chiến lợi phẩm","戦利品")}
  <div class="g2-loot"><span class="lt0">${ic("u_gold")}<b>+${w.gold||0}</b> vàng</span>${w.relic?`<span class="lt1 g2r${RRAR[w.relic]||1}">${ic("r_"+w.relic)}<b>${RELIC[w.relic].n}</b> <i class="jp">${RELIC[w.relic].jp}</i><small>${RELIC[w.relic].d}</small></span>`:""}${w.pot?`<span class="lt2">${ic("p_"+w.pot)}<b>${POT[w.pot].n}</b><small>${POT[w.pot].d}</small></span>`:""}</div>
  <h4>Chọn một lá thêm vào bộ bài</h4><div class="g2-pick">${w.cards.map((c,i)=>`<div class="g2-pk r${CARD[c.t].r}" style="animation-delay:${.12+i*.1}s">${cardHTML(c,{show:1,act:"g2take"})}<div class="g2-pkd"><div class="g2-pki"><b class="jp">${esc(bare(wordOf(c).w))}</b>${wordOf(c).r&&wordOf(c).r!==wordOf(c).w?`<span class="jp">${esc(wordOf(c).r)}</span>`:""}<em>${esc(wordOf(c).vi)}</em><small>${CARD[c.t].d(c.up)}</small></div>${lkTag(c)}<div class="g2-pkb"><button type="button" class="v18-memo" data-v18="g2say" data-w="${esc(c.w)}">🔊 Nghe</button>${V.memoBtn(c.w)}</div></div></div>`).join("")}</div>
  <div class="g2-gf">${R.rr>0?`<button type="button" class="g2-btn" data-v18="g2rroll">${ic("u_roll")}Đổi 3 lá khác <small>còn ${R.rr} lần</small></button>`:""}<button type="button" class="g2-btn" data-v18="g2skip">Bỏ qua, nhận 12 vàng</button></div>
  ${tenHTML()}${onHTML()}
  ${R.lastWrong&&R.lastWrong.length?`<details class="g2-wr"><summary>Từ trả lời sai trong trận (${R.lastWrong.length})</summary>${R.lastWrong.map(x=>`<div class="v18-wri">${x.info}${V.memoBtn(x.key)}</div>`).join("")}</details>`:""}</div></div></div>`; roomScene("fight") });
/* 名を覚える: tên con vừa hạ, đúng 3 lần (nghĩa → cách đọc → gọi tên) thì thuộc */
function tenHTML(){ const o=R.ten; if(!T41||!o||!T41.TEN[o.k]) return ""; const G2=META(), S=G2.ten||(G2.ten={}), M=SPX(o.k), s=S[o.k]||0, so=Object.keys(S).filter(k=>S[k]>=3).length; if(o.pk==null&&s>=3) return `<div class="t41-ten xong"><img src="${U.picURL(o.k)}" alt=""><div><b class="jp">${esc(M.jp)}</b> <span class="jp">${esc(M.r)}</span> · ${esc(M.vi)}<small>Bạn đã thuộc tên này. Sổ tên quái: ${so}/${T41.TK.length}</small></div><button type="button" class="v18-memo" data-v18="g2tenN">🔊 Nghe</button></div>`;
  if(!o.q){ o.q=T41.tenQ(o.k,Math.min(2,s)); if(!o.q) return "" } const q=o.q, pk=o.pk;
  return `<div class="t41-ten"><img src="${U.picURL(o.k)}" alt=""><div class="t41-tq"><div class="g2-qh">${esc(q.label)}<span class="t41-ch">${[0,1,2].map(i=>`<i class="${i<s?"f":""}"></i>`).join("")}</span></div><div class="g2-qp jp">${q.prompt}</div><div class="v18-qzo g2-qo k8-hb">${q.opts.map((x,i)=>`<button type="button" class="v18-opt ${pk!=null?i===q.ans?"ok":i===pk?"ng":"":""}" ${pk!=null?"disabled":""} data-v18="g2ten" data-k="${i}"><span class="tx">${x}</span></button>`).join("")}</div>${pk!=null?`<div class="v18-fb ${pk===q.ans?"ok":"ng"}"><div class="v18-fbh">${pk===q.ans?`Đúng, +8 vàng${s>=3?` · thuộc tên này rồi (${so}/${T41.TK.length})`:""}`:"Nhớ lại nhé"}</div><div class="v18-fbi">${q.info}</div></div>`:""}</div></div>` }
V.act("g2ten",b=>{ const o=R&&R.ten; if(!o||!o.q||o.pk!=null) return; const k=+b.dataset.k, ok=k===o.q.ans, S=META().ten||(META().ten={}); o.pk=k; if(ok){ S[o.k]=Math.min(3,Math.max(o.q.s,S[o.k]||0)+1); R.gold+=8; R.st.ok++; SFX.ok() } else { S[o.k]=Math.max(0,(S[o.k]||0)-1); R.st.ng++; SFX.bad() } V.say(o.q.say); save(); const z=$(".t41-ten"); if(z) z.outerHTML=tenHTML(); const g=$("#g2gold"); if(g) g.textContent=R.gold });
V.act("g2tenN",()=>{ const o=R&&R.ten; if(o) V.say(SPX(o.k).r) });
/* ôn chốt sau trận: hỏi lại từ vừa sai và từ chưa chắc, mỗi câu đúng +5 vàng */
/* thuộc từ nào thì từ khác vào thay trên chính lá đó, lá vẫn giữ loại và cấp */
function thayTu(){ const out=[]; for(const c of shuf(R.deck.filter(x=>x.t!=="forget"&&!String(x.w).startsWith("g:")&&R.wl[x.w]&&R.wl[x.w].t))){ if(out.length>=3) break; const w=khoLay(); if(!w) break; out.push([c.w,w,CARD[c.t].n]); c.w=w; c.m=0 } return out }
function onHTML(){ if(!TU()) return ""; const th=R.rew&&R.rew.th||[]; const thH=th.length?`<div class="k8-th"><b>Lá đã thuộc nhận từ khác:</b> ${th.map(x=>`<span><s class="jp">${esc(bare(x[0]))}</s> → <b class="jp">${esc(bare(x[1]))}</b></span>`).join("")}</div>`:""; const t=KT.tong(R.wl), o=R.on; const head=thH+`<div class="k8-tw"><span>Lượt này: <b>${t.n}</b> từ · đã thuộc <b>${t.t}</b> · <b>${t.dung}</b>/${t.hoi} câu đúng</span></div>`;
  if(!o||o.f!==R.st.f){ const ws=onTu(); return `<div class="k8-on">${head}${ws.length?`<button type="button" class="g2-btn k8-big" data-v18="g2on">Ôn chốt ${ws.length} câu <small>mỗi câu đúng +5 vàng</small></button>`:""}</div>` }
  if(o.i>=o.ws.length) return `<div class="k8-on">${head}<p class="k8-ok">Ôn chốt xong: ${o.ok}/${o.ws.length} câu đúng, +${o.ok*5} vàng.</p></div>`;
  const q=o.q; return `<div class="k8-on">${head}<div class="k8-oq"><div class="g2-qh">${esc(q.label)}<b>${o.i+1}/${o.ws.length}</b></div><div class="g2-qp jp">${q.prompt}</div><div class="v18-qzo g2-qo k8-hb">${q.opts.map((x,i)=>`<button type="button" class="v18-opt ${o.pk!=null?i===q.ans?"ok":i===o.pk?"ng":"":""}" ${o.pk!=null?"disabled":""} data-v18="g2ona" data-k="${i}"><span class="bub">${i+1}</span><span class="tx">${x}</span></button>`).join("")}</div>${o.pk!=null?`<div class="v18-fb ${o.pk===q.ans?"ok":"ng"}"><div class="v18-fbi">${q.info}</div></div>`:""}</div></div>` }
function onTu(){ const sai=[...new Set((R.lastWrong||[]).map(x=>x.key))].filter(w=>w&&!String(w).startsWith("g:")&&WM[w]); const yeu=Object.entries(R.wl||{}).filter(([w,d])=>d.n>0&&!d.t&&WM[w]&&!sai.includes(w)).sort((a,b)=>a[1].s-b[1].s).map(e=>e[0]); return sai.concat(shuf(yeu.slice(0,6))).slice(0,4) }
const onPaint=()=>{ const z=$(".k8-on"); if(z){ z.outerHTML=onHTML(); const g=$("#g2gold"); if(g) g.textContent=R.gold } };
const onQ=()=>{ const o=R.on; while(o.i<o.ws.length){ o.q=safe(()=>KT.q(o.ws[o.i],KT.o(R.wl,o.ws[o.i]).s),null); o.pk=null; if(o.q){ if(o.q.auto) V.say(o.q.say); return } o.i++ } };
V.act("g2on",()=>{ R.on={f:R.st.f,ws:onTu(),i:0,ok:0}; onQ(); onPaint() });
V.act("g2ona",b=>{ const o=R.on; if(!o||o.pk!=null||!o.q) return; const k=+b.dataset.k, ok=k===o.q.ans; o.pk=k; V.gradeQ(o.q,ok); const h=KT.hit(R.wl,o.q.key,ok,o.q.kind); if(h.thuoc) R.gold+=h.moi?12:6; if(ok){ o.ok++; R.gold+=5; SFX.ok() } else SFX.bad(); save(); onPaint(); setTimeout(()=>{ if(R&&R.on===o){ o.i++; onQ(); onPaint() } },ok?750:2300) });
V.act("g2take",b=>{ const c=(R.rew&&R.rew.cards||[]).find(x=>x.id===b.dataset.id); if(!c) return; R.deck.push(c); if(!String(c.w).startsWith("g:")) R.learned.push(c.w); R.rew=null; SFX.ok(); roomDone() });
V.act("g2skip",()=>{ if(R.rew) R.gold+=12; R.rew=null; roomDone() });
V.act("g2rroll",()=>{ if(!R.rew||!(R.rr>0)) return; R.rr--; R.rew.cards=cardChoices(R.godNext?1:0); SFX.card(); save(); V.show("g2reward") });
V.act("g2say",b=>{ const w=WM[b.dataset.w]; V.say(w&&w.r||b.dataset.w) });
V.act("g2pot",b=>{ const k=b.dataset.k; const i=R.pots.indexOf(k); if(i<0) return;
  if(!F||!F.live){ if(k==="heal"){ R.pots.splice(i,1); R.hp=Math.min(R.max,R.hp+15); save(); SFX.heal(); const h=$("#g2hpv"); if(h) h.textContent=`${R.hp}/${R.max}`; const p=$("#g2pots"); if(p) p.innerHTML=potHTML(); return } return toast("Dùng trong trận") }
  if(F.lock) return; R.pots.splice(i,1); if(k==="heal"){ R.hp=Math.min(R.max,R.hp+15); num("me","+15","heal") } else if(k==="energy") F.en+=2; else if(k==="draw") drawN(3); else if(k==="block"){ F.p.blk+=12; LS()&&LTSAN.guard("me","steel",800) } else if(k==="cure"){ ["poison","weak","vuln","sap","slow"].forEach(x=>{ F.p[x]=0 }) } else if(k==="sake") F.p.str+=3; else if(k==="hint") F.reveal=1; SFX.heal(); save(); paint() });

/* ---------- điểm nghỉ: nghỉ hoặc ôn tập ---------- */
V.screen("g2rest",function(m){ V.title("Lửa trại"); const heal=Math.round(R.max*(asc()>=3?.2:.3));
  m.innerHTML=`<div class="g2x room rest"><div class="g2-cv" id="g2cv"></div>${topBar()}<div class="g2-ov low"><div class="g2-rt">${ribbon("Lửa trại","焚き火")}<p>Bạn dừng chân bên đống lửa. Chọn một việc.</p><div class="g2-rc"><button type="button" class="g2-rb" data-v18="g2heal"><span>${ic("m_rest")}</span><b>Nghỉ ngơi</b><small>Hồi ${heal} máu</small></button><button type="button" class="g2-rb bl" data-v18="g2review"><span>${ic("u_anvil")}</span><b>Ôn và rèn</b><small>5 câu${R.wrong.length?` về từ bạn từng sai`:" về từ trong bộ bài"}, mỗi câu đúng nâng cấp 1 lá</small></button><button type="button" class="g2-rb gr" data-v18="g2ren"><span>${ic("u_yk")}</span><b>Luyện nối từ</b><small>5 lượt <i class="jp">しりとり</i>, đúng từ 4 câu thì nâng 1 役</small></button>${trNut()}</div></div></div></div>`; roomScene("rest") });
/* 焚き火の話: mỗi lửa trại một đoạn 3 câu; nghe xong hồi 10%, mỗi câu trả lời đúng hồi thêm 10%, đúng hết thì một lá lên cấp */
const TRS=()=>{ const G2=META(); const o=G2.tr||(G2.tr={i:0,p:0,x:{}}); if(o.i>=T41.T().length) o.i=0; if(o.p>=T41.soDoan(o.i)) o.p=0; return o };
function trNut(){ if(!T41||!T41.co) return ""; const o=TRS(), S=T41.T()[o.i]; return `<button type="button" class="g2-rb tr" data-v18="g2tr"><span>${ic("u_book")}</span><b>Nghe chuyện</b><small><i class="jp">${T41.rb(S.jp)}</i> ${esc(S.vi)}, đoạn ${o.p+1}/${T41.soDoan(o.i)}. Hồi tới ${Math.round(R.max*.3)} máu, đúng hết thì 1 lá lên cấp</small></button>` }
V.act("g2tr",()=>{ const o=TRS(); R.tr={i:o.i,p:o.p,st:0,k:0,ok:0,mo:{}}; save(); V.show("g2tr") });
V.screen("g2tr",function(m){ const z=R&&R.tr; if(!z) return R?V.show("g2rest"):V.show("g2home"); V.title("Chuyện bên lửa trại"); const S=T41.T()[z.i], n=T41.soDoan(z.i), L=T41.doan(z.i,z.p);
  if(z.st===0){ const W=T41.tuDoan(z.i,z.p); m.innerHTML=`<div class="v18-wrap"><div class="v18-panel t41-tr"><div class="v18-cardhd"><span class="jp t41-td">${T41.rb(S.jp)}</span><span>${esc(S.vi)} · đoạn ${z.p+1}/${n}</span></div>${z.p?`<p class="t41-tt">Lần trước: ${esc(T41.doan(z.i,z.p-1).slice(-1)[0][1])}</p>`:""}
    ${L.map((c,i)=>`<div class="t41-c"><button type="button" class="t41-l" data-v18="g2trs" data-k="${i}" aria-label="Nghe câu này">🔊</button><div><div class="jp t41-j">${T41.rb(c[0])}</div>${z.mo[i]?`<div class="t41-v">${esc(c[1])}</div>`:`<button type="button" class="t41-x" data-v18="g2trv" data-k="${i}">Xem nghĩa</button>`}</div></div>`).join("")}
    ${W.length?`<div class="t41-w">${W.slice(0,6).map(o=>`<span><ruby class="jp">${esc(o.b)}<rt>${esc(o.r)}</rt></ruby> ${esc(o.vi)}</span>`).join("")}</div>`:""}
    <button type="button" class="v18-go" data-v18="g2trq">Nghe xong, trả lời 2 câu</button></div></div>`; inRoom(m,"rest"); return }
  if(z.st===1){ const q=z.q; m.innerHTML=`<div class="v18-wrap"><div class="v18-panel v18-rvq t41-tr"><div class="v18-cardhd"><span>${esc(q.label)}</span><span>${z.k+1}/${z.qs}</span></div><div class="t41-p">${q.prompt}</div><div class="v18-opts">${q.opts.map((x,i)=>`<button type="button" class="v18-opt" data-v18="g2tra" data-k="${i}"><span class="bub">${i+1}</span><span class="tx">${x}</span></button>`).join("")}</div><div id="g2trfb"></div></div></div>`; inRoom(m,"rest"); if(q.auto) setTimeout(()=>{ if(R&&R.tr===z&&z.q===q&&!q.done) V.say(q.say) },350); return }
  m.innerHTML=`<div class="v18-wrap"><div class="v18-panel t41-tr"><h3>${z.het?"Hết truyện":"Lửa đã tàn"}</h3><p>Đúng ${z.ok}/${z.qs} câu · hồi ${z.hoi} máu${z.up?` · lá <b>${CARD[z.up.t].n}</b> lên cấp`:""}</p>${z.het?`<p>Bạn đã nghe trọn <b class="jp">${T41.rb(S.jp)}</b>. Lửa trại sau sẽ có truyện mới.</p>`:`<p>Đoạn sau: <b>${esc(tomTat(z))}</b></p>`}<button type="button" class="v18-go" data-v18="g2trx">Lên đường</button></div></div>`; inRoom(m,"rest") });
const tomTat=z=>{ const a=T41.doan(z.i,z.p+1)[0]; const s=a?a[1]:""; return s.length>46?s.slice(0,s.lastIndexOf(" ",44))+"…":s };
V.act("g2trs",b=>{ const z=R&&R.tr; if(z) V.say(T41.tron(T41.doan(z.i,z.p)[+b.dataset.k][0])) });
V.act("g2trv",b=>{ const z=R&&R.tr; if(!z) return; const k=+b.dataset.k; z.mo[k]=1; b.outerHTML=`<div class="t41-v">${esc(T41.doan(z.i,z.p)[k][1])}</div>` });
V.act("g2trnghe",()=>{ const z=R&&R.tr; if(z&&z.q) V.say(z.q.say) });
let TRQ=null;
V.act("g2trq",()=>{ const z=R&&R.tr; if(!z||z.st) return; TRQ=T41.hoiDoan(z.i,z.p); z.qs=TRQ.length; z.st=1; z.k=0; z.q=TRQ[0]; V.show("g2tr") });
V.act("g2tra",b=>{ const z=R&&R.tr, q=z&&z.q; if(!q||q.done) return; q.done=1; const k=+b.dataset.k, ok=k===q.ans; $$(".t41-tr .v18-opt").forEach((el,i)=>{ el.disabled=true; if(i===q.ans) el.classList.add("right"); else if(i===k) el.classList.add("wrong") }); if(q.key) V.gradeQ({key:q.key},ok); if(ok){ z.ok++; R.st.ok++; SFX.ok() } else { R.st.ng++; SFX.bad() }
  $("#g2trfb").innerHTML=`<div class="v18-fb ${ok?"ok":"ng"}"><div class="v18-fbh">${ok?"Đúng":"Chưa đúng"}</div><div class="v18-fbi">${q.info}</div><button type="button" class="v18-next" data-v18="g2trn">Tiếp (Enter)</button></div>`; const f=$("#g2trfb .v18-next"); if(f) safe(()=>f.scrollIntoView({block:"nearest"})) });
V.act("g2trn",()=>{ const z=R&&R.tr; if(!z||z.st!==1) return; z.k++; if(TRQ&&z.k<TRQ.length){ z.q=TRQ[z.k]; return V.show("g2tr") } const o=TRS(), h=Math.min(R.max-R.hp,Math.round(R.max*(.1+.2*z.ok/Math.max(1,z.qs)))); R.hp+=h; z.hoi=h; z.st=2; z.q=null; if(z.ok===z.qs){ const c=shuf(R.deck.filter(c=>!c.up&&c.t!=="forget"))[0]; if(c){ c.up=1; z.up={t:c.t} } } if(o.p+1>=T41.soDoan(z.i)){ z.het=1; o.x[T41.T()[z.i].k]=1; o.i=(o.i+1)%T41.T().length; o.p=0 } else o.p++; SFX.heal(); save(); V.show("g2tr") });
const trX=()=>{ if(!R||!R.tr) return; R.tr=null; TRQ=null; roomDone() }; V.act("g2trx",trX);
V.act("g2heal",()=>{ R.hp=Math.min(R.max,R.hp+Math.round(R.max*(asc()>=3?.2:.3))); if(has("bonsai")){ const c=shuf(R.deck.filter(x=>!x.up&&x.t!=="forget"))[0]; if(c){ c.up=1; relicFx("bonsai"); V.toast&&V.toast(`Bonsai: ${CARD[c.t].n} lên cấp`) } } SFX.heal(); if(LS()) LTSAN.move("me",{id:"",t:"plant",p:0,an:"heal"}); $$("#v18 .g2-rb").forEach(x=>x.disabled=true); const h=$("#g2hpv"); if(h) h.textContent=`${R.hp}/${R.max}`; setTimeout(roomDone,900) });
V.act("g2ren",()=>{ R.ev={id:"poet",stage:"ren",i:0,ok:0}; save(); V.show("g2event") });
V.act("g2review",()=>{ const keys=shuf(R.wrong.filter(k=>!String(k).startsWith("g:")&&WM[k])).concat(shuf(R.deck.map(c=>c.w).filter(k=>WM[k]))); const uniq=[...new Set(keys)].slice(0,5); R.rv={keys:uniq,i:0,ok:0,ups:[]}; V.show("g2rv") });
V.screen("g2rv",function(m){ const rv=R.rv; if(!rv) return roomDone(); if(rv.i>=rv.keys.length){ R.wrong=R.wrong.filter(k=>!rv.okKeys||!rv.okKeys.includes(k)); const ups=rv.ups.map(id=>R.deck.find(c=>c.id===id)).filter(Boolean);
    m.innerHTML=`<div class="v18-wrap"><div class="v18-panel"><h3>Ôn xong: đúng ${rv.ok}/${rv.keys.length}</h3>${ups.length?`<p>Đã nâng cấp ${ups.length} lá:</p><div class="v18-deck">${ups.map(c=>cardHTML(c,{show:1})).join("")}</div>`:`<p>Chưa nâng cấp được lá nào — lần sau nhé!</p>`}<button type="button" class="v18-go" data-v18="g2rvdone">Tiếp tục</button></div></div>`; inRoom(m,"rest"); return }
  const k=rv.keys[rv.i], w=WM[k]; const pool=V.pool(R.lv); const others=[]; for(const x of shuf(pool)){ if(others.length>=3) break; if(x.w!==w.w&&x.vi!==w.vi&&!others.includes(x.vi)) others.push(x.vi) } const o=shuf([w.vi].concat(others)); rv.q={key:k,ans:o.indexOf(w.vi),info:`<b class="jp">${esc(w.w)}</b>${w.r&&w.r!==w.w?`（${esc(w.r)}）`:""} · ${esc(w.vi)}`};
  m.innerHTML=`<div class="v18-wrap"><div class="v18-panel v18-rvq"><div class="v18-cardhd"><span>Ôn tập</span><span>${rv.i+1}/${rv.keys.length}</span></div><div class="v18-qw jp">${esc(bare(w.w))}</div><div class="v18-opts">${o.map((x,i)=>`<button type="button" class="v18-opt" data-v18="g2rvans" data-k="${i}"><span class="bub">${i+1}</span><span class="tx">${esc(x)}</span></button>`).join("")}</div><div id="g2rvfb"></div></div></div>`; inRoom(m,"rest") });
V.act("g2rvans",b=>{ const rv=R.rv; if(!rv||rv.q.done) return; rv.q.done=1; const k=+b.dataset.k, ok=k===rv.q.ans; $$(".v18-rvq .v18-opt").forEach((el,i)=>{ el.disabled=true; if(i===rv.q.ans) el.classList.add("right"); else if(i===k) el.classList.add("wrong") });
  V.gradeQ({key:rv.q.key},ok); if(ok){ rv.ok++; (rv.okKeys=rv.okKeys||[]).push(rv.q.key); const c=shuf(R.deck.filter(c=>!c.up&&c.t!=="forget"))[0]; if(c){ c.up=1; rv.ups.push(c.id) } SFX.ok() } else SFX.bad();
  $("#g2rvfb").innerHTML=`<div class="v18-fb ${ok?"ok":"ng"}"><div class="v18-fbh">${ok?"Đúng":"Chưa đúng"}</div><div class="v18-fbi">${rv.q.info}</div>${V.memoBtn(rv.q.key)}<button type="button" class="v18-next" data-v18="g2rvnext">Tiếp (Enter)</button></div>` });
V.act("g2rvnext",()=>{ if(!R.rv) return; R.rv.i++; V.show("g2rv") });
V.act("g2rvdone",()=>{ R.rv=null; roomDone() });

/* bọc nội dung phòng vào cảnh nền; giữ nguyên khung vẽ khi chỉ đổi câu hỏi */
let KEEP=null;
function inRoom(m,room,npc,z){ const w=m.firstElementChild, key=room+"|"+(npc||""); const X=window.LTSAN&&LTSAN._&&LTSAN._(); const old=KEEP&&KEEP.key===key&&X&&!X.dead&&X.box===KEEP.el?KEEP.el:null; const g=document.createElement("div"); g.className="g2x room in "+room; g.innerHTML=`${old?"":`<div class="g2-cv" id="g2cv"></div>`}${topBar()}<div class="g2-ov"><div class="g2-pn"></div></div>`; if(old) g.insertBefore(old,g.firstChild); m.innerHTML=""; m.appendChild(g); g.querySelector(".g2-pn").appendChild(w); if(!old){ roomScene(room,npc,z); KEEP={key,el:$("#g2cv")} } }
/* ---------- cửa hàng (v19e: mặc cả bằng câu hỏi, 2 bùa có độ hiếm, 3 thuốc, lá giảm giá, rèn lá) ---------- */
const relP=k=>({1:[105,125],2:[145,170],3:[195,225]})[RRAR[k]||1];
const price=x=>Math.max(1,Math.round(x*(asc()>=6?1.2:1)*(1-((R.shop&&R.shop.disc)||0))));
function mkShop(){ const cards=cardChoices(1).concat(cardChoices(0).slice(0,2)).map(c=>({c,p:CARD[c.t].r===2?Math.round(rnd(85,110)):CARD[c.t].r===1?Math.round(rnd(55,70)):Math.round(rnd(42,52))}));
  const sale=pick(cards); sale.old=sale.p; sale.p=Math.round(sale.p*.6); const r1=randRelic(), r2=randRelic(r1);
  return {v:2,cards,relics:[r1,r2].filter(Boolean).map(k=>{ const a=relP(k); return {k,p:Math.round(rnd(a[0],a[1]))} }),pots:shuf(Object.keys(POT)).slice(0,3).map(k=>({k,p:Math.round(rnd(30,45))})),rm:75,up:60,yk:pick(YKK),ykp:Math.round(rnd(58,74)),disc:0} }
function shopQ(h){ const keys=shuf(R.wrong.filter(k=>WM[k])).concat(shuf(R.deck.map(c=>c.w).filter(k=>WM[k]))); h.used=h.used||[]; const k=keys.find(x=>!h.used.includes(x)); if(!k) return makeEvQ(); h.used.push(k); const w=WM[k], others=[];
  for(const x of shuf(V.pool(R.lv))){ if(others.length>=3) break; if(x.w!==w.w&&x.vi!==w.vi&&!others.includes(x.vi)) others.push(x.vi) } const o=shuf([w.vi].concat(others));
  return {label:"Từ này nghĩa là gì?",prompt:`<span class="jp">${esc(bare(w.w))}</span>`,opts:o.map(x=>esc(x)),ans:o.indexOf(w.vi),key:k,info:`<b class="jp">${esc(w.w)}</b>${w.r&&w.r!==w.w?`（${esc(w.r)}）`:""} · ${esc(w.vi)}`} }
V.screen("g2shop",function(m){ V.title("Cửa hàng"); if(!R.shop||R.shop.v!==2){ R.shop=mkShop(); save() } const s=R.shop;
  if(s.hg&&!s.hg.done){ const h=s.hg, q=h.q||(h.q=shopQ(h)); if(!q){ h.done=1; save(); return V.show("g2shop") }
    m.innerHTML=`<div class="v18-wrap"><div class="v18-panel v18-rvq"><div class="v18-cardhd"><span>Mặc cả với người bán</span><span>${h.i+1}/3</span></div><div class="v18-cardhd"><span>${esc(q.label)}</span></div><div class="v18-prompt">${q.prompt}</div><div class="v18-opts">${q.opts.map((o,i)=>`<button type="button" class="v18-opt" data-v18="g2hgans" data-k="${i}"><span class="bub">${i+1}</span><span class="tx">${o}</span></button>`).join("")}</div><div id="g2hgfb"></div></div></div>`; inRoom(m,"shop","n_shop",1.2); return }
  const btn=(act,p,off,attr,done)=>`<button type="button" class="v18-btn2 buy" data-v18="${act}" ${attr||""} ${off||R.gold<price(p)?"disabled":""}>${done||ic("u_gold")+price(p)}</button>`;
  const pct=Math.round((s.disc||0)*100);
  m.innerHTML=`<div class="v18-wrap"><div class="v18-panel"><h3>Người bán dạo <span class="jp">行商人の店</span></h3>
  <div class="v18-si v18-hg"><div class="v18-sic">${ic("u_gold")}</div><div class="v18-sx"><b>Mặc cả <span class="jp">値切り</span></b><small>${s.hg?`Đúng ${s.hg.ok}/3 · ${pct?`mọi giá đã giảm ${pct}%`:"lần này chưa được giảm"}`:"Trả lời 3 câu về từ trong bộ bài và từ bạn từng sai. Mỗi câu đúng: mọi giá giảm 10%."}</small></div><div class="v18-sb">${s.hg?"":`<button type="button" class="v18-btn2 buy" data-v18="g2hg">Mặc cả</button>`}</div></div>
  <h4>Lá bài</h4><div class="v18-pick3">${s.cards.map((x,i)=>x.sold?`<div class="v18-pk sold">Đã bán</div>`:`<div class="v18-pk">${x.old?`<i class="v18-sale">−40%</i>`:""}${cardHTML(x.c,{show:1})}${lkTag(x.c)}${btn("g2buyc",x.p,0,`data-i="${i}"`)}</div>`).join("")}</div>
  <h4>Bùa</h4><div class="v18-shopl">${s.relics.filter(x=>!x.sold).length?s.relics.map((x,i)=>x.sold?"":`<div class="v18-si g2r${RRAR[x.k]||1}"><div class="v18-sic">${ic("r_"+x.k)}</div><div class="v18-sx"><b>${RELIC[x.k].n} <span class="jp">${RELIC[x.k].jp}</span>${rarTag(x.k)}</b><small>${RELIC[x.k].d}</small></div><div class="v18-sb">${btn("g2buyr",x.p,0,`data-i="${i}"`)}</div></div>`).join(""):`<p class="small muted">Hết bùa.</p>`}</div>
  <h4>Thuốc <small>mang tối đa ${potMax()} lọ</small></h4><div class="v18-shopl">${s.pots.map((x,i)=>x.sold?"":`<div class="v18-si"><div class="v18-sic">${ic("p_"+x.k)}</div><div class="v18-sx"><b>${POT[x.k].n}</b><small>${POT[x.k].d}</small></div><div class="v18-sb">${btn("g2buyp",x.p,R.pots.length>=potMax(),`data-i="${i}"`)}</div></div>`).join("")}</div>
  <h4>Dịch vụ</h4><div class="v18-shopl">${s.yk?`<div class="v18-si"><div class="v18-sic g2-ykc jp" style="--c:${YK[s.yk].c}">${YK[s.yk].ch}</div><div class="v18-sx"><b>Sách ${YK[s.yk].n} <span class="jp">${YK[s.yk].jp}</span></b><small>役 này lên cấp ${ykL(s.yk)+(s.ykU?0:1)}: ${YK[s.yk].v(ykL(s.yk)+(s.ykU?0:1))}</small></div><div class="v18-sb">${btn("g2buyyk",s.ykp,s.ykU,"",s.ykU?"Đã học":"")}</div></div>`:""}
  <div class="v18-si"><div class="v18-sic">${ic("u_anvil")}</div><div class="v18-sx"><b>Rèn 1 lá <span class="jp">鍛える</span></b><small>Chọn một lá để nâng cấp (lá có dấu +)</small></div><div class="v18-sb">${btn("g2up",s.up,s.upUsed,"",s.upUsed?"Đã dùng":"")}</div></div>
  <div class="v18-si"><div class="v18-sic">${ic("u_cut")}</div><div class="v18-sx"><b>Bỏ 1 lá khỏi bộ bài</b><small>Bộ bài gọn thì rút được lá mạnh thường hơn. Lá Quên không bỏ được ở đây.</small></div><div class="v18-sb">${btn("g2rm",s.rm,s.rmUsed,"",s.rmUsed?"Đã dùng":"")}</div></div></div>
  <button type="button" class="v18-go" data-v18="g2leave">Rời cửa hàng</button></div></div>`; inRoom(m,"shop","n_shop",1.2) });
V.act("g2hg",()=>{ const s=R.shop; if(!s||s.hg) return; s.hg={i:0,ok:0,q:null,used:[]}; save(); V.show("g2shop") });
V.act("g2hgans",b=>{ const h=R.shop&&R.shop.hg, q=h&&h.q; if(!q||q.done) return; q.done=1; const k=+b.dataset.k, ok=k===q.ans; $$(".v18-rvq .v18-opt").forEach((el,i)=>{ el.disabled=true; if(i===q.ans) el.classList.add("right"); else if(i===k) el.classList.add("wrong") }); V.gradeQ(q,ok); if(ok){ h.ok++; SFX.ok() } else { SFX.bad(); if(q.key&&!R.wrong.includes(q.key)) R.wrong.push(q.key) }
  $("#g2hgfb").innerHTML=`<div class="v18-fb ${ok?"ok":"ng"}"><div class="v18-fbh">${ok?"Đúng · giảm thêm 10%":"Chưa đúng"}</div><div class="v18-fbi">${q.info||""}</div>${V.memoBtn(q.key)}<button type="button" class="v18-next" data-v18="g2hgnext">Tiếp (Enter)</button></div>` });
V.act("g2hgnext",()=>{ const s=R.shop, h=s&&s.hg; if(!h||h.done) return; h.i++; h.q=null; if(h.i>=3){ h.done=1; s.disc=h.ok*.1 } save(); V.show("g2shop") });
V.act("g2buyc",b=>{ const x=R.shop.cards[+b.dataset.i]; if(!x||x.sold) return; const p=price(x.p); if(R.gold<p) return; R.gold-=p; x.sold=1; R.deck.push(x.c); if(!String(x.c.w).startsWith("g:")) R.learned.push(x.c.w); SFX.coin(); save(); V.show("g2shop") });
V.act("g2buyr",b=>{ const x=R.shop.relics[+b.dataset.i]; if(!x||x.sold) return; const p=price(x.p); if(R.gold<p) return; R.gold-=p; x.sold=1; addRelic(x.k); SFX.coin(); save(); V.show("g2shop") });
V.act("g2buyyk",()=>{ const s=R.shop; if(!s||!s.yk||s.ykU) return; const p=price(s.ykp); if(R.gold<p) return; R.gold-=p; s.ykU=1; ykUp(s.yk); SFX.coin(); save(); V.show("g2shop") });
V.act("g2buyp",b=>{ const x=R.shop.pots[+b.dataset.i]; if(!x||x.sold||R.pots.length>=potMax()) return; const p=price(x.p); if(R.gold<p) return; R.gold-=p; x.sold=1; R.pots.push(x.k); SFX.coin(); save(); V.show("g2shop") });
const pickSheet=(title,cards,act)=>V.sheet(`<div class="v18-sh-top"><h3>${title}</h3><button type="button" class="v18-x" data-v18x>✕</button></div><div class="v18-deck">${cards.map(c=>cardHTML(c,{show:1,act})).join("")||`<p class="small muted">Không có lá phù hợp.</p>`}</div>`);
V.act("g2rm",()=>{ const s=R.shop; if(s.rmUsed||R.gold<price(s.rm)) return; pickSheet("Chọn lá muốn bỏ",R.deck.filter(c=>c.t!=="forget"),"g2rmc") });
V.act("g2rmc",b=>{ const s=R.shop, p=price(s.rm), c=cardById(b.dataset.id); if(!c||c.t==="forget"||s.rmUsed||R.gold<p||R.deck.length<=5) return; R.deck=R.deck.filter(x=>x.id!==c.id); R.gold-=p; s.rmUsed=1; const sh=$("#v18sheet"); if(sh) sh.remove(); SFX.coin(); save(); V.show("g2shop") });
V.act("g2up",()=>{ const s=R.shop; if(s.upUsed||R.gold<price(s.up)) return; pickSheet("Chọn lá muốn rèn",R.deck.filter(c=>!c.up&&c.t!=="forget"),"g2upc") });
V.act("g2upc",b=>{ const s=R.shop, p=price(s.up), c=cardById(b.dataset.id); if(!c||c.up||c.t==="forget"||s.upUsed||R.gold<p) return; c.up=1; R.gold-=p; s.upUsed=1; const sh=$("#v18sheet"); if(sh) sh.remove(); SFX.coin(); save(); V.show("g2shop") });
V.act("g2leave",()=>{ R.shop=null; roomDone() });

/* ---------- rương ---------- */
V.screen("g2chest",function(m){ V.title("Rương báu"); const k=R.chest||(R.chest=randRelic()); const gold=Math.round(rnd(25,40));
  m.innerHTML=`<div class="v18-wrap"><div class="v18-panel v18-chest"><div class="g2-rib"><b>Rương báu</b><span class="jp">宝箱</span></div>${k?`<p>Bùa: <b>${ic("r_"+k)} ${RELIC[k].n}</b>${rarTag(k)} — ${RELIC[k].d}</p>`:""}<p>+${gold} vàng</p><button type="button" class="v18-go" data-v18="g2chestok" data-g="${gold}">Nhận</button></div></div>`; inRoom(m,"chest") });
V.act("g2chestok",b=>{ if(R.chest) addRelic(R.chest); R.chest=null; R.gold+=+b.dataset.g||0; SFX.coin(); roomDone() });

/* ---------- sự kiện ---------- */
const EVENTS=[
  {id:"sign",n:"Biển chỉ đường cổ",d:"Một lữ khách nhờ bạn đọc tấm biển. Đọc đúng, họ cảm ơn bằng vàng.",q:3,reward:"gold"},
  {id:"shrine",n:"Đền nhỏ ven đường",d:"Thần đền ra 3 câu đố chữ. Mỗi câu đúng hồi 6 máu.",q:3,reward:"heal"},
  {id:"library",n:"Thư viện bỏ hoang",d:"Trên kệ còn một cuộn sách. Trả lời đúng 2/3 câu để nhận một lá hiếm.",q:3,reward:"card"},
  {id:"ramen",n:"Quầy ramen ven đường",d:"Bát ramen nóng giá 20 vàng: hồi 18 máu. Hoặc giúp bác đọc thực đơn (3 câu) để được ăn miễn phí."}
];
const EVN={sign:"n_sign",shrine:"n_shrine",library:"n_library",ramen:"n_ramen"};
V.screen("g2event",function(m){ V.title("Sự kiện"); if(!R.ev){ const sn=R.evs=R.evs||[], all=EVENTS.map(x=>x.id).concat(Object.keys(EV2)), nw=all.filter(x=>!sn.includes(x)&&(x!=="duel"||R.done.length>=3)); R.ev={id:pick(nw.length?nw:all),i:0,ok:0}; sn.push(R.ev.id); save() } if(EV2[R.ev.id]) return ev2Screen(m,EV2[R.ev.id]); const ev=EVENTS.find(e=>e.id===R.ev.id);
  if(R.ev.stage==="q"){ const q=R.ev.q||(R.ev.q=makeEvQ()); if(!q){ R.ev.stage="end"; return V.show("g2event") }
    m.innerHTML=`<div class="v18-wrap"><div class="v18-panel v18-rvq"><div class="v18-cardhd"><span>${esc(ev.n)}</span><span>${R.ev.i+1}/3</span></div><div class="v18-cardhd"><span>${esc(q.label)}</span></div><div class="v18-prompt">${q.prompt}</div><div class="v18-opts">${q.opts.map((o,i)=>`<button type="button" class="v18-opt" data-v18="g2evans" data-k="${i}"><span class="bub">${i+1}</span><span class="tx">${o}</span></button>`).join("")}</div><div id="g2evfb"></div></div></div>`; inRoom(m,"event",EVN[ev.id],1.15); return }
  if(R.ev.stage==="end"){ const ok=R.ev.ok; let res="";
    if(ev.reward==="gold"){ const g=ok*15; R.gold+=g; res=`Đúng ${ok}/3 · +${g} vàng` } else if(ev.reward==="heal"){ const h=Math.min(R.max-R.hp,ok*6); R.hp+=h; res=`Đúng ${ok}/3 · hồi ${h} máu` } else if(ev.reward==="card"){ if(ok>=2){ const c=mkCard(pick(rareK())); R.deck.push(c); res=`Đúng ${ok}/3 · nhận lá <b>${CARD[c.t].n}</b> mang từ <b class="jp">${esc(wordOf(c).w)}</b> (${esc(wordOf(c).vi)})` } else res=`Đúng ${ok}/3 · cuộn sách mục nát mất rồi…` } else if(ev.id==="ramen"){ if(ok>=2){ const h=Math.min(R.max-R.hp,18); R.hp+=h; res=`Đúng ${ok}/3 · được ăn miễn phí, hồi ${h} máu` } else res=`Đúng ${ok}/3 · bác chủ quán cười xoà, lần sau nhé` }
    R.ev.stage="done"; R.ev.res=res; save() }
  if(R.ev.stage==="done"){ m.innerHTML=`<div class="v18-wrap"><div class="v18-panel"><h3>${esc(ev.n)}</h3><p>${R.ev.res}</p><button type="button" class="v18-go" data-v18="g2evdone">Tiếp tục</button></div></div>`; inRoom(m,"event",EVN[ev.id],1.15); return }
  m.innerHTML=`<div class="v18-wrap"><div class="v18-panel"><h3>${esc(ev.n)}</h3><p>${esc(ev.d)}</p><div class="v18-row">${ev.id==="ramen"?`<button type="button" class="v18-go" data-v18="g2ramen" ${R.gold<20?"disabled":""}>Mua bát ramen (20 vàng)</button><button type="button" class="v18-go alt" data-v18="g2evq">Đọc thực đơn giúp bác</button>`:`<button type="button" class="v18-go" data-v18="g2evq">Thử sức</button>`}<button type="button" class="v18-btn2 ghost" data-v18="g2evdone">Đi tiếp</button></div></div></div>`; inRoom(m,"event",EVN[ev.id],1.15) });
function makeEvQ(){ const kinds=R.lv==="n3"?[["read",3],["mean",2],["part",2],["gpat",1]]:[["read",3],["mean",2],["word",2],["part",1]]; return V.makeQAny(kinds,R.lv) }
V.act("g2evq",()=>{ R.ev.stage="q"; R.ev.i=0; R.ev.ok=0; R.ev.q=null; V.show("g2event") });
V.act("g2ramen",()=>{ if(R.gold<20) return; R.gold-=20; const h=Math.min(R.max-R.hp,18); R.hp+=h; R.ev.stage="done"; R.ev.res=`Ngon tuyệt! Hồi ${h} máu.`; SFX.heal(); save(); V.show("g2event") });
V.act("g2evans",b=>{ const q=R.ev.q; if(!q||q.done) return; q.done=1; const k=+b.dataset.k, ok=k===q.ans; $$(".v18-rvq .v18-opt").forEach((el,i)=>{ el.disabled=true; if(i===q.ans) el.classList.add("right"); else if(i===k) el.classList.add("wrong") }); V.gradeQ(q,ok); if(ok){ R.ev.ok++; SFX.ok() } else { SFX.bad(); if(q.key&&!R.wrong.includes(q.key)) R.wrong.push(q.key) }
  $("#g2evfb").innerHTML=`<div class="v18-fb ${ok?"ok":"ng"}"><div class="v18-fbh">${ok?"Đúng":"Chưa đúng"}</div><div class="v18-fbi">${q.info||""}</div>${V.memoBtn(q.key)}<button type="button" class="v18-next" data-v18="g2evnext">Tiếp (Enter)</button></div>` });
V.act("g2evnext",()=>{ R.ev.i++; R.ev.q=null; if(R.ev.i>=3) R.ev.stage="end"; save(); V.show("g2event") });
V.act("g2evdone",()=>{ R.ev=null; roomDone() });

/* ---------- kết thúc lượt chơi ---------- */
function finishRun(won){ const g=M(); const fl=won?14:R.done.length+1; g.g2.best[R.lv]=Math.max(g.g2.best[R.lv]||0,fl); if(won) g.g2.wins=(g.g2.wins||0)+1;
  const G2=META(), st=R.st, dn=R.day&&G2.dai.k!==R.day; let jd=Math.round((st.f*2+(st.el||0)*3+Math.min(20,Math.floor((st.yk||0)/5))+(won?25:0))*(1+.15*(R.asc||0)))*(dn?2:1); jd=Math.max(1,jd); G2.jade+=jd; if(R.day) G2.dai={k:R.day,fl:Math.max(fl,G2.dai.k===R.day?G2.dai.fl||0:0)}; let nd=0; if(won&&!R.day&&(R.asc||0)>=(G2.asc[R.lv]||0)&&(R.asc||0)<8){ nd=(R.asc||0)+1; G2.asc[R.lv]=nd }
  const xu=Math.round((won?80:15)+R.st.f*6+R.st.ok*.4); const got=V.earn(xu,"game"); const learned=[...new Set(R.learned)].slice(0,24), wrong=[...new Set(R.wrong)].slice(0,24);
  const res={won,fl,xu:got,ok:R.st.ok,ng:R.st.ng,f:R.st.f,learned,wrong,lv:R.lv,cls:R.cls,jd,nd,dn,asc:R.asc||0,yk:st.yk||0,chn:st.ch||0,gods:Object.assign({},R.gods),day:R.day||0,min:Math.round((Date.now()-R.t0)/60000)};
  if(TU()){ res.tu=KT.tong(R.wl); res.ghi=KT.chot(R.wl); res.hoc=Object.entries(R.wl||{}).filter(([,d])=>d.t).map(e=>e[0]).slice(0,40) } g.g2.run=null; g.g2.last=res; R=null; V.dirty(); won?SFX.win():SFX.lose(); V.show("g2end") }
V.screen("g2end",function(m){ const r=M().g2.last; if(!r) return V.show("g2home"); V.title("Kết thúc lượt chơi"); const acc=r.ok+r.ng?Math.round(100*r.ok/(r.ok+r.ng)):0;
  const info=k=>{ if(String(k).startsWith("g:")){ const g=safe(()=>KX.G[+k.slice(2)],null); return g?`<b class="jp">${esc(g.t)}</b> · ${esc(g.vi)}`:"" } const w=WM[k]||{w:k,vi:""}; return `<b class="jp">${esc(w.w)}</b>${w.r&&w.r!==w.w?`（${esc(w.r)}）`:""} · ${esc(w.vi)}` };
  m.innerHTML=`<div class="g2x room end"><div class="g2-cv" id="g2cv"></div><div class="g2-ov"><div class="g2-pn"><div class="v18-wrap"><div class="v18-end ${r.won?"win":"lose"}"><div class="v18-endh jp">${r.won?"制覇":"敗北"}</div><h3>${r.won?`Chinh phục Tháp Bài ${LV[r.lv].n}!`:`Dừng ở tầng ${r.fl} · ${LV[r.lv].n}`}</h3>
  <div class="v18-endst"><div><b>${r.f}</b><small>trận thắng</small></div><div><b>${acc}%</b><small>lá đúng</small></div><div><b>${r.min}′</b><small>thời gian</small></div><div><b>+${r.xu}</b><small>xu của sổ</small></div>${r.jd?`<div class="jd"><b>${ic("u_jade")}+${r.jd}</b><small>ngọc${r.dn?" (gấp đôi)":""}</small></div><div><b>${r.yk}</b><small>役 đã ghép</small></div><div><b>${r.chn||0}</b><small>nối từ dài nhất</small></div>`:""}</div>${r.nd?`<p class="g2-nd">Mở được <b class="jp">${r.nd}段</b> cho ${LV[r.lv].n}: ${DAN[r.nd]}</p>`:""}${r.jd&&Object.keys(LAB).some(k=>LAB[k].c[ul(k)]<=META().jade)?`<button type="button" class="v18-btn2" data-v18="g2lab">${ic("u_book")}Thư phòng: đủ ngọc để mở khoá</button>`:""}
  ${r.tu?`<div class="k8-tw big"><span>Gặp <b>${r.tu.n}</b> từ · trả lời <b>${r.tu.hoi}</b> câu · thuộc <b>${r.tu.t}</b> từ trong lượt này</span></div>${r.hoc&&r.hoc.length?`<div class="v18-wr"><b>Đã thuộc (${r.hoc.length})</b>${r.hoc.map(k=>`<div class="v18-wri">${info(k)}</div>`).join("")}</div>`:""}`:""}
  ${r.learned.length&&!r.tu?`<div class="v18-wr"><b>Từ mới đã nhặt (${r.learned.length})</b>${r.learned.map(k=>`<div class="v18-wri">${info(k)}${V.memoBtn(k)}</div>`).join("")}</div>`:""}
  ${r.wrong.length?`<div class="v18-wr"><b>Từ đã trả lời sai (${r.wrong.length})</b>${r.wrong.map(k=>`<div class="v18-wri">${info(k)}${V.memoBtn(k)}</div>`).join("")}<button type="button" class="v18-btn2" data-v18="g2toreview">Đưa từ sai vào ôn tập của sổ</button></div>`:""}
  <div class="v18-endbtn"><button type="button" class="v18-go" data-v18="g2again" data-k="${r.lv}">Chơi lượt mới</button><button type="button" class="v18-go ghost" data-v18="g2homeb">Về sảnh Tháp Bài</button></div></div></div></div></div></div>`; { const R0=R; R={lv:r.lv,cls:r.cls||M().g2.cls||"knight",hp:1,max:1,relics:[],pots:[],done:[]}; roomScene(r.won?"boss":"fight",null,1,r.won?"win":"lose"); setTimeout(()=>{ if(V.UI.scr==="g2end"||!R||!R.map) R=R0 },0) } });
V.act("g2toreview",b=>{ const r=M().g2.last; const n=V.addToReview(r&&r.wrong||[]); b.disabled=true; b.textContent=n?`Đã thêm ${n} từ vào ôn tập`:"Các từ này đã có trong ôn tập" });
V.act("g2again",b=>{ M().g2.last=null; V.show("g2home") });
V.act("g2homeb",()=>{ M().g2.last=null; V.show("g2home") });
["g2rest","g2tr","g2rv","g2shop","g2chest","g2event","g2reward","g2god","g2fight"].forEach(s=>V.screen(s+"Back",()=>{ if(s==="g2fight"&&F&&F.live&&!confirm("Rời trận? Khi quay lại, trận này bắt đầu lại từ đầu.")) return; F=null; V.show("g2map") }));
V.screen("g2trBack",()=>{ const z=R&&R.tr; if(z&&z.st===2) return trX(); if(R) R.tr=null; V.show("g2map") });
V.screen("g2giftBack",()=>{ R=null; V.show("hub") });
V.screen("g2endBack",()=>V.show("g2home"));
V.screen("g2homeBack",()=>V.show("hub"));

/* ---------- bàn phím ---------- */
V.onKey=function(e){ const s=V.UI.scr; const n=+e.key;
  if(s==="g2fight"&&F){ if(F.q&&!F.q.done){ const Q=F.q; if(Q.q.tl){ if(e.key==="Backspace"){ e.preventDefault(); if(Q.tl.length){ Q.tl.pop(); tileUp() } return true } if(n>=1&&n<=9&&n<=Q.q.tl.length){ e.preventDefault(); tile(n-1); return true } if(e.key==="0"&&Q.q.tl.length>=10){ tile(9); return true } return true } if(n>=1&&n<=Q.q.opts.length){ e.preventDefault(); if(Q.pr) doXong(n-1); else g2answer(n-1); return true } if((e.key==="c"||e.key==="C"||e.key==="0")&&!Q.q.bet){ const b=$("#g2quiz .g2-betb"); if(b){ e.preventDefault(); b.click() } return true } } if(F.q&&F.q.mt&&(e.key==="Enter"||e.key===" ")){ e.preventDefault(); const b=$("#g2quiz .k8-big"); if(b) b.click(); return true } if(F.q) return true; if(F.lock) return true;
    if(e.key==="e"||e.key==="E"){ e.preventDefault(); endTurn(); return true } if(n>=1&&n<=9){ const id=F.hand[n-1]; const c=id&&cardById(id); if(c){ e.preventDefault(); if(cost(c)>F.en){ V.fx.banner("Không đủ năng lượng","sm"); return true } if(!(F.H&&F.H.stick(id))) play(c) } return true } if(e.key==="Escape"&&F.H){ F.H.cancel(); return true } }
  if((s==="g2rv"||s==="g2tr"||s==="g2event"||s==="g2god"||s==="g2shop")&&(e.key==="Enter"||e.key===" ")){ const b=$("#v18 .v18-next"); if(b){ e.preventDefault(); b.click(); return true } }
  if((s==="g2rv"||s==="g2tr"||s==="g2event"||s==="g2god"||s==="g2shop")&&n>=1&&n<=4){ const b=$$("#v18 .v18-opt")[n-1]; if(b&&!b.disabled){ e.preventDefault(); b.click(); return true } }
  return false };
})();
