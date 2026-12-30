const tau=Math.PI*2
export function zoetrope(s,t,k){
 const {ring,ball,rod,turned,box,controls:q}=s
 const selected=Math.round(q.b*11), phase=Math.min(11,Math.floor(t*12)),a=-phase*tau/12
 turned(0,.03,0,[[0,0],[1.91,0],[1.95,.06],[1.91,.15],[1.85,.18],[0,.18]],0x614436,'brass')
 ring(0,.17,0,1.9,.022,0xc59a53,true)
 function figure(b,i){
  const dx=Math.cos(b),dz=Math.sin(b),tx=-dz,tz=dx,step=i/12*tau;
  const lift=.28*Math.max(0,Math.sin(step)),bend=(i===selected?q.c-.5:0)*1.3;
  const P=(u,y,r=0)=>[dx*(1.44+r)+tx*u,y+.24+lift,dz*(1.44+r)+tz*u];
  const joint=(p,r,color)=>ball(...p,r,r,r,color)
  const hip=P(0,.61),chest=P(.11,.94),head=P(.15,1.14);
  rod(hip,chest,.13,0x314c54);joint(head,.13,0xb48760);
  for(const d of [-1,1]){
   const f=Math.sin(step)*d*(.22+.18*k),knee=P(f,.33+Math.max(0,f)*.4,d*.075),foot=P(f*.8-.13,.06+Math.abs(f)*.35+(d===1?bend*.16:0),d*.075);
   rod(hip,knee,.07,0x995941);joint(knee,.076,0xc9a668);rod(knee,foot,.058,0x875039);joint(foot,.074,0x373636);
   const elbow=P(.1-f,.8+d*bend*.06,d*.14),hand=P(.19-f*1.4,.94+Math.abs(f)*.57,d*.18);
   rod(chest,elbow,.052,0xa26c4d);rod(elbow,hand,.044,0xc69a73)
  }
 }
 for(let i=0;i<12;i++){
   const b=a+i*tau/12; if(!q.mode||i===phase)figure(b,i);
   const x=1.75*Math.cos(b),z=1.75*Math.sin(b);
   const hurdle=box(x,.50,z,.30,.045,.055,0xb78b54);hurdle.rotation.y=-b;
   rod([x,.21,z],[x,.50,z],.025,0x875c38)
 }
 return 'Shutter frame '+(phase+1)+' / 12 · editing pose '+(selected+1)
}
