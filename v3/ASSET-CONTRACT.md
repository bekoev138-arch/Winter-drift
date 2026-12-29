# Asset gate

No car, forest model, texture or HDRI has been downloaded or added. Only assets with documented rights to publish downloadable bytes on a public GitHub Pages site should be placed in public/assets. A license permitting game renders alone is insufficient. Record source, author, license and explicit redistribution approval in manifest.json; the flag is an operator assertion, not an automatic legal review.

## RX asset
GLB in meters, Y up, Z forward, origin at the rigid body reference (wheel mounts Y=-0.12m; front/rear ±1.395m). Driver's left is positive X in this convention. Rigid body origin and pivot positions must be calibrated in Blender or another DCC, not inferred blindly. Four wheel pivot nodes at the root, wheel model local spin X and steer Y. SteeringWheel, SpeedNeedle, RpmNeedle pivots local Z, neutral transforms calibrated to 0; DriverEye marker at natural eye height. Full interior, correct LHD 2020 facelift luxury trim, pearl white body and brown leather. Test gauge scales and axes against actual rig. The current adapter has not been validated against a real car asset.

Use PBR metallic-roughness materials; keep textures 1–2K for mobile, avoid unneeded subdivision. GLB must embed textures, allow redistribution, and have a provenance/license file. The loader supports Draco and meshopt; KTX2 is not configured.

## Environment
Three independent snow-covered tree GLBs (base at zero, Y up); separate documented HDRI and snow/road albedo, normal and roughness maps. All metadata entries have url (relative to assets directory), source, author, license, publicRedistributionApproved.

## Candidates, not approved
- https://www.turbosquid.com/3d-models/2020-lexus-rx-3d-model/1449091 — detailed interior and GLB; editorial restriction, do not use.
- https://3dexport.com/3d-model-lexus-rx-2020-621806 — detailed interior and GLB listed; standard terms prohibit distributing extractable model files: https://help.3dexport.com/item/basic-license-and-extended-license/. Need separate express permission from relevant rights holders for public hosting.
- Free CC BY results for other generations do not satisfy the exact RX 2020 requirement.
