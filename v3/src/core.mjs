export function clamp(x,a,b){return Math.max(a,Math.min(b,x))}

export function hash(seed,i,lane=0){let x=(seed^Math.imul(i|0,0x9e3779b1)^Math.imul(lane+1,0x85ebca6b))|0;x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);return ((x^(x>>>16))>>>0)/4294967296}

export function hermite(a,b,da,db,t,L){return (2*t*t*t-3*t*t+1)*a+(t*t*t-2*t*t+t)*L*da+(-2*t*t*t+3*t*t)*b+(t*t*t-t*t)*L*db}

export function route(z,seed=3402020){const L=160,i=Math.floor(z/L),t=z/L-i;const knot=k=>({x:(hash(seed,k,0)-.5)*75,y:(hash(seed,k,1)-.5)*10,dx:(hash(seed,k,2)-.5)*.24,dy:(hash(seed,k,3)-.5)*.05});const a=knot(i),b=knot(i+1);return {x:hermite(a.x,b.x,a.dx,b.dx,t,L),y:hermite(a.y,b.y,a.dy,b.dy,t,L),z}}

export function surface(x,z,seed=3402020){const c=route(z,seed),edge=Math.abs(x-c.x);if(edge>6)return {kind:"deep snow",mu:.27,rolling:.105};if(edge>4.5)return {kind:"fresh snow",mu:.32,rolling:.055};const patch=hash(seed,Math.floor(z/70),Math.floor((x-c.x+5)/2));if(patch<.11)return {kind:"ice",mu:.12,rolling:.012};if(patch<.18)return {kind:"snow over ice",mu:.19,rolling:.028};return {kind:"packed snow",mu:.38,rolling:.025}}

export function rearTarget({speed,throttle,frontSlip,steer,ay,lock}){const locked=Boolean(lock&&Math.abs(speed)*3.6<=40);const rear=locked?.5:clamp(.05+.22*throttle+.38*Math.max(0,frontSlip-.04)+.06*Math.abs(steer)+.012*Math.abs(ay),0,.5);return {rear,locked}}

export function tyre({vx,vy,omega,radius,load,mu}){const rim=omega*radius,slip=(rim-vx)/Math.max(1.5,Math.abs(vx),Math.abs(rim));const alpha=Math.atan2(vy,Math.max(1.5,Math.abs(vx)));const limit=Math.max(0,load*mu);let fx=limit*Math.tanh(7*slip),fy=-limit*Math.tanh(5*alpha);const magnitude=Math.hypot(fx,fy);if(magnitude>limit&&magnitude>0){fx*=limit/magnitude;fy*=limit/magnitude}return {fx,fy,slip,alpha}}

export function solveWheel({omega,vx,vy,radius,load,mu,drive,brake,inertia,dt}){const f=w=>inertia*(w-omega)/dt-drive+radius*tyre({vx,vy,omega:w,radius,load,mu}).fx;const zero=f(0);let w=0;if(Math.abs(zero)>brake){const sign=zero<0?1:-1;let lo=sign>0?0:-Math.max(100,Math.abs(omega)+dt*(Math.abs(drive)+brake+radius*load*mu)/inertia+1),hi=sign>0?Math.max(100,Math.abs(omega)+dt*(Math.abs(drive)+brake+radius*load*mu)/inertia+1):0;for(let i=0;i<32;i++){const m=(lo+hi)/2;if(f(m)+brake*sign>0)hi=m;else lo=m}w=(lo+hi)/2;}return {omega:w,...tyre({vx,vy,omega:w,radius,load,mu})}}

export function torqueAt(rpm,curve){if(rpm<=curve[0][0])return curve[0][1];for(let i=1;i<curve.length;i++){if(rpm<=curve[i][0]){const [a,b]=curve[i-1],[c,d]=curve[i];return b+(d-b)*(rpm-a)/(c-a)}}return 0}
