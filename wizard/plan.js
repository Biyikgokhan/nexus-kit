// SPDX-License-Identifier: GPL-3.0-or-later
import {assistantBrief,suggestion} from './guide.js';
const $=s=>document.querySelector(s);

export function setupPlan({read,say,msg,apply,download}){
  const paper=$('#paper'),ctx=paper.getContext('2d'),photos=[];
  let marked=false,pen=null,proposal,revision=0;
  function sync(){
    revision++;proposal=null;$('#proposal').hidden=true;
    $('#consent').checked=false;
    $('#prompt').value=assistantBrief({...read(),wishes:$('#wishes').value.trim()});
    $('#sheet').disabled=!marked&&!photos.length;
  }
  function clear(){
    ctx.fillStyle='#fff';ctx.fillRect(0,0,paper.width,paper.height);marked=false;
    $('#sketch').value='';sync();
  }
  clear();
  function point(e){
    const r=paper.getBoundingClientRect();
    return [(e.clientX-r.left)*paper.width/r.width,(e.clientY-r.top)*paper.height/r.height];
  }
  paper.onpointerdown=e=>{
    if(!e.isPrimary)return;
    pen=e.pointerId;paper.setPointerCapture(pen);
    ctx.beginPath();ctx.moveTo(...point(e));ctx.strokeStyle='#163f5d';ctx.lineWidth=6;ctx.lineCap='round';
  };
  paper.onpointermove=e=>{
    if(e.pointerId!==pen)return;
    ctx.lineTo(...point(e));ctx.stroke();marked=true;sync();
  };
  paper.onpointerup=paper.onpointercancel=()=>{pen=null;};
  $('#clear').onclick=clear;
  function fit(c,img,x,y,w,h){
    const scale=Math.min(w/img.width,h/img.height);
    const dw=img.width*scale,dh=img.height*scale;
    c.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
  }
  async function decode(f){
    if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>10485760)throw Error();
    const img=await createImageBitmap(f);
    const small=document.createElement('canvas');
    const scale=Math.min(1,1400/Math.max(img.width,img.height));
    small.width=Math.max(1,Math.round(img.width*scale));small.height=Math.max(1,Math.round(img.height*scale));
    small.getContext('2d').drawImage(img,0,0,small.width,small.height);img.close();return small;
  }
  function thumbs(){
    $('#references').replaceChildren();
    for(const img of photos){
      const b=document.createElement('button');b.type='button';b.append(img,'×');
      b.setAttribute('aria-label',say('Fotoğrafı kaldır','Remove photo')+' '+(photos.indexOf(img)+1));
      b.onclick=()=>{photos.splice(photos.indexOf(img),1);thumbs();};$('#references').append(b);
    }
    sync();
  }
  for(const id of ['sketch','photos'])$('#'+id).onchange=async e=>{
    const files=[...e.target.files];if(!files.length)return;
    e.target.value='';
    try{
      if(id==='photos' && files.length+photos.length>3)return msg(say('En çok üç fotoğraf seç.','Select up to three photos.'));
      const images=await Promise.all(files.map(decode));
      if(id==='sketch'){clear();fit(ctx,images[0],0,0,paper.width,paper.height);marked=true;sync();}
      else{photos.push(...images);thumbs();}
      msg(say('Yalnızca bu sekmede.','Only in this tab.'));
    }catch{msg(say('Görsel açılamadı. 10 MB altında JPEG, PNG veya WebP seç.','Choose a JPEG, PNG or WebP under 10 MB.'));}
  };
  function sheet(){
    const refs=[...(marked?[paper]:[]),...photos];if(!refs.length)return '';
    const out=document.createElement('canvas');out.width=1600;out.height=refs.length<=2?940:1440;
    const c=out.getContext('2d');c.fillStyle='white';c.fillRect(0,0,out.width,out.height);
    const w=refs.length===1?1600:800,h=refs.length<=2?940:720;
    refs.forEach((img,i)=>{
      const x=(i%2)*w,y=Math.floor(i/2)*h;
      c.fillStyle='#183c46';c.font='25px sans-serif';
      c.fillText(marked&&i===0?'PLAN ↑':say('Fotoğraf','Photo')+' '+(marked?i:i+1),x+22,y+40);
      fit(c,img,x+12,y+52,w-24,h-62);
    });
    return out.toDataURL('image/jpeg',.82);
  }
  $('#sheet').onclick=()=>{
    const data=sheet();if(!data)return;
    download('nexus-reference.jpg',Uint8Array.from(atob(data.split(',')[1]),v=>v.charCodeAt(0)),'image/jpeg');
  };
  $('#copy').onclick=async()=>{
    const t=$('#prompt');
    try{await navigator.clipboard.writeText(t.value);msg(say('Kopyalandı. Sohbetine yapıştır.','Copied. Paste into your chat.'));}
    catch{t.focus();t.select();msg(say('Metni kopyalamak için Ctrl/Cmd+C.','Press Ctrl/Cmd+C to copy.'));}
  };
  function review(){
    sync();
    const {room,language}=read();
    try{
      proposal=suggestion($('#reply').value,room.width,room.depth,language);
      const c=proposal.controls;
      const lines=c?[$('#start option[value="'+c.start+'"]').textContent+' · '+$('#pace option[value="'+c.speed+'"]').textContent+
        (c.jump?say(' · Zıpla',' · Jump'):'')+(c.nearby?say(' · Yakınlık',' · Nearby'):'')]:[];
      for(const o of proposal.items){
        const s=proposal.stories.find(t=>t.id===o.id);
        lines.push(o.label+' ('+o.x+', '+o.z+')'+(s?' · '+$('#action option[value="'+s.action+'"]').textContent+
          (s.prop?' · '+$('#prop option[value="'+s.prop+'"]').textContent:'')+' — '+s.text:''));
      }
      $('#summary').textContent=lines.join('\n');
      $('#proposal').hidden=false;msg('');
    }catch(e){msg(e.message);}
  }
  $('#wishes').oninput=$('#reply').oninput=sync;
  $('#review').onclick=review;
  $('#apply').onclick=()=>{if(proposal){apply(proposal);$('#reply').value='';sync();}};
  async function api(body){
    const r=await fetch('/__nexus/plan',{method:'POST',headers:{'Content-Type':'application/json','X-Nexus-Local':'1'},
      body:JSON.stringify(body),credentials:'omit',redirect:'error'});
    if(!r.ok)throw Error();return r.json();
  }
  if(import.meta.env.DEV && location.hostname==='127.0.0.1'){
    api({provider:'list'}).then(({providers})=>{
      for(const id of providers)$('#provider').add(new Option(id==='local'?'Ollama · 127.0.0.1':id==='openai'?'OpenAI':'Anthropic',id));
      $('#api').hidden=!providers.length;
    }).catch(()=>{});
    $('#provider').onchange=sync;
    $('#send').onclick=async()=>{
      if(!$('#consent').checked)return msg(say('Önce paylaşımı onayla.','Confirm sharing first.'));
      $('#send').disabled=true;$('#consent').checked=false;
      const ticket=revision;msg(say('Yerleşim bekleniyor…','Waiting for a layout…'));
      try{
        const {text}=await api({provider:$('#provider').value,brief:$('#prompt').value,image:sheet(),consent:true});
        if(ticket!==revision)return msg(say('Taslak değişti. Öneri uygulanmadı.','Draft changed. Suggestion discarded.'));
        $('#reply').value=text;review();
      }catch{msg(say('Öneri alınamadı. Sohbet seçeneğini kullanabilirsin.','No suggestion received. Try the chat option.'));}
      finally{$('#send').disabled=false;}
    };
  }
  return {sync,reset(){clear();photos.length=0;thumbs();$('#reply').value='';},
    map(items,active){
      const m=$('#map'),c=m.getContext('2d'),{width,depth}=read().room;
      c.drawImage(paper,0,0);
      c.strokeStyle='#dae6e6';c.lineWidth=1;
      for(let i=1;i<10;i++){c.beginPath();c.moveTo(i*80,0);c.lineTo(i*80,480);c.moveTo(0,i*48);c.lineTo(800,i*48);c.stroke();}
      items.forEach((o,i)=>{
        const x=Math.max(26,Math.min(774,(o.x/width+.5)*800)),y=Math.max(26,Math.min(454,(o.z/depth+.5)*480));
        c.fillStyle=active===i?'#e44425':'#103f52';c.beginPath();c.arc(x,y,24,0,Math.PI*2);c.fill();
        c.fillStyle='white';c.font='bold 26px sans-serif';c.textAlign='center';c.fillText(i+1,x,y+9);
      });
    }};
}
