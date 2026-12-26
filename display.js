(() => {
 'use strict';
 let screen=document.querySelector('#display');
 const holder=screen.parentElement;
 const en=document.documentElement.lang.split('-')[0]==='en';
 const text=(ru,english)=>en?english:ru;
 const source=document.createElement('canvas'), ctx=source.getContext('2d');
 source.width=320; source.height=160;
 const light='#fff',grey='#999',dim='#464646',accent='#ff4518';
 const box=(x,y,w,h,c=light)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 function type(s,x,y,size,c=light,font='Plex',weight=400){
   ctx.font=weight+' '+size+'px '+font+',monospace';ctx.fillStyle=c;ctx.fillText(s,x,y);
 }
 function arrow(x,y,c=light){
   box(x,y,13,1,c);
   for(let i=1;i<=5;i++){box(x+12-i,y-i,1,1,c);box(x+12-i,y+i,1,1,c)}
 }
 const clamp=x=>Math.min(1,Math.max(0,x));
 const mint='#66ffb4',dark='#040404';
 const smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
 const cycle=(x,n)=>(x%n+n)%n;
 const tone=n=>'rgb('+n+','+n+','+n+')';
 const rand=n=>cycle(Math.sin(n*17.64)*481.25,1);
 let current='identity',priorAngle=.39,lastAngle=.39,previous=null,reverse=false;
 function head(label,t){
   box(33,22,260,15);
   type(label,39,33,10,'black','Inter',680);
   for(let j=0;j<3;j++)box(17+j*4,25,2,9,j===Math.floor(t*1.6)%3?accent:light);
 }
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
   a.set(sky)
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
   for(let n=0;n<W*H;n++){
     if(bird[n])a[n]=bird[n]
     else if(bird[n-1]||bird[n+1]||bird[n-W]||bird[n+W])a[n]=0
   }
   for(let n=0;n<W*H;n++){
     if(!a[n]||bird[n])continue
     if(![-W-1,-W,-W+1,-1,1,W-1,W,W+1].some(d=>a[n+d]>=2&&a[n+d]<=4))a[n]=0
   }
   if(lag){
     const width=W+lag,lit=new Uint8Array(width*H)
     for(let y=0;y<H;y++)for(let x=0;x<width;x++){
       const n=y*W+x
       if(x<W&&(bird[n]||bird[n+1]||bird[n-1]||bird[n-W]||bird[n+W]))lit[y*width+x]=bird[n]
       else if(x>=lag)lit[y*width+x]=sky[n-lag]
     }
     return {W:width,H,a:lit}
   }
   return {W,H,a}
 }
 function identity(t){
   t=Math.floor(t*15+1e-5)/15
   const colors=['#030303','#c9c6bf','#dc2935','#b7132a','#731326','#999894']
   const phase=cycle(t,7.2)
   const intro=smooth(phase/1.26),exit=smooth((phase-6.02)/1.18)
   const fly=1-intro+exit
   const lag=Math.round(18*fly**1.4)
   const {W,H,a}=craneFrame(t,lag)
   if(fly>0){
     colors[2]='rgb('+Math.round(220-84*fly*fly)+',41,53)'
     colors[3]='rgb('+Math.round(183-68*fly*fly)+',19,42)'
   }
   const x0=22,y0=23,pitch=3
   const velocity=1-smooth(phase/.32)-smooth((phase-6.88)/.32)
   const cell=(x,y,w,c)=>box(x0+pitch*Math.round((x-x0)/pitch),y0+pitch*Math.round((y-y0)/pitch),pitch*Math.max(1,Math.round(w/pitch)),pitch,c)
   for(let i=0;i<42;i++){
     const y=y0+pitch*Math.round(2+rand(77+i)*30)
     const line=Math.floor((y-y0)/pitch)
     let end=W-1
     while(end>0&&!a[line*W+end])end--
     const x=x0+(end+1)*pitch
     const k=cycle(phase*(1+(i%4))/7.2+rand(i+16),1)
     const length=Math.floor((1-k)*(7+33*rand(2*i+6)))
     if(!end||length<1)continue
     const glow=Math.floor((.44+.56*Math.sin(Math.PI*k))*(60+96*rand(70+i)))
     cell(x+3,y,Math.round(20+48*rand(i)),'#141414')
     cell(Math.round(x+3+k*138),y,length,i%6===0?'#971524':tone(Math.round(glow*.81)))
   }
   for(let y=0;y<H;y++){
     let last=W
     while(last&&a[y*W+last-1]===0)last--
     const dx=pitch*Math.round((phase>5?-1:1)*29*fly*fly*rand(y*32)+velocity*69)
     for(let x=0;x<W;){
       const color=a[y*W+x],first=x
       do{x++}while(x<W&&a[y*W+x]===color)
       if(!color)continue
       const px=x0+first*pitch+dx,py=y0+y*pitch
       box(px,py,(x-first)*pitch,pitch,colors[color])
       const white=color===1||(color===5)
       if(fly>.22&&(x===last||white)){
         cell(px+(x-first)*pitch,py,Math.ceil(fly*30),colors[white?5:3])
       }
     }
   }
 }
 const packetTick=seconds=>Math.floor(seconds*12+1e-7);
 function flow(t){
   const tick=Math.max(0,packetTick(t)-8),phase=tick%72,paid=Math.floor(tick/72)%2===0;
   head(text('SALEBOT  /  ВОРОНКА ПРОДАЖ','SALEBOT  /  SALES FUNNEL'),tick/12);
   const arriving=phase<18,checking=phase>=18&&phase<33;
   const decided=phase>=33,send=phase-40,done=send>=13;
   const travel=phase-6,inX=46+Math.round(25*clamp(travel/11));
   const signal=paid?mint:accent;
   const caption=(s,x,y,size,c=light,w=610)=>type(s,x,y,size,c,'Inter',w);
   const packet=(x,y)=>box(x-2,y-2,5,5,light);
   const fade=decided?'#999':light;
   const fold=smooth((phase-3)/10),drop=Math.round(20*fold);
   const flap=arriving?accent:decided?'#8f8f8f':'#aaa';
   for(let j=Math.round(12*fold);j<12;j++)box(28-j,59+j,3+2*j,1,'#9f2d13');
   box(16,70,27,21,arriving?'#9f2d13':'#555');
   if(drop<20){
     box(19,61+drop,21,20-drop,light);
     if(drop<16)box(22,64+drop,10,2,dark);
     if(drop<13)box(22,68+drop,14,1,dark);
     if(drop<10)box(22,71+drop,11,1,dark);
   }
   for(let i=0;i<14;i++){
     const y=70+Math.floor(i*.75);
     box(16+i,y,1,91-y,flap);box(42-i,y,1,91-y,flap);
     box(16+i,y,1,1,dark);box(42-i,y,1,1,dark);
   }
   caption(text('Заявка','Sign-up'),en?10:12,104,10,fade);
   box(43,79,31,1,dim);
   if(arriving&&travel>=0)box(43,79,inX-43,1,accent);
   box(100,79,15,1,'#686868');
   box(114,55,1,49,'#686868');
   for(const y of [55,103])box(114,y,23,1,'#686868');
   if(send>=0)box(100,79,Math.min(15,send*5),1,signal);
   const bg=arriving?dark:checking?accent:signal;
   box(74,67,26,25,arriving?'#ccc':bg);
   box(75,68,24,23,bg);
   box(75,70,24,3,arriving?'#ccc':dark);
   if(arriving)caption('?',83,88,15);
   else if(checking){
     const n=phase-18;
     if(n<3)box(73,78-n*5,3,3+n*10);
     for(let j=0;j<3;j++)box(79+j*6,78,4,4,n>=2+j*4?dark:'#ff9363');
     box(79,86,Math.round(16*n/14),1,dark);
   }else caption(paid?text('Да','Yes'):text('Нет','No'),en?(paid?77:79):(paid?79:76),87,11,dark,760);
   caption(text('Курс','Payment'),en?66:74,104,10);
   caption(text('оплачен?','received?'),63,115,10);
   for(const yes of [true,false]){
     const y=yes?55:103,dir=yes?-1:1,chosen=decided&&paid===yes;
     const c=chosen?signal:'#717171';
     if(chosen&&send>=0){
       if(send>=3)box(114,79,1,dir*Math.min(24,(send-3)*4),c);
       if(send>=9)box(114,y,Math.min(23,(send-9)*6),1,c);
     }
     const hit=chosen&&done,age=phase-53;
     const ink=hit?dark:chosen||!decided?light:'#aaa';
     box(137,y-12,57,25,hit?c:'#747474');
     if(!hit)box(138,y-11,55,23,dark);
     if(hit){
       box(137,y+12,57,14,c);
       box(137,y+12,57,1,yes?'#1f8252':'#91250b');
     }
     if(yes){
       const progress=hit?Math.round(44*age/18):0;
       for(let i=0;i<10;i++){
         const a=5-Math.floor(i*.55);
         box(161+i,y-2-a,1,2*a+1,ink);
       }
       box(143,y+8,45,1,hit?'#319466':'#6a6a6a');
       box(143,y+8,progress,hit?2:1,ink);
       box(142+progress,y+7,3,3,ink);
       ctx.font=(hit?780:630)+' 8px Inter,monospace';ctx.fillStyle=ink;
       ctx.fillText(text('Открыть','Open'),139,y+22,en?21:32);
       ctx.fillText(text('урок','lesson'),en?163:174,y+22,en?29:18);
     }else{
       const tilt=hit?[0,-10,-18,-21,-17,-8,3,12,16,14,8,1,-5,-9,-8,-5,-1,1,0][age]:0;
       const lag=hit?[0,9,16,17,10,-3,-14,-19,-18,-12,-3,8,13,12,7,0,-5,-4,0][age]:0;
       box(164,y-9,3,3,ink);
       ctx.save();
       ctx.translate(165.5,y-7.5);ctx.rotate(tilt*Math.PI/180);
       box(-2.5,.5,5,12,ink);box(-4.5,1.5,9,11,ink);
       box(-5.5,3.5,11,9,ink);box(-6.5,10.5,13,2,ink);
       box(-8.5,11.5,17,2,ink);
       ctx.translate(0,6.5);ctx.rotate(lag*Math.PI/180);
       box(-2.5,9,5,2,ink);
       ctx.restore();
       if(hit&&age>=2&&age<13)for(const d of [-1,1])for(let i=0;i<2;i++){
         const r=16+i*4+Math.floor((age-2)%6/2);
         box(165+d*r,y-4,2,7,dark);
         box(165+d*(r-1),y-6,2,2,dark);
         box(165+d*(r-1),y+3,2,2,dark);
       }
       caption(text('Напомнить','Reminder'),en?145:140,y+22,9,ink,hit?740:610);
     }
   }
   if(arriving&&travel>=0)packet(inX,79);
   if(send>=0&&!done){
     const dir=paid?-1:1;
     if(send<3)packet(103+send*4,79);
     else if(send<9)packet(114,79+dir*(send-3)*4);
     else packet(114+(send-9)*6,79+dir*24);
   }
 }
 function transcript(chunks){
   const ticks=[];
   let line='';
   for(const [from,to,word] of chunks){
     const letters=word.trimStart().length;
     line+=word.slice(0,word.length-letters);
     for(let i=0;i<letters;i++){
       line+=word[word.length-letters+i];
       ticks.push([line.length,from+(to-from)*i/Math.max(1,letters-1)]);
     }
   }
   return {line,ticks,start:ticks[0][1],end:ticks[ticks.length-1][1]};
 }
 const turns=[
   {
     ru:transcript([[21,26,'По'],[29,39,'каз'],[42,42,' в'],[47,56,' суб'],[59,64,'бо'],[68,80,'ту?']]),
     en:transcript([[21,21,'A'],[25,36,' view'],[38,45,'ing'],[48,51,' on'],[54,62,' Sat'],[64,67,'ur'],[70,80,'day?']]),
     peaks:[[24,4,8],[32,5,20],[41,3,9],[51,4,13],[60,5,23],[69,4,14],[76,3,7]]
   },{
     ru:transcript([[106,115,'Да,'],[123,123,' в'],[126,136,' три'],[139,146,' ча'],[149,158,'са.']]),
     en:transcript([[106,115,'Yes,'],[123,127,' at'],[132,132,' 3'],[138,146,' p.'],[149,158,'m.']]),
     peaks:[[110,4,18],[124,3,6],[132,4,16],[142,5,22],[153,4,9]]
   }
 ];
 const voice=Array.from({length:134},(_,i)=>{
   const x=18+2*i;
   const turn=turns.find(({ru})=>x>=ru.start&&x<=ru.end);
   if(!turn)return 0;
   const amp=turn.peaks.reduce((a,[pos,w,h])=>a+h*Math.exp(-(((x-pos)/w)**2)),0);
   return amp*(.39+.63*Math.sin(i*21.131)**2);
 });
 function letters(part,x,y,size,ink,font,weight,caret){
   ctx.save();
   ctx.fontKerning='none';
   type(part,x,y,size,ink,font,weight);
   if(caret>0){
     const bar=x+Math.round(ctx.measureText(part).width)+1;
     ctx.globalAlpha*=caret;
     box(bar,y-size+2,1,size,accent);
   }
   ctx.restore();
 }
 const keys=new Map();
 function typeLine(s,clock,start,end,x,y,size,ink,font,weight){
   if(clock<start-.08)return;
   if(!keys.has(s)){
     const steps=[];
     let beats=0;
     for(let i=0;i<s.length;i++){
       if(s[i]===' '){beats+=.39;continue}
       if(steps.length)beats+=.84+rand(i+s.length)*.32;
       steps.push([i+1,beats]);
       if(s[i]===',')beats+=2.15;
       if(s[i]==='/')beats+=.43;
     }
     keys.set(s,steps.map(([n,b])=>[n,b/(beats||1)]));
   }
   const progress=(clock-start)/(end-start);
   let count=0;
   for(const [n,at] of keys.get(s)){
     if(progress<at)break;
     count=n;
   }
   const caret=smooth((clock-start+.08)/.08)*(1-smooth((clock-end)/.12));
   letters(s.slice(0,count),x,y,size,ink,font,weight,caret);
 }
 function call(t){
   const f=cycle(t,9.375),phase=2*Math.PI*f/9.375;
   const reset=smooth((f-8.78)/.58);
   const sweep=smooth((f-5)/.74)-reset;
   const playhead=16+Math.min(f,4.76)*32,cursor=Math.round(playhead);
   const report=smooth((f-5.06)/.44)*(1-smooth((f-8.89)/.39));
   if(report===0)head(text('АНАЛИЗ ЗВОНКОВ','CALL ANALYSIS'),t);
   else{
     head('',t);
     ctx.save();ctx.beginPath();ctx.rect(33,22,260,15);ctx.clip();
     const y=33-Math.round(report*15);
     type(text('АНАЛИЗ ЗВОНКОВ','CALL ANALYSIS'),39,y,10,'black','Inter',680);
     type(text('ОТЧЁТ В CRM','CRM REPORT'),39,y+15,10,'black','Inter',680);
     ctx.restore();
   }
   for(let i=0;i<voice.length;i++){
     const x=18+2*i;
     if(x>166)break;
     const picked=smooth((playhead-x+3)/5)*(1-reset);
     const k=smooth((sweep*1.35-clamp((x-18)/164)*.35));
     const y=Math.round(69-15*k);
     const pulse=Math.exp(-(((x-cursor)/9)**2))*smooth(f/.24)*(1-smooth((f-4.8)/.5));
     const amp=voice[i]*(1+.16*Math.sin(i*.22-12*phase)+.22*pulse);
     const a=Math.round(amp*(1-.59*k));
     const color=tone(Math.round(112+143*picked-30*k+15*Math.sin(i*.14-5*phase)));
     box(x,y-a,1,2*a+1,color);
   }
   const scan=smooth(f/.18)*(1-smooth((f-4.79)/.34));
   if(scan>0){
     const n=Math.round(26*scan);
     box(cursor-1,69-n,3,n*2+1,'black');
     box(cursor,69-n,1,n*2+1,accent);
     for(let i=0;i<4;i++)box(cursor-3+i,69-n+i,7-2*i,1,accent);
   }
   const rule=Math.round(99-28*sweep);
   box(18,rule,262,1,dim);
   for(let i=0;i<66;i++)box(18+i*4,rule,1,i%10===0?5:2,i%10===0?light:grey);
   function phrase(turn,fade,ink){
     const {start,end,ticks,line}=text(turn.ru,turn.en);
     if(playhead<start-5||f>fade)return;
     ctx.globalAlpha=smooth((playhead-start+5)/4)*(1-smooth((f-fade+.2)/.2));
     const index=Math.round((cursor-18)/2);
     for(let i=0;i<3;i++){
       const level=playhead>=start&&playhead<=end?voice[index+i-1]||0:0;
       const h=Math.round(1+Math.min(3,level*.23));
       box(19+3*i,118-h,2,h*2+1,ink);
     }
     let count=0;
     for(const [n,at] of ticks){
       if(playhead<at)break;
       count=n;
     }
     const caret=smooth((playhead-start+3)/3)*(1-smooth((playhead-end)/4));
     letters(line.slice(0,count),34,122,11,light,'Inter',590,caret);
     ctx.globalAlpha=1;
   }
   phrase(turns[0],2.65,accent);
   phrase(turns[1],5.36,light);
   if(f>5.3){
     ctx.globalAlpha=1-smooth((f-8.73)/.34);
     typeLine(text('Показ согласован','Viewing confirmed'),f,5.52,6.45,35,96,11,light,'Inter',620);
     typeLine(text('СУББОТА  /  15:00','SATURDAY  /  3 PM'),f,6.6,7.36,35,116,10,'#eee','Plex',500);
     const done=smooth((f-7.38)/.25);
     for(let i=0;i<Math.round(11*done);i++)box(18+i,91+(i<=3?i:6-i),2,2,mint);
     ctx.globalAlpha=1;
   }
 }
 let stencil;
 function photo(t){
   stencil??={
     glass:new Path2D('M-3.5 -32H3.5V-20C3.5 -15 11 -16 11 -8V33Q11 36 8 36H-8Q-11 36 -11 33V-8C-11 -16 -3.5 -15 -3.5 -20Z'),
     rim:new Path2D('M-9.5 -7Q-10 -13 -4 -15Q-7 -12 -7 -8L-7.5 -4Z'),
     sun:new Path2D('M6 1h4v1H6ZM6 2h5v1H6ZM3 3h1v1H3ZM7 3h3v1H7ZM2 4h3v1H2ZM8 4h1v1H8ZM1 5h2v1H1ZM1 8h3v1H1ZM1 9h5v1H1ZM12 9h3v1H12ZM1 10h6v1H1ZM13 10h2v1H13ZM2 11h7v1H2ZM3 12h7v1H3ZM4 13h7v1H4ZM6 14h4v1H6Z'),
     far:new Path2D('M4 2h1v1H4ZM5 3h2v1H5ZM6 4h2v1H6ZM6 5h2v1H6ZM7 6h1v1H7Z'),
     bird:new Path2D('M13 1h2v1H13ZM12 2h2v1H12ZM11 3h2v1H11ZM15 3h1v1H15ZM10 4h2v1H10ZM14 4h2v1H14ZM9 5h2v1H9ZM12 5h3v1H12ZM3 6h3v1H3ZM8 6h6v1H8ZM0 7h4v1H0ZM5 7h2v1H5ZM8 7h4v1H8ZM14 7h2v1H14ZM6 8h9v1H6ZM7 9h4v1H7ZM8 10h4v1H8ZM10 11h6v1H10ZM11 12h2v1H11ZM12 13h2v1H12Z')
   };
   head(text('PHOTOBASE  /  КАДРИРОВАНИЕ','PHOTOBASE  /  AUTO CROP'),t);
   const f=cycle(t,6.8),round=Math.round;
   const enter=smooth((f-5.93)/.87);
   const drawShot=(p,offset)=>{
     const turn=smooth((p-1.10)/1.07),crop=smooth((p-2.14)/.86);
     const pick=smooth((p-.61)/.46),ready=smooth((p-2.82)/.36);
     const angle=18*(1-turn),rad=-angle*Math.PI/180;
     const x=58,y=85,side=86;
     const cx=x+7*(1-crop),cy=y+5*(1-crop),scale=.69+.31*crop;
     const stroke=(x,y,w,h,r,c)=>{
       for(const i of [-1,1])for(const j of [-1,1]){
         const u=x+i*w,v=y+j*h;
         box(u,v,-i*r,-j*2,c);box(u,v,-i*2,-j*r,c);
       }
     };
     const grad=(x,w,stops)=>{
       const g=ctx.createLinearGradient(x,0,x+w,0);
       for(const [a,c] of stops)g.addColorStop(a,c);
       return g;
     };
     ctx.save();ctx.translate(0,offset);
     const batch=smooth((p-4.1)/.82);
     ctx.save();ctx.beginPath();ctx.rect(x-side/2,y-side/2,side,side);ctx.clip();
     box(15,42,86,86,'#171717');
     ctx.save();ctx.translate(15,42);ctx.scale(1-batch*.526,1-batch*.526);ctx.translate(-15,-42);
     const left=round(30-15*crop),right=round(94+7*crop);
     const paperStops=[[0,'#4e4b4c'],[.46,'#b4b1ad'],[1,'#424144']];
     const bg=grad(15,86,paperStops);
     box(left,42,right-left,86,bg);
     ctx.save();ctx.translate(cx,cy);ctx.rotate(rad);ctx.scale(scale,scale);
     function product(index){
       const color=['#c21b34','#bd8038','#dee1ce','#883c68'][index];
       const tint=['#320b16','#313523','#231923','#25142b'][index];
       const fill=(path,c)=>{ctx.fillStyle=c;ctx.fill(path)};
       ctx.save();
       ctx.beginPath();ctx.ellipse(2,36,17,2.4,0,0,Math.PI*2);
       ctx.fillStyle='#14131080';ctx.fill();
       const glass=stencil.glass;
       fill(glass,grad(-11,22,[[0,'#100d10'],[.11,tint],[.28,'#17171b'],[.57,'#08080b'],[.89,tint],[1,'#080607']]));
       ctx.save();ctx.clip(glass);
       const sheen=grad(-11,22,[[0,'#c7c3bd42'],[.06,'#00000000'],[.15,'#ffffff8a'],[.20,'#ffffff18'],[.30,'#ffffff00'],[.8,'#ffffff00'],[.94,'#e7d5c465'],[1,'#00000000']]);
       box(-11,-13,22,47,sheen);
       fill(stencil.rim,'#fff6df99');
       box(-3,-34,1,16,'#fff6df99');
       const paper=grad(-11,22,[[0,'#706c62'],[.16,'#ded4ba'],[.35,'#fff9e8'],[.71,'#e0d5bb'],[1,'#6a645b']]);
       box(-11,0,22,24,paper);
       box(-11,1,22,.8,'#91795f');box(-11,22,22,.8,'#91795f');
       ctx.save();ctx.translate(-9,2);ctx.scale(18/16,18/16);
       fill(stencil.sun,color);fill(stencil.far,'#6a6059');fill(stencil.bird,'#15141c');
       ctx.restore();
       box(-5,20,10,.8,'#342121');
       box(-10,32,20,2,'#090809');
       ctx.restore();
       const foil=grad(-4.4,8.8,[[0,'#291014'],[.15,color],[.31,'#fee6ba'],[.42,color],[.76,color],[1,'#290d13']]);
       box(-4,-37,8,14,foil);box(-4.5,-36,9,3,foil);
       box(-4,-33,8,1,'#291214aa');box(-4,-25,8,1,'#e7c89f');
       ctx.restore();
     }
     product(0);
     const tracking=pick*(1-smooth((p-2.11)/.34));
     if(tracking>0){
       ctx.globalAlpha=tracking;
       stroke(0,0,15,40,7,round(angle)===0?mint:accent);
     }
     ctx.restore();
     if(crop>0&&crop<1){
       box(left,42,1,86,light);box(right-1,42,1,86,light);
     }
     ctx.restore();
     if(batch>0){
       for(let n=1;n<4;n++){
         const xx=x+91*(n%2), yy=y+91*(n>>1);
         ctx.save();
         ctx.translate(15,42);ctx.scale(1-batch*.526,1-batch*.526);ctx.translate(-15,-42);
         ctx.translate(xx,yy);box(-43,-43,86,86,grad(-43,86,paperStops));
         product(n);ctx.restore();
       }
     }
     ctx.restore();
     stroke(x,y,43,43,11,ready>.5?mint:light);
     const label=(s,x,y,size,c=light,w=620)=>type(s,x,y,size,c,'Inter',w);
     ctx.save();ctx.beginPath();ctx.rect(109,42,100,86);ctx.clip();
     const slide=round(90*ready);
     ctx.translate(0,-slide);
     const signal=round(angle)===0?mint:accent;
     label(text('Наклон','Tilt'),111,59,12,light);
     label(round(angle)+'°',109,90,30,signal,700);
     box(111,109,61,1,'#5d5d5d');
     for(let i=0;i<=12;i++)box(111+5*i,114,1,i%3?2:5,i%3?dim:grey);
     ctx.save();ctx.translate(141,109);ctx.rotate(rad);
     box(-30,-1,60,2,signal);box(-2,-2,5,5,light);ctx.restore();
     ctx.translate(0,90);
     label(text('Готово','Ready'),111,59,12,mint);
     label('122',109,86,28,light,690);
     label(text('из 127','of 127'),111,101,12,light,520);
     box(111,108,55,1,dim);
     ctx.translate(110,122);ctx.scale(.93,1);
     label(text('5 на проверку','5 to review'),0,0,9,'#ddd',570);
     ctx.restore();ctx.restore();
   };
   ctx.save();ctx.beginPath();ctx.rect(0,40,320,96);ctx.clip();
   drawShot(f,-round(96*enter));
   if(enter>0)drawShot(0,96-round(96*enter));
   ctx.restore();
 }
 function catalog(t){
   const factor=40,angle=Math.PI*2/factor;
   head(text('WOOCOMMERCE  /  ИМПОРТ','WOOCOMMERCE  /  IMPORT'),t);
   const p=cycle(t,6.8),round=Math.round;
   const fill=smooth((p-.26)/1.20),roll=smooth((p-1.74)/1.31);
   const done=smooth((p-2.70)/.41),reset=smooth((p-6.21)/.59);
   const active=done*(1-reset),cx=57,cy=85;
   const count=fill*factor*(1-roll)+roll;
   function segment(i,inner,outer,width,color){
     ctx.save();ctx.translate(cx,cy);ctx.rotate(i*angle);
     box(-width/2,-outer,width,outer-inner,color);ctx.restore();
   }
   for(let i=0;i<factor;i++){
     const major=i===0&&roll>.45;
     const c=major?mint:i<round(count)?'#f6f4ee':i%5===0?'#6a6a6a':'#434343';
     segment(i,major?29:33,41,major?5:factor>30?1.9:3.1,c);
   }
   ctx.save();ctx.globalAlpha=(1-smooth((p-2.64)/.2))*(1-reset);
   segment(count,1,29,1.9,light);
   box(cx-3,cy-3,6,6,light);box(cx-1,cy-1,2,2,dark);
   ctx.restore();
   ctx.save();ctx.globalAlpha=active;
   ctx.translate(0,round(10*(1-done)));
   ctx.textAlign='center';
   type('≈',37,88,13,'#c7c7c7','Inter',600);
   type(String(factor),56,90,21,light,'Inter',710);
   type('×',76,89,14,mint,'Inter',600);
   type(text('БЫСТРЕЕ','FASTER'),57,103,8,mint,'Plex');
   ctx.restore();
   const glint=(p-3.1)/3.2;
   if(active&&glint>0&&glint<1){
     ctx.save();ctx.globalAlpha=.6*Math.sin(glint*Math.PI)**2;
     for(let i=1;i<factor;i++){
       const k=i-glint*(factor+3);
       if(k>-4&&k<=0)segment(i,33,41,factor>30?1.9:3.1,tone(240+k*40));
     }
     ctx.restore();
   }
   const label=(s,x,y,size,c=light,w=600)=>type(s,x,y,size,c,'Inter',w);
   label(text('4 импорта','4 imports'),110,53,10,'#c8c8c8',540);
   label('24:42',109,75,21,light,640);
   box(110,82,61,1,'#515151');
   label(text('213 записей','213 records'),110,96,10,mint,600);
   label('00:36',109,121,21,mint,680);
 }
 function trial(t){
   head(text('СОХРАНЕНИЯ ТОВАРОВ','SAVES PER IMPORT'),t);
   const p=cycle(t,7.6);
   const fade=1-smooth((p-7.12)/.48);
   const pass1=Math.round(49*smooth((p-.34)/1.44));
   const pass2=Math.round(45*smooth((p-2.32)/1.42));
   const count=pass1+pass2;
   const targets=[9,26,38], saved=targets.filter(n=>n<pass1).length;
   const label=(s,x,y,sz,c,w=610)=>type(s,x,y,sz,c,'Inter',w);
   ctx.save();ctx.textAlign='center';
   label(text('Штатный','Default'),52,52,10,light);label(text('Плагин','Plugin'),139,52,10,mint);
   const fill=(x,y,n,base,shade)=>{
     box(x,y,5,5,base);
     if(n){ctx.save();ctx.globalAlpha=fade;box(x,y,5,5,shade);ctx.restore()}
   };
   for(let i=0;i<49;i++){
     const x=7*(i%7),y=58+7*Math.floor(i/7);
     const scan=pass1<49&&pass1===i&&p>.36;
     const c=i<pass2?'#ffffff':i<pass1?'#969696':scan?'#f8f8f8':'#303030';
     fill(28+x,y,i<pass1||scan,'#303030',c);
     fill(115+x,y,i<pass1&&targets.includes(i),'#373737',mint);
   }
   const k=smooth((p-.22)/.4)*fade;
   ctx.globalAlpha=k;
   label(String(count),52,126,17,light,700);label(String(saved),139,126,17,mint,700);
   ctx.globalAlpha=k*(.55+.45*smooth((p-2.6)/1.4));arrow(90,81,mint);
   ctx.restore();
 }
 const painters={identity,salebot:flow,speech:call,retail:photo,catalog,trial};
 const angles={identity:.335,salebot:.272,speech:.314,retail:.204,catalog:.346,trial:.232};
 function buffer(w=320,h=160){
   const canvas=document.createElement('canvas');
   canvas.width=w;canvas.height=h;
   return canvas;
 }
 const outgoing=buffer(),incoming=buffer();
 const macroLogo=true;
 const openingCut=()=>previous==='identity'&&current===(document.querySelector('.case[data-scene]')?.dataset.scene||'salebot');
 function departLogo(t){
   const progress=smooth(t/.72)
   const shift=3*Math.round(42*progress)
   box(0,0,320,160,'#030303')
   for(let j=0;j<42;j++){
     const y=14+3*j
     const offset=rand(32*j+19)
     if(y-shift>=14){
       const gone=smooth((t-.13*offset)/.45)
       const dx=3*Math.round((3+28*rand(5*j+77))*gone*gone)
       ctx.drawImage(outgoing,0,y,320,3,dx,y-shift,320,3)
       const tail=Math.min(6,Math.round(dx/6))
       if(tail){
         ctx.save()
         ctx.globalCompositeOperation='lighten'
         for(let k=1;k<=tail;k++){
           ctx.globalAlpha=.9-.075*k
           ctx.drawImage(outgoing,0,y,320,3,dx-3*k,y-shift,320,3)
         }
         ctx.restore()
       }
     }
     if(y+126-shift<140){
       const remain=1-smooth((t-.09-.14*offset)/.48)
       const dx=3*Math.round((3+22*rand(3*j+11))*remain*remain)
       ctx.drawImage(incoming,0,y,320,3,dx,y+126-shift,320,3)
     }
   }
 }
 function rollBand(top,h,k){
   const step=Math.round(h*smooth(k)), dir=reverse?-1:1;
   ctx.save();
   ctx.beginPath();ctx.rect(0,top,320,h);ctx.clip();
   ctx.drawImage(outgoing,0,top,320,h,0,top-dir*step,320,h);
   ctx.drawImage(incoming,0,top,320,h,0,top+dir*(h-step),320,h);
   ctx.restore();
 }
 function matrix(t){
   box(0,0,320,160,'#030303');
   painters[current](t);
   if(!previous||t>=.72){previous=null;return}
   incoming.getContext('2d').drawImage(source,0,0);
   if(openingCut()){
     departLogo(t);
   }else if(previous==='identity'||current==='identity'){
     rollBand(13,126,t/.72);
   }else{
     rollBand(22,15,t/.40);
     rollBand(40,96,(t-.09)/.63);
   }
 }
 function createLens(screen,plate=false){
   const gl=screen.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'});
   if(!gl)return;
   const program=gl.createProgram();
   function shader(k,code){
     const shader=gl.createShader(k);gl.shaderSource(shader,code);
     gl.compileShader(shader);
     if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
     gl.attachShader(program,shader);gl.deleteShader(shader);
   }
   shader(gl.VERTEX_SHADER,`#version 300 es
   out vec2 uv;
   void main(){
     vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
     uv=vec2(p.x,1.-p.y);
     gl_Position=vec4(p*2.-1.,0.,1.);
   }`);
   shader(gl.FRAGMENT_SHADER,`#version 300 es
   precision highp float;
   in vec2 uv;
   uniform sampler2D image;
   uniform vec4 lens;
   uniform vec4 framing;
   uniform float focus;
   uniform float pitch;
   out vec4 color;
   const vec2 res=vec2(320.,160.);
   float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
   vec3 sampleAt(vec2 xy,float lod){
     vec3 col=textureLod(image,xy/res,lod).rgb;
     return col*col;
   }
   void main(){
     vec2 p=(uv-.5)*vec2(1.,framing.w);
     p*=1.+.092*dot(p,p);
     float angle=lens.w + .039*lens.x + lens.z*.087;
     float s=sin(angle),c=cos(angle);
     p=mat2(c,s,-s,c)*p;
     float d=1.-.33*p.x+.48*p.y;
     if(focus>0.)d=mix(d,1.,.32*focus);
     vec2 xy=(vec2(p.x+.04*p.y,p.y*1.14)*(framing.x-44.*lens.z))/d+framing.yz+vec2(lens.x*4.,lens.y*4.+lens.z*7.);
     vec2 grid=(xy-vec2(22.,23.))/pitch;
     vec2 pos=floor(grid)*pitch+vec2(22.,23.)+vec2((pitch-1.)*.5),q=fract(grid)-.5;
     float depth=abs(.75*p.x-.81*p.y-.02+.095*lens.y);
     float blur=smoothstep(.04,.44,depth)*(1.-.78*focus)+lens.z*.7;
     float vign=smoothstep(.0,.235,uv.x)*(1.-smoothstep(.76,1.,uv.y))*smoothstep(.02,.23,uv.y);
     float light=(.93+.13*hash(pos))*(1.-smoothstep(.4,.8,length(p)));
     float r=dot(q*q,q*q)*28.;
     float cell=exp(-r*r*(pitch>1.?.59:1.95));
     float dotmask=.97-(pitch>1.?.04:.12)*pow(abs(sin(q.x*10.8)),12.);
     vec3 pixel=sampleAt(pos+.5,0.);
     vec3 colors=vec3(1.-.19*q.x,1.,1.+.19*q.x);
     vec3 a=pixel*(.008+cell*dotmask*colors)*light;
     vec3 n=sampleAt(xy,.42), f=sampleAt(xy,1.5), h=sampleAt(xy,3.8);
     vec3 b=mix(a,mix(n,f,blur*.44)*.59,clamp(blur,0.,1.));
     b+=n*.146+f*.195+h*.162+sampleAt(xy,5.)*.052;
     b+=.012*(.3+.7*cell);
     vec3 result=1.15*(1.-exp(-3.25*b));
     result+= (hash(gl_FragCoord.xy)-.5)*(.038+result*.084);
     if(framing.w<.75)vign*=1.-smoothstep(.765,1.,uv.x);
     color=vec4(result*vign,1.);
   }`);
   gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
   gl.useProgram(program);
   const lens=gl.getUniformLocation(program,'lens');
   const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
   for(const dir of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,dir,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   const framing=gl.getUniformLocation(program,'framing');
   const focus=gl.getUniformLocation(program,'focus');
   const pitch=gl.getUniformLocation(program,'pitch');
   return function project(source,x,y,shift,angle,width=207,cx=74,cy=78,detail=0,large=false){
     gl.uniform1f(focus,detail);
     gl.uniform1f(pitch,large?3:1);
     gl.uniform4f(framing,width,cx,cy,plate?screen.height/screen.width:.775);
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
     gl.generateMipmap(gl.TEXTURE_2D);
     gl.viewport(0,0,screen.width,screen.height);
     gl.uniform4f(lens,x,y,shift,angle);
     gl.drawArrays(gl.TRIANGLES,0,3);
   };
 }
 function hardwareLens(screen,plate=false){
   try{
     if(plate)return createLens(screen,true);
     const render=createLens(screen);
     return render;
   }catch{return null}
 }
 function softwareLens(surface,plate=false){
   const output=surface.getContext('2d',{alpha:false});
   const read=buffer().getContext('2d',{willReadFrequently:true});
   if(!output||!read)return;
   const mask=new Float32Array(64*64),toneMap=new Uint8ClampedArray(3072);
   for(let j=0;j<64;j++)for(let i=0;i<64;i++){
     const r=28*(((i-31.5)/64)**4+((j-31.5)/64)**4);
     mask[64*j+i]=.97*Math.exp(-1.95*r*r);
   }
   for(let i=0;i<toneMap.length;i++)toneMap[i]=293*(1-Math.exp(-3.25*i/1024));
   const stride=320*4,n=stride*160;
   const row=new Uint16Array(n),glow=new Uint16Array(n),power=new Uint16Array(n);
   function lightMap(source){
     read.drawImage(source,0,0);
     const data=read.getImageData(0,0,320,160).data;
     for(let i=8;i<n-8;i++){
       row[i]=data[i-8]+2*data[i-4]+3*data[i]+2*data[i+4]+data[i+8];
     }
     for(let i=2*stride;i<n-2*stride;i++){
       const spread=(row[i-2*stride]+2*row[i-stride]+3*row[i]+2*row[i+stride]+row[i+2*stride])/81;
       const halo=.38*data[i]+.62*spread;
       glow[i]=halo*halo*.0074;
       power[i]=data[i]*data[i]*.01575;
     }
   }
   let frame,fadeX,fadeY;
   return function project(source,x,y,shift,angle,width=207,cx=74,cy=78,detail=0,large=false){
     const w=surface.width,h=surface.height,aspect=plate?h/w:.775;
     if(!w||!h)return;
     if(frame?.width!==w||frame.height!==h){
       frame=output.createImageData(w,h);
       frame.data.fill(255);
       fadeX=Float32Array.from({length:w},(_,i)=>smooth(i/w/.235)*(aspect<.75?smooth((1-i/w)/.235):1));
       fadeY=Float32Array.from({length:h},(_,j)=>smooth((j/h-.02)/.21)*smooth((1-j/h)/.24));
     }
     lightMap(source);
     const pixels=frame.data;
     const a=angle+.039*x+.087*shift,c=Math.cos(a),s=Math.sin(a);
     const scale=width-44*shift,dx=c/w,dy=s/w;
     const ox=cx+4*x,oy=cy+4*y+7*shift,tilt=1-.32*detail;
     const focal=.02-.095*y;
     let k=0;
     for(let j=0;j<h;j++){
       const v=((j+.5)/h-.5)*aspect;
       let u0=(.5/w-.5)*c-v*s,v0=(.5/w-.5)*s+v*c;
       for(let i=0;i<w;i++,k+=4,u0+=dx,v0+=dy){
         const vign=fadeX[i]*fadeY[j],rr=u0*u0+v0*v0;
         const barrel=1+.092*rr,px=u0*barrel,py=v0*barrel;
         const gain=scale/(1+tilt*(-.33*px+.48*py));
         const xx=(px+.04*py)*gain+ox,yy=py*1.14*gain+oy;
         const gx=large?(xx-22)/3:xx,gy=large?(yy-23)/3:yy;
         const value=mask[((gy-Math.floor(gy))*64|0)*64+((gx-Math.floor(gx))*64|0)];
         const cell=large?Math.cbrt(value):value;
         const ambient=4+8*cell;
         if(xx<1||xx>=319||yy<1||yy>=159||!vign){
           pixels[k]=pixels[k+1]=pixels[k+2]=ambient*vign;
           continue;
         }
         const center=large?(Math.max(1,Math.min(158,24+3*Math.floor(gy)))*320+Math.max(1,Math.min(318,23+3*Math.floor(gx))))*4:((yy|0)*320+(xx|0))*4;
         const left=(xx-.5)|0,top=(yy-.5)|0;
         const fx=xx-left-.5,fy=yy-top-.5;
         const blur=clamp(smooth((Math.abs(.75*px-.81*py-focal)-.04)/.4)*(1-.78*detail)+shift*.7);
         const beam=.009+cell*(1-blur)*(1-smooth((rr-.16)/.48));
         const haze=1+1.18*blur;
         for(let m=0;m<3;m++){
           const p=(top*320+left)*4+m;
           const near=glow[p]+fx*(glow[p+4]-glow[p]);
           const far=glow[p+stride]+fx*(glow[p+stride+4]-glow[p+stride]);
           const level=ambient+beam*power[center+m]+haze*(near+fy*(far-near));
           pixels[k+m]=toneMap[level|0]*vign;
         }
       }
     }
     output.putImageData(frame,0,0);
   };
 }
 let software=false;
 function useSoftware(){
   const fresh=screen.cloneNode(false);
   const project=softwareLens(fresh);
   if(!project)return false;
   screen.replaceWith(fresh);screen=fresh;render=project;software=true;
   return true;
 }
 const plateSource=buffer(), ink=plateSource.getContext('2d');
 function rect(x,y,w,h,c=light){ink.fillStyle=c;ink.fillRect(Math.round(x),Math.round(y),w,h)}
 function label(s,x,y,size,c=light,font='Plex',weight=400){
   ink.font=weight+' '+size+'px '+font+',monospace';ink.fillStyle=c;ink.fillText(s,x,y);
 }
 const receipts=[
   ['OZON', text('05.12','5 DEC'),3000,1800,550],
   ['WB',   text('06.12','6 DEC'),1500,1000,300],
 ];
 function receipt(entry,t){
   const [market,date,sale,cost,fees]=entry;
   const rub=n=>String(n).replace(/(\d)(?=\d{3}$)/,text('$1 ','$1,'))+' ₽';
   rect(39,31,153,16);
   label(market,45,43,11,dark,'Inter',770);
   label(date,142,43,10,dark);
   for(let i=0;i<10;i++)rect(90+4*i,34,i%3===0?2:1,10,dark);
   const row=(name,n,y,index)=>{
     const lit=t>=index*.4&&t<index*.4+.4;
     label(name,43,y,10.5,lit?light:'#c5c5c5','Inter',530);
     ink.textAlign='right';
     label(rub(n),174,y,11,light);
     ink.textAlign='left';
     if(lit)rect(36,y-7,3,7,accent);
   };
   row(text('Продажа','Sale'),sale,63,0);
   row(text('Закупка','Cost of goods'),cost,79,1);
   row(text('Расходы','Fees'),fees,95,2);
   for(let x=39;x<179;x+=5)rect(x,103,3,1,grey);
   const k=smooth((t-1.1)/.48);
   rect(39,103,Math.round(140*k),1,mint);
   label(text('Прибыль','Profit'),42,122,12,light,'Inter',650);
   ink.textAlign='right';
   label(rub(sale-cost-fees),175,123,17,t<1.1?light:mint,'Inter',680);
   ink.textAlign='left';
 }
 function profit(t){
   const time=cycle(t,12), k=Math.floor(time/6), local=time%6;
   const y=Math.round(112*smooth((local-5.38)/.62));
   ink.save();ink.beginPath();ink.rect(0,23,320,112);ink.clip();
   ink.translate(0,-y);receipt(receipts[k],local);
   if(y){ink.translate(0,112);receipt(receipts[1-k],0)}
   ink.restore();
 }
 function orders(t){
   const n=cycle(t*.27,1)*28;
   for(let i=0;i<20;i++){
     const x=79+i*4,c=i<5?accent:i<n?'#898989':'#c3c3c3';
     const level=i<5||i===Math.floor(n);
     const width=[2,1,3,2,2,1,3][i%7];
     rect(x,60,width,level?20:16,i===Math.floor(n)?light:c);
     rect(x,82,width,1,i<5?accent:dim);
   }
   label('05',85,99,16,light,'Inter',640);
   label('/ 20',110,99,11,'#b3b3b3');
   rect(142,91,7,7,accent);
 }
 function search(t){
   const queries=en?[['deposit',1],['peaks',0],['beacon',2]]:[['вклад',1],['горы',0],['маяк',2]];
   const phase=cycle(t,10.8),i=Math.floor(phase/3.6),u=phase%3.6;
   const hit=smooth((u-.76)/.36)*(1-smooth((u-3.1)/.4));
   const [word,pick]=queries[i];
   const typed=word.slice(0,Math.min(1+Math.floor(u/.14),Math.ceil((3.6-u)/.09)));
   ink.save();
   const circle=(x,y,r,c)=>{
     for(let v=-r;v<=r;v++){
       const d=Math.floor(Math.sqrt(r*r+r*.25-v*v));
       rect(x-d,y+v,2*d+1,1,c);
     }
   };
   circle(94,66,4,light);circle(94,66,2,dark);
   for(let j=0;j<4;j++)rect(96+j,69+j,2,2);
   label(typed,105,72,14,light,'Inter',685);
   const cx=107+Math.round(ink.measureText(typed).width);
   ink.globalAlpha=.35+.65*Math.cos(Math.PI*u*1.35)**2;
   rect(cx,61,2,13,accent);ink.globalAlpha=1;
   for(let j=0;j<3;j++){
     const x=90+26*j,y=88;
     const strength=j===pick?hit:0;
     ink.globalAlpha=.58+.42*strength;
     const signal='rgb(255,'+Math.round(255-186*strength)+','+Math.round(255-231*strength)+')';
     if(!j){
       circle(x+4,y-5,2,signal);
       for(let v=0;v<=10;v++){
         const a=Math.round(v*.6);
         rect(x-3-a,y-4+v,2*a+1,1);
         if(v>4)rect(x+9-v,y-4+v,2*v-9,1);
       }
       rect(x-5,y,3,1,dark);rect(x-3,y+1,2,1,dark);
     }else if(j===1){
       circle(x,y,8,light);
       label('₽',x-4,y+4,12,dark,'Inter',810);
     }else{
       for(let k=0;k<4;k++)rect(x-k,y-8+k,2*k+1,1);
       rect(x-2,y-4,5,3,signal);rect(x-4,y-1,9,1);
       rect(x-2,y,5,5);rect(x-3,y+3,7,3);
       rect(x-2,y+1,5,2,dark);
       rect(x-8,y+5,16,1);rect(x-5,y+7,10,1);
       rect(x-8,y-3,4,1,signal);rect(x+5,y-3,4,1,signal);
     }
     if(strength){
       ink.globalAlpha=strength;
       for(const dx of [-1,1])for(const dy of [-1,1]){
         rect(x+11*dx,y+10*dy,-5*dx,-2*dy,accent);
         rect(x+11*dx,y+10*dy,-2*dx,-5*dy,accent);
       }
     }
   }
   ink.restore();
 }
 function events(t){
   const u=cycle(t,4.2),fade=1-smooth((u-3.8)/.4);
   ink.save();
   for(let j=0;j<2;j++){
     const dt=u-j*1.2,y=68+21*j,c=j?mint:accent;
     const done=smooth((dt-.65)/.15)*fade;
     const active=j?smooth((dt+.19)/.19)*fade:1;
     ink.globalAlpha=.25+.75*active;
     rect(66,y-5,14,11);rect(67,y-4,12,9,dark);
     for(let k=0;k<6;k++){
       rect(67+k,y-4+Math.floor(k*.8),1,2);
       rect(78-k,y-4+Math.floor(k*.8),1,2);
     }
     label('#42',84,y+4,11,light,'Plex',550);
     for(let k=0;k<14;k++){
       const p=dt*27-k;
       ink.globalAlpha=.25+.75*active*smooth(p/3)*fade;
       rect(107+k,y,1,1,light);
       if(k>=10){
         rect(107+k,y-(13-k),1,1,light);
         rect(107+k,y+(13-k),1,1,light);
       }
       ink.globalAlpha=active*smooth(p/2)*(1-smooth((p-2)/4));
       rect(107+k,y-1,1,3,light);
     }
     ink.globalAlpha=active*(1-smooth((dt-.53)/.17));
     label(j?text('Повтор','Retrying'):text('Отправка','Sending'),126,y+4,11,grey,'Inter',620);
     ink.globalAlpha=done;
     if(j){
       for(let k=0;k<4;k++)rect(125+k,y+k,2,2,c);
       for(let k=0;k<8;k++)rect(128+k,y+3-k,2,2,c);
     }else for(let k=0;k<8;k++){
       rect(126+k,y-4+k,2,2,c);rect(133-k,y-4+k,2,2,c);
     }
     label(j?text('Доставлено','Delivered'):text('Нет ответа','No reply'),140,y+4,11,c,'Inter',680);
   }
   ink.restore();
 }
 const plates={
   profit:[profit,234,112,83,.201],
   orders:[orders,128,112,81,.258],
   search:[search,122,114,81,.22],
   events:[events,182,132,79,.26]
 };
 const lenses=new Map();
 function drawPlate(key,t,w,h){
   if(!lenses.has(w)){
     const surface=buffer(w,h);
     const fallback=()=>{
       const size=Math.min(w,w>800?640:400);
       const next=buffer(size,Math.round(h*size/w));
       lenses.set(w,{surface:next,project:softwareLens(next,true)});
     };
     const project=hardwareLens(surface,true);
     if(project){
       lenses.set(w,{surface,project});
       surface.addEventListener('webglcontextlost',fallback,{once:true});
     }else fallback();
   }
   const {surface,project}=lenses.get(w);
   if(!project)return;
   const [paint,width,x,y,angle]=plates[key];
   rect(0,0,320,160,'#030303');
   paint(t);
   project(plateSource,0,.12*Math.sin(t*.85),0,angle,width,x,y,key==='orders'?0:.94);
   return surface;
 }
 function initPlates(){
   const nodes=document.querySelectorAll('canvas.proof');
   if(!nodes.length||!('IntersectionObserver'in window))return;
   const visible=new Set();
   let request=0,last=0;
   function update(now){
     request=0;
     if(!visible.size||document.hidden||document.body.classList.contains('paused'))return;
     if(!last||now-last>=50){
       last=now;
       for(const c of visible){
         const plate=drawPlate(c.dataset.visual,now*.001,c.width,c.height);
         if(plate)c.getContext('2d').drawImage(plate,0,0,c.width,c.height);
       }
     }
     request=requestAnimationFrame(update);
   }
   function refresh(){
     cancelAnimationFrame(request);
     last=0;
     request=requestAnimationFrame(update);
   }
   const observer=new IntersectionObserver(entries=>{
     for(const e of entries){
       if(e.isIntersecting)visible.add(e.target);
       else visible.delete(e.target);
     }
     refresh();
   });
   nodes.forEach(el=>observer.observe(el));
   window.addEventListener('motionchange',refresh);
   document.addEventListener('visibilitychange',refresh);
 }
 let render=hardwareLens(screen);
 if(!render&&!useSoftware())return;
 function draw(seconds,x,y){
   matrix(seconds);
   const roll=angles[current],k=smooth(seconds/.72);
   lastAngle=previous?priorAngle*(1-k)+roll*k:roll;
   const shift=current==='identity'&&!previous&&!reverse?Math.pow(1-clamp(seconds/1.26),4)*.43:0;
   const detail=current==='salebot'?(previous?k:1):previous==='salebot'?1-k:0;
   const captions=current==='speech'?(previous?k:1):previous==='speech'?1-k:0;
   const coarse=current==='identity'?(macroLogo||previous==='salebot'):openingCut();
   render(source,x,y,shift,lastAngle,207+23*detail,74+21*detail,78,detail+.56*captions,coarse);
 }
 const ready=Promise.all([document.fonts.load('600 12px Inter').catch(()=>{}),document.fonts.ready]);
 ready.then(initPlates);
 let frame=0,scene=null,then=0,start=null,vx=0,vy=0,x=0,y=0,scroll=0,visible=false;
 const body=document.body;
 let lost=false;
 function stop(){
   body.classList.remove('live');
   if(screen.parentElement!==holder)holder.append(screen);
   cancelAnimationFrame(frame);frame=0;scene=null;start=null;previous=null;
 }
 function queue(){if(!frame&&visible&&!document.hidden&&!body.classList.contains('paused')&&!lost)frame=requestAnimationFrame(tick)}
 function tick(now){
   frame=0;
   if(!visible||document.hidden||lost||body.classList.contains('paused'))return;
   if(suspended){
     if(start!==null)start+=now-then;
     suspended=false;
   }
   if(start===null)start=now;
   let s=(now-start)/1000;
   if(current==='identity'&&!previous)s=Math.floor(s*15+1e-5)/15;
   const a=vx+scroll*.64,b=vy+scroll*1.26;
   const still=Math.max(Math.abs(x-a),Math.abs(y-b))<.005;
   const dt=now-then;
   const cap=!still||s<1.6?(software?31:15):current==='speech'?31:41;
   const packetChanged=current==='salebot'&&packetTick(s)!==packetTick((then-start)/1000);
   if(dt>=cap||packetChanged||!s){
     const f=1-Math.exp(-Math.min(dt,75)/115);then=now;
     x+=(a-x)*f;y+=(b-y)*f;
     draw(s,x+.12*Math.sin(s*.76),y+.21*Math.cos(s*.84));
   }
   queue();
 }
 function resize(){
   const w=Math.min(software?820:1610,Math.round(screen.clientWidth*Math.min(2,Math.max(1.25,devicePixelRatio))));
   if(w>0&&screen.width!==w){screen.width=w;screen.height=Math.round(w*.775)}
   queue();
 }
 function change(state){
   if(!state||lost||body.classList.contains('paused')){stop();return}
   const {row,offset,mobile,shown}=state;
   const target=mobile?row.querySelector('.poster'):holder;
   if(!target||!painters[row.dataset.scene]){stop();return}
   const rect=target.getBoundingClientRect();
   visible=shown&&(!mobile||rect.top<innerHeight&&rect.bottom>0);
   scroll=mobile?0:offset;
   const next=row.querySelector('.trial[open]')?'trial':row.dataset.scene;
   if(scene!==row||screen.parentElement!==target||current!==next){
     previous=scene&&(!mobile||scene===row)&&start!==null?current:null;
     if(previous)outgoing.getContext('2d').drawImage(source,0,0);
     if(previous){priorAngle=lastAngle;reverse=!!(row.compareDocumentPosition(scene)&Node.DOCUMENT_POSITION_FOLLOWING)}
     if(scene===row)reverse=next!=='trial';
     scene=row;current=next;start=null;
     vx=0;vy=0;
     if(screen.parentElement!==target)target.append(screen);
     body.classList.add('live');
     resize();
   }
   queue();
 }
 window.addEventListener('pointermove',ev=>{
   if(ev.pointerType==='touch'||!visible||body.classList.contains('paused'))return;
   const r=screen.getBoundingClientRect();
   const inside=ev.clientX>r.left&&ev.clientY>r.top&&ev.clientY<r.bottom;
   vx=inside?clamp((ev.clientX-r.left)/r.width)*2-1:0;
   vy=inside?clamp((ev.clientY-r.top)/r.height)*2-1:0;
   queue();
 },{passive:true});
 for(const fold of document.querySelectorAll('.trial')){
   fold.addEventListener('toggle',()=>change(window.currentScene));
 }
 window.addEventListener('scenechange',e=>change(e.detail));
 window.addEventListener('motionchange',()=>change(window.currentScene));
 const observer='ResizeObserver'in window?new ResizeObserver(resize):null;
 observer?.observe(screen);
 let suspended=false;
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){
     suspended=true;
     cancelAnimationFrame(frame);frame=0;
   }else queue();
 });
 screen.addEventListener('webglcontextlost',()=>{
   observer?.unobserve(screen);
   if(!useSoftware()){lost=true;stop();return}
   observer?.observe(screen);
   resize();
 },{once:true});
 ready.then(()=>{change(window.currentScene);resize()});
})();
