/* ===== Init ===== */
/* Opened from Google (/destination/..., /district/..., /stay/..., /activity/..., /program/...): the server put window.SEO in the page; open that page straight away */
function seoOpen(){const q=window.SEO||{},id=q.id;let ok=false;try{
    if(q.k==='destination'&&S.dests.find(x=>x.id===id)){placeGoDest(id);ok=true}
    else if(q.k==='district'&&placeById(id)){districtGo(id);ok=true}
    else if(q.k==='stay'&&find(id)){detail(id);ok=true}
    else if(q.k==='activity'&&actOf(id)){aDetail(id);ok=true}
    else if(q.k==='program'&&S.progs.find(x=>x.id===id)){progOpen(id);ok=true}
   }catch(e){}
   if(!ok)go('home');const c=document.getElementById('seo');if(c&&ok)c.remove()}
   const START=['home','resorts','activities','bookings','profile','about','terms','privacy'].includes(location.hash.slice(1))?location.hash.slice(1):'home';
   /* Loading screen: 2 seconds while the site boots and the visitor's current location is detected in the background */
   const T0=Date.now(),SPL=document.getElementById('splash'),SKH=document.getElementById('home').innerHTML; /* SKH = the skeleton page, shown again while no location is chosen */
   const hideSplash=()=>{if(!SPL||SPL.dataset.h)return;SPL.dataset.h=1;SPL.classList.add('out');setTimeout(()=>SPL.remove(),600)};
   setTimeout(()=>{hideSplash();openLocGate()},6000); /* safety: never stuck on the loading page (e.g. the permission prompt is ignored) */
   locPrefetch(); /* GPS + district lookup start NOW, in parallel with loading the data */
   boot().finally(()=>{try{liveStart()}catch(e){}if(!window.SEO&&!(S.locMode==='manual'&&curLoc())&&S.places.length)setNoLoc(true); /* no chosen location yet: stay on the skeleton page until one is picked or detected */
    if(window.SEO)seoOpen();else go(START);
    const loc=window.SEO?Promise.resolve():autoLoc(); /* current location is detected on every visit */
    /* the loading page stays until the district is known (or detection failed), but at least 2 s so the welcome animation and text can be read; a visitor who already chose a district manually does not wait */
    const wait=S.locMode==='manual'&&curLoc()?Promise.resolve():loc;
    wait.then(()=>setTimeout(()=>{hideSplash();if(!window.SEO)openLocGate()},Math.max(0,2000-(Date.now()-T0))))});
   
   /* Scroll-linked search bar: it narrows while it rises, then slides into the header where the location button was (no jumps, no layout shift) */
   (()=>{let t=0;const cl=x=>Math.min(1,Math.max(0,x));
   window.sbUpd=()=>{t=0;const b=document.body,bar=document.querySelector('.page.on .sbar');
   if(!bar||!b.classList.contains('hasbar')){b.style.setProperty('--s',0);b.style.setProperty('--b',0);b.classList.remove('sbin');return}
   let sn=bar.previousElementSibling;if(!sn||!sn.classList.contains('sbs')){sn=document.createElement('i');sn.className='sbs';bar.before(sn)}
   const y=sn.getBoundingClientRect().top,need=y+scrollY-64,s=need<=1?1:cl(scrollY/need),pb=cl(1-y/64);
   b.style.setProperty('--s',s.toFixed(3));b.style.setProperty('--b',pb.toFixed(3));b.classList.toggle('sbin',s>.6);
   const hs=bar.querySelector('.hsr'),wr=bar.querySelector('.wrap');if(!hs||!wr)return;
   const cs=getComputedStyle(wr),r=wr.getBoundingClientRect(),nl=r.left+parseFloat(cs.paddingLeft),nr=r.right-parseFloat(cs.paddingRight),lc=document.querySelector('.top .loc');if(!lc)return;
   /* docked: exactly the location button's size and place (its rect is read back without the fade/scale it gets while this bar rises) */
   const lr=lc.getBoundingClientRect(),sc=1-.06*s,lw=lr.width/sc,lh=lr.height/sc,cx=lr.left+lr.width/2,cy=lr.top+lr.height/2+6*s,tl=cx-lw/2,tr=cx+lw/2,tt=cy-lh/2,nh=50;
   bar.style.setProperty('--pt',(6+s*(tt-6)).toFixed(1)+'px');bar.style.setProperty('--hh',(nh+s*(lh-nh)).toFixed(1)+'px');
   hs.style.marginLeft=(s*(tl-nl)).toFixed(1)+'px';hs.style.marginRight=(s*(nr-tr)).toFixed(1)+'px'};
   const req=()=>{if(!t)t=requestAnimationFrame(sbUpd)};addEventListener('scroll',req,{passive:true});addEventListener('resize',req);sbUpd()})();
   