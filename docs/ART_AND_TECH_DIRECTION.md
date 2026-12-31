# Bloodmoon Homestead — Art & Technical Direction (2 GB Budget Guide)

> **Visual Target:** *Valheim* meets gothic Transylvanian folklore — stylized low/mid-poly silhouettes supercharged by modern dynamic lighting, volumetric fog, flickering warm firelight, and crisp silhouettes.  
> **Hard Constraint:** Total packaged game build **strictly under 2.0 GB** (Target: **0.9 – 1.3 GB**, leaving ≥700 MB safety headroom).

---

## 1. Visual Pillars

1. **Lighting Does the Heavy Lifting (0 MB on Disk):** Atmosphere comes from real-time sun/moon color scripts, exponential/volumetric night fog, warm flickering point lights, rim lighting, and rain/ember particles—not 4K texture maps.
2. **Readable Silhouettes in Pitch Black:** Every boss, weapon, homestead tier, and threat must be immediately recognizable as a dark silhouette against moonlit fog or a narrow lantern cone.
3. **Warm vs. Cold Contrast:** Safety is always **warm amber/ochre** (hearths, torches, wheat, tavern windows). Danger is **deep indigo-teal, sickly witchfire green, and crimson bloodmoon**.
4. **Cohesive Painterly Surface Style:** Chunky bevels, slightly stylized hand-painted wood/stone/metal textures (512–1024px) that look intentional up close and blend cleanly at distance.

---

## 2. Color Script & Lighting Palette

| Phase / Mood | Sky & Fog | Shadow / Ambient | Key Accent Light | Visual Goal |
|---|---|---|---|---|
| **Day (Autumn Rural)** | `#C8B392` Warm Mist / `#7F98A8` Slate Sky | `#3D3A42` Soft Slate | `#F2A65A` Golden Sunbeams | Cozy, pastoral, readable faces & muddy footprints. |
| **Dusk (Bell Warning)** | `#9B4A38` Ember Horizon | `#251C2C` Deep Plum | `#FF7A3D` Sunset Rim | Immediate visual urgency—sprint home now. |
| **Night (Standard Hunt)** | `#0B1220` Pitch Indigo Fog | `#060911` Near Black | `#FFB347` Lanterns / `#63E6BE` Witchfire | Claustrophobic visibility (12–18m lantern radius). |
| **Bloodmoon (T4 / Endgame)** | `#4A0E17` Crimson Haze | `#14060A` Blood Black | `#E63946` Bloodmoon Rim | Terrifying high-contrast climax; every silhouette pops. |

### Material Swatch Palette (Core 12 Shared Trim Materials)
1. **Weathered Oak Planks** (`#4E3829`) — Cabins, Tier 1 walls, tavern, handcarts
2. **Dark Pine Bark** (`#2F241E`) — Valley forest trunks & palisade posts
3. **Mossy Quarry Stone** (`#5C635D` + `#4D6642`) — Tier 2/3 walls, ruins, cathedral, quarry
4. **Golden Straw Thatch** (`#B8924C`) — Roofs, wheat crops, barn interiors
5. **Wet Autumn Mud** (`#3B2D23`) — Valley roads (high specular roughness contrast for footprints!)
6. **Hammered Dark Iron** (`#383D42`) — Gates, Tier 2 gear, Ironjaw Warden armor
7. **Rune-Etched Silver** (`#CBD6E2` + `#7AD7F0` emissive) — Tier 3 weapons, gate spikes, cathedral bells
8. **Blood & Gore Decal** (`#6E1117`) — Bootprints, crime scenes, Werewolf claws

---

## 3. UI & Diegetic Direction

* **Minimalist, Zero-Clutter HUD:**
  * Bottom-left: Compact Health / Stamina / Warmth-or-Food bars (hand-drawn parchment/iron frame).
  * Top-center: Subtle **Sun/Moon Dial** showing Day/Dusk/Night phase (no noisy digital countdown except final 15s Dusk bell).
  * Bottom-right: Equipped weapon + off-hand lantern/bolt count + Distress Flare slot.
* **No Floating Cross-Map Nameplates:** Player names appear only when standing face-to-face within ~4m in daylight/lantern light—preserving anonymity in fog.
* **Typography Mood:**
  * Display / Titles / Boss Names: Sharp gothic serif (e.g., *Cinzel*, *Cormorant Garamond*, or *Uncial Antiqua* — all free Google Fonts, <100 KB!).
  * Body / Crafting / Tooltips: Clean legible sans-serif (*Inter* or *Source Sans 3*).

---

## 4. The 2 GB Disk Budget & Strict Asset Rules

To guarantee we never panic-trim files in Week 4, enforce these **hard caps from Day 1**:

| Category | Hard Cap | Rules & Compression |
|---|---|---|
| **Engine Runtime & Scripts** | `100 – 450 MB` | Godot 4 / Unity URP (~120 MB) or UE5 (~400 MB stripped of StarterContent/unused plugins + Oodle pak compression). |
| **Environment & Homesteads** | `250 MB` | Max **15 shared tileable/trim materials** (512–1024px, BC7/DXT). Zero unique textures per building piece. World-space shaders handle moss, mud, and wetness. |
| **Characters & 4 Bosses** | `250 MB` | **1 shared humanoid rig + animation bank** (players, spouse, kids, villagers, drowned zombies). 4 hero boss rigs @ 1024px (max 2048px albedo only for Patriarch). |
| **VFX, Decals & UI** | `80 MB` | Flipbook sprite atlases (fire, fog wisps, blood, poison, witchfire), packed UI icon atlas (512–1024px). |
| **Audio (SFX + Music)** | `100 MB` | **100% Ogg Vorbis / Opus** (0 WAVs in build). All 3D world SFX forced to **Mono**. 4 compact loopable stems (Day, Dusk, Night, Boss). |
| **Total Target Build** | **`0.8 – 1.2 GB`** | **≥ 800 MB safety buffer under the 2.0 GB limit.** |

---

## 5. Mandatory AI-Asset Pipeline Rules (Critical!)

Because we are using AI tools to accelerate 3D/2D/audio creation in 30 days, **unprocessed AI output is the #1 source of disk & FPS bloat**. Every asset MUST pass this 3-minute gate before entering the repo:

### 3D Models (Meshy / Tripo / Hunyuan3D / Blender)
* **Polycount Caps (Decimate / Remesh before import!):**
  * Small Props (tools, crops, lanterns, fences): `300 – 1,500 tris`
  * Modular Buildings / Trees / Rocks: `1,000 – 4,000 tris`
  * Humanoid Character / Werewolf: `6,000 – 12,000 tris`
  * Hero Apex Bosses (4 total): `10,000 – 22,000 tris`
* **Texture Downscaling & Channel Packing:**
  * Never import raw 4K PNGs from AI 3D generators!
  * Resize to **512×512** (props/world) or **1024×1024** (hero characters/bosses).
  * Pack **ORM** (Occlusion = R, Roughness = G, Metallic = B) into a single texture.
  * Wherever possible, strip the AI texture completely and assign our **shared stylized Wood/Stone/Iron trim material** so everything visually belongs to the same world!

### Lighting & Terrain Optimization
* **Dynamic Lighting Only (No Baked Lightmaps):** Eliminates 200–500 MB of lightmap data and makes Day→Dusk→Night transitions seamless.
* **Instanced Foliage:** 3 stylized pine/autumn trees + 3 rocks + 2 grass cards GPU-instanced across the valley with vertex wind sway.

### Audio Pipeline
* Export all SFX as **Mono Ogg/Opus (64–96 kbps)** and music stems as **Stereo Ogg/Opus (96–128 kbps)**.
* Use pitch randomization (`0.88 – 1.12`) and layered impacts instead of storing 10 near-identical files.

### Weekly Build-Size Check
* **End of Week 1:** Package an empty-plus-greybox build to lock in baseline engine footprint.
* **End of Week 2 & 3:** Run a build-size audit script listing the top 20 largest files—catch any accidental 4K texture or WAV file immediately.
