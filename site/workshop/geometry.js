import * as T from '../assets/three.module.min.js'
import {glazeCanvas} from './ceramics.js'
export function studioTools(root){
 const temporary=[],materials=new Map(),shapes=new Map()
 const glaze=new T.CanvasTexture(glazeCanvas());glaze.colorSpace=T.SRGBColorSpace;glaze.wrapS=T.RepeatWrapping
 function material(color,finish){
  const key=color+':'+finish;if(materials.has(key))return materials.get(key)
  const spec={color,roughness:.65,side:T.DoubleSide}
  if(finish==='brass'){spec.metalness=.64;spec.roughness=.27}
  if(finish==='glaze'){spec.color=0xffffff;spec.map=glaze;spec.roughness=.18}
  if(finish==='glass'){spec.transparent=true;spec.opacity=.42;spec.roughness=.15;spec.depthWrite=false}
  if(finish==='silk')spec.roughness=.32
  const m=new T.MeshStandardMaterial(spec);materials.set(key,m);return m
 }
 function add(g,x,y,z,color,finish,disposable=true){
   const m=new T.Mesh(g,material(color,finish));m.position.set(x,y,z);m.castShadow=finish!=='glass';m.receiveShadow=true;root.add(m);temporary.push([m,disposable]);return m
 }
 function turned(x,y,z,profile,color,finish,segments=56){
   return add(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(Math.max(.0001,r),h)),segments),x,y,z,color,finish)
 }
 function plaque(x,y,z,outline,depth,color,finish){
   const key=JSON.stringify([outline,depth]);let g=shapes.get(key),shared=true;
   if(!g){const shape=new T.Shape();outline.forEach(([u,v],i)=>i?shape.lineTo(u,v):shape.moveTo(u,v));shape.closePath();
    g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:Math.min(.025,depth*.18),bevelThickness:Math.min(.018,depth*.15),bevelSegments:2,steps:1});if(shapes.size<180)shapes.set(key,g);else shared=false}
   return add(g,x,y,z,color,finish,!shared)
 }
 function skin(x,y,z,points,indices,color,finish){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.setIndex(indices);g.computeVertexNormals();return add(g,x,y,z,color,finish)
 }
 function clear(wire){for(const [m,disposable] of temporary){root.remove(m);if(disposable)m.geometry.dispose()}temporary.length=0;for(const m of materials.values())m.wireframe=wire}
 return {turned,plaque,skin,clear,glaze}
}
