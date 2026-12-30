import {tau,brass,white,wood,red,blue,green,iron,clamp,mix,path,gear,disc,building,boat,leaf,wave} from './common.js'
export function lamp(s,t,k){
 const q=s.controls,angle=s.mechanicalPhase*1.36+.04,span=.92+k*.86,hinge=[-1.35,.29,0],elbow=[hinge[0]+span*Math.cos(angle),hinge[1]+span*Math.sin(angle),0],b=3.10-t*(1.65+q.b*.7),end=[elbow[0]+1.04*Math.cos(b),elbow[1]+1.04*Math.sin(b),0],lid=.58+q.c*.48;
 s.box(0,.08,0,3.35,.16,1.25,red);for(const d of [-1,1]){s.box(0,.23,d*.61,3.35,.28,.055,red);s.box(d*1.65,.23,0,.065,.28,1.25,red)}
 const cover=s.box(0,lid+.63*Math.sin(t*1.53),-.62+.63*Math.cos(t*1.53),3.35,.06,1.26,0xa74232);cover.rotation.x=-t*1.53
 for(const [a,b] of [[hinge,elbow],[elbow,end]])for(const z of [-.09,.09])s.rod([a[0],a[1],z],[b[0],b[1],z],.047,brass)
 for(const p of [hinge,elbow,end]){s.ball(...p,.119,.119,.155,iron);s.ball(p[0],p[1],.16,.064,.064,.024,brass)}
 s.turned(end[0],end[1]-.14,0,[[.30,0],[.31,.027],[.23,.15],[.10,.24],[.06,.25]],brass,'brass')
 const clearance=lid-Math.max(elbow[1]+.12,end[1]+.12)
 if(q.mode)s.box(0,lid,0,3.2,.013,1.2,green)
 return 'Lid plane clearance '+(clearance*100).toFixed(1)+' cm · '+(clearance>=0?'below lid':'above lid')
}
export function lighthouse(s,t,k){
 const q=s.controls,N=2+Math.round(q.b*5),yaw=t*tau,beamWidth=.07+q.c*.26;
 const tower=[[.68,0],[.70,.10],[.62,.19],[.43,1.55],[.53,1.61],[.56,1.72],[.44,1.78]]
 s.turned(0,.05,0,tower,white);for(let j=0;j<3;j++)s.turned(0,.42+j*.36,0,[[.62-j*.042,0],[.598-j*.042,.10]],red)
 for(let i=0;i<11;i++)s.ring(0,1.8+i*(.022+.015*k),0,.38+.035*Math.sin(i*Math.PI/10),.018,brass,true)
 s.turned(0,2.22,0,[[.52,0],[.54,.035],[.16,.32],[.04,.39]],iron,'brass');s.ball(0,2.0,0,.13,.16,.13,0xffe9a4)
 for(let i=0;i<N;i++){let a=yaw+i*tau/N;const p=[[0,2,0],[2.3*Math.cos(a-beamWidth),1.87,2.3*Math.sin(a-beamWidth)],[2.3*Math.cos(a+beamWidth),2.12,2.3*Math.sin(a+beamWidth)]];s.skin(0,0,0,p,[0,1,2],0xffdfa0,'glass')}
 boat(s,1.65,.22,.75,.53);if(q.mode)s.view([1.75,.75,1.35],[0,1.95,0])
 return N+' flashes per revolution · duty cycle '+Math.round(Math.min(1,N*beamWidth/Math.PI)*100)+'%'
}
export function moth(s,t,k){
 const q=s.controls,span=.82+.62*k,fold=q.mode?0:1-t,verts=[],idx=[];
 for(const side of [-1,1])for(let j=0;j<9;j++){
  const u=j/9,v=(j+1)/9;const P=(u,w)=>{const silhouette=(1-u*.54)*(.48+.35*Math.sin(u*Math.PI));let a=fold*1.35;
   return [side*u*span*1.35*Math.cos(a),.82+u*span*Math.sin(a)+(Math.round(u*9)%2)*fold*(.14+q.b*.25),w*silhouette+.32*Math.sin(u*Math.PI*1.6+q.c*.7)]}
  const p=[P(u,-1),P(v,-1),P(v,1),P(u,1)];s.skin(0,0,0,p,[0,1,2,0,2,3],j%2?0xede0c3:0xd9c7a8);path(s,[p[0],p[3]],.009,brass)
 }
 s.ball(0,.81,0,.10,.10,.49,wood);for(const d of [-1,1])path(s,[[0,.84,.42],[d*.11,.96,.57],[d*.24,1.01,.65]],.017,wood)
 return '18 pleats · fold angle '+Math.round(fold*77)+'°'
}
export function rain(s,t,k){
 const q=s.controls,settings=[k,q.b,q.c],branch=settings.map(x=>x>.5?1:-1),nodes=[[0,2.45,-.65]];let x=0
 branch.forEach((d,i)=>{x+=d*.42;nodes.push([x,1.85-i*.62,-.3+i*.4])})
 for(let j=0;j<3;j++)for(let i=0;i<=j;i++){const x=(i-j/2)*.88;building(s,x,1.50-j*.58,-.78+j*.4,.55,.38,i%2?wood:red)}
 for(let i=1;i<nodes.length;i++)path(s,[nodes[i-1],nodes[i]],.047,brass)
 for(let i=-3;i<=3;i+=2){disc(s,i*.42,.04,.54,.24,.12,wood);s.ball(i*.42,.18,.54,.21,.035,.21,blue)}
 for(let i=0;i<16;i++){const u=((t+i/16)%1)*3,j=Math.floor(u),f=u-j,p=nodes[j].map((v,d)=>mix(v,nodes[j+1][d],f));s.ball(...p,.043,.068,.043,blue)}
 if(q.mode)path(s,nodes,.022,white);return 'Water reaches courtyard '+(2.5+branch.reduce((a,b)=>a+b,0)/2)+' of 4'
}
export function fossil(s,t,k){
 const q=s.controls,n=92,cut=(t*2-1)*.53,segments=18,P=(i,j)=>{const u=i/n,a=u*(12+q.b*3),r=.14+(1.18+k*.35)*u*u,w=.065+.28*u,theta=j/segments*tau;return [(r+w*Math.cos(theta))*Math.cos(a),1.55+(r+w*Math.cos(theta))*Math.sin(a),w*.98*Math.sin(theta)]}
 const pts=[],ix=[];for(let i=0;i<=n;i++)for(let j=0;j<=segments;j++)pts.push(P(i,j))
 for(let i=0;i<n;i++)for(let j=0;j<segments;j++){let a=i*(segments+1)+j;if(pts[a][2]<=cut)ix.push(a,a+1,a+segments+1,a+1,a+segments+2,a+segments+1)}
 s.skin(0,0,0,pts,ix,0xb48657,'silk');let chambers=0
 for(let i=3;i<n;i+=3+Math.round(q.c*3)){let rim=[];for(let j=0;j<=segments;j++){let p=P(i,j);if(p[2]<=cut)rim.push(p)}if(rim.length>2){path(s,rim,.013,white);chambers++;if(q.mode)s.skin(0,0,0,rim,rim.slice(2).flatMap((_,j)=>[0,j+1,j+2]),0xc3ad8f)}}
 return chambers+' visible chamber boundaries · polishing plane '+cut.toFixed(2)
}
export function theater(s,t,k){
 const q=s.controls;for(let d of [-1,1]){s.box(d*1.84,1.37,-.15,.21,2.7,.65,red);for(let i=0;i<5;i++)s.ball(d*(1.73-i*.046),2.23,-.05,.08,.46-i*.065,.14,red)}
 s.box(0,2.68,0,3.8,.18,.7,brass);s.box(0,.15,0,3.7,.2,.78,wood);s.rod([-1.78,.53,-.50],[1.78,.53,-.50],.055,brass)
 for(let i=0;i<8;i++){let x=(i-3.5)*.43,b=t*tau+i*.64+(i===Math.round(q.b*7)?k*tau:0),Y=1.1+.19*Math.sin(b);s.ball(x,.5+.14*Math.sin(b),-.5,.18,.18,.065,brass);path(s,[[x,.53+.14*Math.sin(b),-.48],[x,Y,-.48],[x,Y,0]],.028,wood);s.plaque(x-.25,Y,0,[[0,0],[.14,.12],[.27,.14],[.20,.06],[.43,.04],[.51,-.12],[0,-.13]],.09,blue)}
 const phase=q.c*tau;boat(s,0,1.47+.19*Math.sin(t*tau+phase),.14,.86);if(q.mode)s.view([2.3,2.4,-5.9],[0,1.2,0]);return 'Selected cam '+(Math.round(q.b*7)+1)+' · phase '+Math.round(k*360)+'°'
}
export function vine(s,t,k){
 const q=s.controls,target=[(k-.5)*3,2.7,0],obstacle=[(q.b-.5)*1.6,1.4,0],steps=Math.round(5+t*68)
 function grow(X,col,ghost){let p=[-.62,.14,0],vx=.055,vy=.08
 for(let i=0;i<steps;i++){let dx=target[0]+X-p[0],dy=target[1]-p[1],dist=Math.max(.01,Math.hypot(dx,dy));vx=.74*vx+.26*.055*dx/dist;vy=.74*vy+.26*.055*dy/dist;
 let x=p[0]+vx,y=p[1]+vy,rx=x-obstacle[0],ry=y-obstacle[1],r=Math.hypot(rx,ry),R=.34+.16*q.c;if(r<R){x=obstacle[0]+rx/Math.max(.001,r)*R;y=obstacle[1]+ry/Math.max(.001,r)*R}
 let next=[x,y,.10*Math.sin(i*.22)+(ghost?-.17:0)];s.rod(p,next,.043*(1-i/125),col);if(i%8===4)leaf(s,x,y,next[2],.21,(i%16<8?.95:-.98),col);p=next}return p}
 disc(s,-.62,0,0,.34,.13,wood);s.ball(...obstacle,.34+.16*q.c,.34+.16*q.c,.32,white);if(q.mode)grow(.8,brass,true);const tip=grow(0,green,false);s.ball(...target,.17,.17,.17,brass);return 'Day '+Math.round(t*30)+' · tip to light '+Math.hypot(tip[0]-target[0],tip[1]-target[1]).toFixed(2)
}
export function mask(s,t,k){
 const q=s.controls,rows=38,cols=56,pts=[],faces=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){let v=j/rows,u=(i/cols-.5)*Math.PI*1.38,theta=v*Math.PI,y=1.53+1.14*Math.cos(theta),x=.86*Math.sin(theta)*Math.sin(u)*(1-.18*v),z=.60*Math.sin(theta)*Math.cos(u)
 const gauss=(cx,cy,w,h)=>Math.exp(-(((x-cx)/w)**2)-((y-cy)/h)**2)
 z+=.34*gauss(0,1.46,.14,.23)+.105*gauss(0,1.62,.10,.34)-.13*(gauss(.29,1.79,.21,.13)+gauss(-.29,1.79,.21,.13));pts.push([x,y,z])
 if(i<cols&&j<rows){let a=j*(cols+1)+i;faces.push(a,a+1,a+cols+1,a+1,a+cols+2,a+cols+1)}}
 s.skin(0,0,0,pts,faces,0xc9a27e,'silk');for(let d of [-1,1]){const eyeY=1.76;s.ball(d*.28,eyeY,.46,.164,.024+.048*q.b,.09,iron);path(s,Array.from({length:10},(_,i)=>[d*(.12+i*.042),1.94+(d>0?k-.5:.5-k)*i*.035,.53-i*.014]),.031,wood)}
 path(s,Array.from({length:19},(_,i)=>{let x=(i-9)/32;return [x,1.17+(q.c-.5)*x*1.0+.07*x*x,.54-.5*x*x]}),.021,wood)
 s.root.rotation.y=q.mode?Math.PI*.49:Math.sin(t*tau)*.27;return 'Brow '+Math.round((k-.5)*58)+'° · lid aperture '+Math.round(q.b*100)+'%'
}
