'use strict';
// Render the published archive source itself, without browsers or dependencies.
// Usage: node tools/check-mannequins.cjs [site-root]
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=process.argv[2]||path.resolve(__dirname,'..');
const slugs=["countdown-japan-2223-gingham","countdown-japan-2122-red","rock-in-japan-2025-cream","countdown-japan-2526-pink","luckyfes-orange-2026","lec-solar-flare-2024","gu-fashion-invader-2013","rune-boutique-runway-2011","magical-castle-light-pink-2014","space-theater-white-2013","space-theater-earth-2013","heavens-door-angel-2014","pamyu-revo-pompon-2012","toybox-strawberry-2014","aquos-ushiwakamaru-2016","toybox-honeycomb-2014","record-awards-2012-green-tuxedo","japan-expo-2012-paris","cubic-2012-laforet","candy-wave-rose-2022","nisshinbo-dog-theater-2016","coca-cola-halloween-reporter-2015","au-christmas-red-dress-2013","coca-cola-halloween-pumpkin-2015","aquos-kimono-ballroom-2015","crazy-party-night-birdcage-2015","space-shower-awards-2016","seibu-kpp-train-2016","full-control-tokyo-2013","icenomi-junihitoe-2015","kabuki-izumo-okuni-2019","kabuki-bukkaeri-2019","izumo-oshaka-kawaii-2019","dreamin-dreamin-apron-2025","midnight-sun-2023","izumo-otohime-2019","kuru-kuru-harajuku-mv-2026","pamyu-fes-red-queen","best-dresser","budokan-fairy","budokan-patchwork","budokan-pierrot","budokan-uma","candy-candy","cherry-gown","coachella-stars","crazy-party-night","dreamin-dreamin","easta","family-party","family-silver","family-sports","fashion-monster","focus-focus","furisodation","genjitsu-tohi","genten-kaihi","gum-gum-girl","harajuku-ambassador","harajuku-iyahoi","icenomi-mi","invader-invader","isshindoutai","kamaitachi","kimi-100","kimi-ga-iine-kuretara","kimi-no-mikata","kira-kira-killer","kohaku-hime","kuru-kuru-harajuku","kyoto-trains","london-nanda","maybe-baby","mondai-girl","mottai-curls","mottai-nightland","mottai-pajamas","ninjari-ban-ban","ninjari-princess","ninjari-steve-aoki-remix","oedoedo","oto-daimyo","oto-ikki","oto-princess","pang-pang-pang","ponponpon","poppp-la","sai-and-kou","shibuya-furisode","shibuya-stage","tokyo-highway","tsukematsukeru","tsukihime","usj-hakama","yume-no-hajima-ring-ring"];
const failures=[];let frames=0;
const selected=process.argv[3]?[process.argv[3]]:slugs;if(selected.some(s=>!slugs.includes(s)))throw Error('unknown costume');
for(const slug of selected){try{
 const html=fs.readFileSync(path.join(root,slug,'index.html'),'utf8');
 const src=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).find(x=>x.includes('function makeCostume(lite)')&&x.includes('function paint('));
 if(!src)throw Error('model script missing');new vm.Script(src);
 const {makeCostume,paint,t}=vm.runInNewContext(src.split('function run(){')[0]+'return {makeCostume,paint,t:typeof eyePrint==="function"?eyePrint():null};})()',{}, {timeout:30000});
 const m=makeCostume(true);if(!m.v.length||m.v.some(x=>!Number.isFinite(x))||m.f.some(x=>x*9>=m.v.length))throw Error('invalid mesh');
 const f=t?paint.bind(null,m,t):paint.bind(null,m),item=+(src.match(/let item=(\d)/)?.[1]||0);
 for(const yaw of [0,32,90,180]){const w=300,p=new Uint8ClampedArray(w*w*4);f(p,w,w,yaw,0,item,false);if(!p.some((v,i)=>i%4===3&&v))throw Error('empty frame '+yaw);frames++;}
 console.log(slug,'OK');
 }catch(e){failures.push(slug+': '+e.message);}}
console.log(frames,'frames /',selected.length,'models');if(failures.length){console.error(failures.join('\n'));process.exitCode=1;}
