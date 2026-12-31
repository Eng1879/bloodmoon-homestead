(() => {
const root=document.querySelector('#journey'), find=q=>root.querySelector(q);
const stage=find('.scene-stage'), notes=find('.scene-notes'), rail=find('.scene-route');
const scenes=[
 ['Trade','Market square','Day 2 · 04:12','ink/camera-transylvania','Trade with Anya','Pay with silver and watch the hand that takes it.','A flinch gives you a lead to check against the dawn ledger.','Discovery'],
 ['Home','East homestead','Day 2 · 02:48','ink/camera-slavic','Prepare the household','Assign a job to each member of the household.','Fortifying the gate now gives you a safer escape at night.','Planning'],
 ['Stag','Whispering Woods','Day 2 · 00:58','ink/woods-floor','Hunt the Briar Stag','Move out of the charge lane and aim at the Stag during recovery.','The first person to reach the carcass could steal its blood.','Tension'],
 ['Dusk','East gate','Dusk · 00:22','play/bell','Bring everyone home','Recall workers and decide who guards the gate.','Keeping a guard outside buys time at the cost of safety.','Urgency'],
 ['Chase','Barn lane','Night 2 · 01:48','ink/run','Break the pursuit','Drop the barricade or vault through the barn.','Your escape depends on what you built during daylight.','Relief'],
 ['Rescue','Blood totem','Night 2 · 00:54','play/totem','Free the smith','Focus the lantern on the beast, then release Dragan.','A rescue keeps your smith in the match.','Fellowship'],
 ['Forge','Village smithy','Day 3 · 03:05','play/forge','Work the silver','Choose whether to help the smith or spoil the batch in secret.','A damaged forge sends up smoke that witnesses can trace.','Suspicion'],
 ['PvP','','','ink/bell-floor']
];
const icon=n=>`<i class="token" aria-hidden="true" style="background-position:${n%3*50}% ${Math.floor(n/3)*50}%"></i>`;
const button=(id,label,disabled=false)=>`<button data-act="${id}" ${disabled?'disabled':''}>${label}</button>`;
const person=(name,caption)=>`<div class="person"><img src="assets/ink/${name.toLowerCase()}.jpg" alt=""><div><strong>${name}</strong><small>${caption}</small></div></div>`;
const meter=(v,max)=>`<div class="gauge"><i style="width:${100*v/max}%"></i></div>`;
const orb=(value,max,label)=>`<div class="vessel" style="--cut:${100-100*value/max}%"><b>${value}</b><small>${label}</small></div>`;
const belt=(hp,amount,label,tools)=>`<div class="belt">${orb(hp,200,'HP')}${tools.map(n=>`<span>${icon(n)}</span>`).join('')}${orb(amount,100,label)}</div>`;
const goods=[['Oak logs',7,2],['Repair hammer',6,5],['Witchfire lantern',8,9]];
const fresh=()=>({silver:24,bag:[0,0,0],item:0,qty:1,workers:['Gather logs','Watch the road'],home:[],done:{},hp:200});
let state=fresh(), index=0, cancel=()=>{};
const jobNames=['Build wall','Guard gate','Gather logs','Watch the road'];
function market(){
 const [name,id,price]=goods[state.item], total=state.qty*price;
 return `<div class="shop">
 <div class="portrait"><img src="assets/ink/anya.jpg" alt="Anya holding a silver coin"><div><small>Market trader</small><h3>Anya</h3>“The smith needs wood before dusk.”</div></div>
 <div class="stock"><div class="line"><strong>Trade</strong><b>${icon(4)} ${state.silver} silver</b></div>
 ${goods.map(([n,k,p],i)=>`<button data-act="item${i}" aria-pressed="${state.item===i}">${icon(k)}<span>${n}<small>In pack · ${state.bag[i]}</small></span><b>${p} s</b></button>`).join('')}
 <div class="line"><span>${button('less','−',state.qty===1)} <b>${state.qty}</b> ${button('more','+',total+price>state.silver)}</span><strong>${total} silver</strong></div>
 ${button('pay',total>state.silver?'Not enough silver':'Hand over '+total+' silver',total>state.silver)}
 <p role="status">${state.receipt||'Check her palm for steam when she takes the coin.'}</p></div></div>`;
}
function home(){
 const built=state.workers.includes('Build wall');
 const need=state.bag[1]?2:4;
 const wood=2+state.bag[0]+(state.workers.includes('Gather logs')?2:0);
 return `<div class="panel family"><small>Household · 2 members</small><h3>Work orders</h3>
 ${['Anya','Petru'].map((name,i)=>`<label>${i?`<div class="person">${icon(1)}<div><strong>Petru</strong><small>Apprentice</small></div></div>`:person(name,'Spouse')}<select aria-label="Assign ${name}" data-worker="${i}">${jobNames.map(j=>`<option ${state.workers[i]===j?'selected':''}>${j}</option>`).join('')}</select></label>`).join('')}
 <small>Gathering adds 2 logs. A repair hammer saves 2.</small><div class="line">${icon(7)} Gate supplies <b>${wood} logs</b></div>
 ${button('order',built?(wood<need?'Gather more logs · '+need+' required':'Build barricade · '+need+' logs'):'Send to work',built&&wood<need)}
 </div>`;
}
function dusk(){
 return `<div class="panel"><small>${icon(5)} Dusk bell</small><h3>${state.home.length} of 2 sheltered</h3>${meter(state.home.length,2)}
 ${['Anya','Petru'].map((n,i)=>button('recall'+i,n+' · '+(state.home.includes(i)?'Inside':state.workers[i]),state.home.includes(i))).join('')}
 ${button('shelter','Recall everyone')}</div>`;
}
function chase(){
 const ready=state.built!==false;state.beforeChase=state.hp;
 return `<div class="panel warning"><small>Wolf nearby · 11 m</small><h3>Escape the yard</h3>
 ${button('drop',ready?'Drop barricade · 2.5s stun':'No barricade built',!ready)}
 ${button('vault','Vault the barn window')}</div>`;
}
function rescue(){
 return `<div class="panel"><small>Blood totem · Dragan</small><h3>${state.blind?'The path is clear':'Drive the wolf back'}</h3>
 ${meter(state.blind?100:0,100)}
 ${button(state.blind?'free':'beam',state.blind?'Cut the ropes':icon(8)+(state.bag[2]?' Focus · 1s':' Borrow lantern · 1.5s'))}
 <small>${state.blind?'The wolf is blinded.':'Hold until the beam fills. Your own lantern charges faster.'}</small></div>`;
}
function forge(){
 return `<div class="panel"><small>Hidden role · Werewolf</small><h3>Silver blade</h3>
 <div class="line">${icon(6)} Smelting <b>72%</b></div>${meter(72,100)}
 ${button('help','Finish the blade') }${button('ruin','Sabotage · −18%')}
 <small>Sabotage sends a smoke signal over the village.</small></div>`;
}
const panels=[market,home,null,dusk,chase,rescue,forge,null];
function choose(i){
 cancel();cancel=()=>{};index=i;
 const [name,location,phase,img,title,m,d,a]=scenes[i];
 rail.innerHTML=scenes.map(([n],j)=>`<button data-act="jump${j}" aria-current="${i===j?'step':'false'}"><small>${state.done[j]?'✓':String(j+1).padStart(2,'0')}</small>${n}</button>`).join('');
 stage.className='scene-stage step'+i;
 stage.style.backgroundImage=`url("assets/${img}.jpg")`;
 if(i===7){
   notes.innerHTML='';
   cancel=mountSkirmish(stage);
   return;
 }
 notes.innerHTML=`<div class="journey-footer">${button('prev','← Back',!i)}<strong>${i+1} / 8 · ${title}</strong>${button('next',i===7?'Start over':'Next · '+scenes[i+1][0]+' →')}</div>
 <details><summary>Scene notes &amp; original artwork</summary><div class="mda-strip">${[m,d,a].map((text,j)=>`<div class="mda-pill mda-${'mda'[j]}"><strong>${['Mechanic','Dynamic','Feeling'][j]}</strong>${text}</div>`).join('')}</div>${button('art','View original scene')} ${button('reset','Reset walkthrough')}</details>`;
 stage.innerHTML=`<div class="scene-head"><b>${location}</b><span>${phase}</span></div><div class="task"></div><div class="kit"></div>`;
 if(state.done[i]&&i!==0)result(state.done[i]);
 else if(panels[i])paint();
 else stagHunt();
}
function paint(){
 const task=find('.task'),kit=find('.kit');
 task.innerHTML=panels[index]();
 kit.innerHTML=belt(state.hp,index===0?state.silver:100,index===0?'Silver':'Energy',[[4,7,8],[6,7,0],[],[5,0,1],[7,5,8],[8,2,5],[6,4,2]][index]);
}
function result(text){
 state.done[index]=text;
 find('.task').innerHTML=`<div class="panel outcome" role="status"><small>${scenes[index][0]}</small><h3>${text}</h3>${button('next',index===7?'Start over':'Continue →')} ${button('retry','Replay scene')}</div>`;
 rail.children[index].querySelector('small').textContent='✓';
}
function reset(){state=fresh();choose(0);}
root.addEventListener('change',e=>{if(e.target.matches('[data-worker]')){state.workers[e.target.dataset.worker]=e.target.value;paint();}});
const originals=['dawn-trade','homestead-family','boss-fight','dusk-bell','barricade-chase','totem-save','forge-sabotage','silver-showdown'];
root.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return;
 const act=el.dataset.act;
 if(act.startsWith('jump'))return choose(+act.slice(4));
 if(act==='art')return openLightbox(`assets/scenes/scene-0${index+1}-${originals[index]}.jpg`);
 if(act==='prev')return choose(index-1);
 if(act==='reset'||act==='next'&&index===7)return reset();
 if(act==='next')return choose(index+1);
 if(act==='retry'){delete state.done[index]; if(index===3)state.home=[];if(index===4&&state.beforeChase)state.hp=state.beforeChase;if(index===5)state.blind=false;return choose(index);}
 if(act.startsWith('item')){state.item=+act.slice(4);state.qty=1;state.receipt='';}
 else if(act==='less'||act==='more')state.qty+=act==='more'?1:-1;
 else if(act==='pay'){
  const [n,,price]=goods[state.item];
  state.silver-=price*state.qty; state.bag[state.item]+=state.qty;
  state.receipt=`+${state.qty} ${n.toLowerCase()}. Anya takes the silver without flinching.`;
  state.qty=1;state.done[0]=true;rail.children[0].querySelector('small').textContent='✓';
 }else if(act==='order'){
  state.built=state.workers.includes('Build wall'); state.guard=state.workers.includes('Guard gate');
  return result(state.built?'The barricade is ready for tonight.':'Your crew heads out. The barn window is your escape route.');
 }else if(act.startsWith('recall')||act==='shelter'){
  if(act==='shelter')state.home=[0,1];else state.home.push(+act.slice(-1));
  if(state.home.length===2)return result('Both home. The gate is barred.');
 }else if(act==='drop')return result('The wolf is stunned. You slip past the barn.');
 else if(act==='vault'){state.beforeChase=state.hp;state.hp=Math.max(1,state.hp-(state.guard?0:16));paint();return result(state.guard?'Your guard covers the escape. You take no damage.':'You escape through the window. The fall costs 16 HP.');}
 else if(act==='free')return result('Dragan is free. The smith can work again.');
 else if(act==='help'||act==='ruin')return result(act==='help'?'Blade complete. Your cover holds.':'The forge falls to 54%. Smoke gives away your location.');
 else return;
 paint();
});
let beam=0;
function stopBeam(){
 cancelAnimationFrame(beam);beam=0;
 if(index===5&&!state.blind&&find('.gauge i'))find('.gauge i').style.width='0%';
}
function focus(e){
 const b=e.target.closest('[data-act="beam"]');if(!b||beam)return;
 if(e.pointerId!==undefined)b.setPointerCapture(e.pointerId);
 const start=performance.now(),duration=state.bag[2]?1000:1500;cancel=stopBeam;
 function tick(t){
   if(t-start>=duration){state.blind=true;beam=0;paint();return;}
   find('.gauge i').style.width=Math.max(0,(t-start)*100/duration)+'%';beam=requestAnimationFrame(tick);
 }
 beam=requestAnimationFrame(tick);
}
root.addEventListener('pointerdown',focus);
root.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')focus(e);});
for(const event of ['pointerup','pointercancel','keyup','blur'])window.addEventListener(event,stopBeam);
function stagHunt(){
 const task=find('.task'),kit=find('.kit');
 task.innerHTML=`<canvas tabindex="0" aria-label="Battlefield"></canvas>
 <div class="target"><b>Briar Stag</b>${meter(100,100)}<span></span></div>
 <div class="guide">Step out of the amber lane.
 <small>WASD to move · Aim with mouse · Hold left click to swing · Space to dash<br>Touch the ground to move. Use Strike to aim at the enemy.</small>${button('start','Enter fight')}</div>`;
 const canvas=find('canvas'),ctx=canvas.getContext('2d'),keys=new Set(),controller=new AbortController();
 const on=(node,event,fn)=>node.addEventListener(event,fn,{signal:controller.signal});
 const art=['stag-unit','hunter-unit'].map(n=>{const img=new Image();img.src='assets/ink/'+n+'.png';return img;});
 let active=false,attack=false,aim,goal,frame,time=performance.now(),enemy=100,hp=state.hp,cd=0,delay=0,flash=0,phase=0,clock=0,theta=0,paused=false;
 let w,h,u;
 const hero={x:.5,y:.74},foe={x:.5,y:.49};
 const delta=(a,b)=>Math.atan2((b.y-a.y)*h,(b.x-a.x)*w);
 const dist=(a,b)=>Math.hypot((b.x-a.x)*w,(b.y-a.y)*h)/u;
 function move(a,angle,speed){
  a.x=Math.max(.08,Math.min(.92,a.x+Math.cos(angle)*speed*u/w));
  a.y=Math.max(.38,Math.min(.79,a.y+Math.sin(angle)*speed*u/h));
 }
 function direction(){
  const x=+keys.has('d')-keys.has('a'),y=+keys.has('s')-keys.has('w');
  return x||y?Math.atan2(y,x):goal&&dist(hero,goal)>.015?delta(hero,goal):null;
 }
 function dash(){canvas.focus({preventScroll:true});if(!active||cd>0||paused)return;move(hero,direction()??(aim?delta(hero,aim):0),.29);cd=2.5;goal=null;}
 function status(){
  kit.innerHTML=`<div class="belt">${orb(hp,200,'HP')}<button data-action="strike">Strike</button><button data-action="dash">Dash</button>${orb(100,100,'Energy')}</div>`;
 }
 status();
 const energy=find('.vessel:last-child');
 const gauge=find('.target i'),caption=find('.target span'),dashBtn=find('[data-action="dash"]');
 function lock(){theta=delta(foe,hero);clock=1.9;}
 function pointer(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)/w,y:(e.clientY-r.top)/h};}
 on(canvas,'contextmenu',e=>e.preventDefault());
 on(canvas,'pointermove',e=>{if(e.pointerType==='mouse')aim=pointer(e);else if(e.buttons)goal=pointer(e);});
 on(canvas,'pointerdown',e=>{
   if(!active)return;canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
   if(e.pointerType==='mouse'){aim=pointer(e);attack=e.button===0;}else{goal=pointer(e);aim=null;}
 });
 on(find('[data-action="strike"]'),'pointerdown',()=>{canvas.focus({preventScroll:true});aim=null;attack=true;});
 on(dashBtn,'click',dash);
 function release(){attack=false;}
 on(window,'pointerup',release);on(window,'pointercancel',release);
 on(window,'blur',()=>{release();keys.clear();});
 on(window,'keydown',e=>{
   if(!active||paused||!stage.contains(document.activeElement))return;
   const k=e.key.toLowerCase();
   if('wasd'.split('').includes(k)){keys.add(k);goal=null;}
   if(k===' '&&document.activeElement===canvas){e.preventDefault();if(!e.repeat)dash();}
 });
 on(window,'keyup',e=>keys.delete(e.key.toLowerCase()));
 on(find('[data-act="start"]'),'click',()=>{find('.guide').remove();active=true;canvas.focus({preventScroll:true});lock();});
 function actor(obj,img,size,color){
  const x=obj.x*w,y=obj.y*h;
  ctx.beginPath();ctx.ellipse(x,y,.062*u,.022*u,0,0,7);ctx.fillStyle='#100c0cd9';ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke();
  if(img.naturalWidth){const width=size*u*img.naturalWidth/img.naturalHeight;ctx.drawImage(img,x-width/2,y-size*u*.94,width,size*u);}
 }
 function finish(){
   cancel();kit.innerHTML='';
   if(hp<=0){
     state.hp=200;
     return result('You fell. Replay at full health and dash across the warning.');
   }
   state.hp=hp;
   result('The Stag falls. A cloaked figure lingers over its blood.');
 }
 function draw(now){
  const r=canvas.getBoundingClientRect();
  paused=r.bottom<100||r.top>innerHeight-100||document.hidden;
  if(paused){keys.clear();attack=false;}
  if(paused){frame=requestAnimationFrame(draw);return;}
  const dt=active&&art.every(i=>i.naturalWidth)?Math.min(.05,(now-time)/1000):0;time=now;
  if(w!==r.width||h!==r.height){
    w=r.width;h=r.height;u=Math.min(w,h);
    canvas.width=w*2;canvas.height=h*2;ctx.setTransform(2,0,0,2,0,0);
  }
  ctx.clearRect(0,0,w,h);
  const dir=direction();if(dir!==null)move(hero,dir,.37*dt);
  if(dist(hero,foe)<.12)move(hero,delta(foe,hero),.12-dist(hero,foe));
  const windingUp=clock>0;
  cd-=dt;delay-=dt;clock-=dt;flash-=dt;
  dashBtn.textContent=cd>0?cd.toFixed(1)+'s':'Dash';
  const ready=Math.min(100,Math.round(100-40*cd));
  if(energy.dataset.ready!==String(ready)){
    energy.dataset.ready=ready;energy.querySelector('b').textContent=ready;
    energy.style.setProperty('--cut',100-ready+'%');
    energy.setAttribute('aria-label',ready+'% dash energy');
  }
  const sweep=phase%2===1;
  const warning=new Path2D(),origin=new DOMMatrix().translate(foe.x*w,foe.y*h).rotate(theta*180/Math.PI);
  if(sweep){warning.moveTo(0,0);warning.arc(0,0,.38*u,-.92,.92);warning.closePath();}
  else warning.rect(0,-.09*u,w+h,.18*u);
  const area=new Path2D();area.addPath(warning,origin);
  if(active&&windingUp){
    ctx.fillStyle=`rgba(235,51,13,${.55-.18*clock})`;ctx.strokeStyle='#ffb351';ctx.lineWidth=2;ctx.fill(area);ctx.stroke(area);
    caption.textContent=(sweep?'Cleave':'Charge')+' · '+Math.max(0,clock).toFixed(1)+'s';
    if(clock<=0&&dt){
      ctx.save();ctx.resetTransform();const hit=ctx.isPointInPath(area,hero.x*w,hero.y*h);ctx.restore();
      if(hit){hp=Math.max(0,hp-28);find('.vessel b').textContent=hp;find('.vessel').style.setProperty('--cut',100-hp/2+'%');}
      if(!sweep)move(foe,theta,.25);
      clock=0;
    }
  }else if(active){
    caption.textContent='Recovering';
    if(clock<-.85&&dist(foe,hero)>.23)move(foe,delta(foe,hero),dt*.14);
    if(clock<-1.5){phase++;lock();}
  }
  const angle=delta(hero,aim||foe);
  if(active){
    ctx.beginPath();ctx.moveTo(hero.x*w,hero.y*h);ctx.arc(hero.x*w,hero.y*h,.235*u,angle-.69,angle+.69);ctx.closePath();
    ctx.strokeStyle='#99ffef';ctx.fillStyle=flash>0?'#fff3adb0':'#40f7ff1a';ctx.fill();ctx.stroke();
    if(attack&&delay<=0&&dt){
      flash=.15;delay=.62;
      if(dist(hero,foe)<=.235&&Math.cos(delta(hero,foe)-angle)>=Math.cos(.69)){
        enemy=Math.max(0,enemy-16);gauge.style.width=enemy+'%';
      }
    }
  }
  actor(foe,art[0],.23,'#ff8a60');actor(hero,art[1],.17,'#9effe9');
  if(hp<=0||enemy<=0)return finish();
  frame=requestAnimationFrame(draw);
 }
 frame=requestAnimationFrame(draw);
 cancel=()=>{cancelAnimationFrame(frame);controller.abort();};
}
choose(0);
})();
