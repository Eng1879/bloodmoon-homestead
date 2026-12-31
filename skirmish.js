const skirmishRoles=[
    ['Tracker',12,'Read the trail','Light up recent movement trails for four seconds. Follow the colour of a runner leaving the cache.','See which way a broken branch points.','Cross the creek and walk back along the bank.'],
    ['Warden',13,'Shield rush','Rush the selected player and shove them away. A clean hit briefly stuns and interrupts a ram.','Lose less stamina blocking for someone behind you.','Feint toward the escort, then flank the cart.'],
    ['Lamplighter',14,'Witchfire flash','Flash a wide cone to daze everyone in front of you for 1.6 seconds, including allies.','Spot wet bootprints in lantern light.','Circle behind the light. Its glow betrays the bearer.'],
    ['Trapper',15,'Tripwire','Lay a tripwire ahead. The first player to cross it is slowed for three seconds.','Recover intact traps without spending wood.','Cut the wire from either end or vault the fence.'],
    ['Wolf · Pursuit',12,'Hamstring','Bite a fleeing target to slow them by 25% for 2 seconds.','Fresh blood stays visible for longer.','Bandage behind cover and split at a fork.'],
    ['Wolf · Ambush',13,'Pounce','Leap along the marked lane. Pin the first target for up to 1.5 seconds.','Approach more quietly while walking through brush.','Dodge sideways or interrupt the pin with light or a shove.'],
    ['Wolf · Deception',15,'False trail','Send a ghost double running for three seconds. It draws pursuers away while you reposition.','Hide the sound of your first vault.','Check the mud. A false trail leaves no wet prints.']
  ];
function mountSkirmish(root,changed){
 const q=s=>root.querySelector(s);
 const glyph=n=>`<i style="background-position:${n%4*100/3}% ${Math.floor(n/4)*100}%"></i>`;
 root.innerHTML=`<div class="skirmish">
 <div class="modes"><button>Arena</button><button>Siege</button><button aria-label="Restart fight">↻</button></div>
 <div class="specs">${skirmishRoles.map(([name],i)=>`<button title="${name}">${glyph(i)}${name.replace('Wolf · ','')}</button>`).join('')}</div>
 <div class="battle"><canvas tabindex="0" aria-label="Combat"></canvas><div class="siege-info"></div></div>
 <div class="actions"><button>Strike</button><button>Dash <kbd>Space</kbd></button><button></button><button></button></div></div>`;
 const canvas=q('canvas'),ctx=canvas.getContext('2d'),controller=new AbortController(),keys=new Set();
 const on=(node,event,fn)=>node.addEventListener(event,fn,{signal:controller.signal});
 const artwork={};
 for(const name of ['hunter-unit','guard','beast-unit','siege-gate']){
   const img=new Image();img.src='assets/ink/'+name+'.png';artwork[name]=img;
 }
 const modes=[...q('.modes').children],specs=[...q('.specs').children],buttons=[...q('.actions').children];
 const gate={x:.5,y:.32};
 let w,h,u,frame,last=performance.now(),target,goal,held,role=0,siege=false,wolf,units,me,started,ended;
 let raider,accomplice,posts,elapsed,repairers,pressure;
 let dashCD,skillCD,repairCD,ramCD,clock,logs,ram,ramHits,trap,echo,scan,cast,effect,paused;
 const bearing=(a,b)=>Math.atan2((b.y-a.y)*h,(b.x-a.x)*w);
 const distance=(a,b)=>Math.hypot((b.x-a.x)*w,(b.y-a.y)*h)/u;
 const point=e=>{const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};};
 function unit(name,color,x,y){
   return {img:artwork[name],color,x,y,hp:100,baseX:x,baseY:y,flash:0,swing:0,delay:0,wind:0,angle:0,respawn:0,slow:0,stun:0,immune:0,trail:[]};
 }
 function reset(){
   clearInput();wolf=role>=4;started=ended=false;
   dashCD=skillCD=repairCD=ramCD=ram=ramHits=scan=0;clock=30;logs=2;gate.hp=100;
   trap=echo=cast=effect=null;
   // Colours identify players, never factions. Shuffle positions and colours separately.
   const shuffle=list=>{
     for(let i=list.length-1;i>0;i--){
       const j=Math.floor(Math.random()*(i+1));
       [list[i],list[j]]=[list[j],list[i]];
     }
     return list;
   };
   elapsed=pressure=0;
   posts=[{x:.14,y:.75,stock:1},{x:.86,y:.75,stock:1}];
   const spots=shuffle([[.15,.46],[.85,.46],[.29,.79],[.71,.79],[.5,wolf ? .46 : .66]]);
   const colors=shuffle(['#ff5047','#59ef8b','#ffcf34','#cc82ff','#ff8a33']);
   me=unit('hunter-unit','#48adff',.5,wolf ? .68 : .43);
   units=[me,...spots.map(([x,y],i)=>unit(i%2?'hunter-unit':'guard',colors[i],x,y))];
   const shuffled=shuffle(units.slice(1));
   raider=wolf?me:shuffled.shift();
   accomplice=shuffled.shift();
   repairers=shuffled;
   for(const a of units){
     a.wolf=a===raider||a===accomplice;
     a.reveal=0;
     a.cover=a.img;
     a.alarm=0;
   }
   if(wolf)me.reveal=Infinity;
   if(siege)logs=0;
   canvas.setAttribute('aria-label','Four settlers and two wolves. Blue player, '+skirmishRoles[role][0]+'.');
   modes.slice(0,2).forEach((b,i)=>b.setAttribute('aria-pressed',i===Number(siege)));
   specs.forEach((b,i)=>b.setAttribute('aria-pressed',i===role));
   buttons[2].innerHTML=glyph(role)+skirmishRoles[role][2]+' <kbd>Q</kbd>';
   buttons[3].hidden=!siege;
   buttons[3].innerHTML=glyph(7)+(wolf?'Ram':'Repair')+' <kbd>R</kbd>';
   q('.siege-info').hidden=!siege;
   q('.battle').classList.toggle('sieging',siege);
   hud();
 }
 modes.forEach((b,i)=>b.onclick=()=>{if(i<2)siege=!!i;reset();});
 specs.forEach((b,i)=>b.onclick=()=>{role=i;reset();changed?.(skirmishRoles[i],i);});
 function clearInput(){keys.clear();held=false;target=goal=null;}
 function move(a,dir,d){
   a.x=Math.max(.09,Math.min(.91,a.x+Math.cos(dir)*d*u/w));
   a.y=Math.max(siege? 0.38:.24,Math.min(.92,a.y+Math.sin(dir)*d*u/h));
 }
 const foes=()=>units.slice(1).filter(b=>b.hp>0);
 const nearest=()=>foes().sort((a,b)=>distance(a,me)-distance(b,me))[0];
 function direction(){
   const x=Number(keys.has('d'))-Number(keys.has('a')),y=Number(keys.has('s'))-Number(keys.has('w'));
   if(x||y)return Math.atan2(y,x);
   if(goal&&distance(me,goal)>.016)return bearing(me,goal);
   if(target&&distance(me,target)>.17)return bearing(me,target);
   return null;
 }
 function activate(){if(ended)return;canvas.focus({preventScroll:true});started=true;}
 on(canvas,'contextmenu',e=>e.preventDefault());
 on(canvas,'pointerdown',e=>{
   activate();canvas.setPointerCapture(e.pointerId);
   const p=point(e);
   target=foes().find(a=>distance({x:a.x,y:a.y-.08*u/h},p)<.12);
   goal=target?null:p;
 });
 on(canvas,'pointermove',e=>{if(e.buttons&&goal)goal=point(e);});
 function dash(){
   if(dashCD>0||me.stun>0||!me.hp||cast||ram&&wolf)return;
   move(me,direction()??(me.x>.5?-1:1)*Math.PI/2,.23);goal=null;dashCD=2;
 }
 function stopRam(){ram=0;ramCD=2;ramHits=0;}
 function control(a,duration){
   if(a.immune>0)return;
   a.stun=duration;a.immune=duration+5;a.wind=0;
   if(ram&&a===raider)stopRam();
 }
 function damage(a,amount){
   a.hp=Math.max(0,a.hp-amount);a.flash=.14;
   if(ram&&a===raider&&++ramHits>=2)stopRam();
   if(!a.hp){
     a.respawn=3;a.wind=0;
     if(a===me){clearInput();cast=null;}
     if(a===target)target=null;
     if(ram&&a===raider)stopRam();
   }
 }
 function attack(a,b){
   a.swing=.18;a.delay=.75;if(a.wolf)a.reveal=Math.max(a.reveal,2.5);
   if(distance(a,b)<.235&&Math.cos(a.angle-bearing(a,b))>.62){damage(b,a===me?18:11);b.aggressor=a;b.alarm=3;}
 }
 function skill(){
   const b=target||nearest();
   if(skillCD>0||!b||me.stun>0||cast||!me.hp||ram&&wolf)return;
   const dir=bearing(me,b);
   skillCD=[4,5,6,5,4,6,6][role];
   effect={x:me.x,y:me.y,dir,time:.5,color:['#ffd363','#86caff','#5affff','#ffbd64','#fc4c48','#d693ff','#8ceaff'][role]};
   switch(role){
     case 0:scan=4;break;
     case 1:
       move(me,dir,Math.min(.32,Math.max(0,distance(me,b)-.12)));
       if(distance(me,b)<.24){control(b,1);move(b,dir,.2);}
       break;
     case 2:
       for(const a of foes())if(distance(me,a)<.58&&Math.cos(dir-bearing(me,a))>.3)control(a,1.6);
       break;
     case 3:trap={x:me.x,y:me.y,dir};move(trap,dir,.12);break;
     case 4:
       move(me,dir,Math.min(.26,Math.max(0,distance(me,b)-.12)));
       if(distance(me,b)<.24){b.slow=2;damage(b,15);}
       break;
     case 5:cast={time:.65,dir};break;
     case 6:echo={x:me.x,y:me.y,dir:dir+1.25,time:3};break;
   }
 }
 function siegeAction(){
   if(!siege||(wolf?(ramCD>0||ram):repairCD>0)||cast||!me.hp||me.stun>0)return;
   if(wolf){
     if(distance(me,gate)>.23){goal=gate;target=null;return;}
     ram=1.5;ramHits=0;clearInput();
   }else if(logs&&gate.hp<100){
     if(distance(me,gate)>.28){goal=gate;target=null;return;}
     logs--;gate.hp=Math.min(100,gate.hp+20);repairCD=3;
   }
 }
 on(buttons[0],'pointerdown',()=>{activate();held=true;target=target||nearest();goal=null;});
 [dash,skill,siegeAction].forEach((fn,i)=>buttons[i+1].onclick=()=>{activate();fn();});
 on(window,'pointerup',()=>held=false);
 on(window,'blur',clearInput);on(window,'pointercancel',clearInput);
 on(window,'keydown',e=>{
   if(!root.contains(document.activeElement)||paused||ended||e.altKey||e.ctrlKey||e.metaKey)return;
   const k=e.key.toLowerCase();
   if(['w','a','s','d'].includes(k)){activate();keys.add(k);goal=null;}
   if([' ','q','r'].includes(k)&&!e.repeat){
     if(k===' '&&document.activeElement!==canvas)return;
     e.preventDefault();activate();({' ':dash,q:skill,r:siegeAction})[k]();
   }
 });
 on(window,'keyup',e=>keys.delete(e.key.toLowerCase()));
 function advanceSiege(dt){
   clock=Math.max(0,clock-dt);
   const attacker=raider;
   if(!wolf&&elapsed>2&&attacker.hp&&!attacker.stun&&!ram){
     if(distance(attacker,gate)>.17)move(attacker,bearing(attacker,gate),.17*dt);
     else if(!ramCD){attacker.reveal=4;ram=1.5;ramHits=0;}
   }
   if(ram>0){
     ram=Math.max(0,ram-dt);
     if(!ram){gate.hp=Math.max(0,gate.hp-(pressure>=3?45:30));ramCD=3;attacker.swing=.2;attacker.angle=bearing(attacker,gate);}
   }
   if(!gate.hp||!clock){ended=true;clearInput();}
 }
 function update(dt){
   if(!started||ended)return;
   dashCD=Math.max(0,dashCD-dt);skillCD=Math.max(0,skillCD-dt);ramCD=Math.max(0,ramCD-dt);repairCD=Math.max(0,repairCD-dt);scan-=dt;
   for(const a of units){
     for(const key of ['flash','swing','delay','slow','stun','immune'])a[key]=Math.max(0,a[key]-dt);
     if(!a.hp&&(a.respawn-=dt)<=0){a.hp=100;a.aggressor=null;a.alarm=0;a.x=a.baseX;a.y=a.baseY;a.trail=[];}
     if(!a.trail.length||distance(a,a.trail.at(-1))>.05){a.trail.push({x:a.x,y:a.y});if(a.trail.length>9)a.trail.shift();}
   }
   elapsed+=dt;
   if(siege){
     advanceSiege(dt);
     if(ended)return;
     for(const post of posts){
       if(post.resolved)continue;
       // Record bystanders as well as the collector, without marking arrival order.
       post.nearby ??= new Set();
       for(const a of units)if(a.hp&&distance(a,post)<.33)post.nearby.add(a.color);
       if(post.stock){
         const holder=units.find(a=>a.hp&&distance(a,post)<.115);
         if(holder){
           post.stock=0;post.delay=2.5;post.burn=holder.wolf;
         }
       }else if((post.delay-=dt)<=0){
         post.resolved=true;
         post.colors=[...post.nearby].sort();
         if(!post.burn)logs++;
       }
     }
     // Count bodies rather than revealing hidden teams with a proximity test.
     const packed=units.filter(a=>a.hp&&distance(a,gate)<.37).length>=3;
     pressure=Math.min(3,Math.max(0,pressure+(packed?dt:-dt*2)));
   }
   if(effect&&(effect.time-=dt)<=0)effect=null;
   if(echo){move(echo,echo.dir,.22*dt);if((echo.time-=dt)<=0)echo=null;}
   if(cast&&(cast.time-=dt)<=0){
     const {dir}=cast;cast=null;
     const victim=foes().sort((a,b)=>distance(a,me)-distance(b,me)).find(b=>{
       const delta=bearing(me,b)-dir;
       return Math.cos(delta)>0&&distance(me,b)<.62&&Math.abs(Math.sin(delta)*distance(me,b))<.11;
     });
     move(me,dir,victim?Math.max(0,distance(me,victim)-.1):.55);
     if(victim){control(victim,1.5);me.delay=1.5;damage(victim,12);}
   }
   if(me.hp&&!me.stun&&!cast&&!(wolf&&ram)){
     const dir=direction();
     if(dir!==null)move(me,dir,.39*dt);
     const victim=target||(held?nearest():null);
     if(victim&&distance(me,victim)<.23&&!me.delay){me.angle=bearing(me,victim);attack(me,victim);}
   }
   for(const a of foes()){
     if(trap&&distance(a,trap)<.145){a.slow=3;a.flash=.3;trap=null;}
     if(a.stun||siege&&a===raider)continue;
     const post=posts[repairers.indexOf(a)];
     let prey=a.alarm&&a.aggressor?.hp?a.aggressor:null;
     if(!prey&&siege&&post?.stock){
       move(a,bearing(a,post),.115*dt);continue;
     }
     if(siege&&wolf&&a===repairers.at(-1)&&logs&&gate.hp<=80&&!repairCD){
       if(distance(a,gate)>.28)move(a,bearing(a,gate),.17*dt);
       else {logs--;gate.hp+=20;repairCD=3;}
       continue;
     }
     if(!prey&&siege&&a===accomplice){
       const loot=posts.find(p=>p.stock);
       if(loot){move(a,bearing(a,loot),.16*dt);continue;}
     }
     if(!prey&&siege&&!a.wolf&&a!==repairers.at(-1)){
       // Runners defend their own side of the yard instead of swarming the ram.
       const station=post||posts[0];
       if(distance(a,station)>.21)move(a,bearing(a,station),.12*dt);
       continue;
     }
     if(!prey){
       const possible=units.filter(b=>b.hp&&a.wolf!==b.wolf&&(a.wolf||b.reveal>0));
       prey=possible.sort((x,y)=>distance(a,x)-distance(a,y))[0];
     }
     if(!prey||elapsed<1.4)continue;
     if(echo&&prey===me)prey=echo;
     const d=distance(a,prey);
     if(d<.115)move(a,bearing(prey,a),.115-d);
     if(a.wind>0){
       a.wind-=dt;
       if(a.wind<=0){if(prey!==echo)attack(a,prey);else a.delay=.75;}
     }else if(d>.185)move(a,bearing(a,prey),dt*(a.slow?(role===3 ? .055:.135):.18));
     else if(!a.delay){a.angle=bearing(a,prey);a.wind=.82;}

   }
 }
 function paintUnit(a){
   const x=a.x*w,y=a.y*h,size=.15*u;
   a.img=a.reveal>0?artwork['beast-unit']:a.cover;
   ctx.save();ctx.translate(x,y);
   if(a.wind>0||a.swing>0){
     ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,.24*u,a.angle-.87,a.angle+.87);ctx.closePath();
     ctx.fillStyle=a.color+(a.swing>0?'99':'44');ctx.strokeStyle=a.color;ctx.lineWidth=2;ctx.fill();ctx.stroke();
   }
   ctx.beginPath();ctx.ellipse(0,0,.078*u,.028*u,0,0,Math.PI*2);
   ctx.fillStyle='#09090999';ctx.fill();ctx.strokeStyle='#090909';ctx.lineWidth=5;ctx.stroke();
   ctx.lineWidth=3;ctx.strokeStyle=a.color;ctx.stroke();
   if(a.img.naturalWidth){
     const width=size*a.img.naturalWidth/a.img.naturalHeight;
     ctx.save();ctx.shadowBlur=7;ctx.shadowColor=a.color;
     if(a.flash>0)ctx.filter='brightness(2)';
     ctx.drawImage(a.img,-width/2,-size*.94,width,size);ctx.restore();
   }
   const bar=Math.max(46,size*.78),top=-size-10;
   ctx.fillStyle='#080909';ctx.fillRect(-bar/2-2,top-2,bar+4,11);
   ctx.fillStyle=a.color;ctx.fillRect(-bar/2,top,bar*a.hp/100,7);
   ctx.fillStyle='#fff6';ctx.fillRect(-bar/2,top,bar*a.hp/100,2);
   ctx.fillStyle='#0009';for(let n=1;n<5;n++)ctx.fillRect(-bar/2+bar*n/5,top,1,7);
   if(a===me){
     ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(-5,top-10);ctx.lineTo(5,top-10);ctx.lineTo(0,top-4);ctx.fill();
   }
   if(a===target){
     ctx.beginPath();ctx.moveTo(-7,top-15);ctx.lineTo(7,top-15);ctx.lineTo(0,top-6);ctx.fillStyle=a.color;ctx.fill();
   }
   ctx.restore();
 }
 function hud(){
   const status=q('.siege-info');
   if(siege){
     const line=ended?(gate.hp?'Gate held':'Gate breached'):`${Math.ceil(clock)}s · Gate ${gate.hp}% · ${logs} log${logs===1?'':'s'}${pressure>=3?' · +50% ram':''}`;
     if(status.textContent!==line)status.textContent=line;
   }
   [0,dashCD,skillCD,siege?(wolf?ramCD:repairCD):0].forEach((cd,i)=>{
     const b=buttons[i];
     b.disabled=ended||!me.hp||cd>0||i===3&&(ram&&wolf||!wolf&&(!logs||gate.hp===100));
     b.dataset.timer=cd>0?cd.toFixed(1):'';
   });
   if(siege){
     const approach=distance(me,gate)>(wolf? 0.23:.28);
     buttons[3].classList.toggle('approach',approach);
     buttons[3].title=approach?'Approach gate first':wolf?'Ram gate':'Repair gate';
   }
 }
 function disk(a,r,color){
   ctx.beginPath();ctx.ellipse(a.x*w,a.y*h,r*u,.52*r*u,0,0,Math.PI*2);ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke();
 }
 function paintField(){
   if(siege){
     const x=w*.5,y=gate.y*h,bw=.54*u;
     for(const post of posts){
       const px=post.x*w,py=post.y*h;
       disk(post,.105,!post.resolved?'#ffcf79':post.burn?'#dc5037':'#99c9bc');
       if(post.stock){
         ctx.fillStyle='#653717';ctx.strokeStyle='#ffc785';ctx.lineWidth=2;
         for(let i=0;i<3;i++){ctx.fillRect(px-17,py-19+i*8,34,7);ctx.strokeRect(px-17,py-19+i*8,34,7);}
       }else if(post.resolved){
         post.colors.forEach((color,i)=>{
           ctx.fillStyle=color;ctx.fillRect(px+(i-post.colors.length/2)*9,py-3,7,7);
         });
         if(post.burn)for(let i=0;i<4;i++){
           ctx.fillStyle='#37251fcc';ctx.beginPath();ctx.arc(px+Math.sin(i+elapsed)*4,py-10-i*7,5+i,0,Math.PI*2);ctx.fill();
         }
       }
     }
     if(artwork['siege-gate'].naturalWidth){
       ctx.save();ctx.globalAlpha=gate.hp? 0.98:.28;
       ctx.drawImage(artwork['siege-gate'],x-bw/2,y-bw*.49,bw,bw*.5);ctx.restore();
     }
     ctx.fillStyle='#100e0c';ctx.fillRect(x-bw/2,y,bw,9);
     ctx.fillStyle=gate.hp>40?'#f2c064':'#ff4a31';ctx.fillRect(x-bw/2+2,y+2,(bw-4)*gate.hp/100,5);
     if(ram){
       const a=raider;
       ctx.strokeStyle='#ff7533';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(a.x*w,a.y*h);ctx.lineTo(x,y);ctx.stroke();
       ctx.strokeStyle='#ffdc79';ctx.lineWidth=5;ctx.beginPath();ctx.arc(a.x*w,a.y*h,.11*u,-Math.PI/2,Math.PI*(1.5-ram*2/1.5));ctx.stroke();
     }
   }
   if(scan>0)for(const a of foes()){
     for(const p of a.trail)disk(p,.013,'#ffd586');
     disk(a,.12,'#ffdd63');
   }
   if(trap){
     ctx.save();ctx.translate(trap.x*w,trap.y*h);ctx.rotate(trap.dir);
     ctx.strokeStyle='#ffd57e';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,-.14*u);ctx.lineTo(0,.14*u);ctx.stroke();ctx.restore();
   }
   if(echo){
     ctx.save();ctx.globalAlpha=.55;
     paintUnit({...me,...echo,color:'#b9faff'});ctx.restore();
   }
   if(cast){
     ctx.save();ctx.translate(me.x*w,me.y*h);ctx.rotate(cast.dir);
     ctx.fillStyle='#ee794178';ctx.fillRect(0,-.11*u,.62*u,.22*u);ctx.restore();
   }
   units.filter(a=>a.hp).sort((a,b)=>a.y-b.y).forEach(a=>{
     paintUnit(a);
     if(a.stun||a.slow)disk(a,.105,a.stun?'#a5ffff':'#fa9657');
     if(a.stun)disk({...a,y:a.y-.14*u/h},.048,'#fff6a3');
   });
   if(effect){
     ctx.save();ctx.translate(effect.x*w,effect.y*h);ctx.rotate(effect.dir);
     ctx.globalAlpha=effect.time*1.7;ctx.beginPath();ctx.moveTo(0,0);
     const spread=role===2?1.26:role===0?Math.PI:.39;
     ctx.arc(0,0,(role===2? 0.58:.37)*u,-spread,spread);ctx.closePath();
     ctx.fillStyle=effect.color+'55';ctx.strokeStyle=effect.color;ctx.fill();ctx.stroke();ctx.restore();
   }
 }
 function draw(now){
   const r=canvas.getBoundingClientRect(),dt=Math.min(.05,(now-last)/1000);last=now;
   paused=r.bottom<80||r.top>innerHeight-60||document.hidden;
   if(!paused){
     if(w!==r.width||h!==r.height){
       w=r.width;h=r.height;u=Math.min(w,h);canvas.width=w*2;canvas.height=h*2;ctx.setTransform(2,0,0,2,0,0);
     }
     update(dt);ctx.clearRect(0,0,w,h);paintField();hud();
   }
   frame=requestAnimationFrame(draw);
 }
 reset();changed?.(skirmishRoles[0],null);draw(performance.now());
 return ()=>{cancelAnimationFrame(frame);controller.abort();};
}
