import M from '../assets/matter.min.js'
import {white,red,wood,brass} from './common.js'
let cache
function simulate(k,b,c,remove){
 const key=[k,b,c,remove].join('/');if(cache?.key===key)return cache
 const n=9+2*Math.round(4*c),rise=90+k*85,R=150,thick=23+b*27,B=M.Bodies,E=M.Engine.create({positionIterations:8,velocityIterations:6}),add=o=>M.Composite.add(E.world,o)
 const origin=250,base=250,stones=[],profiles=[]
 add(B.rectangle(origin,base+18,650,36,{isStatic:true}));for(let d of [-1,1])add(B.rectangle(origin+d*(R+thick+12),base-22,30,55,{isStatic:true}))
 for(let i=0;i<n;i++){
  let angles=[i*Math.PI/n,(i+1)*Math.PI/n],pt=(a,h)=>({x:origin+(R+h)*Math.cos(a),y:base-(rise+h)*Math.sin(a)})
  const vs=[pt(angles[0],0),pt(angles[1],0),pt(angles[1],thick),pt(angles[0],thick)],cent=M.Vertices.centre(vs)
  const body=B.fromVertices(cent.x,cent.y,[vs],{friction:1,frictionStatic:2,restitution:0})
  profiles.push(vs.map(v=>[(v.x-cent.x)/100,(cent.y-v.y)/100]));stones.push(body);add(body)
 }
 const support=B.circle(origin,base,R,{isStatic:true});M.Body.scale(support,1,rise/R);add(support)
 const frames=[]
 for(let f=0;f<=100;f++){
  if(f===20&&remove)M.Composite.remove(E.world,stones[n>>1])
  M.Body.setPosition(support,{x:origin,y:base+f*1.7});M.Engine.update(E,1000/60);M.Engine.update(E,1000/60)
  frames.push(stones.map(body=>[(body.position.x-origin)/100,(base-body.position.y)/100,-body.angle]))
 }
 M.Engine.clear(E);return cache={key,n,profiles,frames,rise}
}
export function arch(s,t,k){
 const q=s.controls,sim=simulate(k,q.b,q.c,q.mode),frame=Math.round(t*100),positions=sim.frames[frame]
 for(let i=0;i<sim.n;i++){
  if(q.mode&&i===(sim.n>>1)&&frame>=20)continue;
  const [x,y,a]=positions[i];s.plaque(x,y+.18,-.28,sim.profiles[i],.56,i===(sim.n>>1)?brass:i%3?white:0xd1be9f).rotation.z=a
 }
 for(const d of [-1,1])s.box(d*1.95,.2,0,.42,.40,.7,wood)
 const h=sim.rise/100-t*1.7
 for(let i=0;i<=12;i++){let a=i*Math.PI/12,x=1.49*Math.cos(a),y=.13+sim.rise/100*Math.sin(a)-t*1.7;if(y>.1)s.rod([x,.1,-.1],[x,y,-.1],.034,red)}
 return 'Support lowered '+Math.round(t*170)+' cm · crown height '+(positions[sim.n>>1][1]*100).toFixed(0)+' cm'+(q.mode&&frame>=20?' · keystone removed':'')
}
