import './style.css';
import atelier from './atelier.jpg?inline';
import studio from './fudo.jpg?inline';
import {player} from '../templates/site/src/experience.js';
import { zipSync, strToU8 } from 'fflate';
import { createWorld } from '../templates/site/src/world.js';
import { starterFiles } from '../lib/starter.mjs';
import { readySiteFiles } from '../lib/ready-site.mjs';
import readyRuntime from 'virtual:nexus-ready-runtime';
import { slug } from '../lib/manifest.mjs';
import license from '../LICENSE-APACHE?raw';

const sources = Object.fromEntries(Object.entries(import.meta.glob('../templates/site/**/*', {query:'?raw',import:'default',eager:true})).map(([p,s])=>[p.replace('../templates/site/',''),s]));
sources['public/.nojekyll']=''; sources.LICENSE=license;
const $=s=>document.querySelector(s), message=$('#message');
import sample from '../templates/sound-room.json';
import {fromPlan, offlinePage} from './guide.js';
import {setupPlan} from './plan.js';


const all=s=>document.querySelectorAll(s);
let step=0,language=new URLSearchParams(location.search).get('lang')==='en'?'en':'tr';
let world,active=0,options={},extraLinks=[],relation='portal',stories=[],counter=0;
let items=[
  {id:'desk',type:'table',x:-1,z:-1,label:''},
  {id:'chair',type:'seat',x:1.6,z:1,label:''},
  {id:'leaf',type:'plant',x:-2.6,z:1.45,label:''},
  {id:'art',type:'frame',x:0,z:-2.8,label:''}
];
const say=(tr,en)=>language==='tr'?tr:en;
const msg=text=>{message.textContent=text;};
const value=id=>$('#'+id).value.trim();
const typeName=type=>$('#item-type option[value="'+type+'"]').textContent;
const selected=()=>items[active];
const storyFor=o=>stories.find(s=>s.id===o.id);
const display=o=>o.label||typeName(o.type);
const dimensions=()=>({width:Number(value('width')),depth:Number(value('depth'))});

$('#atelier-shot').src=atelier;$('#studio-shot').src=studio;
function setControls({start,speed,nearby,jump}){
  $('#start').value=start;$('#pace').value=speed;
  $('#nearby').checked=nearby;$('#jump').checked=jump;
}
function read(){
  return {...options,language,name:value('name'),kind:value('kind'),description:value('description'),
    url:value('url')||'https://preview.invalid/',stories,
    controls:{start:value('start'),speed:value('pace'),nearby:$('#nearby').checked,jump:$('#jump').checked},
    room:{...dimensions(),items:items.map(o=>({...o,label:display(o)}))},
    links:[...(value('link-url')?[{object:value('link-label'),relation,url:value('link-url')}]:[]),...extraLinks]};
}

function refresh(){
  const p=read(),{width,depth}=p.room;
  $('#title').textContent=p.name;
  $('#size').textContent=width+' × '+depth+' m';
  if(width>=3&&width<=16&&depth>=3&&depth<=16) world?.update(p);
  if(step===2)plan.map(items,active);
  if(step===3)destinations();
}
function destinations(){
  const p=read(),list=$('#destinations');
  list.replaceChildren();
  $('#warning').textContent=!value('url')||/\.(example|invalid|test)(?:\/|$)/.test(p.url)
    ? say('Yerel taslak. Yayından önce kendi site adresini ekle.','Local draft. Add your website address before publishing.'):'';
  for(const link of [...extraLinks,...items.filter(o=>o.target),...stories.filter(s=>s.product).map(s=>s.product),...stories.filter(s=>s.action==='music').map(s=>({label:'♫',url:s.music}))]){
    const line=document.createElement('p');
    line.textContent=[link.disclosure||link.label||link.object,link.target||link.url].join(' · ');
    if(extraLinks.includes(link)){
      const b=document.createElement('button');b.textContent=say('Kaldır','Remove');b.type='button';
      b.onclick=()=>{extraLinks=extraLinks.filter(l=>l!==link);destinations();};line.append(b);
    }
    list.append(line);
  }
}
function edit(){
  const o=selected();
  $('#selected').replaceChildren(...items.map((it,i)=>new Option((i+1)+' · '+display(it),String(i))));
  $('#selected').value=String(active);
  $('#item-edit').hidden=!o;
  if(!o)return;
  const story=storyFor(o);
  const {width,depth}=dimensions();
  for(const [axis,bound] of [['x',width/2],['z',depth/2]]){
    const range=$('#'+axis);range.min=-bound;range.max=bound;range.value=o[axis];
  }
  $('#label').value=o.label;$('#label').placeholder=typeName(o.type);
  $('#story').value=story?.text||'';$('#prop-field').hidden=o.type!=='table';
  $('#prop').value=story?.prop||'';$('#target').value=o.target||'';
  $('#action').value=story?.action||'story';
  $('#music').value=story?.music||'';
  $('#music-box').hidden=value('action')!=='music';
  $('#shop-url').value=story?.product?.url||'';
  $('#disclosure').value=story?.product?.disclosure||'';
  $('#shop').hidden=o.type==='portal'&&!story?.product;
  $('#shop').open=!!story?.product;
  productControls(story);
}
function productControls(story){
  $('#product').replaceChildren();
  if(story?.product){
    const b=document.createElement('button');b.type='button';b.textContent=say('Ürün bağlantısını kaldır','Remove product link');
    b.onclick=()=>{$('#shop-url').value=$('#disclosure').value='';changeStory();edit();};
    $('#product').append(story.product.disclosure+' · '+story.product.url,b);
  }
}
function changeStory(){
  const o=selected(), old=storyFor(o);
  stories=stories.filter(s=>s!==old);
  const action=value('action');
  $('#music-box').hidden=action!=='music';
  const product=value('shop-url')||value('disclosure')?{url:value('shop-url'),disclosure:value('disclosure')}:null;
  if(action!=='story'||value('story')||value('prop')||product)
    stories.push({id:o.id,text:value('story'),action,...(action==='music'?{music:value('music')} : {}),...(value('prop')?{prop:value('prop')}:{ }),
      ...(product?{product}:{})});
  productControls(storyFor(o));
  refresh();
}
$('#shop-url').oninput=$('#disclosure').oninput=$('#story').oninput=$('#prop').onchange=$('#music').oninput=changeStory;
$('#action').onchange=()=>{
  if(!value('story')&&value('action')!=='story')$('#story').value=$('#action').selectedOptions[0].textContent;
  changeStory();
};
$('#label').oninput=e=>{
  selected().label=e.target.value;
  $('#selected').options[active].text=(active+1)+' · '+display(selected());
};
$('#target').oninput=()=>{selected().target=value('target');};
for(const axis of ['x','z'])$('#'+axis).oninput=e=>{selected()[axis]=Math.round(Number(e.target.value)*100)/100;refresh();};
$('#selected').onchange=e=>{active=Number(e.target.value);edit();refresh();};
$('#add').onclick=()=>{
  if(items.length>=24)return msg(say('En fazla 24 eşya.','Limit of 24 objects.'));
  let id;do{id='piece-'+(++counter);}while(items.some(o=>o.id===id));
  items.push({id,type:value('item-type'),label:'',x:0,z:0});
  active=items.length-1;edit();refresh();
};
$('#remove').onclick=()=>{
  stories=stories.filter(s=>s.id!==selected().id);items.splice(active,1);active=0;edit();refresh();
};
$('#map').onclick=e=>{
  if(!selected())return;
  const r=e.currentTarget.getBoundingClientRect(),{width,depth}=dimensions();
  Object.assign(selected(),fromPlan((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,width,depth));
  edit();refresh();
};
function download(name,data,type){
  const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');
  a.href=url;a.download=name;a.textContent=say('İndirmeyi aç · ','Open download · ')+name;
  message.replaceChildren(a);a.click();setTimeout(()=>URL.revokeObjectURL(url),120000);
}
function show(next){
  if(next>0 && (value('name').length<2 || !$('#name').checkValidity()))return msg(say('Odaya en az iki harfli bir isim ver.','Choose a room name with at least two letters.'));
  if(next>=2 && (!$('#width').reportValidity()||!$('#depth').reportValidity()))return;
  if(next===3){
    try{
      for(const story of stories){
        try{
          if(!story.text)throw Error(say('Eşyana kısa bir hikâye ekle.','Add a short story to your object.'));
          if(story.product&&(!story.product.disclosure||!story.product.url||items.find(o=>o.id===story.id)?.target))
            throw Error(say('Ürün adresi ve açıklamasını doldur, geçit adresini boş bırak.','Provide the product URL and disclosure and leave the portal blank.'));
          if(story.action==='music'){
            try{player(story.music);}catch{throw Error(say('Spotify veya SoundCloud paylaşım adresini kontrol et. Kısa bağlantı yerine tam adres kullan.','Check the Spotify or SoundCloud share link. Use the full URL.'));}
          }
        }catch(e){
          active=items.findIndex(o=>o.id===story.id);show(2);
          const input=!story.text?'story':story.action==='music'&&e.message.includes('Spotify')?'music':'shop-url';
          $('#'+input).focus();
          throw e;
        }
      }
      starterFiles(read(),sources);
    }catch(e){return msg(e.message);}
  }
  step=next;
  all('[data-panel]').forEach(el=>el.hidden=Number(el.dataset.panel)!==step);
  all('[data-step]').forEach(b=>b.setAttribute('aria-current',Number(b.dataset.step)===step?'step':'false'));
  $('#previous').hidden=step===0;$('#next').hidden=step===3;
  $('#next').textContent=[say('Krokiye geç','Add a plan'),say('Eşyaları düzenle','Arrange objects'),say('Odamı tamamla','Finish room')][step]+' →';
  msg('');edit();refresh();
  if(step===1)plan.sync();
  if(next>0&&matchMedia('(max-width:860px)').matches)$('#form').scrollIntoView({block:'start'});
  else window.scrollTo(0,0);
}
function translate(){
  document.documentElement.lang=language;document.title=say('Nexus Kit — Odanı kur','Nexus Kit — Build your room');
  $('#language').value=language;
  all('[data-tr]').forEach(el=>el.textContent=el.dataset[language]);
  for(const [id,tr,en] of [['name','Benim odam','My room'],['description','Burada müzik yapıyorum.','This is where I make music.']])
    if(!$('#'+id).dataset.edited)$('#'+id).value=say(tr,en);
  for(const [id,tr,en] of [['world','3B önizleme','3D preview'],['item-type','Eşya türü','Object type'],['paper','Kroki çiz','Draw sketch'],['map','Yerleşim','Plan'],['language','Dil','Language']])
    $('#'+id).setAttribute('aria-label',say(tr,en));
  show(step);
}
function importRoom(p){
  const clean=JSON.parse(starterFiles(p,sources)['place.json']);
  const {id,palette,translations,room,links}=clean;
  setControls(clean.controls);
  options={id,palette,translations};stories=clean.stories;items=room.items;active=0;
  for(const key of ['name','url','kind','description']){$('#'+key).value=clean[key];$('#'+key).dataset.edited='true';}
  $('#width').value=room.width;$('#depth').value=room.depth;
  relation=links[0]?.relation||'portal';extraLinks=links.slice(1);
  $('#link-label').value=links[0]?.object||'';$('#link-url').value=links[0]?.url||'';
  plan.reset();show(2);msg(say('Yedek açıldı. Bağlantıları gözden geçir.','Backup loaded. Review all links.'));
}
$('#import').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  try {
    if(f.size>262144)throw Error(say('Yedek 256 KB altında olmalı.','Backup must be under 256 KB.'));
    importRoom(JSON.parse(await f.text()));
  }catch(err){msg(err instanceof SyntaxError?say('Bu yedek okunamadı.','Unreadable backup.'):err.message);}
  e.target.value='';
};
function visit(p){
  try{
    const html=offlinePage(readySiteFiles(p,sources,readyRuntime));
    const dialog=$('#tour');
    dialog.querySelector('b').textContent=say('Önizleme · Dış bağlantılar kapalı','Preview · External links disabled');
    dialog.querySelector('iframe').srcdoc=html.replace('<body>','<body><script>document.addEventListener("click",e=>{if(e.target.closest("a"))e.preventDefault()},true);<\/script>').replace('<head>','<head><meta name="nexus-offline" content="1"><meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;; style-src &apos;unsafe-inline&apos;; script-src &apos;unsafe-inline&apos;; img-src data: blob:">');
    dialog.showModal();
  }catch(e){msg(e.message);}
}
$('#tour').onclose=()=>{$('#tour iframe').removeAttribute('srcdoc');};
$('#close').onclick=()=>$('#tour').close();
$('#sample').onclick=()=>visit({...sample,language});
$('#visit').onclick=()=>visit(read());
$('#try').onclick=()=>{
  show(3);
  if(step===3){show(2);visit(read());}
};
$('#home').onclick=()=>world?.move('home');
$('#save').onclick=()=>{try{download('place.json',starterFiles(read(),sources)['place.json'],'application/json');}catch(e){msg(e.message);}};
for(const id of ['download','download-source'])$('#'+id).onclick=()=>{
  try{
    const p=read(),files=id==='download'?readySiteFiles(p,sources,readyRuntime):starterFiles(p,sources);
    download(slug(p.name)+(id==='download'?'-site.zip':'-source.zip'),zipSync(Object.fromEntries(Object.entries(files).map(([path,data])=>[path,strToU8(data)]))),'application/zip');
  }catch(e){msg(e.message);}
};
const plan=setupPlan({read,say,msg,download,apply(next){
  items=next.items;active=0;stories=next.stories;
  if(next.controls)setControls(next.controls);
  show(2);
  const incomplete=stories.find(s=>s.action==='music');
  if(incomplete){
    active=items.findIndex(o=>o.id===incomplete.id);edit();refresh();
    $('#music').focus();
    msg(say('Kendi müzik bağlantını ekle veya üç notayı seç.','Add your own music link or choose three notes.'));
  }
}});
function route(pro){
  $('#simple').setAttribute('aria-pressed',String(!pro));
  $('#pro').setAttribute('aria-pressed',String(pro));
  $('#dev-guide').hidden=!pro;
  $('[data-panel="3"] details').open=pro;
  if(!pro)$('#name').focus();
}
$('#pro').onclick=()=>route(true);
$('#simple').onclick=()=>route(false);
$('#source-now').onclick=()=>$('#download-source').click();

function example(music){
  if(items.length>=24)return msg(say('En fazla 24 eşya.','Limit of 24 objects.'));
  show(2);
  if(step!==2)return;
  const {width,depth}=dimensions();
  const candidates=[];
  for(let z=depth/2-.9;z>=-depth/2+.7;z-=.45)
    for(let x=-width/2+.85;x<=width/2-.85;x+=.45)
      if(items.every(o=>Math.abs(o.x-x)>1.5||Math.abs(o.z-z)>1))
        candidates.push({x,z,score:Math.hypot(x,z-.3)});
  const pos=candidates.sort((a,b)=>a.score-b.score)[0];
  if(!pos)return msg(say('Önce masaya yer aç veya mevcut bir masayı seç.','Make room for a desk or choose an existing one.'));
  $('#item-type').value='table';$('#add').click();
  Object.assign(selected(),{x:+pos.x.toFixed(2),z:+pos.z.toFixed(2),label:music?say('Müzik köşesi','Listening spot'):say('Ses masası','Sound desk')});
  $('#prop').value='speaker';$('#action').value=music?'music':'chime';
  $('#story').value=music?say('Çalışırken dinlediğim set.','My studio playlist.'):say('Bu üç notayla başladım.','I started with these three notes.');
  $('#start').value=music?'overview':'walk';$('#nearby').checked=true;
  changeStory();edit();refresh();
  if(music)$('#music').focus();
  else $('#movement').scrollIntoView({block:'center'});
  msg(music?say('Tam paylaşım bağlantını ekle.','Add a full sharing URL.'):say('Odamı tamamla → Odamı gez. Ses masasını seç ve üç notayı dinle.','Finish room → Visit my room. Pick the sound desk to play three notes.'));
}
$('#atelier-preset').onclick=()=>example(false);
$('#studio-preset').onclick=()=>example(true);
all('[data-step]').forEach(b=>b.onclick=()=>show(Number(b.dataset.step)));
$('#previous').onclick=()=>show(step-1);$('#next').onclick=()=>show(step+1);
$('#language').onchange=e=>{language=e.target.value;translate();plan.sync();};
$('#form').onsubmit=e=>e.preventDefault();
$('#form').addEventListener('input',e=>{
  if(['name','description'].includes(e.target.id)){
    e.target.dataset.edited='true';
    if(options.translations)for(const lang of Object.keys(options.translations))delete options.translations[lang][e.target.id];
    $('#title').textContent=value('name');
  }
  if(['width','depth'].includes(e.target.id)){refresh();plan.sync();}
  if(['url','link-url','link-label'].includes(e.target.id))destinations();
});
for(const id of ['width','depth']){
  $('#'+id).required=true;
  $('#'+id).onchange=()=>{
    const {width,depth}=dimensions();
    if(width>=3&&depth>=3&&width<=16&&depth<=16){
      for(const o of items){
        o.x=Math.max(-width/2,Math.min(width/2,o.x));
        o.z=Math.max(-depth/2,Math.min(depth/2,o.z));
      }
      refresh();
    }
  };
}
translate();
try{world=createWorld($('#world'),read());}catch{$('#fallback').hidden=false;$('#world').hidden=true;$('#home').hidden=true;}
