const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
document.documentElement.classList.add('js');
const icon={w:'<svg class="ic" viewBox="0 0 30 30"><rect width="30" height="30" rx="9" fill="#1f9d57"/><path d="M8 22l1.200-3.700a7.300 7.300 0 1 1 2.900 2.700z" fill="#fff"/></svg>',i:'<svg class="ic" viewBox="0 0 30 30"><rect width="30" height="30" rx="9" fill="#0f0f11"/><rect x="8" y="8" width="14" height="14" rx="4.500" fill="none" stroke="#fff" stroke-width="2"/><circle cx="15" cy="15" r="3.300" fill="none" stroke="#fff" stroke-width="2"/></svg>',v:'<svg class="ic" viewBox="0 0 30 30"><rect width="30" height="30" rx="9" fill="#0f0f11"/><path d="M9 13v4M13 9v12M17 12v6M21 14v2" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/></svg>'};

const ib=(d,f='#0f0f11')=>`<svg class="ic" viewBox="0 0 30 30"><rect width="30" height="30" rx="9" fill="${f}"/><g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>`;
icon.o=ib('<path d="M8 9h2l2 9h8l2-6H11"/><path d="M13 22h.01M19 22h.01"/>');icon.s=ib('<path d="M15 7l7 4v8l-7 4-7-4v-8zM8 11l7 4 7-4M15 15v8"/>');icon.t=ib('<path d="M7 10h10v10H7zM17 13h4l2 3v4h-6M11 22h.01M20 22h.01"/>');
icon.p=ib('<path d="M10 9h10M10 13h10M11 9c7 0 7 8 0 8h-1l7 6"/>');icon.d=ib('<path d="M10 7h7l4 4v12H10zM13 15h5M13 19h5"/>');icon.r=ib('<path d="M9 21v-5M15 21V9M21 21v-8"/>');
$$('[data-ic]').forEach(e=>e.outerHTML=icon[e.dataset.ic]);

// moving rooms: still picture first, video plays only while it is on screen
const seen=new IntersectionObserver(es=>es.forEach(({target:v,isIntersecting:x})=>{if(x){if(!v.src)v.src=v.dataset.src;v.play().catch(()=>{})}else v.pause()}),{rootMargin:'150px'});
$$('.room').forEach(r=>{const n=r.dataset.r;r.innerHTML=`<img src="m/${n}.webp?v=62" alt="${r.dataset.alt||''}">`;if(still||r.closest('.prod')||r.closest('.owner'))return;const v=document.createElement('video');Object.assign(v,{muted:true,loop:true,playsInline:true,preload:'none'});v.dataset.src=`m/${n}.mp4?v=62`;v.style.opacity=0;v.onplaying=()=>v.style.opacity=1;v.setAttribute('aria-hidden','true');r.append(v);seen.observe(v)});

// six rooms: a sharp picture while the work waits, the fix plays once when the line arrives, then a sharp picture again. Nothing loops.
const jobs=$$('.job'),tags=$$('.st.j'),labs=$$('.job .lab');
const scenes=jobs.map(e=>{const box=$('.sc',e),b=$('.b',e),k=e.dataset.k;let ok=false,v=null,ask=false;
 const load=()=>{if(ask||still)return;ask=true;fetch(`m/r-${k}.mp4?v=62`).then(r=>r.blob()).then(f=>{const n=document.createElement('video');Object.assign(n,{muted:true,playsInline:true,preload:'auto',src:URL.createObjectURL(f)});n.setAttribute('aria-hidden','true');b.before(n);v=n;n.ontimeupdate=()=>{if(ok&&n.currentTime>n.duration-.75)box.classList.add('end')};n.onended=()=>box.classList.add('end')}).catch(()=>{})};
 return{load,rest(){if(ok&&!box.classList.contains('end')){box.classList.add('end');if(v)setTimeout(()=>{if(box.classList.contains('end'))v.pause()},600)}},set(x,near){if(x===ok)return;ok=x;box.classList.remove('end');if(x){if(near&&v&&v.readyState>1){v.currentTime=0;v.playbackRate=1.35;v.style.transition='opacity .3s';v.style.opacity=1;v.play().catch(()=>box.classList.add('end'))}else box.classList.add('end')}else if(v){v.pause();v.style.opacity=0}}}});

// content rows
$$('.chat,.chain').forEach(c=>[...c.children].forEach((e,i)=>e.style.setProperty('--i',i)));

// the product: a day of finished work. It walks through by itself until someone clicks
const JOBS=[
['c','w','Ananya asked for Friday 4 pm','Fitting booked, reminder set','6:42 pm','Ananya, fitting','WhatsApp',['Can I come for a fitting on Friday at 4?','>Yes, 4 pm is free. Which order is it for?','The blue kurta','>Booked. I\'ve kept it aside for you.'],['Slot added to the calendar','Order #1038 kept aside','Reminder set for Friday, 10 am']],
['o','o','Online order, two kurtas','Invoiced, courier booked','6:09 pm','Order #1042','Website',['2 cotton kurtas, blue, size M','₹2,998, paid online','Deliver to Vizag'],['Stock reduced, 14 left','GST invoice made and sent','Courier pickup tomorrow, 11 am']],
['a','d','Bill from Sri Traders','14 items entered from a photo','5:55 pm','Sri Traders, bill 883','Photo',['14 items read from the photo','Total ₹36,420 with GST','One price is ₹4 higher than the last bill'],['All 14 items entered','Matched with purchase order 212','Price change shown to you']],
['o','s','Blue cotton is running low','Purchase order waiting for your yes','5:31 pm','Blue cotton, 12 metres left','Stock',['About 3 days of stock left','Last price ₹180 a metre, Sri Traders','Suggested order: 100 metres'],['Purchase order drafted','Sent to you for approval','Nothing is ordered until you say yes']],
['a','p','Ravi\'s payment was late','₹2,500 received after a reminder','5:04 pm','Ravi Teja, ₹2,500','Payments',['>Hi Ravi, ₹2,500 for order #1019 is due. Here is the link.','Paid now, please check','>Received, thank you. Your receipt is attached.'],['Matched in the bank statement','Marked as paid','Receipt sent']],
['c','i','rahul_v asked the price','Order placed, cash on delivery','4:47 pm','rahul_v, new order','Instagram',['Price of the blue one?','>₹1,499. Which size do you need?','M. Is COD ok?','>Yes. Tap to confirm your address.'],['Address confirmed','Order #1041 created','Tracking link goes out tomorrow']],
['c','v','Missed call from Prakash','Called back, 50 uniforms quoted','4:20 pm','Prakash, bulk order','Call',['>Hello, you called Meera Boutique a minute ago. How can I help?','I need fifty uniforms by the 15th.','>Sure. I\'ll send a quote to your WhatsApp now.'],['Quote made from your price list','Sent for your approval first','Call written down']],
['o','t','Three parcels are delayed','Customers told, new dates shared','3:58 pm','Courier delay','Delivery',['3 parcels stuck in Vijayawada','New delivery date: Monday'],['All 3 customers told','Dates updated in the orders','Marked for a check on Monday']],
['a','r','Yesterday\'s accounts','Closed, report on your phone','9:00 am','Daily report','Report',['Sales ₹48,200 from 31 orders','2 dues left, ₹6,400','Best seller: blue cotton kurta'],['Cash and bank matched','Report sent at 9 am','2 dues added to reminders']]];
const rows=$('#rows'),detail=$('#detail'),app=$('#app');let sel=0,held=false;
rows.innerHTML=JOBS.map((r,i)=>`<button class="row" data-k="${r[0]}" style="--i:${i}">${icon[r[1]]}<div><b>${r[2]}</b><small>${r[3]}</small></div><time>${r[4]}</time></button>`).join('');
const btn=$$('.row',rows);
$$('aside button',app).forEach(b=>{const k=b.dataset.f;$('span',b).textContent=JOBS.filter(j=>!k||j[0]===k).length;b.onclick=()=>{held=true;$$('aside button',app).forEach(x=>x.classList.toggle('cur',x===b));btn.forEach(x=>x.hidden=k&&x.dataset.k!==k);show(btn.findIndex(x=>!x.hidden))}});
function show(i){sel=i;const j=JOBS[i];btn.forEach((b,n)=>b.classList.toggle('sel',n===i));
 detail.innerHTML=`<div class="t">${j[5]}<span>${j[6]}</span></div><div class="chat plain">${j[7].map((m,n)=>`<p class="${m[0]==='>'?'me':''}">${m.replace(/^>/,'')}</p>`).join('')}</div><ul class="did">${j[8].map(d=>`<li>${d}</li>`).join('')}</ul>`;
 if(!still)[...$$('.chat p',detail),...$$('.did li',detail)].forEach((e,n)=>e.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:450,delay:n*260,fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)'}))}
btn.forEach((b,i)=>b.onclick=()=>{held=true;show(i)});show(0);
if(!still)setInterval(()=>{if(held||document.hidden||app.matches(':hover'))return;const r=app.getBoundingClientRect();if(r.bottom<80||r.top>innerHeight)return;show((sel+1)%(innerWidth<761?4:JOBS.length))},5200);

// the sample call: audio, waveform and words stay in step
const au=$('#au'),T=[0,4.05,7.53,11.64,15.63,23.6],li=$$('#lines li'),wave=$('#wave'),pl=$('.player');
wave.innerHTML=Array.from({length:64},(_,i)=>`<i style="--h:${(.2+.75*Math.abs(Math.sin(i*1.700)*Math.cos(i*.43+1))).toFixed(2)}"></i>`).join('');const bars=$$('i',wave);
const mmss=s=>`${s/60|0}:${String(s%60|0).padStart(2,'0')}`;
function tick(){const c=au.currentTime,d=au.duration||T.at(-1);bars.forEach((b,i)=>b.classList.toggle('p',c>0&&i/64<c/d));li.forEach((l,i)=>l.classList.toggle('now',c>0&&c>=T[i]&&c<T[i+1]));$('#clock').textContent=mmss(c);if(!au.paused)requestAnimationFrame(tick)}
$('#play').onclick=()=>au.paused?au.play():au.pause();au.onplay=()=>{pl.classList.add('on');$('#play').setAttribute('aria-label','Pause the sample call');tick()};au.onpause=()=>{pl.classList.remove('on');$('#play').setAttribute('aria-label','Play the sample call')};
li.forEach((l,i)=>l.onclick=()=>{au.currentTime=T[i]+.02;au.play()});

$('#form').onsubmit=e=>{e.preventDefault();$('output').textContent='Preview only: this form is not connected yet.'};

// straight runs with round turns
const len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])||1,to=(a,b,k)=>{const t=Math.min(.5,k/len(a,b));return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]};
const turns=(p,R,from=1)=>{let d='';for(let i=from;i<p.length-1;i++){const s=to(p[i],p[i-1],R),e=to(p[i],p[i+1],R);d+=`L${s}Q${p[i]} ${e}`}return d+`L${p.at(-1)}`},soft=(p,R)=>`M${p[0]}`+turns(p,R);

// first screen: a living office. Scrolling pulls the camera back until it is the small room in the middle
const off=$('.office'),ov=$('video',off),cv=$('canvas',off),cx=cv.getContext('2d'),PN=133,blobs=[],bit=new Map();let shot=-1,want=0;
async function grab(){const d=innerWidth<1041?'m/pull/s/':'m/pull/',q=[...Array(PN).keys()].sort((a,b)=>(a%8>0)-(b%8>0)||a-b);await Promise.all(Array.from({length:6},async()=>{while(q.length){const n=q.shift();try{blobs[n]=await(await fetch(`${d}${String(n).padStart(3,'0')}.webp?v=62`)).blob()}catch{}}}))}
function near(n){for(let k=0;k<13;k++){const i=n+(k%2?(k+1)/2:-k/2);if(i>=0&&i<PN&&blobs[i]&&!bit.has(i)){bit.set(i,null);createImageBitmap(blobs[i]).then(b=>{if(Math.abs(i-want)>12){b.close();bit.delete(i)}else bit.set(i,b)},()=>bit.delete(i))}}for(const[i,b]of bit)if(b&&i&&Math.abs(i-want)>12){b.close();bit.delete(i)}}
function draw(n){want=n;near(n);let best=-1;for(const[i,b]of bit)if(b&&(best<0||Math.abs(i-n)<Math.abs(best-n)))best=i;if(best<0||best===shot)return;shot=best;cx.drawImage(bit.get(best),0,0,1920,1080)}
function camera(pr){const f=S.f,a=S.small?ease(seg(pr,0,.55)):0,x=mix(f.x0,f.x1,a);off.style.setProperty('--x',x+'px');const end=seg(pr,.95,1);off.style.opacity=1-end;off.style.visibility=end===1?'hidden':'';und.parentNode.style.zIndex=pr<.5?4:'';
 if(!still){draw(Math.round(seg(pr,.02,.94)*(PN-1)));cv.style.opacity=shot<0?0:seg(pr,.004,.03);const idle=pr<.05&&story.getBoundingClientRect().bottom>0;if(idle&&ov.paused)ov.play().catch(()=>{});else if(!idle&&!ov.paused)ov.pause()}}
if(still)ov.remove();else addEventListener('load',grab);
addEventListener('load',async()=>{for(const i of $$('.job img'))await i.decode().catch(()=>{})});

// the story: one camera follows the line, stops close at every room, then steps back to show the whole evening done
const story=$('#story'),stage=$('.stage'),copy=$('.copy'),own=$('.owner'),und=$('#thread .u'),th=$('#thread .run'),head=$('.head'),caps=$$('.hs>div'),swb=$$('.sw button'),bar=$('.sumbar'),myst=$('.st.me'),gd=$('#thread .guide'),tells=$$('.tell>div'),tell=$('.tell');let S={},sp=0,born=0,born0=0;
const at=(e,x,y)=>{let l=0,t=0;for(let n=e;n&&n!==stage;n=n.offsetParent){l+=n.offsetLeft;t+=n.offsetTop}return[l+e.offsetWidth*x,t+e.offsetHeight*y]};
const FIRST=2.35,STEP=1.15,STAY=.5,OUT=FIRST+5*STEP+STAY,END=OUT+1.5;
// the outline of a room with its base, standing at a floor point
const HULL=[[0,-.687],[.5,-.458],[.64,.011],[.64,.077],[0,.414],[-.64,.077],[-.64,.011],[-.5,-.458]],body=(e,z)=>HULL.map(([x,y])=>[e[0]+x*z,e[1]+y*z]);
// shortest push that frees shape a from shape b
function free(a,b,m){let best=1e9,bx=0,by=0;for(const q of[a,b])for(let i=0;i<q.length;i++){const p=q[i],n=q[(i+1)%q.length];let x=p[1]-n[1],y=n[0]-p[0];const l=Math.hypot(x,y)||1;x/=l;y/=l;let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const v of a){const d=v[0]*x+v[1]*y;a0=Math.min(a0,d);a1=Math.max(a1,d)}for(const v of b){const d=v[0]*x+v[1]*y;b0=Math.min(b0,d);b1=Math.max(b1,d)}const f=b1+m-a0,g=a1+m-b0;if(f<=0||g<=0)return null;if(f<best){best=f;bx=x;by=y}if(g<best){best=g;bx=-x;by=-y}}return[bx*best,by*best]}
// room i grows where it stands: how far everyone has to step aside for it
function settle(i,E,W,H,F,r2,o2,oe,txt,small){const e=E.map(p=>[...p]),z=E.map((_,k)=>k===i?F:r2),me=small?.5:.3,top=small?0:78,cx=Math.max(...tags.map(e=>e.offsetWidth))/2,ch=tags[i].offsetHeight,low=k=>H-(k===i&&!small?F*.277+ch+12:z[k]*.414+10),hub=body([oe[0],oe[1]+o2*.043],o2),card=()=>{const x=e[i][0],y=e[i][1]+F*.277;return[[x-cx,y],[x+cx,y],[x+cx,y+ch],[x-cx,y+ch]]};
 for(let n=0;n<170;n++){if(n<110)e.forEach((p,k)=>{const f=k===i?.1:.05;p[0]+=(E[k][0]-p[0])*f;p[1]+=(E[k][1]-p[1])*f});
  for(let a=0;a<6;a++){for(let b=a+1;b<6;b++){const v=free(body(e[a],z[a]),body(e[b],z[b]),10);if(v){const s=a===i?me:b===i?1-me:.5;e[a][0]+=v[0]*s;e[a][1]+=v[1]*s;e[b][0]-=v[0]*(1-s);e[b][1]-=v[1]*(1-s)}}
   for(const o of txt?a===i?[hub,txt]:[hub,txt,card()]:[hub]){const v=free(body(e[a],z[a]),o,10);if(v){e[a][0]+=v[0];e[a][1]+=v[1]}}
   e[a][0]=Math.min(W-10-z[a]*.64,Math.max(10+z[a]*.64,e[a][0]));e[a][1]=Math.min(low(a),Math.max(top+z[a]*.687,e[a][1]))}}
 return e}
function lay(){const W=stage.clientWidth,H=stage.clientHeight,small=W<1041,a=$('#ans'),p0=at(a,0,1.05),p1=at(a,1,1.02);
 und.setAttribute('d',`M${p0}C${p0[0]+(p1[0]-p0[0])*.35},${p0[1]+7} ${p1[0]-(p1[0]-p0[0])*.3},${p1[1]-3} ${p1}`);const u=und.getTotalLength();
 // every room keeps its own place. E: the point where it stands on the floor, the line runs through these. Reading order: left side down, right side down
 const KF=.223,F=small?Math.min(W*.62,H*.3):Math.min(H*.47,W*.228),r=small?Math.min(H*.122,W*.31):Math.min(H*.275,W*.142),r2=small?r*.62:r*.68,hw=Math.max(...caps.map(e=>e.firstElementChild.offsetWidth))/2;
 const O=small?[W/2,H*.352]:[W/2,H*.622],os=small?H*.152:Math.min(H*.375,W*.205),o2=os*(small?.58:.6),oe=[O[0],O[1]+os*.18];
 const xT=Math.max(r*.64+W*.05,Math.min(W*.262,W/2-hw-r*.64-22)),xM=Math.min(xT-r*.5,Math.max(r*.64+16,W*.112)),yT=H*.302,yB=Math.min(H*.752,H-r*.5-(small?0:tags[0].offsetHeight)-14),yM=(yT+yB)/2;
 const P=small?[[.27,.497],[.73,.497],[.73,.676],[.27,.676],[.27,.855],[.73,.855]].map(p=>[W*p[0],H*p[1]]):[[xT,yT],[xM,yM],[xT,yB],[W-xT,yT],[W-xM,yM],[W-xT,yB]],E=P.map(p=>[p[0],p[1]+r*KF]);
 stage.style.setProperty('--f',F+'px');own.style.width=(S.ow=os)+'px';own.style.setProperty('--ow',os+'px');
 tell.style.height=small?'':oe[1]-o2*.645-6+'px';
 const tw=Math.max(...tells.map(e=>Math.max(...[...e.children].map(q=>q.offsetWidth))))/2,ty=oe[1]-o2*.645,txt=small?null:[[W/2-tw-16,0],[W/2+tw+16,0],[W/2+tw+16,ty],[W/2-tw-16,ty]];
 const cw=tags.map(e=>e.offsetWidth/2),sh=small?[0,0,0,0,0,0]:tags.map((_,i)=>{const m=i>2?-1:1,q=i%3;return m*(q===0?Math.max(0,xM+r*.5+10+cw[i]-xT):q===1?-Math.min(Math.max(0,xM-cw[i]-9),Math.max(0,xM+cw[i]-(xT-r*.5-10))):0)});
 S={W,H,small,sh,u,r,r2,F,P,E,O,os,o2,oe,KF,ow:S.ow,exit:small?W-7:Math.min(W*.968,E[5][0]+(H-E[5][1])/.51)};
 S.go=(small?E:E.slice(3)).map((_,i)=>settle(i,E,W,H,F,r2,o2,oe,txt,small));if(!small)S.go.push(...S.go.map(e=>e.map((_,k)=>[W-e[(k+3)%6][0],e[(k+3)%6][1]])));
 const top=off.offsetTop,bw=off.clientWidth,bh=off.clientHeight,iw=Math.max(bw,bh*16/9),ih=iw*9/16,X=c=>Math.min(0,Math.max(bw-iw,bw/2-iw*c)),y=(bh-ih)*.62;S.f={x0:X(small?.72:.5),x1:X(.4996)};off.style.setProperty('--iw',iw+'px');off.style.setProperty('--ih',ih+'px');off.style.setProperty('--y',y+'px');
 S.from=[S.f.x1+iw*.4996,top+y+ih*.5464];S.fs=iw*.2449;S.pull=H*(small?1.1:1.5)}
const mix=(a,b,t)=>a+(b-a)*t,seg=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a))),ease=t=>t*t*(3-2*t),glide=t=>t*t*t*(t*(6*t-15)+10);
function play(dt,now){const r=story.getBoundingClientRect(),room=r.height-innerHeight-S.pull;if(r.bottom<-50)return;const goal=Math.min(1,Math.max(-S.pull/room,(-r.top-S.pull)/room));if(!born0){born0=1;sp=goal}{const step=(goal-sp)*(1-Math.exp(-dt*6)),cap=2.2*dt/END;sp=still?goal:sp+(sp>0&&goal<1?Math.max(-cap*2,Math.min(cap,step)):step)}if(Math.abs(goal-sp)<.00005)sp=goal;
 const pr=Math.min(1,1+sp*room/S.pull),t=Math.max(0,sp)*END,{W,H,P,O,k:K}=S;camera(pr);
 // hero words and their underline
 const cg=seg(pr,.04,.24);copy.style.opacity=1-cg;copy.style.transform=`translateY(${-70*ease(cg)}px)`;copy.style.visibility=cg===1?'hidden':'';
 const ug=still?1:ease(seg(now-born,250,1500)),ux=S.u*ease(seg(pr,.03,.2));und.style.strokeDasharray=`${Math.max(.01,S.u*ug-ux)} ${S.u*2}`;und.style.strokeDashoffset=-ux;und.style.opacity=S.u*ug-ux>1?1:0;
 const T=i=>FIRST+STEP*i,w=jobs.map((e,i)=>glide(seg(t,T(i)-.42,T(i)))*(1-glide(seg(t,T(i)+STAY,T(i)+STAY+.4)))),near=glide(seg(t,FIRST-.85,FIRST-.3))*(1-glide(seg(t,OUT+.12,OUT+.7))),
  // who the others make space for. It passes from one room straight to the next
  give=jobs.map((e,i)=>glide(i?seg(t,T(i)-.6,T(i)):seg(t,FIRST-.5,FIRST))*(1-glide(i<5?seg(t,T(i+1)-.6,T(i+1)):seg(t,OUT,OUT+.6))));
 let who=-1;w.forEach((x,i)=>{if(x>.7)who=i});
 const put=(e,p,size,base,o)=>{e.style.transform=`translate(${p[0]}px,${p[1]}px) translate(-50%,-50%) scale(${size/base})`;e.style.visibility=o<.004?'hidden':'';e.style.opacity=o};
 // his room first takes over from the big office, settles in the middle, then makes space for the work
 const home=ease(seg(t,.02,.55)),om=mix(mix(S.fs,S.os,home),S.o2,near),oo=[mix(S.from[0],O[0],home),mix(S.from[1],S.oe[1]-om*.18,home)];put(own,oo,om,S.ow,pr>.94||still?1:0);own.style.zIndex=3;
 const pos=[],siz=[];let done=0;jobs.forEach((e,i)=>{const b0=S.small?.44:.16,b=ease(seg(t,b0+i*.05,b0+.42+i*.05)),ok=t>T(i)-.1,k=w[i];done+=ok;scenes[i].set(ok,Math.abs(t-T(i))<.9);if(t>T(i)+STAY+.25)scenes[i].rest();if(t>T(i)-2.3||pr>.5&&i<2)scenes[i].load();
  const f=S.E[i].slice();S.go.forEach((e,n)=>{f[0]+=(e[i][0]-S.E[i][0])*give[n];f[1]+=(e[i][1]-S.E[i][1])*give[n]});
  const size=mix(mix(S.r,S.r2,near)*(.95+.05*b),S.F,k),p=[f[0],f[1]-size*S.KF+(1-b)*H*.035];pos.push(f);siz.push(size);
  put(e,p,size,S.F,b);e.style.zIndex=k>.02?4:2;labs[i].style.opacity=S.small?1-near:1-k;e.classList.toggle('ok',ok);
  const g=tags[i],o=Math.max(seg(b,.8,1)*(1-seg(near,.02,.25)),seg(k,.88,.99)*(S.small?0:1));g.style.opacity=o;g.style.visibility=o?'':'hidden';g.style.transform=`translate(${p[0]+S.sh[i]*(1-near)}px,${p[1]+size*.5}px) translate(-50%,0)`;g.classList.toggle('ok',ok)});
 // one line, one fixed route along the floor: his office, down the left side, back past him, down the right side and out. Dashes show the way, ink follows the work
 {const hub=[oo[0],oo[1]+om*.18],q=[[hub]],K=.51,U=(a,b)=>{const x=a[0]-b[0],y=(b[1]-a[1])/K;return(x-y)/2},
   // the corner between a and b when the line keeps to the two directions of the floor
   ell=(a,b)=>{const u=U(a,b);return[a[0]-u,a[1]-u*K]};
  if(S.small)pos.forEach((b,i)=>{const a=i?pos[i-1]:hub;q.push(i%2||!i?[[b[0],a[1]],b]:[[a[0],b[1]],b])});
  else pos.forEach((b,i)=>q.push(i===3?[ell(pos[2],hub),hub,b]:[b]));
  const e=pos[5],xe=S.exit,ye=e[1]+(xe-e[0])*K;q.push(S.small?[[xe,e[1]],[xe,H+10]]:ye<H-4?[[xe,ye],[xe,H+10]]:[[e[0]+(H+10-e[1])/K,H+10]]);
  const pts=q.flat(),R=S.small?14:18;let d=`M${pts[0]}`,l=0,n=0,at=pts[0];const cum=[],ends=q.map(s=>n+=s.length);
  for(let i=1;i<pts.length;i++){const p=pts[i],x=pts[i+1];if(x){const a=to(p,at,R),b=to(p,x,R);d+=`L${a}Q${p} ${b}`;l+=Math.hypot(a[0]-at[0],a[1]-at[1])+(2*Math.hypot(b[0]-a[0],b[1]-a[1])+Math.hypot(p[0]-a[0],p[1]-a[1])+Math.hypot(b[0]-p[0],b[1]-p[1]))/3;at=b}else{d+=`L${p}`;l+=Math.hypot(p[0]-at[0],p[1]-at[1])}if(ends.includes(i+1))cum.push(l)}
  let ink=0;pos.forEach((_,i)=>{const g=ease(seg(t,T(i)-(i===3?.72:.6),T(i)-.12));if(g>0)ink=mix(i?cum[i-1]:0,cum[i],g)});const out=ease(seg(t,OUT+.45,END-.15));if(out>0)ink=mix(cum[5],cum[6],out);
  for(const x of[th,gd]){x.setAttribute('d',d);x.setAttribute('pathLength',l)}
  th.style.strokeDasharray=`${ink} ${l*2}`;th.style.opacity=ink>1?1:0;gd.style.opacity=ease(seg(t,S.small?.8:.45,S.small?1.1:.85))*(1-seg(t,OUT,OUT+.3))}

 skip.classList.toggle('on',t>FIRST-.7&&t<OUT);{const end=t>OUT+.2,on=pr>.9&&(t>.42&&t<FIRST-.85||t>OUT+.62);head.classList.toggle('on',on);bar.classList.toggle('on',on&&t>.6);bar.classList.toggle('ok',end);caps.forEach((c,i)=>c.classList.toggle('on',on&&!!i===end));swb.forEach((b,i)=>{const v=String(!!i===end);if(b.getAttribute('aria-pressed')!==v)b.setAttribute('aria-pressed',v)});
  const o=seg(t,.45,.7)*(1-seg(near,.02,.25));myst.style.opacity=o;own.querySelector('.lab').style.opacity=S.small?0:1;myst.style.visibility=o?'':'hidden';myst.style.transform=`translate(${oo[0]}px,${oo[1]+om*.475}px) translate(-50%,0)`;myst.classList.toggle('ok',end);
  }
 tells.forEach((e,i)=>{e.classList.toggle('on',who===i);e.classList.toggle('past',who>i||t>OUT+.2);e.classList.toggle('ok',t>T(i)-.1)})}
// scrolling hard can't blow past the rooms: inside the story a wheel or a flick moves at most this fast. Links, keys, the scroll bar and Skip are never held back
const skip=$('.skip');{let tgt=0,y=0,on=false,last=0,ty=0;const box=()=>{const a=story.offsetTop,e=a+story.offsetHeight-innerHeight;return[a,e]},go=y=>scrollTo({top:y,behavior:'instant'});
 const vmax=()=>{const[a,e]=box();return y<a+S.pull?S.pull/1.1:(e-a-S.pull)/END*.95};
 const tick=n=>{if(!on)return;const dt=Math.min(.05,(n-last)/1000||.016);last=n;const v=vmax()*dt,d=(tgt-y)*(1-Math.exp(-dt*9));y+=Math.max(-v*1.8,Math.min(v,d));if(Math.abs(tgt-y)<.6){y=tgt;on=false}go(y);if(on)requestAnimationFrame(tick)};
 const push=d=>{const[a,e]=box(),now=scrollY;if(now<a||now>e-1&&d>0||now>e||now<=a&&d<0){on=false;return false}if(!on||Math.abs(now-y)>60){y=tgt=now}const far=vmax()*.55;if(d*(tgt-y)<0)tgt=y;tgt=Math.max(a,Math.min(e,Math.max(y-far*1.8,Math.min(y+far,tgt+d))));if(!on){on=true;last=performance.now();requestAnimationFrame(tick)}return true};
 if(!still){addEventListener('wheel',e=>{if(e.ctrlKey||e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;if(push(e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?innerHeight:1)))e.preventDefault()},{passive:false});
  let vy=0,tt=0;story.addEventListener('touchstart',e=>{ty=e.touches[0].clientY;vy=0;tt=e.timeStamp},{passive:true});
  story.addEventListener('touchmove',e=>{if(e.touches.length>1)return;const c=e.touches[0].clientY,d=ty-c;ty=c;vy=.6*vy+.4*d/Math.max(1,e.timeStamp-tt);tt=e.timeStamp;if(e.cancelable&&push(d*1.25))e.preventDefault()},{passive:false});
  story.addEventListener('touchend',()=>{if(Math.abs(vy)>.15)push(vy*320)},{passive:true})}
 {const to=k=>{on=false;scrollTo({top:story.offsetTop+S.pull+(story.offsetHeight-innerHeight-S.pull)*k/END,behavior:'instant'})};swb[0].onclick=()=>to(1.2);swb[1].onclick=()=>to(END-.12);bar.onclick=$('.hc button').onclick=()=>to(FIRST+.25)}
 skip.onclick=()=>{on=false;$('#product').scrollIntoView({behavior:'instant'})};
 addEventListener('keydown',()=>on=false);addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')on=false})}
$$('.svc>*,.back>*,.intro>*,.types>*,.steps li,.app').forEach(e=>{e.classList.add('rv')});const rv=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rv.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});$$('.rv').forEach(e=>rv.observe(e));$$('.types>*,.steps li').forEach((e,i)=>e.style.transitionDelay=i%6*70+'ms');

// then the same line runs down the page to the last button
const main=$('main'),svg=$('#line'),paths=$$('path',svg).filter(p=>!p.closest('defs')),inks=$$('.ink',svg),dark=$('.dark'),gos=$$('.go');let L=1,ys=[],cur=0,tipY=0;const N=1400;
function build(){const m=main.getBoundingClientRect(),W=m.width,p=[];
 $$('[data-w]').forEach(e=>{const r=e.getBoundingClientRect();(W<761?e.dataset.m||'1,0 1,1':e.dataset.w).split(' ').forEach(q=>{const [x,y]=q.split(','),n=parseFloat(y),l=p.at(-1),Y=y.endsWith('p')?(y[0]==='-'?r.height+n:n):r.height*n;p.push([x==='='?l[0]:Math.min(W-7,Math.max(7,(e.tagName==='SECTION'?W*x:r.left+r.width*x))),y==='='?l[1]:r.top-m.top+Y])})});
 p[0][1]=story.getBoundingClientRect().bottom-m.top;if(S.exit&&!S.small&&p[0][0]-S.exit>4)p.splice(0,1,[S.exit,p[0][1]],[p[0][0],p[0][1]+(p[0][0]-S.exit)*.51]);const d=soft(p,72);
 paths.forEach(x=>x.setAttribute('d',d));L=inks[0].getTotalLength();let top=0;ys=[];for(let i=0;i<=N;i++){top=Math.max(top,inks[0].getPointAtLength(L*i/N).y);ys.push(top)}
 inks.forEach(x=>x.style.strokeDasharray=`${L} ${L}`);const r=$('#inDark rect');r.setAttribute('x',dark.offsetLeft);r.setAttribute('width',dark.offsetWidth);r.setAttribute('y',dark.offsetTop);r.setAttribute('height',dark.offsetHeight)}
function goal(){const end=scrollY+innerHeight>=document.documentElement.scrollHeight-60,y=scrollY-main.offsetTop+innerHeight*.72;if(end)return L;let a=0,b=N;while(a<b){const c=(a+b)>>1;ys[c]<y?a=c+1:b=c}return L*a/N}
let last=0;function frame(n){const dt=Math.min(.05,(n-last)/1000);last=n;if(!born)born=n;play(dt,n);const g=goal();cur=still?g:cur+(g-cur)*(1-Math.exp(-dt*4.500));if(Math.abs(g-cur)<.5)cur=g;inks.forEach(x=>x.style.strokeDashoffset=L-cur);
 const m=main.getBoundingClientRect().top;tipY=inks[0].getPointAtLength(cur).y+m;gos.forEach(e=>{const r=e.getBoundingClientRect();if(r.top<Math.min(innerHeight*.8,tipY+60)||r.bottom<innerHeight*.5)e.classList.add('on')});requestAnimationFrame(frame)}
const fit=()=>{lay();build()};addEventListener('load',async()=>{await document.fonts.ready;fit();const ro=new ResizeObserver(fit);ro.observe(main);ro.observe(stage);requestAnimationFrame(frame)});
