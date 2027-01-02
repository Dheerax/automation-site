const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
document.documentElement.classList.add('js');
const icon={w:'<svg class="ic" viewBox="0 0 30 30"><rect width="30" height="30" rx="9" fill="#1f9d57"/><path d="M8 22l1.200-3.700a7.300 7.300 0 1 1 2.900 2.700z" fill="#fff"/></svg>',i:'<svg class="ic" viewBox="0 0 30 30"><rect width="30" height="30" rx="9" fill="#0f0f11"/><rect x="8" y="8" width="14" height="14" rx="4.500" fill="none" stroke="#fff" stroke-width="2"/><circle cx="15" cy="15" r="3.300" fill="none" stroke="#fff" stroke-width="2"/></svg>',v:'<svg class="ic" viewBox="0 0 30 30"><rect width="30" height="30" rx="9" fill="#0f0f11"/><path d="M9 13v4M13 9v12M17 12v6M21 14v2" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/></svg>'};

const ib=(d,f='#0f0f11')=>`<svg class="ic" viewBox="0 0 30 30"><rect width="30" height="30" rx="9" fill="${f}"/><g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>`;
icon.o=ib('<path d="M8 9h2l2 9h8l2-6H11"/><path d="M13 22h.01M19 22h.01"/>');icon.s=ib('<path d="M15 7l7 4v8l-7 4-7-4v-8zM8 11l7 4 7-4M15 15v8"/>');icon.t=ib('<path d="M7 10h10v10H7zM17 13h4l2 3v4h-6M11 22h.01M20 22h.01"/>');
icon.p=ib('<path d="M10 9h10M10 13h10M11 9c7 0 7 8 0 8h-1l7 6"/>');icon.d=ib('<path d="M10 7h7l4 4v12H10zM13 15h5M13 19h5"/>');icon.r=ib('<path d="M9 21v-5M15 21V9M21 21v-8"/>');
$$('[data-ic]').forEach(e=>e.outerHTML=icon[e.dataset.ic]);

// moving rooms: still picture first, video plays only while it is on screen
const seen=new IntersectionObserver(es=>es.forEach(({target:v,isIntersecting:x})=>{if(x){if(!v.src)v.src=v.dataset.src;v.play().catch(()=>{})}else v.pause()}),{rootMargin:'150px'});
$$('.room').forEach(r=>{const n=r.dataset.r;r.innerHTML=`<img src="m/${n}.webp?v=69" alt="${r.dataset.alt||''}">`;if(still||r.closest('.prod')||r.closest('.owner'))return;const v=document.createElement('video');Object.assign(v,{muted:true,loop:true,playsInline:true,preload:'none'});v.dataset.src=`m/${n}.mp4?v=69`;v.style.opacity=0;v.onplaying=()=>v.style.opacity=1;v.setAttribute('aria-hidden','true');r.append(v);seen.observe(v)});

// picture sequences travel as one packed file each. Rough steps come first inside the file, so motion works long before the rest has arrived
function reel(url,step,span){const blobs=[],bit=new Map();let want=0,asked=false,n=0;
 const far=i=>i%step&&Math.abs(i-want)>span+5,make=i=>{if(bit.has(i)||!blobs[i])return;bit.set(i,null);createImageBitmap(blobs[i]).then(b=>{if(far(i)){b.close();bit.delete(i)}else bit.set(i,b)},()=>bit.delete(i))};
 const read=async()=>{const res=await fetch(url);if(!res.ok)throw 0;const rd=res.body.getReader();let buf=new Uint8Array(1<<20),len=0,o=0,k=0,dv=new DataView(buf.buffer);
  for(;;){const{done,value}=await rd.read();if(done)break;if(len+value.length>buf.length){const g=new Uint8Array(Math.max(buf.length*2,len+value.length));g.set(buf.subarray(0,len));buf=g;dv=new DataView(buf.buffer)}buf.set(value,len);len+=value.length;
   if(!o&&len>4&&len>=4+dv.getUint32(0,true)*6){n=dv.getUint32(0,true);o=4+n*6}
   while(o&&k<n){const h=4+k*6,id=dv.getUint16(h,true),s=dv.getUint32(h+2,true);if(len<o+s)break;blobs[id]=new Blob([buf.slice(o,o+s)],{type:'image/webp'});o+=s;k++;if(id%step===0)make(id)}}
  if(k<n)throw 0};
 return{async load(){if(asked||still)return;asked=true;for(let t=0;t<4;t++)try{await read();return}catch{await new Promise(f=>setTimeout(f,700*(t+1)))}},
  count:()=>n,ready:()=>{for(const b of bit.values())if(b)return true;return false},
  // the closest picture that is there. Never steps back to one that is further away than what is on show
  draw(cx,x,shot){const m=Math.round(x);want=m;for(let k=0;k<=span*2;k++){const i=m+(k%2?(k+1)/2:-k/2);if(i>=0)make(i)}for(const[i,b]of bit)if(b&&far(i)){b.close();bit.delete(i)}
   let best=-1;for(const[i,b]of bit)if(b&&(best<0||Math.abs(i-m)<Math.abs(best-m)))best=i;if(best<0||best===shot||shot>=0&&Math.abs(best-m)>=Math.abs(shot-m))return shot;cx.drawImage(bit.get(best),0,0,cx.canvas.width,cx.canvas.height);return best}}}

// six rooms: a sharp picture while the work waits, the fix plays when the line arrives, then a sharp picture again. Scrolling back up plays the same thing backwards
const jobs=$$('.job'),greys=$$('.job .g');
// seconds a film takes. Filmed people move at 1.25 times their real pace, never faster, however hard someone scrolls
const LAST={clinic:5.9,bills:5.9,report:5.9,pack:3.4};
const scenes=jobs.map(e=>{const box=$('.sc',e),b=$('.b',e),cv=document.createElement('canvas'),cx=cv.getContext('2d'),R=reel(`m/r-${e.dataset.k}.bin?v=73`,16,5),dur=LAST[e.dataset.k]||2.8;cv.width=720;cv.height=Math.round(720/(parseFloat(getComputedStyle(e).getPropertyValue('--ar'))||1.047));cv.setAttribute('aria-hidden','true');b.before(cv);let pos=0,shot=-1;
 const show=()=>{box.classList.toggle('on',pos>0&&shot>=0);box.classList.toggle('end',pos>=1)};
 return{load:R.load,fin:()=>pos>.55,
  // goal 0 or 1, near: false when the line is several steps away. A room that is passed early finishes its film on its step
  tick(goal,near,dt){if(pos===goal)return;if(still||!near||!R.ready()){pos=goal;show();return}
   const v=1/dur;pos=goal?Math.min(1,pos+v*dt):Math.max(0,pos-v*dt);shot=R.draw(cx,pos*(R.count()-1),shot);show()}}});

// the black section: four examples of a job that runs by itself. They take turns until someone clicks
const RUNS=[
['An order comes in',['o','Order received','Website, two kurtas','6:09:02'],['s','Stock updated','Size M, 14 left','6:09:03'],['d','Invoice made','GST added, saved as PDF','6:09:05'],['t','Courier booked','Pickup tomorrow, 11 am','6:09:08'],['w','Customer told','Tracking link sent','6:09:09']],
['Someone asks for a price',['w','Message arrives','Blue kurta, size M?','11:20:04'],['r','Price checked','₹1,499, in stock','11:20:05'],['w','Reply sent','With photos and a link','11:20:07'],['d','Lead saved','Name, number, what they want','11:20:08'],['v','Follow-up set','If no answer by tomorrow','11:20:08']],
['A bill arrives',['d','Photo received','From Sri Traders','5:55:10'],['r','Items read','14 items, ₹36,420','5:55:14'],['s','Order matched','Purchase order 212','5:55:15'],['o','Entered in Tally','All 14 items, with GST','5:55:19'],['w','You are told','One price is ₹4 higher','5:55:20']],
['A payment is late',['d','Due date passed','Ravi, ₹2,500','10:00 am'],['w','Reminder sent','With a payment link','10:00 am'],['p','Money received','Paid by UPI','5:04 pm'],['r','Order closed','Matched to order 1018','5:04 pm'],['w','Receipt sent','On WhatsApp','5:04 pm']]];
{const ol=$('.fiv'),pk=$('.pickf');let cur=0,mine=false,seenAt=0;pk.innerHTML=RUNS.map((q,i)=>`<button aria-pressed="${!i}">${q[0]}</button>`).join('');const bt=$$('button',pk);
 const put=i=>{cur=i;bt.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));ol.innerHTML=RUNS[i].slice(1).map(([k,t,d,h],n)=>`<li style="--i:${n}">${icon[k]}<b>${t}</b><small>${d}</small><time>${h}</time></li>`).join('');if(!still&&ol.classList.contains('on'))$$('li',ol).forEach((e,n)=>e.animate([{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:420,delay:n*130,fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)'}))};
 put(0);bt.forEach((b,i)=>b.onclick=()=>{mine=true;put(i)});
 if(!still)new IntersectionObserver(([e])=>{clearInterval(seenAt);if(e.isIntersecting)seenAt=setInterval(()=>{if(!mine&&!document.hidden&&ol.classList.contains('on'))put((cur+1)%RUNS.length)},5200)},{threshold:.5}).observe(ol)}

// content rows
$$('.chat,.chain,.tb').forEach(c=>[...c.children].forEach((e,i)=>e.style.setProperty('--i',i)));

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
 if(!still)[...$$('.chat p',detail),...$$('.did li',detail)].forEach((e,n)=>e.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:320,delay:n*110,fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)'}))}
btn.forEach((b,i)=>b.onclick=()=>{held=true;show(i)});show(0);
if(!still)setInterval(()=>{if(held||document.hidden||app.matches(':hover'))return;const r=app.getBoundingClientRect();if(r.bottom<80||r.top>innerHeight)return;show((sel+1)%(innerWidth<761?4:JOBS.length))},5200);

// the sample call: audio, waveform and words stay in step
const au=$('#au'),T=[0,4.05,7.53,11.64,15.63,23.6],li=$$('#lines li'),wave=$('#wave'),pl=$('.player');
wave.innerHTML=Array.from({length:64},(_,i)=>`<i style="--h:${(.2+.75*Math.abs(Math.sin(i*1.700)*Math.cos(i*.43+1))).toFixed(2)}"></i>`).join('');const bars=$$('i',wave);
const mmss=s=>`${s/60|0}:${String(s%60|0).padStart(2,'0')}`;
function tick(){const c=au.currentTime,d=au.duration||T.at(-1);bars.forEach((b,i)=>b.classList.toggle('p',c>0&&i/64<c/d));li.forEach((l,i)=>l.classList.toggle('now',c>0&&c>=T[i]&&c<T[i+1]));$('#clock').textContent=mmss(c);if(!au.paused)requestAnimationFrame(tick)}
$('#play').onclick=()=>au.paused?au.play():au.pause();au.onplay=()=>{pl.classList.add('on');$('#play').setAttribute('aria-label','Pause the sample call');tick()};au.onpause=()=>{pl.classList.remove('on');$('#play').setAttribute('aria-label','Play the sample call')};
li.forEach((l,i)=>l.onclick=()=>{au.currentTime=T[i]+.02;au.play()});

$('#form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),v=k=>String(f.get(k)||'').trim(),u='https://wa.me/918886222990?text='+encodeURIComponent(`Hi Inflowic, I'm ${v('n')}. My number: ${v('p')}.${v('m')?`\n\nWhat takes most of our time: ${v('m')}`:''}`);$('output').innerHTML='Press send in WhatsApp and we\u2019ll call you back. WhatsApp didn\u2019t open? <a href="mailto:hello@inflowic.com">hello@inflowic.com</a>';window.open(u,'_blank','noopener')||0};

// straight runs with round turns
const len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])||1,to=(a,b,k)=>{const t=Math.min(.5,k/len(a,b));return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]};
const turns=(p,R,from=1)=>{let d='';for(let i=from;i<p.length-1;i++){const s=to(p[i],p[i-1],R),e=to(p[i],p[i+1],R);d+=`L${s}Q${p[i]} ${e}`}return d+`L${p.at(-1)}`},soft=(p,R)=>`M${p[0]}`+turns(p,R);

// first screen: a living office. Scrolling pulls the camera back until it is the small room in the middle
const off=$('.office'),ov=$('video',off),cv=$('canvas',off),cx=cv.getContext('2d'),PN=113,pull=reel(`m/pull${innerWidth<1041?'-s':''}.bin?v=69`,14,6);let shot=-1;
// the picture people see first gets the whole line, the films come after it
{const im=$('img',off);if(im.complete)pull.load();else for(const k of['load','error'])im.addEventListener(k,()=>pull.load(),{once:true})}
function camera(pr){const f=S.f,a=S.small?ease(seg(pr,0,.55)):0,x=mix(f.x0,f.x1,a);off.style.setProperty('--x',x+'px');const end=seg(pr,.86,1);off.style.opacity=1-end;off.style.visibility=end===1?'hidden':'';und.parentNode.style.zIndex=pr<.5?4:'';
 if(!still){shot=pull.draw(cx,24*seg(pr,.02,.2)+24*seg(pr,.2,.5)+(PN-49)*seg(pr,.5,.84),shot);cv.style.opacity=shot<0?0:seg(pr,.004,.03);const idle=pr<.05&&story.getBoundingClientRect().bottom>0;if(idle&&ov.paused&&ov.src)ov.play().catch(()=>{});else if(!idle&&!ov.paused)ov.pause()}}
// the small loop in the office waits until the first pictures of the opening are here
if(still)ov.remove();else(function go(){if(pull.ready()||performance.now()>5000)ov.src=ov.dataset.src;else setTimeout(go,100)})();
addEventListener('load',async()=>{for(const i of $$('.job img'))await i.decode().catch(()=>{})});

// the story: one camera follows the line, stops close at every room, then steps back to show the whole evening done
const story=$('#story'),stage=$('.stage'),copy=$('.copy'),own=$('.owner'),und=$('#thread .u'),th=$('#thread .run'),head=$('.head'),caps=$$('.hs>div'),swb=$$('.sw button'),gd=$('#thread .guide'),tells=$$('.tell>div'),tell=$('.tell');let S={},full=false,sp=0,born=0,born0=0,turn=0,up=false,rush=false;
const at=(e,x,y)=>{let l=0,t=0;for(let n=e;n&&n!==stage;n=n.offsetParent){l+=n.offsetLeft;t+=n.offsetTop}return[l+e.offsetWidth*x,t+e.offsetHeight*y]};
const FIRST=1.8,STEP=1.38,STAY=.94,OUT=FIRST+5*STEP+STAY,END=OUT+1.2,AT=i=>FIRST+STEP*i;
// the staircase: his office is the first step, every job stands one step higher. B is the front corner of a room, AX the slope of the floor
const AX=.487,UP=.957;
function steps(size,gap,lift,k,B){const p=[];p[k]=B;for(let i=k-1;i>=0;i--)p[i]=[p[i+1][0]-gap[i],p[i+1][1]+gap[i]*AX+lift];for(let i=k+1;i<7;i++)p[i]=[p[i-1][0]+gap[i-1],p[i-1][1]-gap[i-1]*AX-lift];return{p,size}}
function lay(){const W=stage.clientWidth,H=stage.clientHeight,small=W<1041,a=$('#ans'),p0=at(a,0,1.05),p1=at(a,1,1.02),six=[0,1,2,3,4,5],all=[0,1,2,3,4,5,6];
 und.setAttribute('d',`M${p0}C${p0[0]+(p1[0]-p0[0])*.35},${p0[1]+7} ${p1[0]-(p1[0]-p0[0])*.3},${p1[1]-3} ${p1}`);const u=und.getTotalLength();
 let w,idle,go;
 if(small){// phone: a steep flight for the overview, then the view climbs along with the line
  const top=H*.35,bot=H*.925,g=.37;w=Math.min(W*.92/(1+6*g),H*.2);const lift=(bot-top-w*UP-6*g*w*AX)/6;idle=steps(all.map(()=>w),six.map(()=>w*g),lift,0,[(W-w*6*g)/2,bot]);
  const F=Math.min(W*.64,H*.31),o=F*.66,l=o*.3;go=six.map(i=>steps(all.map(k=>k===i+1?F:o),six.map(k=>k===i?.32*F+.24*o:k===i+1?.3*(F+o):.42*o),l,i+1,[W*.5,H*.745]))}
 else{const top=Math.max(92,H*.1),bot=H*.945,R=W*.942,LIFT=.075,G=.52;w=Math.min((bot-top)/(6*(G*AX+LIFT)+UP),W*.6/(1+6*G));
  idle=steps(all.map(()=>w),six.map(()=>w*G),w*LIFT,6,[R-w/2,bot-6*(w*G*AX+w*LIFT)]);
  // the room at work grows on its step, the steps above and below make room for it. His office may sink a little below the edge meanwhile
  const spill=[.02,.03,.06,.1,.13,.15];
  go=six.map(i=>{let F=H*.485,o=w*.9,s;for(let n=0;n<400;n++){const size=all.map(k=>k===i+1?F:o),gap=six.map(k=>k===i?.5*o+.4*F:k===i+1?.3*(F+o):G*o);s=steps(size,gap,o*LIFT,i+1,idle.p[i+1].slice());
    const hi=Math.min(...s.p.map((p,k)=>p[1]-size[k]*UP)),lo=s.p[0][1],low=H*(.945+spill[i]);let dy=0;if(hi<top)dy=top-hi;if(lo+dy>low)dy=low-lo;const rt=Math.max(...s.p.map((p,k)=>p[0]+size[k]/2)),dx=Math.min(0,R-rt);s.p.forEach(p=>{p[0]+=dx;p[1]+=dy});
    if(hi+dy>=top-1)break;if(o>w*.74)o-=2;else F-=3}return s})}
 const F=Math.max(...go.map((s,i)=>s.size[i+1]));stage.style.setProperty('--f',F+'px');S={W,H,small,u,w,F,idle,go,ow:w/.917,exit:small?W-7:W*.968};own.style.width=S.ow+'px';own.style.setProperty('--ow',S.ow+'px');
 const top=off.offsetTop,bw=off.clientWidth,bh=off.clientHeight,iw=Math.max(bw,bh*16/9),ih=iw*9/16,X=c=>Math.min(0,Math.max(bw-iw,bw/2-iw*c)),y=(bh-ih)*.62;S.f={x0:X(small?.72:.5),x1:X(.4996)};off.style.setProperty('--iw',iw+'px');off.style.setProperty('--ih',ih+'px');off.style.setProperty('--y',y+'px');
 S.from=[S.f.x1+iw*.5024,top+y+ih*.5376];S.fs=iw*.2481;S.pull=H*(small?.9:1.1)}
const mix=(a,b,t)=>a+(b-a)*t,seg=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a))),ease=t=>t*t*(3-2*t),glide=t=>t*t*t*(t*(6*t-15)+10);
function play(dt,now){const r=story.getBoundingClientRect(),room=r.height-innerHeight-S.pull;if(r.bottom<-50)return;const goal=Math.min(1,Math.max(-S.pull/room,(-r.top-S.pull)/room));if(!born0){born0=1;sp=goal}{rush=Math.abs(goal-sp)*END>(rush?.4:2.2);const step=(goal-sp)*(1-Math.exp(-dt*16)),cap=(rush?2.6:1)*dt/END;sp=still?goal:sp+(sp>0&&goal<1?Math.max(-12*dt/END,Math.min(cap,step)):step)}if(Math.abs(goal-sp)<.00005)sp=goal;
 const pr=Math.min(1,1+sp*room/S.pull),t=Math.max(0,sp)*END,{W,H}=S;camera(pr);
 // hero words and their underline
 const cg=seg(pr,.02,.15);copy.style.opacity=1-cg;copy.style.transform=`translateY(${-70*ease(cg)}px)`;copy.style.visibility=cg===1?'hidden':'';
 const ug=still?1:ease(seg(now-born,250,1500)),ux=S.u*ease(seg(pr,.02,.13));und.style.strokeDasharray=`${Math.max(.01,S.u*ug-ux)} ${S.u*2}`;und.style.strokeDashoffset=-ux;und.style.opacity=S.u*ug-ux>1?1:0;
 const T=AT,w=jobs.map((e,i)=>glide(seg(t,T(i)-.42,T(i)))*(1-glide(seg(t,T(i)+STAY,T(i)+STAY+.4)))),
  // whose turn it is. It passes from one room straight to the next
  give=jobs.map((e,i)=>glide(i?seg(t,T(i)-.6,T(i)):seg(t,FIRST-.5,FIRST))*(1-glide(i<5?seg(t,T(i+1)-.6,T(i+1)):seg(t,OUT,OUT+.6)))),
  pos=S.idle.p.map((p,k)=>{const f=[p[0],p[1],S.idle.size[k]];give.forEach((g,n)=>{if(g){const s=S.go[n];f[0]+=(s.p[k][0]-p[0])*g;f[1]+=(s.p[k][1]-p[1])*g;f[2]+=(s.size[k]-S.idle.size[k])*g}});return f});
 let who=-1;w.forEach((x,i)=>{if(x>.42)who=i});
 const put=(e,p,size,base,o)=>{e.style.transform=`translate(${p[0]}px,${p[1]}px) translate(-50%,-50%) scale(${size/base})`;e.style.visibility=o<.004?'hidden':'';e.style.opacity=o};
 // his room first takes over from the big office, then steps down to the foot of the stairs
 const home=ease(seg(t,0,.5)),o0=pos[0][2]/.917,om=mix(S.fs,o0,home);put(own,[mix(S.from[0],pos[0][0]+.008*o0,home),mix(S.from[1],pos[0][1]-.417*o0,home)],om,S.ow,still?1:seg(pr,.84,.9));own.style.setProperty('--b',still?1:ease(seg(t,.2,.5)));own.style.zIndex=9;
 if(!up){if(t>turn)turn=t;else if(turn-t>.05){up=true;turn=t}}else if(t<turn)turn=t;else if(t-turn>.05){up=false;turn=t}
 jobs.forEach((e,i)=>{const b0=S.small?.3:.24,b=ease(seg(t,b0+i*.07,b0+.3+i*.07)),ok=t<T(i)-.18?0:t>T(i)+STAY+.1?1:up?0:1;scenes[i].tick(ok,Math.abs(t-T(i))<STEP*3,dt);if(t>T(i)-2.3&&(full||t>0)||pr>.5&&i<2)scenes[i].load();
  // every step comes up out of the one below it
  const[x,y,z]=pos[i+1],q=pos[i],f=(1-b)*.45;put(e,[mix(x,q[0],f),mix(y,q[1],f)-z*UP/2],z*(.9+.1*b),S.F,b);e.style.zIndex=8-i;{const g=1-ease(seg(t,T(i)-.5,T(i)-.12)),m=g===1?'wait':g?'':'lit';if(greys[i].dataset.g!==String(g)){greys[i].dataset.g=g;greys[i].style.opacity=g}if(e.dataset.m!==m)e.dataset.m=m}e.classList.toggle('ok',!!ok)});
 // one line: it starts at his office and climbs the stairs, one step for every job, then runs down the edge into the page. Dashes show the way, ink follows the work
 {const m=S.w*.085,A=pos.map(p=>[p[0]+m,p[1]+m*AX]),q=[[A[0]]],go=(a,x)=>[x,a[1]-(x-a[0])*AX];
  // along a step, up, along the next one
  for(let k=1;k<7;k++)q.push([go(A[k-1],A[k][0]),A[k],go(A[k],A[k][0]+pos[k][2]*.3)]);
  const xe=Math.max(S.exit,A[6][0]+pos[6][2]*.4);q.push([go(A[6],xe),[xe,H+10]]);
  const pts=q.flat(),R=S.small?8:12;let d=`M${pts[0]}`,l=0,n=0,at=pts[0];const cum=[],ends=q.map(s=>n+=s.length);
  for(let i=1;i<pts.length;i++){const p=pts[i],x=pts[i+1];if(x){const a=to(p,at,R),b=to(p,x,R);d+=`L${a}Q${p} ${b}`;l+=Math.hypot(a[0]-at[0],a[1]-at[1])+(2*Math.hypot(b[0]-a[0],b[1]-a[1])+Math.hypot(p[0]-a[0],p[1]-a[1])+Math.hypot(b[0]-p[0],b[1]-p[1]))/3;at=b}else{d+=`L${p}`;l+=Math.hypot(p[0]-at[0],p[1]-at[1])}if(ends.includes(i+1))cum.push(l)}
  let ink=0;jobs.forEach((_,i)=>{const g=ease(seg(t,T(i)-.6,T(i)-.12));if(g>0)ink=mix(i?cum[i-1]:0,cum[i],g)});const out=ease(seg(t,OUT+.45,END-.15));if(out>0)ink=mix(cum[5],cum[6],out);
  for(const x of[th,gd]){x.setAttribute('d',d);x.setAttribute('pathLength',l)}
  th.style.strokeDasharray=`${ink} ${l*2}`;th.style.opacity=ink>1?1:0;gd.style.opacity=ease(seg(t,S.small?.6:.3,S.small?.9:.65))*(1-seg(t,OUT,OUT+.3))}

 skip.classList.toggle('on',t>FIRST-.7&&t<OUT);{const end=t>OUT+.2,on=pr>.9&&(t>.2&&t<FIRST-.52||t>OUT+.5);head.classList.toggle('on',on);caps.forEach((c,i)=>c.classList.toggle('on',on&&!!i===end));swb.forEach((b,i)=>{const v=String(!!i===end);if(b.getAttribute('aria-pressed')!==v)b.setAttribute('aria-pressed',v)});
  own.querySelector('.lab').style.opacity='var(--b)';
  }
 tells.forEach((e,i)=>{e.classList.toggle('on',who===i);e.classList.toggle('past',who>i||t>OUT+.2);e.classList.toggle('ok',scenes[i].fin())})}
// scrolling down hard can't blow past the rooms: inside the story a wheel or a flick moves at most this fast. Scrolling up is free: no stops, no speed limit worth noticing, and three times the way for the same spin. Links, keys, the scroll bar and Skip are never held back
const skip=$('.skip');{let tgt=0,y=0,on=false,last=0,ty=0,rt=0,way=1,hist=[],ht=0,hold=null,free=false;const box=()=>{const a=story.offsetTop,e=a+story.offsetHeight-innerHeight;return[a,e]},go=y=>scrollTo({top:y,behavior:'instant'});
 const vmax=()=>{const[a,e]=box();return y<a+S.pull?S.pull/1.5:(e-a-S.pull)/END*.72},hop=()=>{const[a,e]=box();return y<a+S.pull?S.pull:(e-a-S.pull)/END*1.25};
 // nobody is left standing between two rooms: when the scroll stops there, it carries on to the next room in the same direction
 const stops=[1,...[0,1,2,3,4,5].map(i=>AT(i)+.5),OUT+.75],rest=()=>{if(on||ty||Math.abs(scrollY-y)>3)return;free=false;const[a,e]=box(),u=(e-a-S.pull)/END,k=(y-a-S.pull)/u;let to=null;if(y>a+S.pull*.15&&k<.75){if(way<0){tgt=a;on=true;last=performance.now();requestAnimationFrame(tick);return}to=1}if(k>FIRST-.5&&k<FIRST+.05)to=way>0?FIRST+.12:1.05;for(let i=0;i<5;i++)if(k>AT(i)+STAY-.14&&k<AT(i+1)+.05)to=way>0?AT(i+1)+.12:AT(i)+STAY-.3;if(k>OUT-.14&&k<OUT+.62)to=way>0?OUT+.75:OUT-.3;if(to===null)return;tgt=a+S.pull+to*u;on=true;last=performance.now();requestAnimationFrame(tick)},later=()=>{clearTimeout(rt);rt=setTimeout(rest,150)};
 const tick=n=>{if(!on)return;const dt=Math.min(.05,(n-last)/1000||.016);last=n;const[a,e]=box(),v=(free?(e-a)/1.6:vmax())*dt,d=(tgt-y)*(1-Math.exp(-dt*(ty?26:11)));y+=Math.max(-v*1.35,Math.min(v,d));if(Math.abs(tgt-y)<.6){y=tgt;on=false;later()}go(y);if(on)requestAnimationFrame(tick)};
 const push=d=>{const[a,e]=box(),now=scrollY;if(now<a||now>e-1&&d>0||now>e||now<=a&&d<0){on=false;return false}if(!on||Math.abs(now-y)>60){y=tgt=now}free=d<0;if(free){way=-1;hist=[];hold=null;clearTimeout(rt);tgt=Math.max(a,Math.min(tgt,y)+d*3);if(!on){on=true;last=performance.now();requestAnimationFrame(tick)}return true}const far=hop(),n=performance.now();{const l=hist.at(-1)||0,m=Math.abs(d);if(n-ht>600||n-ht>160&&m>l*1.15||m>l*1.5||Math.sign(d)!==way)hist=[]}ht=n;hist.push(Math.abs(d));if(hist.length>9)hist.shift();const tail=hist.length>8&&hist[8]<hist[0]*.85&&Math.max(...hist.slice(5))<=Math.min(...hist.slice(0,4));way=Math.sign(d)||way;clearTimeout(rt);if(d*(tgt-y)<0)tgt=y;{const u=(e-a-S.pull)/END,k=(y-a-S.pull)/u,px=t=>a+S.pull+t*u,[hi,lo]=hold=(ty||tail)&&hold||[stops.find(t=>t>k+.6),stops.findLast(t=>t<k-.6)];tgt=Math.max(a,Math.min(e,Math.max(y-far,k>0&&lo!==undefined?px(lo):a,Math.min(y+far,k>0&&hi!==undefined?px(hi):e,tgt+d))))}if(!on){on=true;last=performance.now();requestAnimationFrame(tick)}return true};
 if(!still){addEventListener('wheel',e=>{if(e.ctrlKey||e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;if(push(e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?innerHeight:1)))e.preventDefault()},{passive:false});
  let vy=0,tt=0;story.addEventListener('touchstart',e=>{ty=e.touches[0].clientY;hold=null;vy=0;tt=e.timeStamp},{passive:true});
  story.addEventListener('touchmove',e=>{if(e.touches.length>1)return;const c=e.touches[0].clientY,d=ty-c;ty=c;vy=.6*vy+.4*d/Math.max(1,e.timeStamp-tt);tt=e.timeStamp;if(e.cancelable&&push(d*1.1))e.preventDefault()},{passive:false});
  story.addEventListener('touchend',()=>{if(Math.abs(vy)>.15)push(vy*320);ty=0;if(!on)later()},{passive:true})}
 {const to=k=>{on=false;scrollTo({top:story.offsetTop+S.pull+(story.offsetHeight-innerHeight-S.pull)*k/END,behavior:'instant'})};swb[0].onclick=()=>to(.62);swb[1].onclick=()=>to(END-.12);$('.hc button').onclick=()=>to(FIRST+.25)}
 skip.onclick=()=>{on=false;$('#product').scrollIntoView({behavior:'instant'})};
 addEventListener('keydown',()=>{on=false;clearTimeout(rt)});addEventListener('pointerdown',e=>{clearTimeout(rt);if(e.pointerType==='mouse')on=false})}
$$('.svc>*,.back>*,.intro>*,.types>*,.steps li,.app,.ws .txt,.ctr,.end .ask,.desk').forEach(e=>{e.classList.add('rv')});const rv=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in');else if(e.boundingClientRect.top>innerHeight*.5)e.target.classList.remove('in')}),{rootMargin:'0px 0px -8% 0px'});$$('.rv').forEach(e=>rv.observe(e));$$('.types>*,.steps li').forEach((e,i)=>e.style.transitionDelay=i%6*70+'ms');

// pointing at a line of text shows its floor alone
$$('#work li').forEach((l,i)=>{const b=$('.bld'),f=$$('.f',b)[i],s=v=>()=>{b.classList.toggle('one',v);f.classList.toggle('me',v)};l.onpointerenter=s(true);l.onpointerleave=s(false);$('a',l).onfocus=s(true);$('a',l).onblur=s(false)});

// then the same line runs down the page to the last button
const main=$('main'),svg=$('#line'),arms=$$('#arms path'),bld=$('.bld'),floors=$$('.f',bld),items=$$('#work li'),paths=$$('path',svg).filter(p=>!p.closest('defs')&&!p.closest('#arms')),inks=$$('.ink',svg),dark=$('.dark'),gos=$$('.go');let L=1,ys=[],cur=0,tipY=0,armY=[],py=[];const N=1400;
// heights along the line by plain arithmetic. Asking the browser for 1400 points took a third of a second every time
const heights=(p,R)=>{const v=[[0,p[0][1]]];let l=0,a=p[0];const add=b=>{l+=Math.hypot(b[0]-a[0],b[1]-a[1]);a=b;v.push([l,b[1]])};for(let i=1;i<p.length-1;i++){const s=to(p[i],p[i-1],R),e=to(p[i],p[i+1],R);add(s);for(let k=1;k<=10;k++){const t=k/10,u=1-t;add([0,1].map(j=>u*u*s[j]+2*u*t*p[i][j]+t*t*e[j]))}}add(p.at(-1));
 const o=[];for(let i=0,k=1;i<=N;i++){const x=l*i/N;while(k<v.length-1&&v[k][0]<x)k++;const[c,d]=[v[k-1],v[k]];o.push(c[1]+(d[1]-c[1])*Math.min(1,(x-c[0])/(d[0]-c[0]||1)))}return o},tipAt=x=>{const i=Math.min(N-1,Math.max(0,x/L*N)),k=i|0;return py[k]+(py[k+1]-py[k])*(i-k)};
function build(){const m=main.getBoundingClientRect(),W=m.width,p=[];
 // e and s = the two page edges, ^ and v = up or down to the edge at the slant of the rooms, / = that slant down to this height
 const sm=W<1041,E=sm?W-7:W*.968,iso=[];$$('[data-w]').sort((a,b)=>(a.dataset.o||0)-(b.dataset.o||0)).forEach(e=>{const r=e.getBoundingClientRect();(sm?e.dataset.m||'1,0 1,1':e.dataset.w).split(' ').forEach(q=>{const [x,y]=q.split(','),n=parseFloat(y),l=p.at(-1);if(y==='^'||y==='v'){iso.push([p.length,y]);p.push([E,0]);return}if(x==='/'){const Y=r.top-m.top+r.height*n;p.push([l[0]-Math.abs(Y-l[1])/.522,Y]);return}const Y=y.endsWith('p')?(y[0]==='-'?r.height+n:n):r.height*n;p.push([x==='='?l[0]:x==='e'?E:x==='s'?W*.032:Math.min(W-7,Math.max(7,(e.tagName==='SECTION'?W*x:r.left+r.width*x))),y==='='?l[1]:r.top-m.top+Y])})});iso.forEach(([i,k])=>{const q=p[k==='^'?i+1:i-1];p[i][1]=q[1]+(k==='^'?-1:1)*Math.abs(p[i][0]-q[0])*.522});
 p[0][1]=story.getBoundingClientRect().bottom-m.top;if(S.exit&&!S.small&&p[0][0]-S.exit>4)p.splice(0,1,[S.exit,p[0][1]],[p[0][0],p[0][1]+(p[0][0]-S.exit)*.51]);const d=soft(p,72);
 paths.forEach(x=>x.setAttribute('d',d));L=inks[0].getTotalLength();let top=0;py=heights(p,72);ys=py.map(y=>top=Math.max(top,y));
 // the building: an arm runs from the line into every floor
 {const r=bld.getBoundingClientRect(),x=r.left-m.left+r.width*.985;armY=[.245,.51,.78].map((f,i)=>{const y=r.top-m.top+r.height*f,R=Math.min(26,(E-x)*.6),a=arms[i];a.setAttribute('d',`M${E},${y-R}Q${E},${y} ${E-R},${y}L${x},${y}`);const l=a.getTotalLength();a.style.setProperty('--l',l);return y-R})}
 inks.forEach(x=>x.style.strokeDasharray=`${L} ${L}`);const r=$('#inDark rect');r.setAttribute('x',dark.offsetLeft);r.setAttribute('width',dark.offsetWidth);r.setAttribute('y',dark.offsetTop);r.setAttribute('height',dark.offsetHeight)}
function goal(){const end=scrollY+innerHeight>=document.documentElement.scrollHeight-60,y=scrollY-main.offsetTop+innerHeight*.72;if(end)return L;let a=0,b=N;while(a<b){const c=(a+b)>>1;ys[c]<y?a=c+1:b=c}return L*a/N}
let last=0;function frame(n){const dt=Math.min(.05,(n-last)/1000);last=n;if(!born)born=n;play(dt,n);const g=goal();cur=still?g:cur+(g-cur)*(1-Math.exp(-dt*10));if(Math.abs(g-cur)<.5)cur=g;inks.forEach(x=>x.style.strokeDashoffset=L-cur);
 const m=main.getBoundingClientRect().top;tipY=tipAt(cur)+m;armY.forEach((y,i)=>{const on=tipY-m>=y-1;if(floors[i].classList.contains('on')!==on)for(const e of[arms[i],floors[i],items[i]])e.classList.toggle('on',on)});gos.forEach(e=>{const r=e.getBoundingClientRect();if(r.top<Math.min(innerHeight*.8,tipY+60)||r.bottom<innerHeight*.5)e.classList.add('on');else if(r.top>innerHeight*.9)e.classList.remove('on')});requestAnimationFrame(frame)}
// everything runs from the first moment. Waiting for the last picture left the page standing half built
const fit=()=>{lay();build()};{fit();const ro=new ResizeObserver(fit);ro.observe(main);ro.observe(stage);requestAnimationFrame(frame);document.fonts.ready.then(fit);addEventListener('load',()=>{full=true;fit()})}
