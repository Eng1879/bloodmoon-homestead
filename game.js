/* Bloodmoon Homestead: step-by-step playable mockup.
   Each step is data: a scene image, HUD settings, copy, and one interaction
   (pick, ring, hold, mash). To change the walkthrough, edit SETTLER and WOLF. */
const $ = (s, r = document) => r.querySelector(s);
const sprites = 'axe shield dodge bow lantern flare heart coin gate tower house paw eye wolf settler moon'.split(' ');
function icon(name) {
  const i = sprites.indexOf(name);
  return `<span class="ic" aria-hidden="true" style="background-position:${(i%4)*100/3}% ${Math.floor(i/4)*100/3}%"></span>`;
}
const scene = name => `assets/${['build','market','stag','run','hunt','showdown','valley','camera-slavic'].includes(name) ? 'ink' : 'play'}/${name}.jpg`;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const stage = $('#stage'), panel = $('#panel'), under = $('#under');

const NAMES = ['Ilya', 'Radu', 'Vasil'], JOBS = ['mason', 'miller', 'trapper'];
let S, role = null, at = 0, run = 0, press = null, release = null;

function reset() {
  S = { hp: 100, fam: '', post: '', coins: 2, wolf: Math.floor(Math.random() * 3), cleared: new Set(), known: false,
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
  { rail: 'Build', img: 'build', x: 50, phase: 'Day 1', p: 8, goal: 'Drag 6 logs into the wall',
    title: 'Drag logs 1-by-1 (The Forest style)',
    does: 'Fell a pine with physics, shoulder up to 2 logs (hands full—no weapon or lantern!), and slot each log 1-by-1 into the ghost wall blueprint.',
    why: 'Hands-full hauling creates real dusk risk, while fixed plot blueprints keep AI pathing and 2 GB physics rock-solid.',
    logs: { key: 'E', need: 6, tip: 'Click or press E to slot each felled log 1-by-1 into the ghost palisade.' },
    done: () => { S.log.push('Slotted 6 physics logs into the wall'); return good('THUNK—all 6 logs locked. Your palisade stands with a 3-log drop barricade ready at the gate.'); } },

  { rail: 'Marry', img: 'market', x: 60, phase: 'Day 1', p: 38, goal: 'Win over Anya', title: 'Marry a villager',
    does: 'Bring one gift. Your spouse moves in, speeds up your work and can take up arms.',
    why: 'Family is your income and your garrison, so it is also what the werewolf comes for.',
    pick: [
      { b: 'A silver coin', s: 'You have two. Silver is also how you test a neighbour.', do: () => { S.coins--; return wed('One coin left for later.'); } },
      { b: 'Three sheaves of wheat', s: 'You go into tomorrow’s fight hungry.', do: () => { S.hp -= 20; return wed('Supper was thin. You start tomorrow at 80 health.'); } },
      { b: 'Your wolf pelt', s: 'The Stag’s altar wants pelts, so the Stag will be stronger.', do: () => { S.extra = 1; return wed('The Stag will take one more parry.'); } } ] },

  { rail: 'Hunt', img: 'stag', x: 62, phase: 'Day 2', p: 40, goal: 'Parry its charge (Optional Boss)', slot: 1, boss: 'The Briar Stag',
    title: 'Risk an optional boss: the Briar Stag', does: 'Bosses are optional—you can mine quarry iron slowly without them, or parry the Stag for 2× Antler Pickaxes and a loot cache.',
    why: 'Optional relic bosses create real risk-reward choices instead of a forced PvE checklist.',
    ring: { key: 'RMB', label: 'Parry', hits: () => 3 + S.extra, tip: 'Press when the needle is on gold. Space works too.', miss: () => hurt(12) },
    done: m => good(m ? `The Stag falls—2× Antler Pickaxes & heartwood loot! It caught you ${m === 1 ? 'once' : m + ' times'}.` : `${S.extra ? 'Four' : 'Three'} clean parries. You claim 2× Antler Pickaxes without a scratch.`) },

  { rail: 'Watch', img: 'siphon', x: 40, phase: 'Day 2', p: 50, goal: 'The Stag is dead', title: 'Someone stays by the body',
    does: 'Loot, or watch who lingers. The werewolf needs two seconds with the corpse.',
    why: 'The best moment of the day for greed is also the best moment for catching it.',
    pick: [
      { b: 'Watch the figure', s: 'Give up your share of the loot.', do: () => { const n = clearNext(); S.log.push(`Saw a hooded figure while ${n} stood beside you`); return good(`A hooded figure drinks from the antlers. ${n} is standing next to you, so it isn’t ${n}.`); } },
      { b: 'Shout at them', s: 'Stop it now, learn nothing.', do: () => { S.weak = true; S.log.push('Interrupted the siphon'); return good('They bolt before the blood takes hold. The werewolf will be weaker at the end.'); } },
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
    does: 'Time the drop to stun it for 2.5 seconds.', why: 'The farm you built by day is the arena you fight in at night.',
    ring: { key: 'Space', label: 'Drop it', hits: () => 1, tip: 'One good hit is all you need.', miss: () => { S.clean = false; hurt(S.post === 'tower' ? 8 : 15); } },
    done: () => { S.log.push('Stunned the werewolf'); return good(S.clean ? 'A perfect hit. It reels away with a splinter deep in its hand.' : 'It takes a few tries, but the timber lands and the beast staggers off.'); } },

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
    does: 'Strike on gold. A miss rings across the valley and ruins the edge.',
    why: 'Anyone can miss by accident. The werewolf can miss on purpose.',
    ring: { key: 'LMB', label: 'Strike', hits: () => 2, tip: 'Two good strikes finish the blade.', miss: () => { S.dull = true; shake(); } },
    done: () => { S.log.push(S.dull ? 'Forged a dull silver blade' : 'Forged a perfect silver blade'); return S.dull ? bad('The blade is done, but the edge is poor. It’ll take one more hit to kill.') : good('A perfect edge, and nobody in the valley heard you make it.'); } },

  { rail: 'Accuse', img: 'trial', x: 45, phase: 'Day 4', p: 50, goal: 'Chain the werewolf', title: 'Name the werewolf',
    does: 'Drag one neighbour to the silver stake. Check your notes first.',
    why: 'If you’re wrong, an innocent dies and the werewolf grows stronger.',
    pick: () => NAMES.map((n, i) => ({ b: `${n} the ${JOBS[i]}`, s: S.cleared.has(i) ? 'Your evidence clears them.' : S.known ? 'Everything points here.' : 'Still a suspect.', do: () => {
      if (i === S.wolf) { S.log.push(`Chained ${n}, correctly`); return good(`${n} touches the stake and screams. The chains burst as the moon turns red.`); }
      S.wrong = true; S.log.push(`Chained ${n}, who was innocent`); return bad(`${n} was innocent. Behind you, ${wolfName()} starts to laugh, and the moon turns red.`); } })) },

  { rail: 'Bloodmoon', img: 'showdown', x: 50, phase: 'Bloodmoon', p: 97, goal: 'Finish it with silver', slot: 0, beat: 1, final: true, title: 'The Bloodmoon',
    boss: () => `${wolfName()}, the werewolf`, does: 'Strike on gold. Every mistake you made this week is in this fight.',
    why: 'Evidence, gear and family all pay off in one brawl.',
    ring: { key: 'LMB', label: 'Strike', hits: () => 3 + S.wrong + S.dull - S.weak, tip: 'Misses cost you a lot of health.', miss: () => hurt(S.wrong ? 24 : 18) }, done: endSettler }
];
function wed(t) { S.fam = 'Anya'; S.post = 'house'; S.log.push('Married Anya'); return good(`Anya says yes. ${t}`); }
function silverOpts() {
  const o = NAMES.map((n, i) => ({ b: `Pay ${n}`, s: S.cleared.has(i) ? 'Already cleared.' : `The ${JOBS[i]}`, off: !S.coins || S.cleared.has(i), do: () => {
    S.coins--;
    if (i === S.wolf) { innocents().forEach(clear); S.known = true; S.log.push(`Silver burned ${n}`); return { t: `${n}’s palm hisses and smokes. They pull the sleeve down and hope you didn’t see.`, k: 'good', img: 'burn', stop: true }; }
    clear(i); S.log.push(`Silver didn’t burn ${n}`); return good(`${n} pockets the coin. No smoke, no flinch.`); } }));
  o.push({ b: 'Keep your silver', s: S.coins ? `${S.coins} left` : 'You have none left.', do: () => ({ t: 'You’ve seen enough. On to the forge.', stop: true }) });
  return o;
}
function endSettler() {
  const won = S.hp > 0;
  return { end: won ? 'The valley is safe' : 'The valley falls',
    t: won ? (S.wrong ? `${wolfName()} is dead, but so is an innocent neighbour.` : `You found ${wolfName()} and ended it with silver.`) : `${wolfName()} was the werewolf, and there’s nobody left to tell.` };
}

/* ---------- the match, as the werewolf ---------- */
const WOLF = [
  { rail: 'Sabotage', img: 'forge', x: 45, phase: 'Day 2', p: 12, goal: 'Slow the silver', title: 'Help at the forge, badly',
    does: 'The settlers are making silver. You swing the hammer too, and you can miss on purpose.',
    why: 'Honest players miss as well, so every mistake is arguable.',
    pick: [
      { b: 'Strike true', s: 'Earn trust. Silver comes sooner.', do: () => { sus(-10); S.extra++; return { t: 'Dragan claps you on the back. The settlers have silver a day early.' }; } },
      { b: 'Miss once', s: 'One bad strike. It happens.', do: () => { sus(12); S.log.push('Sabotaged the forge once'); return good('CLANG. Smoke rises over the valley. “Sorry, slipped.” Dragan frowns and starts again.'); } },
      { b: 'Wreck the batch', s: 'No silver today, and everyone wonders why.', do: () => { sus(32); S.weak = true; S.log.push('Ruined a whole batch of silver'); return bad('The anvil cracks. There’ll be little silver at the end, but Dragan won’t forget who was swinging.'); } } ] },

  { rail: 'Feed', img: 'siphon', x: 50, phase: 'Day 2', p: 50, goal: 'Drink from the Stag', slot: 3, title: 'Two seconds with the body',
    does: 'Hold to drink. Let go when he turns to look.', why: 'You can evolve slowly through night kills—or risk being seen on an optional boss corpse for an instant mutation spike.',
    hold: { key: 'X', label: 'Hold to drink', secs: 2, gaze: true, tip: 'Drinking while he watches raises suspicion.' },
    done: () => { S.alpha = 1; S.log.push('Drank the Stag’s blood'); return good('The blood takes hold. You can leap any fence in the valley now.'); } },

  { rail: 'Sabotage', img: 'bell', x: 45, phase: 'Dusk', p: 62, goal: 'Pick one night play', title: 'Set the trap at dusk',
    does: 'Everyone runs for their gates. Use one of your three readable sabotage plays before transforming.',
    why: 'MDA cut fiddly gimmicks (like fake chimneys) so every traitor move leaves a tense, visible consequence.',
    pick: [
      { b: 'Poison the watchdog', s: 'Silent raid tonight, but its body is found at dawn.', do: () => { S.wide = true; sus(8); S.log.push('Poisoned a watchdog'); return good('The dog collapses silently. Your prey won’t get an 8m warning—but someone will find it at sunrise.'); } },
      { b: 'Fire a false red flare', s: 'Draw a brave neighbour out into pitch-black fog.', do: () => { S.blood += 20; sus(10); S.log.push('Fired a false red flare'); return good('A red flare climbs in the west. A neighbour unlocks their gate to help—and walks right into you.'); } },
      { b: 'Ambush the Cold Creek trail', s: 'Rushing water masks your 24m heartbeat.', do: () => { S.blood += 15; sus(-6); S.log.push('Ambushed a late log-hauler at the creek'); return good('A settler carrying two shouldered logs drops them in panic—no weapon drawn, clean ambush.'); } } ] },

  { rail: 'Stalk', img: 'hunt', x: 60, phase: 'Night 2', p: 74, goal: 'Follow the runner', beat: 1, title: 'Hunt a runner',
    does: 'Sprinting leaves glowing marks only you can see. They can hear your heartbeat at 24 metres.', why: 'Both sides get information, and both can use it to bluff.',
    pick: [
      { b: 'Follow the marks', s: 'Quick and direct. They hear you coming.', do: () => { hurt(10); S.blood += 20; return { t: 'You close fast. A bolt from a tower clips your shoulder.' }; } },
      { b: 'Cut along the creek', s: 'Running water hides your heartbeat.', do: () => { S.wide = true; S.log.push('Used the creek to hide the heartbeat'); return good('The water drowns you out. They stop running, sure they lost you.'); } } ] },

  { rail: 'Pounce', img: 'window', x: 62, phase: 'Night 2', p: 84, goal: 'Catch them at the window', slot: 1, beat: 1, title: 'Pounce before they vault',
    does: 'Lunge on gold. Miss and you get a face full of planks.', why: 'Vaults and barricades give a good runner a real chance.',
    ring: { key: 'Space', label: 'Lunge', hits: () => 2, tip: 'Two good lunges bring them down.', miss: () => hurt(12) },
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

  { rail: 'Bloodmoon', img: 'showdown', x: 50, phase: 'Bloodmoon', p: 97, goal: 'Shatter the town bell', slot: 0, beat: 1, final: true, title: 'Become the Alpha',
    does: 'Break through the settlers and shatter the bell. Swing on gold.', why: 'The hidden player finally gets to be the boss fight.',
    ring: { key: 'LMB', label: 'Claw', hits: () => Math.max(2, 4 + S.extra), tip: 'Silver hurts. Don’t miss often.', miss: () => hurt(S.weak ? 12 : 22) },
    done: () => S.hp > 0 ? { end: 'The bell is broken', t: 'You are the Alpha, and the valley belongs to you.' } : { end: 'Killed with silver', t: 'They found you out, and they came ready.' } }
];
const steps = () => role === 'wolf' ? WOLF : SETTLER;
const val = v => typeof v === 'function' ? v() : v;

/* ---------- HUD ---------- */
const SLOTS = [['axe', 'LMB'], ['shield', 'RMB'], ['dodge', 'Space'], ['bow', 'Q'], ['lantern', 'F'], ['flare', 'R']];
const POST = { gate: 'at the gate', tower: 'in the tower', house: 'at home' }, POSTI = { gate: 'gate', tower: 'tower', house: 'house' };
function hudHTML(h) {
  const wolf = h.wolf;
  return `${h.goal ? `<div class="goal">${icon(wolf ? 'wolf' : 'settler')}${h.goal}</div>` : ''}
  <div class="phase">${icon('moon')}${h.phase}<div class="track"><i style="left:${h.p}%"></i></div></div>
  ${h.boss ? `<div class="boss">${h.boss}<div class="bar"><i style="width:${h.bossHp ?? 100}%"></i></div></div>` : ''}
  <div class="vitals"><div class="row">${icon('heart')}<span>${h.hp}</span></div><div class="bar"><i style="width:${h.hp}%"></i></div><div class="bar st" style="margin-top:4px"><i style="width:${h.beat ? 45 : 88}%"></i></div></div>
  <div class="slots">${(wolf ? [['paw', 'LMB'], ['dodge', 'Space'], ['eye', 'F'], ['heart', 'X']] : SLOTS).map(([i, k], n) => `<div class="slot${n === h.slot ? ' on' : ''}">${icon(i)}<kbd>${k}</kbd></div>`).join('')}</div>
  <div class="side">${wolf
    ? `<div>${icon('paw')}${h.blood} blood</div><div class="susp${h.susp >= 50 ? ' hot' : ''}">Suspicion<div class="bar" style="display:block"><i style="width:${h.susp}%"></i></div></div>`
    : `${h.fam ? `<div${h.alarm ? ' class="hot"' : ''}>${icon(POSTI[h.post])}${h.fam} ${h.alarm ? 'is under attack' : POST[h.post]}</div>` : ''}<div>${icon('coin')}${h.coins} silver</div>`}</div>`;
}
function drawHud(bossHp) {
  const s = steps()[at];
  $('#hudroot').innerHTML = hudHTML({ ...s, ...S, wolf: role === 'wolf', boss: val(s.boss), bossHp, slot: s.slot });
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
  role = null; run++; press = release = null; reset();
  stage.classList.remove('beating'); stage.classList.add('opening'); setImg('valley', 78);
  $('#bg').alt = 'A hunter and his dog overlook a village beneath the blood moon';
  $('#hudroot').innerHTML = '';
  panel.innerHTML = `<div class="title">
    <div class="kicker">Interactive mockup</div>
    <h1>Bloodmoon<br><span>Homestead</span></h1>
    <p>Raise a family. Guard your gate. One of your neighbours hunts on four legs.</p>
    <div class="opts">
      <button class="opt" id="as-settler">${icon('settler')}<b>Play as a settler</b>${SETTLER.length} steps &middot; 3 min</button>
      <button class="opt red" id="as-wolf">${icon('wolf')}<b>Play as the werewolf</b>${WOLF.length} steps &middot; 2 min</button>
    </div></div>`;
  $('#as-settler').onclick = () => begin('settler'); $('#as-wolf').onclick = () => begin('wolf');
  under.innerHTML = '<div class="prologue">1&ndash;8 players <span>&#9670;</span> Four nights <span>&#9670;</span> One hidden werewolf</div>';
}
function begin(r) { stage.classList.remove('opening'); role = r; reset(); go(0); }

function go(i) {
  at = i; run++; press = release = null;
  const s = steps()[i];
  if (role === 'settler' && i > 1 && !S.fam) { S.fam = 'Anya'; S.post = 'house'; } // jumped ahead on the step bar
  setImg(s.img, s.x); $('#bg').alt = s.title; stage.classList.toggle('beating', !!s.beat);
  under.innerHTML = `<ol class="rail">${steps().map((q, n) => `<li class="${n < i ? 'done' : n === i ? 'now' : ''}"><button type="button" data-n="${n}" aria-label="Step ${n + 1}: ${q.rail}"${n === i ? ' aria-current="step"' : ''}>${q.rail}</button></li>`).join('')}</ol>
    <div class="cap"><div><small class="chapter">${role === 'wolf' ? 'Werewolf' : 'Settler'} &middot; Step ${i+1} of ${steps().length}</small><h2>${s.title}</h2><button class="restart" type="button">Switch sides</button></div><p>${s.does} <b>${s.why}</b></p><div class="notes" id="notes"></div></div>`;
  under.querySelectorAll('[data-n]').forEach(b => b.onclick = () => go(+b.dataset.n));
  $('.restart', under).onclick = intro;
  drawHud(100); interact();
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
  if (s.ring) return ring(s);
  if (s.hold) return hold(s);
  mash(s);
}
function logBuild(s) {
  const need = s.logs.need;
  let placed = 0, hands = 2;
  function render(msg) {
    panel.innerHTML = `<div class="act logact">
      <div class="logghost" aria-label="Blueprint progress: ${placed} of ${need} logs">
        ${Array.from({ length: need }, (_, i) => `<i class="${i < placed ? 'in' : ''}">${i < placed ? '🪵' : i + 1}</i>`).join('')}
      </div>
      <div>
        ${button(s.logs.key, hands ? `Slot log (${placed}/${need}) · Hands full (${hands}/2)` : `Hoist 2 felled logs onto shoulder`)}
        <small>${msg || s.logs.tip}</small>
      </div>
    </div>`;
    wire(() => {
      if (!hands) {
        hands = Math.min(2, need - placed);
        render('Shouldered 2 physics logs (-15% speed, no sword or lantern until dropped).');
        return;
      }
      hands--; placed++; shake();
      if (placed >= need) return say(s.done());
      render(hands ? `THUNK! Log ${placed}/${need} snapped into blueprint.` : `Log ${placed}/${need} locked. Grab the next pair of felled logs!`);
    });
  }
  render();
}
function say(r) {
  press = release = null; run++;
  const s = steps()[at], last = at === steps().length - 1;
  if (r.img) setImg(r.img, 55);
  drawHud(s.ring && s.boss ? 0 : 100);
  if (r.end) {
    $('#hudroot').innerHTML = '';
    panel.innerHTML = `<div class="end"><h3>${r.end}</h3><p>${r.t}</p>${S.log.length ? `<ul>${S.log.slice(-6).map(l => `<li>${l}</li>`).join('')}</ul>` : ''}<div class="opts"><button class="go" id="again">Play as ${role === 'wolf' ? 'a settler' : 'the werewolf'}</button><button class="go" id="same">Play this side again</button></div></div>`;
    $('#again').onclick = () => begin(role === 'wolf' ? 'settler' : 'wolf'); $('#same').onclick = () => begin(role); return;
  }
  const stay = s.repeat && !r.stop && S.coins > 0;
  panel.innerHTML = `<div class="say ${r.k || ''}"><p>${r.t}</p><button class="go" type="button">${stay ? 'Try another' : 'Continue'}</button></div>`;
  const b = $('.go', panel), mine = run; b.onclick = () => stay ? go(at) : go(last ? at : at + 1);
  setTimeout(() => { if (run === mine) b.focus({ preventScroll: true }); }, 450); // delay so a mashed key can't skip the text
}
function pick(s) {
  const list = val(s.pick);
  const o = `<div class="opts">${list.map((q, n) => `<button class="opt" type="button" data-o="${n}"${q.off ? ' disabled' : ''}><b>${q.b}</b>${q.s}</button>`).join('')}</div>`;
  panel.innerHTML = s.paper ? `<div class="paper"><h3>${s.paper}</h3>${o}</div>` : o;
  panel.querySelectorAll('[data-o]').forEach(b => b.onclick = () => say(list[+b.dataset.o].do()));
}
const button = (key, label) => `<button class="press" type="button"><i></i><span><kbd>${key}</kbd>${label}</span></button>`;
function wire(down, up = () => {}) {
  const b = $('.press', panel); press = down; release = up;
  b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} down(); };
  b.onpointerup = b.onpointercancel = () => up();
  b.oncontextmenu = e => e.preventDefault();
}
function loop(fn) { const mine = run; let t0 = performance.now(); requestAnimationFrame(function f(t) { if (run !== mine) return; const dt = Math.min(.05, (t - t0) / 1000); t0 = t; fn(Math.max(0, dt)); requestAnimationFrame(f); }); }

function ring(s) {
  const need = s.ring.hits(), size = S.wide ? 85 : 58; let hit = 0, miss = 0, a = 0, z = 150, lock = 0;
  const arc = () => { const p = d => { const r = (d - 90) * Math.PI / 180; return `${60 + 46 * Math.cos(r)} ${60 + 46 * Math.sin(r)}`; }; return `M${p(z)}A46 46 0 0 1 ${p(z + size)}`; };
  panel.innerHTML = `<div class="act"><svg class="ring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="46" fill="#0c1017" stroke="#465266" stroke-width="13"/><path id="zone-arc" fill="none" stroke="#ffb35c" stroke-width="13"/><path id="needle" d="M60 62V4" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="60" r="21" fill="#29313f"/><text id="cnt" x="60" y="67" text-anchor="middle" fill="#fff" font-size="20" font-weight="800"></text></svg><div>${button(s.ring.key, s.ring.label)}<small id="tip">${s.ring.tip}</small></div></div>`;
  const zoneEl = $('#zone-arc'), nd = $('#needle'), tip = $('#tip'), draw = () => { zoneEl.setAttribute('d', arc()); $('#cnt').textContent = `${hit}/${need}`; };
  draw();
  loop(dt => { a = (a + dt * 230) % 360; lock -= dt; nd.setAttribute('transform', `rotate(${a} 60 60)`); });
  wire(() => {
    if (lock > 0) return; lock = .25;
    const d = (a - z + 366) % 360;
    if (d <= size + 12) { hit++; tip.textContent = 'Clean hit.'; shake(); }
    else { miss++; s.ring.miss(); tip.textContent = 'Missed. Wait for the gold.'; }
    drawHud(100 - hit / need * 100);
    if (hit >= need || (s.final && S.hp <= 0)) { S.wide = false; return say(s.done(miss)); }
    z = (a + 110 + Math.random() * 150) % 360; draw();
  });
}
function hold(s) {
  const h = s.hold; let v = 0, on = false, look = false, t = 1.1, seen = 0;
  panel.innerHTML = `<div class="act">${h.gaze ? `<div class="gaze">${icon('eye')}<span></span></div>` : ''}<div>${button(h.key, h.label)}<small>${h.tip}</small></div></div>`;
  const fill = $('.press i', panel), g = $('.gaze', panel);
  const eye = () => { if (g) { g.classList.toggle('on', look); $('span', g).textContent = look ? 'He’s looking' : 'Looking away'; } }; eye();
  loop(dt => {
    if (g && (t -= dt) < 0) { look = !look; t = .8 + Math.random() * .8; eye(); }
    if (on) { v += dt / h.secs; if (look) { seen += dt; if (seen > .12) { sus(7); seen = 0; drawHud(100); } } } else v = Math.max(0, v - dt * (g ? 0 : .5));
    fill.style.width = Math.min(100, v * 100) + '%';
    if (v >= 1) say(s.done());
  });
  wire(() => { on = true; }, () => { on = false; });
}
function mash(s) {
  let v = 0, t = s.mash.secs, started = false;
  panel.innerHTML = `<div class="act"><div>${button(s.mash.key, s.mash.label)}<small id="tip">Sunrise starts when you do.</small></div></div>`;
  const fill = $('.press i', panel);
  loop(dt => { if (!started) return; t -= dt; $('#tip').textContent = `Sunrise in ${Math.max(0, t).toFixed(1)} seconds`; if (t <= 0 || v >= 100) say(s.done(Math.min(100, v))); });
  wire(() => { started = true; v += 6; fill.style.width = Math.min(100, v) + '%'; });
}

/* ---------- mouse buttons and keyboard ---------- */
stage.addEventListener('contextmenu', e => e.preventDefault());
stage.addEventListener('pointerdown', e => {
  if (!press || e.pointerType !== 'mouse' || e.target.closest('button')) return;
  if (keyFor(steps()[at]) === (e.button === 2 ? 'RMB' : e.button === 0 ? 'LMB' : '')) press();
});
let down = false;
const keyFor = s => (s.logs || s.ring || s.hold || s.mash)?.key;
const onscreen = () => { const r = stage.getBoundingClientRect(); return r.bottom > 120 && r.top < innerHeight - 120; };
addEventListener('keydown', e => {
  if (!role || e.ctrlKey || e.metaKey || e.altKey || !onscreen()) return;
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
      if (steps()[at].img !== 'forge' || !role) { x.fillStyle = '#ffffffb8'; for (const p of f) { p.y += p.r * .0009; p.x += Math.sin(t / 1800 + p.r * 9) * .0004; if (p.y > 1) { p.y = 0; p.x = Math.random(); } x.beginPath(); x.arc(p.x * c.width, p.y * c.height, p.r, 0, 7); x.fill(); } }
    }
    requestAnimationFrame(d);
  });
}

/* ---------- HUD section ---------- */
const base = { hp: 100, coins: 2, fam: 'Anya', post: 'house', goal: '' };
const MOMENTS = [
  { n: 'Working by day', img: 'camera-slavic', x: 50, h: { ...base, phase: 'Day 2', p: 30, goal: 'Raise the wall' }, d: [['Clock', 'One bar for the whole cycle: day, dusk, night. No numbers until the last 15 seconds.'], ['Current job', 'One short line, top left. It fades once you start.'], ['Family', 'Where each person is, in words you can read at a glance.']] },
  { n: 'Boss fight', img: 'stag', x: 62, h: { ...base, phase: 'Day 2', p: 45, hp: 74, boss: 'The Briar Stag', bossHp: 38, slot: 1 }, d: [['Boss health', 'Appears when the fight starts and leaves when it ends.'], ['Lit slot', 'The action that answers the current attack lights up.'], ['Health and stamina', 'Always in the same corner, so you never search for them.']] },
  { n: 'Chased at night', img: 'run', x: 58, h: { ...base, phase: 'Night 2', p: 80, hp: 58, beat: 1, post: 'gate', alarm: 1, slot: 2 }, d: [['Heartbeat', 'The screen edge pulses faster as the werewolf gets closer. It never says where.'], ['Family alarm', 'Turns red only when someone you love is being hurt.'], ['Drop or vault', 'One key does whatever is in front of you.']] },
  { n: 'Being the werewolf', img: 'hunt', x: 50, h: { phase: 'Night 2', p: 74, hp: 100, wolf: 1, blood: 40, susp: 34, slot: 3 }, d: [['Suspicion', 'How much evidence you’ve left behind. Only you can see it.'], ['Blood', 'What you spend on leaping, tracking and calling the pack.'], ['Four actions', 'Claw, leap, scent and feed. By day your bar looks like everyone else’s.']] }
];
function moment(i) {
  const m = MOMENTS[i];
  $('#hudtabs').innerHTML = MOMENTS.map((q, n) => `<button type="button" aria-pressed="${n === i}">${q.n}</button>`).join('');
  [...$('#hudtabs').children].forEach((b, n) => b.onclick = () => { moment(n); $('#hudtabs').children[n].focus(); });
  const bg = $('#demobg'); bg.src = scene(m.img); bg.alt = m.n; bg.style.objectPosition = `${m.x}% ${TOP[m.img] ?? 50}%`;
  $('#demohud').innerHTML = hudHTML(m.h); $('#demo').classList.toggle('beating', !!m.h.beat);
  $('#hudnotes').innerHTML = m.d.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
}

/* ---------- valley map ---------- */
const ZONES = [
  { n: 'Town square', x: 50, y: 47, r: 'Low risk', d: 'Trade, find a spouse, read the morning board and hold trials.', g: 'The bell calls everyone at once. Whether they come is another matter.' },
  { n: 'Cold Creek', x: 16, y: 18, r: 'Medium risk', d: 'Planks, clay and wolf pelts.', g: 'Moon-bloom herbs open only at night. It is also the only place to wash off blood, and the water hides the heartbeat.' },
  { n: 'Whispering Woods', x: 9, y: 51, r: 'Medium risk', d: 'The Briar Stag, heartwood, and leather for gloves.', g: 'Amber sap glows on the trunks and makes bolts hit harder. The trees block every line of sight.' },
  { n: 'Deep Quarry', x: 52, y: 11, r: 'High risk', d: 'Rich iron and silver ore veins (no mandatory 4th boss gate—pure extraction tension).', g: 'Carry 5 ore quietly, or load 25 into a creaking physics handcart that begs for a family squad escort. Pickaxes echo across the valley.' },
  { n: 'Black Marsh', x: 50, y: 88, r: 'High risk', d: 'The Bog Matriarch, and witchfire for your lantern.', g: 'Double witchfire after dark. The mud slows you by a fifth and there is nothing to hide behind.' },
  { n: 'Ruined Cathedral', x: 89, y: 40, r: 'Extreme risk', d: 'The Bloodmoon Patriarch, and wolfsbane for true silver.', g: 'From night 3 a reliquary holds ready-made silver. Opening it is loud.' }
];
function drawMap(sel) {
  for (const root of [$('#map'), $('#landmarks')]) {
    const pins = root.id === 'map';
    if (!root.children.length) {
      root.innerHTML = ZONES.map((z, i) => `<button type="button" aria-label="${z.n}" title="${z.n}" style="left:${z.x}%;top:${z.y}%">${i+1}${pins ? '' : ' · '+z.n}</button>`).join('');
      [...root.children].forEach((button,i) => button.onclick = () => drawMap(i));
    }
    [...root.children].forEach((button,i) => button.setAttribute('aria-pressed', i === sel));
  }
  const z = ZONES[sel];
  $('#zone').innerHTML = `<h3>${z.n}</h3><p class="risk">${z.r}</p><h4>Why you go</h4><p>${z.d}</p><h4>${sel ? 'Why you go at night' : 'The catch'}</h4><p>${z.g}</p>`;
}

/* ---------- bosses (3 optional high-reward loot bosses) ---------- */
$('#bosslist').innerHTML = [
  ['stag', 'The Briar Stag (Optional · Woods)', 'Parryable antler charges, root snares, and wolf pack adds at 50% HP.', '2× Antler Pickaxes, Masonry Runes & heartwood/pelt hoard', 'Instant Apex Siphon I: Leap & wall-climb fences'],
  ['hag', 'The Bog Matriarch (Optional · Marsh)', 'Acid bile pools, creeping bog fog, and shambling drowned dead.', 'Witchfire Lanterns (1.5s blind + track vision) & tower kits', 'Instant Apex Siphon II: Hear heartbeats through fog'],
  ['patriarch', 'The Bloodmoon Patriarch (Optional · Cathedral)', 'Colossal alpha flurries, leap shockwaves, and stamina-draining Blood-Howl.', 'Wolfsbane Relic Oil, Tracking Totem & refined Silver hoard', 'Instant Apex Siphon III: Full Alpha Bloodmoon surge']
].map(b => `<article><img src="assets/play/boss-${b[0]}.jpg" alt="${b[1]}"><h3>${b[1]}</h3><p>${b[2]}</p><p><b>Optional loot:</b> ${b[3]}</p><p class="w"><b>Werewolf siphon:</b> ${b[4]}</p></article>`).join('');

/* ---------- 6 fleshed-out core systems (MDA-backed) ---------- */
const SYSTEMS = [
  ['1 · Physics Log Building (The Forest)',
    'Chop real trees, haul logs 1-by-1, slot into plot blueprints.',
    [
      ['Felling & Physics', '4 chunky axe swings topple a pine into 3–4 rolling physics logs (lightweight client-predicted physics keeps build <2 GB and netcode clean).'],
      ['Hands-Full Carrying', 'Shoulder up to 2 logs (-15% speed, hands occupied—cannot block, shoot or hold a lantern until dropped with G!).'],
      ['Rolling Handcart', 'Load 8 logs or 25 quarry ore into a two-wheel cart (-30% speed, loud creaking wheels → prime Werewolf ambush target).'],
      ['Blueprint Sockets', 'Snap logs 1-by-1 with E (Palisade: 6 logs · Drop-Barricade: 3 logs · Watchtower: 8 logs + 4 stone). Zero AI navmesh exploits.'],
      ['Family Haulers', 'Tap G on felled logs and your Spouse & Kid shoulder 1 log each behind you.']
    ],
    'Hands-full log hauling & creaking carts', 'Vulnerability outside walls + organic family hauling', 'Tension + Fantasy + Fellowship'],
  ['2 · Jobs, Gear & Raising an Army',
    'Power up via gold jobs, forged gear, fortified walls or armed family troops.',
    [
      ['Jobs & Gold Economy', 'Make steady gold from your trade (Brewery, Timber & Masonry, or Mine & Forge)—buy Watchdogs, flares, traps, or Iron/Silver weapons straight from Town Market without ever fighting a boss.'],
      ['Courtship (Day 1)', 'Complete one Town Square favor (20g, 3 wheat or 1 wolf pelt) → Spouse moves in (+50% craft/income speed) and unlocks the Family Armory Rack.'],
      ['Kids → Armed Army (Day 2–3)', 'Grow kids into armed apprentices, recruit refugees/guards with gold, and equip them with forged Iron/Silver halberds, crossbows & mail at your Armory Rack.'],
      ['3-Input Squad UX', 'Tap G (Smart Context Ping: Gate / Tower / Logs / Boss) · Hold G (Mount & Blade ground banner) · C (Whistle follow / Dusk shelter). Zero RTS menus.']
    ],
    'Gold-earning jobs + Armory troop gear + 1-button squad ping', 'Multiple viable power-up paths (fortress, army, merchant, boss hunter)', 'Expression + Fantasy + Fellowship'],
  ['3 · Combat & Optional Loot Bosses',
    'Never mandatory gates—risk a boss hunt for relic power spikes.',
    [
      ['Weighty Controls', 'Light/heavy stamina swings (50ms hitstop), 0.25s timed parry → 1.5s stagger (2× damage), i-frame dodge roll/vault, arched crossbow bolts.'],
      ['Optional Relic Bosses', 'Standard Iron & Silver can be mined and forged directly from Deep Quarry. Hunting Briar Stag, Bog Matriarch or Patriarch is an optional gamble for 2× Antler Pickaxes, Witchfire Lanterns, Wolfsbane Oil & Tracking Totems!'],
      ['Post-Boss Siphon Gamble', 'The Werewolf can evolve slowly via night kills—or risk a 2-second siphon on a slain boss corpse for an instant power spike.']
    ],
    'Optional 3-hit relic bosses + 2s corpse siphon gamble', 'Sandbox strategy: safe quarry grind vs. explosive boss loot rush', 'Challenge + Agency + Tension'],
  ['4 · Night Chase & Totem Saves',
    'Dead by Daylight readability turns your farm into a chase arena.',
    [
      ['24m Heartbeat & Red Stain', 'Rising heartbeat & faint crimson forward gaze through pitch-black fog let settlers read lunges without a minimap.'],
      ['Basebuilt Loops', 'Slam 3-log Timber Barricades for a 2.5s stun; vault barn windows; sprinting leaves glowing Scratch Marks, walking leaves none.'],
      ['Blood Totem Rescues', 'Downs 1–2 hang on a 45s sky-beacon totem so allies can rush in for a 1.5s Witchfire Lantern blind-save—no Night-1 spectator boredom!']
    ],
    '24m heartbeat, 2.5s drop barricades & 45s totem rescues', 'Negative feedback loop prevents early snowballs & fuels rescues', 'Drama + Fellowship'],
  ['5 · Sabotage & Physical Proof',
    'Zero vote menus—three traitor moves vs. five world clues.',
    [
      ['3 High-Drama Sabotages', '1) Blow Forge/Altar Skill Checks (-18% + smoke ping) · 2) Poison Kennel Watchdog · 3) Fire Fake Red Flares at night.'],
      ['5 Settler Proofs', 'Morning Crime Ledger · Bloody tracks to Cold Creek · 8m Watchdog bark · Silver Handshake steam/flinch (-1 HP) · Boss Siphon catch.'],
      ['Chain-Capture Trials', 'Non-silver PvP only downs suspects—chain & drag them to the Town Silver Stake (wrong call buffs real beast; right call sparks a breakout brawl).']
    ],
    'Physical tells + non-lethal suspect capture & stake trials', 'Every dawn sparks 60s of evidence-backed proximity-chat bluffing', 'Discovery + Tension'],
  ['6 · Risk Zones & Minimal HUD',
    'Leave walls to progress; hide every pixel not needed right now.',
    [
      ['Night Greed & Alibis', 'Cold Creek Moon-Bloom herbs, Woods Amber Sap (+35% bolts) & Cathedral Reliquaries spawn only at night—giving humans greed and the wolf plausible deniability.'],
      ['Sound-Masking Terrain', 'Rushing Cold Creek water masks the 24m heartbeat; Quarry pickaxes echo across the valley.'],
      ['V Rising Minimal HUD', 'Bottom-center Health/Role Orbs + 6 tight slots + 2 tiny squad pips. Boss bar, Skill Check & Log Blueprint counter appear only while active.']
    ],
    'Night-only spawns + sound masking + contextual minimal HUD', 'High-stakes nocturnal crossings with full sensory immersion', 'Sensation + Tension']
];
choices($('#systabs'), SYSTEMS.map(s => s[0]), i => {
  const [title, sub, bullets, m, d, a] = SYSTEMS[i];
  $('#sysdetail').innerHTML = `
    <h3>${title}</h3>
    <p class="sys-sub">${sub}</p>
    <dl class="sys-dl">${bullets.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
    <div class="mda-bar">
      <div><span>Mechanic</span><b>${m}</b></div>
      <div><span>Dynamic</span><b>${d}</b></div>
      <div><span>Aesthetic</span><b>${a}</b></div>
    </div>`;
});

moment(0); drawMap(0); intro();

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
  ['Deep mine','Pickaxe and cart','Iron ore, then silver after the Warden falls'],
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
    return `<li><div class="building" style="background-position:${id%4*100/3}% ${Math.floor(id/4)*50}%"></div><h3>${name}</h3><b>${input}</b><p>${output}</p></li>`;
  }).join('')}</ul><p class="decision">${decision}</p>`;
});
