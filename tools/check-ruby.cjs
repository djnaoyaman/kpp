'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..');
const src=fs.readFileSync(path.join(root,'assets/enhance.js'),'utf8'),d={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'assets/readings.js'),'utf8'),d);
const start=src.indexOf(' const segmenter='),end=src.indexOf(' function renderText(node)');
const logic=src.slice(src.indexOf('   let r=dict[w];'),src.indexOf('   // Leave written okurigana'));
const code=src.slice(start,end)+'\nfunction read(v){let o=[];for(const {segment:w,index} of words(v)){if(!han.test(w))continue;'+logic.replace('frag.append(w);continue','continue')+'o.push([w,r])}return o}';
const ctx={dict:d.window.KPP_READINGS,Intl};vm.createContext(ctx);vm.runInContext(code,ctx);
const pairs=[
 ['車掌役','車掌','しゃしょう'],['初運行イベント','初運行','はつうんこう'],['池袋駅','池袋駅','いけぶくろえき'],['所沢駅','所沢駅','ところざわえき'],['斜め縞のスカーフ','斜め縞','ななめじま'],['左右非対称の制服','左右非対称','さゆうひたいしょう'],['白い前身頃','前身頃','まえみごろ'],
 ['手裏剣文様','手裏剣','しゅりけん'],['脚半を着ける','脚半','きゃはん'],['赤い手甲','手甲','てっこう'],['増上寺で開催','増上寺','ぞうじょうじ'],['反射素材','反射素材','はんしゃそざい'],['銀灰色の布','銀灰色','ぎんかいしょく'],['赤橙色の帯','赤橙色','せきとうしょく'],['足袋風','足袋','たび'],['電飾の配置','電飾','でんしょく'],
 ['最&高の衣装','最&高','さいあんどこう'],['最＆高の衣装','最＆高','さいあんどこう'],['最高に楽しい','最高','さいこう'],['高精細3Dを読み込んでいます','高精細','こうせいさい'],['簡易3D表示','簡易','かんい'],['高精細データ未取得','未取得','みしゅとく'],['十二単風の衣装','十二単風','じゅうにひとえふう'],['十二単を思わせる','十二単','じゅうにひとえ'],['花文様の衣装','花文様','はなもんよう'],['古典装束に見立てた','古典装束','こてんしょうぞく'],
 ['生成りの衿','生成り','きなり'],['額に小さなカール','額','ひたい'],['額に入った認証証','額','がく'],['会議卓の左端','会議卓','かいぎたく'],
 ['結い髪','結い髪','ゆいがみ'],['髪を結った','結','ゆ'],['靴を外して','外','はず'],['空いている手','空','あ'],['空から降る','空','そら'],
 ['スカートを回った','回','まわ'],['第64回NHK','回','かい'],['分からない','分','わ'],['12時45分','分','ふん'],['22時03分','分','ぷん'],
 ['何本も見えた','何本','なんぼん'],['何段も重なり','何段','なんだん'],['何枚も重ねた','何枚','なんまい'],
 ['生配信ライブ','生配信','なまはいしん'],['歌い終え','終','お'],['頼まれた','頼','たの'],['形を保って','保','たも'],
 ['歩いて行ける','歩','ある'],['決まった','決','き'],['立位での裾','立位','りつい'],['音ノ国','音ノ国','おとのくに'],['月姫','月姫','つきひめ'],['良すた','良すた','いいすた'],
 ['二曲目','二曲目','にきょくめ'],['4曲目','曲目','きょくめ'],['曲目を確認','曲目','きょくもく'],['見足りなかった','足り','たり'],
 ['編んだ髪','編','あ'],['長かった黄色','長','なが'],['二本の髪留め','二本','にほん'],['何色がいいか','何','なに']
];
for(const [v,w,r] of pairs)assert(ctx.read(v).some(x=>x[0]===w&&x[1]===r),JSON.stringify({v,w,r,actual:ctx.read(v)}));
console.log('ruby reading regression cases passed:',pairs.length);
