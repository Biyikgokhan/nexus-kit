// SPDX-License-Identifier: Apache-2.0
import {player} from './experience.js';
const $=s=>document.querySelector(s);
let audio;
function chime(){
  audio??=new AudioContext();
  audio.resume();
  for(const [i,hz] of [392,494,587].entries()){
    const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.14;
    osc.frequency.value=hz;osc.connect(gain).connect(audio.destination);
    gain.gain.setValueAtTime(.001,t);
    gain.gain.exponentialRampToValueAtTime(.09,t+.02);
    gain.gain.exponentialRampToValueAtTime(.001,t+.65);
    osc.start(t);osc.stop(t+.7);
  }
}

export function interaction(story,detail,world,tr){
  if(!story?.action||story.action==='story')return;
  const btn=document.createElement('button');
  detail.append(btn);
  if(story.action==='light'){
    btn.textContent=tr?'Işığı aç / kapat':'Toggle the light';
    btn.disabled=!world;
    btn.onclick=()=>world.light(story.id);
  }else if(story.action==='chime'){
    btn.textContent=tr?'Üç notayı dinle':'Play three notes';
    btn.onclick=chime;
  }else if(story.action==='music'){
    const service=player(story.music);
    const preview=!!document.querySelector('meta[name="nexus-offline"]');
    const warning=document.createElement('small');
    warning.textContent=preview?(tr?'Çevrimdışı turda oynatıcı kapalı.':'The offline tour keeps the player off.'):
      (tr?'Yüklediğinde bu servis IP adresini görür ve çerez kullanabilir.':'Loading shares your IP with the service and may set cookies.');
    btn.before(warning);
    btn.textContent=service.name+(tr?' oynatıcısını yükle':' · Load player');
    btn.disabled=preview;
    const link=document.createElement('a');
    link.href=service.url;link.target='_blank';link.rel='noopener noreferrer';link.referrerPolicy='no-referrer';
    link.textContent=service.name+' ↗';detail.append(link);
    btn.onclick=()=>{
      const frame=document.createElement('iframe');
      frame.title=service.name;
      frame.referrerPolicy='no-referrer';
      frame.allow='encrypted-media';
      frame.src=service.src;
      btn.replaceWith(frame);
      const stop=document.createElement('button');
      stop.textContent=tr?'Oynatıcıyı kapat':'Close player';
      stop.onclick=()=>{frame.replaceWith(btn);stop.remove();};
      frame.after(stop);
    };
  }
}

export function bindVisitor(world,place,move,select){
  const stage=$('#world'), keys=new Set(), buttons=new Map();
  const near=$('#near');
  let last=0,frame=0,air=false,jump=false;
  function stop(){
    keys.clear();buttons.clear();jump=false;
    if(!air){cancelAnimationFrame(frame);frame=0;}
  }
  function advance(time){
    frame=0;
    const held=k=>keys.has(k)?1:0;
    const touch=k=>Number([...buttons.values()].includes(k));
    const input={forward:held('w')+held('arrowup')-held('s')-held('arrowdown')+touch('forward')-touch('back'),
      side:held('d')-held('a'),turn:held('arrowleft')-held('arrowright')+touch('left')-touch('right'),
      run:!!held('shift'),jump};
    air=world.tick(input,Math.max(0,time-last)/1000);
    jump=false;last=time;
    if(air||keys.size||buttons.size)frame=requestAnimationFrame(advance);
  }
  function start(){
    if(!frame){last=performance.now();frame=requestAnimationFrame(advance);}
  }
  function enter(){if($('#steps').hidden)move('walk');return !$('#steps').hidden;}
  stage.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const k=e.key.toLowerCase();
    if(k==='escape'){e.preventDefault();stop();move('home');return;}
    if(!['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown','shift','e',' '].includes(k))return;
    if(k===' '&&!place.controls?.jump)return;
    if(k==='shift'&&$('#steps').hidden)return;
    e.preventDefault();
    if(e.repeat||!enter())return;
    if(k==='e'){world.aim();return;}
    if(k===' ')jump=true;
    else keys.add(k);
    start();
  };
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur',stop);
  stage.addEventListener('blur',stop);
  document.addEventListener('visibilitychange',stop);
  $('#jump').hidden=!place.controls?.jump;
  $('#jump').onclick=()=>{stage.focus({preventScroll:true});jump=true;start();};
  for(const b of document.querySelectorAll('#steps [data-move]')){
    let pressed=0;
    b.onpointerdown=e=>{
      if(e.button!==0)return;
      e.preventDefault();stage.focus({preventScroll:true});b.setPointerCapture(e.pointerId);
      pressed=performance.now();buttons.set(e.pointerId,b.dataset.move);start();
    };
    b.onpointerup=()=>{if(performance.now()-pressed<110)move(b.dataset.move);};
    b.onlostpointercapture=e=>buttons.delete(e.pointerId);
    b.onclick=e=>{if(!e.detail)move(b.dataset.move);};
  }
  near.onclick=()=>select(near.dataset.id);
  return stop;
}
