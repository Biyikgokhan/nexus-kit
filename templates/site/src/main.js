// SPDX-License-Identifier: Apache-2.0
import place from '../place.json';
import {createWorld} from './world.js';
import {ui} from './i18n.js';
import {collectLinks, https} from './place.js';
import './style.css';
import {bindVisitor,interaction} from './visitor.js';

const $ = s=>document.querySelector(s);
let language=place.language==='tr'?'tr':'en', state='ready', active, world;
const nav=$('#links'), detail=$('#detail'), items=place.room.items;
const choices=items.filter(o=>o.target || place.stories?.some(s=>s.id===o.id));
const links=new Map(collectLinks(place.links,items).map(l=>[l.url,l]));
function external(url,label,product=false) {
  const a=document.createElement('a');
  a.href=https(url);
  a.textContent=label+' · '+a.host+' ↗';
  a.rel='noopener noreferrer'+(product?' nofollow sponsored':'');
  a.referrerPolicy='no-referrer';
  if (product) a.target='_blank';
  return a;
}
nav.replaceChildren();
for (const link of links.values()) nav.append(external(link.url,link.object||link.relation));

function select(id) {
  const item=choices.find(o=>o.id===id);
  if (!item) return;
  active=id;
  const story=place.stories?.find(s=>s.id===id), words=ui[language];
  for (const b of $('#choices').children) b.setAttribute('aria-pressed',String(b.dataset.id===id));
  detail.replaceChildren();
  detail.hidden=false;
  function line(tag,text) {
    const el=document.createElement(tag);
    el.textContent=text;
    detail.append(el);
  }
  line('strong',item.label||item.type);
  if (story) line('p',story.text);
  interaction(story,detail,world,language==='tr');
  if (item.target) detail.append(external(item.target,words.enter));
  if (story?.product) {
    line('small',words.product+' · '+story.product.disclosure);
    detail.append(external(story.product.url,words.visit,true));
  }
}
$('#objects').hidden=!choices.length;
for (const item of choices) {
  const b=document.createElement('button');
  b.dataset.id=item.id;
  b.textContent=item.label || item.type;
  b.setAttribute('aria-pressed','false');
  b.onclick=()=>{
    select(item.id);
    if (detail.getBoundingClientRect().bottom>innerHeight) detail.scrollIntoView({block:'nearest'});
  };
  $('#choices').append(b);
}
function metrics(m) {
  const words=ui[language];
  const next=m.triangles.toLocaleString(language)+' '+words.triangles+' · '+m.drawCalls+' '+words.calls;
  if($('#metrics').textContent!==next)$('#metrics').textContent=next;
}
let lastMetrics;
function translate(){
  const words=ui[language],content=place.translations?.[language]||{};
  document.documentElement.lang=language; document.title=content.name||place.name;
  $('#name').textContent=document.title; $('#story').textContent=content.description||place.description;
  $('#language').value=language; $('#language').setAttribute('aria-label',words.language);
  document.querySelectorAll('[data-ui]').forEach(el=>el.textContent=words[el.dataset.ui]);
  document.querySelectorAll('#steps button').forEach(el=>el.setAttribute('aria-label',words[el.dataset.move||'jump']));
  $('#world').setAttribute('aria-label',words.world); nav.setAttribute('aria-label',words.links);
  if(!links.size) nav.textContent=words.empty;
  $('#status').textContent=words[state];
  if (active) select(active);
  if(lastMetrics) metrics(lastMetrics);
}
$('#language').onchange=e=>{language=e.target.value;translate();};
translate();
function move(action) {
  if (!world || state==='loaded') return;
  const ok=world.move(action);
  const walking=action!=='home' && ok;
  $('#reticle').hidden=$('#steps').hidden=!walking;
  $('#controls [data-move="walk"]').hidden=walking;
  state=walking?'walking':ok===false?'blocked':'ready';
  $('#status').textContent=ui[language][state];
  if (action==='walk' && walking) $('#world').focus({preventScroll:true});
}
try {
  world=createWorld($('#world'),place,m=>{lastMetrics=m;metrics(m);},id=>{
    if (!choices.some(o=>o.id===id)) return;
    select(id);
    if (detail.getBoundingClientRect().bottom>innerHeight)
      detail.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  },item=>{
    const b=$('#near');
    b.hidden=!item;
    if(item&&b.dataset.id!==item.id){b.dataset.id=item.id;b.textContent='E · '+(item.label||item.type);}
  });
  $('#controls').hidden=false;
  for(const b of document.querySelectorAll('[data-move]')) b.onclick=()=>move(b.dataset.move);
  const stop=bindVisitor(world,place,move,id=>{
    select(id);detail.scrollIntoView({block:'nearest'});
  });
  if(place.controls?.start==='walk')move('walk');
  const model=$('#model');
  model.hidden=false;
  model.onclick=async()=>{
    model.disabled=true;
    try {
      await world.loadModel(new URL('models/place.glb',document.baseURI).href);
      stop();$('#reticle').hidden=true;
      state='loaded';
      $('#controls').hidden=true;
    } catch { state='missing'; }
    finally {model.disabled=false;translate();}
  };
} catch {
  state='unavailable'; $('#stage').hidden=true; translate();
}
