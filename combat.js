/* One ground plane for combat artwork, aim previews and collision. */
let encounter;
function leaveFight() {
  encounter?.abort();
  encounter = null;
  stage.classList.remove('combat');
  stage.querySelector('.arena')?.remove();
}
function fight(s) {
  encounter = new AbortController();
  const {signal} = encounter;
  const listen = (el,event,fn) => el.addEventListener(event,fn,{signal});
  stage.classList.add('combat');
  stage.insertAdjacentHTML('beforeend','<div class="arena"><canvas></canvas><div class="cast"></div><div class="controls"></div><button class="evade">Dash</button></div>');
  panel.innerHTML = '';
  const arena = stage.querySelector('.arena'), canvas = arena.querySelector('canvas');
  const ctx = canvas.getContext('2d'), cast = arena.querySelector('.cast'), hint = arena.querySelector('.controls'), dodge = arena.querySelector('.evade');
  const wolf = role === 'wolf', total = s.hits(), keys = new Set();
  const player = {x:.5,y:.72}, enemy = {x:.5,y:.49};
  let target, started=false, cooldown=0, swing=0, damage=0, received=0, flash=0, strike=0;
  let phase='aim', timer=0, index=0, shape, angle, aim, pattern;
  const patterns = s.combat==='stag' ? ['Charge','Roots','Sweep'] : ['Sweep','Impact','Charge'];
  const sprites = [wolf?'wolf-back':'hunter-unit',wolf?'guard':s.combat+'-unit'].map(name=>{
    const img=new Image(); img.src='assets/ink/'+name+'.png'; return img;
  });
  let w,h,unit;
  function resize() {
    w=arena.clientWidth; h=arena.clientHeight;
    unit=Math.min(w,h);
    const scale=Math.min(2,devicePixelRatio);
    canvas.width=w*scale; canvas.height=h*scale; ctx.setTransform(scale,0,0,scale,0,0);
  }
  const observer=new ResizeObserver(resize);
  observer.observe(arena); signal.addEventListener('abort',()=>observer.disconnect()); resize();
  function vector() {
    let x=Number(keys.has('d'))-Number(keys.has('a')), y=Number(keys.has('s'))-Number(keys.has('w'));
    if(!x && !y && target) {
      x=(target.x-player.x)*w; y=(target.y-player.y)*h;
      if(Math.hypot(x,y)<4){target=null;return [0,0];}
    }
    const len=Math.hypot(x,y)||1;
    return [x/len,y/len];
  }
  function move(body,x,y,d) {
    body.x=Math.max(.08,Math.min(.92,body.x+x*d*unit/w));
    body.y=Math.max(.39,Math.min(.79,body.y+y*d*unit/h));
  }
  function dash(){
    if(cooldown>0)return;
    started=true;
    let [x,y]=vector();
    if(!x&&!y)x=player.x>.5?-1:1;
    move(player,x,y,.26); target=null; cooldown=2.5;
  }
  listen(dodge,'click',dash);
  listen(window,'keydown',e=>{
    if(!onscreen() || e.altKey || e.metaKey || e.ctrlKey)return;
    const k=e.key.toLowerCase();
    if(k===' ' && !e.repeat){e.preventDefault();dash();}
    if(['w','a','s','d'].includes(k)){e.preventDefault();keys.add(k);target=null;started=true;}
  });
  listen(window,'keyup',e=>keys.delete(e.key.toLowerCase()));
  listen(window,'blur',()=>{keys.clear();target=null;started=false;});
  function point(e) {
    const r=canvas.getBoundingClientRect();
    target={x:(e.clientX-r.left)/w,y:(e.clientY-r.top)/h};started=true;
  }
  listen(canvas,'pointerdown',e=>{canvas.setPointerCapture(e.pointerId);point(e);});
  listen(canvas,'pointermove',e=>{if(canvas.hasPointerCapture(e.pointerId))point(e);});
  function lock() {
    aim={...player};
    angle=Math.atan2((aim.y-enemy.y)*h,(aim.x-enemy.x)*w);
    pattern=patterns[index++%3];
    timer=1.85;
    phase='warn';
  }
  function footprint() {
    const path=new Path2D(),x=enemy.x*w,y=enemy.y*h;
    if(pattern==='Charge'){
      const lane=new Path2D();lane.rect(-unit*.05,-unit*.092,w+h,unit*.184);
      path.addPath(lane,new DOMMatrix().translate(x,y).rotate(angle*180/Math.PI));
    } else if(pattern==='Sweep'){
      path.moveTo(x,y);path.arc(x,y,.37*unit,angle-.83,angle+.83);path.closePath();
    } else path.arc(aim.x*w,aim.y*h,.165*unit,0,Math.PI*2);
    return path;
  }
  function actor(body,image,size,color,lit){
    const x=body.x*w,y=body.y*h;
    ctx.save();ctx.beginPath();ctx.ellipse(x,y,.062*unit,.023*unit,0,0,Math.PI*2);
    ctx.fillStyle='#0c0a10aa';ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke();
    if(image.naturalWidth){
      const height=size*unit,width=height*image.naturalWidth/image.naturalHeight;
      if(lit)ctx.filter='brightness(2)';
      ctx.drawImage(image,x-width/2,y-height*.94,width,height);
    }
    ctx.restore();
  }
  function finish(win){
    leaveFight();
    if(win || s.final) return say(s.done(received));
    run++;
    panel.innerHTML='<div class="say"><p>You fell in battle. Move out of the marked area before impact.</p><button class="go">Retry</button></div>';
    panel.querySelector('button').onclick=()=>{S.hp=100;go(at);};
  }
  loop(dt=>{
    if(signal.aborted)return;
    if(!onscreen() || document.hidden)dt=0;
    if(!started || !sprites.every(i=>i.naturalWidth))dt=0;
    ctx.clearRect(0,0,w,h);
    const [dx,dy]=vector();
    move(player,dx,dy,dt*.35);
    cooldown=Math.max(0,cooldown-dt);swing-=dt;timer-=dt;strike-=dt;flash-=dt;
    dodge.disabled=cooldown>0;
    dodge.textContent=cooldown>0?cooldown.toFixed(1)+'s':'Dash';
    if(phase==='aim')lock();
    if(phase==='warn'){
      shape=footprint();
      ctx.fillStyle='rgba(231,53,18,'+(.2+.35*(1-timer/1.85))+')';ctx.fill(shape);
      ctx.strokeStyle='#ffad65';ctx.lineWidth=2;ctx.stroke(shape);
      if(timer<=0){
        // Path coordinates are CSS pixels, independent of display density.
        ctx.save();ctx.resetTransform();
        const hit=ctx.isPointInPath(shape,player.x*w,player.y*h);ctx.restore();
        if(hit){
          received++;flash=.22;S.hp=Math.max(0,S.hp-(s.final?(wolf&&S.weak?12:S.wrong?24:20):14));
          drawHud(100*(total-damage)/total);
          if(!S.hp)return finish(false);
        }
        if(pattern==='Charge'){
          enemy.x=aim.x;enemy.y=aim.y;
          move(enemy,Math.cos(angle),Math.sin(angle),.1);
        }
        phase='recover';timer=1.6;
      }
    } else if(timer<=0)lock();
    // Keep footprints separated so each model remains readable at melee range.
    const separation=Math.hypot((player.x-enemy.x)*w,(player.y-enemy.y)*h)/unit;
    if(separation<.13){
      const dir=Math.atan2((player.y-enemy.y)*h,(player.x-enemy.x)*w);
      move(player,Math.cos(dir),Math.sin(dir),.13-separation);
    }
    const distance=Math.hypot((player.x-enemy.x)*w,(player.y-enemy.y)*h);
    const close=distance<=unit*.205;
    if(started && dt && close && swing<=0){
      swing=.8;strike=.17;damage++;
      drawHud(100*(total-damage)/total);
      if(damage>=total)return finish(true);
    }
    if(target){
      ctx.beginPath();ctx.arc(target.x*w,target.y*h,7,0,Math.PI*2);ctx.strokeStyle='#98fff0';ctx.stroke();
    }
    ctx.beginPath();ctx.arc(enemy.x*w,enemy.y*h,unit*.205,0,Math.PI*2);
    ctx.setLineDash([4,6]);ctx.strokeStyle=close?'#95ffdf':'#fff6';ctx.stroke();ctx.setLineDash([]);
    const actors=[[enemy,sprites[1],wolf ? .18 : .22,'#ff754f',strike>0],[player,sprites[0],wolf ? .19 : .16,'#80ffdb',flash>0]];
    actors.sort((a,b)=>a[0].y-b[0].y).forEach(args=>actor(...args));
    if(strike>0){ctx.beginPath();ctx.moveTo(player.x*w,player.y*h-unit*.07);ctx.lineTo(enemy.x*w,enemy.y*h-unit*.08);ctx.lineWidth=3;ctx.strokeStyle='#fff5bd';ctx.stroke();}
    cast.textContent=!started?'Move to begin':phase==='warn'?pattern+' · '+timer.toFixed(1)+'s':'Recovering · '+timer.toFixed(1)+'s';
    cast.style.setProperty('--cast',(100*(1-Math.max(0,timer)/(phase==='warn'?1.85:1.6)))+'%');
    hint.textContent=!started?'WASD or tap ground · Avoid red':close?'Attacking · Space to dash':'Enter the dotted circle to attack';
  });
}
