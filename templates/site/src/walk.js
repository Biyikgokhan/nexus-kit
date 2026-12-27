// SPDX-License-Identifier: Apache-2.0
const halfSize = {table:[.7,.4],seat:[.65,.38],plant:[.5,.5],frame:[.55,.1],portal:[.50,.24]};

export function clearAt(room, x, z) {
  const radius = .24;
  if (Math.abs(x) > room.width/2-radius-.06 || Math.abs(z) > room.depth/2-radius-.06) return false;
  return room.items.every(o => {
    const [w,d] = halfSize[o.type];
    return Math.abs(x-o.x) >= w+radius || Math.abs(z-o.z) >= d+radius;
  });
}

export function entrance(room) {
  for (let z=room.depth/2-.4;z>-room.depth/2;z-=.3)
    for (let x=0;x<room.width/2;x+=.3)
      for (const side of [1,-1]) if (clearAt(room,x*side,z)) return {x:x*side,z};
}

// Substeps prevent skipping a thin frame or a corner.
export function step(room, position, yaw, distance) {
  const next = {...position};
  const count = Math.ceil(Math.abs(distance)/.05);
  for (let i=0;i<count;i++) {
    const x=next.x-Math.sin(yaw)*distance/count, z=next.z-Math.cos(yaw)*distance/count;
    // Resolve axes separately so diagonal motion slides along a wall or desk.
    if(clearAt(room,x,next.z))next.x=x;
    if(clearAt(room,next.x,z))next.z=z;
  }
  return next;
}

export function motion(room,body,input,elapsed,speed='normal') {
  const dt=Math.max(0,Math.min(.05,elapsed));
  const {side=0,forward=0,turn=0,run=false,jump=false}=input;
  const yaw=body.yaw+turn*dt*2;
  const length=Math.hypot(side,forward);
  const pace=({slow:1.2,normal:2.1,fast:3}[speed]||2.1)*(run?1.65:1);
  const next=step(room,body,yaw-Math.atan2(side,forward),Math.min(1,length)*dt*pace);
  // Jump changes eye level only. Feet keep the same collision footprint.
  const v=(jump&&!body.height?3.6:body.v||0)-12*dt;
  const height=Math.max(0,(body.height||0)+v*dt);
  return {...next,yaw,height,v:height?v:0};
}

export function nearest(room,stories,body) {
  let best,range=2.15;
  for(const o of room.items){
    if(!o.target&&!stories.some(s=>s.id===o.id))continue;
    const d=Math.hypot(body.x-o.x,body.z-o.z);
    if(d<range){range=d;best=o;}
  }
  return best;
}
