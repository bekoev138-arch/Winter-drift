import {route, rearTarget, tyre, solveWheel, torqueAt} from '../src/core.mjs';
const tests=[];
function check(name,fn){if(!fn())throw Error(name);tests.push(name)}
check("seed repeatability",()=>JSON.stringify(route(1e6))===JSON.stringify(route(1e6)));
check("different seed",()=>route(70,1).x!==route(70,2).x);
check("continuous route",()=>{for(let i=-500;i<500;i++){let z=i*160,c=route(z),a=route(z-.01),b=route(z+.01);if(Math.abs((c.x-a.x)-(b.x-c.x))>.00001||Math.abs((c.y-a.y)-(b.y-c.y))>.00001)return false}return true});
check("finite at 10000 km",()=>Number.isFinite(route(1e7).x));
check("LOCK cancels >40",()=>!rearTarget({speed:12,throttle:1,frontSlip:1,steer:1,ay:5,lock:true}).locked);
check("LOCK low speed",()=>rearTarget({speed:3,throttle:0,frontSlip:0,steer:0,ay:0,lock:true}).rear===.5);
check("friction circle",()=>{for(let i=0;i<1000;i++){const p=tyre({vx:i%30-15,vy:i%9-4,omega:i%80-40,radius:.37,load:5000,mu:.22});if(Math.hypot(p.fx,p.fy)>1100+1e-6)return false}return true});
check("brake holds",()=>solveWheel({omega:0,vx:0,vy:0,radius:.37,load:5000,mu:.38,drive:120,brake:200,inertia:1.8,dt:1/120}).omega===0);
check("drive",()=>solveWheel({omega:0,vx:0,vy:0,radius:.37,load:5000,mu:.38,drive:350,brake:0,inertia:1.8,dt:1/120}).fx>0);
check("brake",()=>solveWheel({omega:20/.37,vx:20,vy:0,radius:.37,load:5000,mu:.38,drive:0,brake:700,inertia:1.8,dt:1/120}).fx<0);
check("torque interpolation",()=>torqueAt(3000,[[1000,200],[5000,360]])===280);
console.log(tests.length+" numerical unit tests passed");