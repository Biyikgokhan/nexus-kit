// SPDX-License-Identifier: GPL-3.0-or-later
// Local developer server only. No browser API keys, third-party proxies or saved requests.
const choice=(...values)=>({type:'string',enum:values});
const record=properties=>({type:'object',properties,required:Object.keys(properties),additionalProperties:false});
const fields={
  label:{type:'string',minLength:1,maxLength:80},x:{type:'number'},z:{type:'number'},
  story:{type:'string',minLength:1,maxLength:300}
};
const layoutSchema=record({
  controls:record({start:choice('overview','walk'),speed:choice('slow','normal','fast'),jump:{type:'boolean'},nearby:{type:'boolean'}}),
  items:{type:'array',minItems:1,maxItems:12,items:{anyOf:[
    record({type:choice('table'),...fields,prop:{anyOf:[{type:'null'},choice('speaker','interface','printer')]},action:choice('story','chime','light','music')}),
    record({type:choice('frame','plant','seat','portal'),...fields,action:choice('story','chime','light')})
  ]}}
});
export async function requestLayout(provider,brief,image,env=process.env,send=fetch) {
  if(!['openai','anthropic','local'].includes(provider)||typeof brief!=='string'||!brief||brief.length>4000||
    typeof image!=='string'||image.length>3500000||image&&!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(image))
    throw Error('Invalid request');
  if(provider==='local'){
    // Fixed loopback destination. No user-supplied endpoint or cloud credentials.
    const model=env.NEXUS_OLLAMA_MODEL;
    if(!model||/cloud/i.test(model))throw Error('Choose a local model');
    const metadata=await send('http://127.0.0.1:11434/api/show',{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(10000),
      headers:{'Content-Type':'application/json'},body:JSON.stringify({model})
    });
    if(!metadata.ok)throw Error('Local model unavailable');
    const info=await metadata.json();
    if(info.remote_model||info.remote_host)throw Error('Choose an installed local model');
    const message={role:'user',content:brief};
    if(image)message.images=[image.split(',')[1]];
    const result=await send('http://127.0.0.1:11434/api/chat',{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(120000),
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({model,stream:false,format:layoutSchema,messages:[message],
        ...(info.capabilities?.includes('thinking')?{think:false}:{}),options:{temperature:0.2,num_predict:2400}})
    });
    if(!result.ok)throw Error('Local model unavailable');
    return (await result.json()).message?.content||'';
  }
  const open=provider==='openai';
  const prefix=open?'NEXUS_OPENAI':'NEXUS_ANTHROPIC';
  const key=env[prefix+'_KEY'],model=env[prefix+'_MODEL'];
  if(!key||!model)throw Error('Provider unavailable');
  const url=open?'https://api.openai.com/v1/responses':'https://api.anthropic.com/v1/messages';
  const headers=open?{Authorization:'Bearer '+key}:{'x-api-key':key,'anthropic-version':'2023-06-01'};
  const content=open?[{type:'input_text',text:brief}]:[{type:'text',text:brief}];
  if(image)content.push(open?{type:'input_image',image_url:image}:
    {type:'image',source:{type:'base64',media_type:'image/jpeg',data:image.split(',')[1]}});
  const messages=[{role:'user',content}];
  const payload=open?{model,input:messages,store:false,max_output_tokens:2400}:{model,messages,max_tokens:2400};
  const r=await send(url,{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(payload),
    signal:AbortSignal.timeout(60000),redirect:'error'});
  if(!r.ok)throw Error('Provider error');
  const j=await r.json();
  const reply=open?j.output?.flatMap(m=>m.content||[]):j.content;
  return reply?.map(c=>c.text||'').join('') || '';
}

export function localAssistant(env=process.env,send=fetch) {
  return {name:'nexus-local-assistant',configureServer(server) {
    server.middlewares.use('/__nexus/plan',async(req,res)=>{
      const host=req.headers.host,origin=req.headers.origin;
      res.setHeader('Content-Type','application/json');
      res.setHeader('Cache-Control','no-store');
      const finish=(status,value)=>{res.statusCode=status;res.end(JSON.stringify(value));};
      if(!/^127\.0\.0\.1:\d+$/.test(host)||origin!=='http://'+host||req.method!=='POST'||
        req.headers['content-type']!=='application/json'||req.headers['x-nexus-local']!=='1')
        return finish(403,{error:'local only'});
      try {
        let raw='';
        req.setEncoding('utf8');
        for await(const chunk of req){raw+=chunk;if(raw.length>3600000)return finish(413,{error:'size'});}
        const {provider,brief,image,consent}=JSON.parse(raw);
        if(provider==='list')return finish(200,{providers:['local','openai','anthropic'].filter(p=>p==='local'?env.NEXUS_OLLAMA_MODEL&&!/cloud/i.test(env.NEXUS_OLLAMA_MODEL):env['NEXUS_'+p.toUpperCase()+'_KEY']&&env['NEXUS_'+p.toUpperCase()+'_MODEL'])});
        if(consent!==true)return finish(400,{error:'consent'});
        const text=await requestLayout(provider,brief,image,env,send);
        return finish(200,{text});
      } catch {return finish(502,{error:'No layout received'});}
    });
  }};
}
