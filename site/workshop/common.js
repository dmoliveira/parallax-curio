export const tau=2*Math.PI, brass=0xc1975d,white=0xeee1c5,wood=0x83563d,red=0xb04d38,blue=0x366b79,green=0x77927b,iron=0x393e42
export const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),mix=(a,b,u)=>a+(b-a)*u
export function path(s,points,r,color){for(let i=1;i<points.length;i++)s.rod(points[i-1],points[i],r,color)}
export function wave(u){return .5-.5*Math.cos(tau*u)}
export function gear(s,x,y,z,r,teeth,angle,color=brass,e=0){
 const outline=[];for(let i=0;i<teeth;i++)for(const [f,m] of [[0,.91],[.17,1],[.65,1],[.85,.91]]){const a=(i+f)*tau/teeth;outline.push([r*m*(1+e)*Math.cos(a),r*m*(1-e)*Math.sin(a)])}
 s.plaque(x,y,z,outline,.10,color,'brass').rotation.z=angle
 s.ring(x,y,z+.12,r*.23,.033,iron)
 for(let i=0;i<5;i++){const b=angle+i*tau/5;s.ball(x+r*.6*Math.cos(b),y+r*.6*Math.sin(b),z+.13,.035,.035,.022,white)}
}
export function building(s,x,y,z,w,h,roof=red){
 const d=w*.85;s.box(x,y+h/2,z,w,h,d,white)
 const section=[[-w*.57,0],[0,w*.42],[w*.57,0]];s.plaque(x,y+h,z-d*.57,section,d*1.14,roof)
 for(const side of [-1,1]){
   s.box(x+side*w*.26,y+h*.56,z+d*.51,w*.19,h*.29,.025,blue)
   s.box(x+side*w*.26,y+h*.56,z+d*.53,w*.22,.033,.035,brass)
 }
 s.box(x,y+h*.24,z+d*.51,w*.16,h*.47,.035,wood);s.box(x+w*.3,y+h+w*.22,z,w*.12,w*.4,w*.16,wood)
}
export function disc(s,x,y,z,r,h,c){return s.turned(x,y,z,[[0,0],[r*.97,0],[r,.018],[r,h],[r*.96,h+.015],[0,h+.015]],c,'brass',40)}
export function leaf(s,x,y,z,span,angle,color){const m=s.plaque(x,y,z,[[0,0],[-span*.34,span*.4],[-span*.19,span*.77],[0,span],[span*.26,span*.6],[span*.19,span*.24]],.014,color);m.rotation.z=angle;return m}
export function gridSurface(s,n,m,pos,col,finish){const v=[],f=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)v.push(pos(i/n,j/m));for(let j=0;j<m;j++)for(let i=0;i<n;i++){let a=j*(n+1)+i;f.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}return s.skin(0,0,0,v,f,col,finish)}
export function boat(s,x,y,z,size=1){const S=size;s.plaque(x,y,z,[[-.67*S,.12*S],[-.44*S,-.14*S],[.42*S,-.16*S],[.71*S,.16*S]],.31*S,blue);s.rod([x,y,z+.15*S],[x,y+.92*S,z+.15*S],.026*S,wood);s.plaque(x,y+.22*S,z+.14*S,[[0,0],[0,.64*S],[.46*S,.02*S]],.018,white)}
