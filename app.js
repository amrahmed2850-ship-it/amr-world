const $=q=>document.querySelector(q),still=matchMedia('(prefers-reduced-motion:reduce)').matches,B=document.body;
const W=2576,H=1449,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),ease=x=>x<.5?4*x**3:1-(-2*x+2)**3/2;
const I={fix:'<path d="M14 6a5 5 0 0 1 6-2l-3 3 .5 2.500 2.500.5 3-3a5 5 0 0 1-7 6L8 21a2 2 0 0 1-4-4l8-8a5 5 0 0 1 2-3z"/>',swim:'<path d="M2 20c2 0 2-1.500 4-1.500S8 20 10 20s2-1.500 4-1.500S16 20 18 20s2-1.500 4-1.500M2 15c2 0 2-1.500 4-1.500S8 15 10 15s2-1.500 4-1.500S16 15 18 15s2-1.500 4-1.500M6 10l5-4 5 4"/><circle cx="18.500" cy="6" r="2"/>',game:'<path d="M7 7h10a5 5 0 0 1 5 5l-1 5a2.500 2.500 0 0 1-4.500 1L15 16H9l-1.500 2A2.500 2.500 0 0 1 3 17l-1-5a5 5 0 0 1 5-5zM8 10v4M6 12h4M15.500 11h.01M18 13h.01"/>',talk:'<path d="M3 5h12v9H8l-4 3v-3H3zM18 9h3v9h-1v3l-4-3h-5v-1"/>',cup:'<path d="M8 8h8l2 12H6zM9 8l1-3h4l1 3M12 5V2M8 11 3 8M16.500 11c4-1 5 5 1 6"/>',cam:'<path d="M3 7h12v11H3zM15 11l6-3v9l-6-3z"/>',star:'<path d="M12 3l2 6.500L20 12l-6 2.500L12 21l-2-6.500L4 12l6-2.500zM19 3v4M17 5h4"/>'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
// الإحداثيات كلها على الخريطة بمقاس 2576×1449. road = الطريق من المنطقة اللي قبلها، متتبّع على الطريق المرسوم
const Z=[
{n:'ورشة الدلتا',alt:'عمرو فنّي صيانة، ماسك لابتوب ومفك',t:'2018',ic:'fix',at:[270,950],s:'الفك والتركيب',p:'كنت فنّي صيانة كمبيوتر ولابتوب. بفك الحاجة عشان أفهمها، ولسه بعمل كده مع كل حاجة جديدة.',ad:'بفهم منتجك من جوه قبل ما أكتب عنه.'},
{n:'الحمّام الكبير',alt:'عمرو مدرب سباحة بصفارة وفوطة',t:'2019 – 2023',ic:'swim',at:[760,475],s:'كسب الثقة',p:'مدرب سباحة ومنقذ في جامعة المنصورة ونادي الحوار. أول درس إن اللي قدامك يطمّن لك.',ad:'المشاهد لازم يطمّن قبل ما يشتري.',road:[[270,900],[345,862],[372,810],[290,760],[282,712],[345,668],[430,612],[525,568],[640,545]]},
{n:'ساحة التنين',alt:'عمرو جيمر بسماعة ودراع تحكم',t:'بالليل',ic:'game',at:[930,1090],s:'التركيز تحت الضغط',p:'League of Legends وLost Ark. كنت بلعب بجد، وساعات اللعب كان بيجيب فلوس.',ad:'بجرّب وأعدّل بسرعة لحد ما الفكرة تظبط.',road:[[900,403],[1040,420],[1100,470],[1060,540],[935,590],[915,648],[1000,688],[1190,705],[1205,765],[1270,800],[1240,850],[1180,895],[1090,960],[1020,1010]]},
{n:'السوق الكبير',alt:'عمرو تيم ليدر مبيعات بيشرح عرض',t:'2023',ic:'talk',at:[1300,805],s:'الإقناع',p:'دخلت المبيعات، وبقيت تيم ليدر في Plan B مع فريق أكتر من 40 شخص.',ad:'الإعلان بيرد على السؤال اللي في دماغ العميل.',road:[[1020,1010],[1090,960],[1180,895],[1240,850]]},
{n:'القلعة النجدية',alt:'عمرو ببليزر بيج وفنجان قهوة عربي',t:'2025',ic:'cup',at:[1610,325],s:'فهم السوق السعودي',p:'طار، وبعدها Advertema، ودلوقتي تيم ليدر في وجهتك.',ad:'كلام يتقال في السعودية، مش كلام مترجم.',road:[[1430,790],[1485,735],[1440,650],[1510,570],[1590,495],[1660,435],[1712,385]]},
{n:'أرض التصوير',alt:'عمرو موديل وصانع محتوى ماسك منتج وموبايل',t:'دلوقتي',ic:'cam',at:[1850,1038],s:'الوقوف قدام الكاميرا',p:'موديل إعلانات وصانع محتوى UGC. بقدّم المنتج كأني بحكي لصاحبي.',ad:'أقدر أقدّم منتجك بنفسي.',road:[[1712,385],[1660,435],[1590,495],[1510,570],[1440,650],[1490,740],[1560,795],[1640,850],[1610,930],[1585,1010],[1600,1080],[1700,1040]]},
{n:'برج الضوء',alt:'عمرو بجاكيت أسود وبلورة نور فوق إيده',t:'وكمان',ic:'star',at:[2125,500],s:'صناعة اللي مش موجود',p:'إعلانات ومواقع وأفكار بالـ AI، من أول الفكرة لحد ما تتنشر.',ad:'المشهد اللي صعب يتصوّر، بعمله.',flip:1,road:[[1950,970],[2085,900],[2142,825],[2115,755],[2010,682],[1988,620],[2050,560]]}];
const NS='http://www.w3.org/2000/svg',spline=p=>p.reduce((d,b,i)=>{if(!i)return`M${b}`;const a=p[i-1],o=p[i-2]||a,n=p[i+1]||b;return d+`C${a[0]+(b[0]-o[0])/6},${a[1]+(b[1]-o[1])/6} ${b[0]-(n[0]-a[0])/6},${b[1]-(n[1]-a[1])/6} ${b}`},'');
Z.forEach((z,i)=>{if(i){z.e=document.createElementNS(NS,'path');z.e.setAttribute('d',spline([Z[i-1].at,...z.road,z.at]));z.len=z.e.getTotalLength()}});

const world=$('#world'),orb=$('#orb'),trail=$('#trail'),glow=$('#glow'),card=$('#card'),me=$('#me'),bar=$('#bar'),pins=$('#pins');
let vw,vh,cur=-1,cam={x:W/2,y:H/2,z:1},run=0;let view;const seen=new Set;
bar.innerHTML=Z.map((z,i)=>`<button type="button" data-i="${i}" aria-label="${z.s}، ${z.n}">${ic(z.ic)}<span>${z.s}</span></button>`).join('');
pins.innerHTML=Z.map((z,i)=>`<button type="button" class="pin" tabindex="-1" data-i="${i}" aria-label="${z.n}"><i>${ic(z.ic)}</i><span>${z.n}</span></button>`).join('');
$('#mix').innerHTML=Z.map((z,i)=>`<li style="--i:${i}">${ic(z.ic)}${z.s}</li>`).join('');
const pic=z=>`m/me-${z.ic}.webp`;
const tall=()=>vw<=820&&vh>vw,cover=()=>Math.max(vw/W,vh/H);
// مكان النقطة المهمة على الشاشة: بعيد عن الكارت
const flip=()=>!tall()&&!!Z[cur]?.flip,focus=()=>tall()?[.5,.27]:[flip()?.72:.28,.5];
const near=()=>Math.max(cover()*1.02,tall()?vh/900:vw/1250);
function put(){
  const z=Math.max(cam.z,cover()),[fx,fy]=cur<0?[.5,.5]:focus();
  const x=clamp(vw*fx-cam.x*z,vw-W*z,0),y=clamp(vh*fy-cam.y*z,vh-H*z,0);
  view={x,y,z};world.style.transform=`translate(${x}px,${y}px) scale(${z})`;
  [...pins.children].forEach((e,i)=>{const X=Z[i].at[0]*z+x,Y=Z[i].at[1]*z+y;e.style.transform=`translate(${X}px,${Y}px)`;e.classList.toggle('off',Y<110||Y>vh-150||(tall()?Y>vh*.5:(flip()?vw-X:X)>vw-Math.max(400,vw*.36)-90-vh*.42))});
}
function setOrb(x,y){orb.style.transform=`translate(${x}px,${y}px)`}
function anim(ms,f){const id=++run;return new Promise(r=>{if(still||!ms){f(1);return r(true)}let s;const k=t=>{if(id!==run)return r(false);s??=t;const p=Math.min(1,(t-s)/ms);f(p);p<1?requestAnimationFrame(k):r(true)};requestAnimationFrame(k)})}
const lit=(d,len,p)=>[trail,glow].forEach(e=>{e.setAttribute('d',d);e.style.strokeDasharray=`${len*p} ${len+50}`;e.style.opacity=''});
async function go(i){
  if(i<0||i>=Z.length)return i<0?0:craft();
  if(i===cur&&!B.classList.contains('crafting')&&!B.classList.contains('walking'))return;
  const from=cur,z=Z[i],n=near();
  B.classList.remove('intro','crafting');B.classList.add('walking');$('#craft').hidden=true;cur=i;B.classList.toggle('flip',!!z.flip);me.src=pic(z);me.alt=z.alt;
  const v=focus(),a={x:(vw*v[0]-view.x)/view.z,y:(vh*v[1]-view.y)/view.z,z:view.z}; // نبدأ من اللي ظاهر فعلًا عشان ما فيش نطة
  [...bar.children].forEach((b,j)=>j===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
  let ok;
  // جار الجار: امشي على الطريق. أبعد من كده: الكاميرا بتطير على طول عشان محدش يستنى
  if(Math.abs(i-from)===1&&from>=0){
    const L=Z[Math.max(i,from)],back=i<from,ms=clamp(L.len*1.9,1500,3000),d=L.e.getAttribute('d');orb.style.opacity=1;
    ok=await anim(ms,p=>{const e=ease(p),q=L.e.getPointAtLength(L.len*(back?1-e:e)),k=Math.min(1,p*4);setOrb(q.x,q.y);lit(d,L.len,back?1-e:e);
      cam={x:a.x+(q.x-a.x)*ease(k),y:a.y+(q.y-a.y)*ease(k),z:n*(1-.2*Math.sin(Math.PI*p))};cam.z=p<.15?a.z+(cam.z-a.z)*p/.15:cam.z;put()});
  }else{
    orb.style.opacity=trail.style.opacity=glow.style.opacity=0;const[x,y]=z.at;
    ok=await anim(1300,p=>{const e=ease(p);cam={x:a.x+(x-a.x)*e,y:a.y+(y-a.y)*e,z:(a.z+(n-a.z)*e)*(1-(from<0?0:.3)*Math.sin(Math.PI*p))};put()});setOrb(x,y);
  }
  if(!ok)return;orb.style.opacity=1;arrive(i);
}
function arrive(i){
  const z=Z[i],b=bar.children[i];if(!seen.has(i)){seen.add(i);b.classList.add('on','new');pins.children[i].classList.add('on')}
  [...pins.children].forEach((e,j)=>e.classList.toggle('here',j===i));
  card.innerHTML=`<time>${z.t}</time><h2>${z.n}</h2><p>${z.p}</p><div class="skill"><i>${ic(z.ic)}</i><p><b>${z.s}</b>${z.ad}</p></div><div class="go"><button type="button" class="btn" id="next">${Z[i+1]?'كمّل الطريق':'اجمع المهارات'}</button>${i?'<button type="button" class="text" id="prev">ارجع</button>':''}</div>`;
  card.hidden=me.hidden=false;stand();B.classList.remove('walking');if(Z[i+1])new Image().src=pic(Z[i+1]);
}
// على الموبايل الشخصية واقفة على حافة الكارت
function stand(){me.style.setProperty('--b',vh-card.offsetTop+'px')}
function craft(){
  run++;card.hidden=me.hidden=true;B.classList.remove('intro','walking');B.classList.add('crafting');$('#craft').hidden=false;$('#craft').scrollTop=0;
  document.querySelectorAll('[data-v] img').forEach(e=>e.src||=`https://amrahmed2850-ship-it.github.io/amr-rokha/videos/${e.closest('[data-v]').dataset.v}.webp`);
}
function overview(){run++;cur=-1;cam={x:W/2,y:H/2,z:cover()};card.hidden=me.hidden=true;$('#craft').hidden=true;orb.style.opacity=trail.style.opacity=glow.style.opacity=0;B.classList.remove('crafting','walking');B.classList.add('intro');put()}

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.i)go(+b.dataset.i);else if(b.dataset.v)play(b.dataset.v);
  else({start:()=>go(0),next:()=>go(cur+1),prev:()=>go(cur-1),skip:craft,work:craft,home:overview,back:()=>cur<0?go(0):resume(),snd:sound})[b.id]?.()});
function resume(){$('#craft').hidden=true;B.classList.remove('crafting');cam={x:Z[cur].at[0],y:Z[cur].at[1],z:near()};setOrb(...Z[cur].at);orb.style.opacity=1;put();arrive(cur)}
const step=d=>{if(B.classList.contains('crafting')||B.classList.contains('walking')||$('dialog').open)return;if(cur<0){if(d>0)go(0)}else if(cur+d>=0)go(cur+d)};
addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowDown')step(1);else if(e.key==='ArrowRight'||e.key==='ArrowUp')step(-1);else if(e.key>='1'&&e.key<='7'&&!$('dialog').open)go(e.key-1);else if(e.key==='Escape'&&B.classList.contains('crafting')&&!$('dialog').open)cur<0?overview():resume()});
let wheel=0;addEventListener('wheel',e=>{const t=Date.now();if(Math.abs(e.deltaY)>20&&t-wheel>700){wheel=t;step(Math.sign(e.deltaY))}},{passive:true});
let sx,sy;addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY});addEventListener('pointerup',e=>{if(e.pointerType==='mouse')return;const x=e.clientX-sx,y=e.clientY-sy;if(Math.max(Math.abs(x),Math.abs(y))>50)step(Math.abs(x)>Math.abs(y)?Math.sign(x):-Math.sign(y))});

// شرار وبلورات ونور على مصادر الضوء المرسومة، عشان العالم يبقى حي
const g=$('#fx').getContext('2d'),F='#ff9a3c',V='#a45cff',C='#59d8ff',src=[[675,307,F],[848,292,F],[900,310,F],[542,375,F],[600,410,F],[703,358,F],[726,460,F],[817,408,F],[1340,560,F],[1300,740,F],[1130,870,F],[1695,290,F],[1740,290,F],[1555,470,F],[1610,470,F],[205,890,F],[180,1025,F],[620,1080,V],[607,1150,V],[1218,1080,V],[1220,1150,V],[917,1300,V],[812,1300,V],[1017,1300,V],[1003,880,V],[1083,925,V],[965,1075,V],[1045,1050,V],[2255,380,C],[2115,245,C],[2390,280,C],[2080,390,C],[2375,430,C],[2225,455,C]];
const dots=Array.from({length:150},(_,i)=>({s:src[i%src.length],p:Math.random(),v:.003+Math.random()*.005,x:Math.random()*30-15}));
// موج بيلمع على المية المفتوحة
const sea=Array.from({length:70},()=>{const q=[[2100,60,440,160],[2380,700,180,500],[1500,1290,600,130],[1050,30,900,90],[600,390,240,70],[470,700,170,90]][Math.random()*6|0];return[q[0]+Math.random()*q[2],q[1]+Math.random()*q[3],Math.random()*6]});
function fx(t){
  g.clearRect(0,0,1288,724);g.save();g.scale(.5,.5);
  src.forEach(([x,y,c],i)=>{const r=c===F?46:c===V?64:80,k=c===F?.32+.1*Math.sin(t/90+i*7)*Math.sin(t/230+i):.26+.16*Math.sin(t/900+i),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c+'00');g.globalAlpha=Math.max(0,k);g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)});
  for(const d of dots){d.p=(d.p+d.v)%1;const[x,y,c]=d.s;g.globalAlpha=Math.sin(Math.PI*d.p);g.fillStyle=c;g.beginPath();g.arc(x+d.x+Math.sin(d.p*6+d.x)*8,y-d.p*75,2.6*(1-d.p*.5),0,7);g.fill()}
  g.fillStyle='#cfeaff';for(const[x,y,o]of sea){g.globalAlpha=Math.max(0,Math.sin(t/800+o))*.4;g.fillRect(x,y,13,1.8)}
  g.restore();if(!still)setTimeout(()=>requestAnimationFrame(fx),33);
}
const au=$('#music'),sb=$('#snd');au.volume=.5;const label=()=>{sb.textContent=au.paused?'شغّل الصوت':'اقفل الصوت';sb.setAttribute('aria-pressed',!au.paused)};au.onplay=au.onpause=label;
function sound(){au.paused?au.play().catch(()=>{}):au.pause()}
const dlg=$('dialog'),pv=$('dialog video');function play(v){au.pause();pv.src=`https://amrahmed2850-ship-it.github.io/amr-rokha/videos/${v}.mp4`;dlg.showModal();pv.play().catch(()=>{})}
dlg.onclose=()=>{pv.pause();pv.removeAttribute('src');pv.load()};
function size(){vw=innerWidth;vh=innerHeight;if(cur<0)cam={x:W/2,y:H/2,z:cover()};else if(!B.classList.contains('walking')){cam.z=near();stand()}put()}
addEventListener('resize',size);size();orb.style.opacity=0;requestAnimationFrame(fx);
