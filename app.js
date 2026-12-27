const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
document.documentElement.classList.add('js');
const icon={w:'<svg class="ic" viewBox="0 0 30 30"><rect width="30" height="30" rx="9" fill="#1f9d57"/><path d="M8 22l1.200-3.700a7.300 7.300 0 1 1 2.900 2.700z" fill="#fff"/></svg>',i:'<svg class="ic" viewBox="0 0 30 30"><rect width="30" height="30" rx="9" fill="#0f0f11"/><rect x="8" y="8" width="14" height="14" rx="4.500" fill="none" stroke="#fff" stroke-width="2"/><circle cx="15" cy="15" r="3.300" fill="none" stroke="#fff" stroke-width="2"/></svg>',v:'<svg class="ic" viewBox="0 0 30 30"><rect width="30" height="30" rx="9" fill="#0f0f11"/><path d="M9 13v4M13 9v12M17 12v6M21 14v2" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/></svg>'};

const ib=(d,f='#0f0f11')=>`<svg class="ic" viewBox="0 0 30 30"><rect width="30" height="30" rx="9" fill="${f}"/><g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>`;
icon.o=ib('<path d="M8 9h2l2 9h8l2-6H11"/><path d="M13 22h.01M19 22h.01"/>');icon.s=ib('<path d="M15 7l7 4v8l-7 4-7-4v-8zM8 11l7 4 7-4M15 15v8"/>');icon.t=ib('<path d="M7 10h10v10H7zM17 13h4l2 3v4h-6M11 22h.01M20 22h.01"/>');
icon.p=ib('<path d="M10 9h10M10 13h10M11 9c7 0 7 8 0 8h-1l7 6"/>');icon.d=ib('<path d="M10 7h7l4 4v12H10zM13 15h5M13 19h5"/>');icon.r=ib('<path d="M9 21v-5M15 21V9M21 21v-8"/>');
$$('[data-ic]').forEach(e=>e.outerHTML=icon[e.dataset.ic]);

// moving rooms: still picture first, video plays only while it is on screen
const seen=new IntersectionObserver(es=>es.forEach(({target:v,isIntersecting:x})=>{if(x){if(!v.src)v.src=v.dataset.src;v.play().catch(()=>{})}else v.pause()}),{rootMargin:'150px'});
$$('.room').forEach(r=>{const n=r.dataset.r;r.innerHTML=`<img src="m/${n}.webp?v=56" alt="${r.dataset.alt||''}">`;if(still||r.closest('.prod')||r.closest('.owner'))return;const v=document.createElement('video');Object.assign(v,{muted:true,loop:true,playsInline:true,preload:'none'});v.dataset.src=`m/${n}.mp4?v=56`;v.style.opacity=0;v.onplaying=()=>v.style.opacity=1;v.setAttribute('aria-hidden','true');r.append(v);seen.observe(v)});

// six rooms: a sharp picture while the work waits, the fix plays once when the line arrives, then a sharp picture again. Nothing loops.
const jobs=$$('.job'),tags=$$('.st.j'),labs=$$('.job .lab');
const scenes=jobs.map(e=>{const box=$('.sc',e),b=$('.b',e),k=e.dataset.k;let ok=false,v=null,ask=false;
 const load=()=>{if(ask||still)return;ask=true;fetch(`m/r-${k}.mp4?v=56`).then(r=>r.blob()).then(f=>{const n=document.createElement('video');Object.assign(n,{muted:true,playsInline:true,preload:'auto',src:URL.createObjectURL(f)});n.setAttribute('aria-hidden','true');b.before(n);v=n;n.ontimeupdate=()=>{if(ok&&n.currentTime>n.duration-.75)box.classList.add('end')};n.onended=()=>box.classList.add('end')}).catch(()=>{})};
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
async function grab(){const d=innerWidth<1041?'m/pull/s/':'m/pull/',q=[...Array(PN).keys()].sort((a,b)=>(a%8>0)-(b%8>0)||a-b);await Promise.all(Array.from({length:6},async()=>{while(q.length){const n=q.shift();try{blobs[n]=await(await fetch(`${d}${String(n).padStart(3,'0')}.webp?v=56`)).blob()}catch{}}}))}
function near(n){for(let k=0;k<13;k++){const i=n+(k%2?(k+1)/2:-k/2);if(i>=0&&i<PN&&blobs[i]&&!bit.has(i)){bit.set(i,null);createImageBitmap(blobs[i]).then(b=>{if(Math.abs(i-want)>12){b.close();bit.delete(i)}else bit.set(i,b)},()=>bit.delete(i))}}for(const[i,b]of bit)if(b&&i&&Math.abs(i-want)>12){b.close();bit.delete(i)}}
function draw(n){want=n;near(n);let best=-1;for(const[i,b]of bit)if(b&&(best<0||Math.abs(i-n)<Math.abs(best-n)))best=i;if(best<0||best===shot)return;shot=best;cx.drawImage(bit.get(best),0,0,1920,1080)}
function camera(pr){const f=S.f,a=S.small?ease(seg(pr,0,.55)):0,x=mix(f.x0,f.x1,a);off.style.setProperty('--x',x+'px');const end=seg(pr,.95,1);off.style.opacity=1-end;off.style.visibility=end===1?'hidden':'';und.parentNode.style.zIndex=pr<.5?4:'';
 if(!still){draw(Math.round(seg(pr,.02,.94)*(PN-1)));cv.style.opacity=shot<0?0:seg(pr,.004,.03);const idle=pr<.05&&story.getBoundingClientRect().bottom>0;if(idle&&ov.paused)ov.play().catch(()=>{});else if(!idle&&!ov.paused)ov.pause()}}
if(still)ov.remove();else addEventListener('load',grab);
addEventListener('load',async()=>{for(const i of $$('.job img'))await i.decode().catch(()=>{})});

// the story: one camera follows the line, stops close at every room, then steps back to show the whole evening done
const story=$('#story'),stage=$('.stage'),copy=$('.copy'),own=$('.owner'),und=$('#thread .u'),th=$('#thread .run'),tb=$('#thread .back2'),head=$('.head'),caps=$$('.hs>div'),swb=$$('.sw button'),bar=$('.sumbar'),myst=$('.st.me'),gd=$('#thread .guide'),tells=$$('.tell>div');let S={},sp=0,born=0,born0=0;
const at=(e,x,y)=>{let l=0,t=0;for(let n=e;n&&n!==stage;n=n.offsetParent){l+=n.offsetLeft;t+=n.offsetTop}return[l+e.offsetWidth*x,t+e.offsetHeight*y]};
const FIRST=2.35,STEP=1.05,STAY=.5,OUT=FIRST+5*STEP+STAY,END=OUT+1.5;
function lay(){const W=stage.clientWidth,H=stage.clientHeight,small=W<1041,a=$('#ans'),p0=at(a,0,1.05),p1=at(a,1,1.02);
 und.setAttribute('d',`M${p0}C${p0[0]+(p1[0]-p0[0])*.35},${p0[1]+7} ${p1[0]-(p1[0]-p0[0])*.3},${p1[1]-3} ${p1}`);const u=und.getTotalLength();
 // P: places in the overview. Q: places while one room is in the middle, everyone else smaller but still in view
 const F=small?Math.min(W*.66,H*.36):Math.min(H*.56,W*.33),gap=W/2-F*.6,r=small?Math.min(H*.122,W*.31):Math.min(H*.275,W*.15),r2=small?W*.125:Math.min(gap*.36,H*.25),y1=Math.max(26,W*.05)+r2*.62,y2=gap-r2*.62;
 const P=small?[[W*.27,H*.497],[W*.27,H*.676],[W*.27,H*.855],[W*.73,H*.855],[W*.73,H*.676],[W*.73,H*.497]]:[[W*.1295,H*.3],[W*.296,H*.532],[W*.139,H*.72],[W*.861,H*.72],[W*.704,H*.532],[W*.8705,H*.3]];
 const Q=small?[0,1,2,3,4,5].map(i=>[W*(.1+.16*i),H*.865]):[[y1,H*.265],[y2,H*.52],[y1,H*.775],[W-y1,H*.775],[W-y2,H*.52],[W-y1,H*.265]];
 const O=small?[W/2,H*.352]:[W/2,H*.622],os=small?H*.152:Math.min(H*.375,W*.205);
 stage.style.setProperty('--f',F+'px');own.style.width=(S.ow=os)+'px';own.style.setProperty('--ow',os+'px');
 S={W,H,small,u,r,r2,F,P,Q,O,os,ow:S.ow,C:[W/2,small?H*.555:H*.6]};
 const top=off.offsetTop,bw=off.clientWidth,bh=off.clientHeight,iw=Math.max(bw,bh*16/9),ih=iw*9/16,X=c=>Math.min(0,Math.max(bw-iw,bw/2-iw*c)),y=(bh-ih)*.62;S.f={x0:X(small?.72:.5),x1:X(.4996)};off.style.setProperty('--iw',iw+'px');off.style.setProperty('--ih',ih+'px');off.style.setProperty('--y',y+'px');
 S.from=[S.f.x1+iw*.4996,top+y+ih*.5464];S.fs=iw*.2449;S.pull=H*(small?1.1:1.5)}
const mix=(a,b,t)=>a+(b-a)*t,seg=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a))),ease=t=>t*t*(3-2*t),glide=t=>t*t*t*(t*(6*t-15)+10);
// how two rooms pass each other when they swap places, per slot (right side mirrors the left): coming in x,y, going out x,y, neighbour makes room x,y, shrink, delay
const WIDE={0:[0,0,0.02,-0.34,-0.13,0.13,0.4,0.03],1:[0,0.02,0.05,-0.36,0,0,0.31,0.07],2:[0,-0.03,0,0.31,0,-0.11,0.39,0],5:[0.05,-0.39,0.05,-0.04,-0.12,0.1,0.4,0.03]},SMALL={0:[-0.21,-0.18,0,0,0,0,0.33,0.01],1:[0,0,-0.31,-0.08,0,0,0.3,0],2:[0.1,0,-0.2,-0.01,0,0,0.37,0],5:[0.11,0.02,-0.23,-0.09,0,0,0,0.03]},lane=s=>(S.small?SMALL:WIDE)[s>2&&s<5?5-s:s],hump=x=>Math.sin(Math.PI*x);
function play(dt,now){const r=story.getBoundingClientRect(),room=r.height-innerHeight-S.pull;if(r.bottom<-50)return;const goal=Math.min(1,Math.max(-S.pull/room,(-r.top-S.pull)/room));if(!born0){born0=1;sp=goal}{const step=(goal-sp)*(1-Math.exp(-dt*6)),cap=2.2*dt/END;sp=still?goal:sp+(sp>0&&goal<1?Math.max(-cap*2,Math.min(cap,step)):step)}if(Math.abs(goal-sp)<.00005)sp=goal;
 const pr=Math.min(1,1+sp*room/S.pull),t=Math.max(0,sp)*END,{W,H,P,O,k:K}=S;camera(pr);
 // hero words and their underline
 const cg=seg(pr,.04,.24);copy.style.opacity=1-cg;copy.style.transform=`translateY(${-70*ease(cg)}px)`;copy.style.visibility=cg===1?'hidden':'';
 const ug=still?1:ease(seg(now-born,250,1500)),ux=S.u*ease(seg(pr,.03,.2));und.style.strokeDasharray=`${Math.max(.01,S.u*ug-ux)} ${S.u*2}`;und.style.strokeDashoffset=-ux;und.style.opacity=S.u*ug-ux>1?1:0;
 const T=i=>FIRST+STEP*i,L5=lane(5)[7]*.7,w=jobs.map((e,i)=>{const a=lane((i+5)%6)[7],o=lane(i)[7];return glide(i?seg(t,T(i)-.55*(1-a),T(i)):seg(t,FIRST-.8+L5,FIRST-.1))*(1-glide(i<5?seg(t,T(i)+STAY,T(i)+STAY+.55*(1-o)):seg(t,OUT,OUT+.7-L5)))}),near=glide(seg(t,FIRST-.8,FIRST-.1-L5))*(1-glide(seg(t,OUT+L5,OUT+.7)));
 let who=-1;w.forEach((x,i)=>{if(x>.82)who=i});
 const put=(e,p,size,base,o)=>{e.style.transform=`translate(${p[0]}px,${p[1]}px) translate(-50%,-50%) scale(${size/base})`;e.style.visibility=o<.004?'hidden':'';e.style.opacity=o};
 // his room first takes over from the big office, settles in the middle, then makes space for the work
 const home=ease(seg(t,.02,.55)),side=S.Q[5],arc=hump(near),ol=lane(5),oo=[mix(mix(S.from[0],O[0],home),side[0],near)-ol[2]*S.F*arc,mix(mix(S.from[1],O[1],home),side[1],near)+ol[3]*S.F*arc],om=mix(mix(S.fs,S.os,home),S.r2*(S.small?1:1.12),1-(1-near)**2.3)*(1-ol[6]*arc),sw=t<FIRST||t>=OUT-STAY?5:Math.floor((t-FIRST)/STEP),sl=lane(sw),gap=S.small||sw%3==1?0:Math.max(arc,...w.map(hump))*S.F;put(own,oo,om,S.ow,pr>.94||still?1:0);own.style.zIndex=arc>.02?8:2;
 const pos=[],siz=[];let done=0;jobs.forEach((e,i)=>{const b0=S.small?.44:.16,b=ease(seg(t,b0+i*.05,b0+.42+i*.05)),ok=t>T(i)-.1,k=w[i];done+=ok;scenes[i].set(ok,Math.abs(t-T(i))<.9);if(t>T(i)+STAY+.25)scenes[i].rest();if(t>T(i)-2.3||pr>.5&&i<2)scenes[i].load();
  wait=(i+5)%6,A=t<T(i)?wait:i,B=t<FIRST?P[wait]:P[i],rest=[mix(B[0],S.Q[A][0],near),mix(B[1],S.Q[A][1],near)],p=[mix(rest[0],S.C[0],k),mix(rest[1]+(1-b)*H*.035,S.C[1],k)],size=mix(mix(S.r,S.r2,near)*(.95+.05*b),S.F,k**2.3)*(1-lane(t<T(i)?wait:i)[6]*hump(k));if(k>0&&k<1){const s=t<T(i)?wait:i,v=lane(s),m=(s>2?-1:1)*S.F*hump(k),n=t<T(i)||i==5?0:2;p[0]+=v[n]*m;p[1]+=v[n+1]*Math.abs(m)}else if(gap&&A%3==1&&A>2==sw>2){p[0]+=(sw>2?-1:1)*sl[4]*gap;p[1]+=sl[5]*gap}pos.push(p);siz.push(size);
  put(e,p,size,S.F,b);e.style.zIndex=k>.02?3+Math.round(k*4):2;labs[i].style.opacity=1-(S.small?near:k);e.classList.toggle('ok',ok);
  const g=tags[i],o=Math.max(seg(b,.8,1)*(1-seg(near,.02,.25)),seg(k,.88,.99)*(S.small?0:1)),kk=near>.5?1:0;g.style.opacity=o;g.style.visibility=o?'':'hidden';g.style.transform=`translate(${p[0]-size*.62*kk}px,${p[1]+size*(kk?.3:.5)}px) translate(-50%,0)`;g.classList.toggle('ok',ok)});
 // one line through every finished room, always reaching for the next. It is redrawn as the rooms move
 const bend=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1];return Math.abs(dx)>Math.abs(dy)*.9?`C${a[0]+dx*.45},${a[1]} ${b[0]-dx*.45},${b[1]} ${b}`:`C${a[0]},${a[1]+dy*.45} ${b[0]},${b[1]-dy*.45} ${b}`};
 const KI=.51,iso=(a,b,up,lim)=>{const X=b[0]-a[0],D=b[1]-a[1],g=X<0?-1:1,x=Math.abs(X);let e;
  if(Math.abs(D)>=x*KI)e=[[b[0],a[1]+Math.sign(D)*x*KI]];
  else{const q=up?(x-D/KI)/2:(x+D/KI)/2,v=up?-1:1,far=up?Math.min(a[1],b[1])-lim:Math.max(a[1],b[1])+lim,el=a[1]+v*q*KI;e=(up?el>=far:el<=far)?[[a[0]+g*q,el]]:[[a[0]+g*Math.abs(a[1]-far)/KI,far],[b[0]-g*Math.abs(b[1]-far)/KI,far]]}
  return turns([a,...e,b],16)},foot=(p,z,o)=>[p[0],p[1]+z*(o?.18:.223)],mid=(p,z)=>[p[0],p[1]-z*.06];
 let d='',old=0,part=0,first=0;const go=i=>ease(i?seg(t,T(i)-.5,T(i)-.02):seg(t,FIRST-.3,FIRST+.05));
 for(let i=0;i<6;i++){const g=go(i);if(g<=0)break;const from=i?pos[i-1]:oo;if(g<1){th.setAttribute('d',d);old=i?th.getTotalLength():0;part=g}const top=!S.small&&i<2,zf=i?siz[i-1]:om,hi=top?w[i]:0,ln=(p,q)=>[p[0],mix(p[1],q[1],hi)],A=ln(foot(from,zf,!i),mid(from,zf)),B=ln(foot(pos[i],siz[i]),mid(pos[i],siz[i]));d+=(d?`L${A}`:`M${A}`)+(S.small?bend(A,B):iso(A,B,top,top?H*.02:H*.05));if(!i){th.setAttribute('d',d);first=th.getTotalLength()*ease(seg(t,T(0)+STAY-.1,T(0)+STAY+.3))}}
 const out=ease(seg(t,OUT+.5,END-.1));if(out>0){const p=mid(pos[5],siz[5]);d+=`L${p}`;th.setAttribute('d',d);old=th.getTotalLength();part=out;const x=W-(S.small?7:W*.032);d+=S.small?`L${x},${p[1]}L${x},${H+10}`:`C${x-14},${p[1]} ${x},${p[1]+20} ${x},${p[1]+90}L${x},${H+10}`}
 if(d){th.setAttribute('d',d);const full=th.getTotalLength(),len=part?mix(old,full,part):full;th.style.strokeDasharray=`${Math.max(.01,len-first)} ${full*2+9}`;th.style.strokeDashoffset=-first}
 th.style.strokeWidth=mix(3,3.6,near);th.style.opacity=d?1:0;
 // what is finished goes back to him: a second line from the room in the middle to his
 {let k=0;jobs.forEach((e,i)=>{if(i)k=Math.max(k,ease(seg(t,T(i)+.02,T(i)+.3))*(1-ease(seg(t,T(i)+STAY,T(i)+STAY+.2))))});if(k>0){{const A=S.small?foot(oo,om,1):mid(oo,om),B=S.small?foot(S.C,S.F):mid(S.C,S.F);tb.setAttribute('d',`M${A}`+(S.small?bend(A,B):iso(A,B,true,H*.02)))}const l=tb.getTotalLength();tb.style.strokeDasharray=`${l*k} ${l*2}`;tb.style.strokeDashoffset=-l*(1-k)}tb.style.opacity=k>0?1:0}

 skip.classList.toggle('on',t>FIRST-.7&&t<OUT);{const end=t>OUT+.2,on=pr>.9&&(t>.42&&t<FIRST-.85||t>OUT+.62);head.classList.toggle('on',on);bar.classList.toggle('on',on&&t>.6);bar.classList.toggle('ok',end);caps.forEach((c,i)=>c.classList.toggle('on',on&&!!i===end));swb.forEach((b,i)=>{const v=String(!!i===end);if(b.getAttribute('aria-pressed')!==v)b.setAttribute('aria-pressed',v)});
  const o=seg(t,.45,.7)*(1-seg(near,.02,.25));myst.style.opacity=o;own.querySelector('.lab').style.opacity=S.small?0:1;myst.style.visibility=o?'':'hidden';myst.style.transform=`translate(${oo[0]}px,${oo[1]+om*.475}px) translate(-50%,0)`;myst.classList.toggle('ok',end);
  // dashed floor plan between the rooms and his office
  const go=ease(seg(t,.35,.8))*(1-seg(near,0,.3));gd.style.opacity=go;if(go){const at=j=>{const n=t<FIRST?(j+1)%6:j;return foot(pos[n],siz[n])},hub=foot(oo,om,1),end=t>OUT,q=end?[[at(1),hub],[at(4),hub]]:[[at(0),at(1)],[at(1),hub],[at(5),at(4)],[at(4),hub],[at(2),hub],[at(3),hub]];gd.classList.toggle('ok',end);gd.setAttribute('d',S.small?'':q.map(([a,b],i)=>`M${a}`+iso(a,b,false,H*.075)).join(''))}}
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
 const d=soft(p,72);
 paths.forEach(x=>x.setAttribute('d',d));L=inks[0].getTotalLength();let top=0;ys=[];for(let i=0;i<=N;i++){top=Math.max(top,inks[0].getPointAtLength(L*i/N).y);ys.push(top)}
 inks.forEach(x=>x.style.strokeDasharray=`${L} ${L}`);const r=$('#inDark rect');r.setAttribute('x',dark.offsetLeft);r.setAttribute('width',dark.offsetWidth);r.setAttribute('y',dark.offsetTop);r.setAttribute('height',dark.offsetHeight)}
function goal(){const end=scrollY+innerHeight>=document.documentElement.scrollHeight-60,y=scrollY-main.offsetTop+innerHeight*.72;if(end)return L;let a=0,b=N;while(a<b){const c=(a+b)>>1;ys[c]<y?a=c+1:b=c}return L*a/N}
let last=0;function frame(n){const dt=Math.min(.05,(n-last)/1000);last=n;if(!born)born=n;play(dt,n);const g=goal();cur=still?g:cur+(g-cur)*(1-Math.exp(-dt*4.500));if(Math.abs(g-cur)<.5)cur=g;inks.forEach(x=>x.style.strokeDashoffset=L-cur);
 const m=main.getBoundingClientRect().top;tipY=inks[0].getPointAtLength(cur).y+m;gos.forEach(e=>{const r=e.getBoundingClientRect();if(r.top<Math.min(innerHeight*.8,tipY+60)||r.bottom<innerHeight*.5)e.classList.add('on')});requestAnimationFrame(frame)}
const fit=()=>{lay();build()};addEventListener('load',async()=>{await document.fonts.ready;fit();const ro=new ResizeObserver(fit);ro.observe(main);ro.observe(stage);requestAnimationFrame(frame)});
