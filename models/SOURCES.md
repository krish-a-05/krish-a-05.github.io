# Model and library sources

Downloaded 2026-12-12 (Phase 1) and 2026-12-13 (Phase 2) with Mr.A's approval. Every download matched
the publisher's MD5, except where noted. The files here are smaller packed copies, made by `pack.py`
(models) or macOS `sips` (floor and wall images), so they no longer match those checksums.

| File | Source | Licence |
|---|---|---|
| `office-chair/chair.glb` | Innerscene, https://www.innerscene.com/tools/library/3d-parts/vector-ergonomic-office-chair-ae299d68 (no published checksum) | CC0, also stated inside the original file |
| `desk/desk.glb` | Poly Haven `metal_office_desk`, 1k | CC0 |
| `credenza/credenza.glb` | Poly Haven `modern_wooden_cabinet`, 1k | CC0 |
| `lamp/lamp.glb` | Poly Haven `desk_lamp_arm_01`, 1k | CC0 |
| `binder/binder.glb` | Poly Haven `binder_notebook`, 1k, closed copy only | CC0 |
| `clock/clock.glb` | Poly Haven `wall_clock`, 1k, without the glass | CC0 |
| `plant/plant.glb` | Poly Haven `potted_plant_04`, 1k | CC0 |
| `frame/frame.glb` | Poly Haven `hanging_picture_frame_01`, 1k, without its artwork | CC0 |
| `oak-floor/*.jpg` | Poly Haven `oak_wood_planks`, 1k | CC0 |
| `plaster-wall/normal.jpg` | Poly Haven `painted_plaster_wall`, 1k | CC0 |
| `../lib/three/` | npm `three@0.187.0` through jsDelivr. SHA-256 matched for the addons and licence; the two core files are jsDelivr's minified copies, which have no published hash | MIT, see `LICENSE` there |

The clock face and binder cover came with a maker's mark. `unbrand()` in `room.js` paints over both on load.

To pack a model again: `python3 -I pack.py IN OUT MAXPX QUALITY [nodes to drop, or mat:NAME for a material]`
