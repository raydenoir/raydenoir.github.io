(() => {
 'use strict';
 const sections=[...document.querySelectorAll('nav a')];
 const bar=document.querySelector('header'), progress=document.querySelector('.progress');
 let scheduled=false;
 function locate(){
   scheduled=false;
   const height=bar.offsetHeight,limit=Math.max(1,document.documentElement.scrollHeight-innerHeight);
   let i=-1;
   sections.forEach((a,n)=>{if(document.querySelector(a.hash).getBoundingClientRect().top<=height+innerHeight*.27)i=n});
   if(scrollY>=limit-4)i=sections.length-1;
   sections.forEach((a,n)=>n===i?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
   progress.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/limit))+')';
   bar.classList.toggle('scrolled',scrollY>35);
 }
 const schedule=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(locate)}};
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule);locate();
 const marks=[...document.querySelectorAll('mark[data-skill]')];
 const status=document.createElement('span');
 status.className='sr';
 status.setAttribute('role','status');
 document.querySelector('.skills').append(status);
 let active=null;
 function clear(){
   if(!active)return;
   active.classList.remove('active');
   active.setAttribute('aria-pressed','false');
   for(const mark of marks)mark.classList.remove('active');
   document.querySelectorAll('.cv-entry.focused').forEach(el=>el.classList.remove('focused'));
   active=null;
   status.textContent='';
 }
 function toggle(a){
   if(active===a)return clear();
   clear();
   active=a;
   a.classList.add('active');
   a.setAttribute('aria-pressed','true');
   const entries=new Set();
   for(const mark of marks){
     if(mark.dataset.skill!==a.textContent)continue;
     mark.classList.add('active');
     const entry=mark.closest('.cv-entry');
     if(entry.id!=='skills')entries.add(entry);
   }
   for(const entry of entries)entry.classList.add('focused');
   status.textContent=[...entries].map(el=>el.querySelector('h3').textContent).join(', ');
   const section=document.querySelector(a.hash);
   const mark=section.querySelector('mark.active');
   if(location.hash!==a.hash)history.pushState(null,'',a.hash);
   const offset=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||bar.offsetHeight;
   const bottom=mark.getBoundingClientRect().bottom-section.getBoundingClientRect().top;
   if(bottom+offset+20>innerHeight)mark.scrollIntoView({block:'center'});
   else section.scrollIntoView({block:'start'});
 }
 for(const a of document.querySelectorAll('.skills a')){
   a.setAttribute('role','button');
   a.setAttribute('aria-pressed','false');
   a.addEventListener('click',e=>{
     if(e.altKey||e.shiftKey||e.ctrlKey||e.metaKey||e.button!==0)return;
     e.preventDefault();
     toggle(a);
   });
   a.addEventListener('keydown',e=>{
     if(e.key!==' '||e.altKey||e.shiftKey||e.ctrlKey||e.metaKey)return;
     e.preventDefault();
     if(!e.repeat)toggle(a);
   });
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape')clear()});
 window.addEventListener('hashchange',clear);
})();
