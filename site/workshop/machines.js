import {tau,brass,white,wood,red,blue,green,iron,clamp,mix,path,gear,disc,boat,wave} from './common.js'
export function type(s,t,k){
 const q=s.controls;const strokes=[[-1.15,.45,-1.15,1.4],[-1.15,.92,-.58,.92],[-.58,.45,-.58,1.4],[-.24,.45,-.24,1.4],[-.24,1.4,.30,1.4],[-.24,.92,.22,.92],[-.24,.45,.30,.45],[.65,1.4,.65,.45],[.65,.45,1.21,.45]]
 const sx=(t-.5)*3,sz=.7;let sum=0;s.light.position.set(-sx*3,3,-sz*3);
 for(let i=0;i<strokes.length;i++){let g=Math.floor(i/3),offset=[k,q.b,q.c][g]-.5,h=.42+i%3*.15;let [x,z,X,Z]=strokes[i];let wire=[[x+offset,h,z-.9-sz*h],[X+offset,h,Z-.9-sz*h]];path(s,wire,.027,brass);const shadow=wire.map(([x,y,z])=>[x+sx*y,.035,z+sz*y]);path(s,shadow,.029,iron);sum+=Math.abs(offset+sx*h);if(q.mode)path(s,[[x,.04,z-.9],[X,.04,Z-.9]],.011,green)}
 return 'Shadow alignment error '+(sum/strokes.length*100).toFixed(1)+' cm · solar phase '+Math.round(t*100)+'%'
}
export function gears(s,t,k){
 const q=s.controls,e=.03+.55*k,D=1.75,input=t*tau,offset=q.b*tau;
 // Conjugate pitch curves for fixed shaft spacing. Output angular speed is r1/r2.
 const ratio=a=>(1-e*e)/(1+e*e-2*e*Math.cos(a)),out=a=>2*Math.atan2((1+e)*Math.sin(a/2),(1-e)*Math.cos(a/2));
 for(const side of [-1,1]){let points=[];for(let i=0;i<144;i++){let a=i*tau/144,v=ratio(a),r=(side<0?v:1)*D/(1+v),ph=side<0?a:Math.PI-out(a),tooth=i%6===2||i%6===3?1.035:.99;points.push([r*tooth*Math.cos(ph),r*tooth*Math.sin(ph)])}
 s.plaque(side*D/2,1.2,-.12,points,.19,side<0?brass:blue,'brass').rotation.z=side<0?-input:out(input);s.ball(side*D/2,1.2,.15,.12,.12,.07,iron)}
 const a=out(input)+offset,h=.24+.17*q.c;path(s,[[D/2,1.2,.23],[1.23,1.71,.23],[1.55,1.73+h*Math.sin(a),.23]],.04,wood)
 s.plaque(1.52,1.82+h*Math.sin(a),.16,[[-.23,0],[-.09,.19],[.13,.15],[.37,.03],[.12,.01],[.02,-.13]],.12,red)
 if(q.mode)path(s,Array.from({length:51},(_,i)=>[-1.75+i*.07,.12+.15*ratio(i*tau/50),.45]),.014,green)
 return 'Instantaneous speed ratio '+ratio(input).toFixed(2)+' : 1'
}
export function tram(s,t,k){
 const q=s.controls,x=-2+t*4,open=1-clamp((t-q.b*.65)/.22),h=.9+open*(.3+k*.72),arch=1.34+.40*q.c;
 for(let d of [-1,1]){path(s,[[-2.3,.11,d*.34],[2.3,.11,d*.34]],.035,iron);s.box(1.4,arch/2,d*.7,.55,arch, .25,wood)}s.box(1.4,arch+.1,0,.65,.2,1.65,wood)
 s.box(x,.48,0,1.03,.46,.77,red);for(let d of [-1,1]){s.box(x,.66,d*.4,.98,.1,.055,brass);for(let f of [-1,1]){s.ring(x+f*.33,.23,d*.36,.12,.047,iron);s.rod([x+f*.43,.66,d*.32],[x+f*.43,h,d*.32],.023,brass)}}
 s.plaque(x-.58,h,-.47,[[0,0],[.12,.12],[1.04,.12],[1.16,0]],.94,green)
 if(q.mode)s.box(1.4,arch,0,.95,.014,1.5,red);return x>.55?'Tunnel clearance '+((arch-h-.12)*100).toFixed(1)+' cm':'Canopy deployed '+Math.round(open*100)+'%'
}
export function sorter(s,t,k){
 const q=s.controls;s.box(0,.41,0,4.3,.22,1.3,wood);for(let j=-8;j<=8;j++)s.rod([j*.24,.54,-.59],[j*.24,.54,.59],.042,iron);
 const threshold=.24+.22*q.b,throwD=.18+.62*k;gear(s,0,.82,-.72,.39,14,t*tau,brass,q.c*.2)
 let diverted=0;for(let i=0;i<7;i++){const u=(t+i/7)%1,x=-2+4*u,h=i%2?.20:.48,z=h>threshold?clamp((u-.46)/.25)*throwD:0;if(z>.2)diverted++;
 s.turned(x,.61,z,[[.03,0],[.12,0],[.15,.05],[i%2?.27:.17,h],[i%2?.25:.15,h+.015],[.10,.04]],i%2?white:blue,'silk',24);
 if(i%2===0)s.ring(x+.17,.61+h*.58,z,.085,.025,brass)}
 s.rod([0,.6+threshold,-.52],[.4,.6+threshold,.08+throwD*.3*Math.sin(t*tau)],.044,brass)
 if(q.mode)s.box(0,.62+threshold,0,1,.013,.96,green);return 'Gate height '+Math.round(threshold*100)+' cm · '+diverted+' pieces in side lane'
}
export function moon(s,t,k){
 const q=s.controls,mass=.6+1.35*q.b,r=.38+1.07*k,torque=mass*r-1.13,angle=clamp(torque,-.8,.8)*wave(t)*.95,moonY=1.81-1.35*Math.sin(angle),target=1.35+q.c*.82;
 disc(s,0,0,0,.42,.12,wood);s.rod([0,.13,0],[0,1.96,0],.065,brass)
 const P=d=>[d*Math.cos(angle),1.99+d*Math.sin(angle),0];path(s,[P(-1.35),P(1.57)],.052,brass);path(s,[P(-1.35),[-1.35*Math.cos(angle),moonY,0]],.016,iron)
 s.ball(-1.35*Math.cos(angle),moonY,0,.29,.29,.29,white);const w=P(r);s.turned(w[0],w[1]-.23,0,[[.15,0],[.17,.04],[.15,.18+mass*.05],[.1,.25]],wood,'brass')
 s.ball(-1.35,target,-.55,.34,.34,.08,brass);if(q.mode)s.view([0,1.75,6],[0,1.75,0]);return 'Eclipse vertical offset '+((moonY-target)*100).toFixed(1)+' cm · torque '+torque.toFixed(2)
}
function racePath(u,d,k,b){return [u*4-2,1.65-u*1.30+(d<0?b:k)*.21*Math.sin(u*Math.PI*2),d*(.53+.65*(d<0?b:k)*Math.sin(Math.PI*u))]}
export function race(s,t,k){
 const q=s.controls,times=[]
 for(const d of [-1,1]){const pts=Array.from({length:65},(_,i)=>racePath(i/64,d,k,q.b)),clock=[0];for(let i=1;i<pts.length;i++){const length=Math.hypot(...pts[i].map((v,j)=>v-pts[i-1][j]));clock.push(clock.at(-1)+length/Math.sqrt(.1+2*(5+q.c*6)*Math.max(0,pts[0][1]-pts[i][1])))}
 for(let side of [-1,1])path(s,pts.map(([x,y,z])=>[x,y,z+side*.092]),.026,brass);for(let j=0;j<65;j+=8)s.rod([pts[j][0],.03,pts[j][2]],[...pts[j]],.033,wood)
 const elapsed=t*4,j=clock.findIndex(v=>v>=elapsed);const pos=j<=0?pts[j===0?0:64]:pts[j-1].map((v,n)=>mix(v,pts[j][n],(elapsed-clock[j-1])/(clock[j]-clock[j-1])));s.ball(pos[0],pos[1]+.12,pos[2],.14,.14,.14,d<0?red:blue);times.push(clock.at(-1))}
 if(q.mode)s.view([2.05,1.05,5],[1.95,.55,0]);return 'Finish gap '+(Math.abs(times[1]-times[0])*1000).toFixed(1)+' ms'
}
export function chair(s,t,k){
 const q=s.controls,L=.85+.48*k,ang=.06+t*(.78+.22*q.b),half=L*Math.sin(ang),top=.14+1.75*L*Math.cos(ang),slot=.43+.73*q.c;
 for(let z of [-.41,.41])for(let d of [-1,1]){const x=half*d;s.rod([x,.14,z],[-x,top,z],.065,wood);s.ball(x,.13,z,.10,.065,.1,iron);s.ball(0,(top+.14)/2,z,.085,.085,.075,brass)}
 for(let j=0;j<7;j++)s.box(mix(-half,half,j/6),top,0,Math.max(.025,2*half/7),.08,.94,j%2?green:0x91a588)
 if(q.mode)for(const d of [-1,1])s.box(d*slot/2,1,-.68,.04,2,.09,red)
 return 'Width '+(2*half+.13).toFixed(2)+' · slot '+slot.toFixed(2)+' · '+(2*half+.13<slot?'fits':'too wide')
}
export function knit(s,t,k){
 const q=s.controls,drop=Math.round(k*11),start=2+Math.round(q.b*4),rows=Math.floor(t*13),motif=Math.round(q.c*4);
 for(let j=0;j<=rows;j++)for(let i=0;i<12;i++){
 const gap=i===drop&&j>=start&&q.mode;const x=(i-5.5)*.205,y=.25+j*.15;
 if(gap){path(s,[[x-.1,y,0],[x+.10,y,.02]],.017,red);continue}
 const pts=Array.from({length:14},(_,n)=>{const u=n/13;return [x+.09*Math.sin(u*tau)*(1-.37*Math.cos(u*tau)),y+.12*(1-Math.cos(u*tau)),.045*Math.sin(u*tau*1.5)]});path(s,pts,.022,((i+j+motif)%6<3)?blue:white)
 }
 s.rod([-1.47,.44+rows*.15,0],[1.49,.44+rows*.15,0],.033,brass);gear(s,-1.67,1.02,0,.34,16,t*tau,wood)
 return 'Course '+(rows+1)+' · '+(q.mode?Math.max(0,rows-start+1):0)+' laddered stitches'
}
export function ferry(s,t,k){
 const q=s.controls,x=-1.68+t*2.98,slack=.3+1.2*k,travel=t*2.98,taut=travel>slack,gate=clamp((travel-slack)*(.6+.55*q.b)),clear=x>.46+.45*q.c;
 boat(s,x,.42,.63,.69);s.box(1.35,.22,0,1.55,.28,1.2,wood)
 for(let d of [-1,1]){s.rod([1.5,.25,d*.45],[1.5,1.8,d*.45],.055,wood);s.ring(1.5,1.71,d*.45,.135,.035,brass)}
 path(s,[[x,.5,.75],[(x+1.5)/2,Math.max(.18,.82-(taut?0:slack-travel)*.52),.48],[1.5,1.71,.45],[1.63,1.43,.4]],.021,iron)
 s.turned(1.65,1.30,.4,[[.2,0],[.21,.03],[.13,.16],[.05,.23]],brass,'brass').rotation.z=taut?.23*Math.sin(gate*19):0
 s.box(.88,.52+.36*gate,.3,.74,.09,.13,red).rotation.z=gate*1.32
 if(q.mode)s.box(.46+.45*q.c,.12,0,.035,.06,1.6,green)
 return (taut?'Bell engaged':'Cable slack')+' · '+(clear?'ferry clear':'ferry alongside')
}
export function handoff(s,t,k){
 const q=s.controls,ends=[];for(const d of [-1,1]){const p=clamp(t+(d>0?q.b-.5:0)),b=.37+wave(p)*.71,L=.68+k*.54,base=[d*1.67,.22,0],el=[d*1.37,1.24+.15*Math.sin(b),0],end=[el[0]-d*L*Math.sin(b),el[1]+.23*Math.cos(b),0];disc(s,base[0],0,0,.30,.2,wood);path(s,[base,el,end],.078,brass);s.ball(...el,.13,.13,.13,iron);for(let j of [-1,1])path(s,[end,[end[0]-d*.16,end[1]+j*.10,0],[end[0]-d*.18,end[1]+j*.055,.035]],.032,iron);ends.push(end)}
 const gap=Math.abs(ends[1][0]-ends[0][0]),at=t<q.c?ends[0]:ends[1];s.ball(at[0]+(t<q.c?.15:-.15),at[1],.12,.125,.17,.125,white)
 if(q.mode)path(s,ends,.018,red);return 'Grip gap '+(gap*100).toFixed(1)+' cm · '+(gap<=.43?'handoff window open':'out of reach')
}
