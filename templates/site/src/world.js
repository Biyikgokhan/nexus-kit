// SPDX-License-Identifier: Apache-2.0
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

import {addProp} from './props.js';
import {entrance, step} from './walk.js';

export function createWorld(container, place, onMetrics = () => {}, onPick) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  container.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(10, 9, 12);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.5, 0);
  controls.maxPolarAngle = Math.PI / 2.08;
  controls.minDistance = 4; controls.maxDistance = 30;
  controls.update();
  scene.add(new THREE.HemisphereLight(0xf6ebd6, 0x294341, 2.2));
  const sun = new THREE.DirectionalLight(0xffdec0, 3);
  sun.position.set(3, 10, 6); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 });
  sun.shadow.bias = -0.001; scene.add(sun);
  let group, paletteMaterials = [], disposed = false;
  const release = root => {
    const geometries = new Set(), materials = new Set(), textures = new Set();
    root.traverse(o => { if (o.geometry) geometries.add(o.geometry); for (const m of o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []) { materials.add(m); for (const v of Object.values(m)) if (v?.isTexture) textures.add(v); } });
    geometries.forEach(g => g.dispose()); textures.forEach(t => t.dispose()); materials.forEach(m => m.dispose());
  };
  function render() { if (disposed) return; renderer.render(scene, camera); onMetrics({ triangles: renderer.info.render.triangles, drawCalls: renderer.info.render.calls }); }
  let walking, yaw=0, overview=true, modelLoaded=false;
  function resize() { const w = container.clientWidth, h = container.clientHeight; if (!w || !h) return; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); if(overview && group) home(); else render(); }
  const observer = new ResizeObserver(resize); observer.observe(container);
  controls.addEventListener('change', render);
  const canvas = renderer.domElement;
  controls.addEventListener('start',()=>{ overview=false; });
  function home() {
    overview=true; walking=null; controls.enabled=true;
    const {width=8,depth=6} = place.room || {};
    controls.target.set(0,.88,0);
    const span = Math.max((width*.93+depth*.41)/camera.aspect, (width*.4+depth*.92)*.59+2.4);
    const distance = span*(camera.aspect<1.2?1.78:1.65);
    controls.maxDistance = Math.max(30,distance*1.3);
    camera.position.copy(controls.target).addScaledVector(new THREE.Vector3(.42,.69,1).normalize(),distance);
    controls.update(); render();
  }
  function move(action) {
    if (action==='home') { home(); return; }
    if (!walking) {
      walking=entrance(place.room);
      if (!walking) return false;
      overview=false; controls.enabled=false; yaw=0;
    }
    if (action==='left') yaw+=Math.PI/10;
    if (action==='right') yaw-=Math.PI/10;
    if (action==='forward'||action==='back') walking=step(place.room,walking,yaw,action==='forward' ? .34 : -.34);
    camera.position.set(walking.x,1.54,walking.z);
    camera.lookAt(walking.x-Math.sin(yaw),1.28,walking.z-Math.cos(yaw));
    render(); return true;
  }
  const picker=new THREE.Raycaster();
  let down;
  if (onPick) {
    canvas.addEventListener('pointerdown',e=>{down=e.isPrimary && e.button===0 ? e : null;});
    canvas.addEventListener('pointermove',e=>{
      if (down && Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)>6) down=null;
    });
    canvas.addEventListener('pointercancel',()=>{down=null;});
    canvas.addEventListener('pointerup',e=>{
      if (!down || down.pointerId!==e.pointerId) return;
      down=null;
      const r=canvas.getBoundingClientRect();
      picker.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);
      const hit=picker.intersectObjects(group.children,true)[0]?.object;
      if (!modelLoaded && hit?.userData.itemId) onPick(hit.userData.itemId);
    });
  }
  function update(p) {
    place=p;
    if (group) { scene.remove(group); release(group); }
    paletteMaterials.forEach(m => m.dispose());
    group = new THREE.Group(); modelLoaded=false; scene.add(group);
    const palette = p.palette || {};
    const materials = Object.fromEntries(Object.entries({ floor: '#c9b597', wall: '#71938c', wood: '#845b42', dark: '#263d3a', leaf: '#819c65', clay: '#c6734c', accent: palette.accent || '#e8ad72', paper: '#eee6ce' }).map(([k, color]) => [k, new THREE.MeshStandardMaterial({ color, roughness: 0.85 })]));
    paletteMaterials = Object.values(materials);
    const box = (name, x, y, z, w, h, d, color) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 1, Math.min(.035, w/8, h/8, d/8)), materials[color]); o.name = name; o.position.set(x,y,z); o.castShadow = o.receiveShadow = true; group.add(o); return o; };
    const { width = 8, depth = 6, items = [] } = p.room || {};
    box('floor', 0, -.15, 0, width, .3, depth, 'floor');
    box('back-wall', 0, 1.4, -depth/2, width, 2.8, .12, 'wall');
    box('left-wall', -width/2, 1.4, 0, .12, 2.8, depth, 'wall');
    const disc = (x,y,z,r,color) => {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r,r,.018,32),materials[color]);
      mesh.rotation.x=Math.PI/2; mesh.position.set(x,y,z); mesh.castShadow=true; group.add(mesh);
    };
    box('rail',0,.09,-depth/2+.08,width,.18,.045,'wood');
    box('trim',-width/2+.08,.09,0,.045,.18,depth,'wood');
    for (let x=-width/2+.45;x<width/2;x+=.45) box('join',x,.001,0,.009,.002,depth,'wood');
    for (const [i, item] of items.entries()) {
      const start=group.children.length;
      const { x, z, type } = item, id = item.id || `${type}-${i}`;
      if (type === 'table') { box(id, x, .85, z, 1.4, .14, .8, 'wood'); for (const dx of [-.53,.53]) for (const dz of [-.25,.25]) box(id+'-leg', x+dx, .4, z+dz, .09, .8, .09, 'dark'); }
      if (type === 'seat') { box(id, x, .35, z, 1.3, .45, .7, 'accent'); box(id+'-back', x, .7, z-.3, 1.3, .7, .15, 'dark'); }
      if (type === 'plant') { box(id+'-pot', x, .2, z, .4, .4, .4, 'clay'); const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(.5, 0), materials.leaf); crown.position.set(x,.85,z); crown.scale.y=1.4; crown.castShadow=true; group.add(crown); }
      if (type === 'frame') { box(id, x, 1.2, z, 1.1, 1.3, .12, 'wood'); box(id+'-art', x, 1.2, z+.07, .9, 1.1, .025, 'paper'); }
      if (type === 'portal') {
        box(id,x,1.1,z,1,2.2,.3,'dark');
        box(id+'-light',x,1.1,z+.16,.86,2.05,.025,'accent');
        box(id+'-door',x,1.06,z+.18,.76,1.97,.025,'dark');
        disc(x,1.32,z+.21,.23,'accent');
        disc(x,1.32,z+.23,.17,'dark');
        disc(x+.25,.85,z+.22,.044,'paper');
      }
      if (type==='frame') {
        disc(x,1.38,z+.1,.29,'clay');
        for(let j=0;j<4;j++)box('stripe',x,.83+j*.084,z+.124,.72-j*.1,.04,.02,'dark');
      }
      const prop=p.stories?.find(s=>s.id===id)?.prop;
      if (prop && type==='table') addProp(prop,
        (a,b,c,...args)=>box(id,a+x,b+.92,c+z,...args),
        (a,b,c,...args)=>disc(a+x,b+.92,c+z,...args));
      for (const mesh of group.children.slice(start)) mesh.userData.itemId=id;
    }
    if (overview) home(); else render();
  }
  update(place); resize();
  return { update, move, async loadModel(url) { const gltf = await new GLTFLoader().loadAsync(url); if (disposed) { release(gltf.scene); return; } if (group) { scene.remove(group); release(group); } paletteMaterials.forEach(m => m.dispose()); paletteMaterials=[]; group = gltf.scene; modelLoaded=true; scene.add(group); home(); }, dispose() { disposed=true; observer.disconnect(); controls.dispose(); if(group)release(group); paletteMaterials.forEach(m => m.dispose()); renderer.dispose(); renderer.domElement.remove(); } };
}
