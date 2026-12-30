import {vesselRadius} from './ceramics.js'
export function pottery(s,t,k){
 const {turned,ring,lathe}=s,ref={k:.34,b:.5,c:.5};
 const params=s.controls,overlay=params.mode;
 const samples=Array.from({length:41},(_,i)=>i/40)
 // The full vessel and its reference use the same radial function as the section.
 for(const [x,scale,c,p] of [[-.95,1,0x246b87,params],[1.35,.72,0xddd4b7,ref]]){
   lathe(x,0,p.k,c,scale)
   turned(x,0,0,[[0,0],[.44*scale,0],[.47*scale,.045],[.42*scale,.09],[.33*scale,.11]],0x805b3b,'brass')
   for(const h of [.04,.08,.924,.955,.988])ring(x,h*2.3*scale,0,vesselRadius(s.radius,h,p)*scale,.012*scale,0xa28052,true)
   if(x<0&&overlay)for(let j=1;j<samples.length;j++){
    const h=samples[j],prev=samples[j-1];s.rod([x+vesselRadius(s.radius,prev,ref),2.3*prev,.02],[x+vesselRadius(s.radius,h,ref),2.3*h,.02],.016,0xe18340)
   }
 }
 s.root.rotation.y=.2*Math.sin(t*Math.PI*2)
 const error=Math.sqrt(samples.reduce((a,h)=>a+(vesselRadius(s.radius,h,params)-vesselRadius(s.radius,h,ref))**2,0)/samples.length)
 return 'Profile deviation · '+(error*100).toFixed(1)+' model cm RMS'
}
