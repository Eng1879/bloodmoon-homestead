# Bloodmoon Homestead — 4-Week Jam Production Roadmap

> **Timeline:** 30 Days (4 Weeks)  
> **Team Profile:** Small Team (2–4 devs) + AI Acceleration (Code, Concept/Textures, 3D Base Meshes, Audio Stems)  
> **Golden Rule:** Have a **playable, networked 1-loop match by Day 10**, then scale content (bosses, economy, polish) on top of a rock-solid foundation.

---

## Suggested Role Split (Adaptable for 2–4 People)

| Track | Core Ownership |
|---|---|
| **Gameplay & Netcode Lead** | Third-person controller (melee/parry/dodge/bow), multiplayer sync, Day/Night state machine, Werewolf transform & abilities, win/loss flow. |
| **Boss & AI Systems** | Shared Boss State Machine, all 4 Apex Bosses, Family Worker AI, Farm Watchdogs, AI Homesteader / AI Werewolf fallback mode. |
| **World, Art & Atmosphere** | 400m×400m valley terrain, 6–8 socketed homestead plots, 15 shared trim materials, AI-mesh decimation pipeline, lighting/fog color script, VFX & audio integration. |
| **UI, Economy & Deduction** | Socket build/upgrade UI, family radial command wheel, town market/courtship, footprints/blood decals, distress flares, silver sizzle tells. |

---

## Week-by-Week Milestones

### Week 1 — Playable Greybox & Core Loop *(Days 1–7)*
**Goal:** Players can join a lobby, fight in 3rd-person, upgrade 1 homestead plot, experience Day→Night, and get hunted by a player Werewolf.
* [ ] Project setup + **Day 7 Packaged Build Size Check** (verify clean baseline well under 500 MB).
* [ ] 3rd-person Valheim-style controller: movement, stamina, melee combo, dodge roll, shield parry, bow/crossbow aiming.
* [ ] Networking foundation: lobby, host/join, player sync, server-authoritative Day/Dusk/Night timer.
* [ ] Valley greybox (`400m × 400m`) with Central Town + 6–8 Socketed Homestead Plots + 4 corner boss arenas.
* [ ] Basic Socketed Homestead (Tier 1 wood wall + gate open/close + hammer-to-upgrade).
* [ ] Basic Werewolf role: secret assignment, night transform, claw attack, kill/win trigger.
* **Milestone Gate:** *Team playtest #1 — 10-minute greybox hide-and-seek + combat feel check.*

### Week 2 — Transylvania Economy, Family & Deduction *(Days 8–14)*
**Goal:** The unique hook works end-to-end—marry, raise family, trade, and catch the traitor using physical clues.
* [ ] Courtship & Marriage in Town Square + Family growth (Spouse Day 1 → Child Day 2 → Apprentice Day 3).
* [ ] Family Radial Command Wheel (*Tend Crops*, *Mine/Smith*, *Man Crossbow*, *Shelter Inside*).
* [ ] 3 Homestead Specializations (Agrarian, Mine/Forge, Timber/Masonry) + simple peer-to-peer / stall trading.
* [ ] Tier 2 (Stone/Iron) & Tier 3 (Silver) homestead upgrades + Watchtower Crossbow turret.
* [ ] **Tactile Deduction Kit:** Muddy/bloody footprint decals, creek wash-off, Farm Watchdogs (bark at hidden Werewolf), Silver Sizzle VFX, Distress Flares, Decoy Hearth.
* [ ] Proximity voice chat (or quick-emote radial fallback + spatial audio).
* **Milestone Gate:** *Team playtest #2 — Full social deduction round without bosses yet.*

### Week 3 — The 4 Apex Bosses & Werewolf Evolution *(Days 15–21)*
**Goal:** Full progression arc live with all 4 bosses and Werewolf Apex Blood evolution.
* [ ] Build reusable **Boss State Machine** (telegraph decals, hitboxes, stagger window, add-spawner, Phase-2 enrage).
* [ ] **Boss 1 — The Briar Stag** (charge, root snares, wolf adds → unlocks Tier 2 Stone/Iron).
* [ ] **Boss 2 — The Bog Matriarch** (poison pools, drowned zombies → unlocks Witchfire Lantern + Crossbow Towers).
* [ ] **Boss 3 — The Ironjaw Warden** (maul slams, stalactites, chain sweep → unlocks Silver Smelting).
* [ ] **Boss 4 — The Bloodmoon Patriarch** (multi-phase alpha combos, blood howl → unlocks True Silver + Tracking Totem).
* [ ] Werewolf Boss Siphon & Evolution Tree (Wall-Climb/Leap, Blood Scent, Pack Call, Full Alpha).
* [ ] **AI Homesteader & AI Werewolf Solo/Co-op Fallback** (so 1–4 players & solo judges can play a full match!).
* **Milestone Gate:** *Team playtest #3 — Full 30-minute end-to-end match + Build Size Audit (< 1.5 GB).*

### Week 4 — Juice, Atmosphere, Balance & Submission *(Days 22–30)*
**Goal:** Make combat feel chunky, nights look terrifying, onboarding effortless, and build rock-solid under 2 GB.
* [ ] **Combat Juice Pass:** Hitstop frames, parry sparks/clang, camera shake, weapon trails, boss roar screen vignette.
* [ ] **Atmosphere Pass:** Volumetric night fog tuning, flickering lantern shadows, rain/ash particles, Bloodmoon color grading, Ogg/Opus music stems & mono 3D SFX.
* [ ] **Onboarding & UX:** 30-second interactive/visual how-to-play cards on lobby screen, clear role reveal banner (*SETTLER* vs. *WEREWOLF*), crisp altar summon prompts.
* [ ] **Balance & Bug-Squash:** Tune boss HP scaling (1–8 players), Day/Night timers, Silver weapon TTK, and Werewolf stamina/cooldowns.
* [ ] **Final Build Freeze (Day 28):** Package final release build, verify **< 2.0 GB**, test clean install on a fresh machine, record 60-second hype trailer & screenshots.

---

## Smart Scope-Cut Safety Net (If Behind Schedule in Week 3)

If the jam crunch hits hard, cut in this **exact priority order** so the core game stays polished and unforgettable:

1. **First Cut (Low Impact):** Merge **Ironjaw Warden (T3)** into **Bog Matriarch (T2)** so the game ships with **3 super-polished bosses** (Stag → Matriarch → Patriarch) instead of 4 rough ones.
2. **Second Cut:** Simplify Children into a single **Apprentice** stage (Marry Day 1 → Apprentice Day 2) instead of separate Child + Apprentice models/states.
3. **Third Cut:** Replace live proximity VoIP with **spatial 3D text bubbles + voiced emote callouts** if VoIP netcode fights you (saves 3+ days of networking headaches).
4. **Never Cut:** Third-person combat feel, Day/Night lantern-fog atmosphere, Socketed Homestead upgrades, at least 3 Bosses, Watchdog + Bloodprint deduction, and Solo/AI fallback for judges.
