# Stage 61: 祭神文字化け個別校合（2026-12-18）

Stage 60 の残存11祭神関連を個別に確認。元の KCWEB1 データは保全し、検索時に修正する。
元資料 jinja-net の各ページでも対象文字が ASCII の疑問符に変わっていたため、文字コードの単純変換では復元できない。

## 修正済み

| 神社ID | 神社 | 照合後の表記 | 根拠・判断 |
|---|---|---|---|
| 20547 | 雨ｹ谷神社 | 龗神 | [同一住所の外字 U+E055](https://hotokami.jp/area/kochi/Hrgtk/Hrgtkty/Dkarz/81031/) |
| 48472 | 諏訪社 | 龗神 | [同一住所・他の祭神7柱と外字 U+E055 が一致](https://hotokami.jp/area/niigata/Hkstk/Hkstktm/Dmkry/118393/) |
| 23740 | 大水上神社 | 龗大神（淤加美大神） | [同一住所の外字 U+E055](https://hotokami.jp/area/kagawa/Hratr/Hratrtm/Dysmy/91613/) |
| 14251 | 八幡社 | 早吸咩命 | [同一住所・他の祭神7柱と一致](https://hotokami.jp/area/oita/Hyytk/Hyytktm/Dzgyt/136491/) |
| 22337 | 真宮明神社 | 高龗神 | [宮窪町早川の大山積神・雷神・高おかみ神](https://www.kotaro-iseki.net/sumizumi/05-miyakubo.html) を照合。[神社庁](https://ehime-jinjacho.jp/jinja/?p=1550)の主祭神は大山津見命 |
| 73159 | 山梨岡神社 | 夔神 | [山梨県神社庁の由緒](https://www.yamanashi-jinjacho.or.jp/intro/search/detail/2084) に夔神信仰・夔神木像の記載。[県文化財資料](https://www.pref.yamanashi.jp/bunka/bunkazaihogo/bunkazai_data/yamanashinobunkazai_kb0004.html) は主祭神3柱と記載。旧資料の第四神名の有力候補として要確認を保持 |

U+E055 の校合元：[青龍神社の「外字・龗神」併記](https://hotokami.jp/area/ibaraki/Htzty/Htztytk/Daaay/120784/)。

## 残存5件（推測で確定しない）

| 神社ID | 神社 | 元資料の破損祭神 | 現住所・調査先 |
|---|---|---|---|
| 14349 | 日吉神社 | ?神 | 大分県玖珠郡玖珠町大字日出生2202。大山祇神・大国主命と併祀。大分県神社明細牒、玖珠町史 |
| 77040 | 平泉神社 | ?神 | 茨城県神栖市平泉2636。[参拝者投稿](https://hotokami.jp/area/ibaraki/Htzty/Htztytk/Daaay/146678/90028/)に天照皇大神の記載があるが、破損した一字の神名とは対応せず、別資料で要照合 |
| 84482 | 増森神社 | ?神 | 埼玉県越谷市増森1892。[旧水神社、罔象女神など10神](https://tesshow.jp/saitama/koshigaya/shrine_mashimori_mashimori.html)。残り9柱は元資料に存在。埼玉県神社明細帳・『埼玉の神社』 |
| 77072 | 深芝神社 | ?大神 | 茨城県神栖市深芝2592（旧表記芝若2502の誤りを修正）。[神社庁](https://www.ibarakiken-jinjacho.or.jp/ibaraki/rokko/kamisu.html)の住所のみ確認 |
| 1007 | 諏訪神社 | 水速?命 | 千葉県千葉市花見川区長作町779（旧表記長沼町779の誤りを修正）。[千葉県神社庁監修の資料](https://hiroba.jinja.ne.jp/ycDB/Board.cgi/001/db/ycDB-pc-jinja_detail.html?mode:search=1&search:expr=%5E%24&search:field=jinja_id&search:method=1&search:word=1101) は合祀された水神社2社を確認するが神名の全字は未掲載 |

## 検査

sql.js 1.13.0で実際の78,874社のデータを読み込み、検索、詳細、出典、現住所、文字化けグループ数を検査した。表示用神名の文字化けは0。未復元は3神名グループ、5神社関連。修正後の祭神関連186,320件。元資料ファイルは変更していない。
