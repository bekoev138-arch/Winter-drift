import * as T from 'three';
export class Graphics{
 constructor(canvas,assets){this.renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});this.renderer.outputColorSpace=T.SRGBColorSpace;this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;
 this.scene=new T.Scene();this.scene.background=new T.Color(0x9eaebd);this.scene.fog=new T.FogExp2(0x9eaebd,.004);this.scene.environment=assets.hdri;this.scene.environmentIntensity=.8;
 this.camera=new T.PerspectiveCamera(61,1,.05,480);this.sun=new T.DirectionalLight(0xffe6c6,2);this.sun.castShadow=true;this.sun.shadow.mapSize.set(1024,1024);Object.assign(this.sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:.5,far:100});this.sun.shadow.bias=-.0002;this.scene.add(this.sun,this.sun.target);this.scene.add(new T.HemisphereLight(0xd0e1f4,0x69717d,.7));this.scene.add(assets.car);this.car=assets.car;this.eye=assets.rig.eye;this.follow=false;this.night=false;this.look=0;this.pixelRatio=Math.min(devicePixelRatio,1.5);this.elapsed=0;this.frames=0;
 this.headlamps=[-.64,.64].map(x=>{const l=new T.SpotLight(0xf1f6ff,45,95,Math.PI/7,.4,1.8);l.position.set(x,.22,2.22);l.target.position.set(x,-.25,22);this.car.add(l,l.target);return l});
 this.resize();addEventListener('resize',()=>this.resize())
 }
 resize(){const w=innerWidth,h=innerHeight;this.renderer.setPixelRatio(this.pixelRatio);this.renderer.setSize(w,h,false);this.camera.aspect=w/h;this.camera.updateProjectionMatrix()}
 toggleNight(){this.night=!this.night;this.scene.background.set(this.night?0x172433:0x9eaebd);this.scene.fog.color.copy(this.scene.background);this.scene.environmentIntensity=this.night?.13:.8;this.sun.intensity=this.night?.15:2;this.headlamps.forEach(l=>l.intensity=this.night?180:45)}
 draw(dt){this.car.updateMatrixWorld(true);const p=this.car.position,q=this.car.quaternion,eye=this.eye.getWorldPosition(new T.Vector3());
 const offset=this.follow?new T.Vector3(0,2.4,-6.8).applyQuaternion(q).add(p):eye;
 const dir=new T.Vector3(Math.sin(this.look),-.035,Math.cos(this.look)).applyQuaternion(q);
 if(this.follow)this.camera.position.copy(offset);else this.camera.position.copy(eye);
 this.camera.up.set(0,1,0).applyQuaternion(q);this.camera.lookAt(this.follow?p.clone().add(new T.Vector3(0,.8,0)):offset.clone().add(dir));
 this.sun.position.copy(p).add(new T.Vector3(-15,35,12));this.sun.target.position.copy(p);
 this.renderer.render(this.scene,this.camera);this.elapsed+=dt;this.frames++;if(this.elapsed>=3){const fps=this.frames/this.elapsed;if(fps<28&&this.pixelRatio>.65){this.pixelRatio=Math.max(.65,this.pixelRatio-.15);this.resize()}this.elapsed=0;this.frames=0}
 }
}