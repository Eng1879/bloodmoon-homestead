/* Bloodmoon Homestead: step-by-step playable mockup.
   Each step is data: a scene image, HUD settings, copy, and one interaction
   (pick, ring, hold, mash). To change the walkthrough, edit SETTLER and WOLF. */
const $ = (s, r = document) => r.querySelector(s);
const sprites = 'axe shield dodge bow lantern flare heart coin gate tower house paw eye wolf settler moon'.split(' ');
function icon(name) {
  if (['rend','blade','dash'].includes(name)) return `<span class="ic skill ${name}"></span>`;
  const i = sprites.indexOf(name);
  return `<span class="ic" aria-hidden="true" style="background-position:${(i%4)*100/3}% ${Math.floor(i/4)*100/3}%"></span>`;
}
const scene = name => `assets/${['woods-floor','bell-floor','camera-transylvania','camera-witcher','build','market','stag','run','hunt','showdown','valley','camera-slavic'].includes(name) ? 'ink' : 'play'}/${name}.jpg`;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const stage = $('#stage'), panel = $('#panel'), under = $('#under');

const NAMES = ['Ilya', 'Radu', 'Vasil'], JOBS = ['mason', 'miller', 'trapper'];
let S, role = null, at = 0, run = 0, press = null, release = null;

function reset() {
  S = { plot: plots[selectedPlot], hp: 100, fam: '', post: '', coins: 2, wolf: Math.floor(Math.random() * 3), cleared: new Set(), known: false,
    extra: 0, clean: true, weak: false, dull: false, wrong: false, susp: 10, blood: 0, alpha: 0, wide: false, log: [] };
}
const hurt = n => { S.hp = Math.max(steps()[at].final ? 0 : 20, S.hp - n); shake(); };
const sus = n => { S.susp = Math.max(0, Math.min(100, Math.round(S.susp + n))); };
const wolfName = () => NAMES[S.wolf];
const innocents = () => [0, 1, 2].filter(i => i !== S.wolf);
function clear(i) { S.cleared.add(i); if (innocents().every(x => S.cleared.has(x))) S.known = true; }
function clearNext() { const i = innocents().find(x => !S.cleared.has(x)) ?? innocents()[0]; clear(i); return NAMES[i]; }
function shake() { if (calm) return; stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake'); }
const good = t => ({ t, k: 'good' }), bad = t => ({ t, k: 'bad' });

/* ---------- the match, as a settler ---------- */
const SETTLER = [
  { rail:'Claim', phase:'Day 1', title:'Choose your homestead', does:'Pick a numbered clearing. The central market buys your first shipment.', why:'Short walls save time. Open land pays more.', plot:true },
  { rail:'Build', img:'build', x:50, phase:'Day 1', p:8, goal:'Raise the gate',
    title:'Seal the entrance', does:'Carry two logs at a time. Place one per press.', why:'Finish the gate before leaving for market.',
    logs:{key:'E',tip:'Press E or tap Place log.'},
    done:()=>{ S.log.push('Built the gate'); return good(`The gate at ${S.plot.name} is up. Take your first shipment to market.`); } },
  { rail:'Trade', img:'camera-transylvania', x:50, phase:'Day 1', p:28, goal:'Spend your first earnings',
    title:'Market day', does:'Your local job pays in gold. Silver coins are separate.', why:'Keep silver for testing suspects.',
    pick:()=>[
      {b:'Buy provisions',s:'12 gold · Heal up to 20 after the wedding.',do:()=>trade(12)},
      {b:'Hire a guard',s:'18 gold · Take less damage at the barricade.',off:S.plot.pay<18,do:()=>trade(18)},
      {b:'Buy silver',s:'12 gold · One extra test at the market.',do:()=>trade(0)} ] },

  { rail: 'Marry', img: 'market', x: 60, phase: 'Day 1', p: 38, goal: 'Win over Anya', title: 'Marry a villager',
    does: 'Bring one gift. Your spouse moves in, speeds up your work and can take up arms.',
    why: 'Family is your income and your garrison, so it is also what the werewolf comes for.',
    pick: [
      { b: 'A silver coin', s: 'Silver is also how you test a neighbour.', do: () => { S.coins--; return wed(S.coins+' silver left.'); } },
      { b: 'Three sheaves of wheat', s: 'You go into tomorrow’s fight hungry.', do: () => { hurt(20); return wed(S.food ? 'You share the wheat.' : 'A thin supper costs you 20 HP.'); } },
      { b: 'Your wolf pelt', s: 'The Stag’s altar wants pelts, so the Stag will be stronger.', do: () => { S.extra = 1; return wed('If you hunt the Stag, you’ll need a longer fight.'); } } ] },

  { rail:'Route', img:'camera-witcher', phase:'Day 2', p:14, goal:'Choose a supply route', title:'Iron or antlers?', does:'The smith needs materials before dusk.', why:'A quiet shift at the mine skips the boss and the chance to catch a siphon.',
    pick:[{b:'Work the mine',s:'Safe iron. Return for the dusk bell.',do:()=>({t:'You deliver the ore safely. The bell is ringing.',next:'Dusk'})},
          {b:'Hunt the Stag',s:'Risk injury to earn relics and watch for the wolf.',do:()=>good('The Stag lowers its antlers. Move off its line.')} ] },
  { rail: 'Hunt', img: 'woods-floor', x: 62, phase: 'Day 2', p: 40, goal: 'Avoid the charge', slot: 1, boss: 'The Briar Stag',
    title: 'Hunt the Briar Stag', does: 'Sidestep the orange charge lane and strike while the beast recovers.',
    why: 'Optional hunts trade a quiet shift in the quarry for faster antler tools.',
    combat:'stag', hits:()=>7+S.extra*2,
    done: m => good(m ? `The Stag falls. You took ${m} hits and recovered two antler pickaxes.` : 'You took down the Stag without a scratch. Two antler pickaxes lie at its feet.') },

  { rail: 'Watch', img: 'siphon', x: 40, phase: 'Day 2', p: 50, goal: 'The Stag is dead', title: 'Someone stays by the body',
    does: 'Loot, or watch who lingers. The werewolf needs two seconds with the corpse.',
    why: 'The best moment of the day for greed is also the best moment for catching it.',
    pick: [
      { b: 'Watch the figure', s: 'Give up your share of the loot.', do: () => { const n = clearNext(); S.log.push(`Saw a hooded figure while ${n} stood beside you`); return good(`A hooded figure drinks from the antlers. ${n} is standing next to you, so it isn’t ${n}.`); } },
      { b: 'Shout at them', s: 'Stop it now, learn nothing.', do: () => { S.weak = true; S.log.push('Interrupted the siphon'); return good('They bolt before the blood takes hold. The wolf misses its chance to feed.'); } },
      { b: 'Take the antlers', s: 'Better gear and more health.', do: () => { S.hp = Math.min(100, S.hp + 25); S.log.push('Looted while someone fed'); return { t: 'Good iron, and you patch yourself up. When you look round, the body has been drained.' }; } } ] },

  { rail: 'Dusk', img: 'bell', x: 45, phase: 'Dusk', p: 62, goal: 'Get everyone inside', title: 'The bell rings',
    does: 'You have 45 seconds to get home. Point at a post to send Anya there. Your son Petru hides on his own.',
    why: 'Whoever is still out after the bell has some explaining to do.',
    pick: [
      { b: 'Anya guards the gate', s: 'She helps you slam the barricade.', do: () => { S.post = 'gate'; S.wide = true; return { t: 'Anya braces the gate. The barricade will be easier to time.' }; } },
      { b: 'Anya mans the tower', s: 'Her crossbow covers your run.', do: () => { S.post = 'tower'; return { t: 'Anya climbs the tower with a crossbow. Hits will hurt less tonight.' }; } },
      { b: 'Anya hides with Petru', s: 'They’re safe. You’re alone.', do: () => { S.post = 'house'; S.hp = Math.min(100, S.hp + 15); return { t: 'The door is barred, and Anya leaves you hot stew. You go out alone.' }; } } ] },

  { rail: 'Run', img: 'run', x: 40, phase: 'Night 2', p: 74, goal: 'Get back to the gate', slot: 2, beat: 1, title: 'You hear a heartbeat',
    does: 'The heartbeat starts when the werewolf is within 24 metres and quickens as it closes in.',
    why: 'There is no radar. You get fear, a direction and a choice.',
    pick: [
      { b: 'Sprint for the gate', s: 'Fast, but running leaves marks it can follow.', do: () => { hurt(S.post === 'tower' ? 8 : 18); return bad(S.post === 'tower' ? 'It catches your back, but a bolt from the tower drives it off for a second.' : 'It follows your marks and rakes your back. The gate is ten steps away.'); } },
      { b: 'Lantern out, walk', s: 'No marks, but it finds someone else.', do: () => { S.log.push('Walked home in the dark'); return { t: 'It loses you. Then Dragan the smith screams from the next farm, and it turns back towards you.' }; } } ] },

  { rail: 'Barricade', img: 'barricade', x: 58, phase: 'Night 2', p: 80, goal: 'Drop the barricade', slot: 2, beat: 1, title: 'Slam the barricade',
    does:'Pull the release to drop the logs.', why:'A guard or a family member on watch can cover your retreat.',
    hold:{key:'Space',label:'Lower the barrier',secs:1.2,tip:'Hold until the timber drops.'},
    done:()=>{const covered=S.guard || S.post==='tower' || S.wide; if(!covered) hurt(8); S.log.push('Blocked the gate'); return good(covered?'Your lookout buys you time. The logs stop the beast.':'You take 8 damage closing the gate alone. The logs hold.');} },

  { rail: 'Rescue', img: 'totem', x: 55, phase: 'Night 2', p: 90, goal: 'Free Dragan', slot: 4, beat: 1, title: 'Save the smith',
    does: 'Dragan is tied to a blood totem. His red beacon burns for 45 seconds. Hold the lantern on the beast to blind it.',
    why: 'Going down means a rescue, so nobody sits out after the first night.',
    hold: { key: 'F', label: 'Hold the beam', secs: 1.8, tip: 'Let go and the beam fades.' },
    done: () => { S.log.push('Rescued Dragan the smith'); return good('It howls and flees blind. Dragan is alive, and he knows how to work silver.'); } },

  { rail: 'Clues', img: 'market', x: 82, phase: 'Day 3', p: 5, goal: 'Follow one lead', title: 'Read the morning board', paper: 'Last night in the valley',
    does: 'The town board lists what happened, never who did it. You have time to check one lead.',
    why: 'Every dawn gives the table something real to argue about.',
    pick: [
      { b: 'Prints at the creek', s: 'Bloody pawprints end at the water.', do: () => { const n = clearNext(); S.log.push(`Boot prints didn’t fit ${n}`); return good(`The paws become boot prints. They’re far too big for ${n}.`); } },
      { b: 'Splinters at your gate', s: 'Something was hurt there.', do: () => { if (!S.clean) return bad('Trampled snow and broken wood. A cleaner barricade hit would have left a mark on it.'); const n = clearNext(); S.log.push(`${n} has unmarked hands`); return good(`Whoever it was has a splinter in their hand. ${n} shows you both palms, unmarked.`); } },
      { b: 'The dog that barked', s: 'It smelled blood on somebody.', do: () => { const i = innocents()[Math.floor(Math.random() * 2)]; clear(i); const two = [0, 1, 2].filter(x => x !== i).map(x => NAMES[x]); S.log.push(`The dog barked at ${two.join(' and ')}`); return good(`It barks at ${two.join(' and ')}. One of them went hunting. It ignores ${NAMES[i]}.`); } } ] },

  { rail: 'Silver test', img: 'market', x: 45, phase: 'Day 3', p: 25, goal: 'Pay someone in silver', title: 'Shake hands with silver',
    does: 'Hand a coin to a neighbour and watch their palm. Silver burns the werewolf.',
    why: 'You accuse people by standing in front of them, not in a voting menu.', pick: silverOpts, repeat: true },

  { rail: 'Forge', img: 'forge', x: 45, phase: 'Day 3', p: 45, goal: 'Forge a silver blade', slot: 0, title: 'Forge the silver',
    does:'Hold the bellows to heat the blade.', why:'Only silver can finish the werewolf.',
    hold:{key:'E',label:'Work the bellows',secs:2,tip:'Hold to finish the silver blade.'},
    done:()=>{S.log.push('Forged a silver blade'); return good('The edge shines white. Take your evidence to the square.');} },

  { rail: 'Accuse', img: 'trial', x: 45, phase: 'Day 4', p: 50, goal: 'Chain the werewolf', title: 'Name the werewolf',
    does: 'Drag one neighbour to the silver stake. Check your notes first.',
    why: 'If you’re wrong, an innocent dies and the werewolf grows stronger.',
    pick: () => NAMES.map((n, i) => ({ b: `${n} the ${JOBS[i]}`, s: S.cleared.has(i) ? 'Your evidence clears them.' : S.known ? 'Everything points here.' : 'Still a suspect.', do: () => {
      if (i === S.wolf) { S.log.push(`Chained ${n}, correctly`); return good(`${n} touches the stake and screams. The chains snap.`); }
      S.wrong = true; S.log.push(`Chained ${n}, who was innocent`); return bad(`${n} was innocent. Behind you, ${wolfName()} starts to laugh,.`); } })) },

  { rail:'Night', img:'run', phase:'Night 4', p:78, title:'Defend the homestead', goal:'Both wolves are hunting',
    pick:[{b:'Hold the gate',s:'Buy time until sunrise.',do:()=>night(true)},
          {b:'Fight back',s:'Take your silver blade outside.',do:()=>night(false)}] }
];
function trade(choice) {
  S.gold = S.plot.pay - (choice || 12);
  S.guard = choice === 18;
  S.food = choice === 12;
  S.coins = choice ? 2 : 3;
  const result = S.guard ? 'A guard will cover your retreat.' : S.food ? 'Supper will restore up to 20 health.' : 'You now have three silver coins.';
  S.log.push(result);
  return good(result+' '+S.gold+' gold left. Anya is waiting at the market.');
}
function wed(t) { if(S.food) { S.hp=Math.min(100,S.hp+20); t+=' After supper you have '+S.hp+' HP.'; } S.fam = 'Anya'; S.post = 'house'; S.log.push('Married Anya'); return good(`Anya says yes. ${t}`); }
function silverOpts() {
  const o = NAMES.map((n, i) => ({ b: `Pay ${n}`, s: S.cleared.has(i) ? 'Already cleared.' : `The ${JOBS[i]}`, off: !S.coins || S.cleared.has(i), do: () => {
    S.coins--;
    if (i === S.wolf) { innocents().forEach(clear); S.known = true; S.log.push(`Silver burned ${n}`); return { t: `${n}’s palm hisses and smokes. They pull the sleeve down and hope you didn’t see.`, k: 'good', img: 'burn', stop: true }; }
    clear(i); S.log.push(`Silver didn’t burn ${n}`); return good(`${n} pockets the coin. No smoke, no flinch.`); } }));
  o.push({ b: 'Keep your silver', s: S.coins ? `${S.coins} left` : 'You have none left.', do: () => ({ t: 'You’ve seen enough. On to the forge.', stop: true }) });
  return o;
}
function night(siege) {
  const field=$('#field');
  field.querySelectorAll('.modes button')[Number(siege)].click();
  field.querySelectorAll('.specs button')[role==='wolf'?5:1].click();
  const focusField=()=>field.scrollIntoView({block:'center'});
  if(document.fullscreenElement)document.exitFullscreen().then(focusField);
  else focusField();
  return {end:'Nightfall',t:role==='wolf'?'You turn as the sun sets.':'The wolves are back.'};
}

/* ---------- the match, as the werewolf ---------- */
const WOLF = [
  { rail: 'Sabotage', img: 'forge', x: 45, phase: 'Day 2', p: 12, goal: 'Slow the silver', title: 'Help at the forge, badly',
    does: 'The settlers are making silver. You swing the hammer too, and you can miss on purpose.',
    why: 'Honest players miss as well, so every mistake is arguable.',
    pick: [
      { b: 'Strike true', s: 'Earn trust. Silver comes sooner.', do: () => { sus(-10); S.extra++; return { t: 'Dragan claps you on the back. The settlers have silver a day early.' }; } },
      { b: 'Miss once', s: 'One bad strike. It happens.', do: () => { sus(12); S.log.push('Sabotaged the forge once'); return good('CLANG. Smoke rises over the valley. “Sorry, slipped.” Dragan frowns and starts again.'); } },
      { b: 'Wreck the batch', s: 'No silver today, and everyone wonders why.', do: () => { sus(32); S.weak = true; S.log.push('Ruined a whole batch of silver'); return bad('The anvil cracks. There’ll be little silver tonight, but Dragan won’t forget who was swinging.'); } } ] },

  { rail: 'Feed', img: 'siphon', x: 50, phase: 'Day 2', p: 50, goal: 'Drink from the Stag', slot: 3, title: 'Two seconds with the body',
    does: 'Hold to drink. Let go when he turns to look.', why: 'Night kills build strength slowly. Two quiet seconds on a slain boss jump you ahead.',
    hold: { key: 'X', label: 'Hold to drink', secs: 2, gaze: true, tip: 'Drinking while he watches raises suspicion.' },
    done: () => { S.alpha = 1; S.log.push('Drank the Stag’s blood'); return good('The blood takes hold. You can leap any fence in the valley now.'); } },

  { rail: 'Ambush', img: 'bell', x: 45, phase: 'Dusk', p: 62, goal: 'Pick one night play', title: 'Set a trap at dusk',
    does: 'Everyone rushes for their gates. Choose one disruption before slipping into the trees.',
    why: 'Every trick buys an opening tonight and leaves a clue the village can argue over at dawn.',
    pick: [
      { b: 'Poison the watchdog', s: 'Silent raid tonight, but its body is found at dawn.', do: () => { S.wide = true; sus(8); S.log.push('Poisoned a watchdog'); return good('The dog collapses silently. Your prey gets no warning, though someone will find it at sunrise.'); } },
      { b: 'Fire a false red flare', s: 'Draw a brave neighbour out into the fog.', do: () => { S.blood += 20; sus(10); S.log.push('Fired a false red flare'); return good('A red flare climbs in the west. A neighbour unlocks their gate to help and walks straight into you.'); } },
      { b: 'Ambush the Cold Creek trail', s: 'Running water covers your heartbeat.', do: () => { S.blood += 15; sus(-6); S.log.push('Ambushed a late log-hauler at the creek'); return good('A settler carrying two shouldered logs drops them in panic. No weapon drawn, clean ambush.'); } } ] },

  { rail: 'Stalk', img: 'run', x: 60, phase: 'Night 2', p: 74, goal: 'Follow the runner', beat: 1, title: 'Hunt a runner',
    does: 'Sprinting leaves glowing marks only you can see. They can hear your heartbeat at 24 metres.', why: 'Both sides get information, and both can use it to bluff.',
    pick: [
      { b: 'Follow the marks', s: 'Quick and direct. They hear you coming.', do: () => { hurt(10); S.blood += 20; return { t: 'You close fast. A bolt from a tower clips your shoulder.' }; } },
      { b: 'Cut along the creek', s: 'Running water hides your heartbeat.', do: () => { S.wide = true; S.log.push('Used the creek to hide the heartbeat'); return good('The water drowns you out. They stop running, sure they lost you.'); } } ] },

  { rail: 'Pounce', img: 'bell-floor', x: 62, phase: 'Night 2', p: 84, goal: 'Catch the runner', slot: 1, beat: 1, title: 'Ambush the runner',
    does: 'Avoid the sword arc and close the gap.', why: 'Vaults and barricades give a good runner a real chance.',
    combat:'runner', boss:'The runner', hits:()=>S.wide?4:6,
    done: () => { S.blood += 50; S.log.push('Dragged a settler to the totem'); return good('You drag them to the totem. The beacon lights up the valley, so don’t stay.'); } },

  { rail: 'Wash', img: 'creek', x: 45, phase: 'Dawn', p: 98, goal: 'Clean your boots', title: 'Wash before sunrise',
    does: 'Press again and again to scrub the blood off before the light comes.', why: 'Everyone knows this is the only creek, so someone may be waiting.',
    mash: { key: 'Space', label: 'Scrub', secs: 6 },
    done: v => { sus((100 - v) * .4 - 5); if (v >= 100) { S.log.push('Washed off all the blood'); return good('Clean. You walk back up the path like someone fetching water.'); } S.log.push('Left blood on your boots'); return bad('The sun comes up on red snow. Somebody will notice those boots.'); } },

  { rail: 'Silver', img: 'burn', x: 55, phase: 'Day 3', p: 25, goal: 'Someone offers silver', title: 'The trader holds out silver',
    does: 'Take it bare-handed and it burns. Refuse and people ask why.', why: 'Even the escape is a tell. Gloves work once, then they’re ruined.',
    pick: [
      { b: 'Put on leather gloves', s: 'No smoke, but who wears gloves to trade?', do: () => { sus(8); S.log.push('Wore gloves to handle silver'); return good('You take it and smile. The leather is scorched through, so that won’t work again.'); } },
      { b: 'Take it and don’t flinch', s: 'It will hurt. He may not look down.', do: () => { hurt(15); sus(Math.random() < .5 ? 5 : 30); return bad('Your palm smokes. You laugh loudly and hope he was looking at your face.'); } },
      { b: 'Refuse the trade', s: 'Say the price is robbery.', do: () => { sus(18); S.log.push('Refused silver in public'); return { t: 'He shrugs and puts it away. Two people behind you exchange a look.' }; } } ] },

  { rail: 'Trial', img: 'trial', x: 45, phase: 'Day 4', p: 50, goal: 'Survive the trial', title: 'The town wants a name', does: 'What you did all week decides who gets chained.',
    why: 'A good liar can end the trial holding the chain.',
    pick: () => S.susp >= 50 ? [
      { b: 'Break the chains', s: 'They’ve chosen you. Show them they’re right.', do: () => { hurt(25); S.log.push('Was chained and broke free'); return bad('The silver burns to the bone, but the chains snap. No more pretending.'); } },
      { b: 'Beg for one more night', s: 'It has worked before.', do: () => { if (Math.random() < .4) { S.log.push('Talked your way off the stake'); return good('A long silence, then someone unlocks you. They’ll regret it within the hour.'); } hurt(35); return bad('Nobody believes you. You tear loose with the stake’s mark on your chest.'); } }
    ] : [
      { b: 'Accuse the mason', s: 'He was out late, picking night herbs.', do: () => { S.extra--; S.log.push('Got the mason executed'); return good('The crowd turns on Ilya. One fewer axe to face tonight.'); } },
      { b: 'Say nothing', s: 'Let them argue until dark.', do: () => { S.log.push('Stayed quiet at the trial'); return { t: 'They shout until sunset and chain nobody. You help carry the benches home.' }; } } ] },

  {rail:'Night',img:'run',phase:'Night 4',p:78,title:'Both wolves turn',goal:'Choose a target',
    pick:[{b:'Ram the gate',s:'Break through before dawn.',do:()=>night(true)},
          {b:'Hunt a settler',s:'Catch someone away from home.',do:()=>night(false)}] }
];
const steps = () => role === 'wolf' ? WOLF : SETTLER;
const val = v => typeof v === 'function' ? v() : v;

/* ---------- HUD ---------- */
const SLOTS = [['axe', 'LMB'], ['shield', 'RMB'], ['dodge', 'Space'], ['bow', 'Q'], ['lantern', 'F'], ['flare', 'R']];
const POST = { gate: 'at the gate', tower: 'in the tower', house: 'at home' }, POSTI = { gate: 'gate', tower: 'tower', house: 'house' };
function hudHTML(h) {
  const wolf = h.wolf;
  const skills = h.combat ? [[wolf?'rend':'blade','Auto'],['dash','Space']] : wolf ? [['paw','LMB'],['dodge','Space'],['eye','F'],['heart','X']] : SLOTS;
  const bossHP = Math.round(h.bossHp ?? 100);
  const orb = (label,value,level,style) => `<div class="globe ${style}" style="--empty:${100-Math.min(100,level)}%" aria-label="${value} ${label}"><strong>${value}</strong><small>${label}</small></div>`;
  return `<div class="phase">${icon('moon')}${h.phase}<div class="track"><i style="left:${h.p}%"></i></div></div>
  ${h.goal ? `<div class="goal"><div><small>${h.step || (wolf?'Werewolf':'Settler')}</small>${h.goal}</div></div>` : ''}
  ${h.boss && bossHP>0 ? `<div class="boss">${h.boss} · ${bossHP}%<div class="enemy"><i style="width:${bossHP}%"></i></div></div>` : ''}
  <div class="belt">
   ${orb('HP',h.hp,h.hp,'health')}
   <div class="kit">
    <div class="status">${wolf ? `Suspicion · ${h.susp}%` : h.fam ? `${icon(POSTI[h.post])}${h.fam} · ${h.alarm?'Under attack':POST[h.post]}` : h.plot ? h.plot.name : ''}</div>
    <div class="keys">${skills.map(([id,k],n)=>`<div class="ability${n===h.slot?' lit':''}">${icon(id)}<kbd>${k}</kbd></div>`).join('')}</div>
   </div>
   ${wolf ? orb('Blood',h.blood,h.blood,'blood') : orb('Silver',h.coins,100,'silver')}
  </div>`;
}
function drawHud(bossHp) {
  const s = steps()[at];
  $('#hudroot').innerHTML = hudHTML({ ...s, ...S, step:`${role==='wolf'?'Wolf':'Settler'} · ${at+1}/${steps().length}`,
    goal:s.logs ? `Build the gate · ${S.plot.logs} logs` : s.rail==='Trade' ? `${S.plot.job} · +${S.plot.pay} gold` : s.goal, wolf: role === 'wolf', boss: val(s.boss), bossHp, slot: s.pick ? undefined : s.slot });
  notes();
}

/* ---------- screens ---------- */
const TOP = { stag: 0, showdown: 4, build: 22, market: 35, bell: 12, window: 45 }; // vertical focus for the squarer paintings
function setImg(name, x) {
  const bg = $('#bg'), src = scene(name);
  bg.style.objectPosition = `${x ?? 50}% ${TOP[name] ?? 50}%`;
  if (!bg.src.endsWith(src)) { bg.style.opacity = .15; bg.onload = () => { bg.style.opacity = 1; }; bg.src = src; }
}
function intro() {
  leaveFight();
  role = null; run++; press = release = null; reset();
  stage.classList.remove('beating','planning'); stage.classList.add('opening'); setImg('valley', 78);
  $('#bg').alt = 'A hunter and his dog overlook a village beneath the blood moon';
  $('#hudroot').innerHTML = '';
  panel.innerHTML = `<div class="title">
    <div class="kicker">Interactive mockup</div>
    <h1>Bloodmoon<br><span>Homestead</span></h1>
    <p>Raise a family. Guard your gate. Two of your neighbours hunt on four legs.</p>
    <div class="opts">
      <button class="opt" id="as-settler">${icon('settler')}<b>Play as a settler</b>${SETTLER.length} steps &middot; 3 min</button>
      <button class="opt red" id="as-wolf">${icon('wolf')}<b>Play as a wolf</b>${WOLF.length} steps &middot; 2 min</button>
    </div></div>`;
  $('#as-settler').onclick = () => begin('settler'); $('#as-wolf').onclick = () => begin('wolf');
  under.innerHTML = '<div class="prologue">4 settlers <span>&#9670;</span> 2 hidden wolves <span>&#9670;</span> <a href="#hunting">Play the siege</a></div>';
}
function begin(r) { stage.classList.remove('opening'); role = r; reset(); go(0); }

function go(i) {
  leaveFight();
  at = i; run++; press = release = null;
  const s = steps()[i];
  if (role === 'settler' && i > 3 && !S.fam) { S.fam = 'Anya'; S.post = 'house'; } // jumped ahead on the step bar
  stage.classList.toggle('planning',!!s.plot);
  if (!s.plot) {
    setImg(s.img, s.x);
    $('#bg').alt = s.title;
  }
  stage.classList.toggle('beating', !!s.beat);
  under.innerHTML = `<ol class="rail">${steps().map((q, n) => `<li class="${n < i ? 'done' : n === i ? 'now' : ''}"><button type="button" data-n="${n}" aria-label="Step ${n + 1}: ${q.rail}"${n === i ? ' aria-current="step"' : ''}>${q.rail}</button></li>`).join('')}</ol>
    <div class="cap concise"><div><small class="chapter">${role === 'wolf' ? 'Werewolf' : 'Settler'} &middot; Step ${i+1} of ${steps().length}</small><h2>${s.title}</h2><button class="restart" type="button">Switch sides</button></div><div class="notes" id="notes"></div></div>`;
  under.querySelectorAll('[data-n]').forEach(b => b.onclick = () => go(+b.dataset.n));
  $('.restart', under).onclick = intro;
  const rail = $('.rail',under);
  const current = $('.now',rail);
  rail.scrollLeft = current.offsetLeft - rail.offsetLeft - (rail.clientWidth - current.offsetWidth)/2;
  if (s.plot) {
    $('#hudroot').innerHTML = '';
    panel.innerHTML = '<div class="valley"></div>';
    plotPicker($('.valley',panel),true);
  } else { drawHud(100); interact(); }
  if (scrollY > 8) scrollTo({ top: 0 }); // keep the whole scene in view
}
function notes() {
  const n = $('#notes'); if (!n) return;
  n.innerHTML = role === 'wolf'
    ? `<p><b>What they know</b><br>${S.susp >= 50 ? 'Too much. The town is ready to chain you.' : S.susp >= 28 ? 'People are starting to talk.' : 'Nothing yet.'}</p>`
    : `<p><b>Your notes: who is it?</b><br>${NAMES.map((x, i) => S.cleared.has(i) ? `<span><s>${x}</s> cleared</span>` : `<span${S.known ? ' class="sure"' : ''}>${x}${S.known ? ', surely' : '?'}</span>`).join('')}</p>`;
}
function interact() {
  const s = steps()[at];
  if (s.logs) return logBuild(s);
  if (s.pick) return pick(s);
  if (s.combat) return fight(s);
  if (s.hold) return hold(s);
  mash(s);
}
function logBuild(s) {
  const need = S.plot.logs;
  let placed = 0, hands = 2;
  function render(msg) {
    panel.innerHTML = `<div class="act logact">
      <div class="logghost" aria-label="Blueprint progress: ${placed} of ${need} logs">
        ${Array.from({ length: need }, (_, i) => `<i class="${i < placed ? 'in' : ''}">${i < placed ? '✓' : i + 1}</i>`).join('')}
      </div>
      <div>
        ${button(s.logs.key, hands ? `Place log · ${placed}/${need}` : `Collect logs`)}
        <small>${msg || s.logs.tip}</small>
      </div>
    </div>`;
    wire(() => {
      if (!hands) {
        hands = Math.min(2, need - placed);
        render('Hands full. Place the next log.');
        return;
      }
      hands--; placed++; shake();
      if (placed >= need) return say(s.done());
      render(hands ? `Log ${placed}/${need} fitted into the gate.` : `Log ${placed}/${need} locked. Collect the next pair of felled logs.`);
    });
  }
  render();
}
function say(r) {
  press = release = null; run++;
  const s = steps()[at];
  if (r.img) setImg(r.img, 55);
  drawHud(s.combat && s.boss ? 0 : 100);
  if (r.end) {
    $('#hudroot').innerHTML = '';
    panel.innerHTML = `<div class="end"><h3>${r.end}</h3><p>${r.t}</p><div class="opts"><button class="go" id="again">Play as ${role === 'wolf' ? 'a settler' : 'a wolf'}</button><button class="go" id="same">Play this side again</button></div></div>`;
    $('#again').onclick = () => begin(role === 'wolf' ? 'settler' : 'wolf'); $('#same').onclick = () => begin(role); return;
  }
  const next = r.next ? steps().findIndex(q=>q.rail===r.next) : Math.min(at+1,steps().length-1);
  $('.lit',stage)?.classList.remove('lit');
  $('#hudroot .goal')?.remove();
  const stay = s.repeat && !r.stop && S.coins > 0;
  panel.innerHTML = `<div class="say ${r.k || ''}"><p>${r.t}</p><button class="go" type="button">${stay ? 'Try another' : 'Next · '+steps()[next].rail}</button></div>`;
  const b = $('.go', panel), mine = run; b.onclick = () => stay ? go(at) : go(next);
  setTimeout(() => { if (run === mine) b.focus({ preventScroll: true }); }, 450); // delay so a mashed key can't skip the text
}
function pick(s) {
  const list = val(s.pick);
  const o = `<div class="opts">${list.map((q, n) => `<button class="opt" type="button" data-o="${n}"${q.off ? ' disabled' : ''}><b>${n+1}. ${q.b}</b>${q.s}</button>`).join('')}</div>`;
  panel.innerHTML = s.paper ? `<div class="paper"><h3>${s.paper}</h3>${o}</div>` : o;
  panel.querySelectorAll('[data-o]').forEach(b => b.onclick = () => say(list[+b.dataset.o].do()));
}
const button = (key, label) => `<button class="press" type="button"><i></i><span><kbd>${key}</kbd>${label}</span></button>`;
function wire(down, up = () => {}) {
  const b = $('.press', panel); press = down; release = up;
  b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} down(); };
  b.onpointerup = b.onpointercancel = () => up();
  const active = $('.lit',stage);
  if (active) {
    active.onpointerdown = e => { e.preventDefault(); active.setPointerCapture(e.pointerId); down(); };
    active.onpointerup = active.onpointercancel = up;
  }
  b.oncontextmenu = e => e.preventDefault();
}
function loop(fn) { const mine = run; let t0 = performance.now(); requestAnimationFrame(function f(t) { if (run !== mine) return; const dt = Math.min(.05, (t - t0) / 1000); t0 = t; fn(Math.max(0, dt)); requestAnimationFrame(f); }); }

function hold(s) {
  const h = s.hold; let v = 0, on = false, look = false, t = 1.1, seen = 0;
  panel.innerHTML = `<div class="act">${h.gaze ? `<div class="gaze">${icon('eye')}<span></span></div>` : ''}<div>${button(h.key, h.label)}<small>${h.tip}</small></div></div>`;
  const fill = $('.press i', panel), g = $('.gaze', panel);
  const eye = () => { if (g) { g.classList.toggle('on', look); $('span:last-child', g).textContent = look ? 'He’s looking' : 'Looking away'; } }; eye();
  loop(dt => {
    if (g && (t -= dt) < 0) { look = !look; t = .8 + Math.random() * .8; eye(); }
    if (on) { v += dt / h.secs; if (look) { seen += dt; if (seen > .12) { sus(7); seen = 0; $('#hudroot .status').textContent = 'Suspicion · '+S.susp+'%'; notes(); } } } else v = Math.max(0, v - dt * (g ? 0 : .5));
    fill.style.width = Math.min(100, v * 100) + '%';
    if (v >= 1) say(s.done());
  });
  wire(() => { on = true; }, () => { on = false; });
}
function mash(s) {
  let v = 0, t = s.mash.secs, started = false;
  panel.innerHTML = `<div class="act"><div>${button(s.mash.key, s.mash.label)}<small id="tip">Tap repeatedly to wash before sunrise.</small></div></div>`;
  const fill = $('.press i', panel);
  loop(dt => { if (!started) return; t -= dt; $('#tip').textContent = `Sunrise in ${Math.max(0, t).toFixed(1)} seconds`; if (t <= 0 || v >= 100) say(s.done(Math.min(100, v))); });
  wire(() => { started = true; v += 6; fill.style.width = Math.min(100, v) + '%'; });
}

/* ---------- mouse buttons and keyboard ---------- */
stage.addEventListener('contextmenu', e => e.preventDefault());
stage.addEventListener('pointerdown', e => {

  if (!press || e.target.closest('.belt') || e.pointerType !== 'mouse' || e.target.closest('button')) return;
  if (keyFor(steps()[at]) === (e.button === 2 ? 'RMB' : e.button === 0 ? 'LMB' : '')) press();
});
let down = false;
const keyFor = s => (s.logs || s.hold || s.mash)?.key;
const onscreen = () => { const r = stage.getBoundingClientRect(); return r.bottom > 120 && r.top < innerHeight - 120; };
addEventListener('keydown', e => {
  if (stage.classList.contains('combat') || !role || e.ctrlKey || e.metaKey || e.altKey || !onscreen()) return;
  const n = +e.key; if (n) { const b = panel.querySelector(`[data-o="${n - 1}"]:not(:disabled)`); if (b) b.click(); return; }
  if (!press) { if (e.key === ' ' && !document.activeElement?.matches('a,button')) e.preventDefault(); return; } // a mashed Space shouldn't scroll
  const k = keyFor(steps()[at]), f = document.activeElement;
  if (f?.matches?.('a,button') && !panel.contains(f) && e.key === ' ') f.blur(); // step bar keeps focus after a click
  if (e.key.toLowerCase() === (k.length > 1 ? ' ' : k.toLowerCase()) || ((e.key === 'Enter' || e.key === ' ') && panel.contains(f))) { e.preventDefault(); if (!down && !e.repeat) { down = true; press(); } }
});
addEventListener('keyup', e => { if (down) { down = false; e.preventDefault(); release?.(); } });
addEventListener('blur', () => { down = false; release?.(); });

const fs = $('#fs');
if (!stage.requestFullscreen) fs.hidden = true;
fs.onclick = () => { document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen(); fs.blur(); };
document.addEventListener('fullscreenchange', () => { fs.textContent = document.fullscreenElement ? 'Exit' : 'Full screen'; });

/* ---------- snow ---------- */
if (!calm) {
  const c = $('#snow'), x = c.getContext('2d'); let vis = true;
  const f = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: .8 + Math.random() * 2.2 }));
  const fit = () => { c.width = c.clientWidth; c.height = c.clientHeight; }; const ro = new ResizeObserver(fit); ro.observe(c);
  const io = new IntersectionObserver(e => { vis = e[0].isIntersecting; }); io.observe(c);
  requestAnimationFrame(function d(t) {
    if (vis && role !== undefined) {
      x.clearRect(0, 0, c.width, c.height);
      if (!role || steps()[at].img !== 'forge') { x.fillStyle = '#ffffffb8'; for (const p of f) { p.y += p.r * .0009; p.x += Math.sin(t / 1800 + p.r * 9) * .0004; if (p.y > 1) { p.y = 0; p.x = Math.random(); } x.beginPath(); x.arc(p.x * c.width, p.y * c.height, p.r, 0, 7); x.fill(); } }
    }
    requestAnimationFrame(d);
  });
}

/* ---------- HUD section ---------- */
const base = { hp: 100, coins: 2, fam: 'Anya', post: 'house', goal: '' };
const MOMENTS = [
  { n: 'Working by day', img: 'camera-slavic', x: 50, h: { ...base, phase: 'Day 2', p: 30, goal: 'Raise the wall' } },
  { n: 'Boss fight', img: 'woods-floor', x: 62, h: { ...base, phase: 'Day 2', p: 45, hp: 74, boss: 'The Briar Stag', bossHp: 38, combat:'stag' } },
  { n: 'Chased at night', img: 'run', x: 58, h: { ...base, phase: 'Night 2', p: 80, hp: 58, beat: 1, post: 'gate', alarm: 1, slot: 2 } },
  { n: 'Being the werewolf', img: 'bell-floor', x: 50, h: { phase: 'Night 2', p: 74, hp: 100, wolf: 1, blood: 40, susp: 34, combat:'guard', boss:'Bell guardian',bossHp:65 } }
];
function moment(i) {
  const m = MOMENTS[i];
  $('#hudtabs').innerHTML = MOMENTS.map((q, n) => `<button type="button" aria-pressed="${n === i}">${q.n}</button>`).join('');
  [...$('#hudtabs').children].forEach((b, n) => b.onclick = () => { moment(n); $('#hudtabs').children[n].focus(); });
  const bg = $('#demobg'); bg.src = scene(m.img); bg.alt = m.n; bg.style.objectPosition = `${m.x}% ${TOP[m.img] ?? 50}%`;
  $('#demo').querySelector('.sample')?.remove();
  if(m.h.combat) {
    const wolf = m.h.wolf;
    $('#demohud').insertAdjacentHTML('beforebegin',`<div class="sample"><i class="${wolf?'cone':''}"></i>
      <img src="assets/ink/${wolf?'guard':'stag-unit'}.png" alt="">
      <img src="assets/ink/${wolf?'wolf-back':'hunter-unit'}.png" alt=""></div>`);
  }
  $('#demohud').innerHTML = hudHTML(m.h); $('#demo').classList.toggle('beating', !!m.h.beat);
}

/* ---------- valley map ---------- */
// These are proposed opening values, measured from the neutral market.
const plots = [
  ['Pike Point',15,18,4,38,'Net lake trout',12,'One neck of land. Bar the causeway and shoot along it.','No back exit. A wolf on the bridge can cut off every delivery.'],
  ['Slate Hollow',50,13,4,30,'Haul iron ore',14,'The cliffs funnel every approach through a short south gate.','Axes and ore carts echo down the ravine. Buy timber in town.'],
  ['Foxwood',83,17,6,41,'Sell winter pelts',18,'Pines supply logs and hide traps on both trails.','Clear a firing lane first. The same trees conceal a stalking wolf.'],
  ['Cold Bend',18,48,5,22,'Set river traps',13,'The river guards the west side. Face the gate east along the road.','Water masks the heartbeat. Post a watchdog on the south bank.'],
  ['Sunfield',81,48,8,19,'Harvest wheat',24,'Plenty of room for crops and an unobstructed view from a central tower.','Three open approaches. Fence the barn before extending the fields.'],
  ['Timber Rest',17,79,5,36,'Cut pine boards',15,'A deep stand of timber supplies cheap repairs. Block the north fork first.','A second trail skirts the trees. Keep a barricade behind the gate.'],
  ['Reed Island',49,82,6,28,'Gather marsh herbs',20,'Mud slows pursuit. Cover the raised path with a crossbow.','Fog hides the shallow ford. Leave a trap on the east bank.'],
  ['High Shelf',84,77,5,43,'Deliver cut stone',16,'The western ramp gives a tower a clear downhill shot.','A long cart trip leaves the quarry exposed. Send an escort before dusk.']
].map(([name,x,y,logs,seconds,job,pay,defence,risk]) => ({name,x,y,logs,seconds,job,pay,defence,risk}));
let selectedPlot = 0;
const landmarks = [
  ['Market',50,48,'Trade hub','Sell your first shipment here. Buy food or silver for 12 gold, or hire a guard for 18.','All eight roads converge here. Watch who leaves at dusk.'],
  ['Briar Stag',8,64,'Western hunt','Take the trail between Timber Rest and Cold Bend for antler tools and heartwood.','Sidestep the charge. Watch for a siphon after the kill.'],
  ['Bog Matriarch',62,88,'Southern hunt','Cross the shallows east of Reed Island for witchfire and tower kits.','Mud slows movement. Keep the dry causeway open.'],
  ['Cathedral',94,30,'Eastern hunt','Take the high road above Sunfield. The Patriarch guards silver and wolfsbane.','Break line of sight behind the ruined walls.'],
  ['Creek',15,33,'Fishing','Fish between Pike Point and Cold Bend. The market pays for trout and river catches.','Running water covers the sound of an approaching wolf.'],
  ['Quarry',64,12,'Mining','Use the pass above Slate Hollow to gather ore for the smith.','A full cart is noisy. The forest road offers cover.']
];
function plotPicker(root,claim) {
  root.innerHTML = `<div class="map" aria-label="Choose a clearing">
    ${plots.map((p,i)=>`<button type="button" aria-label="${p.name}" title="${p.name}" style="left:${p.x}%;top:${p.y}%">${i+1}</button>`).join('')}
    ${landmarks.map(([name,x,y],i)=>`<button class="site site-${i}" type="button" style="left:${x}%;top:${y}%" title="${name}" aria-label="${name}">${i===0?'Market':icon(i===4?'coin':i===5?'axe':'paw')}</button>`).join('')}</div>
    <div class="zone" aria-live="polite"></div>`;
  const pins = [...root.querySelectorAll('.map button:not(.site)')];
  const map = $('.map',root);
  const roads = ['24 23 35 36','49 24 47 35','70 28 63 34','29 49 38 51','70 49 62 51','27 66 36 60','50 70 50 61','71 68 61 60'];
  const paths = plots.map((p,i)=>`M${p.x} ${p.y} L${roads[i]} 50 48`);
  map.insertAdjacentHTML('afterbegin',`<svg class="route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <path stroke="#fde0a1" opacity=".67" stroke-width=".52" stroke-dasharray="1 1" d="${paths.join(' ')} M15 18L15 33 18 48 8 64 17 79 M50 13L64 12 83 17 94 30 81 48 84 77 M49 82L62 88 71 68"/>
    <g><path stroke="#30210f" stroke-width="1.3"/><path stroke="#ffd879" stroke-width=".65" stroke-dasharray="1.4 1"/></g></svg>`);
  const sites = [...map.querySelectorAll('.site')];
  sites.forEach((button,i)=>button.onclick=()=>{
    const [name,,,kind,job,risk]=landmarks[i];
    sites.forEach(b=>b.setAttribute('aria-pressed',b===button));
    $('.zone',root).innerHTML=`<small>${kind}</small><h3>${name}</h3><p>${job}</p><p><strong>Risk</strong> · ${risk}</p><button class="go">Back to ${plots[selectedPlot].name}</button>`;
    $('.go',root).onclick=()=>select(selectedPlot);
  });
  function select(i) {
    sites.forEach(b=>b.setAttribute('aria-pressed','false'));
    selectedPlot = i;
    map.querySelectorAll('g path').forEach(path=>path.setAttribute('d',paths[i]));
    const p = plots[i];
    pins.forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
    $('.zone',root).innerHTML = `<small>Vacant site ${i+1} / 8</small><h3>${p.name}</h3>
       <b>${p.logs} logs · ${p.seconds}s to market</b>
       <p class="pay">${p.job} · ${p.pay} gold</p>
       <p>${p.defence}</p><p><strong>Risk</strong> · ${p.risk}</p>
       <button class="go" type="button">${claim?'Claim':'Start at'} ${p.name}</button>`;
    $('.go',root).onclick = () => {
      if (!claim) { begin('settler'); $('#panel .go').click(); stage.scrollIntoView(); return; }
      S.plot = p;
      S.log.push('Claimed '+p.name);
      plotPicker($('#valley .valley'),false);
      go(1);
    };
  }
  pins.forEach((b,i)=>b.onclick=()=>select(i));
  select(selectedPlot);
}

/* ---------- bosses (3 optional hunts) ---------- */
$('#bosslist').innerHTML = [
  ['stag','Briar Stag','Antler pickaxes for double mining speed. Wolves can siphon fence-leaping from the body.'],
  ['hag','Bog Matriarch','Witchfire lanterns that pierce fog and blind wolves. Wolves can siphon heartbeat tracking.'],
  ['patriarch','Bloodmoon Patriarch','Wolfsbane oil and refined silver hoards. Wolves can siphon full Alpha strength.']
].map(([img,name,loot])=>`<article><img loading="lazy" src="assets/play/boss-${img}.jpg" alt="${name}"><h3>${name}</h3><p>${loot}</p></article>`).join('');

moment(0); plotPicker($('#valley .valley'),false); intro();

/* Keep the original board links usable even without scripting. */
const boardView = $('.board-view');
const boards = document.querySelectorAll('.boards a');
boards.forEach((link, index) => {
  const image = new Image();
  image.alt = '';
  image.src = link.href;
  image.loading = 'lazy';
  link.prepend(image);
  if (!index) link.setAttribute('aria-current', 'true');
  link.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    boards.forEach(item => item.removeAttribute('aria-current'));
    link.setAttribute('aria-current', 'true');
    boardView.href = link.href;
    const preview = $('img', boardView);
    preview.alt = link.textContent;
    preview.src = link.href;
  };
});

function choices(root, labels, select) {
  const buttons = labels.map((label,i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.onclick = () => {
      buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
      select(i);
    };
    root.append(button);
    return button;
  });
  buttons[0].click();
}

const views = [
  ['Slavic folklore','slavic','Raise the palisade','Snowy lane between a sawpit and a carved timber house'],
  ['Uraya cavern','uraya','Collect flour','Watermill beneath giant pink trees in a luminous cavern'],
  ['Transylvania','transylvania','Visit the market','Lanterns around a cobbled square beneath a distant castle'],
  ['Witcher grit','witcher','Deliver the ore','Mine carts and an open forge beside a muddy road'],
  ['Valheim baseline','valheim','Gather wheat','Sheep, barley and a thatched longhouse beside the fjord']
];
choices($('#views'), views.map(v => v[0]), i => {
  const [,key,goal,alt] = views[i];
  $('#vista').src = `assets/ink/camera-${key}.jpg`;
  $('#vista').alt = alt;
  $('#vista-hud').innerHTML = hudHTML({...base,goal,phase:i===2 || i===3 ? 'Dusk' : 'Day 1',p:[12,36,65,60,28][i]});
});
$('#show-hud').onchange = e => { $('#vista-hud').hidden = !e.target.checked; };

const buildings = [
  ['Farmhouse','Seed and labour','Wheat for the mill or the Stag altar'],
  ['Creek mill','Wheat','Flour for travel bread and malt for brewing'],
  ['Brewery','Malt and marsh herbs','Healing brews for the quarry crew'],
  ['Sheep barn','Feed and pasture','Meat for feasts and wool for trade'],
  ['Sawmill','Logs from the woods','Planks for gates and towers'],
  ['Masonry yard','Quarry stone','Cut blocks for walls and tower foundations'],
  ['Watchtower','Blocks, planks and a crossbow','Cover for carts returning after dusk'],
  ['Gatehouse','Planks and forged hinges','A barred entrance to protect the stockpile'],
  ['Deep mine','Pickaxe and cart','Iron and silver ore for the smelter'],
  ['Smelter','Ore and charcoal','Ingots for the smith or a silver handshake'],
  ['Forge','Ingots and timber','Hinges, bolts and blades. Add wolfsbane for True Silver'],
  ['Market','Surplus goods','Trade for supplies your workshop cannot make']
];
const trades = [
  ['Farm & brewery',[0,3,1,2,11],'Keep wheat for the Stag altar or sell a batch of brews to the miners for iron hinges.'],
  ['Timber & masonry',[4,5,7,6,11],'Trade a tower kit for a crossbow. Leave an apprentice on watch while you escort the ore cart.'],
  ['Mine & forge',[8,9,10,11],'Pay the farmers in hinges for the next expedition. Save one silver ingot to test a suspect at the market.']
];
choices($('#trades'), trades.map(t => t[0]), i => {
  const [,ids,decision] = trades[i];
  $('#supply').innerHTML = `<ul>${ids.map(id => {
    const [name,input,output] = buildings[id];
    return `<li><div class="building" style="background-position:${id%4*100/3}% ${Math.floor(id/4)*50}%"></div><h3>${name}</h3><p>${output}</p></li>`;
  }).join('')}</ul>`;
});
