# Bloodmoon Homestead — MDA-Revised Game Design Document (GDD)

> **Elevator Pitch:** *Bloodmoon Homestead* is **Valheim** meets **Dead by Daylight** and **The Forest** inside a 30-minute *WC3 Werewolf Transylvania* thriller: **chop and drag logs 1-by-1 to fortify a homestead, marry and arm a family squad, risk optional cursed boss hunts for game-changing relic loot—and unmask the friend who becomes the monster after dark.**  
> **Scope:** 30-Day Game Jam (Small Team + AI Pipeline) · **Hard Build Cap: < 2.0 GB** · **1–8 Players (AI Homesteader & AI Werewolf fallback included)**

---

## 1. Robin Hunicke MDA Audit — Designing Backwards From Player Aesthetics

Following **Hunicke, LeBlanc & Zubek (2004)** (*[MDA: A Formal Approach to Game Design](https://users.cs.northwestern.edu/~hunicke/MDA.pdf)*), players experience **Aesthetics → Dynamics → Mechanics**, while designers tune **Mechanics → Dynamics → Aesthetics**. Every system below was audited against 5 target Aesthetics—and anything that bloated scope or diluted the core feeling was **cut**.

### Our 5 Target Aesthetics
1. **Tension / Drama:** Hands full carrying a heavy pine log at dusk as the cathedral bell tolls; a rising 24m Terror Heartbeat; 2-second post-boss Blood Siphon paranoia.
2. **Fellowship:** Physically hauling logs alongside your spouse, trading specializations at dawn, firing red distress flares, and braving pitch-black fog for 45s Blood Totem rescues.
3. **Challenge:** Weighty Valheim stamina parries against 3 distinct Apex Bosses, DbD forge/altar skill checks, and basebuilt barricade/vault chase mind-games.
4. **Fantasy:** Rising from a bare dirt plot with an axe to an armored silver-bearing hunter marching geared-up family troops out to slay an ancient Werewolf.
5. **Discovery:** Reading physical world evidence—blood tracks in snow/mud, a barking watchdog, a steaming silver handshake, or an exploded forge anvil.

### MDA Cut Log (What We Cut & Why)

| Cut / Simplified Element | Why MDA Cut It | What Replaced It (Sharper Dynamic) |
|---|---|---|
| **Cut: Mandatory Linear Boss Progression Gates** | Forcing every match down a rigid Boss 1 → 2 → 3 checklist kills sandbox agency and stalls players who prefer quarry mining & trade. | **Optional High-Reward Loot Bosses:** Standard Iron & Silver can be mined and forged directly from Deep Quarry; optional bosses drop massive **Relic Loot power-spikes** (2× Antler Pickaxes, Witchfire Lanterns, Wolfsbane Oil & Tracking Totems) and give the Werewolf instant **Apex Siphons**. |
| **Cut: 4th Boss (*Ironjaw Warden*)** | Four bosses inside a 30-min match leaves zero room for *The Forest* log-hauling, family rearing, and deduction. | **3 Distinct Optional Bosses** (*Briar Stag, Bog Matriarch, Bloodmoon Patriarch*) + **Deep Quarry** as a pure Silver Handcart mining zone *(Warden kept strictly as Week-4 Stretch)*. |
| **Cut: Infected Wolf Thralls on Death** | Stacking 3 death systems (Totems + Refugees + Thralls) breaks balance and muddies rules. | **One Clean 2-Stage Loop:** 1st/2nd downs go to a **45s Blood Totem** for ally rescues; 3rd down respawns at dawn as a **Stripped Refugee** seeking shelter with neighbors. |
| **Cut: Decoy Hearth & Poison Tavern Stew** | Fiddly, low-visibility gimmicks that create confusion instead of readable drama. | **3 High-Drama Sabotage Tools:** (1) Blow up Forge/Altar Skill Checks, (2) Poison Kennel Watchdogs (visible body at dawn), (3) Fire Fake Red Distress Flares. |
| **Cut: Hard Specialization Lockouts** | If the sole "Wall Builder" quits or dies, the whole match soft-locks. | **Soft Proficiency Bonuses:** Everyone can chop, build, and smelt basics; your Homestead Trade gives **2× yield + 1 signature tier-3 craft** (Feasts / True Silver / Traps & Flares). |
| **Cut: Cluttered Top-Corner HUD & Quest Logs** | Constant text boxes kill night dread and sensory immersion. | **V Rising Minimalist HUD:** Bottom-center orbs + 6 tight slots + 2 tiny squad pips. If it isn't needed this exact second, hide it. |

---

## 2. Match Pacing & Core Loop (30-Minute Full Arc)

| Phase | Duration | Core Loop & Dynamics |
|---|---|---|
| **Dawn & Day** | `4:30` | Read Morning Crime Ledger, trade Silver hand-to-hand, court/marry villagers, chop & drag logs 1-by-1 into homestead blueprints, haul quarry ore, summon & fight 1 of 3 Apex Bosses. |
| **Dusk Bell** | `0:45` | Cathedral bells echo across the valley. Drop unfinished hauls or sprint your log cart home; whistle (`C`) family indoors; light torches; bar gates. |
| **Night Hunt** | `2:30` | Pitch-black fog (12–18m lantern cones). 24m Terror Heartbeat chases through built barricades & vaults; 45s Blood Totem rescues; greedy night-only herb/reliquary raids. |

**Target Match Length:** **4–5 cycles (~28–35 minutes)** — true sandbox progression with **4 viable ways to power up** (bosses are 100% optional!):

### Four Sandbox Paths to Power Up (No Forced Rail)
1. **Build & Fortify (Basebuilder):** Drag logs 1-by-1 into Tier 1–3 stone/silver walls, 3-log drop barricades, vault loops & crossbow towers.
2. **Raise an Army (Commander):** Marry Day 1, grow kids into armed apprentices, recruit/arm refugees or town guards at your **Armory Rack**, and command them with `G` / `C`.
3. **Work Your Job & Make Gold (Economy / Gear Crafter):** Earn gold steadily from farming/brewing, lumber/masonry, or quarry mining—craft Iron/Silver weapons & armor directly or buy watchdogs, flares, traps & silver gear in Town Square.
4. **Optional Boss Hunts (High-Risk Relic Gambler):** Never mandatory—risk an expedition against the Briar Stag, Bog Matriarch, or Bloodmoon Patriarch for explosive **relic loot** (2× Antler Pickaxes, Witchfire Lanterns, Wolfsbane Oil, Tracking Totems & silver hoards).

---

## 3. System 1 — Physical 1-by-1 Log Building (*The Forest* × Blueprint Sockets)

### How It Feels (Tactile & Physical)
Instead of clicking a build menu to teleport walls into existence, building uses *The Forest*'s visceral physicality anchored to **smart plot blueprint sockets** (so AI family & Werewolf pathing never breaks and physics stays lightweight under 2 GB):

1. **Place Ghost Blueprint:** Walk to any socket on your homestead plot (*Palisade Wall*, *Gatehouse*, *Timber Drop-Barricade*, *Barn Vault Window*, *Watchtower*, *Armory Rack*) and toggle its translucent ghost blueprint (shows live count like **`🪵 2 / 6 Logs`**).
2. **Chop Trees With Physics:** Swing your axe at valley pines/birches (4 chunky hits with directional chip VFX) → the trunk **physically topples** and splits into **3–4 rolling physics logs**.
3. **Carry 1-by-1 (Hands Occupied!):**
   * **On Shoulder (Solo):** Carry up to **2 logs** on your shoulder (`-15%` move speed, **hands full**—you cannot block, shoot, or hold a lantern until you drop them with `G`!).
   * **Rolling Physics Handcart:** Load up to **8 logs** or **25 quarry ore** into a wooden two-wheel cart (`-30%` speed, audible creaking wheels → prime ambush magnet that rewards bringing geared Family Troops!).
   * **Family Haulers:** Tap `G` on felled logs and your **Spouse & Kid** each hoist 1 log onto their shoulders and jog back to your blueprint behind you!
4. **Slot 1-by-1 With *THUNK!*:** Walk up to the ghost blueprint and press `E` per log—each physical log snaps into place visually, filling the wall log-by-log until the final log locks the structure solid.

### Concrete Blueprint Costs & Chase-Loop Value
* **Timber Palisade Section:** `6 Logs` (slows Werewolf; clawable in 8s or leapable once evolved).
* **DbD Drop-Barricade (Pallet):** `3 Logs` (placed inside courtyard choke-points; slamming it stuns chasing Werewolf for **2.5s**!).
* **Reinforced Stone Wall + Vault Window:** `6 Stone + 2 Iron` (claws bounce off; settlers can fast-vault the barn window to loop the beast).
* **Watchtower Crossbow Nest:** `8 Logs + 4 Stone + 2 Iron` (Apprentice climbs up and fires iron/silver bolts across your yard).
* **Silver-Spiked Gatehouse:** `6 Stone + 4 Silver` (burns Werewolf on contact; reveals stealthed approaches).

**MDA Chain:** *Hands-Full Log Carrying + Rolling Carts* (M) → *Vulnerability outside walls & organic family teamwork* (D) → *Tension + Fellowship + Tactile Craft Fantasy* (A).

---

## 4. System 2 — Third-Person Action Combat & 3 Apex Bosses (*Valheim* Feel)

### Controls & Feel
* **Directional Melee (`LMB` / `Hold LMB`):** Weighty light/heavy swings with crisp 50ms hitstop frames, stamina gating, and posture stagger.
* **Timed Parry (`RMB`):** Blocking within `0.25s` of impact triggers metallic sparks, loud *CLANG!*, and a **1.5s stagger window** (2× counter damage).
* **Dodge Roll / Vault (`Space`):** Invulnerability frames costing stamina; pressing `Space` near a homestead window or dropped barricade executes a clean **DbD vault**.
* **Ranged Crossbow (`Q` / `RMB`):** Over-the-shoulder aim with projectile arc; fires Iron, Silver, or **Red Distress Flare** bolts.

### The 3 Optional Apex Bosses (High-Risk Relic Loot & Power Spikes)
**Bosses are 100% optional—never hard progression locks.** Settlers can mine Iron & Silver veins directly in the Deep Quarry and forge standard Silver blades without ever summoning a boss. Hunting a boss is a **high-risk, high-reward gamble** for game-changing relic loot, massive resource hauls, and huge tempo advantage—while giving the Werewolf a tempting 2-second **Apex Blood Siphon** for instant night mutations (otherwise the Werewolf evolves more slowly via night kills).

All 3 share one clean **Boss State Machine** (*3-Hit Telegraph Rule*: audio wind-up → gold parry flash OR crimson dodge decal → Phase-2 enrage at 50% HP; HP dynamically scales for 1–8 players so fights last **2–3 punchy minutes**):

| Tier | Optional Boss & Lair | Summon Ritual | Signature Fight | Settler Relic Loot (Optional Power Spike) | Werewolf 2s Corpse Siphon |
|---|---|---|---|---|---|
| **Tier 1** | **The Briar Stag** *(Whispering Briars — West)* | Wheat + 3 Wolf Pelts at Forest Altar | Parryable antler charges, erupting root snares, 2–3 wolf adds at 50% HP. | **Antler Pickaxes (2× Quarry Mining Speed)** + Reinforced Masonry Runes + pelts & heartwood cache. | **Apex Blood I:** Instant **Fence Leap & Wall-Climb**. |
| **Tier 2** | **The Bog Matriarch** *(Black Marsh — South)* | Torch 3 cursed wicker effigies in the bog | Acid bile pools, creeping bog fog, raises shambling Drowned Corpses. | **Witchfire Lanterns** (pierces fog, reveals washed tracks, 1.5s Werewolf blind) + Crossbow Tower kits. | **Apex Blood II:** Instant **Blood Scent Heartbeats** through fog. |
| **Tier 3** | **The Bloodmoon Patriarch** *(Ruined Cathedral — East)* | Ring Cathedral Bell at Dusk/Midnight with Quarry Silver | Colossal progenitor werewolf, multi-hit claw flurries, leap shockwaves, stamina-draining Blood-Howl. | **Wolfsbane Relic Oil** (staggers Werewolf on every hit), **Tracking Totem** compass ping & refined Silver Ingot hoard. | **Apex Blood III:** Instant **Full Alpha Bloodmoon** surge. |

*(Optional Week-4 Stretch: **The Ironjaw Warden** inside North Quarry if Weeks 1–3 finish ahead of schedule.)*

---

## 5. System 3 — Night Chase, Terror Radius & Small PvP (*Dead by Daylight* Gamification)

* **24m Terror Radius & Crimson Gaze:** Transformed Werewolf emits a rising **Heartbeat** within 24m and a faint forward red light stain through fog—giving settlers visceral spatial awareness to mind-game corners.
* **Scratch Marks:** Sprinting at night leaves temporary glowing scent tracks visible to the Werewolf; walking quietly leaves none.
* **Basebuilt Chase Loops:** Slamming a 3-log **Drop-Barricade** stuns the Werewolf for `2.5s` (Werewolf must spend `2.5s` smashing it); vaulting barn windows creates clutch escapes.
* **Witchfire Lantern Blind:** Focusing the Tier-2 Witchfire beam on the Werewolf's face for `1.5s` triggers a blinding stagger (classic DbD flashlight save!).
* **2-Stage Blood Totem Rescues (MDA Negative Feedback Loop):** 1st and 2nd downs don't delete a player—the Werewolf hooks them to a **Cursed Blood Totem** (45s crimson sky beam visible across the valley), triggering heroic ally rescue raids.
* **Suspect PvP & Chain-Capture Trials:** Non-silver PvP only *downs* suspects (never permakills). Settlers can chain a downed suspect and drag them to the **Town Square Silver Stake**—staking an *innocent* gives the real Werewolf a Bloodlust surge; staking the *real Werewolf* erupts into a desperate Town Square beast breakout!

---

## 6. System 4 — Family-to-Troops Economy & 3rd-Person Troop Commands

### Court → Raise → Gear Up as Troops
1. **Court & Marry (Day 1 — Town Square):** Complete 1 favor (*20g Dowry*, *3 Wheat*, or *1 Wolf Pelt*) for a village NPC → wedding bell chimes, **Spouse** moves home (`+50%` workshop speed, hauls 1 log beside you, unlocks **Family Armory Rack**).
2. **Raise Armed Apprentice (Day 2 → Day 3):** Day 2 Child waters crops & hauls wood (shelters at dusk); by Day 3 matures into an equippable **Armed Apprentice**.
3. **Family Armory Rack:** Drop spare crafted weapons & armor onto Spouse/Apprentice (*Pitchfork → Iron Halberd / Hunting Bow → Silver Halberd / Silver Crossbow* + *Leather / Iron / Silver Mail*).
4. **Soft Homestead Proficiency (No Lockouts):** Choose 1 bonus specialty (*Brewery* for stamina feasts, *Silver Smithy* for 2× ingots/blades, or *Timber & Traps* for fast barricades & flares).

### 3-Input Third-Person Troop Command UX (*Mount & Blade × Ghost Recon × V Rising*)
* **`Tap G / MMB` (Smart Context Ping — 90% of play, zero menus):** Aim at Gate → *Guard Gate*; Watchtower → *Man Tower*; Felled Logs → *Haul to Blueprint*; Boss/Werewolf → *Focus Target*.
* **`Hold G` (Mount & Blade Ground Banner):** Hold looking at terrain → translucent banner previews exact hold spot → release to march!
* **`C` (Instant Whistle Rally):** Tap = *Follow Me* (ore cart or boss escort); Double-Tap = *Drop Tools & Shelter Inside*.
* **`Hold Tab` (Minimal 4-Slice Wheel):** Only when needed for bulk orders or toggling `[1] Spouse / [2] Kid / [3] Both`. HUD footprint is strictly **2 tiny circular V Rising pips** next to your right orb.

---

## 7. System 5 — Asymmetric Werewolf & Tactile Deduction (Zero Menus)

* **Hidden Day Identity:** Plays the exact same log-hauling, trading, and boss-fighting loop.
* **3 High-Drama Sabotage Tools:**
  1. **Skill-Check Bomb (`[X]`):** Deliberately blow a Forge/Altar Skill Check (`-18%` progress + loud *CLANG!* + black smoke) while feigning an accident.
  2. **Poison Farm Watchdog:** Slip tainted meat to a kennel dog by day so it won't bark during your night raid (leaves a visible clue at dawn!).
  3. **Fake Red Distress Flare:** Fire a red flare from an empty road at night to lure neighbors out of locked compounds.
* **5 Physical Settler Deduction Clues:**
  1. **Morning Crime Ledger:** Town Square board auto-posts 2–3 overnight valley events at dawn.
  2. **Bloody Tracks → Cold Creek Wash-Off:** Night kills leave paw-to-boot prints until the Werewolf washes in Cold Creek before dawn.
  3. **Kennel Watchdogs:** Bark furiously within 8m of the Werewolf *even in human disguise*.
  4. **Silver Handshake Sizzle:** Hand-to-hand Silver trades visibly steam & flinch an ungloved Werewolf (`-1 HP`).
  5. **Post-Boss Siphon Linger:** Catching someone channeling the 2s crimson **Apex Blood Siphon** on a slain boss corpse.

---

## 8. System 6 — Risk vs. Reward Valley Map & V Rising Minimal HUD

### Concentric Valley (~400m × 400m) — 6 Risk-Reward Zones
* **Ring 0 — Central Town Square:** Courtship, Dawn Crime Ledger, Silver Handshake Trade, Kennel Watchdogs, Silver Stake.
* **Sunken Mill & Cold Creek *(Sound-Mask Trap)*:** Rushing water masks the 24m Terror Heartbeat; ONLY creek for Werewolf boot wash-off + night-only **Moon-Bloom Herbs** (plausible deniability & guaranteed night collisions!).
* **Whispering Briars *(West)*:** Dense pines for log hauling, wolf pelts (leather gloves), **Briar Stag (T1)**, night-only Cursed Amber Sap (`+35%` bolt damage).
* **Black Marsh *(South)*:** `-20%` mud sprint slow, zero barricades, **Bog Matriarch (T2)**, **Witchfire Essence**.
* **Ironjaw Deep Quarry *(North)*:** Echoing pickaxe pings, **Rich Iron & Silver Ore Veins**—pocket 5 solo or haul **25 in a slow creaking Handcart** with Family Squad escorts!
* **Ruined Cathedral *(East)*:** **Bloodmoon Patriarch (T3)**, **Wolfsbane Essence**, and Night 3+ **Bloodmoon Supply Reliquaries** (instant refined Silver behind a loud Skill Check).

### V Rising Minimalist UI Rule
*"If it is not required at this exact second, do not show it."* Bottom-center Blood-Health Orb + 6 tight skill slots + Role Orb + 2 tiny Family Pips; razor-thin top-center `☾ 01:42` pill; contextual Boss Bar / Skill-Check Ring / Log Blueprint counter fade in *only* when active.

### 1–8 Player Scaling (Judge & Streamer Mode)
* **6–8p:** Full human social deduction (1 Player Werewolf, 5–7 Settlers).
* **1–5p:** Empty homesteads filled by **AI Homesteaders** + optional **AI Werewolf** so solo judges or small friend groups experience the complete 30-minute match.
