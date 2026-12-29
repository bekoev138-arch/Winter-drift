export function controls(root){
 const held=new Map(),keys=new Set();let tilt=null;
 for(const el of root.querySelectorAll('[data-axis]')){
  function set(e){const rect=el.getBoundingClientRect(),axis=el.dataset.axis;const value=axis==='steer'?Math.max(-1,Math.min(1,1-2*(e.clientX-rect.left)/rect.width)):Math.max(.15,Math.min(1,1-(e.clientY-rect.top)/rect.height));held.set(e.pointerId,{axis,value});}
  el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);set(e);e.preventDefault()});
  el.addEventListener('pointermove',e=>{if(held.has(e.pointerId))set(e)});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(event,e=>held.delete(e.pointerId))
 }
 addEventListener('keydown',e=>{keys.add(e.code);if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()});addEventListener('keyup',e=>keys.delete(e.code));
 const clear=()=>{held.clear();keys.clear();tilt=null};addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);
 const down=(...k)=>k.some(x=>keys.has(x));return {clear,sample(){const i={steer:Number(down('KeyA','ArrowLeft'))-Number(down('KeyD','ArrowRight')),throttle:Number(down('KeyW','ArrowUp')),brake:Number(down('KeyS','ArrowDown'))};if(tilt!==null)i.steer=tilt;for(const {axis,value} of held.values())i[axis]=axis==='steer'?value:Math.max(i[axis],value);return i}}
}