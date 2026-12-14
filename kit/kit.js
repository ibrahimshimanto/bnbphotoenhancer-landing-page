/* Shared behaviour for Version A and Version B: smoothed scroll tracking, reveals, counters, video player. */
window.Kit=(function(){
  var d=document,root=d.documentElement,q=new URLSearchParams(location.search),STILL=q.has('still');
  var RM=matchMedia('(prefers-reduced-motion: reduce)').matches||STILL;
  if(STILL)root.classList.add('still');
  var $=function(s,c){return (c||d).querySelector(s)},$$=function(s,c){return [].slice.call((c||d).querySelectorAll(s))};
  var cl=function(v){return Math.max(0,Math.min(1,v))};
  var sine=function(t){return .5-Math.cos(Math.PI*cl(t))/2};
  var seg=function(p,a,b){return cl((p-a)/(b-a))};

  /* ---- scroll tracking ----
     One smoothed scroll value drives every scroll-linked move, so a mouse wheel never shows as steps.
     track(el,'pin',fn)   0 when el's top reaches the top of the window, 1 when its pinned stage lets go
     track(el,[a,b],fn)   0 when el's top is at a x window height, 1 when it is at b x window height
     fn runs only when its progress changes. */
  var tracks=[],cy=scrollY,raf=0,last=0;
  function top(el){var y=0;while(el){y+=el.offsetTop;el=el.offsetParent}return y}
  function measure(){tracks.forEach(function(t){t.top=top(t.el);t.h=t.el.offsetHeight;t.p=-1})}
  function run(){var H=innerHeight;tracks.forEach(function(t){
    var y=t.top-cy,p=t.r==='pin'?cl(-y/Math.max(1,t.h-H)):cl((t.r[0]*H-y)/((t.r[0]-t.r[1])*H));
    if(p!==t.p){t.p=p;t.fn(p)}})}
  function frame(now){var dt=Math.min(50,now-last||16);last=now;cy+=(scrollY-cy)*(1-Math.exp(-dt/90));
    if(Math.abs(scrollY-cy)<.4)cy=scrollY;run();raf=cy===scrollY?0:requestAnimationFrame(frame)}
  function wake(){if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
  function track(el,r,fn){if(!el)return;if(RM){fn(1);return}tracks.push({el:el,r:r,fn:fn,p:-1})}
  function start(){if(RM)return;measure();run();addEventListener('scroll',wake,{passive:true});
    var re=function(){measure();run();wake()};addEventListener('resize',re);addEventListener('load',re);
    if(window.ResizeObserver)new ResizeObserver(re).observe(d.body)}

  /* ---- reveal once, when a block is comfortably on screen. data-in="late" waits until it is well in view ---- */
  function obs(m){return RM||!window.IntersectionObserver?null:new IntersectionObserver(function(es,io){var n=0;es.forEach(function(e){
    /* also reveal anything already scrolled past, so a jump down the page never leaves blanks */
    if(e.isIntersecting||e.boundingClientRect.top<0){io.unobserve(e.target);e.target.style.setProperty('--n',n);
      (e.target._fn||[]).forEach(function(f){f(n)});e.target.classList.add('in');n++  /* callbacks first: they may set delays the reveal uses */}})},{rootMargin:'0px 0px '+m+' 0px'})}
  var soon=obs('-16%'),late=obs('-38%');
  function enter(el,fn){var io=el.dataset.in==='late'?late:soon;if(!io||el.classList.contains('in')){el.classList.add('in');fn&&fn(0);return}
    if(fn)(el._fn=el._fn||[]).push(fn);io.observe(el)}
  $$('[data-in]').forEach(function(el){enter(el)});

  function tween(a,b,ms,fn,wait){if(RM){fn(b);return}fn(a);var t0=performance.now()+(wait||0);
    (function f(){var k=cl((performance.now()-t0)/ms);fn(a+(b-a)*(1-Math.pow(1-k,4)));if(k<1)requestAnimationFrame(f)})()}
  $$('[data-count]').forEach(function(el){var b=+el.dataset.count,a=+el.dataset.from||0,pre=el.dataset.pre||'',suf=el.dataset.suf||'';
    var set=function(v){el.textContent=pre+Math.round(v)+suf};if(RM)return;set(a);
    enter(el.closest('[data-in]')||el,function(){tween(a,b,1500,set,+el.dataset.wait||0)})});

  /* ---- video player: data-video="clip.mp4" for our own files, data-yt="video id" for YouTube (loads only once clicked) ---- */
  var dlg;
  function player(){dlg=d.createElement('dialog');dlg.className='vp';
    dlg.innerHTML='<div class="vp-f"></div><button class="vp-x" type="button" aria-label="Close video"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
    d.body.appendChild(dlg);$('.vp-x',dlg).addEventListener('click',function(){dlg.close()});
    dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
    dlg.addEventListener('close',function(){var v=$('video',dlg);if(v){v.pause();v.removeAttribute('src');v.load()}$('.vp-f',dlg).textContent='';root.style.overflow=''})}
  function open(b){if(!dlg)player();var f=$('.vp-f',dlg),src=b.dataset.video;dlg.classList.toggle('wide',!src);dlg.setAttribute('aria-label',b.getAttribute('aria-label')||'Video');
    if(src){var v=d.createElement('video');v.controls=true;v.playsInline=true;v.poster=b.dataset.poster||'';v.src=src;f.appendChild(v);var pl=v.play();pl&&pl.catch(function(){})}
    else{var y=d.createElement('iframe');y.title=b.getAttribute('aria-label')||'Video';y.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';y.allowFullscreen=true;y.referrerPolicy='strict-origin-when-cross-origin';
      y.src='https://www.youtube-nocookie.com/embed/'+b.dataset.yt+'?autoplay=1&rel=0&playsinline=1';f.appendChild(y)}
    root.style.overflow='hidden';dlg.showModal()}
  $$('[data-video],[data-yt]').forEach(function(b){b.addEventListener('click',function(){open(b)})});

  return {RM:RM,STILL:STILL,$:$,$$:$$,cl:cl,sine:sine,seg:seg,track:track,start:start,enter:enter,tween:tween,topOf:top};
})();
