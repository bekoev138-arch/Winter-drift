import {validateManifest,loadAssets} from './assets.js';
import {Graphics} from './graphics.js';
import {WinterWorld} from './world.js';
import {Vehicle} from './vehicle.js';
import {route} from './core.mjs';
import {controls} from './controls.js';
import R from '@dimforge/rapier3d-compat';
const $=id=>document.getElementById(id);
async function boot(){
 const response=await fetch('./assets/manifest.json');if(!response.ok)throw Error('Manifest unavailable');
 const manifest=await response.json(),missing=validateManifest(manifest);
 if(missing.length){$('status').textContent='Сборка не готова: обязательные ресурсы не получены. Замены примитивами нет.';$('details').textContent=missing.join('\n');return}
 $('status').textContent='Проверка моделей и материалов…';
 await R.init();const assets=await loadAssets(manifest),graphics=new Graphics($('view'),assets),physics=new R.World({x:0,y:-9.81,z:0});physics.timestep=1/120;
 const map=new WinterWorld(R,physics,graphics.scene,assets),p=route(0),vehicle=new Vehicle(R,physics,{x:p.x,y:p.y+.8,z:0});map.update(0,vehicle.body);
 const input=controls($('controls'));let running=false,acc=0,prev=performance.now(),hidden=false;
 $('status').textContent='Ресурсы загружены. Экспериментальная сборка — требуется визуальный и физический тест.';$('start').hidden=false;
 function pause(){running=false;input.clear();acc=0;$('controls').hidden=true;$('pauseMenu').hidden=false}
 function resume(){$('gate').hidden=true;$('pauseMenu').hidden=true;$('controls').hidden=hidden;running=true;prev=performance.now()}
 $('start').onclick=resume;$('resume').onclick=resume;$('pause').onclick=pause;$('camera').onclick=()=>graphics.follow=!graphics.follow;$('lights').onclick=()=>graphics.toggleNight();
 $('lock').onclick=()=>{vehicle.lock=!vehicle.lock;$('lock').textContent='AWD LOCK '+(vehicle.lock?'ON':'OFF')};$('trac').onclick=()=>{vehicle.trac=!vehicle.trac;$('trac').textContent='TRAC '+(vehicle.trac?'ON':'OFF')};
 $('reverse').onclick=()=>{const v=vehicle.body.linvel();if(Math.hypot(v.x,v.z)<.5){vehicle.reverse=!vehicle.reverse;$('reverse').textContent=vehicle.reverse?'R':'D'}};
 $('hideControls').onclick=()=>{hidden=!hidden;$('hideControls').textContent=hidden?'Показать управление':'Скрыть управление'};
 addEventListener('keydown',e=>{if(e.code==='Escape')running?pause():resume();if(e.code==='KeyC')graphics.follow=!graphics.follow});
 $('view').addEventListener('dblclick',()=>running?pause():resume());document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)pause()});
 function loop(now){const dt=Math.min(.1,(now-prev)/1000);prev=now;if(running){acc+=dt;while(acc>=physics.timestep){map.update(vehicle.body.translation().z,vehicle.body);vehicle.tick(input.sample(),physics.timestep,p=>map.surfaceAt(p));physics.step();acc-=physics.timestep}}vehicle.sync(assets.car,assets.rig);graphics.draw(dt);requestAnimationFrame(loop)}
 requestAnimationFrame(loop)
}
boot().catch(error=>{$('status').textContent='Запуск остановлен. Непроверенные ресурсы или ошибка движка.';$('details').textContent=String(error);console.error(error)});