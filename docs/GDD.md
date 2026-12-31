# Bloodmoon Homestead — Game Design Document (GDD)

> **Working Title:** Bloodmoon Homestead  
> **Genre:** Third-Person Co-op Survival RPG / Social Deduction / Homestead Sim  
> **Core Pitch:** *WC3 Werewolf Transylvania* meets *Valheim* — build a rural homestead, raise a working family, hunt 4 cursed apex bosses to forge silver weapons, and unmask the hidden player Werewolf before the valley falls.  
> **Target Scope:** 30-Day Game Jam (Small Team + AI Pipeline) · **< 2 GB Build Cap**  
> **Players:** 1–8 Players (6–8 optimal; empty slots filled by AI Homesteaders, plus Solo/Co-op AI Werewolf mode for instant playtesting & judging).

---

## 1. Design Pillars & Core Balance

**Gameplay Pillar Split:** **~40% Basebuilding & Economy** · **~35% Bosses & Small PvP / Chase** · **~25% Tactile Social Deduction**

1. **Cozy by Day, Dead-by-Daylight Dread by Night** — Warm autumn/winter homesteading, trading, and proximity-chat banter collide with pitch-black fog, rising heartbeats, vault/barricade chases, and heroic rescues at night.
2. **Intuitive DbD-Style Gamification (Zero Rulebook Needed)** — Familiar, tactile mechanics everyone grasps in 10 seconds: **Terror Radius Heartbeat**, **Skill Checks** on forges/rituals (with deliberate Werewolf sabotage!), **Vaultable Windows & Droppable Timber Barricades**, **Witchfire Lantern Blinds**, and **Blood Totem Rescues** instead of frustrating Night-1 permadeath.
3. **Bosses Break the Turtle & Spark Small PvP** — Progression is gated behind 4 Valheim-style Apex Bosses. Settlers *must* leave their walls to unlock Iron, Witchfire, and Silver—creating organic skirmishes, ambushes, and post-boss **Apex Blood Siphon** heists.
4. **Tactile Deduction, Zero UI Menus** — No floating cross-map nameplates or Among Us vote screens. Catch the traitor through the **Morning Crime Ledger**, muddy/snowy tracks, barking watchdogs, **Silver Handshake burns**, and failed-skill-check sabotage.
5. **Family Is Economy *and* Leverage** — Marrying a villager and raising working children powers your economy—and gives the Werewolf terrifying stakes to raid your farm instead of only chasing solo kills.
6. **Streamable 30-Minute Full Arc** — A complete match runs **4–5 day/night cycles (~25–35 minutes)** so players experience the full rags-to-silver-fortress-to-betrayal climax in one sitting.

---

## 1B. Dead by Daylight-Inspired Gamification (Intuitive Chase, Basebuilding & PvP)

| Mechanic | How It Works (Intuitive Loop) | Why It Balances Basebuilding + PvP + Deduction |
|---|---|---|
| **Terror Radius & Red Stain** | At night, a transformed Werewolf emits a rising **Heartbeat** within 24m and a faint crimson forward gaze through fog. | Settlers immediately *feel* danger approaching and can mind-game corners instead of getting silently one-shot from nowhere. |
| **Basebuilt Chase Loops (Barricades & Vaults)** | Homestead upgrades add **Vaultable Barn Windows**, **Droppable Timber Barricades (Pallets)**, **Bear Traps**, and **Crossbow Towers**. Slamming a barricade stuns the chasing Werewolf for 2.5s! | Turns basebuilding into active PvP chase playgrounds—smart homestead layout saves your life even if the gate breaks. |
| **Witchfire Lantern Blind** | Focusing a Tier-2 **Witchfire Lantern** beam on the Werewolf's face for 1.5s blinds & staggers them (classic DbD flashlight save!). | Creates clutch team-save hero moments during night rescues and boss fights. |
| **Skill Checks & Subtle Sabotage** | Upgrading gates, smelting silver, and channeling Boss Altars feature snappy **1-button timing Skill Checks**. Great hit = +15% speed; Miss = loud *CLANG!* + smoke ping visible across the valley. | Keeps crafting/rituals engaging—and lets the hidden Werewolf *intentionally blow up* a forge or altar to stall settlers while claiming "oops, missed the check!" |
| **Downed Rescue Loop (No Instant Night-1 Elimination)** | First/second down at night doesn't instantly delete a player—the Werewolf drags them to a **Cursed Blood Totem** (crimson sky beam alerts the valley for 45s). Allies can raid the totem to rescue! | Guarantees awesome small-group PvP rescues and keeps everyone playing instead of spectating early. |
| **Scratch Marks & Noise Pings** | Sprinting leaves glowing **Scent/Scratch Marks** for the Werewolf at night; walking leaves none. | Teaches stealth vs. escape instincts in 5 seconds with zero tutorial text. |
| **Suspect Duels & Chain-Trial PvP** | Settlers can attack a suspected player in small PvP skirmishes (non-silver only *downs*, never kills), bind them in iron chains, and drag them to the **Town Square Silver Stake**. | Gives suspicion an immediate physical PvP payoff—wrongly staking an innocent buffs the real Werewolf; staking the real Werewolf triggers a chaotic Town Square beast breakout! |

---

## 1C. MDA Framework Polish *(Hunicke, LeBlanc & Zubek, 2004)*

Using the **MDA (Mechanics → Dynamics → Aesthetics)** framework, we design *backwards from player Aesthetics* so every single mechanic exists to generate a specific runtime dynamic—and cut anything that doesn't:

### Target Aesthetics (Hunicke's 8-Aesthetic Taxonomy)
1. **Drama / Tension:** Rising 24m Terror Radius heartbeat, 45s Dusk Bell scramble, 2s post-boss Apex Blood Siphon risk, and Town Square Chain-Capture trials.
2. **Fellowship:** Interdependent 3-specialization trading, raising & gearing a family troop squad, heroic 45s Blood Totem rescues, and proximity-chat Dawn Ledger accusations.
3. **Challenge:** 3-hit telegraphed Valheim boss fights, timed shield parries, DbD skill checks, and tight basebuilt barricade/vault chase routing.
4. **Fantasy:** Rising from humble settler + spouse to armored silver-bearing hunter marching geared-up family troops against a hidden ancient beast.
5. **Discovery:** Reading physical world clues (crimson blood tracks on snow/mud, barking kennel watchdogs, steaming silver handshakes) and unlocking 4 biome bosses.

### MDA Runtime Stress-Test (Fixing Broken Dynamics Before Week 1 Code)

| Potential Broken Dynamic | Root Cause | MDA Mechanic Fix (Feedback Loop) | Resulting Aesthetic |
|---|---|---|---|
| **Town Hall Turtle Meta** | Settlers huddle 7v1 in town every night; Werewolf can't hunt. | **Unattended Homestead Bleed** (Werewolf raids family/livestock) + **Boss-Gated Progression** (must leave walls for Iron/Witchfire/Silver). | **Tension + Challenge** |
| **Night-1 Elimination Spiral** | Early death leaves a player spectating for 25 min; Werewolf snowballs. | **Negative Feedback / Rubber-Banding:** 1st/2nd downs go to a 45s sky-beam **Blood Totem** for ally rescues; wiped plots respawn as **Refugee Hired Hands**. | **Fellowship + Drama** |
| **Silent Dawn Freeze** | Nobody has concrete evidence at dawn; deduction stalls into random guessing. | **Guaranteed Information Injection:** **Morning Crime Ledger** + **Watchdogs** + **Silver Handshake Sizzle** + **Forge Skill-Check Smoke Pings** inject ≥2 leads every morning. | **Discovery + Fellowship** |
| **Werewolf Stalling Forever** | Traitor sabotages every boss summon to prevent Silver crafting; match drags. | **Dual-Incentive Escalation:** Werewolf *needs* 2s **Apex Blood Siphons** on slain bosses to unlock Wall-Climb, Blood Scent, Pack Call & Alpha Form. | **Tension + Challenge** |
| **HUD Clutter Killing Dread** | Quest logs, minimaps & cross-map nameplates ruin pitch-black immersion. | **V Rising Minimalist HUD:** Hide every element not required this exact second; move threats to audio/world VFX (heartbeat, red stain, barking dogs, flares). | **Sensation + Drama** |

---

## 2. Core Match Loop & Pacing

| Phase | Duration | Core Activities | Atmosphere |
|---|---|---|---|
| **Day** | `4:30` | Farm, mine, haul materials, upgrade homestead sockets, court/marry villagers, trade in Town Square, summon & fight bosses, inspect clues. | Golden autumn sunlight, warm folk stems, bustling tavern. |
| **Dusk** | `0:45` | Cathedral bells toll across the valley. Rush back to homesteads, bar gates, assign family to towers/indoors, light torches. | Deep burnt-orange sky, lengthening shadows, rising tension drone. |
| **Night** | `2:30` | Pitch-black fog with lantern cones. Werewolf transforms to hunt, raid unattended farms, or harvest night essence. Settlers defend, fire distress flares, or risk sneaking out for night-only herbs. | Midnight indigo-teal fog, crimson moon, howling wind, howling wolves. |

### Match Flow (Target: 4–5 Cycles = ~30 Minutes)
* **Day 1 (Wood Era):** Claim a homestead plot, gather wood/crops, court a spouse in Town Square, summon **The Briar Stag** (Tier 1).
* **Night 1:** Basic wooden palisades tested; first tracks, missing alibis, or early livestock raid.
* **Day 2 (Iron Era):** Unlock Iron & Stone Walls, first child joins chores, trade between homesteads, summon **The Bog Matriarch** (Tier 2).
* **Night 2:** Witchfire Lanterns pierce the fog; Werewolf unlocks Wall-Climb / Minions; paranoia spikes.
* **Day 3 (Quarry Era):** Child matures into Apprentice (mines/mans crossbow tower), summon **The Ironjaw Warden** (Tier 3) to unlock Silver Smelting.
* **Night 3–4 (Silver & Bloodmoon Endgame):** Forge Silver weapons, ring the Cathedral Bell for **The Bloodmoon Patriarch** (Tier 4), track & slay the player Werewolf—or fall to the Alpha.

### Keeping Eliminated Players Engaged
* **Homestead Wiped (Days 1–2):** Respawn at the Village Square as a **Refugee / Hired Hand**—you can work for another player's homestead for gold/gear (creating hilarious trust tension: *"Did you burn your own barn to get inside my gate?"*).
* **Late-Game Death (Night 3+):** Optional toggle (on by default in 6–8p) to rise as a **Lesser Pack Wolf / Thrall** serving the Werewolf, accelerating the endgame climax and eliminating 20-minute spectator boredom.

---

## 3. World Layout — The Compact Valley (~400m × 400m)

Designed so any landmark is a **30–60 second jog**, ensuring constant player crossings, audible distress flares, and zero empty walking simulator downtime.

```text
                       [N] DEEP QUARRY
                    (T3: Ironjaw Warden)
                             |
                     [Homestead Plots]
                      /      |      \
   [W] WHISPERING    |  CENTRAL TOWN  |    [E] RUINED CATHEDRAL
       WOODS     ----+  Market/Tavern +---- (T4: Bloodmoon Patriarch)
  (T1: Briar Stag)   |  Bell & Trial  |
                      \      |      /
                     [Homestead Plots]
                             |
                       [S] BLACK MARSH
                    (T2: Bog Matriarch)
```

* **Central Town:** Tavern (courtship, stew buffs, gossip), Market Stalls (player-to-player trade & NPC gold sink), Town Bell (emergency summon / Town Trial execution gallows), Kennel (buy farm Watchdogs).
* **Inner Ring (6–8 Socketed Homestead Plots):** Within sightline of at least 2 neighbors and the Town Bell. Connected by muddy/snowy roads (which hold footprints!).
* **Outer Corners (4 Boss Lairs):** Each biome has distinct color grading, unique harvestable resources, and a ritual altar.

### 3B. Risk vs. Reward Zones (Why Players MUST Leave Their Base)

Staying inside your walls gives safety, *never* progression. Every weapon tier, Family Troop armor kit, and silver trade good forces calculated expeditions across escalating Risk-Reward zones:

| Zone / Hotspot | Risk Factors | Day Reward (Why You Leave Base) | Night-Time Greed Twist |
|---|---|---|---|
| **Sunken Mill & Cold Creek** *(Inner Crossroads)* | Rushing water **masks the 24m Terror Heartbeat**; open bridge choke point. | Fast timber planks, clay, wolf pelts — AND the **only creek where the Werewolf can wash bloody boots**. | **Moon-Bloom Herbs** spawn *only* at night (stamina elixirs) — greedy humans collide with the Werewolf washing blood! |
| **Whispering Briars** *(West, ~180m)* | Dense pine/birch fog breaks sightlines; prowling timber wolves. | **Briar Stag Altar (T1)**, Heartwood Logs, Leather Gloves (blocks Silver Sizzle). | **Cursed Amber Sap** glows on trunks at night (+35% crossbow bolt damage). |
| **Black Marsh & Causeway** *(South, ~200m)* | Ankle-deep bog slows sprint speed **-20%**; zero built barricades. | **Bog Matriarch Altar (T2)**, **Witchfire Essence** (tracks + lantern blind), Bog Iron. | Lantern beams pierce barely 10m through bog fog; double Witchfire yield. |
| **Ironjaw Deep Quarry** *(North, ~210m)* | Steep canyon choke-points; **pickaxe clangs echo across the valley** (Werewolf audio ping!). | **Ironjaw Warden Altar (T3)**, **Rich Iron & Silver Veins** (required for Family Troop armor & Silver Bolts). | **Heavy Handcart Risk:** Pocket 5 ore solo, OR haul **25 ore in a slow creaking Handcart**—making geared Family Squad escorts essential! |
| **Ruined Cathedral & Belfry** *(East, ~220m)* | Open graveyard sightlines; high Werewolf ambush zone. | **Bloodmoon Patriarch Altar (T4)**, **Wolfsbane Essence** (lethal True Silver blades) & **Tracking Totem**. | **Bloodmoon Reliquary** unlocks Night 3+ (instant refined Silver Ingots behind a loud DbD Skill Check!). |

**MDA Risk-Reward Payoff:** Night-only spawns (*Moon-Bloom, Amber Sap, Reliquaries*) tempt brave settlers outside after dusk—which simultaneously breaks night stalemates AND gives the Werewolf **plausible deniability** if spotted near the treeline at dawn.

---

## 4. Controls & Third-Person Action Combat

Tactile, readable **Valheim-inspired** third-person over-the-shoulder action:

| Action | Input (KBM) | Feel & Mechanics |
|---|---|---|
| **Move / Sprint** | `WASD` / `Shift` | Stamina-gated sprint; hauling handcart slows speed (vulnerable in woods!). |
| **Light / Heavy Attack** | `LMB` / `Hold LMB` | Directional swings with chunky hitstop, stamina cost, and stagger buildup. |
| **Block / Timed Parry** | `RMB` | Timed parry triggers sparks + loud metallic clang + 1.5s boss/wolf stagger window. |
| **Dodge Roll** | `Space` | Invulnerability frames (i-frames) costing stamina; directional roll. |
| **Ranged Aim & Fire** | `Q` / `RMB` (Bow/Crossbow) | Over-the-shoulder zoom, projectile arc, headshot stagger; loads iron/silver/flare bolts. |
| **Lantern / Torch Toggle** | `F` | Off-hand light source; Witchfire Lantern highlights hidden blood trails & fog silhouettes. |
| **Family Radial Wheel** | `Tab` / `E` (Hold) | Contextual orders for spouse/kids: *Tend Crops*, *Mine/Smith*, *Man Crossbow*, *Shelter Inside*. |
| **Proximity Voice / Emotes** | `V` (Push-to-Talk) / `G` | Spatial 3D audio attenuated by walls and fog; quick-callouts (*"Flare West!"*, *"Check His Boots!"*) for no-mic players. |

---

## 5. Socketed Homesteads, Family & Interdependent Economy

### Why Socketed Plots (Not Freeform Snapping)
Each homestead plot features **pre-placed upgrade sockets** (Perimeter Wall, Gatehouse, Farmhouse, Workshop/Field, Watchtower, Kennel). Players physically carry logs/stone/ore to a socket and hammer it to upgrade—preserving 100% of the Valheim tactile loop while eliminating building-netcode exploits and guaranteeing flawless NPC/Werewolf pathfinding.

| Tier | Perimeter & Gate | Key Benefit |
|---|---|---|
| **Tier 1 — Timber** | Wood Palisade + Barred Gate | Stops wild wolves; Werewolf can claw through slowly or Leap over once evolved. |
| **Tier 2 — Iron & Stone** | Mossy Stone Wall + Iron Gate + Watchtower | Resists basic claws; unlocks mounted crossbow turret manned by family. |
| **Tier 3 — Silver Bastion** | Spiked Stone Keep + Silver Gate Bars + Witchfire Braziers | Burns Werewolf on contact; reveals stealthed approaches; fortress-grade defense. |

### The Family-to-Troops Engine (Transylvania Heart)
Marrying and raising kids isn't just passive gold—it's how you build your own **mini-garrison and boss-hunting squad**:

1. **Courtship & Marriage (Day 1 — Town Square):**
   * Talk to single NPC villagers in the Tavern or Market Square; each wants **one quick favor** (e.g., *20 Gold Dowry*, *3 Wheat Bundles*, or *1 Wolf Pelt*).
   * Completing it triggers a quick village wedding bell chime—your **Spouse** moves into your Homestead, immediately boosting your workshop output by **+50%** and unlocking the **Family Armory Rack**.
2. **Raising Kids → Armed Troops (Day 2 → Day 3):**
   * **Day 2 (Child — Chore Helper):** Automatically waters crops, feeds chickens/sheep, and hauls timber to your sockets. Non-combatant—must be called inside at the Dusk Bell or they're vulnerable if walls fall.
   * **Day 3 (Apprentice — Recruitable Troop):** Matures into a full-size squad member who can equip real forged weapons & armor!
3. **Gearing Up Family as Troops (Family Armory Rack):**
   * Walk up to your Homestead's **Armory Rack** and drop any extra crafted gear onto your **Spouse** or **Apprentice**:
     * **Weapon Tiers:** *Pitchfork (Default)* → *Iron Spear / Hunting Bow* → *Silver Halberd / Silver-Tipped Crossbow*.
     * **Armor Tiers:** *Tunic* → *Padded Leather* → *Iron / Silver-Studded Mail* (lets them survive Werewolf swipes!).
   * **3 Tactical Troop Orders (Radial Wheel `[Tab]`):**
     * **Guard Gate:** Patrols courtyard, engages breached Werewolf/minions, and repairs barricades.
     * **Man Watchtower:** Climbs Tier 2+ tower to rain iron/silver bolts over your perimeter.
     * **Follow Squad (Boss / Rescue Escort):** Marches out of your compound behind you to help fight Apex Bosses, escort ore carts, or raid Blood Totems—huge firepower, high stakes if ambushed!
4. **The Stakes:** Leaving your plot unguarded at night risks the Werewolf breaching the gate and slaughtering livestock or ungeared family—crushing your economy and leaving gruesome crime-scene clues at dawn.

### 5B. Third-Person Family Troop Command UX (Mount & Blade × Ghost Recon × V Rising)

Commanding AI family troops in a tense 3rd-person action game fails if it forces deep submenus (`F1→F4→F2`) or fills the screen with RTS boxes. We combine the sharpest patterns from proven 1st/3rd-person squad games:

| Inspiration | Pattern We Borrow | Why It Wins Here |
|---|---|---|
| **Ghost Recon / Mass Effect / Brothers in Arms** | **1-Button Smart Context Ping (`G` / `MMB`)** | Aim at your Gate → *Guard Gate*; aim at Watchtower → *Man Tower*; aim at Forge/Crops → *Work*; aim at Boss/Werewolf → *Focus Attack*. **90% of play requires zero UI menus!** |
| **Mount & Blade: Bannerlord** | **Hold-to-Place Ground Banner (`Hold G`)** | Hold `G` looking at any spot on the ground → translucent banner pin previews where your family squad will hold formation → release to move! |
| **Pikmin / Overlord** | **Instant Whistle Rally (`C`)** | Short tap = *Follow Me* (Boss/Cart Escort); Double-tap or Dusk Bell = *Drop Tools & Shelter Indoors*! Instant panic-proof muscle memory. |
| **V Rising** | **2 Tiny Glanceable Squad Pips + Hold-Radial (`Tab`)** | Zero permanent squad boxes—just **2 tiny circular portraits** next to your right orb showing icon state (`🛡️` Gate · `🏹` Tower · `⚔️` Follow · `🌾` Work · `🚪` Sheltered) + radial HP border. Hold `Tab` only when you need bulk orders or to toggle `[1] Spouse / [2] Kid / [3] Both`. |

### Three Homestead Specializations (Driving Player Trade)
Players pick one primary workshop socket on Day 1, forcing active town-square trading:

* **Agrarian Farm & Brewery:** Produces high-stamina feasts, healing brews, livestock, and **Boss Bait crops**.
* **Mountain Mine & Forge:** Smelts Iron & Silver ingots, forges weapons, shields, reinforced gate locks, and **Silver Bolts**.
* **Timber & Masonry Yard:** Crafts structural wall kits, Watchtower kits, **Signal Flares**, and **Bear Traps**.

---

## 6. The Four Apex Bosses (Progression Gates)

All 4 bosses run on a shared modular **Boss State Machine** (Idle/Roam → Telegraphed Combo → Signature AoE/Mechanic → Summon Adds → Phase-2 Enrage at 50% HP) for rapid 1-month implementation with distinct silhouettes and fights.

### Tier 1: The Briar Stag *(Whispering Woods — West)*
* **Summon:** Offer harvested wheat + 3 wolf pelts at the Forest Stone Altar.
* **Fight:** High-speed charging elk wrapped in thorny vines. Telegraph-heavy antler charges (parryable for massive stagger!), erupting root snares that trap careless players, and 2–3 timber wolves at 50% HP.
* **Settler Reward:** **Antler Pickaxes & Mason Runes** → unlocks Tier 2 Stone Walls & Quarry Iron Mining.
* **Werewolf Siphon:** Grants **Apex Blood I** → unlocks **Wall-Climb / Fence Leap**.

### Tier 2: The Bog Matriarch *(Black Marsh — South)*
* **Summon:** Torch 3 cursed wicker effigies around the sunken marsh shrine.
* **Fight:** Towering hunched swamp hag-beast. Lobs toxic bile pools that deny ground, shrouds the arena in creeping bog fog, and raises shambling **Drowned Corpses** (nod to WC3 Transylvania necromancy).
* **Settler Reward:** **Witchfire Lanterns** (pierces night fog + illuminates invisible/washed werewolf tracks) & **Watchtower Crossbows**.
* **Werewolf Siphon:** Grants **Apex Blood II** → unlocks **Blood Scent Tracking** (sees isolated player heartbeats through fog).

### Tier 3: The Ironjaw Warden *(Deep Quarry — North)*
* **Summon:** Ring the quarry shaft iron bell using forged Iron Ingots.
* **Fight:** Hulking rusted-iron mine juggernaut dragging broken chains. Heavy overhead maul slams that shake loose falling stalactites, sweeping chain pulls (forces dodge-rolls), and glowing furnace-core weak point during cooldowns.
* **Settler Reward:** **Smelter Bellows & Silver Keys** → unlocks **Silver Ore Veins** and basic silver-tipped ammunition/blades.
* **Werewolf Siphon:** Grants **Apex Blood III** → unlocks **Pack Call** (summons 2 spectral night wolves to distract crossbow towers).

### Tier 4: The Bloodmoon Patriarch *(Ruined Cathedral — East)*
* **Summon:** Ring the Cathedral Bell at **Dusk or Midnight** with refined Silver Ingots.
* **Fight:** Colossal, silver-scarred progenitor werewolf under a forced crimson Bloodmoon. Multi-hit claw flurries, leap-slam shockwaves, a terrifying Blood-Howl (drains stamina unless blocked/behind cover), and brutal Phase-2 feral rush.
* **Settler Reward:** **Wolfsbane Essence** → crafts **True Silver Weapons** (permanently kills the player Werewolf—non-silver only forces them to flee at 1 HP!) + **Tracking Totem** (pings the Werewolf's general compass direction for 10 seconds on cooldown).
* **Werewolf Siphon:** Grants **Full Alpha Evolution** — massive HP/claw surge, allowing the Werewolf to contest the valley outright in an explosive final showdown.

---

## 7. The Werewolf Role, Tactile Deduction & Signature Moments

### Werewolf Gameplay Loop
* **By Day (Cover Identity):** Plays the exact same homesteading/trading loop. Can perform subtle sabotage:
  * **Poison Tavern Stew** (halves stamina regen for drinkers that night).
  * **Poison Farm Watchdogs** (silences the dog before a night raid).
  * **Pilfer Unlocked Chests** or fake distress flares to split groups.
  * **Decoy Hearth:** Craft a cheap smoldering log trick that keeps your cabin chimney smoking and lantern glowing while you sneak away at dusk.
* **By Night (The Hunt):** Transforms in secluded woods (1.5s howl/morph animation—audible nearby!). Kills wild game, NPCs, livestock, or isolated players for **Blood Essence** to fuel abilities.
* **Boss Heist Incentive:** During/after every boss fight, the Werewolf can discreetly interact with the boss's corpse/altar (2s channel) to siphon **Apex Blood**—turning post-boss looting into an electric paranoia moment (*"Why is Dave lingering on the Stag's body?!"*).

### Four Signature "Stream-Clip" Systems
1. **The Morning Crime Ledger (Town Square Board):** At dawn, the Town Square notice board posts 2–3 physical overnight events (*"North Homestead: 2 sheep slaughtered · Watchdog silenced at Dusk · Red Flare West at 01:40"*). Ignites immediate proximity-chat investigation without pausing the game for vote menus.
2. **The Silver Handshake Test:** Trading Silver Ingots/Coins at market stalls triggers a brief hand-to-hand exchange. Unless the Werewolf burns consumable leather trading gloves, their hand visibly **steams and flinches (1 HP)** right in front of the trader.
3. **Chain-Capture & Town Square Trial:** Downing a suspect with non-silver weapons lets settlers bind them in iron chains and drag them to the **Town Square Silver Stake**. Executing an *innocent* tolls the bell darkly and hands the real Werewolf a free Bloodlust surge; chaining the *real Werewolf* triggers a desperate beast-form breakout brawl right in Town Square.
4. **Crisp 3-Hit Boss Telegraphs (Zero Damage Sponges):** Every boss attack has a distinct audio wind-up + readable silhouette cue (gold flash = parryable for stagger; crimson ground decal = dodge-roll). Boss HP scales smoothly across 1–8 players so fights stay punchy (**2–3 minutes** each).

### Tactile Deduction Clues (Zero-UI Investigation)
| Clue / Tool | How Settlers Spot It | Werewolf Counterplay |
|---|---|---|
| **Muddy/Bloody Tracks** | Transforming or killing leaves pawprints transitioning to bloody bootprints leading toward the killer's plot. | Must **wash up in a creek/well** before dawn (takes time & leaves wet trail near water). |
| **Farm Watchdogs** | Bought at Town Kennel; bark and growl furiously when the Werewolf walks within 8m *even in human form*. | Avoid kennels, secretly slip poisoned meat to the dog by day, or frame a neighbor by killing *their* dog. |
| **Silver Sizzle** | Holding or trading Silver Ingots/Coins deals 1 HP tick + emits a faint hiss and tiny puff of smoke on the Werewolf's hands. | Wear leather trading gloves (limited uses) or push others to handle silver trades. |
| **Night Alibis & Plausible Deniability** | Why was someone outside at night? **Moon-Bloom Herbs & Glow-Mushrooms** only spawn at night—giving greedy humans a reason to sneak out, so being caught outside isn't an instant autoloss! | Carry Moon-Bloom herbs as an alibi when caught near the treeline at dawn. |
| **Distress Flares** | Red sky flares tell the valley someone is under attack. | Fire a fake flare from an empty road to lure neighbors out of their locked gates. |

### Win Conditions
* **Settlers Win:** Identify and slay the player Werewolf with a **True Silver Weapon** (or down/capture them and execute them at the Town Square Bell/Gallows).
* **Werewolf Wins:** Eliminate all human settlers, **OR** survive to reach **Full Alpha Evolution** (consuming 3+ Boss Essences & 5+ kills) and ring/shatter the Town Bell during Bloodmoon Night.

---

## 8. Core UI & HUD Systems Spec (V Rising Minimalist Philosophy)

**Golden UX Rule:** *If information is not required at this exact second, DO NOT show it on screen.* No persistent quest walls, no top-corner clutter boxes, no cross-map nameplates.

1. **V Rising Minimal Core HUD (Bottom-Center Cluster):**
   * **Left Orb:** Liquid crimson **Health Orb** hugged by a sleek curved **Stamina arc**.
   * **Center Bar:** 6 compact square ability/item slots (`LMB` Melee · `RMB` Parry · `SPC` Dodge · `Q` Ranged · `F` Lantern · `R` Flare) with crisp cooldown sweeps.
   * **Right Orb:** Role-specific **Silver / Blood Essence Orb** + tiny circular **Family Troop Pips** (glanceable alive/role icons—zero text!).
   * **Top-Center (Contextual Only):** Razor-thin `☾ 01:42` Sun/Moon phase pill; sleek single-line **Boss Health Bar** fades in *only* during active boss aggro.
   * **World Edge Cues:** **24m Terror Radius Heartbeat** pulses subtly on screen edges; watchdog/flare cues appear as brief 3-second diegetic icons then disappear.
2. **Skill-Check & Sabotage Ring (Appears Only While Interacting):** Snappy DbD-style timing ring on forges, gate repairs, and boss altars—**Gold Great Zone** (+15% speed), **White Good Zone**, and hidden **Werewolf `[X] Sabotage`** button.
3. **Family Armory & Socket Panel (Appears Only at Hearth / Socket):** Clean visual flow for **Court/Marry → Kid Growth → Equipping Spouse & Apprentice as Armed Troops** + upgrading homestead barricade sockets.
4. **Town Square Crime Ledger & Silver Handshake (Appears Only at Notice Board / Stall):** Overnight 3-bullet crime sheet + physical hand-to-hand Silver Trade view showing the 0.6s steam/flinch tell.
5. **Werewolf Asymmetric Hunt POV:** Swaps the bottom-center cluster into crimson **Blood Essence Orb**, **4 Boss-Siphon Evolution pips**, and subtle **Bloody Boots / Decoy Hearth** status icons—staying just as clean and unobstructed.

---

## 9. 1–8 Player Scaling (Judge & Streamer Mode)

* **6–8 Players (Flagship Mode):** 1 Player Werewolf, 5–7 Player Settlers. Full proximity-chat social deduction.
* **2–5 Players (Small Squad Co-op):** Remaining homestead plots populated by **AI Homesteaders** (who farm, walk to town, lock up at dusk, and fire flares if attacked). Lobby host chooses **Hidden Player Werewolf** *or* **AI Werewolf Mode** (full PvE co-op mystery!).
* **1 Player (Solo / Judge Quick-Play):** 1 Player Settler + 5 AI Homesteaders + 1 hidden **AI Werewolf** who fakes daytime chores, leaves real tracks/dog reactions, and hunts at night. Guarantees every judge can experience the entire game solo in 25 minutes.
