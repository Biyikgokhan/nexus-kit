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
    if (!clearAt(room,x,z)) break;
    Object.assign(next,{x,z});
  }
  return next;
}
