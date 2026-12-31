# Solar Helix (v1.1)

Interactive Three.js view of the planets' **open corkscrew paths** through the galaxy as the Sun carries the Solar System along its galactic orbit.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Primary deliverable. Loads Three.js r160.1, OrbitControls, CSS2DRenderer and lil-gui from jsDelivr (needs internet). |
| `solar-helix-offline.html` | Same app with those libraries inlined. Works with no network. |
| `src/app.html` | Readable source with a placeholder where the build inserts the import map or the inlined libraries. |
| `tools/build.mjs` | Rebuilds both HTML files: `node tools/build.mjs`. |
| `screenshots-v1/` | Headless captures of the camera presets. |
| `screenshots-v1.1/` | Headless captures of the separated labels in side and 3/4 views, and of Long haul. |

## How to run locally

- Double-click `solar-helix-offline.html` — works offline, including from `file://`.
- Double-click `index.html` — works if the browser allows ES-module imports from `file://` and you are online.
- If a browser blocks module imports from `file://`, serve the folder:

```bash
cd /workspace/solar-helix
python3 -m http.server 8000
```

Then open http://localhost:8000/index.html (or the offline file).

## Motion model (short)

The Sun orbits the Milky Way's centre at about **230 km/s**, roughly in the galactic plane. In this view that motion is a straight line along **+Z** (valid for the short spans shown; one galactic orbit takes ~230 million years). Each planet also orbits the Sun, so its path through the galaxy is the sum of the two motions: an **open helix** drawn out behind the Sun. Because the Sun's speed is much larger than any planet's orbital speed, the coils advance steadily and never close or cross.

The **ecliptic is inclined 60.2° to the galactic plane**. The orbital plane is tilted by that angle, oriented so the Sun's velocity meets the ecliptic at about 60° (the commonly cited angle between the ecliptic and the Sun's galactic motion). +Y is galactic north.

At true proportions the Sun travels ~48.5 AU per year while Earth is 1 AU away, so the helices are stretched almost straight. The **Sun speed scale** compresses the along-track distance so the corkscrews are visible, and the **distance scale** can compress orbital radii so all eight planets fit on screen. Both are labelled in the HUD as realistic or exaggerated. The HUD's travelled-distance readout uses the real speed of the selected reference frame: 230 km/s around the galaxy, or 20 km/s relative to the local standard of rest. It is independent of visual scale.

## Physical constants

| Quantity | Value used |
| --- | --- |
| Sun's galactic orbital speed | 230 km/s (≈ 48.5 AU/yr) |
| Sun's speed relative to the local standard of rest | ≈ 20 km/s (optional reference) |
| Ecliptic inclination to the galactic plane | 60.2° |
| Sun's vertical oscillation through the disc | period ~64 Myr, amplitude ~70–100 pc (85 pc used) |
| Astronomical unit | 149,597,870.7 km |
| Light-year | 63,241.077 AU |
| Simulation epoch (t = 0) | 2026-12-31 |

Planets (semi-major axis AU, sidereal period days): Mercury 0.3871 / 87.969, Venus 0.7233 / 224.701, Earth 1.0000 / 365.256, Mars 1.5237 / 686.980, Jupiter 5.2029 / 4332.589, Saturn 9.5367 / 10759.22, Uranus 19.189 / 30688.5, Neptune 30.070 / 60182, Pluto 39.482 / 90560 (off by default).

Defaults chosen for visibility: Sun speed scale **0.16×**, distance scale **compressed (√a)**, trail length **8 years**, time speed **1 yr/s**.

## Controls

| Key | Action |
| --- | --- |
| Space | Play / pause |
| S | Follow the Sun |
| 1–8 | Follow Mercury … Neptune (9 = Pluto when shown) |
| F | Free orbit camera |
| P | Cycle camera presets |
| R | Reverse time |
| L | Toggle labels |
| T | Toggle trails |
| H | Toggle info panel |

Mouse: drag to orbit, right-drag to pan, wheel to zoom. The bottom bar has buttons for play/pause, reverse, reset, each preset, follow Sun, free camera, a focus-planet menu, and info.

Time speed is a log slider from about 10⁻⁸ yr/s (near real time) up to 1,000 yr/s.

## Labels

Labels are projected to screen space every frame and checked for collisions with other labels, the interface panels and the motion arrow. Each label is moved to a free position and connected to its body by a thin leader line. When the Sun and the inner planets are crowded together, the Sun, Mercury, Venus, Earth and Mars labels are arranged in two rows above and below them; the outer-planet labels stay near their own planets. A label is hidden only if no free position can be found. Press **L** to toggle all labels.

## Suggested camera views

- **Side view** — perpendicular to the Sun's motion; the clearest view of the open coils.
- **3/4 trailing view** — from behind and to the side; shows the depth of the corkscrews.
- **Chase view** — behind the Sun, looking along its direction of travel.
- **Top-down** — from galactic north, looking down on the galactic plane.
- **Looking back down the corkscrew** — ahead of the Sun, looking back along the trailing helices.
- **Long haul** — a simulation and camera preset for the outer planets, available from the bottom buttons, the camera preset dropdown, and the **P** cycle.

### Long haul

Entering Long haul restarts the simulation at the starting date and plays forward at **100 years per second**, so Neptune (about 165 years per orbit) completes roughly four orbits in under 7 seconds. Trails retain **660 years**, about four Neptune orbits. Orbital distances use the compressed scale, and the Sun speed scale becomes about **0.0036×** in galactic mode (automatically adjusted in LSR mode), giving Neptune clearly separated coils. The camera pulls back to a slightly angled side view, and the HUD shows a Long haul note with Neptune's orbit count.

The trails of Mercury through Mars are hidden in Long haul to avoid clutter; set **Trails → Long haul: inner trails** to **Faded** to show them faintly. Jupiter and Saturn trails are dimmed as well. Choosing any other preset exits Long haul and restores the previous time, scale and trail settings.

## Code layout

One module script, split into commented sections: config/constants, orbit model, trail system (fixed-capacity ring buffers keyed by sample time), scene/visuals, camera rig, UI, and main loop. Rendering is camera/Sun-relative (floating origin) so coordinates stay small as the Sun travels.

## Known simplifications

- Orbits are circular and coplanar in the ecliptic; eccentricity, inclination between planets, and mutual perturbations are ignored.
- The Sun's galactic path is a straight line; galactic curvature is negligible over the displayed span.
- The orientation of the ecliptic's line of nodes is chosen so the motion meets the ecliptic at ~60°. The real node orientation differs, but the 60.2° inclination to the galactic plane is the measured value.
- Planet and Sun sizes are exaggerated, and not to scale with distances.
- The optional vertical bob of the Sun is heavily exaggerated in both period and amplitude; the real oscillation (~64 Myr, ~100 pc) is invisible beside planetary orbits.
- Trail history is capped at 24,000 samples per body. Each body uses its own sample spacing based on its orbital period and the selected trail length. If a buffer fills while its history still needs to be retained, the stored samples are thinned to preserve that history at lower resolution.
- The displayed calendar date is the epoch plus elapsed simulated years (365.25-day years), not a precise ephemeris.
