'use strict';
let db,queries;
const send=(type,rest={})=>postMessage({type,...rest});
const cdn='https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.13.0/';

function repairDeityNames(db,queries){
 const bad=/[?？�\uE000-\uF8FF\u{F0000}-\u{FFFFD}\u{100000}-\u{10FFFD}]/u;
 // Stage 59: https://nire.main.jp/rouman/dic/hsgaiji.htm ; https://nire.main.jp/rouman/dic/hsgaiji2.htm ; https://www.kagojinjacho.or.jp/shrine-search/area-airaisa/霧島市/944/ ; https://www.hitachiomiya-furusatobunka.com/神社-寺院/甲神社/ ; https://akita-jinjacho.sakura.ne.jp/tatsujin_etc/kennsaku/akita/029_kanasa.html ; https://www.shiga-jinjacho.jp/ ; https://www.shimane-jinjacho.or.jp/unnan/ ; https://kojiki.kokugakuin.ac.jp/shinmei/kumanokusubinomikoto/
 // Stage 58 deity references: https://kojiki.kokugakuin.ac.jp/shinmei/tsunoguinokami/ ; https://kojiki.kokugakuin.ac.jp/shinmei/ikuguinokami/ ; https://kojiki.kokugakuin.ac.jp/shinmei/hayaakitsuhimenokami/ ; https://kojiki.kokugakuin.ac.jp/shinmei/kanayamabimenokami/ ; https://kojiki.kokugakuin.ac.jp/shinmei/haniyasubimenokami/ ; https://kojiki.kokugakuin.ac.jp/shinmei/tamayoribime/ ; https://nihonisan-dewasanzan.jp/spot/羽黒山/ ; https://genbu.net/data/izu/suwa_title.htm ; https://genbu.net/data/izu/hime2_title.htm ; https://yaokami.jp/1430124/
 const approvedGroups={"KAMI00105":[38,307,705,1368,3551,5346,6737,15452,2779,15620],"KAMI00106":[81,651,2765,5277,6736,8949,15071,15109,15110,15111,15070,15072,1450,1526,10925],"KAMI00001":[87,99,162,180,330,474,588,762,810,1414,1555,1557,2133,2461,2464,3010,3011,3012,3013,4057,4058,4059,4199,4200,8107,8108,8109,8139,8140,8141,8561,8562,8808,13170,10778],"KAMI00052":[282,1344,1511,1605,3576,4805,4806,5423,12041,12391,12392,12458,15790,12459],"RAW001970":[310],"RAW001475":[327,12790,12796],"KAMI00024":[346,953,2816,7175,7405,10026,11314,14043,14046,14053],"KAMI00092":[380,566,675,1119,1818,2325,2565,3198,3571,3572,3577,4457,5405,5406,5408,5428,8740,8753,10285,10286,10289,10293,10809,10859,11569,15676,15780,15781,15782,15783],"KAMI00213":[398,2032,2033,2326,2793,3036,4105,5394,5415,5416,5417,5418,5419,5424,8402,8403,8404,8405,8406,15785],"KAMI00094":[441,1540,2942,2943,3512,3894,3895,3900,5296,5297,7316,7317,7318,15200],"RAW012793":[669],"KAMI00087":[820,908,2642,12255],"KAMI00019":[1005,1514,1643,2034,5426,5427,15791,15792,15793,15794],"RAW003511":[1501],"KAMI00028":[2286,2287,5153,5158,5161,14403,14407,14421,14422,14426],"RAW014716":[2302],"RAW006148":[2356],"KAMI00047":[2381],"KAMI00032":[2602,4595,11002,11052,11053,11061,11073,11104],"KAMI00162":[2615,2616,4249],"KAMI00183":[2735,2736,5167],"RAW001371":[2800],"KAMI00109":[2994,2997,7933,7947,7955,7956],"KAMI00023":[3023,3754,6511,8223,8225],"RAW014715":[3482],"KAMI00114":[3490,5229,5230,5231,14743],"RAW015184":[3510],"KAMI00086":[3565,5430],"RAW005629":[3605],"RAW005665":[3608],"KAMI00010":[3749,4297,5096,9243,9298,13352],"KAMI00060":[3950,7582,7594],"KAMI00003":[3987],"KAMI00006":[4505,10542,10561,4043],"KAMI00050":[4252,9016,13383],"KAMI00013":[4381,4816,7130,7131,9382,9864,9871,9872,9891,9897,9904],"KAMI00046":[4680,10251,11797,11798,11799,11807,11813,11814,11839,13706],"RAW004715":[4714],"KAMI00039":[4746,7755],"KAMI00038":[4846,7719,7748,12691],"KAMI00077":[4903,12876],"RAW002039":[5397],"KAMI00142":[15788],"RAW003584":[5507],"KAMI00093":[5671],"RAW001057":[5789],"RAW006282":[6281],"RAW006301":[6300],"RAW002450":[7975],"KAMI00116":[8043],"KAMI00186":[8860,13039,15645],"RAW000819":[12050,12032],"RAW001252":[12216,12217],"KAMI00027":[12263,12315,12331,12261],"RAW003332":[12569],"RAW000405":[12576],"KAMI00044":[13201],"KAMI00160":[13963],"RAW000627":[3444,14302],"RAW014433":[14432],"KAMI00053":[14463,14452],"RAW001628":[14713],"KAMI00043":[15563],"RAW000722":[1930,3231,3232,10746],"RAW000571":[3416,5058,5059,13913],"RAW000682":[2563,4446,10236],"RAW000379":[1743,2624,4666,11685],"RAW001810":[2773],"RAW004718":[3564],"RAW000461":[1641,5395],"RAW001034":[2792,5412,15789],"RAW000469":[2257,4948,13318,13899,13905],"RAW000318":[4823,12568],"RAW001342":[4756,12211,12212],"RAW001891":[9091],"RAW012034":[12031],"RAW014298":[14292],"RAW001333":[],"KAMI00174":[3573],"KAMI00072":[14374],"KAMI00163":[],"RAW003502":[14899],"RAW015151":[2766],"RAW015155":[15148],"KAMI00123":[],"KAMI00185":[],"KAMI00084":[13331],"RAW000349":[3812],"KAMI00081":[6760],"RAW006375":[6374],"RAW005187":[14575],"RAW001268":[5226],"RAW001269":[5263],"RAW001807":[14918],"RAW000969":[7602],"RAW001406":[7603]};
 // Stage 60: https://kojiki.kokugakuin.ac.jp/shinmei/shigiyamatsuminokami/ ; https://jinjafan.jp/prefecture/nagano/%E5%B0%8F%E7%9C%8C%E9%83%A1_%E9%9D%92%E6%9C%A8%E6%9D%91/ ; https://www.city.sukumo.kochi.jp/sisi/077701.html ; https://jinjafan.jp/goriyaku/8/kochi/
 const restoredLabels={"11416":"椿名椎根津彦命","5411":"鷣命","10863":"早吸咩命","125":"比咩大神","270":"比咩神","1122":"伊氐波神","1600":"比咩命","2210":"比咩明神","2519":"姫蹈韛五十鈴姫命","2794":"甕速日命","3102":"姫踏韛五十鈴姫命","3103":"媛蹈韛五十鈴媛命","3574":"䨄山祇神","3575":"䨄山積命","3699":"伊波氐別命","3700":"伊波乃比売命","3738":"佐伎多麻比売命","3890":"吉松比咩神","4136":"天八百万比咩神","4258":"奥津比咩神","4268":"媛踏韛五十鈴媛命","4269":"媛蹈韛五十鈴媛皇后","4668":"毘売神","5020":"美麻奈比咩神","5166":"豊比咩命","5200":"踏韛五十鈴姫命","5309":"雨宮比咩命","5310":"雨宮比咩神","5410":"熯之速日命","5413":"鷣大明神","5414":"毗奈良珠命","5420":"㰏根津彦命","5421":"嬥桜姫命","5422":"㯮椒大神","5425":"𤭖玉姫命","5429":"𧏛貝比売命","5431":"毗那良珠命","5432":"䳄鳥皇子","5565":"三柱比咩神","5837":"久爾都比売命","6080":"伊氐波大神","6158":"伊夜比咩神","6238":"伊波比咩命","6295":"伊豆牟比咩命","6307":"伊賀牟比売命","6560":"健磐比咩神","7982":"大山杬能命","8218":"大淀比咩命","8394":"天槵津命","8395":"天槵津大来目命","8396":"天槵津大来目神","8423":"天乃比理刀咩命","8627":"天忍比咩命","8660":"天日孁貴尊","9120":"姫踏韛姫命","9121":"姫蹈韛五十鈴姫命","9128":"媛蹈韛五十鈴姫命","9427":"宮村磯神","9711":"山辺之大鶙","9770":"岩滝蹈韛姫命","10656":"手速比咩神","10909":"春日㫻","11413":"椎葉円比咩命","11480":"櫛𤭖玉命","11481":"櫛𤭖鳥鳴海命","11532":"櫛色天蘿箇彦命","11684":"比咩大明神","11686":"比咩神三柱","11712":"毘売大神","11899":"沙欆明神","12097":"淀比咩命","12528":"狭穂比売命","12787":"白山嶺上比咩神","13601":"細川韶邦","13718":"美良比咩神","13869":"若宇迦売命","14087":"葛城高額比売命","14103":"蒲智比咩命","14106":"蒲池比咩命","14191":"蘇我比咩大神","14201":"蚊蝄比咩命","14620":"踏韛五十鈴媛命","14621":"踏鞴姫命","14622":"踏鞆姫命","14666":"辺津比咩神","15152":"阿波枳閉委奈佐比古命","15162":"阿米都加多比咩命","15183":"阿蘇比咩御子神","15189":"阿蘇津比咩命","15190":"阿蘇津比咩明神","15395":"飛鳥戸百済祢琨伎王","15451":"高龗命","15598":"高闇龗命","15607":"高霊龗神","15633":"鮠玉白珠比咩命","15784":"龗神","15786":"𨾽皇魂命","15787":"䨄山祇命"};
 const rows=db.exec('SELECT group_id,name FROM next_discovery')[0].values;
 const names=new Map(rows);
 const broken=rows.filter(([,name])=>bad.test(name));
 const brokenIds=new Set(broken.map(x=>x[0]));
 const pairs=[];const seen=new Set();
 for(const [target,ids] of Object.entries(approvedGroups)){
  if(!names.has(target)||bad.test(names.get(target)))throw Error('Invalid collation target '+target);
  for(const n of ids){const id='RAW'+String(n).padStart(6,'0');if(!brokenIds.has(id)||seen.has(id))throw Error('Invalid or duplicate source '+id);seen.add(id);pairs.push([id,target]);}
 }
 db.run('BEGIN');
 try{
 db.run('CREATE TEMP TABLE kc_repair_map(old_id TEXT PRIMARY KEY,new_id TEXT NOT NULL); CREATE TEMP TABLE kc_broken_name(group_id TEXT PRIMARY KEY);');
 let stmt=db.prepare('INSERT INTO kc_repair_map VALUES (?,?)');
 try{for(const row of pairs){stmt.run(row);}}finally{stmt.free();}
 stmt=db.prepare('INSERT INTO kc_broken_name VALUES (?)');
 try{for(const [id] of broken){stmt.run([id]);}}finally{stmt.free();}
 db.run('CREATE TEMP TABLE kc_restored_label(group_id TEXT PRIMARY KEY,label TEXT NOT NULL)');
 stmt=db.prepare('INSERT INTO kc_restored_label VALUES (?,?)');
 try{for(const [n,label] of Object.entries(restoredLabels)){const id='RAW'+String(n).padStart(6,'0');if(brokenIds.has(id)&&!seen.has(id)&&!bad.test(label))stmt.run([id,label]);}}finally{stmt.free();}
 db.run('CREATE TEMP TABLE kc_repair_target AS SELECT DISTINCT new_id group_id FROM kc_repair_map;');
 // Preserve the original bundle; only the in-memory search DB is changed.
 // Existing target relation is preferred; newly recovered raw-only links retain a review flag.
 db.run("CREATE TEMP TABLE kc_rel_repaired AS SELECT coalesce(m.new_id,r.group_id) group_id,r.shrine_id,max(r.has_attested) has_attested,CASE WHEN max(CASE WHEN m.old_id IS NULL AND r.has_review=0 THEN 1 ELSE 0 END)=1 THEN 0 ELSE 1 END has_review FROM next_relation r LEFT JOIN kc_repair_map m ON m.old_id=r.group_id WHERE m.old_id IS NOT NULL OR r.group_id IN (SELECT group_id FROM kc_repair_target) GROUP BY 1,2; DELETE FROM next_relation WHERE group_id IN (SELECT old_id FROM kc_repair_map UNION SELECT group_id FROM kc_repair_target); INSERT INTO next_relation(group_id,shrine_id,state,has_attested,has_review) SELECT group_id,shrine_id,CASE WHEN has_review=1 THEN '要確認' WHEN has_attested=1 THEN '典拠対応・抽出暫定' ELSE '原表記対応・暫定' END,has_attested,has_review FROM kc_rel_repaired;");
 for(const table of ['next_map','next_names','next_reading','next_display_reading','next_reading_source','next_description','next_search_name','next_search_deity_text','next_search_evidence_rank','next_relation_source','next_tag_edge','next_tag_hit']){
  db.run('UPDATE '+table+' SET group_id=(SELECT new_id FROM kc_repair_map WHERE old_id='+table+'.group_id) WHERE group_id IN (SELECT old_id FROM kc_repair_map)');
 }
 for(const table of ['next_names','next_reading','next_display_reading','next_reading_source','next_description','next_search_name','next_search_deity_text','next_search_evidence_rank','next_tag_edge']){
  db.run('DELETE FROM '+table+' WHERE group_id IN (SELECT group_id FROM kc_repair_target) AND rowid NOT IN (SELECT min(rowid) FROM '+table+' WHERE group_id IN (SELECT group_id FROM kc_repair_target) GROUP BY '+db.exec('PRAGMA table_info('+table+')')[0].values.map(c=>'"'+c[1]+'"').join(',')+')');
 }
 db.run('CREATE TEMP TABLE kc_repair_tags AS SELECT tag_id,group_id,min(priority) priority FROM next_tag_hit WHERE group_id IN (SELECT group_id FROM kc_repair_target) GROUP BY tag_id,group_id; DELETE FROM next_tag_hit WHERE group_id IN (SELECT group_id FROM kc_repair_target); INSERT INTO next_tag_hit SELECT * FROM kc_repair_tags;');
 db.run("DELETE FROM next_place_order WHERE group_id IN (SELECT old_id FROM kc_repair_map UNION SELECT group_id FROM kc_repair_target); INSERT INTO next_place_order(group_id,pos,shrine_id) SELECT r.group_id,row_number() OVER(PARTITION BY r.group_id ORDER BY r.has_review,r.has_attested DESC,s.prefecture,s.name,s.id),r.shrine_id FROM next_relation r JOIN shrine s ON s.id=r.shrine_id WHERE r.group_id IN (SELECT group_id FROM kc_repair_target); UPDATE next_discovery SET n=(SELECT count(*) FROM next_relation r WHERE r.group_id=next_discovery.group_id),needs_review=coalesce((SELECT max(has_review) FROM next_relation r WHERE r.group_id=next_discovery.group_id),0) WHERE group_id IN (SELECT group_id FROM kc_repair_target);");
  // Match ambiguous source strings only by shrine ID; preserve the source relation and reference for audit.
  // Stage 61: the same historical source survives in Hotokami with gaiji U+E055; 青龍神社 lists both U+E055 and 龗.
  // 山梨岡神社: the shrine association distinguishes the three principal deities and the traditional 夔神 cult.
  const stage61NewId='RAW015885';
  if(names.has(stage61NewId))throw Error('Stage 61 group ID collision');
  names.set(stage61NewId,'夔神');
  db.run("INSERT INTO next_discovery VALUES (?,?,?,?,?,?)", [stage61NewId,'夔神','きのかみ',0,'raw',1]);
  db.run("INSERT INTO next_map VALUES (?,?)",[stage61NewId,stage61NewId]);
  db.run("INSERT INTO next_names VALUES (?,?,?,?)",[stage61NewId,'夔神',stage61NewId,'現行表記']);
  db.run("INSERT INTO next_search_name VALUES (?,?,?)",[stage61NewId,'夔神','夔神']);
  db.run("INSERT INTO next_search_name VALUES (?,?,?)",[stage61NewId,'夔ノ神','夔ノ神']);
  db.run("INSERT INTO next_reading VALUES (?,?,?,?)",[stage61NewId,'きのかみ',0,'きのかみ']);
  db.run("INSERT INTO next_display_reading VALUES (?,?,?)",[stage61NewId,'夔神','きのかみ']);
  db.run("INSERT INTO next_external VALUES (?,?,?,?,?)",['deity',stage61NewId,'夔神','夔神 神様 由来 読み方',null]);
  const localRows=[["RAW001006","20547","RAW015784","https://hotokami.jp/area/kochi/Hrgtk/Hrgtkty/Dkarz/81031/"],["RAW001006","48472","RAW015784","https://hotokami.jp/area/niigata/Hkstk/Hkstktm/Dmkry/118393/"],["RAW001642","23740","RAW012105","https://hotokami.jp/area/kagawa/Hratr/Hratrtm/Dysmy/91613/"],["RAW001006","22337","KAMI00105","https://www.kotaro-iseki.net/sumizumi/05-miyakubo.html"],["RAW001006","73159",stage61NewId,"https://www.yamanashi-jinjacho.or.jp/intro/search/detail/2084"],["RAW001006","5093","RAW015784","https://goshuin.soragoto.net/ooska/minamikogi.html"],["RAW001006","61097","RAW015784","https://www.tsushima-bunka.jp/map/sonota/map000364.html"],["RAW001006","39259","RAW003217","https://kotobank.jp/word/%E6%80%9D%E5%8F%A4%E6%B7%B5%E7%A5%9E%E7%A4%BE-3072924"],["RAW001642","2622","RAW012105","https://goshuin.soragoto.net/aomori/hachinohemishima.html"],["RAW001642","5115","RAW012105","https://sennan-shimin.blogspot.com/2025/11/blog-post_17.html"],["RAW001642","21083","RAW005413","https://www.shimanto-chimei.com/%E3%83%8F%E8%A1%8C-%E3%81%AF%E3%81%B2%E3%81%B5%E3%81%B8%E3%81%BB/%E3%81%B5-1/%E8%97%A4%E3%83%8E%E5%B7%9D/"],["RAW015453","21511","KAMI00105","https://yaokami.jp/1390803/"],["RAW015073","21511","KAMI00106","https://jinja-net.jp/jinja-all/jsearch3all.php?jinjya=21511"],["RAW001006","38829","RAW015784","https://osakadai3shibu.kilo.jp/jinja/daitou/jinja/okami.html"],["RAW001006","60989","RAW015784","https://hotokami.jp/area/aichi/Hmrtm/Hmrtmtm/Dat/141597/"],["RAW001006","62564","RAW015784","https://net-plaza.org/KANKO/toyohashi/jinjya/kumatarou/index.html"],["RAW001006","77074","RAW015784","https://hotokami.jp/area/ibaraki/Htzty/Htztytk/Daaay/120784/"],["RAW001642","23812","RAW012105","https://hotokami.jp/area/kagawa/Hratm/Hratmtm/Drspk/89755/"],["RAW001642","54085","RAW012105","https://gifu-jinjacho.jp/syosai.php?shrno=2020"]];
  db.run('CREATE TEMP TABLE kc_local_repair(old_id TEXT,shrine_id TEXT,new_id TEXT,source TEXT,PRIMARY KEY(old_id,shrine_id)); CREATE TEMP TABLE kc_local_relation_source AS SELECT * FROM next_relation WHERE 0;');
  stmt=db.prepare('INSERT INTO kc_local_repair VALUES (?,?,?,?)');
  try{for(const row of localRows){if(!brokenIds.has(row[0])||!names.has(row[2]))throw Error('Invalid shrine-specific repair');stmt.run(row);}}finally{stmt.free();}
  db.run("INSERT INTO kc_local_relation_source SELECT r.* FROM next_relation r JOIN kc_local_repair p ON p.old_id=r.group_id AND p.shrine_id=r.shrine_id; INSERT INTO next_relation(group_id,shrine_id,state,has_attested,has_review) SELECT p.new_id,r.shrine_id,'要確認',r.has_attested,1 FROM kc_local_relation_source r JOIN kc_local_repair p ON p.old_id=r.group_id AND p.shrine_id=r.shrine_id WHERE NOT EXISTS(SELECT 1 FROM next_relation z WHERE z.group_id=p.new_id AND z.shrine_id=r.shrine_id); DELETE FROM next_relation WHERE EXISTS(SELECT 1 FROM kc_local_repair p WHERE p.old_id=next_relation.group_id AND p.shrine_id=next_relation.shrine_id);");
  db.run("UPDATE next_tag_edge SET group_id=(SELECT new_id FROM kc_local_repair p WHERE p.old_id=next_tag_edge.group_id AND p.shrine_id=next_tag_edge.shrine_id) WHERE EXISTS(SELECT 1 FROM kc_local_repair p WHERE p.old_id=next_tag_edge.group_id AND p.shrine_id=next_tag_edge.shrine_id); INSERT INTO next_tag_hit(tag_id,group_id,priority) SELECT DISTINCT e.tag_id,e.group_id,100 FROM next_tag_edge e JOIN kc_local_repair p ON p.new_id=e.group_id AND p.shrine_id=e.shrine_id WHERE NOT EXISTS(SELECT 1 FROM next_tag_hit h WHERE h.tag_id=e.tag_id AND h.group_id=e.group_id); UPDATE next_relation_source SET group_id=(SELECT p.new_id FROM kc_local_repair p WHERE p.old_id=next_relation_source.group_id AND p.shrine_id=next_relation_source.shrine_id) WHERE EXISTS(SELECT 1 FROM kc_local_repair p WHERE p.old_id=next_relation_source.group_id AND p.shrine_id=next_relation_source.shrine_id);");
  db.run("DELETE FROM next_place_order WHERE group_id IN (SELECT old_id FROM kc_local_repair UNION SELECT new_id FROM kc_local_repair); INSERT INTO next_place_order(group_id,pos,shrine_id) SELECT r.group_id,row_number() OVER(PARTITION BY r.group_id ORDER BY r.has_review,r.has_attested DESC,s.prefecture,s.name,s.id),r.shrine_id FROM next_relation r JOIN shrine s ON s.id=r.shrine_id WHERE r.group_id IN (SELECT old_id FROM kc_local_repair UNION SELECT new_id FROM kc_local_repair); UPDATE next_discovery SET n=(SELECT count(*) FROM next_relation r WHERE r.group_id=next_discovery.group_id),needs_review=coalesce((SELECT max(has_review) FROM next_relation r WHERE r.group_id=next_discovery.group_id),0) WHERE group_id IN (SELECT old_id FROM kc_local_repair UNION SELECT new_id FROM kc_local_repair);");
  // Stage 60: a fused pair is not a new deity. The original source row survives in kc_local_relation_source.
  const splitRows=[["RAW015453","21511","RAW000121","https://yaokami.jp/1390803/"],["RAW015073","21511","KAMI00046","https://jinja-net.jp/jinja-all/jsearch3all.php?jinjya=21511"]];
  db.run('CREATE TEMP TABLE kc_split_repair(old_id TEXT,shrine_id TEXT,new_id TEXT,source TEXT,PRIMARY KEY(old_id,shrine_id,new_id))');
  stmt=db.prepare('INSERT INTO kc_split_repair VALUES (?,?,?,?)');
  try{for(const row of splitRows){if(!brokenIds.has(row[0])||!names.has(row[2])||bad.test(names.get(row[2])))throw Error('Invalid split repair');stmt.run(row);}}finally{stmt.free();}
  db.run("INSERT INTO next_relation(group_id,shrine_id,state,has_attested,has_review) SELECT p.new_id,r.shrine_id,'要確認',r.has_attested,1 FROM kc_local_relation_source r JOIN kc_split_repair p ON p.old_id=r.group_id AND p.shrine_id=r.shrine_id WHERE NOT EXISTS(SELECT 1 FROM next_relation z WHERE z.group_id=p.new_id AND z.shrine_id=r.shrine_id); DELETE FROM next_place_order WHERE group_id IN (SELECT new_id FROM kc_split_repair); INSERT INTO next_place_order(group_id,pos,shrine_id) SELECT r.group_id,row_number() OVER(PARTITION BY r.group_id ORDER BY r.has_review,r.has_attested DESC,s.prefecture,s.name,s.id),r.shrine_id FROM next_relation r JOIN shrine s ON s.id=r.shrine_id WHERE r.group_id IN (SELECT new_id FROM kc_split_repair); UPDATE next_discovery SET n=(SELECT count(*) FROM next_relation r WHERE r.group_id=next_discovery.group_id),needs_review=coalesce((SELECT max(has_review) FROM next_relation r WHERE r.group_id=next_discovery.group_id),0) WHERE group_id IN (SELECT new_id FROM kc_split_repair);");
  // Stage 61: preserve individually checked evidence in the ordinary source panel, even when no old source row existed.
  const stage61Evidence=[
   ['20547','龗神','RAW015784','https://hotokami.jp/area/kochi/Hrgtk/Hrgtkty/Dkarz/81031/','旧資料の外字U+E055を青龍神社の併記と照合'],
   ['48472','龗神','RAW015784','https://hotokami.jp/area/niigata/Hkstk/Hkstktm/Dmkry/118393/','同一鎮座地・他の祭神7柱・外字U+E055の一致'],
   ['23740','龗大神','RAW012105','https://hotokami.jp/area/kagawa/Hratr/Hratrtm/Dysmy/91613/','外字U+E055を龗に復元。淤加美大神の別表記'],
   ['14251','早吸咩命','RAW010863','https://hotokami.jp/area/oita/Hyytk/Hyytktm/Dzgyt/136491/','同一鎮座地と他の祭神7柱が一致'],
   ['22337','高龗神','KAMI00105','https://www.kotaro-iseki.net/sumizumi/05-miyakubo.html','大山積神・雷神・高おかみ神の記載と照合。旧資料の第三神名に対応'],
   ['73159','夔神',stage61NewId,'https://www.yamanashi-jinjacho.or.jp/intro/search/detail/2084','旧資料の第四神名の有力候補。由緒に夔神信仰の記載あり。神社庁の主祭神は大山祇命・高龗神・別雷神の3柱']
  ];
  for(const [shrineId,label,groupId,url,note] of stage61Evidence){
   db.run("INSERT INTO next_relation_source VALUES (?,?,?,?,?,?)",[shrineId,label,groupId,url,'照合資料',note]);
  }
  for(const label of ['龗大神']){
   db.run("INSERT INTO next_search_name(group_id,name,search) SELECT 'RAW012105',?,? WHERE NOT EXISTS(SELECT 1 FROM next_search_name WHERE group_id='RAW012105' AND name=?)",[label,label,label]);
   db.run("INSERT INTO next_names(group_id,name,original_id,kind) SELECT 'RAW012105',?,'RAW012105','別表記' WHERE NOT EXISTS(SELECT 1 FROM next_names WHERE group_id='RAW012105' AND name=?)",[label,label]);
  }
 // Keep unresolved source groups and shrine links for future collation; do not treat them as named gods in lists.
 db.run('ALTER TABLE next_discovery RENAME TO kc_discovery_source; CREATE TEMP VIEW next_discovery AS SELECT d.rowid rowid,d.group_id,coalesce(l.label,d.name) name,d.reading,d.n,d.type,d.needs_review FROM kc_discovery_source d LEFT JOIN kc_restored_label l ON l.group_id=d.group_id WHERE l.group_id IS NOT NULL OR NOT EXISTS(SELECT 1 FROM kc_broken_name b WHERE b.group_id=d.group_id);');
  db.run("INSERT INTO next_search_name(group_id,name,search) SELECT l.group_id,l.label,l.label FROM kc_restored_label l WHERE NOT EXISTS(SELECT 1 FROM next_search_name x WHERE x.group_id=l.group_id AND x.name=l.label); UPDATE next_external SET query=(SELECT label FROM kc_restored_label WHERE group_id=id),query_detail=(SELECT label FROM kc_restored_label WHERE group_id=id)||' 神様 由来 読み方' WHERE kind='deity' AND id IN (SELECT group_id FROM kc_restored_label);");
 // Search aliases remain searchable; only the display of unreadable source labels is suppressed.
 const unusedFilter="name NOT LIKE '%?%' AND name NOT LIKE '%？%' AND name NOT LIKE '%�%' AND NOT EXISTS(SELECT 1 FROM kc_broken_name b JOIN kc_discovery_source d ON d.group_id=b.group_id WHERE d.name=name COLLATE BINARY)";
 // Unqualified name in correlated subquery would shadow outer column: qualify per query.
 const clean=(col)=>"NOT EXISTS(SELECT 1 FROM kc_broken_name b JOIN kc_discovery_source broken ON broken.group_id=b.group_id WHERE broken.name="+col+") AND instr("+col+",'?')=0 AND instr("+col+",'？')=0 AND instr("+col+",'�')=0";
 for(const [key,table] of [['v050Names','next_names'],['nextDisplayReadings','next_display_reading'],['identityReadingSources','next_reading_source']]){
  if(queries[key])queries[key]=queries[key].replace('WHERE group_id=?1','WHERE group_id=?1 AND '+clean(table+'.name'));
 }
 // Preserve raw source strings in database; use the repaired name or a neutral label in source panels.
 queries.stage3RelationSources="SELECT CASE WHEN EXISTS(SELECT 1 FROM kc_broken_name b JOIN kc_discovery_source d ON d.group_id=b.group_id WHERE d.name=r.source_name) THEN coalesce((SELECT label FROM kc_restored_label WHERE group_id=r.group_id),(SELECT name FROM next_discovery WHERE group_id=r.group_id),'祭神名未詳') ELSE r.source_name END source_name,r.group_id,r.url,r.level,r.note FROM next_relation_source r WHERE shrine_id=?1 ORDER BY source_name";
 // Shrine details can explicitly indicate missing identification rather than silently losing a source record.
 queries.v4ShrineGods="SELECT d.group_id id,d.name,d.reading,r.has_review needs_review,r.has_attested,r.state relation_state FROM next_relation r JOIN next_discovery d ON d.group_id=r.group_id WHERE r.shrine_id=?1 ORDER BY r.has_review,d.name,d.group_id";
 queries.kcUnidentifiedGods="SELECT count(*) n, sum(CASE WHEN l.label IS NULL THEN 1 ELSE 0 END) unidentified, group_concat(DISTINCT l.label) labels FROM next_relation r JOIN kc_broken_name b ON b.group_id=r.group_id LEFT JOIN kc_restored_label l ON l.group_id=r.group_id WHERE r.shrine_id=?1 AND l.group_id IS NULL";
 db.run('COMMIT');
 }catch(e){db.run('ROLLBACK');throw e;}
 return {broken:broken.length,merged:pairs.length,localLinks:db.exec('SELECT count(*) FROM kc_local_repair')[0].values[0][0],restored:db.exec('SELECT count(*) FROM kc_restored_label')[0].values[0][0],unresolved:db.exec('SELECT count(*) FROM kc_broken_name b WHERE NOT EXISTS(SELECT 1 FROM kc_repair_map m WHERE m.old_id=b.group_id) AND NOT EXISTS(SELECT 1 FROM kc_restored_label l WHERE l.group_id=b.group_id) AND EXISTS(SELECT 1 FROM next_relation r WHERE r.group_id=b.group_id)')[0].values[0][0]};
}


function repairLocalities(db){
 const bad=/[?？�\uE000-\uF8FF\u{F0000}-\u{FFFFD}\u{100000}-\u{10FFFD}]/u;
 // Shrine names: explicit IDs, reading-constrained normalization, or recorded kana when the kanji is uncertain.
 // Stage 59: https://nire.main.jp/rouman/dic/hsgaiji.htm ; https://www.kagojinjacho.or.jp/ ; https://kunishitei.bunka.go.jp/heritage/detail/101/00010355 ; https://www.hyogo-jinjacho.com/data/6320027.html ; https://www.hyogo-jinjacho.com/data/6322137.html ; https://www.pref.chiba.lg.jp/gakuji/shuukyou/houjin/yachiyo.html ; https://www.ikikankou.com/spot/10226 ; https://info.gbiz.go.jp/hojin/ichiran?hojinBango=2110005001377
 // Stage 58 sources: https://corporation.teraren.com/corporations/6490005001988 ; https://info.gbiz.go.jp/hojin/ichiran?hojinBango=7490005001987 ; https://www.nagano-jinjacho.jp/shibu/01hokusin/05kamiminochi/15097.htm ; https://adeac.jp/nagano-city/texthtml/d100090/ct00000009/ht003470 ; https://kunishitei.bunka.go.jp/heritage/detail/101/00014839 ; https://koumoujinja.jp/history/ ; https://info.gbiz.go.jp/hojin/ichiran?hojinBango=4080105004760 ; https://www.yamanashi-jinjacho.or.jp/intro/search/detail/7156 ; https://tottori-jinjacho.jp/pages/341/ ; https://www.town.yosano.lg.jp/assets/kouhou_yosano_2022-02.pdf
 const exact={"15628":"龗神社","177":"稗田神社","405":"波布比咩命神社","454":"笠䅣稲荷神社","837":"みか神社","996":"蘇我比咩神社","2603":"闇龗神社","2624":"龗神社","3485":"籰繰神社","3521":"伊古奈比咩命神社","4318":"白山比咩神社","4327":"鎁城八幡神社","4633":"薭田野神社","4732":"阿知江磯部神社","4963":"蹉跎神社","5343":"𡶌部神社","6002":"大日孁貴神社","6169":"沙欆神社","6190":"嵓上神社","6270":"大姤神社","6272":"和田御﨑神社","6389":"高龗神社","7245":"榺神社","7927":"靇神社","7929":"靇神社","8518":"槵觸神社","8969":"玖玉神社","8982":"こ玉神社","9419":"高龗神社","9423":"高龗神社","10281":"五百禩神社","12696":"槵田神社","14621":"乙咩神社","15706":"龗神社","19580":"闇龗神社","20793":"大瀧龗神社","21014":"闇龗神社","21083":"鸇神社","21540":"鷣神社","21586":"鷣神社","21626":"鷣神社","21638":"鷣神社","21676":"鷣神社","21679":"鷣神社","21697":"鷣神社・八王子神社","21924":"鷣神社","21929":"鷣神社","21932":"鷣神社","21937":"鷣神社","21941":"鷣神社","22365":"姫子島神社","25201":"大日孁神社","25205":"高靇神社","26506":"高龗神社","27708":"高龗神社","30089":"峴神社","31068":"䖝井神社","31303":"日御﨑神社","32048":"箭簳神社","37184":"觱篥神社","37453":"艗神社","37564":"㯮椒神社","38791":"鶯関神社","38829":"龗神社","39487":"龗神社","40061":"鸕鷀神社","40183":"靏ケ尾神社","40434":"橃枳神社","43227":"宮村岩部神社","45898":"炕山神社","47208":"金刀比羅神社","47211":"金刀比羅神社","47683":"早鸕神社","52603":"二子神社","53034":"頤気神社","53348":"大嶹社","53718":"頤気神社","54085":"龗神社","57000":"波布比咩命神社","57128":"哆胡神社","57501":"清孿神社","58002":"薩埵神社","58742":"谺𬤲石神社","60715":"鳴海杻神社","60875":"楉埜神社","61907":"磤玖娜社","61961":"曬稿社","62455":"胷形神社","62841":"鰞山神社","66113":"五所神社","68029":"霻霳神社","68032":"儛草神社","71200":"草野神社","72184":"秈荷神社","74110":"鸕鷀嶋神社","74127":"剗海神社","75912":"小梥神社","76492":"高龗神社","76970":"琯𣲓神社","77035":"靇神社","78586":"蛟蝄神社","78630":"蛟蝄神社","78776":"高津比咩神社","79570":"髙靇神社","81989":"大頭竜神社"};
 // Only preserve exact entries where a spelling is independently supported or an unambiguous conventional restoration.
 // Both previously kana-only shrine names have been verified: https://www.city.fukutsu.lg.jp/soshiki/bunkazai/bunkazai/1/1/1/1084.html ; https://niigata-jinjacho.jp/shrine_niigata/search.php?area=15227&keyword=&num=10&page=3
 const addressRules=[
 ['京都府亀岡市?野町','京都府亀岡市稗田野町'],['京都府亀岡市?田野町','京都府亀岡市稗田野町'],
 ['福岡町開?616','福岡町開馞616'],['弥彦村大字?穴','弥彦村大字魵穴'],['小千谷市大字?生','小千谷市大字薭生'],
 ['富士見町富士見?木','富士見町富士見芓木'],['村山市大字?山','村山市大字櫤山'],
 ['櫛引町大字?代','櫛引町大字𣗄代'],['小名部字?畑','小名部字葈畑'],
 ['矢祭町大字大?字町','矢祭町大字大垬字町'],['石越町南郷字?台','石越町南郷字鰢台'],
 ['前橋市?島町','前橋市橳島町']
 ];
 const repairedAddress=value=>{let v=value||'';for(const [a,b] of addressRules)v=v.split(a).join(b);return v;};
 const normalizedName=(id,name,reading)=>{
  if(exact[id])return [exact[id],'name'];
  if(/^白山比[?？](?:能)?(?:神社|社)$/u.test(name)||/白山比[?？](?:神社|社)$/u.test(name))return [name.replace('比?','比咩').replace('比？','比咩'),'standard'];
  if(/^(?:大日|豊日|日)[?？\uE081]/u.test(name)&&/ひるめ/u.test(reading))return [name.replace(/[?？\uE081]/u,'孁'),'standard'];
  if(/^高[?？](?:神社|社)$/u.test(name)&&/^たかお(?:[かが]み|じんじゃ)/u.test(reading))return [name.replace(/[?？]/u,'龗'),'standard'];
  if(/^闇[?？]神社$/u.test(name)&&/^くらお(?:かみ|じんじゃ)/u.test(reading))return ['闇龗神社','standard'];
  if(/^比[?？]/u.test(name)&&/^ひめ/u.test(reading))return [name.replace(/[?？]/u,'咩'),'standard'];
  if(/比[?？]/u.test(name)&&/ひめ/u.test(reading))return [name.replace(/比[?？]/u,'比咩'),'standard'];
  if(reading&&!bad.test(reading))return [reading.replace(/じんじゃ$/u,'神社').replace(/じんしゃ$/u,'神社').replace(/しゃ$/u,'社'),'kana'];
  return [null,'unresolved'];
 };
 const nameRows=db.exec('SELECT id,name,reading FROM shrine')[0].values.filter(r=>bad.test(r[1]));
 const addresses=db.exec('SELECT shrine_id,original_address,modern_candidate FROM next_address')[0].values.filter(r=>bad.test(r[1]||'')||bad.test(r[2]||''));
 let exactCount=0,standardCount=0,kanaCount=0,addrCount=0;
 db.run('BEGIN');
 try{
 db.run('CREATE TEMP TABLE kc_shrine_name_source(id TEXT,original_name TEXT,display_name TEXT,method TEXT); CREATE TEMP TABLE kc_address_source(shrine_id TEXT,original_address TEXT,modern_candidate TEXT);');
 const sn=db.prepare('INSERT INTO kc_shrine_name_source VALUES(?,?,?,?)');
 const an=db.prepare('INSERT INTO kc_address_source VALUES(?,?,?)');
 try{
 for(const [id,name,reading] of nameRows){
  const [newName,method]=normalizedName(id,name,reading||'');
  if(!newName||bad.test(newName))continue;
  sn.run([id,name,newName,method]);
  db.run('UPDATE shrine SET name=? WHERE id=?',[newName,id]);
  if(id==='66113')db.run('UPDATE shrine SET reading=? WHERE id=?',['ごしょじんじゃ',id]);
  db.run('UPDATE next_search_shrine SET body=replace(body,?,?)||? WHERE shrine_id=?',[name,newName,newName.normalize('NFKC'),id]);
  db.run("UPDATE next_external SET query=replace(query,?,?),query_detail=replace(query_detail,?,?),map_query=replace(map_query,?,?) WHERE kind='shrine' AND id=?",[name,newName,name,newName,name,newName,id]);
  if(method==='kana')kanaCount++;else if(method==='standard')standardCount++;else exactCount++;
 }
 for(const [id,original,modern] of addresses){
  const a=repairedAddress(original),m=repairedAddress(modern);
  if(bad.test(a)||bad.test(m))continue;
  an.run([id,original,modern]);
  db.run('UPDATE next_address SET original_address=?,modern_candidate=? WHERE shrine_id=?',[a,m,id]);
  for(const [old,v] of [[original,a],[modern,m]]){
   if(!old||old===v)continue;
   db.run('UPDATE next_search_address SET body=replace(body,?,?)||? WHERE shrine_id=?',[old,v,v.normalize('NFKC'),id]);
   db.run("UPDATE next_external SET query=replace(query,?,?),query_detail=replace(query_detail,?,?),map_query=replace(map_query,?,?) WHERE kind='shrine' AND id=?",[old,v,old,v,old,v,id]);
  }
  addrCount++;
 }
 // Stage 61: individually checked current addresses. Preserve historical source, searchable current address and its source URL.
 const currentAddresses=[
 ['1007','千葉県千葉市花見川区長作町779','https://hiroba.jinja.ne.jp/ycDB/Board.cgi/001/db/ycDB-pc-jinja_detail.html?mode:search=1&search:expr=%5E%24&search:field=jinja_id&search:method=1&search:word=1101'],
 ['22337','愛媛県今治市宮窪町早川594番地','https://ehime-jinjacho.jp/jinja/?p=1550'],
 ['77072','茨城県神栖市深芝2592番地','https://www.ibarakiken-jinjacho.or.jp/ibaraki/rokko/kamisu.html']
 ];
 db.run('CREATE TEMP TABLE kc_current_address_source(shrine_id TEXT,modern_candidate TEXT,source TEXT)');
 for(const [id,correct,url] of currentAddresses){
  const row=db.exec("SELECT original_address,modern_candidate FROM next_address WHERE shrine_id='"+id+"'")[0].values[0];
  an.run([id,row[0],row[1]]);
  db.run("INSERT INTO kc_current_address_source VALUES(?,?,?)",[id,correct,url]);
  db.run("UPDATE next_address SET modern_candidate=?,state='現住所照合済' WHERE shrine_id=?",[correct,id]);
  db.run("UPDATE next_search_address SET body=body||? WHERE shrine_id=?",[correct,id]);
  db.run("UPDATE next_external SET query=replace(query,?,?),query_detail=replace(query_detail,?,?),map_query=replace(map_query,?,?) WHERE kind='shrine' AND id=?",[row[0],correct,row[0],correct,row[0],correct,id]);
  // Old coordinates may identify the wrong city block; clear them for these changed addresses, pending re-geocoding.
  db.run("UPDATE next_coordinate SET lat=NULL,lon=NULL,status='未取得',source='',site_lat=NULL,site_lon=NULL,site_status='未確認',site_source='',site_license='' WHERE shrine_id=?",[id]);
 }
 }finally{sn.free();an.free();}
 db.run('COMMIT');
 }catch(e){db.run('ROLLBACK');throw e;}
 return {shrineNames:nameRows.length,exactCount,standardCount,kanaCount,addresses:addresses.length,addrCount};
}

async function start(url,file){
 send('progress',{message:'全国の神社データを読み込んでいます'});
 let buf;
 if(file instanceof Blob){buf=await file.arrayBuffer();}else{
 const r=await fetch(url,{cache:'no-cache'});
 if(!r.ok)throw Error('全国データがまだ配置されていません（HTTP '+r.status+'）');
 buf=await r.arrayBuffer();}
 if(buf.byteLength!==21426033)throw Error('全国データの容量が一致しません。正しい全国データファイルを選んでください。');
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),x=>x.toString(16).padStart(2,'0')).join('');
 if(digest!=='d01399f842a3f3cf7ed8b250a7de8799f972ff7db333f27a91b76ab7c32cc352')throw Error('全国データの整合性検査に失敗しました。');
 let bytes=new Uint8Array(buf);
 if(bytes[0]===31&&bytes[1]===139){
  if(!self.DecompressionStream)throw Error('最新のChromeまたはSafariで開いてください');
  buf=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 }
 bytes=new Uint8Array(buf);
 const dec=new TextDecoder();
 if(dec.decode(bytes.subarray(0,7))!=='KCWEB1\n')throw Error('全国データの形式が違います');
 const len=new DataView(buf).getUint32(7,true);
 if(len<=0||len>2000000||11+len>=buf.byteLength)throw Error('全国データのヘッダーが不正です');
 const meta=JSON.parse(dec.decode(bytes.subarray(11,11+len)));
 if(meta.format!=='KCWEB1')throw Error('データ版が不正です');
 queries=meta.queries;
 Object.assign(queries,{"bookCatalog":"SELECT d.group_id id,d.name,d.reading,d.n,d.type FROM next_discovery d WHERE (d.type='canonical' OR instr('|'||?2||'|','|'||d.group_id||'|')>0) AND instr(d.name,'?')=0 AND instr(d.name,'�')=0 AND (?1='' OR instr(d.name,?1)>0 OR instr(d.reading,?1)>0 OR EXISTS(SELECT 1 FROM next_search_name x WHERE x.group_id=d.group_id AND instr(x.search,?1)>0)) ORDER BY CASE WHEN d.type='canonical' THEN 0 ELSE 1 END,d.n DESC,d.group_id","bookNearby":"WITH area AS (SELECT shrine_id,coalesce(site_lat,lat) y,coalesce(site_lon,lon) x FROM next_coordinate WHERE coalesce(site_lat,lat) BETWEEN CAST(?1 AS REAL) AND CAST(?2 AS REAL) AND coalesce(site_lon,lon) BETWEEN CAST(?3 AS REAL) AND CAST(?4 AS REAL)), hits AS (SELECT r.group_id, count(*) local_n FROM area JOIN next_relation r USING(shrine_id) WHERE r.has_review=0 AND instr('|'||?5||'|','|'||r.group_id||'|')=0 GROUP BY r.group_id) SELECT d.group_id id,d.name,d.reading,d.n,h.local_n FROM hits h JOIN next_discovery d USING(group_id) WHERE d.type='canonical' ORDER BY h.local_n DESC,d.group_id LIMIT 30"});
 send('progress',{message:'全国検索のデータベースを準備しています'});
 importScripts(cdn+'sql-wasm.js');
 const SQL=await initSqlJs({locateFile:f=>cdn+f});
 db=new SQL.Database(bytes.subarray(11+len));
 buf=null;bytes=null;
 db.run(meta.rebuild);
 const counts=['shrine','next_discovery','next_relation','next_unconnected_reason'].map(t=>db.exec('SELECT count(*) FROM '+t)[0].values[0][0]);
 if(counts[0]!==meta.counts.shrines||counts[1]!==meta.counts.groups||counts[2]!==meta.counts.relations||counts[3]!==meta.counts.unconnected)throw Error('全国データの件数が一致しません');
 const localities=repairLocalities(db);
 console.info('Locality repair:',localities);
 const repaired=repairDeityNames(db,queries);
 console.info('Deity name repair:',repaired);
 const gr=await fetch(new URL('genealogy.js',self.location.href),{cache:'no-cache'});
 if(!gr.ok)throw Error('系譜情報を読み込めませんでした。再読み込みしてください。');
 const code=await gr.text();
 let cleanHtml=meta.html;
 const uiTextPatches=[["神さまコネクト｜全国版試用","神さまコネクト"],["ゲージ目安は暫定です。",""],["ブラウザ試用版では実際のGPS認定・ポイント加算を行いません。</p><button class=\"secondary\" data-act=\"kcaddresstest\">住所照合の試験（加算なし）</button><button class=\"more\" disabled>参拝しました</button>","このブラウザでは参拝記録・ポイント加算は利用できません。</p>"],["共有サーバー未接続の試用版です。投稿は端末内保存のみ。承認・初記録認定はまだ行いません。","情報提供の記録はこの端末に保存され、外部には送信されません。"],["資料画像のアップロードは共有サーバー接続後に対応します。現段階では文字資料を保存できます。","情報は文字で記録できます。"],["全国共有・審査は未接続です。現段階では送信されていません。","この端末に保存した情報は外部に送信されません。"],["共有・復元機能は未実装。端末内記録の控えを取得できます。","この端末の記録をファイルに保存できます。"],["全国DB第14版候補。未確認の資料を含む非公開試用版。公開利用条件は未確認です。","全国の神社・祭神に関する収録情報には未確認の資料が含まれます。資料の公開利用条件は未確認です。"],["全国共有・審査は未接続のため、仮記録は端末内に保存されています。","仮記録はこの端末に保存されています。"],["現在は未送信です。確定ポイント・満願にはまだ加算されません。","確定ポイント・満願には加算されません。"],["現在は外部へ送信しません。","外部には送信しません。"],["提供内容は承認前に公開しません。","記録は外部へ送信されません。"]];
 for(const [before,after] of uiTextPatches){if(cleanHtml.includes(before))cleanHtml=cleanHtml.replaceAll(before,after);}
 cleanHtml=cleanHtml.replace(/\+panel\(`<form id="kcprofile"[\s\S]*?<\/form>`\)(?=\+panel\(`<h2>記録の保存)/,'');
 const headerBefore='<header><button data-act="home">神さまコネクト</button><small>神さまと出会い、会いに行く</small></header>';
 const headerAfter='<header class="kc-shared-nav"><button type="button" id="kc-nav-back" data-act="back" aria-label="前の画面に戻る" hidden>‹ 戻る</button><button type="button" data-act="home" class="kc-nav-title">神さまコネクト</button><button type="button" id="kc-nav-home" data-act="home" aria-label="ホームに戻る" hidden><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m3 10 9-7 9 7v10h-6v-7H9v7H3z"/></svg> ホーム</button></header>';
 const navBefore="function backBtn(){return stack.length?\`<div class=\"back\">\${b('back','','‹ 戻る','text')}</div>\`:''}";
 const navAfter="function backBtn(){const a=document.getElementById('kc-nav-back'),b=document.getElementById('kc-nav-home');if(a)a.hidden=state.page==='home'||!stack.length;if(b)b.hidden=state.page==='home';return ''}";
 if(!cleanHtml.includes(headerBefore)||!cleanHtml.includes(navBefore))throw Error('画面構成が一致しません');
 cleanHtml=cleanHtml.replace(headerBefore,headerAfter).replace(navBefore,navAfter);
 cleanHtml=cleanHtml.replace('</head>','<style>.kc-shared-nav{position:sticky;top:0;z-index:1000;display:grid;grid-template-columns:1fr auto 1fr;gap:4px;align-items:center;padding:4px 10px;background:#FAF8F3}.kc-shared-nav button{min-height:44px;white-space:nowrap;font-size:clamp(12px,3.5vw,15px);padding:4px}.kc-shared-nav button[hidden]{display:block!important;visibility:hidden;pointer-events:none}.kc-shared-nav .kc-nav-title{grid-column:2}.kc-shared-nav #kc-nav-back{justify-self:start}.kc-shared-nav #kc-nav-home{justify-self:end;display:flex;align-items:center;gap:3px}</style></head>');
 const bookCode="\n(function(){\n'use strict';\nconst themes=[\n ['mikoto','三貴子',[1,54,2],'古事記・伊邪那岐神の禊'],\n ['munakata','宗像三女神',[38,13,39],'宗像大社の三女神'],\n ['sumiyoshi','住吉三神',[30,29,31],'住吉大社の三神'],\n ['watatsumi','綿津見三神',[76,75,74],'古事記・伊邪那岐神の禊'],\n ['zoka','造化三神',[40,43,44],'古事記・天地初発']\n].map(([id,name,nums,source])=>({id,name,ids:nums.map(n=>'KAMI'+String(n).padStart(5,'0')),source}));\nconst old=renderKC;\nconst style=document.createElement('style');\nstyle.textContent='.kc-book-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;background:#eeebe2;padding:3px;border-radius:12px;margin:12px 0}.kc-book-tabs button{font-size:clamp(12px,3.4vw,16px);min-height:46px;padding:5px 2px;white-space:normal;background:transparent;color:#403a33;border:0}.kc-book-tabs button.selected{background:#fff;border:1px solid #dfdcd3;border-radius:9px}.kc-book-filters{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.kc-book-filters button{min-height:40px;font-size:13px;padding:5px 12px}.kc-book-card button.text{white-space:normal;text-align:left}.kc-book-card h3{margin:0 0 3px}.kc-book-card .kcflex{min-width:0}.kc-book-count{font-variant-numeric:tabular-nums;color:#81796b}.kc-book-theme{width:100%;text-align:left;display:flex;justify-content:space-between;align-items:center;background:transparent;color:#403a33;border:0;padding:2px 0;font-size:17px;font-weight:600}.kc-book-card.kc-met{border-color:#b19251}.kc-book-status{display:block;margin-top:7px;color:#81796b}.kc-book-status.kc-met{color:#846b33;font-weight:600}';\ndocument.head.append(style);\nconst tab=(attr,val,label,selected)=>'<button type=\"button\" '+attr+'=\"'+esc(val)+'\" class=\"'+(selected?'selected':'secondary')+'\" aria-pressed=\"'+selected+'\">'+esc(label)+'</button>';\nconst tabs=st=>'<div class=\"kc-book-tabs\">'+[['list','神さま一覧'],['tour','神さま巡り'],['next','次の出会い']].map(([k,n])=>tab('data-book-tab',k,n,(st.bookTab||'list')===k)).join('')+'</div>';\nconst catalog=async(q='')=>Q('bookCatalog',q,[...godsSeen()].join('|'));\nconst progress=(t,seen)=>t.ids.filter(id=>seen.has(id)).length;\nconst status=(g,seen)=>seen.has(g.id)?'出会った神さま':'まだ出会っていない神さま';\nfunction card(g,seen,extra=''){let met=seen.has(g.id);return panel('<div class=\"kcline\">'+icon('book',met?KC.gold:'#9d998e',30)+'<div class=\"kcflex\"><h3>'+b('god',g.id,g.name,'text')+'</h3>'+(g.reading?'<small>'+esc(g.reading)+'</small>':'')+'</div>'+(fav(g.id)?icon('heart',KC.pink,22):'')+'</div><small class=\"kc-book-status '+(met?'kc-met':'')+'\">'+status(g,seen)+(met?'・'+pts(allPoints().filter(p=>p.id===g.id))+' pt':'')+'</small>'+extra,'kc-book-card'+(met?' kc-met':''));}\nfunction themeCard(t,by,seen){let n=progress(t,seen);return panel('<button type=\"button\" class=\"kc-book-theme\" data-book-theme=\"'+t.id+'\"><span>'+esc(t.name)+'</span><span class=\"kc-book-count\">'+n+' / '+t.ids.length+' ›</span></button><p class=\"sub\">'+esc(t.ids.map(id=>by.get(id)?.name||'').filter(Boolean).join('・'))+'</p>'+bar(n,t.ids.length,KC.gold));}\ncustomPages.add('booktheme');\nrenderKC=async function(st){\n if(st.page!=='book'&&st.page!=='booktheme')return old(st);\n const seen=godsSeen(), head=backBtn()+heading('神さま図鑑','book',KC.gold), all=await catalog(),by=new Map(all.map(g=>[g.id,g]));\n if(st.page==='booktheme'){const t=themes.find(x=>x.id===st.id);if(!t)return head+'<p>収集テーマが見つかりません。</p>';let n=progress(t,seen);return backBtn()+heading(t.name,'book',KC.gold)+panel(metric('出会った神さま',n,'／'+t.ids.length+'柱')+bar(n,t.ids.length,KC.gold)+'<p class=\"sub\">'+esc(t.source)+'</p>')+t.ids.map(id=>by.has(id)?card(by.get(id),seen):'').join('');}\n const base=head+panel(two(metric('出会った神さま',seen.size,'柱'),metric('参拝した神社',visitedShrines().size,'社',KC.green)))+tabs(st);\n const section=st.bookTab||'list';\n if(section==='tour')return base+themes.map(t=>themeCard(t,by,seen)).join('');\n if(section==='next'){\n  let h=base+panel('<h2>近くで出会える神さま</h2><p class=\"sub\">現在地から約5km四方の登録座標を基に探します。</p><button type=\"button\" class=\"secondary\" data-book-near>現在地から探す</button>'+(st.bookNotice?'<p class=\"sub\">'+esc(st.bookNotice)+'</p>':''));\n  if(st.bookBounds){let rows=await Q('bookNearby',...st.bookBounds,[...seen].join('|'));h+=rows.length?rows.map(g=>card(g,seen,'<small>周辺の祭祀神社 '+g.local_n+'社（登録座標）</small>')).join(''):'<p class=\"sub\">周辺に該当する神さまが見つかりません。</p>';}\n  h+='</section>'.slice(0,0);\n  const remaining=themes.filter(t=>progress(t,seen)>0&&progress(t,seen)<t.ids.length);\n  h+=panel('<h2>神さま巡りの続き</h2>'+(remaining.length?remaining.map(t=>'<button class=\"secondary kcnav\" data-book-theme=\"'+t.id+'\">'+esc(t.name)+' '+progress(t,seen)+'／'+t.ids.length+'柱 ›</button>').join(''):'<p class=\"sub\">神さま巡りから出会いたい神さまを探しましょう。</p>'+ '<button class=\"secondary\" data-book-tab=\"tour\">神さま巡りを見る</button>'));\n  const related=themes.filter(t=>t.ids.some(id=>seen.has(id)||fav(id)));\n  let ids=[...new Set(related.flatMap(t=>t.ids))].filter(id=>!seen.has(id)&&by.has(id));\n  h+=panel('<h2>ゆかりのある神さま</h2>'+(ids.length?'<p class=\"sub\">出会った神さま・推し神さまと同じ収集テーマの神さま</p>':'<p class=\"sub\">神話や系譜から新しい神さまを探す</p>')+nav('genealogy','神さまの系譜を見る'))+ids.map(id=>card(by.get(id),seen)).join('');\n  return h;\n }\n let q=st.q||'', mode=st.mode==='seen'||st.mode==='unseen'?st.mode:'all';\n let rows=q?await catalog(q.normalize('NFKC').trim()):all;\n rows=rows.filter(g=>mode==='all'||(mode==='seen'?seen.has(g.id):!seen.has(g.id)));\n let offset=st.offset||0;\n return base+'<form id=\"kcbooksearch\"><input name=\"q\" placeholder=\"神名・読み方\" value=\"'+esc(q)+'\"><button>検索</button></form><div class=\"kc-book-filters\">'+[['all','すべて'],['seen','出会った'],['unseen','まだ出会っていない']].map(([k,n])=>tab('data-book-mode',k,n,mode===k)).join('')+'</div><p class=\"sub\">代表神名を中心に掲載・'+rows.length+'柱</p>'+rows.slice(offset,offset+40).map(g=>card(g,seen)).join('')+(!rows.length?'<p class=\"sub\">該当する神さまがありません。</p>':'')+(rows.length>offset+40?b('kcnext','','次の40件','secondary more'):'')+(offset?b('kcprev','','前の40件','secondary more'):'');\n};\ndocument.addEventListener('click',e=>{\n const el=e.target.closest('[data-book-tab],[data-book-mode],[data-book-theme],[data-book-near]');if(!el)return;\n const st=state;if(st.page!=='book'&&st.page!=='booktheme')return;e.preventDefault();\n if(el.hasAttribute('data-book-tab')){st.bookTab=el.dataset.bookTab;st.offset=0;render();scrollTo(0,0);}\n else if(el.hasAttribute('data-book-mode')){st.mode=el.dataset.bookMode;st.offset=0;render();}\n else if(el.hasAttribute('data-book-theme'))push({page:'booktheme',id:el.dataset.bookTheme});\n else{if(!navigator.geolocation){st.bookNotice='この端末では位置情報を利用できません。';render();return;}st.bookNotice='現在地を確認しています。';render();navigator.geolocation.getCurrentPosition(p=>{if(state!==st)return;let a=p.coords.latitude,b=p.coords.longitude,d=.045,x=d/Math.max(.2,Math.cos(a*Math.PI/180));st.bookBounds=[a-d,a+d,b-x,b+x].map(String);st.bookNotice='現在地周辺の神さま';render();},()=>{if(state!==st)return;st.bookNotice='位置情報を取得できませんでした。位置情報の許可を確認してください。';render();},{timeout:15000});}\n});\nif(state.page==='book')render();\n})();";
 const conciseUiPatches=[["全国の祭祀実態や神格・ご利益の確定を意味しません。参拝前に神社の公式情報をご確認ください。",""],["要確認フラグなし（確定を意味しません）",""],["要確認フラグなし","確認待ちなし"],["祭神対応すべて要確認","祭神情報の確認待ち"],["祭神対応一部要確認","一部の祭神情報が確認待ち"],["神名の表記・歴史資料との接点（人物・神格の同定は未確定）","神名・歴史資料との関わり"],["資料に異なる記載もあるため、","資料によって祭神の記載が異なります。"],["資料に確認が必要な記載があるため、","祭神情報の確認待ち"],["祭神は参拝前に神社でご確認ください。",""],["住所は収録資料による表記です。現在の所在地は地図・公式情報でご確認ください。","旧住所・資料記載の住所"],["一部の祭神情報は参拝前にご確認ください。",""],["神格・神徳が分からない神名も、祭神記録から探せます。収録資料上の分布であり、特定の神社だけに祀られると断定するものではありません。","神名や祀られている神社の特徴から探す"],["祭神記録に基づく探索テーマです。仕事・趣味・願いのタグとは別の検索です。神社数・確認状態は全国の収録記録に基づきます。","祀られている神社の特徴から神さまを探す"],["祭神記録の分布（収録資料上の情報）","祀られている神社"],["一神名群のみの祭神記録がある神社","一柱の祭神が記録されている神社"],["複数神名群の祭神記録がある神社","複数の祭神が記録されている神社"],["参拝先の資料 ","祀られている神社 "],["参拝先の資料なし","神社情報なし"],["該当する記録の例（最大3社）。下の参拝先一覧では地域以外の探索条件を解除し、ほかの神社も確認できます。",""],["同じ神社に記録された別の祭神の主題に基づく接点です。神社を開くと祭神一覧を確認できます。","同じ神社に祀られている神さまとの関わり"],["社の資料があります。","社の神社情報"],["参拝先の資料はまだありません。","神社情報がありません。"],["町字代表点は神社の実際の所在地ではありません。神社固有の参考地点も現地未確認です。座標未収録の神社は対象外です。","町字の概算地点を含みます。"],["神社固有の参考地点（現地未確認）","神社の参考地点"],["町字概算座標（神社位置未確認）","町字の概算地点"],["。実際の所在地は未確認です。",""],["。現在の所在地は未確認です。",""],["。神社の公式情報でご確認ください。",""],["神社固有の参考座標が未登録です。鎮座地情報の確認をお願いします。","神社の位置情報がありません。"],["詳細地図はOpenStreetMapへ表示範囲が送信されます。現在地は許可された場合に端末内で取得し、検索範囲のみローカルAPIに渡します。","地図の表示範囲はOpenStreetMapに送信されます。"],["分類別ゲージは重複表示あり。総計は重複加算しません。",""],["読み未確認",""],["公開用ニックネーム（将来用）","ニックネーム"],["撮影・立入制限を尊重してください。","撮影・立入禁止の場所にご注意ください。"],["全国の神社・祭神に関する収録情報には未確認の資料が含まれます。資料の公開利用条件は未確認です。","神社・祭神の情報は各収録資料に基づきます。"],["参拝時のみ測位。通常参拝では判定距離と精度のみ保存します。鎮座地未確認の仮記録を選択した場合は位置確認資料として測位座標を端末内に保存します。外部には送信しません。","参拝時に位置情報を取得します。通常の記録では距離と測位精度を、位置確認の記録では座標も端末に保存します。外部には送信しません。"],["この端末に保存した情報は外部に送信されません。","情報は端末に保存されます。"],["確定ポイント・満願には加算されません。","ポイント加算対象外です。"],["（仮集計・確定ポイントに含めません）","（加算前）"],["仮ポイント：","確認待ちのポイント："],["（確定前）",""],["鎮座地未確認・仮記録（端末内）","位置確認待ち"],["神社の正確な鎮座地が未確認です。仮記録はこの端末に保存されています。","位置確認待ちの参拝記録です。"]];
 for(const [before,after] of conciseUiPatches)cleanHtml=cleanHtml.replaceAll(before,after);
 cleanHtml=cleanHtml.replaceAll('<p class="sub"></p>','').replaceAll('<div class="sub"></div>','');
 const conciseGenealogyPatches=[["『古事記』等が伝える神話上の系譜。歴史的・生物学的血縁の実証を意味しません。","『古事記』などに伝わる神々の系譜。"],["親神・子神として記される神さまを探す。禊や誓約による生成は個別ページで区別する。","親神・子神をたどる。"],["収録：",""],["件。未収録の関係もあります。","件"],["皇統譜に基づく公的系図の記載を整理したものです。古代の系譜には史料上の不確実性があります。男系は父をたどる系統を指し、女性天皇も含みます。重祚は代数別に表示します（35・37代、46・48代）。","皇統譜に基づく父系の系譜。古代の系譜には伝承を含みます。"],["宮内庁系図に掲載された父系関係を表示。古代の記載は伝承を含み、すべての血縁が史学的に実証されているわけではありません。","宮内庁の系図に基づきます。古代の系譜には伝承を含みます。"],["子（収録範囲）","子"],["関係未収録","関係する神さまの情報がありません。"]];
 let conciseCode=code;for(const [before,after] of conciseGenealogyPatches)conciseCode=conciseCode.replaceAll(before,after);
 cleanHtml=cleanHtml.replace("gs=await Q('v4ShrineGods',st.id),coord=", "gs=await Q('v4ShrineGods',st.id),missingGods=await one('kcUnidentifiedGods',st.id),coord=");
 cleanHtml=cleanHtml.replace("<h2>祀られている神様</h2>${gs.map","<h2>祀られている神様</h2>${missingGods?.labels?missingGods.labels.split(',').map(label=>'<div class=\"card\">'+esc(label)+'</div>').join(''):''}${missingGods?.unidentified?'<p class=\"sub\">祭神名未詳</p>':''}${gs.map");
 const html=cleanHtml.replace('</body>','<script>'+(conciseCode+'\n'+bookCode).replace(/<\/script/gi,'<\\/script')+'</script></body>');
 send('ready',{html,counts});
}
onmessage=async e=>{
 const p=e.data;
 if(p.type==='start'){try{await start(p.url,p.file)}catch(error){send('fatal',{message:String(error.message||error)})}return}
 if(p.type==='query'){
  let stmt;
  try{
   if(!db||!Object.prototype.hasOwnProperty.call(queries,p.key)||!Array.isArray(p.args))throw Error('検索条件が不正です');
   stmt=db.prepare(queries[p.key]);stmt.bind(p.args.map(String));
   const rows=[];while(stmt.step())rows.push(stmt.getAsObject());
   const damaged=/[?？�\uE000-\uF8FF\u{F0000}-\u{FFFFD}\u{100000}-\u{10FFFD}]/u;
   const deityNameQueries=new Set(['v4List','v4Profile','v4ShrineGods','v050Names','nextDisplayReadings','identityDescriptions','identityReadingSources','uiGodList','geoList','exploreList','bookCatalog','bookNearby']);
   if(deityNameQueries.has(p.key)){
    for(let i=rows.length-1;i>=0;i--){const row=rows[i];if(typeof row.name==='string'&&damaged.test(row.name)){rows.splice(i,1);continue;}if(typeof row.reading==='string'&&damaged.test(row.reading))row.reading='';}
   }
   for(const row of rows){if(typeof row.source_name==='string'&&damaged.test(row.source_name))row.source_name='祭神名未詳';}
   send('result',{id:p.id,rows});
  }catch(error){send('result',{id:p.id,error:String(error.message||error)})}finally{if(stmt)stmt.free()}
 }
};