import {tau,brass,white,wood,red,blue,green,iron,clamp,mix,path,disc,building,leaf,wave} from './common.js'
function person(s,x,y,z,size,color,heading=0){const h=size;for(const d of [-1,1])s.rod([x+d*.09*h,y,z],[x+d*.065*h,y+.36*h,z],.047*h,iron);s.turned(x,y+.31*h,z,[[.14*h,0],[.13*h,.10*h],[.17*h,.32*h],[.10*h,.39*h]],color);s.ball(x,y+.82*h,z,.105*h,.129*h,.11*h,0xc6a080);s.ball(x+.032*h*Math.sin(heading),y+.91*h,z,.13*h,.047*h,.14*h,wood)}
function bench(s,x,y,z){for(let i=0;i<4;i++)s.box(x,y+.28,z+(i-1.5)*.089,.83,.063,.076,wood);for(let d of [-1,1])s.box(x+d*.32,y+.13,z,.065,.26,.24,iron);s.box(x,y+.49,z-.16,.83,.18,.045,wood)}
export function steps(s,t,k){
 const q=s.controls,ob=(q.b-.5)*1.85,meeting=.25+.5*k;bench(s,ob,.08,-.1)
 const P=(d,u)=>{let f=clamp(u+(d===1?(q.c-.5)*.36:0));let x=d*(1.8-3.6*f),z=.36+.22*d*Math.sin((f-meeting)*Math.PI)+.22*Math.exp(-((x-ob)**2)/.24);return [x,z]}
 for(let d of [-1,1]){for(let j=0;j<=34*t;j++){let u=j/34,[x,z]=P(d,u),age=t-u;let m=s.ball(x,.047,z+(j%2?.035:-.035),.065*(1-age*.65),.018,.105*(1-age*.65),d>0?wood:iron);m.rotation.y=d*.6}let [x,z]=P(d,t);person(s,x,.06,z,.84,d>0?blue:red)}
 const [a,b]=[-1,1].map(d=>P(d,meeting)),ok=Math.hypot(a[0]-b[0],a[1]-b[1])<.37,carrier=ok&&t>meeting?1:-1,[x,z]=P(carrier,t);s.box(x+.15,.42,z,.23,.19,.13,wood);s.ring(x+.15,.54,z,.044,.011,brass);if(q.mode)s.view([0,5.3,1.8],[0,0,0])
 return 'At exchange · separation '+Math.hypot(a[0]-b[0],a[1]-b[1]).toFixed(2)+' · '+(ok?'suitcase changes hands':'missed meeting')
}
export function magician(s,t,k){
 const q=s.controls,swap=.28+.44*q.c,screenX=(t-k)*4,cam=[(t-.5)*2.9+(q.b-.5)*1.2,1.22,3.4],rabbit=[.21,1.06,0],cross=cam[0]+(rabbit[0]-cam[0])*(cam[2]-.61)/cam[2],hidden=Math.abs(cross-screenX)<.47
 disc(s,0,.25,0,1.38,.22,wood);s.turned(.21,.46,0,[[.41,0],[.42,.05],[.26,.08],[.26,.40],[.29,.43]],iron,'silk');if(t>=swap){s.ball(.21,.99,0,.17,.22,.16,white);for(let d of [-1,1])s.ball(.21+d*.075,1.23,.025,.044,.18,.06,white)}
 s.plaque(screenX,1,.60,[[-.48,-.57],[.48,-.57],[.48,.51],[.28,.65],[-.28,.65],[-.48,.51]],.05,red)
 if(q.mode)s.view(cam,rabbit);else s.rod(cam,rabbit,.012,brass);return 'Swap at '+swap.toFixed(2)+' · current sightline '+(hidden?'occluded':'open')
}
export function elevator(s,t,k){
 const q=s.controls,H=.63+k*.18,shaft=-.48+q.b*.23,n=Math.min(3,Math.floor(4*t));
 for(let i=0;i<4;i++){const y=.1+i*H;s.box(-.13,y,-.05,2.22,.12,1.14,wood);if(!q.mode)s.box(-.16,y+H/2,-.58,2.12,H,.09,[wood,red,green,white][i]);
 for(let j=0;j<6;j++){s.box(shaft+(j%2-.5)*.19,y+.08+Math.floor(j/2)*H/3,-.28,.18,H/3-.012,.27,i===3?iron:red)}
 if(i===0)s.plaque(shaft,y+.1,-.07,[[-.16,0],[.16,0],[.13,.2],[0,.29],[-.13,.2]],.06,iron);
 if(i===3)for(let d of [-1,1])path(s,[[shaft+d*.045,y,-.07],[shaft+d*.045,y+H,-.07]],.017,brass)}
 for(let d of [-1,1])s.rod([1.35,.06,d*.34],[1.35,3.05,d*.34],.035,brass);let y=.17+t*3*H;s.box(1.34,y,0,.62,.11,.72,wood);s.box(1.34,y+.36,-.32,.62,.65,.03,0x8baba7);s.box(1.34,y+.69,0,.67,.075,.75,brass)
 if(q.c>.7)s.view([2.5,y+.53,2.1],[shaft,y+.34,0]);return ['Hearth and flue','Brick chimney','Sealed service shaft','Cable conduit'][n]
}
export function market(s,t,k){
 const q=s.controls,caseW=2.60+q.b*.72,H=.16+1.42*t,awning=(.23+.62*k)*t
 s.box(0,.08,0,caseW,.16,1.05,wood);for(const d of [-1,1]){s.box(d*(caseW/2-.04),.22,0,.08,.28,1.05,red);s.box(0,.21,d*.49,caseW,.25,.065,red)}
 for(let d of [-1,1]){s.rod([d*1.12,.18,0],[d*1.12,H+.2,0],.039,brass);s.ring(d*.73,.26,.55,.045,.018,brass)}
 for(let i=0;i<10;i++){let x=(i-4.5)*.255;s.plaque(x,H+.18,-.4,[[0,0],[.255,0],[.255,.03],[0,.03]],.27+awning,i%2?white:red);s.ball(x+.128,H+.17,.27+awning-.40,.128,.055,.034,i%2?white:red)}
 for(let i=0;i<6;i++){let x=(i-2.5)*(.27+t*.15),y=.17+.54*t,z=.05+.18*q.c;s.turned(x,y,z,[[.06,0],[.10,.02],[.13,.16],[.115,.17],[.063,.03]],i%2?blue:white,'silk',24);s.ring(x+.13,y+.10,z,.045,.013,brass)}
 if(q.mode)s.box(0,.415,0,caseW,.012,1.01,green);return 'Case width '+caseW.toFixed(2)+' · overhead clearance '+(.41-H-.21).toFixed(2)
}
export function train(s,t,k){
 const q=s.controls,period=4.6,phase=[1,2,4],speeds=[1,1, .80+.40*k]
 for(let d=0;d<3;d++)for(let i=0;i<7;i++){const x=((i/7*period+t*phase[d]*period*speeds[d]+q.b*.28)%period)-period/2,z=(d-1)*.80;
 if(d===0){s.wedge(x,.47,z,.56,.94,green);s.wedge(x,.85,z,.16,.27,white)}else if(d===1)building(s,x,0,z,.47,.43+(i%3)*.12,i%2?wood:red);else{s.box(x,.27,z,.095,.54,.095,wood);s.box(x+.23,.32,z,.53,.073,.064,wood)}}
 const seam=Math.abs(phase[2]*(speeds[2]-1))*period;if(q.mode)s.view([0,.89,3.06],[0,.68,-.3]);s.light.position.x=-2+q.c*4
 return 'Ten-second loop · foreground seam offset '+seam.toFixed(2)
}
export function handles(s,t,k){
 const q=s.controls,type=Math.round(q.b*2),bodyK=[.21,.50,.79][type];s.lathe(-.3,0,bodyK,type===1?red:blue,.79);
 const height=.86+q.c*.49,lo=.42,rx=(h)=>-.3+.79*s.radius(h/(2.3*.79),bodyK),R=.18+k*.47,pts=[];
 for(let j=0;j<35;j++){const u=j/34,y=mix(lo,height,u);pts.push([rx(y)+R*Math.sin(u*Math.PI),y,0])}
 path(s,pts,.076,brass);for(let p of [pts[0],pts.at(-1)])s.ball(...p,.11,.09,.10,wood);s.root.rotation.z=.73*wave(t);
 if(q.mode)s.ball(rx((height+lo)/2)+R/2,(height+lo)/2,0,R*.42,(height-lo)*.31,.15,white)
 return 'Grip opening '+Math.max(0,2*R-.15).toFixed(2)+' · upper attachment '+(height<1.3?'below repair line':'crosses repaired rim')
}
export function street(s,t,k){
 const q=s.controls,curb=.16+.35*k;for(let j=0;j<13;j++){s.box((j-6)*.31,curb/2,-.26,.30,curb,.62,white);s.box((j-6)*.31,.055,.51,.30,.09,.77,j%2?wood:0xa8896c)}
 for(let j=0;j<3;j++)building(s,(j-1)*1.13,curb,-.73,.82,.82+.24*(j%2),j%2?wood:red)
 const bridgeX=(q.b-.5)*2.7;s.rod([bridgeX,.12,.62],[bridgeX+.25,curb+.07,-.02],.095,iron)
 const x=-1.75+3.5*t,z=.58-clamp((x-bridgeX)*3.4)*.69,y=z>.1?.13:curb+.10;
 person(s,-.96+.28*t,curb,-.22,.97,blue);s.ball(x,y,z,.083,.046,.057,iron);for(let d of [-1,1])for(let j=-1;j<=1;j++)s.rod([x+j*.03,y,z],[x+j*.046,y-.04,z+d*.074],.009,wood)
 if(q.mode)s.view([x-.55,y+.14,z+.22],[x+.27,y+.045,z]);else if(q.c>.74)s.view([-.5,1.8,1.8],[0,.5,-.5])
 return 'Curb in beetle body heights '+(curb/.082).toFixed(1)+' · '+(z>.1?'roadway':'upper pavement')
}
export function apartment(s,t,k){
 const q=s.controls,swaps=[.20,.51,.79],positions=swaps.map((u,i)=>{const phase=u+([k,q.b,q.c][i]-.5)*.27;return (t-phase)*15})
 s.box(0,.06,0,3.6,.12,1.9,wood);s.box(0,1.08,-.81,3.56,2.02,.10,green);s.box(-1.12,1.14,-.73,.72,.65,.08,white);s.box(-1.12,1.14,-.67,.56,.53,.05,blue);s.box(.09,.67,0,1.28,.09,.72,wood);
 for(const x of [-.45,.58])for(const z of [-.26,.26])s.rod([x,.08,z],[x,.64,z],.045,wood)
 if(t>=swaps[0])s.box(.09,.74,0,1.32,.05,.76,white)
 if(t>=swaps[1]){disc(s,.08,.78,0,.28,.23,red);for(let j=0;j<5;j++){let a=j*tau/5;s.rod([.08+.17*Math.cos(a),1,.15*Math.sin(a)],[.08+.17*Math.cos(a),1.16,.15*Math.sin(a)],.016,brass)}}
 if(t>=swaps[2])for(let j=0;j<7;j++){let x=(j-3)*.38;s.ball(x,1.76+.16*Math.sin(j),-.48,.12,.16,.11,j%2?red:brass);s.rod([x,1.62,-.48],[x-.05,1.3,-.46],.009,white)}
 positions.forEach(x=>{if(Math.abs(x)<2.5)s.box(x,1.10,.75,1.73,2.25,.09,red)})
 if(q.mode)s.view([0,1.15,4.8],[0,1.1,0]);let hidden=[k,q.b,q.c].filter(v=>Math.abs(v-.5)*.27*15<.72).length;return hidden+' of 3 set changes covered at their cue'
}
export function bridge(s,t,k){
 const q=s.controls,L=1.48+.56*k,b=t*1.26,A=[-1.18,.61,0],B=[A[0]+L*Math.cos(b),A[1]+L*Math.sin(b),0],pivot=[1.08,1.02,-.13],link=.62+.54*q.b;
 function pencil(angle){const x=A[0]+L*Math.cos(angle),y=A[1]+L*Math.sin(angle),a=Math.atan2(y-pivot[1],x-pivot[0]);return [pivot[0]+link*Math.cos(a),pivot[1]+link*Math.sin(a),.13]}
 const deck=s.box((A[0]+B[0])/2,(A[1]+B[1])/2,0,L,.105,.62,wood);deck.rotation.z=b;for(let z of [-.30,.30])path(s,[[A[0],A[1]+.22,z],[B[0],B[1]+.22,z]],.027,brass);
 for(let d of [-1,1])s.box(d*1.5,.31,0,.68,.6,.93,white);const end=pencil(b);path(s,[B,pivot,end],.028,brass);s.ball(...end,.046,.046,.046,iron)
 const trace=Array.from({length:46},(_,i)=>pencil(b*i/45));path(s,trace,.018,blue);let err=0;for(let i=0;i<46;i++){const u=i/45,goal=[mix(.28,1.21,u),.88+.35*Math.sin(u*Math.PI)+q.c*.33,.13];err+=Math.hypot(trace[i][0]-goal[0],trace[i][1]-goal[1]);if(q.mode)s.ball(...goal,.024,.024,.018,red)}
 return 'Trace mean offset '+(err/46).toFixed(2)+' · span '+L.toFixed(2)
}
export function noon(s,t,k){
 const q=s.controls,T=[(k-.5)*2.5,(q.b-.5)*1.6],speed=1.3+.8*q.c,elapsed=t*3,rad=elapsed*speed;let heard=0
 for(let j=0;j<3;j++)for(let i=0;i<4;i++){let x=(i-1.5)*.88,z=(j-1)*.69,y=j*.13;building(s,x,y,z,.44,.42+(i%2)*.08);const px=x+.32,pz=z+.18,d=Math.hypot(px-T[0],pz-T[1]),yes=d<=rad;heard+=Number(yes);person(s,px,y,pz,.48,yes?brass:blue);let a=yes?Math.atan2(T[1]-pz,T[0]-px):Math.PI/2;s.rod([px,y+.39,pz],[px+.09*Math.cos(a),y+.39,pz+.09*Math.sin(a)],.018,wood)}
 if(!q.mode){building(s,T[0],0,T[1],.49,1.38);s.ring(T[0],1.13,T[1]+.23,.09,.019,brass);s.ring(T[0],.09,T[1],Math.max(.03,rad),.012,brass,true)}
 return 'Witnesses turned '+heard+' / 12 · elapsed '+elapsed.toFixed(2)+' s'
}
