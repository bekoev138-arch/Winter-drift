# WINTER DRIVE 3.0 — development branch, not a released game

**Main remains v0.2.** No visual verification has been performed for this branch. No substitute car is supplied. The entrypoint intentionally stops before driving if the required assets are absent. Do not deploy it as a new finished game.

## Implemented code
- Three.js GLTFLoader, PBR materials, HDR environment and instancing adapter.
- Rapier rigid-body chassis, four raycast wheel contacts, suspension forces, combined-slip friction, angular wheel solve, physical forces at contact points.
- RX AWD approximation, eight ratios, automatic shift, TRAC and approximate ABS. VSC, detailed converter, accurate differential, factory calibration are not implemented.
- Seeded cubic Hermite road with continuous first derivatives; bounded chunk count, terrain mesh collision, tree trunk collision, floating-origin translation.
- Touch and keyboard input, two cameras, day/night, load gate. No mirrors, wipers, head inertia, snow particles, gyro, sound, complete snow scene or full fleet yet. No promise of FPS.
- Current road is not an open-world road network; bridges, lakes, junctions and serpentine are absent.

## Running
Node 22, npm install, npm test, npm run dev; npm run build produces dist/. Dependency install and integrated runtime have not been tested in the current network-restricted environment. The pure mathematical functions have been exercised in JavaScript; see TEST-RESULTS.md.

## Required assets
Supply a licensed, publicly redistributable Lexus RX 350 AWD 2020 facelift Luxury GLB including full cockpit and exterior, baked metallic/roughness textures and separate wheel pivots; see ASSET-CONTRACT.md. The other fourteen vehicles are not present.

## Reference
https://imperatoranton.github.io/severny-les/minus-34.html — public HTML, documentation and THIRD_PARTY.md identify Three.js r187, seat/lens adjustments and separate sound settings. External browser network unavailable; no interactive gameplay captured. No code or asset copied. Original reference license restricts redistribution.

## Vehicle sources
https://pressroom.lexus.com/lexus-2016-rx-redefines-segment-extended/ — fourth-generation drivetrain description and 295 hp/267 lb-ft peak.
https://newsroom.lexus.eu/lexus-rx-2020/ — 2020 AWD description.
https://www.carmanualsonline.info/lexus-rx350-2020-owners-manual/28 — AWD LOCK release at 40 km/h.
Mass, wheel inertia, suspension, gear ratios and engine curve points other than published peaks are provisional estimates requiring verification; ECU logic is not factory data.
