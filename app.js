(() => {
 'use strict';
 const get = selector=>document.querySelector(selector);
 const all = selector=>Array.from(document.querySelectorAll(selector));
 function followTest(){
   if(location.hash!=='#catalog-test')return;
   const panel=get('#catalog-test');
   if(panel)panel.open=true;
 }
 followTest();
 addEventListener('hashchange',followTest);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const compact=matchMedia('(max-width:720px)');
 const bar=get('header'), signature=get('#name');
 const nav=get('nav');
 const story=get('.story'), rows=all('[data-scene]'), mobile=matchMedia('(max-width:900px)');
 const links=all('nav a'),sections=links.map(a=>get(a.hash)),progress=get('.progress');
 let last=-2,queued=false,active;
 function locate(){
   queued=false;
   const bh=bar.getBoundingClientRect().bottom;
   const distance=Math.max(1,document.documentElement.scrollHeight-innerHeight);
   let i=sections.findLastIndex(s=>s.getBoundingClientRect().top<=bh+Math.min(innerHeight*.3,210));
   if(scrollY>=distance-4)i=links.length-1;
   let current=rows[0], y=innerHeight*.51+Math.max(0,bh)*.49;
   for(const row of rows)if(row.getBoundingClientRect().top<=y)current=row;
   const r=current.getBoundingClientRect(), shown=story.getBoundingClientRect().bottom>bh;
   const offset=Math.min(1,Math.max(-1,(y-r.top)/r.height*2-1));
   bar.classList.toggle('scrolled',scrollY>45);
   bar.classList.toggle('compact-brand',signature.getBoundingClientRect().bottom<=bh+8);
   progress.style.transform='scaleX('+ Math.min(1,Math.max(0,scrollY/distance))+')';
   if(last!==i){
     last=i;links.forEach((a,n)=>n===i?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
   }
   if(current!==active){
     active=current;
     document.body.dataset.scene=current.id;
     current.classList.add('show');
   }
   window.currentScene={row:current,offset,mobile:mobile.matches,shown};
   window.dispatchEvent(new CustomEvent('scenechange',{detail:window.currentScene}));
 }
 function queue(){if(!queued){queued=true;requestAnimationFrame(locate)}}
 function orderHeader(){
   const file=get('.bar .download');
   const pause=get('#motion');
   const locale=get('.locale');
   if(compact.matches){pause.after(locale);locale.after(file);file.after(nav)}
   else {get('.brand').after(nav);nav.after(pause);pause.after(locale);locale.after(file)}
 }
 orderHeader();
 compact.addEventListener('change',orderHeader);
 addEventListener('scroll',queue,{passive:true});
 addEventListener('resize',queue);
 addEventListener('hashchange',queue);
 if('ResizeObserver'in window)new ResizeObserver(queue).observe(document.body);
 locate();

 const motion=get('#motion');
 const still=()=>document.body.classList.contains('paused');
 const finishIntro=()=>document.body.classList.add('intro-complete');
 get('.hero').addEventListener('focusin',event=>{
   if(event.target.matches(':focus-visible'))finishIntro();
 });
 const settings=document.documentElement.dataset;
 const defaultPause=()=>reduce.matches||!!navigator.connection?.saveData;
 function syncMotion(paused){
   if(paused)finishIntro();
   document.body.classList.toggle('paused',paused);
   document.body.classList.toggle('allow-motion',!paused);
   motion.hidden=false;
   motion.setAttribute('aria-pressed',String(paused));
   motion.title=paused?motion.dataset.play:motion.dataset.pause;
   motion.setAttribute('aria-label',motion.title);
   if(paused)for(const anim of document.getAnimations?.()||[]){
     if(anim.playState==='running'&&anim.effect.getComputedTiming().endTime!==Infinity)anim.finish();
   }
   dispatchEvent(new Event('motionchange'));
 }
 motion.addEventListener('click',()=>{
   settings.motion=still()?'on':'off';
   syncMotion(settings.motion==='off');
 });
 reduce.addEventListener('change',()=>{
   delete settings.motion;
   syncMotion(defaultPause());
 });
 syncMotion(settings.motion?settings.motion==='off':defaultPause());

 for(const trial of all('details.trial')){
   trial.addEventListener('toggle',()=>{
     queue();
     if(!trial.open||!trial.matches(':focus-within')&&!trial.matches(':hover'))return;
     const r=trial.getBoundingClientRect();
     const bottom=mobile.matches?trial.closest('.case').querySelector('.poster').getBoundingClientRect().bottom:r.bottom;
     const delta=Math.min(r.top-bar.offsetHeight-24,bottom-innerHeight+18);
     if(delta>2)window.scrollBy({top:delta,behavior:still()?'instant':'smooth'});
   });
 }
 if('IntersectionObserver'in window&&Element.prototype.animate){
   const entering=new Set();
   function settle(){
     for(const animation of entering)animation.finish();
     entering.clear();
   }
   let lastY=scrollY;
   addEventListener('scroll',()=>{
     if(entering.size&&Math.abs(scrollY-lastY)>innerHeight*.3)settle();
     lastY=scrollY;
   },{passive:true});
   document.addEventListener('focusin',settle);
   addEventListener('pagehide',settle);
   const io=new IntersectionObserver(entries=>{
     for(const e of entries){
       if(!e.isIntersecting)continue;
       const el=e.target;
       io.unobserve(el);
       if(still()||e.boundingClientRect.top<innerHeight||
         el.getBoundingClientRect().top<innerHeight||el.contains(document.activeElement))continue;
       const image=el.matches('.poster img');
       const animation=el.animate([
         {opacity:image ? .5 : .74,transform:'translateY(14px)'},
         {opacity:1,transform:'none'}
       ],{duration:490,easing:'cubic-bezier(.16,.76,.25,1)',fill:'backwards'});
       entering.add(animation);
       animation.onfinish=animation.oncancel=()=>entering.delete(animation);
     }
   },{rootMargin:'0px 0px 64px 0px'});
   all('.case-text,.school,.language,.description,.thesis,.poster img,section>h2:not(.sr),#projects h2')
     .forEach(el=>io.observe(el));
 }

})();
