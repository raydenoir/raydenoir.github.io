(() => {
 'use strict';
  function craneFrame(seconds,lag=0) {
 const W=40,H=36, a=new Uint8Array(W*H)
 const t=(seconds%7.2+7.2)%7.2,pi=Math.PI,S=Math.sin,C=Math.cos
 const curve=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
 const dot=(x,y,n)=>{x=Math.floor(x);y=Math.floor(y);if(x>=0&&y>=0&&x<W&&y<H)a[y*W+x]=n}
 function strip(x,y,w,n){for(let j=0;j<Math.round(w);j++)dot(Math.round(x)+j,Math.round(y),n)}
 function disk(x,y,r,n){
   for(let j=Math.floor(y-r);j<=y+r;j++)for(let i=Math.floor(x-r);i<=x+r;i++){
     if((i+.5-x)**2+(j+.5-y)**2<r*r)dot(i,j,n)
   }
 }
 function line(x,y,u,v,th,n){
   const dx=u-x,dy=v-y,len=dx*dx+dy*dy||1
   for(let j=Math.floor(Math.min(y,v)-th);j<=Math.max(y,v)+th;j++)
    for(let i=Math.floor(Math.min(x,u)-th);i<=Math.max(x,u)+th;i++){
     const k=Math.min(1,Math.max(0,((i+.5-x)*dx+(j+.5-y)*dy)/len))
     if((i+.5-x-dx*k)**2+(j+.5-y-dy*k)**2<=th*th*.25)dot(i,j,n)
   }
 }
 function poly(coords,n,dx=0,dy=0){
   for(let y=.5;y<H;y++){
     const xs=[]
     for(let i=0,j=coords.length-2;i<coords.length;j=i,i+=2){
       const y1=coords[i+1]+dy,y2=coords[j+1]+dy
       if((y1>y)!==(y2>y))xs.push(dx+coords[i]+(y-y1)*(coords[j]-coords[i])/(y2-y1))
     }
     xs.sort((a,b)=>a-b)
     for(let i=0;i<xs.length;i+=2)
       for(let x=Math.ceil(xs[i]-.5);x<xs[i+1]-.5;x++)dot(x,y,n)
   }
 }
 function moon(cx,cy,r,h){
   disk(cx,cy,r,2)
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
     const k=y*W+x
     if(!a[k])continue
     if(y>=h)a[k]=0
     else if(y>=h-2)a[k]=4
     else if(y>=h-6)a[k]=3
   }
 }

   const step=Math.floor(t*15+1e-5)%108
   const f=step<16?13+13*curve((step-4)/12):
     step<24?26+4*((step-16)/8)**2:
     step<96?step+6:102+6*curve((step-96)/12)
   const cycle=2*pi*(f-30)/108
   const q=cycle*3
   moon(20,18,15.25,34)

   function tween(data,n){
     const idx=data.findIndex(r=>r[0]>n)
     if(!idx)return data[0].slice(1)
     if(idx<0)return data[data.length-1].slice(1)
     const a=data[idx-1],b=data[idx],p=data[idx-2]||a,r=data[idx+1]||b
     const width=b[0]-a[0],u=(n-a[0])/width
     const w=u*(1-u),h=u*u*(3-2*u)
     const blend=Math.min(1,8*(1-C(cycle)))
     return a.slice(1).map((v,i)=>{
       const j=i+1,d=b[j]-v
       const m=(b[j]-p[j])*width/(b[0]-p[0])
       const s=(r[j]-a[j])*width/(r[0]-a[0])
       const smooth=h*d+w*((1-u)*m-u*s)
       return v+u*d+(smooth-u*d)*blend
     })
   }
   const clock=[[0,1],[1,2.12],[3,3.27],[5,4.05],[8,4.97],[11,6.1],
     [13,7.05],[15,8.05],[17,9.1],[19,10.45],[21,11.9],[23,12.95],
     [25,14.05],[27,15.2],[30,16.75],[32,17.4],[36,19]]
   const tick=(f+6)%36
   const phase=(tween(clock,tick+.35*S(cycle)*(1-C(q)))[0])%18
   const wing=[
    [0, 16,19, 17,12, 24,6, 34,.6, 24.5,11, 36,6.1, 25.5,16.3, 35,12.4, 25,20, 21,21],
    [2, 16,19, 16,12, 24,5, 34,.5, 25,10.6, 36,6, 26,16.5, 35,12.4, 25,19, 21,21],
    [3, 16,19, 16,14, 23,7, 35,2, 26,11, 37,7.5, 27,16.7, 35,13.8, 25,19, 21,21],
    [4, 16,19, 15,16, 22,12, 36,6, 29,13, 38,11, 29,17, 35,16, 26,20, 21,21],
    [5, 16,19, 16,18, 22,17, 37,13, 31,17, 38,17, 30,20, 35,20, 26,22, 21,22],
    [6, 16,18, 16,20, 22,24, 37,23, 31,25, 36,27, 29,27, 32,29, 23,26, 20,20],
    [7, 16,18, 15,22, 20,27, 32,33, 28,29, 34,31, 28,26, 32,27, 24,22, 20,19],
    [8, 16,18, 15,23, 18,29, 26,35, 25,30, 31,34, 28,28, 33,30, 24,22, 20,19],
    [9, 16,18, 16,22, 18,28, 24,35, 24,30, 29,34, 27,28, 32,30, 24,22, 20,19],
    [10,16,18, 17,21, 20,27, 26,35, 26,30, 30,34, 28,28, 33,30, 24,22, 20,19],
    [11,16,18, 19,19, 21,24, 31,33, 29,29, 34,31, 29,26, 34,27, 25,21, 20,19],
    [12,16,18, 21,17, 22,21, 35,29, 32,26, 36,27, 31,23, 34,24, 25,19, 20,19],
    [13,16,19, 20,14, 25,13, 37,21, 33,20, 35,22, 30,20, 32,22, 24,20, 21,21],
    [14,16,19, 19,12, 25,10, 36,14, 31,15, 35,17, 28,18, 32,19, 25,20, 21,21],
    [15,16,19, 19,11, 25,8, 35,9, 29,13, 35,14, 28,17, 32,18, 25,20, 21,21],
    [16,16,19, 18,11, 25,7, 34,5, 26,12, 35,10, 27,17, 33,15, 25,19, 21,21],
    [18,16,19, 17,12, 24,6, 34,.6, 24.5,11, 36,6.1, 25.5,16.3, 35,12.4, 25,20, 21,21]
   ]
   const far=[
    [0, 20,19, 16,10, 7,4, 12,11, 8,8, 14,15, 17,19],
    [2, 20,19, 16,9, 7,3, 11,10, 7,7, 14,14, 17,19],
    [4, 20,19, 14,12, 5,8, 9,12, 6,11, 12,14, 17,19],
    [5, 19,19, 12,17, 3,15, 7,17, 4,17, 10,19, 17,20],
    [6, 19,19, 13,21, 3,23, 8,23, 5,25, 11,24, 17,21],
    [8, 20,18, 13,22, 7,31, 11,28, 10,31, 15,27, 19,22],
    [10,20,18, 14,23, 10,30, 14,27, 13,30, 17,26, 19,22],
    [12,20,19, 14,18, 9,25, 12,24, 11,26, 15,23, 19,21],
    [14,20,19, 13,13, 6,15, 10,16, 8,17, 14,17, 17,19],
    [16,20,19, 15,11, 7,7, 12,12, 8,10, 14,15, 17,19],
    [18,20,19, 16,10, 7,4, 12,11, 8,8, 14,15, 17,19]
   ]
   const nearPose=tween(wing,phase)
   const farPose=tween(far,(phase+.52+.1*S(cycle))%18)
   const dx=.26*S(cycle)
   const dy=(.5+.8/3)+.44*S(5.6)+1.05*(C(q)-1)+1.37*S(q)+.24*S(2*cycle)
   const bank=curve((1+C(q))*.5)
   const head=Math.round(.68*S(q-.6)+.32*S(2*cycle+.4)+.26+bank)
   const heel=.305-4.75*(1-bank)+1.4*S(4.8)+1.55*(S(q-.4)+S(.4))+.62*S(2*cycle)
   const flare=(1-C(cycle))*.5
   const sweep=S(q-.62)+S(.62)
   for(let j=0;j<3;j++){
     const tip=6+j*4
     nearPose[tip]+=.58*flare*(j-1)
     nearPose[tip+1]+=.32*sweep*(1-j)
     if(j<2){
       nearPose[tip+2]-=.88*flare
       nearPose[tip+3]+=.42*flare*C(q)
     }
   }
   nearPose[7]=Math.max(.85-dy,nearPose[7])
   const open=curve((C((phase-1)*pi/9)-.18)/.69)
   const fan=[...nearPose.slice(4,8),...nearPose.slice(10,12),...nearPose.slice(14,18)]
   if(open>0)for(let tip=14;tip>=6;tip-=4){
     const x=nearPose[tip],y=nearPose[tip+1]
     nearPose[tip]-=1.8*open
     nearPose.splice(tip+2,0,x,y+.55*open)
   }
   if(open>0)poly(fan,0,dx-lag,dy)
   const sky=a.slice()
   a.fill(0)
   poly(farPose,5,dx,dy)
   const pen=(x,y,u,v,size)=>line(x+dx,y,u+dx,v,size,1)
   pen(24,20.5+dy,37,25.4+heel,1.65)
   pen(24,21+dy,34.4,28.5+heel,1.55)
   poly([14,18,18,16,22,17,28,21,30,22,25,22,20,22.5,16,21],1,dx,dy)
   const throat=(19.5+dy+15.8+head)/2+.59*S(q)+.31*S(2*cycle)
   pen(17,19.5+dy,13.5,throat,2.48)
   pen(13.5,throat,10,15.8+head,2.48)
   pen(10,15.8+head,7,15.3+head,3.05)
   strip(1+dx,15+head,8,1)
   strip(4+dx,16+head,4,1)
   strip(6+dx,13+head,3,2)
   strip(6+dx,14+head,3,1)
   poly(nearPose,1,dx,dy)
   if(phase>6&&phase<7){
     const [wx,wy,tx,ty]=nearPose.slice(4,8)
     poly([...nearPose.slice(0,6),wx+.62*(tx-wx),wy+.62*(ty-wy),
           30,23.5,24,20.4,20,19],1,dx,dy)
   }
   for(let y=13;y<27;y++)for(let x=24;x<32;x++){
     const n=y*W+x
     if(!a[n]&&a[n-1]&&a[n+1]&&a[n-W]&&a[n+W])a[n]=1
   }
   const bird=a.slice()

   const start=(19+Math.round(dy))*W+18
   const seen=new Uint8Array(W*H),stack=[start],adjacent=[-W,-1,1,W]
   seen[start]=1
   while(stack.length){
     const n=stack.pop()
     for(const d of adjacent){
       const p=n+d
       if(!seen[p]&&bird[p]&&bird[p]!==2){seen[p]=1;stack.push(p)}
     }
   }
   for(let n=0;n<W*H;n++)if(!seen[n]&&bird[n]!==2)bird[n]=0
   return {W,H,a:bird}
 }

 const canvas=document.querySelector('#vista'), out=canvas?.getContext('2d');
 const W=176,H=66,pi=Math.PI;
 const mix=(a,b,f)=>a+(b-a)*f;
 const ease=v=>{const u=Math.max(0,Math.min(1,v));return u*u*(3-2*u)};
 const hash=n=>{const f=Math.sin(47.189*n+.1)*21453.289;return f-Math.floor(f)};
 const stops=[
   [0,'c3d6fc','395593','9db7df','1a2945',1,59,19,12],
   [4,'cbd7ff','554785','b6badc','222743',1,57,22,12],
   [5.2,'ff8073','ad6371','e39eac','553047',.53,59,28,13],
   [6,'ff633e','ed713e','ffceb2','693044',.08,59,26,14],
   [8,'ffa551','d39b6c','ffe0bc','503e48',0,58,23,14],
   [12,'ff4840','718590','eaf5fe','334459',0,60,18,13],
   [15,'ff4536','857674','fff3da','423b42',0,62,19,14],
   [18.5,'ff292e','ba3629','f8ceb6','53202c',0,63,25,15],
   [19.5,'ff372f','d64238','ff9c6c','632336',.12,63,27,15],
   [20.6,'ef7274','854071','ed94a6','472844',.46,63,29,13],
   [22,'c9daff','3b5585','a1b7df','1d2841',1,62,20,12],
   [24,'c3d6fc','395593','9db7df','1a2945',1,59,19,12]
 ].map(([h,...args])=>[h,...args.map(a=>typeof a==='string'?a.match(/../g).map(c=>parseInt(c,16)):a)]);
 const blend=(a,b,f)=>a.map((n,i)=>mix(n,b[i],f));
 const color=(c,alpha=1)=>'rgba('+c.map(v=>Math.max(0,Math.min(255,Math.round(v)))).join(',')+','+alpha+')';
 function lighting(hour){
   hour=(hour+24)%24;
   const b=stops.findIndex(s=>s[0]>hour),a=stops[b-1],z=stops[b],f=ease((hour-a[0])/(z[0]-a[0]));
   return a.slice(1).map((v,n)=>Array.isArray(v)?blend(v,z[n+1],f):mix(v,z[n+1],f));
 }
 const tex=document.createElement('canvas');tex.width=W*8;tex.height=H*8;
 const ctx=tex.getContext('2d');
 const led=new Path2D();
 if(led.roundRect)led.roundRect(-3.48,-3.48,6.96,6.96,.68);
 else led.rect(-3.44,-3.44,6.88,6.88);
 const points=[],px=new Float32Array(W*H),py=new Float32Array(W*H);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const a=i+.5-W/2,b=j+.5-H/2,s=1-.000013*a*a-.000026*b*b;
   const x=704+8*a*s,y=264+8*b*s-.64*a;
   px[j*W+i]=x/8;py[j*W+i]=y/8;
   const lum=ease(Math.min(i,175-i)/27)*ease((65-j)/10)*ease(Math.min(y,528-y)/35);
   if(lum>.018&&y>=5&&y<=523)points.push([j*W+i,lum,s,-.08-.000025*a*b,x,y]);
 }
 const terrain=new Int16Array(W*H);
 function ridge(path,base,edge,depth){
   for(let i=1;i<path.length;i++){
     const [a,y]=path[i-1],[b,z]=path[i];
     for(let x=a;x<b;x++){
       const h=Math.round(mix(y,z,(x-a)/(b-a))+(hash(x*13+y)-.5)*.8);
       const lit=x<60?z>y:z<y;
       const face=lit?Math.min(1,Math.abs((z-y)/(b-a))*1.24):.08;
       const height=face*depth*(.16+.86*hash(x*2.7)+.21*Math.sin(x*1.41));
       for(let j=h;j<53;j++){
         const relief=hash(x*13+j+Math.floor(x+j*.6));
         const strip=hash(x*.22+.8);
         let level=base*(.54+.27*relief+.35*strip);
         if(j<h+height)level+=(edge-base)*(.54+.46*relief)*(1-(j-h)/Math.max(1,height));
         if(j===h&&lit)level=base+face*(edge-base)*(.68+.32*strip);
         terrain[j*W+x]=Math.round(level);
       }
     }
   }
 }
 ridge([[0,37],[17,28],[20,32],[30,27],[36,36],[40,34],[49,47],[57,47],[67,49],[78,46],[82,43],[85,44],[88,41],[92,47],[97,45],[104,48],[117,46],[127,42],[133,35],[143,38],[153,32],[176,36]],43,98,5);
 ridge([[0,28],[14,24],[19,31],[22,21],[25,17],[28,18],[31,29],[34,27],[36,29],[38,38],[42,42],[46,44],[50,48],[54,50],[73,50],[89,51],[104,50],[122,47],[130,42],[133,36],[135,31],[138,30],[141,33],[145,19],[148,17],[151,21],[153,27],[156,23],[160,25],[167,38],[176,42]],20,184,13);
 ridge([[0,40],[9,32],[17,33],[21,39],[25,41],[27,44],[33,46],[43,51],[57,52],[90,53],[107,53],[119,51],[130,46],[141,41],[147,37],[152,35],[157,30],[160,27],[163,23],[168,24],[172,31],[176,28]],7,116,5);
 for(const [x,y,h] of [[15,35,6],[19,38,10],[23,41,7],[30,45,5],[34,47,5],[140,42,6],[144,41,8],[149,38,7],[153,36,9],[157,33,7]]){
   for(let i=0;i<h;i++){
     const w=Math.max(0,Math.round(.22*i-.7*hash(i*15+x)));
     for(let k=-w;k<=w;k++)terrain[(y-h+i)*W+x+k]=3;
   }
 }
 function radiusAt(i,j,x,y){
   const a=j*W+i,b=y*W+x;
   return Math.hypot(px[a]-px[b],py[a]-py[b]);
 }
 const fps=15,restFrame=48,rest=craneFrame(4);
 function flight(t){
   const step=Math.floor(t*fps+1e-5);
   if(step===restFrame)return rest;
   if(step>restFrame)return craneFrame(4+(step-restFrame)%36/fps);
   const bird=craneFrame(.8+t);
   if(step<43)return bird;
   for(let y=0;y<20;y++)for(let x=0;x<bird.W;x++){
     const n=y*bird.W+x;
     const finish=y>=13&&x<10?43:y>=13&&x<16?44:x<24?46:47;
     if(step>=finish)bird.a[n]=rest.a[n];
   }
   return bird;
 }
 function landscape(t,hour=18){
   const progress=ease(t/3.2);
   const [disc,haze,snow,shade,night,cx,cy,radius]=lighting(hour);
   const sunX=Math.round(cx),sunY=Math.round(cy),r=Math.round(radius);
   const plane=terrain.slice();
   const colors=[];
   for(let v=0;v<=255;v++){
     const harsh=ease((v-12)/143);
     colors[v]=color(blend(shade,snow,harsh).map(n=>n*(harsh*.42+Math.min(1,v/65)*.64)));
     colors[-1000-v]=color(haze.map(n=>6+n*v/255),ease(v/23));
     colors[-1500-v]=color(blend([255,244,225],[220,234,255],night).map(n=>n*v/255));
     colors[-2000-v]=color(disc.map(n=>n*v/255));
   }
   colors[-3]='#fff9ec';colors[-4]=color(blend([169,159,153],[145,159,186],night));
   colors[-6]='#ff263a';
   const point=(x,y,n)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<W&&y>=0&&y<H)plane[x+W*y]=n};
   const bar=(x,y,w,n)=>{for(let i=0;i<w;i++)point(x+i,y,n)};
   for(let j=0;j<52;j++)for(let i=0;i<W;i++){
     if(plane[j*W+i])continue;
     const dist=radiusAt(i,j,sunX,sunY);
     const grain=.76+hash(i*13+j*.77)*.24;
     const horizon=ease((j-20)/32)*ease((105-Math.abs(i-sunX))/71);
     const corona=Math.exp((r-dist)/10);
     if(dist<=r)point(i,j,-2000-Math.round(255*(1-.23*night)*(.86+.14*ease((sunY-j+r)/(r*1.8)))));
     else{
       const val=Math.round((1-.49*night)*grain*(48*corona+59*horizon));
       if(val>1)point(i,j,-1000-val);
     }
   }
   if(night>.04){
     for(let i=0;i<56;i++){
       const x=Math.floor(hash(i+32)*160+8),y=Math.floor(hash(i+343)*33+1);
       if(terrain[y*W+x]||x>81&&x<134||radiusAt(x,y,sunX,sunY)<r+4)continue;
       const value=night*(.66+.34*Math.cos(hash(i+71)*6+t))*(53+hash(i+501)*124);
       if(value>14)point(x,y,-1500-Math.round(value));
     }
   }
   for(const [x,y,w] of [[10,16,10],[31,13,7],[9,36,18],[24,38,15],[128,43,20],[136,24,7],[152,14,13],[36,49,12],[82,48,18],[96,50,24]]){
     const u=x+Math.round(1.7*Math.sin(t*.25+y));
     bar(u,y,w,-1027);bar(u+2,y,Math.round(w*.46),-1083);
   }
   for(let j=49;j<52;j++){
     const first=[55,49,45][j-49],last=[75,96,112][j-49];
     for(let i=first;i<last;i++)point(i,j,-1000-Math.round(15+19*hash(i*7+j)));
     bar(sunX-3,j,6,-2000-[61,24,81][j-49]);
   }
   const phase=progress*2+Math.max(0,t-3.2)*.6;
   for(let j=0;j<13;j++){
     const w=Math.round(4+j*.65);
     const x=sunX+Math.round(Math.sin(.56*phase+j*7.7)*(1+j*.21));
     for(let i=35;i<132;i++){
       const d=Math.min(1,Math.abs(i-x)/(18+j*2));
       const lit=(1-d)*(.45+.55*hash(i+j*76))*Math.max(0,15-j);
       point(i,j+52,-1000-Math.round(5+3*lit));
     }
     const shift=Math.round((.5-hash(j*73))*(3+j*.47));
     const thick=j%3===0?186:j%2===0?117:35;
     const n=Math.round(w*(.43+.64*hash(j*32)));
     bar(x+shift-Math.round(n*.5),j+52,n,-2000-thick);
     if(j%2===0)bar(x-w-3,j+52,Math.ceil(n*.46),-2037);
     if(j%3===2)bar(x+w+1,j+52,Math.round(n*.65),-2051);
   }
   const bird=flight(t);
   const bx=86+Math.round(8*(1-progress)),by=7+Math.round(.8*Math.sin(progress*pi));
   for(let y=0;y<bird.H;y++)for(let x=0;x<bird.W;x++){
     const val=bird.a[y*bird.W+x];
     if(val)point(bx+x,by+y,val===2?-6:val===1?-3:-4);
   }

   ctx.resetTransform();ctx.clearRect(0,0,tex.width,tex.height);
   for(const [n,brightness,s,skew,x,y] of points){
     if(!plane[n])continue;
     ctx.globalAlpha=brightness;
     ctx.setTransform(s,skew,.018,s,x,y);
     ctx.fillStyle=colors[plane[n]];
     ctx.fill(led);
   }
   out.fillStyle='#070707';out.fillRect(0,0,canvas.width,canvas.height);
   const pixels=canvas.clientWidth*devicePixelRatio;
   out.save();
   if(pixels<760)out.filter='blur('+(pixels<390?1.06:.8)+'px)';
   out.drawImage(tex,0,0);
   out.globalCompositeOperation='screen';
   for(const [blur,gain] of [[5,.34],[23,.53],[58,.17]]){
     out.globalAlpha=gain;out.filter='blur('+blur+'px)';out.drawImage(tex,0,0);
   }
   out.restore();
 }

 if(!out)return;
 const time=document.querySelector('[data-time]'),slider=document.querySelector('#hour');
 const seconds=document.querySelector('#seconds');
 const stamp=document.querySelector('#stamp'),play=document.querySelector('#advance');
 const presets=[...document.querySelectorAll('[data-hour]')];
 const pad=n=>String(n).padStart(2,'0');
 const clock=d=>pad(d.getHours())+':'+pad(d.getMinutes());
 const hm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const fixed=()=>document.documentElement.dataset.motion?
   document.documentElement.dataset.motion==='off':reduce.matches||navigator.connection?.saveData;
 let override=null,playing=false,anim=0,timer,lastMinute=-1,epoch=null,base=0;
 let intro=!fixed()&&!location.hash,frame=intro?0:restFrame,startFrame=frame;
 const actual=d=>d.getHours()*60+d.getMinutes();
 const glyphs=[[14,17,19,21,25,17,14],[4,12,4,4,4,4,14],[14,17,1,2,4,8,31],[30,1,1,14,1,1,30],[2,6,10,18,31,2,2],[31,16,16,30,1,1,30],[14,16,16,30,17,17,14],[31,1,2,4,8,8,8],[14,17,17,14,17,17,14],[14,17,17,15,1,1,14]];
 function ledTime(str){
   let pixels='',x=0;
   for(const c of str){
     if(c===':'){x+=12;continue}
     glyphs[+c].forEach((bits,y)=>{for(let i=0;i<5;i++)if(bits&(16>>i))pixels+='M'+(x+i*4)+' '+(y*4)+'h3.5v3.5h-3.5Z'});
     x+=26;
   }
   return '<svg aria-hidden="true" viewBox="0 0 110 28" fill="currentColor"><path d="'+pixels+'"/><path fill="#ff4939" d="M53 5h4v5h-4zM53 18h4v5h-4z"/></svg>';
 }
 const drawTime=(d)=>{
   const value=clock(d);
   if(seconds)seconds.textContent=pad(d.getSeconds());
   if(!time||time.dateTime===value)return;
   time.dateTime=value;time.setAttribute('aria-label',value);time.innerHTML=ledTime(value);
   const offset=-d.getTimezoneOffset();
   const zone='UTC'+(offset<0?'−':'+')+Math.floor(Math.abs(offset)/60)+(offset%60?':'+pad(Math.abs(offset)%60):'');
   time.title=zone;
   time.parentNode.hidden=false;
   const tz=document.querySelector('#zone');
   if(tz)tz.textContent=zone;
 };
 function syncPreview(minutes){
   if(!slider)return;
   if(Number(slider.value)!==minutes)slider.value=minutes;
   slider.style.setProperty('--pos',minutes/1439*100+'%');
   stamp.textContent=hm(minutes);
   slider.setAttribute('aria-valuetext',stamp.textContent);
   for(const b of presets)b.setAttribute('aria-pressed',String(b.dataset.hour==='now'?override===null:override===+b.dataset.hour&&!playing));
   play.setAttribute('aria-pressed',String(playing));
   play.textContent=playing?'Остановить':'Сутки за 30 с';
 }
 function render(t){
   const d=new Date();drawTime(d);
   const minute=override??actual(d);
   syncPreview(minute);
   landscape(t,minute/60);canvas.parentElement.classList.add('ready');
 }
 function tick(){
   clearTimeout(timer);
   if(document.hidden)return;
   const d=new Date();drawTime(d);
   if(lastMinute!==actual(d)&&override===null&&lastMinute!==-1)render(frame/fps);
   lastMinute=actual(d);
   timer=setTimeout(tick,seconds?1010-d.getMilliseconds():Math.min(15000,60030-d.getSeconds()*1000-d.getMilliseconds()));
 }
 function animate(now){
   if(epoch===null)epoch=now;
   const age=(now-epoch)/1000,next=startFrame+Math.floor(age*fps+1e-5);
   if(next!==frame){
     frame=playing?next:Math.min(restFrame,next);
     if(playing)override=Math.floor((base+age*48)%1440);
     if(frame>=restFrame)intro=false;
     render(frame/fps);
   }
   if(playing||intro)anim=requestAnimationFrame(animate);
 }
 function resume(){
   cancelAnimationFrame(anim);
   startFrame=frame;epoch=null;base=override;
   render(frame/fps);
   if(!document.hidden&&(playing||intro))anim=requestAnimationFrame(animate);
 }
 function choose(value,run=false){
   override=value;playing=run;
   if(run)intro=false;
   resume();
 }
 if(slider){
   slider.addEventListener('input',()=>choose(+slider.value));
   presets.forEach(b=>b.onclick=()=>choose(b.dataset.hour==='now'?null:+b.dataset.hour));
   play.onclick=()=>choose(override??actual(new Date()),!playing);
 }
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){clearTimeout(timer);cancelAnimationFrame(anim);return}
   tick();resume();
 });
 reduce.addEventListener('change',()=>{
   if(fixed()){intro=false;playing=false;resume()}
 });
 if('ResizeObserver'in window){
   const fit=new ResizeObserver(()=>{
     if(!document.hidden&&!playing&&!intro)render(frame/fps);
   });
   fit.observe(canvas);
 }
 tick();
 resume();
})();
