import {tau,brass,white,wood,red,blue,green,iron,clamp,mix,path,disc,building,leaf,wave,gridSurface} from './common.js'
const sq=x=>x*x, bell=(x,w)=>Math.exp(-sq(x/w)), noise=(x,z)=>Math.sin(2.1*x+z)*Math.cos(z*3-x*.6)*.5+.5
function ground(s,f,color=green,dx=4,dz=2.5){gridSurface(s,32,21,(u,v)=>{const x=(u-.5)*dx,z=(v-.5)*dz;return [x,f(x,z),z]},color)}
export function winters(s,t,k){
 const q=s.controls,xwind=(k-.5)*2.2,dir=q.b*tau,fall=(x,z,age)=>{const down=(x-xwind)*Math.cos(dir)+z*Math.sin(dir);return .06+.025*noise(x,z)+age*(.04+.26*bell(down-.48,.70)*bell(-(x-xwind)*Math.sin(dir)+z*Math.cos(dir),.82))*(.5+q.c)};
 ground(s,(x,z)=>fall(x,z,t),0xe5e4d7);building(s,-.82,.05,-.34,1.18,1.10,0x795345)
 for(let i=0;i<13;i++){const a=(i-6)*.105;s.box(xwind-a*Math.sin(dir),.43,a*Math.cos(dir),.075,.79,.083,wood)}
 for(let i=0;i<23*t;i++){const x=-1.31+(i%7)*.14,y=.18+Math.floor(i/7)*.18;s.box(x,y,.172,.09+.03*noise(i,1),.024,.024,wood)}
 if(q.mode)path(s,Array.from({length:27},(_,i)=>{let x=-1.88+i*.145;return [x,fall(x,.71,0)+.03,.71]}),.014,red)
 return 'Winter '+Math.round(t*100)+' · lee drift '+((fall(xwind+.4,0,t)-fall(xwind+.4,0,0))*100).toFixed(1)+' cm'
}
function riverPath(x,age,k,b,c){
 const rock=(k-.5)*2.9,base=.43*Math.sin(2*x+b*1.6),bend=age*(.4+.9*c)*bell(x-rock-.22,.66)*(base>0?1:-1)
 return base+bend*(1-clamp((age-.70)*5)*.79)
}
export function river(s,t,k){
 const q=s.controls,N=80,P=(x,age)=>riverPath(x,age,k,q.b,q.c);ground(s,(x,z)=>.08+.06*noise(x,z),0x91a081,4.3,3.2);
 for(const age of q.mode?[0,.25,.5,.75,t]:[t]){const layer=age===t,pts=[],ix=[];for(let i=0;i<=N;i++){const x=-2.1+i/N*4.2,y=layer?.185:.158;for(const d of [-1,1])pts.push([x,y,P(x,age)+d*(layer?.14:.018)]);if(i<N){let a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}s.skin(0,0,0,pts,ix,layer?blue:brass,'silk')}
 const x=(k-.5)*2.9;s.ball(x,.28,P(x,0),.25,.24,.23,iron);return 'Flood season '+Math.round(t*40)+' · '+(t>.78?'cutoff channel':'outer bank migrating')
}
export function glacier(s,t,k){
 const q=s.controls,n=3+Math.round(k*9),front=-1.7+t*3.4;const f=(x,z)=>{let cut=0;for(let i=0;i<n;i++){const zz=mix(-.77,.77,i/(n-1))+.045*Math.sin(x*2+i);cut+=bell(z-zz,.045+.035*q.b)}return .35+.12*z*z-.17*clamp(cut)*clamp((front-x)*7)*(.45+q.c)}
 ground(s,f,0x9a876b,4,2.3);
 if(!q.mode){s.box(front,.68,0,.55,.61,1.9,0xb3d1d2);for(let i=0;i<n;i++)s.wedge(front,.40,mix(-.77,.77,i/(n-1)),.095,.24,0x92afb2).rotation.z=Math.PI}
 return n+' teeth · ice travelled '+(t*3.4).toFixed(2)+' · '+(q.mode?'valley exposed':'ice sheet present')
}
export function paint(s,t,k){
 const q=s.controls,cx=(q.b-.5)*2.2,cy=.46+q.c*1.25,rad=.14+1.55*t;let exposed=[0,0,0,0]
 for(let j=0;j<12;j++)for(let i=0;i<19;i++){let x=(i-9)*.17,y=.15+j*.16,d=Math.hypot(x-cx,y-cy),layer=clamp(Math.floor((rad-d)*3.6+k*1.4),0,3);exposed[layer]++
 let doorway=Math.abs(x+.62)<.31&&y<1.34,c=layer===0?0x879f88:layer===1?((i+j)%5===0?white:blue):layer===2?(doorway?wood:0xc9b898):((i+Math.floor(j/2))%3===0?0xa05c45:0xb57857)
 s.box(x,y,-layer*.016,.165,.153,.11,c)}
 if(q.mode)s.ring(cx,cy,.10,rad,.015,brass);return 'Coverage · plaster '+exposed[0]+' tiles · sign '+exposed[1]+' · doorway layer '+exposed[2]+' · brick '+exposed[3]
}
export function tide(s,t,k){
 const q=s.controls,level=.20+.22*(1+Math.sin(t*tau-.9)),saddles=[.23+.39*k,.23+.38*q.b],centers=[-1.13,0,1.13]
 function height(x,z){let basin=Math.min(...centers.map(c=>sq((x-c)/.62)+sq(z/.75)));let h=.1+.55*clamp(basin);for(let j=0;j<2;j++){let cx=centers[j]+.565;h-=Math.max(0,.65-saddles[j])*bell(x-cx,.22)*bell(z,.36)}return h+.025*noise(x,z)}
 ground(s,height,0x85846d,4.04,2.1);const water=Math.max(.12,level+(.5-q.c)*.10);gridSurface(s,36,16,(u,v)=>{let x=(u-.5)*3.46,z=(v-.5)*1.49;return [x,water+.006*Math.sin(x*7+t*8)*Math.cos(z*8),z]},0x639b9d,'glass')
 if(q.mode)for(let j=0;j<2;j++)s.ball(centers[j]+.565,saddles[j]+.04,0,.065,.065,.065,water>saddles[j]?green:red)
 return 'Minute '+Math.round(t*60)+' · '+(3-saddles.filter(v=>water>v).length)+' connected water bodies'
}
function avalanchePos(i,t,k,b,c){const z=((i*73)%101)/100*1.35-.675,u=clamp((t*1.45-i%9*.026)),x=-1.8+u*3.5;const push=clamp((x+.85)*2)*clamp(1-Math.abs(z-(b-.5))/.62)*k;return [x,1.94-u*1.62+.09*Math.sin(i*2)*u,z+(z>b-.5?1:-1)*push*(.4+c*.7)]}
export function avalanche(s,t,k){
 const q=s.controls;ground(s,(x,z)=>1.04-x*.47-.12*k*bell(z-(q.b-.5),.20),0xc3cac2,3.95,2.35);let max=0
 for(let i=0;i<100;i++){let p=avalanchePos(i,t,k,q.b,q.c),o=avalanchePos(i,t,0,q.b,q.c);max=Math.max(max,Math.abs(p[2]-o[2]));s.ball(...p,.075+i%4*.012,.075,.095,white);if(q.mode&&i%6===0)s.ball(...o,.048,.048,.048,brass)}
 return 'Slide time '+(t*8).toFixed(2)+' s · maximum lateral diversion '+max.toFixed(2)
}
function tree(s,x,y,z,length,angle,depth,q,coral,seed){
 const end=[x+length*Math.sin(angle),y+length*Math.cos(angle),z+length*.13*Math.sin(seed*3)],r=.016+.021*depth;s.rod([x,y,z],end,r,coral?(depth%2?0xa7594a:0xb46a56):wood)
 if(depth===0){if(coral)s.ball(...end,.052,.076,.048,0xe5aa88);else {leaf(s,...end,.2,.6,green);leaf(s,...end,.17,-.7,0x91a96d)}return [end]}
 const leaves=[];for(let d of [-1,1]){if(!coral&&depth===2&&d>0&&seed%3===Math.round(q.b*2))continue;
 leaves.push(...tree(s,...end,length*(.67+.07*Math.sin(seed)),angle*.59+d*(.29+.34*q.k)+(coral?(q.b-.5)*.65*Math.sin(seed*.2+q.c*tau):.04),depth-1,q,coral,seed*2+(d>0?1:0)))}return leaves
}
export function orchard(s,t,k){const q=s.controls,L=.39+t*.47,bench=(q.c-.5)*2;const tips=tree(s,-.45,.1,0,L,0,4,q,false,1);s.box(bench,.31,.52,.86,.10,.38,wood);for(let d of [-1,1])s.box(bench+.32*d,.15,.52,.06,.3,.25,iron)
 const shade=tips.filter(([x,y])=>Math.abs(x+.24*y-bench)<.48).length/tips.length;if(q.mode)for(let tip of tips)s.ball(tip[0]+tip[1]*.24,.06,.52,.12,.025,.1,green);return 'Month '+(1+Math.round(t*11))+' · canopy tips shading bench '+Math.round(shade*100)+'%'}
export function coral(s,t,k){let q=s.controls;for(let i=0;i<3;i++)tree(s,(i-1)*.48,.11,0,.21+t*.41,(i-1)*.34,4,q,true,i+2)
 if(q.mode)path(s,Array.from({length:34},(_,i)=>[-1.55+i*.094,.17+.13*Math.sin(i*.26+q.c*tau)*(q.b-.5)*2,.7]),.018,blue);return 'Growth band '+Math.round(t*24)+' · current heading '+Math.round(q.b*360)+'°'}
export function kiln(s,t,k){
 const q=s.controls,heat=t*k,shrink=1-.18*heat,warp=heat*(.02+.19*q.b),markH=.4+q.c*.9
 s.lathe(0,0,.38,0x995c43,shrink,(h,a)=>1+warp*h*Math.sin(a*3+.4))
 const r=(h,a)=>s.radius(h,.38)*shrink*(1+warp*h*Math.sin(a*3+.4));let pts=[]
 for(let i=0;i<33;i++){let u=i/32,a=(u-.5)*.52,h=(markH+Math.abs(u-.5)*.22)/(2.3*shrink);pts.push([(r(h,a)+.012)*Math.sin(a),2.3*h*shrink,(r(h,a)+.012)*Math.cos(a)])}
 path(s,pts,.019,brass);if(q.mode)s.ring(0,2.30,0,s.radius(1,.38),.015,green,true)
 return 'Firing progress '+Math.round(t*100)+'% · linear shrinkage '+((1-shrink)*100).toFixed(1)+'%'
}
export function ice(s,t,k){
 const q=s.controls,eruption=Math.round(k*39),second=Math.round(q.b*39),depth=Math.round(t*39);
 s.wedge(-1.0,.57,-.4,.96,1.12,wood);s.wedge(-1.0,1.02,-.4,.29,.34,white)
 for(let i=0;i<=depth;i++){const ash=i===eruption||i===second;const h=.05+.011*Math.sin(i*(.3+q.c));s.turned(.77,.1+i*.061,0,[[.28,0],[.30,.013],[.30,h],[.29,h+.008]],ash?iron:i%3?0xb2cdcb:white,'silk',24)}
 if(q.mode)for(const i of [eruption,second])if(i<=depth)s.ring(.77,.13+i*.061,0,.318,.014,brass,true)
 return 'Core through year '+(1980+depth)+' · visible ash horizons '+new Set([eruption,second].filter(i=>i<=depth)).size
}
