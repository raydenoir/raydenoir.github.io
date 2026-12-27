(()=>{
 'use strict';
 const q=s=>document.querySelector(s),cv=document.body.dataset.cv;
 const params=new URLSearchParams(location.search);
 const root=document.documentElement;
 const focus=params.get('focus'),formal=cv?params.get('formal')==='1':root.classList.contains('formal');
 const local=location.protocol==='file:';
 const locale=q('.locale');
 const site=new URL('.',locale.href);
 const storageKey='raydenoir:next:'+site.pathname;
 if(local){
   const paused=location.hash.endsWith('!paused');
   if(paused)history.replaceState(null,'',location.href.slice(0,-7).replace(/#$/,''));
   root.dataset.motion=paused?'off':'on';
 }else{
   try{
     const next=sessionStorage.getItem(storageKey);
     sessionStorage.removeItem(storageKey);
     if(next==='off '+location.href)root.dataset.motion='off';
     if(next==='on '+location.href)root.dataset.motion='on';
   }catch{}
 }
 const option=focus==='ai'||focus==='backend'||focus==='network'?focus:null;
 const emphasis=cv==='network'?'network':cv==='ai'?'ai':cv?(option?'backend':null):option;
 if(!cv&&option){
   const head=q('#experience-title');
   const order=option==='network'?['retail','salebot','speech','catalog']:option==='ai'?['speech','retail','catalog','salebot']:['salebot','speech','retail','catalog'];
   const cases=order.map(id=>document.getElementById(id)).filter(Boolean);
   head.after(...cases);
   const more=q('#more'), first=q('.featured'),lead=q(option==='network'?'#webhooks':option==='ai'?'#smysl':'#stockroom');
   if(lead&&first&&more&&first!==lead&&lead.classList.contains('compact')){
     first.before(lead);
     const community=more.querySelector('.community');
     if(community)community.after(first);else more.prepend(first);
     first.className='item compact';lead.className='featured';
     first.querySelector('.project-links a').className='link';
     lead.querySelector('.project-links a').className='action';
     if(option==='backend'&&q('#webhooks'))first.before(q('#webhooks'));
   }
   if(option==='ai'||option==='network'){
     const link=q('.resume-link');
     link.setAttribute('href',link.getAttribute('href').replace(/resume(-en)?\.html$/,'resume-'+option+'$1.html'));
   }
 }
 if(emphasis||formal){
   for(const a of document.querySelectorAll('a[href]')){
     if(!/^(\.\/|\.\.\/site\/)[a-z-]+\.html(#|$)/.test(a.getAttribute('href')))continue;
     const dest=new URL(a.href);
     if(emphasis&&(!a.closest('.versions')||a.hasAttribute('aria-current')))dest.searchParams.set('focus',emphasis);
     if(formal)dest.searchParams.set('formal','1');
     a.href=dest.href;
   }
 }
 let pinned=location.hash;
 const unpin=()=>{pinned=''};
 addEventListener('hashchange',()=>{pinned=location.hash});
 addEventListener('wheel',unpin,{passive:true});
 addEventListener('touchmove',unpin,{passive:true});
 addEventListener('keydown',e=>{if(['PageUp','PageDown','Space','End','Home','ArrowUp','ArrowDown'].includes(e.code))unpin()});
 const sync=()=>{
   const dest=new URL(locale.href);
   const id=location.hash.slice(1);
   const position=Array.from(document.querySelectorAll('main article[id], main section[id]')).filter(el=>{
     const r=el.getBoundingClientRect(),at=q('header').offsetHeight+innerHeight*.28;
     return r.top<=at&&r.bottom>at;
   }).pop();
   dest.hash=pinned===location.hash&&document.getElementById(id)?id:(scrollY<30?'':position?.id||'');
   if(id==='catalog-test'&&q('#catalog-test[open]')&&position?.id==='catalog')dest.hash=id;
   locale.href=dest.href;
 };
 locale.addEventListener('focus',sync);locale.addEventListener('pointerenter',sync);
 locale.addEventListener('click',sync);
 document.addEventListener('click',e=>{
   const a=e.target.closest('a[href]'),value=root.dataset.motion;
   if(e.defaultPrevented||!a||!value||a.getAttribute('href').startsWith('#')||
     !a.href.startsWith(site.href)||!a.pathname.endsWith('.html'))return;
   if(local){
     if(value==='off'){
       const original=a.href;
       a.hash+='!paused';
       setTimeout(()=>{a.href=original},0);
     }
   }else if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
     try{sessionStorage.setItem(storageKey,value+' '+a.href)}catch{}
   }
 });
 if(cv){
   for(const a of document.querySelectorAll('.versions a:not([aria-current])')){
     const dest=new URL(a.href);
     const mode=dest.pathname.includes('resume-network')?'network':dest.pathname.includes('resume-ai')?'ai':'backend';
     dest.searchParams.set('focus',mode);a.href=dest.href;
   }
   const mobile=matchMedia('(max-width:720px)'),home=q('.home'),nav=q('.bar nav');
   const layout=()=>{if(mobile.matches)q('.download').after(nav);else home.after(nav)};
   mobile.addEventListener('change',layout);layout();
 }
})();
