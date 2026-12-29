// Coordinates: +Y up, +Z forward, +X vehicle left? +X is driver's right when facing +Z with +Y up? Rig convention: FL x>0, FR x<0.
// All quantities SI; suspension and driveline constants below are estimated, not OEM ECU data.
import * as T from 'three';
import {clamp,rearTarget,solveWheel,torqueAt} from './core.mjs';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const vec=v=>V(v.x,v.y,v.z);
export const RX={mass:2020,base:2.79,track:1.64,radius:.372,rest:.34,spring:36500,damper:4000,wheelInertia:1.85,ratios:[5.25,3.028,1.95,1.456,1.22,1,.808,.673],final:3.329,reverse:4.014,redline:6500,idle:750,curve:[[750,165],[1500,235],[2500,300],[3500,344],[4700,362],[6300,333],[6500,280],[6600,0]]};
export class Vehicle{
 constructor(R,world,position){
  this.R=R;this.world=world;this.p=RX;
  this.body=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(position.x,position.y,position.z).setCanSleep(false).setCcdEnabled(true));
  this.chassis=world.createCollider(R.ColliderDesc.cuboid(.89,.38,2.1).setTranslation(0,.15,0).setMass(RX.mass).setFriction(.35),this.body);
  this.wheels=[1,-1,1,-1].map((s,i)=>({mount:V(s*RX.track/2,-.12,i<2?RX.base/2:-RX.base/2),omega:0,spin:0,compression:0,slip:0,angle:0}));
  this.gear=0;this.rpm=RX.idle;this.rear=0;this.lock=false;this.trac=true;this.reverse=false;this.lastLat=0;this.steer=0;this.shiftTime=0;
 }
 tick(input,dt,surfaceAt){
  const p=this.p,b=this.body,position=vec(b.translation()),q0=b.rotation(),q=new T.Quaternion(q0.x,q0.y,q0.z,q0.w),vel=vec(b.linvel()),ang=vec(b.angvel());
  const up=V(0,1,0).applyQuaternion(q),front=V(0,0,1).applyQuaternion(q),side=V(1,0,0).applyQuaternion(q);
  const speed=vel.dot(front),vlat=vel.dot(side),ay=(vlat-this.lastLat)/dt;this.lastLat=vlat;
  this.steer+=(clamp(input.steer,-1,1)*(.57/(1+Math.abs(speed)*.04))-this.steer)*Math.min(1,dt*9);
  const slip=this.wheels.slice(0,2).reduce((s,w)=>s+Math.abs(w.slip),0)/2;
  const demand=rearTarget({speed,throttle:input.throttle,frontSlip:slip,steer:this.steer,ay,lock:this.lock});
  this.lock=demand.locked;this.rear+=(demand.rear-this.rear)*Math.min(1,dt*7);
  const driven=this.wheels.reduce((s,w,i)=>s+Math.abs(w.omega)*(i<2?(1-this.rear)/2:this.rear/2),0);
  const ratio=()=>this.reverse?p.reverse:p.ratios[this.gear];
  this.rpm=clamp(driven*ratio()*p.final*60/(2*Math.PI)+input.throttle*850,p.idle,p.redline);
  this.shiftTime=Math.max(0,this.shiftTime-dt);
  if(!this.reverse&&this.shiftTime===0){if(this.rpm>5800&&this.gear<7){this.gear++;this.shiftTime=.22}else if(this.rpm<1900&&this.gear>0){this.gear--;this.shiftTime=.22}}
  const reduction=this.trac?clamp(1-Math.max(0,slip-.18)*2,.2,1):1;
  const engine=torqueAt(this.rpm,p.curve)*input.throttle*reduction*ratio()*p.final*.86*(this.shiftTime>0?.25:1)*(this.reverse?-1:1);
  b.resetForces(true);b.resetTorques(true);
  for(const [i,w] of this.wheels.entries()){
   const origin=w.mount.clone().applyQuaternion(q).add(position),dir=up.clone().negate();
   const hit=this.world.castRayAndGetNormal(new this.R.Ray(origin,dir),p.rest+p.radius+.15,true,undefined,undefined,this.chassis,b);
   w.angle=i<2?this.steer:0;
   const drive=engine*(i<2?1-this.rear:this.rear)/2;
   let brake=input.brake*(i<2?1800:1150)+(input.throttle<.03?35:0);
   if(!hit){w.compression=0;w.slip=0;w.omega+=drive/p.wheelInertia*dt;w.spin+=w.omega*dt;continue}
   const d=hit.timeOfImpact??hit.time_of_impact??hit.toi;
   if(!Number.isFinite(d))throw Error('Invalid Rapier ray hit');
   const point=origin.clone().addScaledVector(dir,d),normal=vec(hit.normal).normalize();
   w.compression=clamp(p.rest-(d-p.radius),0,.28);
   const velocity=vel.clone().add(ang.clone().cross(point.clone().sub(vec(b.worldCom()))));
   const load=clamp(p.spring*w.compression-p.damper*velocity.dot(normal),0,p.mass*9.81*.9);
   const forward=V(Math.sin(w.angle),0,Math.cos(w.angle)).applyQuaternion(q).projectOnPlane(normal).normalize(),right=normal.clone().cross(forward).normalize();
   const vx=velocity.dot(forward),vy=velocity.dot(right),surface=surfaceAt(point);
   if(Math.abs(vx)>3&&w.slip*Math.sign(vx)<-.22)brake*=.45;
   const tire=solveWheel({omega:w.omega,vx,vy,radius:p.radius,load,mu:surface.mu,drive,brake,inertia:p.wheelInertia,dt});
   w.omega=tire.omega;w.spin+=w.omega*dt;w.slip=tire.slip;
   const force=normal.multiplyScalar(load).addScaledVector(forward,tire.fx-Math.tanh(vx)*surface.rolling*load).addScaledVector(right,tire.fy);
   b.addForceAtPoint(force,point,true);
  }
  b.addForce(vel.clone().multiplyScalar(-.5*.34*2.7*1.3*vel.length()),true);
 }
 sync(car,rig){const b=this.body,p=b.translation(),q=b.rotation();car.position.set(p.x,p.y,p.z);car.quaternion.set(q.x,q.y,q.z,q.w);
  rig.steering.rotation.z=-this.steer*12;rig.speed.rotation.z=-Math.min(1,Math.hypot(b.linvel().x,b.linvel().z)*3.6/240)*4.7;rig.rpm.rotation.z=-this.rpm/7000*4.7;
  this.wheels.forEach((w,i)=>{const pivot=rig.wheels[i];pivot.position.copy(w.mount).add(V(0,-this.p.rest+w.compression,0));pivot.rotation.order='YXZ';pivot.rotation.y=w.angle;pivot.rotation.x=w.spin;});
 }
}