const $=q=>document.querySelector(q),B=document.body,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const view=$('#view'),world=$('#world'),card=$('#card'),me=$('#me'),sheet=$('#sheet'),bar=$('#bar'),orb=$('#orb'),dlg=$('#show'),stage=$('#stage'),au=$('#music');

// ---- الشغل
const pick=w=>w.ids||Object.keys(WORKS).filter(i=>WORKS[i].g===w.g);
const worksOf=l=>[...new Set(l.work.flatMap(pick))];
const land=id=>LANDS.find(l=>l.id===id),count=id=>worksOf(land(id)).length;
const say=t=>t.replace('{v}',()=>count('video')).replace('{s}',()=>count('web'));
for(const l of LANDS)for(const i of worksOf(l))console.assert(WORKS[i],`شغل مش موجود: ${l.id}/${i}`);
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

// ---- الخريطة والطريق: خط واحد بيعدّي على كل المحطات، وكل أرض عارفة طولها عليه
$('#lands').innerHTML=LANDS.map(l=>{const[x,y,w,h]=l.box,[sx,sy,r]=l.sign;return`<a class="land" href="#${l.id}" draggable="false" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;--c:${l.c}"><span class="sign" style="left:${sx-x}px;top:${sy-y}px;--r:${r}deg">${l.n}</span></a>`}).join('')+`<a class="land begin" href="#${LANDS[0].id}" draggable="false" style="left:${START[0]}px;top:${START[1]}px"><b>البداية</b></a>`;
bar.innerHTML=LANDS.map(l=>`<a href="#${l.id}" style="--c:${l.c}">${ic(l.ic)}<span>${l.n}</span></a>`).join('');
$('#start').href='#'+LANDS[0].id;
const over=$('#over');for(const e of[world,over]){e.style.width=W+'px';e.style.height=H+'px'}
const curve=p=>p.slice(1).map((b,j)=>{const a=p[j],o=p[j-1]||a,n=p[j+2]||b;return`C${a[0]+(b[0]-o[0])/6},${a[1]+(b[1]-o[1])/6} ${b[0]-(n[0]-a[0])/6},${b[1]-(n[1]-a[1])/6} ${b}`}).join('');
const road=document.createElementNS('http://www.w3.org/2000/svg','path');let d='M'+START;
LANDS.forEach((l,i)=>{d+=curve([i?LANDS[i-1].at:START,...l.road||[],l.at]);road.setAttribute('d',d);l.len=road.getTotalLength()});
const line=new Path2D(d),way=$('#way'),ink=way.getContext('2d');

let vw,vh,cur=null,now={x:0,y:0,z:1},pos=0,begin=0,run=0,walking=false,skip=false,sheetOn=false;
const phone=()=>vw<=820;
const show=v=>{now=v;world.style.transform=over.style.transform=`translate(${v.x}px,${v.y}px) scale(${v.z})`;drawWay()};
// أثر النور على كانفس بمقاس الشاشة، أخف بكتير من SVG بمقاس الخريطة كلها
function drawWay(){
  ink.setTransform(1,0,0,1,0,0);ink.clearRect(0,0,way.width,way.height);if(!cur||begin===pos)return;
  ink.setTransform(now.z,0,0,now.z,now.x,now.y);ink.lineCap=ink.lineJoin='round';
  const go=(a,b,w,c)=>{if(Math.abs(b-a)<1)return;ink.setLineDash([0,Math.min(a,b),Math.abs(b-a),99999]);ink.lineWidth=w;ink.strokeStyle=c;ink.stroke(line)};
  go(begin,pos,26,'#ff9d2e40');go(begin,pos,13,'#ffb95a55');go(begin,pos,4,'#ffe9b8');
  if(walking){const t=pos+Math.sign(begin-pos)*Math.min(260,Math.abs(pos-begin));go(t,pos,11,'#fff6dcd0')}
}
const fitTo=(v,size,z,c,f)=>size*z<=v?(v-size*z)/2:clamp(v*f-c*z,v-size*z,0);
function homeView(){
  // الخريطة كلها ظاهرة: على الموبايل فوق وتحتها عمرو والزرار، وعلى الكمبيوتر وعمرو على يمينها
  if(phone()){const z=Math.min(vw/W,(vh-210)/H);return{x:(vw-W*z)/2,y:66,z}}
  const z=Math.min(.79*vw/W,vh/H);return{x:(.79*vw-W*z)/2,y:clamp((vh-H*z)/2+10,0,520*z),z};
}
// مكان النور على الشاشة وهو واقف: بعيد عن الكارت
const focus=()=>phone()?[.84,.2]:[.22,.5],near=()=>phone()?Math.max(vh/900,.6):Math.max(vh/H*1.02,vw/1300);
const viewAt=(px,py,z)=>{const[fx,fy]=focus();return{x:Math.min(0,vw*fx-px*z),y:phone()?Math.min(0,vh*fy-py*z):fitTo(vh,H,z,py,fy),z}}; // اليمين مفتوح على البحر، وعلى الموبايل تحت كمان لأن الكارت مغطّيه
const measure=()=>{vw=way.width=view.clientWidth;vh=way.height=view.clientHeight};
function light(len){pos=len;const q=road.getPointAtLength(len);orb.style.transform=`translate(${q.x}px,${q.y}px)`;return q}

// ---- الحركة
const smooth=x=>.5-Math.cos(Math.PI*x)/2,soft=x=>x<.5?4*x**3:1-(-2*x+2)**3/2;
function anim(ms,f){const id=++run;skip=false;return new Promise(r=>{if(still||!ms){f(1);return r(true)}let s;const k=t=>{if(id!==run)return r(false);s??=t;const p=skip?1:Math.min(1,(t-s)/ms);f(p);p<1?requestAnimationFrame(k):r(true)};requestAnimationFrame(k)})}
// زووم من مكان لمكان من غير ما النقطة تهرب
const fly=(ms,to)=>{const a=now;return anim(ms,p=>{const e=soft(p),z=a.z*(to.z/a.z)**e,u=Math.abs(to.z-a.z)<.001?e:(z-a.z)/(to.z-a.z);show({x:a.x+(to.x-a.x)*u,y:a.y+(to.y-a.y)*u,z})})};
async function travel(l,from,ms){
  walking=true;B.classList.add('walking');$('#skip').hidden=!ms;card.hidden=true;if(l)new Image().src=`m/${l.me}.webp?v=3`;
  const lift=!!(l&&!from&&ms);me.hidden=!lift;B.classList.toggle('lift',lift); // من البداية عمرو بيفضل ظاهر والخريطة بتقرّب عليه
  let ok=true;const first=lift&&l===LANDS[0];
  if(!l){ok=await fly(ms&&900,homeView())}
  else if(!from){begin=first?0:l.len;light(begin);ok=await fly(ms&&2400,viewAt(...first?START:l.at,near()));if(skip)ms=0}
  if(ok&&l&&(from||first)){ // أول محطة: قرّب على نقطة البداية، وبعدين امشي منها
    // امشي على الطريق من مكان النور لحد الأرض، ولو المشوار طويل الكاميرا بتبعد عشان تشوفه كله
    begin=pos;const s=pos,L=Math.abs(l.len-s),n=near(),a=now,[fx,fy]=focus(),A=[(vw*fx-a.x)/a.z,(vh*fy-a.y)/a.z],dip=clamp(L/5000,.14,.48);
    ok=await anim(ms&&clamp(L*1.55,1300,4200),p=>{const q=light(s+(l.len-s)*smooth(p)),k=soft(Math.min(1,p/.3)),z=Math.max((a.z+(n-a.z)*k)*(1-dip*Math.sin(Math.PI*p)),vh/H);
      show(viewAt(A[0]+(q.x-A[0])*k,A[1]+(q.y-A[1])*k,z))});
  }
  if(!ok)return;
  walking=false;B.classList.remove('walking');$('#skip').hidden=true;if(l)arrive(l);else{me.src='m/hero.webp?v=3';me.alt='عمرو رخا';me.hidden=false}
}
function arrive(l){
  drawWay();const a=worksOf(l),next=LANDS[LANDS.indexOf(l)+1],prev=LANDS[LANDS.indexOf(l)-1];
  // عينة من كل مجموعة، والباقي في المعرض
  const g=l.work.map(pick),peek=[...new Set([0,1,2,3].flatMap(n=>g.map(x=>x[n]).filter(Boolean)))].slice(0,4);
  card.style.setProperty('--c',l.c);card.classList.toggle('bare',!a.length);
  card.innerHTML=`<h2 tabindex="-1">${l.n}</h2><p>${say(l.p)}</p><ul>${l.facts.map(f=>`<li>${say(f)}</li>`).join('')}</ul>
  ${a.length?`<div class="peek">${peek.map(i=>`<a href="#${l.id}/${i}" aria-label="${WORKS[i].n}"><img src="${WORKS[i].i}" alt=""></a>`).join('')}</div><a class="btn all" href="#${l.id}/all">${a.length>peek.length?`شوف شغلي كله هنا (${a.length})`:'شوف شغلي هنا'}</a>`:''}
  <div class="go">${next?`<a class="next" href="#${next.id}">كمّل الطريق: ${next.n}</a>`:'<a class="next" href="https://wa.me/201004878080" target="_blank" rel="noopener">وصلنا. كلّمني على واتساب</a>'}${prev?`<a class="prev" href="#${prev.id}">ارجع</a>`:''}</div>`;
  me.src=`m/${l.me}.webp?v=3`;me.alt=l.alt;card.hidden=false;me.hidden=true;B.classList.remove('lift');stand();me.decode().catch(()=>{}).then(()=>{if(cur===l&&!walking)me.hidden=false});card.querySelector('h2').focus({preventScroll:true});
  if(next)new Image().src=`m/${next.me}.webp?v=3`;
}
// على الموبايل الشخصية واقفة على حافة الكارت
const stand=()=>me.style.setProperty('--b',innerHeight-card.offsetTop+'px');

// ---- معرض الأرض
const FIRST=8;
const tile=(l,i)=>{const w=WORKS[i];return`<a class="card ${w.k}${w.r>1?' wide':''}" href="#${l.id}/${i}" style="--r:${w.r}"><img src="${w.i}" alt="" loading="lazy"><b>${w.n}</b><span>${w.d}</span></a>`};
function drawSheet(l){
  sheet.innerHTML=`<h1 tabindex="-1" style="--c:${l.c}">شغلي في ${l.n}</h1><ul class="facts" style="--c:${l.c}">${l.facts.map(f=>`<li>${say(f)}</li>`).join('')}</ul>${l.work.map(w=>{const a=pick(w);return`<section><h2>${w.t}</h2><div class="cards">${a.slice(0,FIRST).map(i=>tile(l,i)).join('')}</div>${a.length>FIRST?`<button type="button" class="btn more">وريني الباقي (${a.length-FIRST})</button>`:''}</section>`}).join('')}`;
  sheet.querySelectorAll('.more').forEach(b=>b.onclick=()=>{const s=b.parentElement,a=pick(l.work[[...sheet.querySelectorAll('section')].indexOf(s)]),c=s.querySelector('.cards');c.insertAdjacentHTML('beforeend',a.slice(FIRST).map(i=>tile(l,i)).join(''));b.remove();c.children[FIRST].focus()});
}

// ---- مشغّل الشغل: الفيديو والموقع بيتفتحوا هنا، من غير ما نسيب الصفحة
function drawWork(l,i){
  if(!i){if(dlg.open)dlg.close();stage.replaceChildren();return}
  const w=WORKS[i],a=worksOf(l),n=a.indexOf(i),e=document.createElement(w.k==='v'?'video':'iframe');
  if(w.k==='v'){e.controls=e.autoplay=e.playsInline=true;e.poster=w.i;au.pause()}else{e.title=w.n;e.allow='autoplay; fullscreen'}
  e.src=w.u;stage.className=w.k;stage.replaceChildren(e);
  $('#show-t').textContent=w.n;$('#close').href='#'+l.id+(sheetOn?'/all':'');
  for(const[q,j]of[['#prev',n-1],['#next',n+1]]){const b=$(q);a[j]?b.href=`#${l.id}/${a[j]}`:b.removeAttribute('href')}
  if(!dlg.open)dlg.showModal();
}
dlg.oncancel=e=>{e.preventDefault();location.hash=$('#close').hash};

// ---- العنوان هو الحالة: #web محطة، #web/all معرضها، #web/oliviano شغل مفتوح. فزرار الرجوع ولينك كل أرض شغالين
let ready=false;
function route(){
  const[a,b]=decodeURIComponent(location.hash.slice(1)).split('/'),l=land(a)||null,was=cur,first=!ready,work=l&&worksOf(l).includes(b)?b:null;ready=true;
  if(dlg.open&&!work)dlg.close();
  const wasSheet=sheetOn;sheetOn=!!l&&!!l.work.length&&(b==='all'||!!work&&wasSheet&&l===was);
  if(sheetOn&&(!wasSheet||l!==was)){drawSheet(l);sheet.hidden=false;sheet.scrollTop=0;sheet.querySelector('h1').focus({preventScroll:true})}
  if(!sheetOn){sheet.hidden=true;sheet.replaceChildren();if(wasSheet&&l===was)card.querySelector('.all')?.focus({preventScroll:true})}
  view.inert=card.inert=sheetOn;bar.hidden=!l||sheetOn;
  const back=$('#back');back.hidden=!l;back.href=sheetOn?'#'+l.id:'#';back.textContent=sheetOn?`ارجع لأرض ${l.n}`:'ارجع للخريطة';
  document.title=l?`${l.n} | عمرو رخا`:'عمرو رخا';
  if(l!==cur||first){
    cur=l;B.classList.toggle('in',!!l);measure();show(now);
    [...bar.children].forEach((e,j)=>LANDS[j]===l?e.setAttribute('aria-current','step'):e.removeAttribute('aria-current'));
    document.querySelectorAll('.land').forEach((e,j)=>e.classList.toggle('here',LANDS[j]===l));
    if(!l&&was)$(`.land[href="#${was.id}"]`).focus({preventScroll:true});
    travel(l,was,first?0:1);
  }
  drawWork(l,work);
}
addEventListener('hashchange',route);
const refresh=()=>{measure();if(walking){skip=true;return}show(cur?viewAt(...cur.at,near()):homeView());if(cur)stand()};
addEventListener('resize',refresh);

// ---- التنقل: زراير، أسهم، عجلة الماوس، وسحب بالصباع. وأي دوسة وإحنا ماشيين بتوصّلك على طول
const step=n=>{if(walking||sheetOn||dlg.open)return;const j=cur?LANDS.indexOf(cur)+n:n>0?0:-1;if(j>=0&&j<LANDS.length)location.hash=LANDS[j].id};
addEventListener('keydown',e=>{
  if(dlg.open)return;
  if(e.key==='Escape'&&cur){location.hash=$('#back').hash;return}
  if(walking){skip=true;return}
  if(e.key==='ArrowLeft'||e.key==='ArrowDown')step(1);else if(e.key==='ArrowRight'||e.key==='ArrowUp')step(-1)});
document.addEventListener('click',e=>{if(walking&&!e.target.closest('a'))skip=true});
let wheel=0;addEventListener('wheel',e=>{const t=Date.now(),gap=t-wheel;wheel=t;if(Math.abs(e.deltaY)>20&&gap>160)step(Math.sign(e.deltaY))},{passive:true}); // gap: دفعة العجلة الواحدة بمحطة واحدة
let sx,sy;
addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY});
addEventListener('pointerup',e=>{if(!cur||e.pointerType==='mouse')return;const x=e.clientX-sx,y=e.clientY-sy;if(Math.abs(x)>50&&Math.abs(x)>Math.abs(y))step(Math.sign(x))});

// ---- الصوت
const snd=$('#snd');au.volume=.5;au.onplay=au.onpause=()=>{snd.querySelector('span').textContent=au.paused?'شغّل الصوت':'اقفل الصوت';snd.setAttribute('aria-pressed',!au.paused)};
snd.onclick=()=>au.paused?au.play().catch(()=>{}):au.pause();

// ---- نار وبلورات ولمعة مية، عشان العالم يبقى حي
const g=$('#fx').getContext('2d'),F='#ff9a3c',V='#a45cff',C='#59d8ff',src=[[675,307,F],[848,292,F],[900,310,F],[542,375,F],[600,410,F],[703,358,F],[726,460,F],[817,408,F],[1340,560,F],[1300,740,F],[1130,870,F],[1695,290,F],[1740,290,F],[1555,470,F],[1610,470,F],[205,890,F],[180,1025,F],[620,1080,V],[607,1150,V],[1218,1080,V],[1220,1150,V],[917,1300,V],[812,1300,V],[1017,1300,V],[1003,880,V],[1083,925,V],[965,1075,V],[1045,1050,V],[2255,380,C],[2115,245,C],[2390,280,C],[2080,390,C],[2375,430,C],[2225,455,C],[2512,871,F],[2573,919,F],[2673,712,F],[2943,693,F]];
const dots=Array.from({length:150},(_,i)=>({s:src[i%src.length],p:Math.random(),v:.003+Math.random()*.005,x:Math.random()*30-15}));
const sea=Array.from({length:90},()=>{const q=[[2100,60,1200,160],[2560,120,760,250],[1500,1290,600,130],[1050,30,900,90],[600,390,240,70],[470,700,170,90],[2500,1230,800,170]][Math.random()*7|0];return[q[0]+Math.random()*q[2],q[1]+Math.random()*q[3],Math.random()*6]});
function fx(t){
  if(!dlg.open&&!sheetOn&&!walking){
    g.clearRect(0,0,1675,724);g.save();g.scale(.5,.5);
    src.forEach(([x,y,c],i)=>{const r=c===F?46:c===V?64:80,k=c===F?.32+.1*Math.sin(t/90+i*7)*Math.sin(t/230+i):.26+.16*Math.sin(t/900+i),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c+'00');g.globalAlpha=Math.max(0,k);g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)});
    for(const d of dots){d.p=(d.p+d.v)%1;const[x,y,c]=d.s;g.globalAlpha=Math.sin(Math.PI*d.p);g.fillStyle=c;g.beginPath();g.arc(x+d.x+Math.sin(d.p*6+d.x)*8,y-d.p*75,2.6*(1-d.p*.5),0,7);g.fill()}
    g.fillStyle='#cfeaff';for(const[x,y,o]of sea){g.globalAlpha=Math.max(0,Math.sin(t/800+o))*.4;g.fillRect(x,y,13,1.8)}
    g.restore();
  }
  if(!still)setTimeout(()=>requestAnimationFrame(fx),33);
}
route();requestAnimationFrame(fx);
