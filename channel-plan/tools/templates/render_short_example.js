const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const dir = __dirname;
const TOTAL = 35.08, FPS = 30;
const H=s=>'<span class=hl>'+s+'</span>';
const S = [
 ['d0',[[0.15,4.69,['Every night,','your brain '+H('paralyzes'),'your body,','and you never','even notice']]]],
 ['d1',[[4.99,10.05,['It happens during',H('REM sleep,'),'the stage where','most '+H('vivid dreams'),'happen']]]],
 ['d2',[[10.35,17.75,['Your brain becomes','almost as active','as when you\'re '+H('awake,'),'but your muscles','are '+H('switched off,'),'so you don\'t','act out your dreams']]]],
 ['d3',[[18.05,23.49,['You dream',''+H('several times'),'every night,','but you '+H('forget'),'most of them','within minutes','of waking up']]]],
 ['d4',[[23.79,28.76,['Scientists think','dreams may help','your brain','sort '+H('memories'),'and process '+H('emotions')]]]],
 ['d0',[[29.06,34.78,['So tonight,','when you close your eyes,','remember:','every night,','your brain '+H('paralyzes'),'your body']]]],
];
const plain = h => h.replace(/<[^>]+>/g, '');
const scenes=[],caps=[];
S.forEach(([id,segs],i)=>{segs.forEach(([a,b,cs])=>{const tot=cs.reduce((x,c)=>x+plain(c).length+4,0);let t=a;
  cs.forEach(c=>{const d=(plain(c).length+4)/tot*(b-a);caps.push({start:t,end:t+d,html:c});t+=d;});});
  scenes.push({id,start:i?segs[0][0]-0.2:0,end:0});});
scenes.forEach((s,i)=>s.end=i<scenes.length-1?scenes[i+1].start:TOTAL);
caps.forEach((c,i)=>c.end=i<caps.length-1?caps[i+1].start:TOTAL);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await p.goto('file://' + path.join(dir, 'dream2.html'));
  await p.evaluate(([s, c, T]) => setup(s, c, T), [scenes, caps, TOTAL]);
  fs.mkdirSync(path.join(dir, 'd2frames'), { recursive: true });
  const n = Math.ceil(TOTAL * FPS);
  for (let f = 0; f < n; f++) {
    await p.evaluate(tt => render(tt), f / FPS);
    await p.screenshot({ path: path.join(dir, 'd2frames', `f_${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 88 });
  }
  await b.close();
  console.log('d2frames', n);
})();
