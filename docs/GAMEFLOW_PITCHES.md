# Bloodmoon Homestead — Party Chaos & Social-Interaction Gameflow Pitches

> **Status:** Exploratory Pitches — **No System Locked In Yet**  
> **Companion Visual Page:** `pitches.html` (Live: https://eng1879.github.io/bloodmoon-homestead/pitches.html)  
> **Note:** Kept strictly separate from `docs/GDD.md` so the team can compare *Among Us × Overcooked* social-chaos directions freely before locking in Week 1 architecture.

---

## 1. Why *Among Us* & *Overcooked* Drive Nonstop Social Interaction

Classic survival/basebuilding games (*Valheim*, *Rust*) naturally push players **apart** into quiet, solo optimization loops. *Among Us* and *Overcooked* do the exact opposite—they engineer **physical & temporal friction** that forces players to talk, shout, pass items, and distrust each other every 30 seconds:

1. **Assembly-Line Interdependence (*Overcooked*):** Nobody can finish high-value tasks cleanly alone. Choppable logs, hot ingots, stew pots, and gate repairs require **handing or throwing items across shared stations**—creating instant bottlenecks, collisions, and frantic yelling.
2. **2-Person Buddy Mechanics (*Among Us* + *R.E.P.O.*):** Heavy silver chests, crank bridges, boss altars, and giant logs require **two players physically working together**—forcing *"Who's coming with me to the Quarry?"* conversations every minute.
3. **Shared Crisis Order Tickets (*Overcooked*):** Visible 60-second village deadlines (*"Patch North Gate: 0/4 Planks · Brew 2 Warmth Soups · Forge 2 Silver Bolts"*) stop players from wandering silently and give wolves clear, dramatic targets to subtly derail.
4. **Forced Reunions & Alibi Collisions (*Among Us*):** A Dusk Bell, Dawn Ledger, or Tavern Feast pulls everyone into **one shared room** for 45 seconds so players must defend where they were while the memory is fresh.
5. **Incompetence as Cover:** When clumsy physics mishaps happen to honest players too (dropping a tree on a friend, burning soup, locking a gate early, spilling a cart), hidden wolves can hide behind *"OMG MY BAD!"* instead of silent perfection.
6. **Voice-Activated Panic (*Lethal Company*):** Loud proximity chat at night attracts wild wolves or pings the hidden wolves—creating hilarious whispered panic in bushes.
7. **Zero Silent Downtime:** Eliminated players stay playful (e.g., **Ghost Crow** that can caw or briefly snuff a lantern, or active proximity chat from a Blood Totem).

---

## 2. Six Exploratory Gameflow Pitches (Mix & Match Friendly)

### ★ Featured Pitch — "Bring Out Your Dead" *(Plague Carriage Collector × Overcooked × Road Werewolves)*
* **Core Fantasy:** *Monty Python* meets *Overcooked*, *Lethal Company*, and *Werewolf Road Fury*. You and 3–5 friends run a rickety **Plague Corpse Carriage**, ringing a brass bell through cursed villages to collect, sort, lime, and haul ragdoll dead bodies before Dusk—while fighting off leaping **Werewolves, Plague Hounds, and Cursed Risers** on the road!
* **The *Overcooked* Assembly Line (Why Everyone Is Screaming):**
  1. **Ring the Bell (`[B]`):** Walk down plague lanes ringing the brass bell—villagers hurl ragdoll corpses out of 2nd-story windows (catch them cleanly or Plague Boilers pop a toxic cloud!).
  2. **2-Man Heavy Bodies & "Not Dead Yet!":** Heavy Plague Barons require **2 players carrying head & feet** down narrow stairs (*"PIVOT! STOP TURNING!"*). Some bodies suddenly kick you and bolt (*"I'm not dead yet!"*)—check with a Silver Coin or net them!
  3. **Sort & Process Before Loading (*Overcooked* Rule):**
     * **Ordinary Plague Corpse:** Toss straight onto the carriage bed.
     * **Bitten / Cursed Corpse:** MUST be dusted with **Holy Lime** or torched at a street brazier first—forget one, and it **reanimates in the back of the cart mid-drive** and bites the driver!
     * **Rich Noble:** Strip gold rings & silver lockets before dumping to fund carriage upgrades.
  4. **Physics-Loaded Carriage:** Ragdoll corpses have real weight—stack too high on one side and the wagon tilts on turns; hit a pothole and Grandpa tumbles into the werewolf-infested fog!
* **Gameflow (3 Stops → Crematorium Quota · ~15–20 Min Run):**
  1. **Stop & Bell Rush (2:00):** Carriage halts at a Plague Hamlet, Abbey, or Tavern. Ticking *Overcooked* quota (*"Collect 6 Bodies · Lime Bitten Corpses · Don't Drop Boilers"*).
  2. **Horn & Load Scramble (0:30):** Dusk wolves howl in the treeline—chuck the last bodies onto the wagon, strap the tarp, and leap aboard before the driver whips the horses!
  3. **Rolling Road Siege (1:30):** One player **steers panicked horses** down muddy hairpin roads while teammates ride in back—firing the **Silver Flak-Blunderbuss**, swinging shovels at leaping **Werewolves & Bog Hags**, nailing planks onto a cracking wheel, and whacking any corpse someone forgot to lime!
  4. **Crematorium Dump & Upgrade Shop (0:45):** Dump your corpse pile into the furnace to hit the **Lord's Plague Quota**, spend gold on **Spiked Wheels, Roof Crossbow, Holy Lime Sprayer, 2-Man Stretcher, Moonshine**, and vote out any suspected **Hidden Wolf Saboteur** *(optional Among Us mode!)* before the next road!
* **Optional *Among Us* Traitor Layer (Toggleable):** Play as pure **Co-op Party Chaos** (4–6p *Lethal Company* energy) **OR** enable **1 Hidden Werewolf Crewmate** who subtly skips liming bitten bodies, steers into potholes to spill the quota, pulls the departure horn early, or transforms during a fog stop!
* **Social Score:** **10/10** — Instant 5-second pitch hook, built-in physical slapstick, constant frantic *Overcooked* role swaps, and awesome 30-day jam scope (1 carriage + 3–4 compact plague stops + road combat!).

---

### Pitch A — "Overcooked Village" *(One Shared Crumbling Fortress + 2 Hidden Saboteurs)*
* **Core Fantasy:** *Overcooked* meets *Among Us* in a gothic winter village. Instead of 6 separate solo bases, all 6 players defend **ONE shared town compound** with shared walls, one forge, one kitchen, and one mill across 4 escalating Bloodmoon nights.
* **Gameflow (3–4 Cycles · ~20–25 Min):**
  1. **Order Rush (2:30 Day):** 3 ticking Village Order Tickets appear (*Patch Gate 0/4 Logs · Cook 3 Warmth Stews · Forge 2 Silver Spears*). Players literally toss logs, wheat, and hot iron to each other across counters and muddy roads while 2 hidden wolves "accidentally" burn stew, drop logs in the river, or cut a bridge rope.
  2. **2-Man Expedition (1:30 Late Day):** High-value Silver Ore & Boss Relics sit just outside the walls—requiring **2-person heavy carries** to drag back before Dusk.
  3. **Dusk Bell Scramble (0:30):** Bells toll; frantic final throws to slam the last gate planks shut before darkness hits.
  4. **Blackout Siege (1:30 Night):** Wolves transform; torches flicker; settlers defend breaches, drag downed friends from Blood Totems, and scream over proximity voice.
  5. **Dawn Bell Council (0:45):** Survivors gather around the square campfire to review what was sabotaged and vote/chain a suspect to the Silver Stake—or risk keeping them alive for extra hands!
* **Social Score:** **10/10** — Maximum collisions, yelling, and instant *Overcooked* chaos. **Easiest 30-day jam map** (1 shared town instead of 8 homestead plots).

---

### Pitch B — "Neighbors From Hell" *(Personal Homesteads + Forced Town Bottlenecks)*
* **Core Fantasy:** *WC3 Werewolf Transylvania* meets *Among Us*—players keep personal plots and family troops, *but* every key refining station lives in a cramped, shared Town Square.
* **Gameflow (4 Cycles · ~28 Min):**
  1. **Morning Ledger & Queue (1:00):** Dawn opens with overnight crimes posted in the square; players line up at the **Shared Sawmill, Shared Smelter, and Tavern** to process raw wood/ore.
  2. **Buddy Runs & Plot Building (3:00):** Carry 2-man heavy carts from Quarry/Woods with a neighbor (or your geared Spouse), slot logs into your gate, and trade excess goods hand-to-hand (Silver Handshake steam test!).
  3. **Dusk Bell & Night Hunt (2:30):** Bar your personal gates; listen for the 24m heartbeat; decide whether a neighbor's red distress flare is a real rescue or wolf bait.
  4. **Town Square Chain-Trial (0:45):** Drag suspected neighbors to the Silver Stake—wrong calls strengthen the wolves.
* **Social Score:** **8/10** — Preserves personal base pride and family armies while killing solo turtling via shared refining stations & 2-man hauls.

---

### Pitch C — "Bloodmoon Express" *(Shared Mobile War Wagon Through 4 Cursed Stops)*
* **Core Fantasy:** *Lethal Company* × *Overcooked* × *Among Us* on wheels. Six settlers escort one **shared, upgradable Horse-Drawn War Wagon** across 4 cursed Transylvanian stops (*Whispering Woods → Black Marsh → Deep Quarry → Ruined Cathedral*) before Bloodmoon Midnight.
* **Gameflow (4 Stops · ~20–25 Min):**
  1. **Wagon Stop & Breakdown (2:30):** The wagon halts at a blocked bridge or shrine. 3 chaotic tasks spawn (*Chop 6 Logs to mend bridge · Crank Iron Gate together · Load 2 Silver Crates*). Players split into buddy pairs into the fog.
  2. **Sabotage & Ambush Window:** Hidden wolves sneak off to loosen a wagon wheel, poison a draft horse, burn a log pile, or ambush a solo scavenger.
  3. **All-Aboard Horn (0:30):** Someone blows the wagon horn—frantic sprint to toss loot aboard and climb on before the wolves howl!
  4. **Rolling Night Siege (1:15):** Wolves chase the moving wagon through pitch-black fog; settlers shoot crossbows from the roof, toss repair planks onto broken axles, and fire flares!
  5. **Campfire Vote (0:45):** Between stops, the team huddles around the lantern fire to argue over who sabotaged the axle—and optionally kick a suspect off the wagon!
* **Social Score:** **9.5/10** — Zero split-map isolation, constant physical proximity, nonstop *Overcooked* panic on wheels.

---

### Pitch D — "Feast of the Bloodmoon" *(Competitive Homesteads + Mandatory Dusk Feast & Auction)*
* **Core Fantasy:** *Project Winter* × *Valheim* × *Classic Transylvania*—high-stakes homesteading & optional boss hunts anchored by a loud, mandatory **60-Second Tavern Feast & Silver Auction** every single day.
* **Gameflow (4 Cycles · ~30 Min):**
  1. **Day Hustle & Optional Bosses (3:30):** Earn gold from jobs, haul logs, raise family troops, or gamble on an optional boss for relic loot.
  2. **Mandatory Dusk Feast & Auction (1:00):** The tavern bell locks all players inside for 60 seconds! Players must eat at the long table (refusing looks guilty) while **live-bidding gold** on scarce Silver Ingots, Watchdogs, Boss Relics, and Gate Locks—catching hands steaming during Silver hand-offs!
  3. **Night Chase & Rescues (2:30):** Sprint home from the tavern into pitch-black fog for DbD barricade chases, red flares, and Blood Totem rescues.
* **Social Score:** **8.5/10** — Keeps deeper *Valheim* economy & PvP intact while guaranteeing one unforgettable, noisy, *Among Us*-style social climax every single cycle.

---

### Pitch E — "Oath & Heresy" *(Crusaders vs. Demon Worshippers · WC3 Metastasis Survival Sandbox)*
* **Core Fantasy:** *WC3 Metastasis* × *Darkest Dungeon* × *Valheim*. A beleaguered band of **Crusaders** holds a plague-cursed frontier sector, crafting consecrated steel, fortifying chapels, and hauling relics across foggy outposts—while hidden **Demon Worshippers** (disguised in full Crusader plate!) extinguish holy braziers, carve blood sigils, and **metamorphose into horned Arch-Fiends**, all under the paranoid shadow of a wildcard **Penitent Inquisitor**!
* **The 3-Way Asymmetric Factions (Pure *Metastasis* DNA):**
  1. **The Crusaders *(Humans / Garrison)*:** Forge blessed steel & silver plate, fortify sanctum portcullises, escort the shared **War Carriage** between outposts (*Keep · Plague Abbey · Quarry · Ruined Cathedral*), test suspects at the **Holy Blood Chalice**, and purge every demon or ignite the **Sanctum Escape Beacon**.
  2. **The Demon Worshippers *(Metastasis's Mutant / Alien)*:** Start indistinguishable in Crusader armor. Secretly **douse sanctum braziers** (pitch-black demonic fog!), jam portcullises, desecrate shrines, and feed on stragglers or optional boss corpses (2s **Dark Pact Siphon**) to **Metamorphose** into winged, horned **Arch-Fiends** capable of shattering Crusader shields head-on!
  3. **Wildcard 3rd Role — The Penitent Inquisitor *(Metastasis's Loyal-or-Rogue Android)*:** Wields the **Relic Censer & Blood Chalice** (purifies heresy and runs blood trials). Starts loyal to the Order—*but* can be corrupted by Forbidden Relics or declare the entire garrison *"Tainted Beyond Salvation"* late-game, sealing into an **Iron-Caged Penitent Juggernaut** that hunts *both* Crusaders and Demons!
* **Gameflow (Multi-Outpost Frontier Sector · ~25–30 Min):**
  1. **Armory & Reliquary Rush (2:30):** Split across Keep, Abbey, Quarry & Hamlet via the shared War Carriage to smelt iron/silver, craft Crusader plate & blessed halberds, and face the classic *Metastasis* **trust-with-gear dilemma** (*"Do I hand our only Blessed Greatsword to Brother Marcus?"*).
  2. **Sanctum Blood-Chalice Ordeals & Sabotage (1:30):** Escort suspects into the lockable **Plague Abbey** to dip a gauntlet in the boiling **Consecrated Chalice** (demon blood boils black and hisses!)—while heretics douse braziers, jam gates, or ambush pairs in the dark.
  3. **Demonic Metamorphosis & Inquisitor Verdict (Night 2–3):** Worshippers shed their plate into towering **Arch-Fiends** (Winged Leap, Hellfire Cleave), and the Penitent Inquisitor chooses loyalty or total purge.
  4. **Purge or Armored Reliquary Breakout (Endgame):** Slay the revealed Demons with consecrated steel/silver, OR ignite the Sanctum Beacon and punch the **Armored War Carriage** through the cursed gate alive!
* **Steam Metric & Art Fit:** **★★★★★** — Tarnished Crusader plate, tattered crimson tabards, boiling holy water, glowing blood sigils, and horned demon silhouettes in snow/ash fog hit `Survival Craft (5×)`, `Sandbox (27.4%)`, `Co-op (2.7×)`, `Souls-like`, and `Horror (16.1%)` with a 10/10 Steam Capsule hook.

---

## 3. Side-by-Side Comparison (Nothing Locked In)

| Pitch | Party Chaos | Social Talk | Core Loop | Steam Metric Fit *(Survival/Sandbox)* | 30-Day Jam Speed |
|---|---|---|---|---|---|
| **★ Bring Out Your Dead** | ★★★★★ | ★★★★★ | **Plague Carriage + Corpse Assembly Line** | ★★★★☆ *(★★★★★ as Mobile-Base Survival)* | **Fastest** *(1 carriage + 3–4 stops)* |
| **E · Oath & Heresy *(Crusaders vs. Demons)*** | ★★★★☆ | ★★★★★ | **3-Way Crusader/Demon/Inquisitor + Blood Chalice + Outposts** | **★★★★★** *(Peak Dark Survival Sandbox)* | **Fast** *(Shared sector + carriage)* |
| **A · Overcooked Village** | ★★★★★ | ★★★★★ | Shared Crumbling Fortress | ★★★☆☆ *(Party-leaning)* | **Fast** *(1 shared town)* |
| **B · Neighbors From Hell** | ★★★☆☆ | ★★★★☆ | Personal Plots + Shared Town | **★★★★★** *(Full Survival Sandbox)* | Medium *(8 plots + town)* |
| **C · Bloodmoon Express** | ★★★★★ | ★★★★★ | Shared War Wagon (4 Stops) | ★★★★☆ | **Fast** *(4 compact stops)* |
| **D · Feast & Auction** | ★★★★☆ | ★★★★☆ | Personal Plots + Dusk Auction | **★★★★★** *(Sandbox + Social Climax)* | Medium *(Plots + Tavern)* |
