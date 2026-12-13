/* Sổ luyện N3 — v23: dữ liệu lõi trận đấu kiểu Pokémon cho Rừng Linh thú 言霊の森
   18 hệ + bảng khắc, 25 tính cách, đặc tính, chiêu mới (tên là từ tiếng Nhật), bộ chiêu cho hệ mới, lời thoại trận bằng kana.
   Nạp sau v20-lt-art.js và trước v20-lt.js. */
(function(){
"use strict";
const A=window.LTART; if(!A){ console.warn("[v23 data] thiếu LTART"); return }

/* ---------- 18 hệ ---------- */
Object.assign(A.TY,{ice:{k:"氷",r:"こおり",n:"Băng",c:"#4dabf7"},poison:{k:"毒",r:"どく",n:"Độc",c:"#ae3ec9"},fight:{k:"闘",r:"たたかい",n:"Đấu",c:"#e8590c"},bug:{k:"虫",r:"むし",n:"Trùng",c:"#74b816"},
  rock:{k:"岩",r:"いわ",n:"Nham",c:"#a08a5a"},ghost:{k:"霊",r:"れい",n:"Linh",c:"#7048e8"},dragon:{k:"竜",r:"りゅう",n:"Long",c:"#4c6ef5"},steel:{k:"鋼",r:"はがね",n:"Cương",c:"#868e96"},psychic:{k:"超",r:"ちょう",n:"Siêu",c:"#f06595"}});
/* hệ tấn công → [mạnh với ×2], [yếu trước ×½], [không có tác dụng ×0] — theo bảng 18 hệ của Pokémon
   (無 Thường · 草 Cỏ · 火 · 水 · 雷 Điện · 土 Đất · 風 Bay · 光 Tiên · 影 Bóng tối · 氷 · 毒 · 闘 · 虫 · 岩 · 霊 Ma · 竜 · 鋼 · 超 Siêu linh) */
A.CH={
  none:[[],["rock","steel"],["ghost"]],
  fire:[["plant","ice","bug","steel"],["fire","water","rock","dragon"],[]],
  water:[["fire","earth","rock"],["water","plant","dragon"],[]],
  elec:[["water","air"],["elec","plant","dragon"],["earth"]],
  plant:[["water","earth","rock"],["fire","plant","poison","air","bug","dragon","steel"],[]],
  ice:[["plant","earth","air","dragon"],["fire","water","ice","steel"],[]],
  fight:[["none","ice","rock","shadow","steel"],["poison","air","psychic","bug","light"],["ghost"]],
  poison:[["plant","light"],["poison","earth","rock","ghost"],["steel"]],
  earth:[["fire","elec","poison","rock","steel"],["plant","bug"],["air"]],
  air:[["plant","fight","bug"],["elec","rock","steel"],[]],
  psychic:[["fight","poison"],["psychic","steel"],["shadow"]],
  bug:[["plant","psychic","shadow"],["fire","fight","poison","air","ghost","steel","light"],[]],
  rock:[["fire","ice","air","bug"],["fight","earth","steel"],[]],
  ghost:[["psychic","ghost"],["shadow"],["none"]],
  dragon:[["dragon"],["steel"],["light"]],
  shadow:[["psychic","ghost"],["fight","shadow","light"],[]],
  steel:[["ice","rock","light"],["fire","water","elec","steel"],[]],
  light:[["fight","dragon","shadow"],["fire","poison","steel"],[]]};
A.mult=(atk,defs)=>(defs||[]).reduce((m,d)=>{ const c=A.CH[atk]; if(!c) return m; return m*((c[2]||[]).includes(d)?0:c[0].includes(d)?2:c[1].includes(d)?.5:1) },1);
A.TYPES=["none","plant","fire","water","elec","earth","air","light","shadow","ice","poison","fight","bug","rock","ghost","dragon","steel","psychic"];

/* ---------- 25 tính cách: +10% / −10% (1 Công · 2 Thủ · 3 Công ĐB · 4 Thủ ĐB · 5 Tốc) ---------- */
const NAT={}; [["ganbariya","頑張り屋","がんばりや","Chăm chỉ",0,0],["samishigari","寂しがり","さみしがり","Cô đơn",1,2],["yuukan","勇敢","ゆうかん","Dũng cảm",1,5],["ijippari","意地っ張り","いじっぱり","Bướng bỉnh",1,3],["yancha","やんちゃ","やんちゃ","Nghịch ngợm",1,4],
 ["zubutoi","図太い","ずぶとい","Lì lợm",2,1],["sunao","素直","すなお","Ngoan",0,0],["nonki","呑気","のんき","Thong thả",2,5],["wanpaku","腕白","わんぱく","Tinh nghịch",2,3],["noutenki","能天気","のうてんき","Vô tư",2,4],
 ["okubyou","臆病","おくびょう","Nhút nhát",5,1],["sekkachi2","せっかち","せっかち","Hấp tấp",5,2],["majime2","真面目","まじめ","Nghiêm túc",0,0],["youki","陽気","ようき","Vui vẻ",5,3],["mujaki","無邪気","むじゃき","Ngây thơ",5,4],
 ["hikaeme","控えめ","ひかえめ","Khiêm tốn",3,1],["ottori","おっとり","おっとり","Điềm đạm",3,2],["reisei","冷静","れいせい","Bình tĩnh",3,5],["tereya","照れ屋","てれや","Hay ngượng",0,0],["ukkariya","うっかり屋","うっかりや","Đãng trí",3,4],
 ["odayaka","穏やか","おだやか","Ôn hoà",4,1],["otonashii","大人しい","おとなしい","Hiền lành",4,2],["namaiki","生意気","なまいき","Láo",4,5],["shinchou","慎重","しんちょう","Thận trọng",4,3],["kimagure","気まぐれ","きまぐれ","Thất thường",0,0]]
 .forEach(([id,k,r,n,up,dn])=>{ NAT[id]={k,r,n,up,dn} });

/* ---------- đặc tính ---------- */
const ABIL={}; [["bocphat","底力","そこぢから","Bộc phát","Máu ≤ ⅓: chiêu cùng hệ chính mạnh ×1.5."],["dedoa","威嚇","いかく","Đe doạ","Vào trận: Công đối thủ −1."],
 ["thanlua","炎の体","ほのおのからだ","Thân lửa","Bị đánh tiếp xúc: 30% kẻ đánh bị bỏng."],["tinhdien","静電気","せいでんき","Tĩnh điện","Bị đánh tiếp xúc: 30% kẻ đánh bị tê."],
 ["gaidoc","毒の棘","どくのとげ","Gai độc","Bị đánh tiếp xúc: 30% kẻ đánh trúng độc."],["dagai","鮫肌","さめはだ","Da gai","Bị đánh tiếp xúc: kẻ đánh mất ⅛ máu."],
 ["boinhanh","素早い泳ぎ","すばやいおよぎ","Bơi nhanh","Trời mưa: Tốc ×2."],["dieplu","葉緑素","ようりょくそ","Diệp lục","Trời nắng: Tốc ×2."],["luotcat","砂かき","すなかき","Lướt cát","Bão cát: Tốc ×2."],
 ["goimua","雨降らし","あめふらし","Gọi mưa","Vào trận: trời mưa 5 lượt."],["goinang","日照り","ひでり","Gọi nắng","Vào trận: nắng gắt 5 lượt."],
 ["bayluon","浮遊","ふゆう","Bay lượn","Miễn chiêu hệ 土."],["hutnuoc","貯水","ちょすい","Hút nước","Trúng chiêu 水: không mất máu, hồi ¼."],["hutdien","蓄電","ちくでん","Hút điện","Trúng chiêu 雷: không mất máu, hồi ¼."],
 ["batlua","貰い火","もらいび","Bắt lửa","Trúng chiêu 火: không mất máu, Công ĐB +1."],["anco","草食","そうしょく","Ăn cỏ","Trúng chiêu 草: không mất máu, Công +1."],
 ["sieumay","強運","きょううん","Siêu may","Dễ chí mạng hơn (+1 bậc)."],["kythuat","手練れ","てだれ","Kỹ thuật","Chiêu sức ≤ 60 mạnh ×1.5."],["ganda","根性","こんじょう","Gan dạ","Đang có trạng thái: Công ×1.5, bỏng không làm yếu đòn."],
 ["kiendinh","頑丈","がんじょう","Kiên định","Đang đầy máu thì không bị hạ trong một đòn."],["taisinh","再生力","さいせいりょく","Tái sinh","Rút về: hồi ⅓ máu."],
 ["matngu","不眠","ふみん","Mất ngủ","Không bị ngủ."],["miendoc","免疫","めんえき","Miễn độc","Không trúng độc."],["deodai","柔軟","じゅうなん","Dẻo dai","Không bị tê."],
 ["vocung","貝殻","かいがら","Vỏ cứng","Không bị chí mạng."],["vayday","鱗","うろこ","Vảy dày","Đang đầy máu: chỉ nhận ½ sát thương."],["thichung","適応力","てきおうりょく","Thích ứng","Chiêu cùng hệ ×2 thay vì ×1.5."],
 ["tangtoc","加速","かそく","Tăng tốc","Cuối mỗi lượt: Tốc +1."],["modaay","厚い脂肪","あついしぼう","Mỡ dày","Chiêu 火 và 氷 đánh vào chỉ còn ½."],["thantrong","澄んだ体","すんだからだ","Thân trong","Đối thủ không hạ được chỉ số."],
 ["thienan","天の恵み","てんのめぐみ","Thiên ân","Tỉ lệ hiệu ứng phụ của chiêu ×2."],["hungmua","雨受け皿","あめうけざら","Hứng mưa","Trời mưa: cuối lượt hồi 1/16 máu."]]
 .forEach(([id,k,r,n,d])=>{ ABIL[id]={k,r,n,d} });
/* đặc tính tự gán theo hệ chính (mỗi con ngẫu nhiên 1 trong 2) và riêng cho vài loài */
const ABT={none:["ganda","kythuat"],plant:["bocphat","dieplu"],fire:["bocphat","thanlua"],water:["bocphat","boinhanh"],elec:["tinhdien","hutdien"],earth:["dagai","kiendinh"],air:["sieumay","tangtoc"],
  light:["thienan","matngu"],shadow:["dedoa","sieumay"],ice:["modaay","vocung"],poison:["gaidoc","miendoc"],fight:["ganda","kiendinh"],bug:["kythuat","tangtoc"],rock:["kiendinh","dagai"],
  ghost:["bayluon","thantrong"],dragon:["vayday","dedoa"],steel:["thantrong","kiendinh"],psychic:["thienan","bayluon"]};
const ABSP={ryuu:["goimua"],kirin:["thichung"],kingyo:["hutnuoc","boinhanh"],hotaru:["thienan"],tsubomi:["anco","hungmua"],ajisai:["anco","hungmua"],kasa:["hungmua","boinhanh"],karakasa:["hungmua","boinhanh"],
  yuge:["modaay","taisinh"],onsen:["modaay","taisinh"],yume:["matngu","taisinh"],baku:["matngu","taisinh"],donguri:["kiendinh","dagai"],tanuki:["kiendinh","dagai"],bunbuku:["kiendinh","dagai"]};

/* ---------- chiêu mới ----------
   c: p Vật lý · s Đặc biệt · t Trạng thái | acc 0 = luôn trúng | st {k,x}: trạng thái gây ra | sg [[ai u/t, chỉ số, bậc, tỉ lệ]]
   sp: cơ chế riêng | wx: thời tiết | hits [min,max] | cr: bậc chí mạng cộng thêm | pri: ưu tiên | rc: phản đòn | an: kiểu hoạt cảnh */
const MOVES=[]; const M=(id,k,r,vi,t,p,c,acc,pp,x)=>MOVES.push(Object.assign({id,k,r,vi,t,p,c,acc,pp,e:"",x:0},x||{}));
// 無
M("denkousekka","電光石火","でんこうせっか","nhanh như chớp","none",40,"p",100,30,{pri:1});
M("midarezuki","乱れ突き","みだれづき","đâm liên hồi","none",18,"p",85,20,{hits:[2,5],an:"slash"});
M("tsuruginomai","剣の舞","つるぎのまい","vũ điệu kiếm","none",0,"t",0,20,{sg:[["u","atk",2,1]],an:"aura"});
M("mamoru","守る","まもる","bảo vệ","none",0,"t",0,10,{sp:"protect",pri:4,an:"shield"});
M("nirami","睨み","にらみ","lườm","none",0,"t",100,30,{sg:[["t","def",-1,1]],an:"sound"});
M("kiai","気合","きあい","khí thế","none",0,"t",0,30,{sp:"focus",an:"charge"});
M("sutemi","捨て身","すてみ","liều mình","none",120,"p",100,15,{rc:.33,an:"tackle"});
M("hakaikousen","破壊光線","はかいこうせん","tia huỷ diệt","none",150,"s",90,5,{sp:"recharge",an:"beam"});
M("maeba","前歯","まえば","răng cửa","none",0,"p",90,10,{sp:"half",an:"bite"});
M("nekodamashi","猫騙し","ねこだまし","lừa như mèo","none",40,"p",100,10,{pri:3,sp:"firstturn",st:{k:"flinch",x:1},an:"slash"});
M("shimetsukeru","締め付ける","しめつける","siết chặt","none",15,"p",85,20,{sp:"bind",an:"vine"});
M("asanohizashi","朝の日差し","あさのひざし","nắng sớm","none",0,"t",0,5,{sp:"wheal",heal:.5,an:"heal"});
// 火
M("onibi","鬼火","おにび","ma trơi","fire",0,"t",85,15,{st:{k:"burn",x:1},an:"shoot"});
M("kaen","火炎","かえん","ngọn lửa lớn","fire",90,"s",100,15,{st:{k:"burn",x:.1},an:"burst"});
M("daimonji","大文字","だいもんじ","lửa chữ Đại","fire",110,"s",85,5,{st:{k:"burn",x:.1},an:"pillar"});
M("nihonbare","日本晴れ","にほんばれ","trời nắng đẹp","fire",0,"t",0,5,{wx:"sun"});
// 水
M("mizudeppou","水鉄砲","みずでっぽう","súng nước","water",40,"s",100,25,{an:"shoot"});
M("amagoi","雨乞い","あまごい","cầu mưa","water",0,"t",0,5,{wx:"rain"});
M("naminori","波乗り","なみのり","lướt sóng","water",90,"s",100,15,{an:"wave"});
// 草
M("yadorigi","宿り木","やどりぎ","tầm gửi","plant",0,"t",90,10,{sp:"seed",an:"vine"});
M("nemurigona","眠り粉","ねむりごな","phấn ngủ","plant",0,"t",75,15,{st:{k:"sleep",x:1},an:"rain",ao:{part:"dot",col:"#b2f2bb"}});
M("konoha","木の葉","このは","lá rơi","plant",60,"p",95,25,{cr:1,ct:0,an:"whirl",ao:{part:"leaf"}});
M("nikkou","日光","にっこう","ánh mặt trời","plant",120,"s",100,10,{sp:"charge",an:"beam"});
M("newoharu","根を張る","ねをはる","bén rễ","plant",0,"t",0,20,{sp:"ring",an:"heal"});
// 雷
M("denjiha","電磁波","でんじは","sóng điện từ","elec",0,"t",90,20,{st:{k:"stun",x:1},an:"zap"});
M("houden","放電","ほうでん","phóng điện","elec",80,"s",100,15,{st:{k:"stun",x:.3},an:"zap"});
// 土
M("dorokake","泥かけ","どろかけ","hất bùn","earth",20,"s",100,10,{sg:[["t","acc",-1,1]],an:"shoot"});
M("anahori","穴掘り","あなほり","đào hang","earth",80,"p",100,10,{sp:"charge",an:"quake"});
M("jishin","地震","じしん","động đất","earth",100,"p",100,10,{ct:0,an:"quake"});
M("sunaarashi","砂嵐","すなあらし","bão cát","earth",0,"t",0,10,{wx:"sand"});
// 風
M("oikaze","追い風","おいかぜ","gió xuôi","air",0,"t",0,15,{sg:[["u","spd",2,1]],an:"aura"});
M("tsubamegaeshi","燕返し","つばめがえし","én lượn","air",60,"p",0,20,{an:"crescent",ao:{col:"#5fd4e0"}});
M("boufuu","暴風","ぼうふう","bão lớn","air",110,"s",70,10,{st:{k:"confuse",x:.3},an:"whirl"});
// 光
M("amaeru","甘える","あまえる","làm nũng","light",0,"t",100,20,{sg:[["t","atk",-2,1]],an:"sound",ao:{note:1}});
M("kirakira","きらきら","きらきら","lấp lánh","light",80,"s",100,10,{an:"rain",ao:{part:"star"}});
// 影
M("fuiuchi","不意打ち","ふいうち","đánh úp","shadow",70,"p",100,5,{pri:1,an:"crescent"});
M("kamikudaku","噛み砕く","かみくだく","cắn nát","shadow",80,"p",100,15,{sg:[["t","def",-1,.2]],an:"bite"});
M("kuroikiri","黒い霧","くろいきり","sương đen","shadow",0,"t",0,30,{sp:"haze",an:"smoke"});
// 氷
M("konayuki","粉雪","こなゆき","tuyết bột","ice",40,"s",100,25,{st:{k:"freeze",x:.1},an:"gust",ao:{part:"snow",col:"#a5d8ff"}});
M("koorinotsubute","氷のつぶて","こおりのつぶて","viên băng","ice",40,"p",100,30,{pri:1,ct:0,an:"shoot"});
M("tsurara","氷柱","つらら","cột băng","ice",85,"p",90,10,{st:{k:"flinch",x:.3},ct:0,an:"rain",ao:{part:"shard",col:"#a5d8ff"}});
M("reitou","冷凍","れいとう","đông lạnh","ice",90,"s",100,10,{st:{k:"freeze",x:.1},an:"beam"});
M("fubuki","吹雪","ふぶき","bão tuyết","ice",110,"s",70,5,{st:{k:"freeze",x:.1},an:"whirl",ao:{part:"snow"}});
M("yukigeshiki","雪景色","ゆきげしき","cảnh tuyết","ice",0,"t",0,10,{wx:"snow"});
// 毒
M("dokubari","毒針","どくばり","kim độc","poison",30,"p",100,35,{st:{k:"poison",x:.3},an:"shoot",ao:{part:"shard"}});
M("dokugiri","毒霧","どくぎり","sương độc","poison",0,"t",90,30,{st:{k:"poison",x:1},an:"poison"});
M("moudoku","猛毒","もうどく","kịch độc","poison",0,"t",90,10,{st:{k:"toxic",x:1},an:"poison"});
M("hedoro","ヘドロ","へどろ","bùn thải","poison",90,"s",100,10,{st:{k:"poison",x:.3},an:"burst"});
// 闘
M("karate","空手","からて","karate","fight",50,"p",100,25,{cr:1,an:"slash"});
M("seoinage","背負い投げ","せおいなげ","quật qua vai","fight",70,"p",0,10,{an:"tackle"});
M("kintore","筋トレ","きんトレ","tập cơ","fight",0,"t",0,20,{sg:[["u","atk",1,1],["u","def",1,1]],an:"aura"});
M("tobigeri","飛び蹴り","とびげり","đá bay","fight",100,"p",90,10,{an:"punch"});
M("kiaidama","気合玉","きあいだま","cầu khí","fight",120,"s",70,5,{sg:[["t","sd",-1,.1]],an:"burst"});
// 虫
M("mushikui","虫食い","むしくい","côn trùng gặm","bug",60,"p",100,20,{an:"bite"});
M("itowohaku","糸を吐く","いとをはく","nhả tơ","bug",0,"t",95,40,{sg:[["t","spd",-2,1]],an:"vine",ao:{col:"#f1f3f5"}});
M("tonbogaeri","とんぼ返り","とんぼがえり","lộn nhào","bug",70,"p",100,20,{sp:"uturn",an:"tackle"});
M("haoto","羽音","はおと","tiếng cánh","bug",90,"s",100,10,{sg:[["t","sd",-1,.1]],an:"sound"});
M("chounomai","蝶の舞","ちょうのまい","vũ điệu bướm","bug",0,"t",0,20,{sg:[["u","sa",1,1],["u","sd",1,1],["u","spd",1,1]],an:"aura"});
// 岩
M("iwaotoshi","岩落とし","いわおとし","thả đá","rock",50,"p",90,15,{ct:0,an:"rockfall"});
M("iwanadare","岩雪崩","いわなだれ","đá lở","rock",75,"p",90,10,{st:{k:"flinch",x:.3},ct:0,an:"rockfall"});
M("togattaishi","尖った石","とがったいし","đá nhọn","rock",100,"p",80,5,{cr:1,ct:0,an:"quake"});
// 霊
M("nameru","舐める","なめる","liếm","ghost",30,"p",100,30,{st:{k:"stun",x:.3},an:"slash"});
M("ayashiihikari","怪しい光","あやしいひかり","ánh sáng kỳ lạ","ghost",0,"t",100,10,{st:{k:"confuse",x:1},an:"sound",ao:{note:0}});
M("tatari","祟り","たたり","lời nguyền","ghost",65,"s",100,10,{sp:"dblStatus",an:"smoke"});
M("kagedama","影玉","かげだま","cầu bóng tối","ghost",80,"s",100,15,{sg:[["t","sd",-1,.2]],an:"shoot",ao:{part:"dot"}});
// 竜
M("ryuunoikari","竜の怒り","りゅうのいかり","cơn giận của rồng","dragon",0,"s",100,10,{sp:"level",an:"shoot"});
M("ryuunohadou","竜の波動","りゅうのはどう","sóng rồng","dragon",85,"s",100,10,{an:"beam"});
M("ryuunomai","竜の舞","りゅうのまい","vũ điệu rồng","dragon",0,"t",0,20,{sg:[["u","atk",1,1],["u","spd",1,1]],an:"aura"});
M("gekirin","逆鱗","げきりん","vảy ngược","dragon",120,"p",100,10,{sp:"rage",an:"burst"});
M("ryuuseigun","流星群","りゅうせいぐん","mưa sao băng","dragon",130,"s",90,5,{sg:[["u","sa",-2,1]],an:"rain",ao:{part:"star5"}});
// 鋼
M("tetsunotsume","鉄の爪","てつのつめ","móng sắt","steel",50,"p",95,35,{sg:[["u","atk",1,.1]],an:"slash"});
M("zutsuki","頭突き","ずつき","húc đầu","steel",80,"p",100,15,{st:{k:"flinch",x:.3},an:"tackle"});
M("teppeki","鉄壁","てっぺき","tường sắt","steel",0,"t",0,15,{sg:[["u","def",2,1]],an:"shield"});
M("senkou","閃光","せんこう","tia chớp sáng","steel",80,"s",100,10,{sg:[["t","sd",-1,.1]],an:"beam"});
// 超
M("nenriki","念力","ねんりき","niệm lực","psychic",50,"s",100,25,{st:{k:"confuse",x:.1},an:"sound"});
M("saiminjutsu","催眠術","さいみんじゅつ","thôi miên","psychic",0,"t",60,20,{st:{k:"sleep",x:1},an:"sound"});
M("meisou","瞑想","めいそう","thiền","psychic",0,"t",0,20,{sg:[["u","sa",1,1],["u","sd",1,1]],an:"charge"});
M("chounouryoku","超能力","ちょうのうりょく","siêu năng lực","psychic",90,"s",100,10,{sg:[["t","sd",-1,.1]],an:"burst"});

/* chiêu cũ: Vật lý hay Đặc biệt, và vài chỉnh riêng */

/* ---------- v24: cơ chế hiếm kiểu Pokémon ----------
   sp:"uturn" đánh xong đổi linh thú · "roar" thổi bay (hoang thì bỏ chạy, có đồng đội thì buộc đổi) · "dragtail" đánh rồi buộc đổi
   sp:"counter" trả lại sát thương vừa nhận (ctr p Vật lý / s Đặc biệt / a mọi loại, mul hệ số) · "taunt" chế nhạo 3 lượt · "fr" sức mạnh theo độ thân thiết */
M("ichigekiridatsu","一撃離脱","いちげきりだつ","đánh rồi rút","none",60,"p",100,20,{sp:"uturn",an:"tackle"});
M("hikishio","引き潮","ひきしお","nước rút","water",70,"s",100,20,{sp:"uturn",an:"wave"});
M("toppuu","突風","とっぷう","gió giật","air",0,"t",0,20,{sp:"roar",pri:-6,an:"gust"});
M("otakebi","雄叫び","おたけび","tiếng gầm xung trận","none",0,"t",0,20,{sp:"roar",pri:-6,an:"sound"});
M("nagetobasu","投げ飛ばす","なげとばす","quăng văng","fight",60,"p",90,10,{sp:"dragtail",pri:-6,an:"tackle"});
M("kaeshiwaza","返し技","かえしわざ","đòn phản","fight",0,"p",100,20,{sp:"counter",ctr:"p",mul:2,pri:-5,qt:"m",an:"punch"});
M("kagamigaeshi","鏡返し","かがみがえし","gương phản","psychic",0,"s",100,20,{sp:"counter",ctr:"s",mul:2,pri:-5,qt:"m",an:"burst"});
M("baigaeshi","倍返し","ばいがえし","trả gấp bội","steel",0,"p",100,10,{sp:"counter",ctr:"a",mul:1.5,qt:"m",an:"punch"});
M("azakeru","嘲る","あざける","chế nhạo","shadow",0,"t",100,20,{sp:"taunt",an:"sound",ao:{col:"#c084fc"}});
M("ongaeshi","恩返し","おんがえし","đền ơn","none",1,"p",100,20,{sp:"fr",qt:"m",an:"tackle"});
const PHYS=["butsukaru","hikkaku","kamitsuku","sumou","tsuru","dorodango","ishikoro","yamakuzure","habataki","odokasu","bakeneko","takinobori","chagama","uchiwa","happa"];
const OLDX={hanabi:{acc:100},kodamagaeshi:{acc:95},homuranomai:{acc:100},kaminaridaiko:{acc:80},yamakuzure:{acc:90,ct:0},tatsumaki:{acc:90},happa:{ct:0},dorodango:{ct:0},ishikoro:{ct:0},chagama:{ct:0},uchiwa:{ct:0},
  hinode:{acc:95},amanogawa:{acc:90},raikou:{acc:95},bakeneko:{acc:100,cr:1},niwakaame:{acc:100},hikkaku:{cr:0}};

/* ---------- bộ chiêu: hệ mới + thêm chiêu cho bộ cũ ---------- */
const FAM={
  f_none:[[1,"butsukaru"],[1,"nirami"],[6,"denkousekka"],[10,"midarezuki"],[14,"kiai"],[18,"kamitsuku"],[23,"tsuruginomai"],[28,"sutemi"],[34,"hakaikousen",3]],
  f_ice:[[1,"butsukaru"],[1,"konayuki"],[7,"koorinotsubute"],[12,"mamoru"],[17,"yukigeshiki"],[21,"tsurara"],[27,"reitou"],[34,"fubuki",3]],
  f_poison:[[1,"hikkaku"],[1,"dokubari"],[6,"dokugiri"],[11,"kamitsuku"],[16,"moudoku"],[21,"hedoro"],[27,"kuroikiri"],[32,"kamikudaku",2]],
  f_fight:[[1,"butsukaru"],[1,"karate"],[6,"kiai"],[11,"seoinage"],[16,"kintore"],[22,"tobigeri"],[28,"mamoru"],[34,"kiaidama",3]],
  f_bug:[[1,"butsukaru"],[1,"mushikui"],[6,"itowohaku"],[11,"dokubari"],[16,"tonbogaeri"],[22,"haoto"],[28,"chounomai",2]],
  f_rock:[[1,"butsukaru"],[1,"iwaotoshi"],[6,"bakeru"],[11,"dorokake"],[16,"iwanadare"],[22,"sunaarashi"],[28,"togattaishi"],[34,"jishin",3]],
  f_ghost:[[1,"nameru"],[1,"odokasu"],[7,"ayashiihikari"],[12,"yokaze"],[17,"tatari"],[23,"kagedama"],[29,"kuroikiri"],[34,"akumu",2]],
  f_dragon:[[1,"hikkaku"],[1,"ryuunoikari"],[8,"nirami"],[14,"kamitsuku"],[20,"ryuunohadou"],[26,"ryuunomai"],[33,"gekirin"],[40,"ryuuseigun",3]],
  f_steel:[[1,"butsukaru"],[1,"tetsunotsume"],[7,"nirami"],[12,"teppeki"],[17,"zutsuki"],[23,"mamoru"],[28,"senkou"],[34,"jishin",3]],
  f_psychic:[[1,"nenriki"],[1,"amaeru"],[7,"saiminjutsu"],[12,"hikari"],[17,"meisou"],[23,"chounouryoku"],[29,"mamoru"],[34,"kirakira"]]};
const FAMADD={bun:[[13,"yadorigi"],[30,"nikkou",2]],fox:[[8,"onibi"],[29,"kaen",2],[38,"daimonji",3]],kappa:[[13,"amagoi"],[26,"naminori",2]],raiju:[[9,"denjiha"],[26,"houden",2]],tanuki:[[14,"dorokake"],[30,"jishin",2]],
  bird:[[9,"oikaze"],[19,"tsubamegaeshi"],[36,"boufuu",3]],koma:[[9,"amaeru"],[22,"mamoru"],[27,"kirakira"]],cat:[[9,"nirami"],[19,"fuiuchi"],[26,"kamikudaku"]],baku:[[14,"saiminjutsu"],[25,"meisou"]],
  snail:[[9,"yadorigi"],[19,"mamoru"]],capy:[[20,"asanohizashi"]],kasa:[[9,"amagoi"],[24,"naminori"]],fish:[[11,"amagoi"],[23,"naminori"]],fly:[[11,"amaeru"],[23,"kirakira"]]};
const FAMN={f_none:"無 Thường: va chạm, đâm liên hồi, vũ điệu kiếm",f_ice:"氷 Băng: tuyết bột, cột băng, bão tuyết",f_poison:"毒 Độc: kim độc, kịch độc, bùn thải",f_fight:"闘 Đấu: karate, quật vai, đá bay",f_bug:"虫 Trùng: gặm, nhả tơ, vũ điệu bướm",
  f_rock:"岩 Nham: thả đá, đá lở, bão cát",f_ghost:"霊 Linh: liếm, ánh sáng kỳ lạ, lời nguyền",f_dragon:"竜 Long: sóng rồng, vũ điệu rồng, vảy ngược",f_steel:"鋼 Cương: móng sắt, tường sắt, húc đầu",f_psychic:"超 Siêu: niệm lực, thôi miên, thiền"};
const FAMT={none:"f_none",ice:"f_ice",poison:"f_poison",fight:"f_fight",bug:"f_bug",rock:"f_rock",ghost:"f_ghost",dragon:"f_dragon",steel:"f_steel",psychic:"f_psychic"};

/* ---------- lời thoại trận bằng kana (kiểu Pokémon) ---------- */
const JP={sup:"こうかは ばつぐんだ！",weak:"こうかは いまひとつの ようだ…",none:"こうかが ない みたいだ…",crit:"きゅうしょに あたった！",miss:"こうげきは はずれた！",
  burn:"やけどを おった！",stun:"まひして わざが でにくくなった！",sleep:"ねむって しまった！",poison:"どくを あびた！",toxic:"もうどくを あびた！",freeze:"こおりついた！",confuse:"こんらんした！",
  flinch:"ひるんで わざが だせない！",prot:"まもりの たいせいに はいった！",blocked:"こうげきを まもった！",fail:"しかし うまく きまらなかった！",
  up:"が あがった！",up2:"が ぐーんと あがった！",dn:"が さがった！",dn2:"が がくっと さがった！",
  rain:"あめが ふりはじめた！",sun:"ひざしが つよくなった！",sand:"すなあらしが ふきはじめた！",snow:"ゆきが ふりはじめた！",wxend:"てんきが もとに もどった。",
  faint:"は たおれた！",wake:"めを さました！",thaw:"こおりが とけた！",charge:"ちからを ためている！",rest:"はんどうで うごけない！",hits:"かい あたった！"};
const STN={atk:"Công",def:"Thủ",sa:"Công ĐB",sd:"Thủ ĐB",spd:"Tốc",acc:"Chính xác",eva:"Né",crit:"Chí mạng"};
const STJ={atk:"こうげき",def:"ぼうぎょ",sa:"とくこう",sd:"とくぼう",spd:"すばやさ",acc:"めいちゅう",eva:"かいひ",crit:"きゅうしょ"};
const WX={rain:{k:"雨",r:"あめ",n:"Mưa"},sun:{k:"晴れ",r:"はれ",n:"Nắng gắt"},sand:{k:"砂嵐",r:"すなあらし",n:"Bão cát"},snow:{k:"雪",r:"ゆき",n:"Tuyết"}};
const STL={burn:["火傷","やけど","Bỏng"],stun:["麻痺","まひ","Tê"],sleep:["眠り","ねむり","Ngủ"],poison:["毒","どく","Độc"],toxic:["猛毒","もうどく","Độc nặng"],freeze:["氷","こおり","Băng"],confuse:["混乱","こんらん","Lú"]};

/* v24: chiêu hiếm vào bộ chiêu */
const addF=(k,rows)=>{ if(FAM[k]) FAM[k]=FAM[k].concat(rows).map((r,i)=>[r,i]).sort((a,b)=>a[0][0]-b[0][0]||a[1]-b[1]).map(r=>r[0]) };
addF("f_none",[[12,"otakebi"],[16,"ongaeshi"],[20,"ichigekiridatsu"]]); addF("f_fight",[[13,"kaeshiwaza"],[25,"nagetobasu"]]); addF("f_psychic",[[20,"kagamigaeshi"]]);
addF("f_steel",[[20,"baigaeshi"]]); addF("f_ghost",[[9,"azakeru"]]); addF("f_poison",[[14,"azakeru"]]); addF("f_bug",[[30,"ichigekiridatsu"]]);
const addA=(k,rows)=>{ FAMADD[k]=(FAMADD[k]||[]).concat(rows) };
addA("bird",[[12,"toppuu"],[24,"ichigekiridatsu"]]); addA("cat",[[12,"azakeru"],[30,"ichigekiridatsu"]]); addA("kappa",[[17,"hikishio"],[23,"kaeshiwaza"]]);
addA("koma",[[15,"otakebi"],[20,"ongaeshi"]]); addA("fox",[[17,"azakeru"]]); addA("baku",[[20,"kagamigaeshi"]]); addA("tanuki",[[18,"nagetobasu"]]);
addA("kasa",[[16,"hikishio"]]); addA("fish",[[16,"hikishio"]]); addA("bun",[[16,"ongaeshi"]]); addA("capy",[[14,"ongaeshi"]]); addA("raiju",[[20,"ichigekiridatsu"]]);
/* v24: Công ĐB / Thủ ĐB riêng cho 34 linh thú có sẵn — [hệ số Công ĐB so với Công, hệ số Thủ ĐB so với Thủ] */
const SPR={futaba:[1.15,1.1],wakaba:[1.15,1.1],kodama:[1.15,1.15],hinoko:[1.2,.95],kitsunebi:[1.2,1],homura:[1.15,.95],shizuku:[1,1.1],kappa:[.95,1.05],taki:[1.05,1.1],
  pachi:[1.15,.95],inazuma:[1.2,.95],raijuu:[1.15,1],donguri:[.75,.8],tanuki:[.75,.8],bunbuku:[.85,.9],soyo:[.95,.95],tsumuji:[1,.95],tengu:[1.05,1],
  komainu:[.85,1.15],shishi:[.95,1.1],koneko:[.85,.9],nekomata:[1,.95],yume:[1.3,1.2],baku:[1.3,1.15],tsubomi:[1.1,1.05],ajisai:[1.15,1],
  yuge:[1,1.15],onsen:[1.05,1.2],kasa:[1,1.05],karakasa:[1.05,1],kingyo:[1.05,1.05],hotaru:[1.25,1.15],kirin:[1.1,1.1],ryuu:[1,1.1]};
Object.assign(JP,{dodge:"ひらりと かわした！",accu:"めいちゅう！",pierce:"かんつう！",block:"うけながした！",resist:"ていこうした！",endure2:"ふんばった！"});
Object.assign(JP,{blown:"ふきとばされた！",taunt:"ちょうはつに のってしまった！",pivot:"もどれ！",counter:"しかえしだ！",kz:"こころを ひとつに！",tryhard:"がんばって くれた！",endure:"もちこたえた！"});
window.LT23={NAT,ABIL,ABT,ABSP,MOVES,PHYS,OLDX,FAM,FAMADD,FAMN,FAMT,JP,STN,STJ,WX,STL,SPR};
})();
