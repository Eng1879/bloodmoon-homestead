(() => {
  const el=id=>document.getElementById(id);
  const chapters=[
    ['Build','Build a gate','Fit logs into a blueprint or send a worker to haul them from the shed.'],
    ['Jobs','Earn gold','Mine, fish or grow wheat. Sell your haul or keep it for supplies.'],
    ['Army','Give orders','Tap G to assign a job. Hold G to form ranks. Press C to regroup.'],
    ['Hunt','Follow tracks','Hunt a rival, rescue a friend or lead a wolf into a trap.']
  ];
  const shots=[
    'Place the gate blueprint','Drag a log to the frame','Bring timber from the shed','Bar the finished gate',
    'Mine a sack of ore','Fish at the creek','Harvest the wheat','Sell the load for gold',
    'Equip a recruit','Plant a rally banner','Form a spear line','Cover the road at dusk',
    'Follow fresh tracks','Sidestep the pounce','Break the pin with lantern light','Retreat behind the barricade'
  ];
  let frame=0, playing=!matchMedia('(prefers-reduced-motion: reduce)').matches, visible=false, timer;
  function tab(root,label,fn){
    const b=document.createElement('button');
    b.type='button';b.textContent=label;b.onclick=fn;el(root).append(b);return b;
  }
  const tabs=chapters.map(([label],n)=>tab('reel-chapters',label,()=>seek(4*n)));
  function schedule(){
    clearTimeout(timer);
    el('reel-play').textContent=playing?'Pause':'Play';
    if(playing&&visible&&!document.hidden)timer=setTimeout(()=>show(frame+1),1800);
  }
  function show(n){
    frame=(n+shots.length)%shots.length;
    const part=Math.floor(frame/4);
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',part===i));
    el('reel-art').src='assets/loop/'+frame+'.jpg';
    el('reel-art').alt=shots[frame];
    el('reel-count').textContent=chapters[part][0]+'  ·  '+(frame%4+1)+' / 4';
    el('reel-title').textContent=shots[frame];
    el('reel-scrub').value=frame;
    el('reel-scrub').setAttribute('aria-valuetext',shots[frame]);
    el('reel-heading').textContent=chapters[part][1];
    el('reel-text').textContent=chapters[part][2];
    el('try-work').textContent=['Try building','Try a job','Command the squad','Choose a role'][part]+' ↓';
    schedule();
  }
  function seek(n){playing=false;show(n);}
  el('reel-prev').onclick=()=>seek(frame-1);
  el('reel-next').onclick=()=>seek(frame+1);
  el('reel-scrub').oninput=e=>seek(+e.target.value);
  el('reel-play').onclick=()=>{playing=!playing;schedule();};
  el('try-work').onclick=()=>{
    const part=Math.floor(frame/4);
    seek(frame);
    if(part<3)el('work-tabs').children[part].click();
    el(part===3?'hunting':'workday').scrollIntoView();
  };
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule();}).observe(el('reel-art'));
  document.addEventListener('visibilitychange',schedule);
  show(0);

  mountSkirmish(el('field'), (role,i)=>{
    const [,shot,skill,active]=role;
    if(i!==null)seek(shot);
    el('hunt-card').innerHTML='<b>'+skill+'</b> · '+active;
  });
})();
