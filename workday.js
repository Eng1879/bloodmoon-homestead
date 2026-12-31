(() => {
  const root = document.querySelector('#workday');
  const get = id => root.querySelector('#' + id);
  const clock = seconds => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  const jobs = [
    ['Quarry', 'Ore', 'Mining is loud. Wolves can hear you.', 40, 14, 'Mine a sack'],
    ['Cold Creek', 'Fish', 'Sell the catch or feed a recruit.', 20, 6, 'Cast at the shoal'],
    ['Wheat field', 'Wheat', 'Wheat grows in 60 seconds.', 10, 18, 'Harvest the row']
  ];
  let tab = 0, day;
  const buttons = ['Build', 'Earn a living', 'Command'].map((name,i) => {
    const b=document.createElement('button');
    b.textContent=name;
    b.onclick=()=>{tab=i;render();};
    get('work-tabs').append(b);
    return b;
  });
  function reset(){
    day={time:270,gold:0,food:0,loose:8,stock:0,wall:0,plan:false,crop:null,
      crew:[{name:'Anya',role:'Worker',order:'Home',carry:0}],selected:0,over:false};
    tab=0;
    render('Build a gate or start a job.');
  }
  const action=(id,label,cost=0,blocked=false)=>`<button data-do="${id}" ${blocked||cost>day.time?'disabled':''}>${label}${cost?' · '+cost+'s':''}</button>`;
  function render(msg){
    const d=day;
    if(d.time===0)d.over=true;
    get('stores').textContent=`${d.over?'Dusk':clock(d.time)}   /   ${d.gold} gold   /   ${d.food} rations`;
    buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',i===tab);b.disabled=d.over;});
    root.querySelector('[data-do=bell]').disabled=d.over;
    const bench=get('workbench');
    const hauler=d.crew.find(c=>c.order==='Haul');
    const guard=d.crew.filter(c=>c.order==='Gate').length;
    if(msg)get('day-news').textContent=msg;
    if(d.over){
      bench.innerHTML=`<h3>${d.wall===6?'The gate holds.':'The entrance is exposed.'}</h3>
      <p>${d.wall} of 6 logs fitted. ${guard?guard+' on gate duty.':'Nobody is watching the gate.'} ${d.stock} logs remain in the shed.</p>
      <p>${d.crop!==null?'The unharvested row is outside the walls. ':''}${d.crew.length-guard} sheltered. You kept ${d.gold} gold for tomorrow.</p>`;
      return;
    }
    if(tab===0){
      const full=d.wall===6;
      bench.innerHTML=`<div class="work-grid"><div>
        <h3>${full?'Gate complete':d.plan?'Gate · '+d.wall+' / 6 logs':'Empty gate socket'}</h3>
        <div id="frame" aria-label="${d.wall} logs installed">${Array.from({length:6},(_,i)=>`<i class="${i<d.wall?'fitted':''}"></i>`).join('')}</div>
        ${d.plan?action('fit','Fit one log',5,full||!d.loose):action('place','Place blueprint')}
        ${action('chop','Fell pine · +4 logs',15)}
        <p>Drag a loose log onto the frame or tap to fit it. Each trip takes five seconds.</p>
        <div class="pile">${Array.from({length:Math.min(d.loose,8)},()=>`<button draggable="true" data-do="fit" aria-label="Fit loose log" ${!d.plan||full||d.time<5?'disabled':''}></button>`).join('')} ${d.loose} loose</div>
        </div><div><h3>Timber shed · ${d.stock} / 12</h3>
        <p>A hauler fits one stored log every 10 seconds.</p>
        ${action('stack','Store up to 4',5,!d.loose||d.stock>=12)}
        ${action('haul',hauler?'Recall '+hauler.name:'Assign Anya',0,!hauler&&(!d.plan||full||!d.stock))}
        ${action('fetch','Take one back',0,!d.stock)}
        <p>${hauler?hauler.name+' · '+(10-hauler.carry)+'s to next delivery':'No active hauler'}</p>
        </div></div>`;
    } else if(tab===1){
      bench.innerHTML='<div class="work-grid">'+jobs.map(([name,goods,detail,cost,gold,verb],i)=>{
        const farm=i===2, wait=Math.max(0,d.time-d.crop);
        return `<div><h3>${name}</h3><p>${detail}</p>${farm&&d.crop===null?action('plant','Plant wheat',10):
          farm&&wait?'<b>Growing · '+wait+'s left</b>':
          action('sell'+i,verb+' · +'+gold+' gold',cost)+(i?action('eat'+i,'Keep '+goods.toLowerCase()+' · +'+i+' ration'+(i===2?'s':''),cost):'')}</div>`;
      }).join('')+'</div>';
    } else {
      const unit=d.crew[d.selected];
      bench.innerHTML=`<div class="work-grid"><div><h3>Household</h3><p>One post per person.</p>
      ${d.crew.map((c,i)=>`<button data-do="unit${i}" aria-pressed="${i===d.selected}">${c.name} · ${c.role} · ${c.order}</button>`).join('')}
      <p>Hire for 18 gold and one ration each.</p>
      ${['Spear','Bow'].map((role,i)=>action('hire'+i,'Hire '+role.toLowerCase(),0,d.gold<18||!d.food||d.crew.some(c=>c.role===role))).join('')}
      </div><div><h3>Orders for ${unit.name}</h3>
      ${['Gate','Escort','Haul','Follow','Home'].map(order=>action(order,order,0,order==='Haul'&&(!d.stock||!d.plan||d.wall===6))).join('')}
      <p>G assigns the target. Hold G to set a line. C calls the squad back.</p>
      ${action('banner','Form a line')}${action('home','Shelter all')}</div></div>`;
    }
    bench.insertAdjacentHTML('beforeend',action('wait','Wait 10s',10));
  }
  function order(unit,post){unit.order=post;unit.carry=0;}
  function advance(seconds){
    day.time-=seconds;
    for(let t=0;t<seconds;t++){
      for(const c of day.crew){
        if(c.order!=='Haul')continue;
        if(!day.stock||day.wall>=6){order(c,'Home');continue;}
        if(++c.carry===10){day.stock--;day.wall++;c.carry=0;}
      }
    }
    if(!day.stock||day.wall===6)day.crew.filter(c=>c.order==='Haul').forEach(c=>order(c,'Home'));
  }
  function act(id){
    if(id==='reset')return reset();
    const d=day;
    if(d.over)return;
    let msg='';
    if(id==='bell')d.over=true;
    else if(id==='place'){d.plan=true;msg='Six empty slots. Fill them by hand or send a hauler.';}
    else if(id==='fit'){
      if(!d.plan||!d.loose||d.wall>=6||d.time<5)return;
      d.loose--;d.wall++;advance(5);msg='Timber fitted.';
    }else if(id==='chop'){advance(15);d.loose+=4;}
    else if(id==='stack'){advance(5);const n=Math.min(4,d.loose,12-d.stock);d.stock+=n;d.loose-=n;msg=n+' logs stored.';}
    else if(id==='fetch'){d.stock--;d.loose++;advance(0);}
    else if(id==='haul'){
      const c=d.crew.find(c=>c.order==='Haul');
      if(c)order(c,'Home');else order(d.crew[0],'Haul');
      msg=c?'Hauler recalled.':'Take a job while Anya builds.';
    }else if(id==='plant'){advance(10);d.crop=d.time-60;msg='Wheat grows in 60 seconds. Try one mining trip and one fishing trip.';}
    else if(/^(sell|eat)/.test(id)){
      const i=Number(id.slice(-1));advance(jobs[i][3]);
      if(i===2)d.crop=null;
      if(id.startsWith('sell')){d.gold+=jobs[i][4];msg='Sold '+jobs[i][1].toLowerCase()+' for '+jobs[i][4]+' gold.';}
      else {d.food+=i;msg='Rations packed for the squad.';}
    }else if(id.startsWith('hire')){
      const bow=id==='hire1';d.gold-=18;d.food--;
      d.selected=d.crew.push({name:bow?'Mara':'Ilya',role:bow?'Bow':'Spear',order:'Follow',carry:0})-1;
      msg='Recruit ready. Choose a post.';
    }else if(id.startsWith('unit'))d.selected=Number(id.slice(4));
    else if(id==='banner')d.crew.forEach(c=>order(c,c.role==='Spear'?'Front line':c.role==='Bow'?'Rear line':'Supply'));
    else if(id==='home')d.crew.forEach(c=>order(c,'Home'));
    else if(id==='wait')advance(10);
    else order(d.crew[d.selected],id);
    render(msg||'Gate '+d.wall+'/6 · '+d.stock+' logs in storage.');
  }
  root.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b&&!b.disabled)act(b.dataset.do);});
  root.addEventListener('dragstart',e=>{if(e.target.draggable)e.dataTransfer.setData('text/plain','loose-log');});
  root.addEventListener('dragover',e=>{if(e.target.closest('#frame'))e.preventDefault();});
  root.addEventListener('drop',e=>{if(e.target.closest('#frame')){e.preventDefault();if(e.dataTransfer.getData('text/plain')==='loose-log')act('fit');}});
  reset();
})();
