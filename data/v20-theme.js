/* Sổ luyện N3 — v20: Chủ đề theo mùa và ngày lễ Việt Nam
   · Tự đổi theo ngày: Tết Nguyên Đán, Ông Công Ông Táo, Rằm tháng Giêng, Giỗ Tổ Hùng Vương, Tết Đoan Ngọ, Vu Lan, Trung thu
     (tính theo âm lịch Việt Nam, múi giờ +7) và các ngày dương lịch: 1/1, 14/2, 8/3, 30/4–1/5, 1/6, 2/9, 20/10, Halloween, 20/11, Giáng sinh.
     Ngày thường thì theo mùa: xuân, hạ, thu, đông.
   · Mỗi chủ đề có màu chủ đạo, linh vật (linh thú mặc trang phục), đồ vật, hiệu ứng rơi, lời chúc và bộ từ tiếng Nhật cùng chủ đề.
   · Cài đặt: tự động / chọn tay / tắt; bật tắt hiệu ứng rơi. */
(function(){
"use strict";
const $=(s,r)=>(r||document).querySelector(s);
const safe=(f,d)=>{ try{ const v=f(); return v==null?d:v }catch(e){ return d } };
const H=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ================= âm lịch Việt Nam (thuật toán Hồ Ngọc Đức) ================= */
const INT=Math.floor, PI=Math.PI;
function jdFromDate(dd,mm,yy){ const a=INT((14-mm)/12), y=yy+4800-a, m=mm+12*a-3; let jd=dd+INT((153*m+2)/5)+365*y+INT(y/4)-INT(y/100)+INT(y/400)-32045; if(jd<2299161) jd=dd+INT((153*m+2)/5)+365*y+INT(y/4)-32083; return jd }
function NewMoon(k){ const T=k/1236.85, T2=T*T, T3=T2*T, dr=PI/180; let Jd1=2415020.75933+29.53058868*k+0.0001178*T2-0.000000155*T3; Jd1+=0.00033*Math.sin((166.56+132.87*T-0.009173*T2)*dr);
  const M=359.2242+29.10535608*k-0.0000333*T2-0.00000347*T3, Mpr=306.0253+385.81691806*k+0.0107306*T2+0.00001236*T3, F=21.2964+390.67050646*k-0.0016528*T2-0.00000239*T3;
  let C1=(0.1734-0.000393*T)*Math.sin(M*dr)+0.0021*Math.sin(2*dr*M); C1=C1-0.4068*Math.sin(Mpr*dr)+0.0161*Math.sin(dr*2*Mpr); C1-=0.0004*Math.sin(dr*3*Mpr); C1=C1+0.0104*Math.sin(dr*2*F)-0.0051*Math.sin(dr*(M+Mpr));
  C1=C1-0.0074*Math.sin(dr*(M-Mpr))+0.0004*Math.sin(dr*(2*F+M)); C1=C1-0.0004*Math.sin(dr*(2*F-M))-0.0006*Math.sin(dr*(2*F+Mpr)); C1=C1+0.0010*Math.sin(dr*(2*F-Mpr))+0.0005*Math.sin(dr*(2*Mpr+M));
  const dt=T<-11?0.001+0.000839*T+0.0002261*T2-0.00000845*T3-0.000000081*T*T3:-0.000278+0.000265*T+0.000262*T2; return Jd1+C1-dt }
function SunLongitude(jdn){ const T=(jdn-2451545.0)/36525, T2=T*T, dr=PI/180; const M=357.52910+35999.05030*T-0.0001559*T2-0.00000048*T*T2, L0=280.46645+36000.76983*T+0.0003032*T2;
  let DL=(1.914600-0.004817*T-0.000014*T2)*Math.sin(dr*M); DL=DL+(0.019993-0.000101*T)*Math.sin(dr*2*M)+0.000290*Math.sin(dr*3*M); let L=(L0+DL)*dr; L-=PI*2*INT(L/(PI*2)); return L }
const sunLong=(d,tz)=>INT(SunLongitude(d-0.5-tz/24)/PI*6), newMoonDay=(k,tz)=>INT(NewMoon(k)+0.5+tz/24);
function month11(yy,tz){ const off=jdFromDate(31,12,yy)-2415021, k=INT(off/29.530588853); let nm=newMoonDay(k,tz); if(sunLong(nm,tz)>=9) nm=newMoonDay(k-1,tz); return nm }
function leapOff(a11,tz){ const k=INT((a11-2415021.076998695)/29.530588853+0.5); let last=0, i=1, arc=sunLong(newMoonDay(k+i,tz),tz); do{ last=arc; i++; arc=sunLong(newMoonDay(k+i,tz),tz) }while(arc!==last&&i<14); return i-1 }
function lunar(dd,mm,yy,tz){ tz=tz==null?7:tz; const dn=jdFromDate(dd,mm,yy), k=INT((dn-2415021.076998695)/29.530588853); let ms=newMoonDay(k+1,tz); if(ms>dn) ms=newMoonDay(k,tz);
  let a11=month11(yy,tz), b11=a11, ly; if(a11>=ms){ ly=yy; a11=month11(yy-1,tz) } else { ly=yy+1; b11=month11(yy+1,tz) }
  const ld=dn-ms+1, diff=INT((ms-a11)/29); let leap=0, lm=diff+11; if(b11-a11>365){ const lo=leapOff(a11,tz); if(diff>=lo){ lm=diff+10; if(diff===lo) leap=1 } }
  if(lm>12) lm-=12; if(lm>=11&&diff<4) ly-=1; return {d:ld,m:lm,y:ly,leap} }

/* ================= các chủ đề ================= */
/* col: [màu chính sáng, màu phụ, màu chính khi nền tối] · sp: linh thú làm linh vật · hat: trang phục · prop: đồ vật cầm theo · fall: hiệu ứng rơi */
const TH={
  xuan:{n:"Mùa xuân",jp:"春",r:"はる",col:["#C2255C","#FFDEEB","#F783AC"],sp:"futaba",hat:"flower",prop:"🌸",fall:["🌸","🌸","🌼"],msg:"Mùa hoa anh đào. Người Nhật đi 花見（はなみ）ngắm hoa dưới gốc cây.",w:[["春","はる","mùa xuân"],["桜","さくら","hoa anh đào"],["花見","はなみ","ngắm hoa"],["暖かい","あたたかい","ấm áp"],["新学期","しんがっき","học kỳ mới"],["咲く","さく","(hoa) nở"]]},
  ha:{n:"Mùa hè",jp:"夏",r:"なつ",col:["#E8590C","#FFF4E6","#FFA94D"],sp:"shizuku",hat:"straw",prop:"🍉",fall:["☀️","🍉","🌻"],msg:"Mùa hè ở Nhật có lễ hội 夏祭り（なつまつり）và pháo hoa trên sông.",w:[["夏","なつ","mùa hè"],["暑い","あつい","nóng"],["海","うみ","biển"],["夏休み","なつやすみ","nghỉ hè"],["西瓜","すいか","dưa hấu"],["汗","あせ","mồ hôi"]]},
  thu:{n:"Mùa thu",jp:"秋",r:"あき",col:["#D9480F","#FFF0E0","#FF922B"],sp:"hinoko",hat:"leaf",prop:"🍁",fall:["🍁","🍂","🍁"],msg:"Mùa lá đỏ 紅葉（こうよう）. Mùa thu cũng là “mùa đọc sách” 読書の秋.",w:[["秋","あき","mùa thu"],["紅葉","こうよう","lá đỏ mùa thu"],["涼しい","すずしい","mát mẻ"],["読書","どくしょ","đọc sách"],["落ち葉","おちば","lá rụng"],["栗","くり","hạt dẻ"]]},
  dong:{n:"Mùa đông",jp:"冬",r:"ふゆ",col:["#1971C2","#E7F5FF","#74C0FC"],sp:"pachi",hat:"beanie",prop:"☕",fall:["❄️","❄️","⛄"],msg:"Mùa đông người Nhật ngồi こたつ ăn quýt cho ấm.",w:[["冬","ふゆ","mùa đông"],["雪","ゆき","tuyết"],["寒い","さむい","lạnh"],["こたつ","こたつ","bàn sưởi"],["温かい","あたたかい","ấm (đồ vật)"],["鍋","なべ","lẩu, nồi"]]},
  tet:{n:"Tết Nguyên Đán",jp:"お正月",r:"おしょうがつ",col:["#C92A2A","#FFF3BF","#FF8787"],sp:"futaba",hat:"khan",prop:"🧧",fall:["🌸","🌼","🧧","✨"],msg:"Chúc mừng năm mới! 明けましておめでとうございます！ Linh thú hoang mang lì xì: +50% xu ở Rừng Linh thú.",bonus:1.5,w:[["お正月","おしょうがつ","Tết"],["お年玉","おとしだま","tiền lì xì"],["新年","しんねん","năm mới"],["餅","もち","bánh nếp, bánh dày"],["家族","かぞく","gia đình"],["明けましておめでとう","あけましておめでとう","chúc mừng năm mới"]]},
  ongtao:{n:"Ông Công Ông Táo",jp:"台所の神様",r:"だいどころのかみさま",col:["#C92A2A","#FFF5F5","#FF8787"],sp:"shizuku",hat:"khan",prop:"🐟",fall:["🐟","✨"],msg:"Tiễn Táo Quân về trời bằng cá chép 鯉（こい）. Dọn dẹp nhà cửa đón Tết: 大掃除（おおそうじ）.",w:[["台所","だいどころ","nhà bếp"],["神様","かみさま","thần"],["鯉","こい","cá chép"],["大掃除","おおそうじ","tổng vệ sinh"],["準備","じゅんび","chuẩn bị"]]},
  ramgieng:{n:"Rằm tháng Giêng",jp:"元宵",r:"げんしょう",col:["#E67700","#FFF9DB","#FFD43B"],sp:"komainu",hat:"khan",prop:"🏮",fall:["🏮","✨"],msg:"Rằm đầu năm: đi chùa cầu an, ngắm trăng tròn 満月（まんげつ）.",w:[["満月","まんげつ","trăng tròn"],["お寺","おてら","chùa"],["願い","ねがい","điều ước"],["祈る","いのる","cầu nguyện"],["平和","へいわ","hòa bình"]]},
  hungvuong:{n:"Giỗ Tổ Hùng Vương",jp:"祖先の日",r:"そせんのひ",col:["#C92A2A","#FFF3BF","#FF8787"],sp:"donguri",hat:"crown",prop:"bc",fall:["🌾","✨"],msg:"“Uống nước nhớ nguồn”. Bánh chưng bánh dày nhớ công Lang Liêu.",w:[["祖先","そせん","tổ tiên"],["歴史","れきし","lịch sử"],["王","おう","vua"],["伝説","でんせつ","truyền thuyết"],["記念","きねん","kỷ niệm"]]},
  doanngo:{n:"Tết Đoan Ngọ",jp:"端午",r:"たんご",col:["#2B8A3E","#EBFBEE","#69DB7C"],sp:"hinoko",hat:"kabuto",prop:"🎏",fall:["🎏","🍃"],msg:"Mùng 5 tháng 5: ở Nhật là ngày bé trai, treo cá chép giấy こいのぼり.",w:[["端午の節句","たんごのせっく","Tết Đoan Ngọ"],["鯉のぼり","こいのぼり","cờ cá chép"],["健康","けんこう","sức khỏe"],["虫","むし","sâu bọ"],["兜","かぶと","mũ giáp"]]},
  vulan:{n:"Lễ Vu Lan",jp:"お盆",r:"おぼん",col:["#A61E4D","#FFF0F6","#F783AC"],sp:"yume",hat:"rose",prop:"🌹",fall:["🌹","✨"],msg:"Mùa báo hiếu. Nhật Bản cũng có お盆 để tưởng nhớ tổ tiên vào tháng Tám.",w:[["お盆","おぼん","lễ Obon"],["親","おや","cha mẹ"],["感謝","かんしゃ","biết ơn"],["先祖","せんぞ","tổ tiên"],["思い出","おもいで","kỷ niệm"]]},
  trungthu:{n:"Tết Trung thu",jp:"お月見",r:"おつきみ",col:["#E67700","#FFF9DB","#FFD43B"],sp:"komainu",hat:"bunny",prop:"star",fall:["⭐","🏮","🌕"],msg:"Rước đèn ông sao, phá cỗ, ngắm trăng. Người Nhật ăn 月見団子 khi ngắm trăng.",w:[["月見","つきみ","ngắm trăng"],["満月","まんげつ","trăng tròn"],["団子","だんご","bánh trôi viên"],["提灯","ちょうちん","đèn lồng"],["兎","うさぎ","con thỏ"],["月","つき","mặt trăng"]]},
  duonglich:{n:"Tết Dương lịch",jp:"新年",r:"しんねん",col:["#5F3DC4","#F3F0FF","#B197FC"],sp:"pachi",hat:"party",prop:"🎉",fall:["🎊","✨","🎉"],msg:"Năm mới, mục tiêu mới: 今年の目標は何ですか？",w:[["新年","しんねん","năm mới"],["今年","ことし","năm nay"],["目標","もくひょう","mục tiêu"],["始める","はじめる","bắt đầu"],["頑張る","がんばる","cố gắng"]]},
  valentine:{n:"Lễ Tình nhân",jp:"バレンタイン",r:"ばれんたいん",col:["#D6336C","#FFF0F6","#F783AC"],sp:"koneko",hat:"heart",prop:"🍫",fall:["❤️","💕"],msg:"Ở Nhật, ngày 14/2 con gái tặng sô-cô-la; 14/3 là ngày đáp lễ ホワイトデー.",w:[["好き","すき","thích"],["気持ち","きもち","tình cảm"],["恋人","こいびと","người yêu"],["告白","こくはく","tỏ tình"],["チョコレート","チョコレート","sô-cô-la"]]},
  phunu83:{n:"Quốc tế Phụ nữ 8/3",jp:"国際女性デー",r:"こくさいじょせいデー",col:["#C2255C","#FFF0F6","#F783AC"],sp:"tsubomi",hat:"flower",prop:"💐",fall:["🌷","💐","🌸"],msg:"Tặng hoa và lời cảm ơn đến mẹ, chị em và cô giáo.",w:[["花束","はなたば","bó hoa"],["感謝","かんしゃ","biết ơn"],["母","はは","mẹ"],["女性","じょせい","phụ nữ"],["贈る","おくる","tặng"]]},
  thongnhat:{n:"Thống nhất 30/4 · Lao động 1/5",jp:"連休",r:"れんきゅう",col:["#C92A2A","#FFF5F5","#FF8787"],sp:"soyo",hat:"band",prop:"flag",fall:["⭐","🎈"],msg:"Kỳ nghỉ dài. Ở Nhật cũng có tuần lễ vàng ゴールデンウィーク đầu tháng 5.",w:[["連休","れんきゅう","kỳ nghỉ dài"],["平和","へいわ","hòa bình"],["休み","やすみ","ngày nghỉ"],["旅行","りょこう","du lịch"],["労働","ろうどう","lao động"]]},
  thieunhi:{n:"Quốc tế Thiếu nhi 1/6",jp:"子どもの日",r:"こどものひ",col:["#1C7ED6","#E7F5FF","#74C0FC"],sp:"soyo",hat:"propeller",prop:"🎈",fall:["🎈","🍬","⭐"],msg:"Ngày của các bạn nhỏ: chơi thật vui! (Ở Nhật, ngày trẻ em là 5/5.)",w:[["子ども","こども","trẻ em"],["遊ぶ","あそぶ","chơi"],["風船","ふうせん","bóng bay"],["おもちゃ","おもちゃ","đồ chơi"],["夢","ゆめ","ước mơ"]]},
  quockhanh:{n:"Quốc khánh 2/9",jp:"独立記念日",r:"どくりつきねんび",col:["#C92A2A","#FFF5F5","#FF8787"],sp:"komainu",hat:"band",prop:"flag",fall:["⭐","🎆"],msg:"Mừng ngày Quốc khánh nước Cộng hòa Xã hội Chủ nghĩa Việt Nam.",w:[["独立","どくりつ","độc lập"],["国","くに","đất nước"],["旗","はた","lá cờ"],["祝日","しゅくじつ","ngày lễ"],["自由","じゆう","tự do"]]},
  phunuvn:{n:"Phụ nữ Việt Nam 20/10",jp:"女性の日",r:"じょせいのひ",col:["#C2255C","#FFF0F6","#F783AC"],sp:"tsubomi",hat:"flower",prop:"💐",fall:["🌹","🌷"],msg:"Gửi lời yêu thương đến những người phụ nữ bạn quý.",w:[["花","はな","hoa"],["きれい","きれい","đẹp"],["贈り物","おくりもの","quà tặng"],["感謝","かんしゃ","biết ơn"],["優しい","やさしい","dịu dàng"]]},
  halloween:{n:"Halloween",jp:"ハロウィン",r:"はろうぃん",col:["#E8590C","#FFF4E6","#FFA94D"],sp:"koneko",hat:"witch",prop:"🎃",fall:["🎃","🦇","🍬"],msg:"トリック・オア・トリート！ Linh thú bóng đêm xuất hiện nhiều hơn.",w:[["お化け","おばけ","con ma"],["かぼちゃ","かぼちゃ","bí ngô"],["怖い","こわい","đáng sợ"],["お菓子","おかし","bánh kẹo"],["仮装","かそう","hóa trang"]]},
  nhagiao:{n:"Nhà giáo Việt Nam 20/11",jp:"教師の日",r:"きょうしのひ",col:["#2B8A3E","#EBFBEE","#69DB7C"],sp:"futaba",hat:"grad",prop:"💐",fall:["💐","📚","✨"],msg:"Tri ân thầy cô. 先生、いつもありがとうございます！",w:[["先生","せんせい","thầy cô"],["授業","じゅぎょう","giờ học"],["教える","おしえる","dạy"],["感謝","かんしゃ","biết ơn"],["学校","がっこう","trường học"]]},
  whiteday:{n:"White Day 14/3",jp:"ホワイトデー",r:"ほわいとでー",col:["#4C6EF5","#EDF2FF","#91A7FF"],sp:"komainu",hat:"heart",prop:"🍬",fall:["🤍","🍬","✨"],msg:"Một tháng sau Valentine, con trai Nhật đáp lễ bằng kẹo trắng お返し（おかえし）.",w:[["お返し","おかえし","quà đáp lễ"],["飴","あめ","kẹo"],["白い","しろい","trắng"],["気持ち","きもち","tình cảm"],["喜ぶ","よろこぶ","vui mừng"]]},
  hinamatsuri:{n:"Lễ hội búp bê (Nhật) 3/3",jp:"ひな祭り",r:"ひなまつり",col:["#E64980","#FFF0F6","#F783AC"],sp:"tsubomi",hat:"flower",prop:"🎎",fall:["🌸","🎎"],msg:"Ở Nhật, ngày 3/3 là ngày bé gái: bày búp bê ひな人形 và hoa đào.",w:[["人形","にんぎょう","búp bê"],["桃","もも","hoa đào, quả đào"],["女の子","おんなのこ","bé gái"],["飾る","かざる","trang trí"],["祝う","いわう","chúc mừng"]]},
  setsubun:{n:"Tiết phân (Nhật) 3/2",jp:"節分",r:"せつぶん",col:["#C92A2A","#FFF5F5","#FF8787"],sp:"donguri",hat:"kabuto",prop:"👹",fall:["🫘","✨"],msg:"Ném đậu đuổi quỷ: 鬼は外！福は内！ (Quỷ ra ngoài, phúc vào nhà!)",w:[["鬼","おに","quỷ"],["豆","まめ","đậu"],["福","ふく","phúc"],["投げる","なげる","ném"],["外","そと","bên ngoài"]]},
  aprilfool:{n:"Cá tháng Tư",jp:"エイプリルフール",r:"えいぷりるふーる",col:["#2F9E44","#EBFBEE","#69DB7C"],sp:"kasa",hat:"party",prop:"🐟",fall:["🐟","😜"],msg:"Ngày nói đùa. 嘘（うそ）= lời nói dối, 冗談（じょうだん）= nói đùa.",w:[["嘘","うそ","lời nói dối"],["冗談","じょうだん","nói đùa"],["驚く","おどろく","ngạc nhiên"],["笑う","わらう","cười"],["信じる","しんじる","tin"]]},
  kodomo:{n:"Ngày trẻ em (Nhật) 5/5",jp:"こどもの日",r:"こどものひ",col:["#1C7ED6","#E7F5FF","#74C0FC"],sp:"hinoko",hat:"kabuto",prop:"🎏",fall:["🎏","🍃"],msg:"Ở Nhật, ngày 5/5 treo cờ cá chép こいのぼり mong trẻ em khỏe mạnh.",w:[["鯉のぼり","こいのぼり","cờ cá chép"],["子ども","こども","trẻ em"],["元気","げんき","khỏe khoắn"],["成長","せいちょう","lớn lên"],["空","そら","bầu trời"]]},
  me:{n:"Ngày của Mẹ",jp:"母の日",r:"ははのひ",col:["#D6336C","#FFF0F6","#F783AC"],sp:"futaba",hat:"flower",prop:"💐",fall:["🌸","💐"],msg:"Chủ nhật thứ hai của tháng Năm. Ở Nhật, người ta tặng mẹ hoa cẩm chướng カーネーション.",w:[["母","はは","mẹ (mình)"],["お母さん","おかあさん","mẹ"],["感謝","かんしゃ","biết ơn"],["花","はな","hoa"],["手紙","てがみ","lá thư"]]},
  cha:{n:"Ngày của Cha",jp:"父の日",r:"ちちのひ",col:["#1971C2","#E7F5FF","#74C0FC"],sp:"donguri",hat:"straw",prop:"👔",fall:["⭐","💙"],msg:"Chủ nhật thứ ba của tháng Sáu. Gửi bố một lời cảm ơn bằng tiếng Nhật: お父さん、ありがとう！",w:[["父","ちち","bố (mình)"],["お父さん","おとうさん","bố"],["ありがとう","ありがとう","cảm ơn"],["仕事","しごと","công việc"],["家族","かぞく","gia đình"]]},
  tanabata:{n:"Thất tịch (Tanabata) 7/7",jp:"七夕",r:"たなばた",col:["#3B5BDB","#EDF2FF","#91A7FF"],sp:"yume",hat:"party",prop:"🎋",fall:["⭐","✨","🎋"],msg:"Viết điều ước lên giấy 短冊（たんざく）và treo lên cành tre. Bạn ước gì cho kỳ thi N3?",w:[["七夕","たなばた","Thất tịch"],["願い","ねがい","điều ước"],["短冊","たんざく","giấy ước"],["笹","ささ","cành tre"],["天の川","あまのがわ","dải Ngân Hà"]]},
  giangsinh:{n:"Giáng sinh",jp:"クリスマス",r:"くりすます",col:["#C92A2A","#EBFBEE","#FF8787"],sp:"pachi",hat:"santa",prop:"🎁",fall:["❄️","🎄","✨"],msg:"メリークリスマス！ Ở Nhật, đêm Giáng sinh hay ăn bánh kem dâu.",w:[["プレゼント","プレゼント","quà"],["雪","ゆき","tuyết"],["ケーキ","ケーキ","bánh kem"],["星","ほし","ngôi sao"],["冬休み","ふゆやすみ","nghỉ đông"]]}};

/* chọn chủ đề cho một ngày */
function pick(d){ d=d||new Date(); const D=d.getDate(), Mo=d.getMonth()+1, Y=d.getFullYear(); const L=lunar(D,Mo,Y,7); const md=Mo*100+D;
  const lun=(m,a,b)=>!L.leap&&L.m===m&&L.d>=a&&L.d<=b;
  if(lun(12,23,23)) return ["ongtao",L];
  if(lun(12,25,30)||lun(1,1,7)) return ["tet",L];
  if(lun(1,14,15)) return ["ramgieng",L];
  if(lun(3,9,10)) return ["hungvuong",L];
  if(lun(5,4,5)) return ["doanngo",L];
  if(lun(7,12,15)) return ["vulan",L];
  if(lun(8,8,15)) return ["trungthu",L];
  if(md>=1231||md<=101) return ["duonglich",L];
  const nthSun=(mo,n)=>{ const f=new Date(Y,mo-1,1).getDay(); return 1+((7-f)%7)+7*(n-1) };
  if(md===203) return ["setsubun",L];
  if(md>=210&&md<=214) return ["valentine",L];
  if(md>=301&&md<=303) return ["hinamatsuri",L];
  if(md>=307&&md<=308) return ["phunu83",L];
  if(md===314) return ["whiteday",L];
  if(md===401) return ["aprilfool",L];
  if(md>=428&&md<=501) return ["thongnhat",L];
  if(md>=504&&md<=505) return ["kodomo",L];
  if(Mo===5&&D>=nthSun(5,2)-1&&D<=nthSun(5,2)) return ["me",L];
  if(md>=531&&md<=601) return ["thieunhi",L];
  if(Mo===6&&D>=nthSun(6,3)-1&&D<=nthSun(6,3)) return ["cha",L];
  if(md>=705&&md<=707) return ["tanabata",L];
  if(md>=901&&md<=902) return ["quockhanh",L];
  if(md>=1018&&md<=1020) return ["phunuvn",L];
  if(md>=1025&&md<=1031) return ["halloween",L];
  if(md>=1118&&md<=1120) return ["nhagiao",L];
  if(md>=1218&&md<=1226) return ["giangsinh",L];
  return [Mo>=2&&Mo<=4?"xuan":Mo>=5&&Mo<=7?"ha":Mo>=8&&Mo<=10?"thu":"dong",L] }

/* ================= cài đặt (đồng bộ) ================= */
function opt(){ let m=S.m20; if(!m||typeof m!=="object") m=S.m20={}; if(!m.th||typeof m.th!=="object") m.th={mode:"auto",fx:1}; return m.th }
function cur(){ const o=opt(); if(o.mode==="off") return null; const [k,L]=pick(); const key=o.mode!=="auto"&&TH[o.mode]?o.mode:k; return Object.assign({k:key,L},TH[key]) }

/* ================= linh vật mặc trang phục ================= */
const HAT={
  khan:`<path d="M28,42C28,30 72,30 72,42C66,38 34,38 28,42Z" fill="#c92a2a" stroke="#7a1414" stroke-width="1.8"/><path d="M30,40C40,36 60,36 70,40" stroke="#ffd43b" stroke-width="2.2" fill="none"/><path d="M31,37.5C41,33.5 59,33.5 69,37.5" stroke="#ffd43b" stroke-width="1.4" fill="none" opacity=".8"/>`,
  santa:`<path d="M30,42C32,22 54,14 74,26C66,26 64,30 66,38Z" fill="#e03131" stroke="#8a1c1c" stroke-width="1.8"/><circle cx="74" cy="26" r="5" fill="#fff" stroke="#ccc" stroke-width="1"/><rect x="26" y="38" width="46" height="8" rx="4" fill="#fff" stroke="#ccc" stroke-width="1.2"/>`,
  witch:`<path d="M50,6L64,38L36,38Z" fill="#5f3dc4" stroke="#2b1a6e" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="50" cy="39" rx="26" ry="5" fill="#5f3dc4" stroke="#2b1a6e" stroke-width="1.8"/><rect x="38" y="31" width="24" height="5" fill="#ffa94d"/>`,
  party:`<path d="M50,8L62,38L38,38Z" fill="#7950f2" stroke="#3b1f9e" stroke-width="1.8" stroke-linejoin="round"/><path d="M44,24L56,22M41,31L59,29" stroke="#ffd43b" stroke-width="2.4"/><circle cx="50" cy="8" r="3.6" fill="#ff8787"/>`,
  beanie:`<path d="M30,42C30,26 70,26 70,42Z" fill="#4dabf7" stroke="#1c5d99" stroke-width="1.8"/><rect x="28" y="38" width="44" height="7" rx="3.5" fill="#d0ebff" stroke="#1c5d99" stroke-width="1.4"/><circle cx="50" cy="24" r="5" fill="#fff" stroke="#adb5bd" stroke-width="1"/>`,
  straw:`<ellipse cx="50" cy="40" rx="30" ry="6" fill="#f2c94c" stroke="#a87b12" stroke-width="1.8"/><path d="M36,40C36,28 64,28 64,40Z" fill="#f2c94c" stroke="#a87b12" stroke-width="1.8"/><rect x="36" y="35" width="28" height="4" fill="#e03131"/>`,
  flower:[["#ff8fab",34],["#ffd43b",42],["#ff8fab",50],["#b197fc",58],["#ffd43b",66]].map(([c,x])=>`<circle cx="${x}" cy="${38-Math.abs(x-50)*.12}" r="4.4" fill="${c}" stroke="#fff" stroke-width="1.2"/><circle cx="${x}" cy="${38-Math.abs(x-50)*.12}" r="1.4" fill="#fff"/>`).join(""),
  leaf:`<path d="M48,40C40,30 44,20 54,16C56,26 56,34 48,40Z" fill="#ff922b" stroke="#a63c06" stroke-width="1.6"/><path d="M48,40L52,22" stroke="#a63c06" stroke-width="1.1"/>`,
  crown:`<path d="M34,40L34,26L42,32L50,22L58,32L66,26L66,40Z" fill="#ffd43b" stroke="#a87b12" stroke-width="1.8" stroke-linejoin="round"/><circle cx="50" cy="34" r="2.6" fill="#e03131"/>`,
  kabuto:`<path d="M30,42C30,28 70,28 70,42Z" fill="#495057" stroke="#212529" stroke-width="1.8"/><path d="M40,30L30,14M60,30L70,14" stroke="#fcc419" stroke-width="3.2" stroke-linecap="round"/>`,
  rose:`<circle cx="66" cy="36" r="5" fill="#e64980" stroke="#a61e4d" stroke-width="1.4"/><path d="M63,35Q66,32 69,35Q66,38 63,35" fill="none" stroke="#a61e4d" stroke-width="1"/><path d="M70,40L74,44" stroke="#2b8a3e" stroke-width="2"/>`,
  bunny:`<ellipse cx="40" cy="22" rx="5" ry="13" fill="#fff" stroke="#adb5bd" stroke-width="1.6" transform="rotate(-12 40 22)"/><ellipse cx="60" cy="22" rx="5" ry="13" fill="#fff" stroke="#adb5bd" stroke-width="1.6" transform="rotate(12 60 22)"/><ellipse cx="40" cy="23" rx="2.4" ry="8" fill="#ffc9de" transform="rotate(-12 40 23)"/><ellipse cx="60" cy="23" rx="2.4" ry="8" fill="#ffc9de" transform="rotate(12 60 23)"/><rect x="32" y="34" width="36" height="5" rx="2.5" fill="#fff" stroke="#adb5bd" stroke-width="1.2"/>`,
  heart:`<path d="M50,40C42,32 36,28 40,22C44,17 50,21 50,25C50,21 56,17 60,22C64,28 58,32 50,40Z" fill="#ff6b8a" stroke="#a61e4d" stroke-width="1.6"/>`,
  band:`<rect x="28" y="38" width="44" height="7" rx="3" fill="#e03131" stroke="#8a1c1c" stroke-width="1.4"/><path d="M50,37.5L51.2,40.4L54.3,40.5L51.9,42.4L52.7,45.4L50,43.7L47.3,45.4L48.1,42.4L45.7,40.5L48.8,40.4Z" fill="#ffd43b"/>`,
  propeller:`<path d="M30,42C30,28 70,28 70,42Z" fill="#fab005" stroke="#a87b12" stroke-width="1.6"/><path d="M30,42C34,34 42,30 50,30L50,42Z" fill="#4dabf7"/><path d="M70,42C66,34 58,30 50,30L50,42Z" fill="#ff6b6b"/><rect x="49" y="20" width="2" height="10" fill="#495057"/><ellipse cx="42" cy="20" rx="9" ry="2.6" fill="#4dabf7" stroke="#1c5d99" stroke-width="1"/><ellipse cx="58" cy="20" rx="9" ry="2.6" fill="#ff6b6b" stroke="#a61e1e" stroke-width="1"/>`,
  grad:`<path d="M24,30L50,20L76,30L50,40Z" fill="#343a40" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/><path d="M36,34L36,42C42,46 58,46 64,42L64,34" fill="#343a40" stroke="#111" stroke-width="1.6"/><path d="M70,32L72,44" stroke="#fcc419" stroke-width="1.6"/><circle cx="72" cy="45" r="2" fill="#fcc419"/>`};
const PROP={flag:`<svg viewBox="0 0 40 40" class="m20-psvg"><rect x="4" y="4" width="2.6" height="34" rx="1.2" fill="#8d6e63"/><rect x="6" y="6" width="30" height="20" fill="#da251d"/><path d="M21,9L22.8,14.3L28.4,14.3L23.9,17.6L25.6,22.9L21,19.6L16.4,22.9L18.1,17.6L13.6,14.3L19.2,14.3Z" fill="#ffcd00"/></svg>`,
  star:`<svg viewBox="0 0 40 40" class="m20-psvg"><rect x="19" y="22" width="2.4" height="17" fill="#8d6e63"/><path d="M20,2L24.5,13.5L37,14L27,22L30.5,34L20,27L9.5,34L13,22L3,14L15.5,13.5Z" fill="#ff922b" stroke="#c2410c" stroke-width="1.6" stroke-linejoin="round"/><circle cx="20" cy="18" r="3" fill="#ffe066"/></svg>`,
  bc:`<svg viewBox="0 0 40 40" class="m20-psvg"><rect x="6" y="8" width="28" height="28" rx="3" fill="#5c940d" stroke="#2b5000" stroke-width="1.8"/><path d="M6,22H34M20,8V36" stroke="#e9d8a6" stroke-width="2.2"/></svg>`};
/* v27: linh vật của mọi chủ đề là Mao Mao (ảnh bạn đồng hành của bạn, data/buddy-my.js) đội mũ / cài hoa theo chủ đề.
   Khung ảnh bạn đồng hành 200×285; khung linh vật lấy phần đầu đến tay (x −40…240, y −40…240) để mũ nằm vừa trên tóc. */
const MMX="translate(50 33) scale(1) translate(-50 -42)";
const MMHAT={flower:"translate(50 31.2) scale(1.07) translate(-50 -42)",rose:"translate(50 37.5) scale(1.12) translate(-50 -42)",
  band:"translate(50 34.6) scale(1.12) translate(-50 -42)",khan:"translate(50 34.2) scale(1.1) translate(-50 -42)",grad:"translate(50 31.5) scale(1.04) translate(-50 -42)"};
function mmArt(){ const u=window.BD_MY_IMG; if(!u) return ""; return `<svg class="m20-mm" viewBox="-40 -40 280 280" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" aria-hidden="true"><g class="m20-mmb"><image href="${u}" xlink:href="${u}" x="0" y="0" width="200" height="285" preserveAspectRatio="xMidYMid meet"/></g></svg>` }
function mascot(t,big){ const mm=mmArt(); const art=mm||safe(()=>LTART.draw(t.sp,{}),""); const p=PROP[t.prop]||`<span class="m20-pem">${t.prop}</span>`;
  const hat=HAT[t.hat]||""; const hg=mm&&hat?`<g class="m20-mmh" transform="${MMHAT[t.hat]||MMX}">${hat}</g>`:hat;
  return `<div class="m20-mas${mm?" m20-ismm":""}${big?" big":""}" title="${H(t.n)}">${art}<svg class="m20-hat" viewBox="0 0 100 100" aria-hidden="true">${hg}</svg><span class="m20-prop">${p}</span></div>` }

/* ================= áp dụng màu và hiệu ứng ================= */
function applyCSS(t){ safe(()=>ambient(t)); let el=$("#m20-thcss"); if(!el){ el=document.createElement("style"); el.id="m20-thcss"; document.head.appendChild(el) }
  if(!t){ el.textContent=""; document.documentElement.removeAttribute("data-m20th"); return }
  const [c1,c2,c3]=t.col; document.documentElement.setAttribute("data-m20th",t.k);
  el.textContent=`:root{--accent:${c1};--accent-soft:${c2};--th1:${c1};--th2:${c2}}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--accent:${c3};--accent-soft:color-mix(in srgb,${c3} 18%,#171D27);--th1:${c3};--th2:color-mix(in srgb,${c3} 18%,#171D27)}}
:root[data-theme="dark"]{--accent:${c3};--accent-soft:color-mix(in srgb,${c3} 18%,#171D27);--th1:${c3};--th2:color-mix(in srgb,${c3} 18%,#171D27)}
header{box-shadow:inset 0 -3px 0 var(--th1)}` }
/* hiệu ứng rơi nằm ở lớp NỀN, sau các thẻ: chỉ thấy ở lề và khe giữa các thẻ, không bao giờ đè lên chữ */
const RED=()=>safe(()=>matchMedia("(prefers-reduced-motion: reduce)").matches,false);
function layer(){ let L=document.getElementById("m20amb"); if(!L){ L=document.createElement("div"); L.id="m20amb"; L.className="m20-amb"; L.setAttribute("aria-hidden","true"); document.body.prepend(L) } return L }
function flake(L,t,i,o){ const s=document.createElement("span"); s.textContent=t.fall[i%t.fall.length]; const slow=RED();
  const dur=(slow?16:9)+Math.random()*(slow?10:7); s.style.left=(Math.random()*100)+"%"; s.style.fontSize=(13+Math.random()*15)+"px"; s.style.animationDuration=dur+"s";
  s.style.animationDelay=(o&&o.burst?Math.random()*1.5:-Math.random()*dur)+"s"; s.style.setProperty("--dx",(Math.random()*80-40)+"px"); if(o&&o.burst){ s.className="once"; setTimeout(()=>s.remove(),(dur+2)*1000) } L.appendChild(s) }
function ambient(t){ const old=document.getElementById("m20amb"); if(!t||!opt().fx){ if(old) old.remove(); return }
  if(old&&old.dataset.k===t.k) return; const L=layer(); L.innerHTML=""; L.dataset.k=t.k; const n=RED()?10:16; for(let i=0;i<n;i++) flake(L,t,i) }
function rain(t,n){ if(!t) return; if(!opt().fx){ opt().fx=1; S.m20.t=Date.now(); safe(()=>markDirty()) } ambient(t); const L=layer(); for(let i=0;i<(n||18);i++) flake(L,t,i,{burst:1}) }
function lunarTxt(L){ return `${L.d}/${L.m}${L.leap?" nhuận":""} âm lịch` }
function banner(t){ return `<section class="sheet m20-th">${mascot(t)}<div class="m20-tht"><div class="eyebrow">Chủ đề hôm nay · ${H(t.n)} · ${lunarTxt(t.L)}</div>
  <h2><span class="jp">${H(t.jp)}</span> <small class="jp">（${H(t.r)}）</small></h2><p class="small">${H(t.msg)}</p>
  <div class="m20-thw">${t.w.map(([w,r,vi])=>`<button type="button" class="chip plain" data-m20t="say" data-w="${H(w)}" data-r="${H(r)}" title="${H(r)}"><span class="jp">${H(w)}</span> · ${H(vi)}</button>`).join("")}</div>
  <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><button type="button" class="btn ghost small" data-m20t="rain">✨ Hiệu ứng</button><button type="button" class="btn ghost small" data-m20t="set">🎨 Đổi chủ đề</button></div></div></section>` }
function settings(){ const o=opt(); const keys=Object.keys(TH); const [auto]=pick();
  const body=kxModal(`<div class="m20-thset"><div class="eyebrow">Chủ đề theo mùa & ngày lễ</div><h2>Chọn chủ đề</h2>
    <p class="small muted">Tự động: sổ tự đổi màu, linh vật và bộ từ theo mùa và ngày lễ Việt Nam (hôm nay: ${H(TH[auto].n)}). Bạn cũng có thể chọn tay một chủ đề hoặc tắt hẳn.</p>
    <div class="m20-thgrid"><button type="button" data-m20t="mode" data-k="auto" aria-pressed="${o.mode==="auto"}">✨ Tự động</button><button type="button" data-m20t="mode" data-k="off" aria-pressed="${o.mode==="off"}">⛔ Tắt chủ đề</button>
    ${keys.map(k=>`<button type="button" data-m20t="mode" data-k="${k}" aria-pressed="${o.mode===k}" style="--c:${TH[k].col[0]}">${mascot(Object.assign({k},TH[k]))}<span>${H(TH[k].n)}</span></button>`).join("")}</div>
    <label class="row" style="gap:8px;margin-top:10px"><input type="checkbox" data-m20t="fx" ${o.fx?"checked":""}> Hiệu ứng rơi nhẹ ở nền (hoa, lá, tuyết…). Chỉ bay ở lề và khe giữa các thẻ, không che chữ.</label>
    <div class="row" style="margin-top:10px"><button type="button" class="btn small" data-kxclose>Xong</button></div></div>`,"m20-dlg") }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-m20t]"); if(!b) return; const a=b.dataset.m20t;
  if(a==="say"){ safe(()=>V18.say(b.dataset.w)); return }
  if(a==="rain"){ rain(cur(),24); return }
  if(a==="set"){ settings(); return }
  if(a==="mode"){ opt().mode=b.dataset.k; S.m20.t=Date.now(); safe(()=>markDirty()); refresh(); settings(); const t=cur(); if(t&&opt().fx) rain(t,12); return } });
document.addEventListener("change",e=>{ const b=e.target; if(b&&b.dataset&&b.dataset.m20t==="fx"){ opt().fx=b.checked?1:0; S.m20.t=Date.now(); safe(()=>markDirty()); safe(()=>ambient(cur())) } });
function refresh(){ const t=cur(); applyCSS(t); safe(()=>{ const old=$("#main .m20-th"); if(old) old.remove() }); safe(()=>inject()) }
function inject(){ const t=cur(); if(!t) return; if(typeof view==="undefined"||view!=="today") return; const m=$("#main"); if(!m||$(".m20-th",m)) return;
  const tmp=document.createElement("div"); tmp.innerHTML=banner(t); const el=tmp.firstElementChild; const first=m.querySelector(":scope > section, :scope > .sheet"); if(first) first.after(el); else m.prepend(el);
  safe(()=>ambient(t)) }
const _r=window.render; if(typeof _r==="function") window.render=function(){ const out=_r.apply(this,arguments); safe(inject); return out };
const _ms=window.mergeState; if(typeof _ms==="function") window.mergeState=function(inc){ const r=_ms.apply(this,arguments); try{ const x=inc&&inc.m20&&inc.m20.th; if(x&&(inc.m20.t||0)>(S.m20&&S.m20.t||0)){ Object.assign(opt(),x) } safe(()=>applyCSS(cur())) }catch(e){} return r };
safe(()=>applyCSS(cur())); safe(inject);
{ const st=document.createElement("style"); st.id="m20-mmcss"; st.textContent=`.m20-ismm .m20-hat{overflow:visible}
.m20-ismm>svg{transform-origin:50% 92%;animation:m20MM 3.4s ease-in-out infinite}
@keyframes m20MM{0%,100%{transform:none}30%{transform:rotate(-2deg) translateY(-1.5%)}65%{transform:rotate(1.5deg) translateY(-.5%)}}
@media (prefers-reduced-motion:reduce){.m20-ismm>svg{animation:none}}`; document.head.appendChild(st) }
window.V20TH={cur,pick,lunar,TH,mascot,rain,bonus:()=>{ const t=cur(); return t&&t.bonus||1 }};
})();
