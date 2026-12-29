import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import * as THREE from 'three';
export function validateManifest(m){
 const missing=[];
 const asset=(a,key)=>{if(!a||!a.url||!a.source||!a.author||!a.license||a.publicRedistributionApproved!==true)missing.push(key);};
 asset(m.car,'Lexus RX 350 2020 Luxury (GLB, права на публичную раздачу)');
 for(const k of ['hdri','snowColor','snowNormal','snowRoughness','roadColor','roadNormal','roadRoughness'])asset(m.environment?.[k],k);
 if((m.environment?.trees?.length??0)<3)missing.push('Три разных лицензированных GLB-модели заснеженных деревьев');
 for(const [i,t] of (m.environment?.trees??[]).entries())asset(t,'tree '+i);
 return missing;
}
export async function loadAssets(manifest){
 const missing=validateManifest(manifest);if(missing.length)throw Error(missing.join('\n'));
 const gltf=new GLTFLoader();const draco=new DRACOLoader();draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');gltf.setDRACOLoader(draco);gltf.setMeshoptDecoder(MeshoptDecoder);
 const resolve=a=>new URL(a.url,new URL('assets/',document.baseURI)).href;
 const car=(await gltf.loadAsync(resolve(manifest.car))).scene;
 const nodeNames=manifest.car.nodes;
 const get=n=>{const obj=car.getObjectByName(n);if(!obj)throw Error('Missing rig node: '+n);return obj};
 const rig={eye:get(nodeNames.driverEye),steering:get(nodeNames.steering),speed:get(nodeNames.speed),rpm:get(nodeNames.rpm),wheels:nodeNames.wheels.map(get)};
 if(new Set(rig.wheels).size!==4)throw Error('Four separate wheel pivots required');
 let pbr=0;car.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;for(const m of [].concat(o.material))if(m?.isMeshStandardMaterial)pbr++}});
 if(pbr===0)throw Error('Car has no PBR material');
 const env=manifest.environment, tex=new THREE.TextureLoader();
 const map=async(k,color=false)=>{const t=await tex.loadAsync(resolve(env[k]));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=color?THREE.SRGBColorSpace:THREE.NoColorSpace;return t};
 const [hdri,snowColor,snowNormal,snowRoughness,roadColor,roadNormal,roadRoughness,...trees]=await Promise.all([new RGBELoader().loadAsync(resolve(env.hdri)),map('snowColor',true),map('snowNormal'),map('snowRoughness'),map('roadColor',true),map('roadNormal'),map('roadRoughness'),...env.trees.map(t=>gltf.loadAsync(resolve(t)).then(x=>x.scene))]);
 hdri.mapping=THREE.EquirectangularReflectionMapping;
 return {car,rig,hdri,trees,snow:new THREE.MeshStandardMaterial({map:snowColor,normalMap:snowNormal,roughnessMap:snowRoughness,roughness:1}),road:new THREE.MeshStandardMaterial({map:roadColor,normalMap:roadNormal,roughnessMap:roadRoughness,roughness:1})};
}