import {tau,brass,white,wood,red,blue,green,iron,clamp,mix,path,disc,building,gridSurface} from './common.js'
export function alley(s,t,k){
 const q=s.controls,eye=[(k-.5)*2,.92+q.b*.8,4.8],plane=.12;
 for(let i=0;i<11;i++){const x=(i-5)*.30,z=(i%3)*(.18+.44*q.c);s.box(x,1.05,z,.296,1.94,.16,i%3?white:0xd9bda3);s.box(x,1.97,z+.02,.33,.075,.23,wood)}
 // Back-project each painted mosaic sample onto the front of the wall it hits.
 for(let j=0;j<18;j++)for(let i=0;i<54;i++){let u=(i-26.5)/18,v=(j-8.5)/12;const body=(u/.97)**2+(v/.51)**2<1,tail=u<-.70&&u> -1.40&&Math.abs(v)<(-u-.69)*.78;if(!body&&!tail)continue
 let X=u,Y=1.03+v,z=.08;for(let n=0;n<3;n++){let f=(eye[2]-z)/(eye[2]-plane),x=eye[0]+(X-eye[0])*f;const tile=clamp(Math.round(x/.30)+5,0,10);z=(tile%3)*(.18+.44*q.c)+.081}
 const f=(eye[2]-z)/(eye[2]-plane),x=eye[0]+(X-eye[0])*f,y=eye[1]+(Y-eye[1])*f;s.box(x,y,z+.019,.058*f,.084*f,.021,u>.42&&Math.abs(v-.14)<.1?iron:(Math.sin(7*u+3*v)>-.2?red:brass))}
 if(q.mode)s.view(eye,[0,1,0]);else s.root.rotation.y=.48*Math.sin(t*tau);return 'Projection eye x '+eye[0].toFixed(2)+' · '+(q.mode?'registered view':'walkaround')
}
export function room(s,t,k){
 const q=s.controls,eye=[0,1.22,4.6],far=1+k*1.6,near=.4+q.b*.7
 // Floor corners are scaled along sight rays. In the peephole image they form a rectangle.
 const vertex=(u,v,top)=>{let depth=mix(near,far,u)*v;let z=.65-depth;let f=(4.6-z)/3.95;return [(u-.5)*2.65*f,1.22+((top?2.05:.13)-1.22)*f,z]}
 gridSurface(s,12,8,(u,v)=>vertex(u,v,false),0xa98566)
 for(let i=0;i<9;i++)path(s,[vertex(i/8,0,false),vertex(i/8,1,false)],.013,white)
 for(let i=0;i<5;i++)path(s,[vertex(0,i/4,false),vertex(1,i/4,false)],.013,white)
 for(const u of [0,1])s.skin(0,0,0,[vertex(u,0,false),vertex(u,1,false),vertex(u,1,true),vertex(u,0,true)],[0,1,2,0,2,3],u?green:0xbba995)
 for(let d of [0,1]){let [x,y,z]=vertex(.19+.62*d,.88,false);s.turned(x,y,z,[[.14,0],[.18,.05],[.105,.15],[.16,.58],[.09,.64]],d?blue:red);s.ball(x,y+.75,z,.125,.145,.13,white)}
 if(q.mode)s.view(eye,[0,1.22,.65]);else s.root.rotation.y=(t-.5)*.8+(q.c-.5)*.7
 return 'Back-corner distance ratio '+((3.95+far)/(3.95+near)).toFixed(2)+' · figures share one height'
}
function cross(x,k,b,c){return [.12+.49*Math.exp(-((x+.17)*(x+.17))*1.6)*(.8+.5*k)+.18*Math.exp(-((x-1.2)**2)*9),1.01+.19*Math.sin(x*(2+b))+.14*c*x]}
export function slices(s,t,k){
 const q=s.controls,trueParams=[.68,.37,.59];let err=0
 for(let j=0;j<6;j++){let x=-1.5+j*.60,[r,y]=cross(x,...trueParams);s.ring(x,y,0,r,.027,brass).rotation.y=Math.PI/2}
 gridSurface(s,45,24,(u,v)=>{let x=-1.6+3.2*u,[r,y]=cross(x,k,q.b,q.c),a=v*tau;return [x,y+r*Math.cos(a),r*Math.sin(a)]},green)
 for(const x of [-1.21,.04,.88]){let [r,y]=cross(x,...trueParams),[R,Y]=cross(x,k,q.b,q.c);err+=Math.hypot(r-R,y-Y);if(q.mode)s.ring(x,y,0,r,.034,red).rotation.y=Math.PI/2}
 s.root.rotation.y=.22*Math.sin(t*tau);return 'Three held-out sections · mean fit error '+(err/3*100).toFixed(1)+' cm'
}
export function material(s,t,k){
 const q=s.controls,P=(u,v)=>[(u-.5)*3.05,.72+.32*Math.sin(u*tau*1.2+v*.7)+.24*v*v+(q.mode?.065*q.b*Math.sin(u*70):0),(v-.5)*1.8];
 gridSurface(s,66,22,P,0xa4724c,'silk').material.roughness=k
 for(let j=0;j<29;j++){let v=(j+.5)/30;path(s,Array.from({length:36},(_,i)=>{let u=i/35,[x,y,z]=P(u,clamp(v+.024*Math.sin(u*9+v*6)));return [x,y+.009,z]}),.005+.005*q.c,j%4?wood:brass)}
 s.light.position.set(Math.cos(t*tau)*4,1.5+q.b*3,Math.sin(t*tau)*4);return 'Glancing light '+Math.round(t*360)+'° · '+(q.mode?'carved relief':'surface pigment')
}
export function mirror(s,t,k){
 const q=s.controls;
 if(!q.mode){
 s.lathe(0,0,.45,white,.78);path(s,Array.from({length:24},(_,i)=>{const u=i/23;return [.48+.65*Math.sin(u*Math.PI),.39+u*.97,0]}),.073,brass);
 s.turned(0,1.80,0,[[0,0],[.41,0],[.42,.05],[.15,.13],[.06,.16]],brass,'brass');s.ball(0,2.02,0,.075,.075,.075,wood)
 for(let i=0;i<6;i++){let u=i/5;s.turned(-.43-u*.57,.69+u*.65,0,[[.22-u*.10,0],[.21-u*.10,.14]],white,'silk').rotation.z=.48}
 }else{s.ball(0,.90,0,.54,.82,.16,white).material.metalness=.88;s.rod([0,1.48,0],[0,2.72,0],.067,brass)}
 for(let i=0;i<12;i++){let a=i*tau/12+t*tau,p=a+q.b*tau,R=.93+k*.78;const v=s.plaque(Math.cos(a)*R,.68+.39*Math.sin(p*3),Math.sin(a)*R,[[0,-.22],[-.13,0],[-.09,.22],[0,.30],[.13,.13],[.12,-.10]],.025,i%3===Math.round(q.c*2)?white:red);v.rotation.y=-a+Math.PI/2}
 return '12 enamel petals · '+(q.mode?'spoon curvature':'vessel curvature')
}
export function map(s,t,k){
 const q=s.controls,n=10,w=.36,coords=[[-1.65,.5]],landmarks=[];
 for(let i=0;i<n;i++){let b=(i%2?1:-1)*(t*k*1.44+(i===Math.round(q.b*9)?(q.c-.5)*.9:0));let [x,y]=coords[i];coords.push([x+w*Math.cos(b),y+w*Math.sin(b)])}
 for(let i=0;i<n;i++){const [x,y]=coords[i],[X,Y]=coords[i+1],v=[[x,y,-.8],[X,Y,-.8],[X,Y,.8],[x,y,.8]];s.skin(0,0,0,v,[0,1,2,0,2,3],i%2?0xcdc49d:0xb6ba91)
 for(let j=0;j<3;j++){let z=(j-1)*.43+.09*Math.sin(i*.76);path(s,[[x,y+.012,z],[X,Y+.012,(j-1)*.43+.09*Math.sin((i+1)*.76)]],j===0?.022:.011,j===0?blue:white)}
 if([0,4,9].includes(i)){let m=[(x+X)/2,(y+Y)/2+.04,0];landmarks.push(m);s.ball(...m,.07,.09,.07,red)}}
 if(q.mode)path(s,landmarks,.015,red);return 'Landmark separation '+Math.hypot(...landmarks[0].map((v,i)=>v-landmarks[2][i])).toFixed(2)
}
export function plates(s,t,k){
 const q=s.controls,spacing=.10+q.c*.22,N=20,scale=.108;let revealed=0;
 const mask=(i,j)=>{const x=(i-9.5)/8,y=(j-9.5)/9;return x*x+y*y<.89 && !(Math.abs(y-.2)<.12&&Math.abs(Math.abs(x)-.33)<.22)&&!(y<-.3&&Math.abs(y+.45+.22*x*x)<.08&&Math.abs(x)<.45)}
 const holes=(i,j,layer)=>mask(i,j)||((i*17+j*13+i*j)%3!==layer)
 let offsets=[0,Math.round((k-.5)*8),Math.round((q.b-.5)*8)]
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){let visible=true;for(let z=0;z<3;z++){const I=i-offsets[z],open=I>=0&&I<N&&holes(I,j,z);if(!open)visible=false;if(!holes(i,j,z))s.box((i-9.5+offsets[z])*scale,1.36+(j-9.5)*scale,z*spacing,scale*.98,scale*.98,.035,z===1?iron:brass)}
 if(visible){revealed++;s.box((i-9.5)*scale,1.36+(j-9.5)*scale,-.12,scale*.92,scale*.92,.014,white)}}
 s.root.rotation.y=q.mode?0:.22*Math.sin(t*tau);return 'Transmitted pixels '+revealed+' / 400 · plate shifts '+offsets.slice(1).join(', ')
}
export function glass(s,t,k){
 const q=s.controls,az=(t-.5)*2.2,alt=.62+.45*k,offset=(q.b-.5)*.75
 for(let j=0;j<4;j++)for(let i=0;i<7;i++){let x=(i-3)*.39,y=1.15+j*.36;const col=[red,brass,blue,green][(i*3+j+Math.round(q.c*3))%4];
 s.plaque(x,y,0,[[-.18,0],[0,.165],[.18,0],[0,-.165]],.048,col,'glass')
 const X=x+y*Math.sin(az)/alt+offset,Z=y*.48/alt;s.plaque(X,.05,Z,[[-.18,0],[0,.17],[.18,0],[0,-.17]],.012,col).rotation.x=-Math.PI/2
 if(q.mode)s.ring(x,.052,y*.48/.85,.12,.012,brass,true)}
 for(let d of [-1,1])s.box(d*1.48,1.7,0,.10,1.68,.16,wood);s.box(0,2.55,0,3.0,.12,.16,wood)
 return 'Solar time '+(8+t*8).toFixed(1)+' h · mean horizontal miss '+Math.abs(1.66*Math.sin(az)/alt+offset).toFixed(2)
}
