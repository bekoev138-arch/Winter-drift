import * as T from 'three';
import {route,surface,hash} from './core.mjs';
const SIZE=160,STEP=4,OFFSETS=[-90,-10,-4.5,4.5,10,90];
export class WinterWorld{
 constructor(R,physics,scene,assets,seed=3402020){Object.assign(this,{R,physics,scene,assets,seed,originZ:0});this.chunks=new Map()}
 surfaceAt(p){return surface(p.x,p.z+this.originZ,this.seed)}
 create(i){const {R,physics,scene,assets,seed}=this,start=i*SIZE,group=new T.Group();const colliders=[],positions=[],uv=[],indices=[];
  for(let n=0;n<=SIZE/STEP;n++){const z=start+n*STEP,c=route(z,seed);for(const off of OFFSETS){positions.push(c.x+off,c.y-(Math.abs(off)>4.5?Math.min(.6,(Math.abs(off)-4.5)*.045):0),z-this.originZ);uv.push((c.x+off)/6,z/6)}}
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(positions,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  for(let col=0;col<OFFSETS.length-1;col++){const first=indices.length;for(let n=0;n<SIZE/STEP;n++){const a=n*OFFSETS.length+col,b=a+1,c=a+OFFSETS.length,d=c+1;indices.push(a,c,b,b,c,d)}geom.addGroup(first,indices.length-first,col===2?1:0)}
  geom.setIndex(indices);geom.computeVertexNormals();const mesh=new T.Mesh(geom,[assets.snow,assets.road]);mesh.receiveShadow=true;group.add(mesh);
  const collider=physics.createCollider(R.ColliderDesc.trimesh(new Float32Array(positions),new Uint32Array(indices)));colliders.push(collider);
  const dummy=new T.Object3D(),mat=new T.Matrix4(),perTree=assets.trees.map(()=>[]);
  for(let j=0;j<90;j++){const z=start+hash(seed,i*100+j,11)*SIZE,side=j%2?1:-1,x=route(z,seed).x+side*(8+hash(seed,i*100+j,12)*70),y=route(z,seed).y-.6,k=Math.floor(hash(seed,i*100+j,13)*assets.trees.length),scale=.7+hash(seed,i*100+j,14)*.65;dummy.position.set(x,y,z-this.originZ);dummy.rotation.y=hash(seed,i*100+j,15)*6.283;dummy.scale.setScalar(scale);dummy.updateMatrix();perTree[k].push(dummy.matrix.clone());
   colliders.push(physics.createCollider(R.ColliderDesc.cylinder(2.5*scale,.18*scale).setTranslation(x,y+2.5*scale,z-this.originZ)));
  }
  assets.trees.forEach((tree,k)=>{tree.updateMatrixWorld(true);tree.traverse(o=>{if(!o.isMesh||!perTree[k].length)return;const batch=new T.InstancedMesh(o.geometry,o.material,perTree[k].length);perTree[k].forEach((m,j)=>batch.setMatrixAt(j,mat.multiplyMatrices(m,o.matrixWorld)));batch.computeBoundingSphere();batch.receiveShadow=true;batch.castShadow=true;group.add(batch)})});
  scene.add(group);this.chunks.set(i,{group,geom,colliders});
 }
 remove(i){const c=this.chunks.get(i);if(!c)return;for(const x of c.colliders)this.physics.removeCollider(x,true);c.group.traverse(o=>{if(o.isInstancedMesh)o.dispose()});c.geom.dispose();this.scene.remove(c.group);this.chunks.delete(i)}
 update(localZ,body){if(Math.abs(localZ)>1280){const delta=Math.trunc(localZ/SIZE)*SIZE;const p=body.translation();body.setTranslation({x:p.x,y:p.y,z:p.z-delta},true);this.originZ+=delta;for(const i of [...this.chunks.keys()])this.remove(i);localZ-=delta}
  const center=Math.floor((localZ+this.originZ)/SIZE);for(let i=center-2;i<=center+4;i++)if(!this.chunks.has(i))this.create(i);for(const i of [...this.chunks.keys()])if(i<center-2||i>center+4)this.remove(i)
 }
}