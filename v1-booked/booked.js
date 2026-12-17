/* Version 3. Needs ../kit/kit.js. */
(function(){
  var K=window.Kit,$=K.$,$$=K.$$,sine=K.sine,seg=K.seg,d=document;
  var root=d.documentElement,phone=matchMedia('(max-width:900px)'),SM=K.RM?'auto':'smooth';

  /* ---- hero: the original lands, turns over to the new photo, then is swiped away for the next place.
          On desktop the scroll then grows whichever photo is on top until it fills the window. ---- */
  var PAIRS=[['Guests','../kit/media/room-before.webp','../kit/media/room-after.webp','A living room'],
             ['Light','img/h-light-b.webp','img/h-light-a.webp','A garden pool'],
             ['Seasons','img/h-seasons-b.webp','img/h-seasons-a.webp','A house in the woods'],
             ['Angles','img/h-angles-b.webp','img/h-angles-a.webp','A family room']];
  var hero=$('.hero'),st=$('.stage'),print=$('.print'),chg=$('.chg'),lab=$('b',chg),dots=$$('.dots4 button'),hp=$('.pause',chg);
  var cards=$$('.card',print),top=cards[1],under=cards[0],cur=0,timer=0,paused=K.RM,held=false,moving=false,queued=-1,prog=0,g={};
  var T=function(c){return $('.turn',c)};
  /* phones get a lighter copy of each hero photo */
  function small(u){return 'img/'+u.split('/').pop().replace('room-before','h-room-b').replace('room-after','h-room-a').replace('.webp','-m.webp')}
  function fill(c,i){var p=PAIRS[i],m=$$('img',c);m.forEach(function(e,k){e.previousElementSibling.srcset=small(p[k+1]);e.src=p[k+1]});m[0].alt=p[3]+', original photo';m[1].alt=p[3]+' after BNBBoost'}
  function face(c,after){c.a=after?180:0;T(c).style.transform='';$('.front',c).classList.toggle('off',after);$('.back',c).classList.toggle('off',!after);c.classList.add('flat')}
  function isNew(c){return Math.round((c.a||0)/180)%2!==0}
  function turn(c,done){
    if(K.RM){face(c,!isNew(c));done&&done();return}
    var t=T(c);t.style.transition='none';c.classList.remove('flat');t.style.transform='perspective(1900px) rotateY('+c.a+'deg)';void t.offsetWidth;t.style.transition='';
    c.a+=180;t.style.transform='perspective(1900px) rotateY('+c.a+'deg)';clearTimeout(c.t);c.t=setTimeout(function(){face(c,isNew(c));done&&done()},1200)}
  function mark(){lab.textContent=PAIRS[cur][0];dots.forEach(function(b,i){i===cur?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')})}
  function later(fn,ms){clearTimeout(timer);timer=setTimeout(fn,ms)}
  function plan(){clearTimeout(timer);if(paused||held||moving)return;
    isNew(top)?later(function(){swipe((cur+1)%PAIRS.length)},3000):later(function(){turn(top,plan)},1500)}
  function swipe(n){if(moving){queued=n;return}if(n===cur)return;clearTimeout(timer);clearTimeout(top.t);face(top,isNew(top));
    if(under.i!==n){fill(under,n);under.i=n}face(under,false);cur=n;mark();
    var out=top;if(K.RM){face(under,true);out.classList.add('under');under.classList.remove('under');top=under;under=out;next();return}
    moving=true;out.classList.add('out');under.classList.remove('under');under.removeAttribute('aria-hidden');out.setAttribute('aria-hidden','true');top=under;under=out;
    setTimeout(function(){out.classList.add('set','under');out.classList.remove('out');next();void out.offsetWidth;requestAnimationFrame(function(){out.classList.remove('set');
      moving=false;if(queued>=0&&queued!==cur){var q=queued;queued=-1;swipe(q);return}queued=-1;held?reveal():paused?later(function(){if(!isNew(top))turn(top)},1100):plan()})},780)}
  function next(){var n=(cur+1)%PAIRS.length;fill(under,n);under.i=n;face(under,false)}
  function reveal(){clearTimeout(timer);if(!moving&&!isNew(top))turn(top)}
  function pause(v){paused=v;hp.classList.toggle('paused',v);hp.setAttribute('aria-label',v?'Play':'Pause');v?clearTimeout(timer):plan()}
  hp.addEventListener('click',function(){pause(!paused)});
  dots.forEach(function(b,i){b.addEventListener('click',function(){pause(true);swipe(i)})});
  var fl=$('.flip'),sx=null,swiped=false;
  fl.addEventListener('click',function(){if(swiped){swiped=false;return}if(moving)return;pause(true);turn(top)});
  fl.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;swiped=false},{passive:true});
  fl.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>45){swiped=true;setTimeout(function(){swiped=false},400);pause(true);swipe((cur+(dx<0?1:PAIRS.length-1))%PAIRS.length)}});
  d.addEventListener('visibilitychange',function(){d.hidden?clearTimeout(timer):st.classList.contains('ready')&&plan()});

  function layout(){var W=st.clientWidth,H=st.clientHeight,w=print.offsetWidth,h=print.offsetHeight,u=w/776,hc=$('.hc');
    g={dx:W/2-(print.offsetLeft+w/2),dy:H/2-(hc.offsetTop+print.offsetTop+h/2),s:Math.max(W/(740*u),H/(530*u))*1.015}}
  function draw(p){prog=p;
    if(phone.matches){print.style.transform=print.style.zIndex='';['--ui','--bk','--uo'].forEach(function(v){st.style.removeProperty(v)});$$('.copy,.chg,.proof').forEach(function(e){e.style.visibility=''});fl.style.visibility='';hold(false);return}
    var a=sine(seg(p,.03,.67)),s=Math.pow(g.s,a);
    /* move and scale finish together, so the photo heads straight for the middle of the window */
    var m=g.s>1?(s-1)/(g.s-1)*.5+a*.5:a;
    print.style.transform='translate('+(g.dx*m)+'px,'+(g.dy*m)+'px) rotate('+5*(1-sine(seg(p,0,.5)))+'deg) scale('+s+')';
    print.style.zIndex=p>.1?4:'';
    var u=1-sine(seg(p,0,.14));st.style.setProperty('--ui',u);st.style.setProperty('--uo',1-seg(p,.02,.1));
    st.style.setProperty('--bk',sine(seg(p,.75,.83)));
    $$('.copy,.chg,.proof').forEach(function(e){e.style.visibility=u<=0?'hidden':''});fl.style.visibility=p>.05?'hidden':'';
    hold(p>.04)}
  function hold(v){if(v===held)return;held=v;if(!st.classList.contains('ready'))return;v?reveal():plan()}   // scrolling: stop changing and show the new photo
  top.i=0;under.i=1;face(top,false);face(under,false);mark();layout();
  if(K.RM){if(!phone.matches)hero.style.height='100vh';$('.say').style.marginTop=0;face(top,true);pause(true);st.classList.add('ready')}
  else{
    K.track(hero,'pin',draw);var re=function(){print.style.transform='';layout();draw(prog)};addEventListener('resize',re);
    var gone=false,begin=function(){if(gone)return;gone=true;st.classList.add('ready');if(held){reveal();return}later(function(){if(!isNew(top))turn(top,plan)},paused?1e9:1900)};
    if(root.classList.contains('load'))intro();
    else{Promise.all($$('img',top).map(function(i){return i.decode().catch(function(){})})).then(begin);setTimeout(begin,3000)}
    /* opening: empty print lands, the original appears, light sweeps it into the new photo, then the same print moves to its place. 2 seconds at most */
    function intro(){var t0=performance.now(),from=window.introAt||t0,im=$$('img',top),over=false,swept=false;
      var ok=im.map(function(i){return i.decode().then(function(){return true},function(){return false})});
      var at=function(ms){return new Promise(function(r){setTimeout(r,Math.max(0,t0+ms-performance.now()))})};
      var skip=function(){end(swept)},ev=['wheel','touchmove','keydown','scroll'];
      function end(done){if(over)return;over=true;gone=true;ev.forEach(function(n){removeEventListener(n,skip)});
        face(top,done);root.classList.remove('load','l1','l2');root.classList.add('open');try{sessionStorage.setItem('intro',1)}catch(e){}
        st.classList.add('ready');if(held){reveal();return}if(done)plan();else later(function(){if(!isNew(top))turn(top,plan)},paused?1e9:1400)}
      ev.forEach(function(n){addEventListener(n,skip,{passive:true})});
      Promise.all([ok[0],at(380)]).then(function(v){if(!over&&v[0])root.classList.add('l1')});
      Promise.all([ok[0],ok[1],at(680)]).then(function(v){if(over||!v[0]||!v[1]||performance.now()-from>1430)return;
        root.classList.add('l2');swept=true;setTimeout(function(){end(true)},560)});
      setTimeout(function(){end(swept)},Math.max(0,from+2000-performance.now()));
      new MutationObserver(function(m,o){if(!root.classList.contains('load')){o.disconnect();end(false)}}).observe(root,{attributes:true,attributeFilter:['class']})}
    if(window.IntersectionObserver)new IntersectionObserver(function(e){if(!phone.matches)return;hold(!e[0].isIntersecting)},{threshold:.1}).observe(print)}

  /* ---- menu ---- */
  var bar=$('.bar'),menu=$('.menu'),burger=$('.bar .burger'),links=$$('.links a,.menu nav a');
  function stick(){bar.classList.toggle('stuck',scrollY>24)}addEventListener('scroll',stick,{passive:true});stick();
  burger.addEventListener('click',function(){menu.showModal();lens(menu,'lens-menu',menu.offsetWidth,menu.offsetHeight,parseFloat(getComputedStyle(menu).borderTopLeftRadius),28,56);d.documentElement.style.overflow='hidden'});
  $('.x',menu).addEventListener('click',function(){menu.close()});menu.addEventListener('close',function(){d.documentElement.style.overflow=''});
  menu.addEventListener('click',function(e){if(e.target!==menu)return;var r=menu.getBoundingClientRect();if(e.clientY>r.bottom||e.clientY<r.top||e.clientX<r.left||e.clientX>r.right)menu.close()});
  /* glass edge: a displacement map that pulls the page inwards near the rim, like a thick lens.
     Only Chromium can bend what is behind an element, the others keep the plain frosted glass */
  var lens=(function(){if(!window.chrome||!CSS.supports('backdrop-filter','url(#a)'))return function(){};
    var NS='http://www.w3.org/2000/svg',svg=d.createElementNS(NS,'svg');svg.setAttribute('width',0);svg.setAttribute('height',0);svg.setAttribute('aria-hidden','true');svg.style.position='absolute';d.body.appendChild(svg);
    return function(el,id,w,h,r,band,pull){w=Math.round(w);h=Math.round(h);var key=w+'x'+h;if(!w||!h||el.dataset.lens===key)return;el.dataset.lens=key;r=Math.min(r,h/2,w/2);
      var c=d.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d'),m=x.createImageData(w,h),a=m.data;
      for(var j=0,i=0;j<h;j++)for(var k=0;k<w;k++,i+=4){var px=k+.5-w/2,py=j+.5-h/2,qx=Math.abs(px)-(w/2-r),qy=Math.abs(py)-(h/2-r),ox=Math.max(qx,0),oy=Math.max(qy,0),l=Math.hypot(ox,oy),depth=r-l-Math.min(Math.max(qx,qy),0),nx=l?ox/l:(qx>qy?1:0),ny=l?oy/l:(qx>qy?0:1),t=Math.max(0,1-Math.max(depth,0)/band);t*=t;
        a[i]=128-127*t*nx*Math.sign(px);a[i+1]=128-127*t*ny*Math.sign(py);a[i+2]=128;a[i+3]=255}
      x.putImageData(m,0,0);var old=d.getElementById(id);if(old)old.remove();
      var f=d.createElementNS(NS,'filter');f.id=id;f.setAttribute('color-interpolation-filters','sRGB');[['x',0],['y',0],['width','100%'],['height','100%']].forEach(function(q){f.setAttribute(q[0],q[1])});
      f.innerHTML='<feImage href="'+c.toDataURL()+'" x="0" y="0" width="'+w+'" height="'+h+'" result="m" preserveAspectRatio="none"/><feDisplacementMap in="SourceGraphic" in2="m" scale="'+pull+'" xChannelSelector="R" yChannelSelector="G"/>';
      svg.appendChild(f);el.style.setProperty('--lens','url(#'+id+')')}})();
  function lensBar(){var s=getComputedStyle(bar,'::before');lens(bar,'lens-bar',parseFloat(s.width),parseFloat(s.height),999,24,44)}
  lensBar();addEventListener('resize',lensBar);bar.addEventListener('transitionend',lensBar);
  $$('nav a',menu).forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();menu.close();var t=$(a.getAttribute('href'));t.scrollIntoView({behavior:SM});history.replaceState(null,'',a.getAttribute('href'))})});
  var secs=$$('main>section,.end');
  function here(){var y=innerHeight*.4,id='';secs.forEach(function(s){var r=s.getBoundingClientRect();if(r.top<=y&&r.bottom>y)id=s.id});
    links.forEach(function(a){a.getAttribute('href')==='#'+id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')})}
  var tick=0;addEventListener('scroll',function(){if(!tick)tick=requestAnimationFrame(function(){tick=0;here()})},{passive:true});here();
  addEventListener('resize',function(){if(!phone.matches&&menu.open)menu.close()});

  /* ---- statement: four prints fly in from the corners and keep drifting ---- */
  var fly=$$('.fly');
  K.track($('.say'),[1,-.9],function(p){fly.forEach(function(f,i){f.style.setProperty('--f',K.RM?1:sine(seg(p,.06+i*.03,.36+i*.03)));
    f.style.setProperty('--d',K.RM?0:((.5-p)*(i%2?70:46)).toFixed(2))})});

  /* ---- before and after sliders: mouse can drag anywhere, touch drags the handle so the cards can still be swiped ---- */
  $$('.ba').forEach(function(b){var k=$('.knob',b),r=$('input',b),on=false;
    function set(v){v=Math.max(0,Math.min(100,v));b.style.setProperty('--s',v);r.value=v;b.classList.toggle('lo',v<24);b.classList.toggle('hi',v>74)}
    function at(e){var q=b.getBoundingClientRect();set((e.clientX-q.left)/q.width*100)}
    b.addEventListener('pointerdown',function(e){if(e.button||(e.pointerType!=='mouse'&&!k.contains(e.target)))return;on=true;b.setPointerCapture(e.pointerId);if(e.pointerType==='mouse')at(e);e.preventDefault()});
    b.addEventListener('pointermove',function(e){if(on)at(e)});['pointerup','pointercancel'].forEach(function(n){b.addEventListener(n,function(){on=false})});
    r.addEventListener('input',function(){set(+r.value)});set(+r.value)});

  /* ---- how it works: the demo plays itself. Any tap takes over from it ---- */
  (function(){
    var demo=$('.demo'),shot=$('.shot'),ex=$$('.ex',demo),tabs=$$('[role=tab]',demo),pans=$$('.panel',demo),tag=$('.tag',shot),pp=$('.pause',shot),ba=$$('.sw-ba button',shot),sx=$('.sw-ex',shot),st3=$('.st3'),sp=$$('span',st3),ptr=$('.ptr',demo);
    var cur=0,own=false,auto=!K.RM,seen=false,ts=[],base=ex.filter(function(e){return !('more' in e.dataset)}).length;
    var wait=function(ms,fn){ts.push(setTimeout(fn,ms))},stop=function(){ts.forEach(clearTimeout);ts=[];ptr.classList.remove('show','tap');$$('.tap',demo).forEach(function(e){e.classList.remove('tap')})};
    var pan=function(){return $('#p-'+ex[cur].dataset.tab)},opt=function(){return $('[data-ex="'+cur+'"]',pan())};
    function step(n){st3.dataset.step=n}
    function done(v){ex[cur].classList.toggle('done',v);shot.classList.toggle('raw',!v);ba[0].setAttribute('aria-pressed',!v);ba[1].setAttribute('aria-pressed',v)}
    function press(o){$$('.opt',o.parentNode).forEach(function(x){x.setAttribute('aria-pressed',x===o)});
      if(phone.matches){var b=o.parentNode;b.scrollTo({left:o.offsetLeft-(b.clientWidth-o.offsetWidth)/2,behavior:SM})}}
    function pick(v){if(v)press(opt());else $$('.opts:not(.chips) .opt',pan()).forEach(function(o){o.setAttribute('aria-pressed',false)});
      $$('.chips',pan()).forEach(function(c){$$('.opt',c).forEach(function(o,i){o.setAttribute('aria-pressed',i===0)})})}
    function load(){$$('img[loading]',demo).forEach(function(m){m.loading='eager'});$$('img[data-src]',demo).forEach(function(m){m.src=m.dataset.src;m.removeAttribute('data-src')})}
    function show(i,keep){var e=ex[i],t=e.dataset.tab,same=ex[cur].dataset.tab===t;cur=i;own=false;shot.classList.remove('own');if(i>=base)load();
      ex.forEach(function(x,j){x.classList.toggle('on',j===i);if(j!==i)x.classList.remove('done')});
      tabs.forEach(function(b){var s=b.dataset.tab===t;b.setAttribute('aria-selected',s);b.tabIndex=s?0:-1});
      if(!same)pans.forEach(function(p){p.hidden=p.id!=='p-'+t});
      if(t==='guests'&&!keep)group(pan(),0);
      tag.textContent=e.dataset.tag;e.dataset.steps.split('|').forEach(function(s,j){sp[j].textContent=s});
      var two=ex.map(function(x,j){return j}).filter(function(j){return j<base&&ex[j].dataset.tab===t});sx.hidden=two.length<2;
      if(two.length>1){var bs=$$('button',sx),o=t==='guests'?[1,0]:two;bs.forEach(function(b,j){b.dataset.ex=o[j];b.textContent=ex[o[j]].dataset.sw;b.setAttribute('aria-pressed',o[j]===i)})}}
    function to(el){if(phone.matches)return;var a=demo.getBoundingClientRect(),b=el.getBoundingClientRect();ptr.style.translate=(b.left-a.left+b.width*.8)+'px '+(b.top-a.top+b.height*.55)+'px';ptr.classList.add('show')}
    function tap(el){el.classList.add('tap');ptr.classList.add('tap');wait(190,function(){el.classList.remove('tap');ptr.classList.remove('tap')})}
    function play(i){stop();show(i);
      if(K.RM){pick(true);done(true);step(2);return}
      pick(false);done(false);step(0);
      wait(700,function(){to(opt())});wait(1500,function(){tap(opt());pick(true);step(1)});
      wait(2250,function(){to($('.gen',pan()))});wait(3050,function(){tap($('.gen',pan()))});wait(3250,function(){done(true);step(2)});
      wait(4300,function(){ptr.classList.remove('show')});wait(7400,function(){if(auto)play(next())})}
    function first(t){return ex.findIndex(function(e){return e.dataset.tab===t})}
    function next(){return cur<base?(cur+1)%base:first(ex[cur].dataset.tab)}
    function setAuto(v){auto=v;pp.classList.toggle('paused',!v);pp.setAttribute('aria-label',v?'Pause the demo':'Play the demo')}
    function finish(){stop();if(own)return;press(opt());done(true);step(2)}
    function group(p,i){$$('.gtabs button',p).forEach(function(b,j){b.setAttribute('aria-pressed',j===i)});$$('.grp',p).forEach(function(q,j){q.classList.toggle('on',j===i)})}
    tabs.forEach(function(b,n){b.addEventListener('click',function(){setAuto(false);play(first(b.dataset.tab))});
      b.addEventListener('keydown',function(e){var k={ArrowRight:1,ArrowLeft:-1}[e.key];if(!k)return;e.preventDefault();var t=tabs[(n+k+tabs.length)%tabs.length];t.focus();t.click()})});
    /* every option answers a tap. With a real client photo it shows the result;
       without one it goes back to an original and says so, never a made-up result */
    function reveal(i){var a=$('.a',ex[i]),go=function(){if(cur===i&&!own){done(true);step(2)}};if(a.complete)go();else a.addEventListener('load',go,{once:true})}
    function invite(o){var t=ex[cur].dataset.tab,n=$('b',o).textContent;show(t==='light'?base+1:first(t),true);done(false);own=true;shot.classList.add('own');tag.textContent='Try it on your own photo';
      if(t!=='guests')sp[1].textContent=(t==='seasons'?'Pick ':'Tap ')+n;$$('button',sx).forEach(function(b){b.setAttribute('aria-pressed',false)});step(1)}
    $$('.opt',demo).forEach(function(o){o.addEventListener('click',function(){setAuto(false);stop();
      if(!$('.opts:not(.chips) [aria-pressed=true]',pan()))press(opt());
      press(o);
      var type=$('.opts:not(.chips) [aria-pressed=true]',pan()),plain=$$('.chips',pan()).every(function(c){return $('.opt',c).getAttribute('aria-pressed')==='true'});
      if(!plain||!type.dataset.ex){invite(type);return}
      var i=+type.dataset.ex;if(i===cur&&!own&&ex[cur].classList.contains('done'))return;
      show(i,true);done(false);step(1);wait(K.RM?0:450,function(){reveal(i)})})});
    ['pointerover','touchstart','focusin'].forEach(function(n){demo.addEventListener(n,load,{once:true,passive:true})});
    sx.addEventListener('click',function(e){var b=e.target.closest('button');if(b){setAuto(false);play(+b.dataset.ex)}});
    ba.forEach(function(b,j){b.addEventListener('click',function(){setAuto(false);if(own&&j===0)return;if(own){show(cur,true);pick(true)}finish();done(j===1)})});
    $$('.gtabs button',demo).forEach(function(b){b.addEventListener('click',function(){setAuto(false);finish();group(b.closest('.panel'),$$('button',b.parentNode).indexOf(b))})});
    pp.addEventListener('click',function(){if(auto){setAuto(false);finish()}else{setAuto(true);play(ex[cur].classList.contains('done')?next():cur)}});
    addEventListener('resize',function(){if(!own&&+st3.dataset.step>0)press(opt())});
    setAuto(auto);
    if(K.RM){play(0);return}
    /* runs only while it can be seen */
    new IntersectionObserver(function(e){var v=e[0].isIntersecting;if(v===seen)return;seen=v;if(!auto)return;if(v){stop();wait(900,function(){play(cur)})}else finish()},{threshold:.35}).observe(shot);
  })();

  /* ---- results: room filters, and on phones a one-at-a-time carousel ---- */
  (function(){
    var grid=$('.grid'),li=$$('li',grid),rooms=$$('.rooms button'),n=$('#results .ctl b'),pr=$('#results .prog i'),bt=$$('#results .ctl button');
    var vis=function(){return li.filter(function(l){return !l.hidden})};
    function where(){var v=vis(),m=1e9,k=0,left=grid.scrollLeft+parseFloat(getComputedStyle(grid).paddingLeft);v.forEach(function(l,i){var q=Math.abs(l.offsetLeft-grid.offsetLeft-left);if(q<m){m=q;k=i}});return k}
    function sync(){var v=vis(),k=where();n.textContent=(k+1)+' / '+v.length;pr.style.width=100/v.length+'%';pr.style.translate=k*100+'%';li.forEach(function(l){l.classList.toggle('cur',l===v[k])});bt[0].disabled=k===0;bt[1].disabled=k===v.length-1}
    function go(k){var v=vis();k=Math.max(0,Math.min(v.length-1,k));grid.scrollTo({left:v[k].offsetLeft-v[0].offsetLeft,behavior:SM})}
    bt.forEach(function(b,i){b.addEventListener('click',function(){go(where()+(i?1:-1))})});
    var r=0;grid.addEventListener('scroll',function(){if(!r)r=requestAnimationFrame(function(){r=0;sync()})},{passive:true});
    rooms.forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.room;rooms.forEach(function(x){x.setAttribute('aria-pressed',x===b)});
      li.forEach(function(l){l.hidden=k==='all'?l.hasAttribute('data-more'):l.dataset.room!==k});
      vis().forEach(function(l,i){l.style.setProperty('--i',i%3);l.classList.toggle('last',i===vis().length-1)});grid.scrollLeft=0;grid.classList.remove('swap');void grid.offsetWidth;grid.classList.add('swap');
      if(phone.matches)b.scrollIntoView({inline:'center',block:'nearest',behavior:SM});sync()})});
    addEventListener('resize',sync);vis().pop().classList.add('last');sync();
  })();

  /* ---- hosts: three videos at a time on a computer, one on a phone ---- */
  (function(){
    var row=$('.clips'),li=$$('li',row),n=$('#reviews .ctl b'),pr=$('#reviews .prog i'),bt=$$('#reviews .ctl button'),N=li.length;
    var pitch=function(){return li[1].offsetLeft-li[0].offsetLeft},per=function(){return phone.matches?1:3};
    var at=function(){return Math.max(0,Math.min(N-per(),Math.round(row.scrollLeft/pitch())))};
    function sync(){var k=at(),p=per();n.textContent=(k+1)+(p>1?'–'+(k+p):'')+' / '+N;pr.style.width=100*p/N+'%';pr.style.translate=k/p*100+'%';bt[0].disabled=k===0;bt[1].disabled=k>=N-p}
    bt.forEach(function(b,i){b.addEventListener('click',function(){var p=per(),k=Math.max(0,Math.min(N-p,at()+(i?p:-p)));row.scrollTo({left:k*pitch(),behavior:SM})})});
    var r=0;row.addEventListener('scroll',function(){if(!r)r=requestAnimationFrame(function(){r=0;sync()})},{passive:true});
    addEventListener('resize',sync);sync();
  })();

  /* ---- emails: a slow row that can be paused, dragged or swiped. With reduced motion it is a plain scrolling row ---- */
  (function(){
    var box=$('.notes'),row=$('.row',box),ul=$('ul',row),bt=$('.pause',box),tr=d.createElement('div');if(K.RM||K.STILL)return;
    tr.className='track';row.appendChild(tr);tr.appendChild(ul);row.classList.add('run');
    var w=0,x=null,last=0,raf=0,seen=false,stop=false,over=false,drag=null,v=0;
    function size(){var old=w;w=ul.getBoundingClientRect().width;var need=1+Math.ceil(innerWidth/w);
      while(tr.children.length<need){var c=ul.cloneNode(true);c.setAttribute('aria-hidden','true');$$('img',c).forEach(function(m){m.loading='eager'});tr.appendChild(c)}
      var u=w/(phone.matches?1848:2424);x=old?x*w/old:(phone.matches?20:-230)*u;size.u=u;put()}
    function put(){tr.style.transform='translate3d('+x.toFixed(2)+'px,0,0)'}
    function wrap(){if(x<=-w)x+=w;if(x>0&&(drag||v>0))x-=w}
    function f(t){raf=0;var dt=Math.min(50,t-last||16);last=t;
      if(!drag){if(Math.abs(v)>8){x+=v*dt/1000;v*=Math.pow(.94,dt/16)}else{v=0;if(!stop&&!over)x-=32*size.u*dt/1000}wrap();put()}
      if(seen&&(drag||v||!(stop||over)))raf=requestAnimationFrame(f)}
    function go(){if(!raf&&seen){last=0;raf=requestAnimationFrame(f)}}
    bt.addEventListener('click',function(){stop=!stop;bt.classList.toggle('paused',stop);bt.setAttribute('aria-label',stop?'Play the emails':'Pause the emails');go()});
    row.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')over=true});row.addEventListener('pointerleave',function(){over=false;go()});
    row.addEventListener('pointerdown',function(e){if(e.button)return;drag={x:e.clientX,t:e.timeStamp};v=0;row.setPointerCapture(e.pointerId);row.classList.add('drag')});
    row.addEventListener('pointermove',function(e){if(!drag)return;var dx=e.clientX-drag.x,dt=Math.max(1,e.timeStamp-drag.t);x+=dx;v=.6*v+.4*dx/dt*1000;drag={x:e.clientX,t:e.timeStamp};wrap();put()});
    ['pointerup','pointercancel'].forEach(function(k){row.addEventListener(k,function(e){if(!drag)return;if(e.timeStamp-drag.t>90)v=0;drag=null;row.classList.remove('drag');go()})});
    size();addEventListener('resize',size);
    new IntersectionObserver(function(e){seen=e[0].isIntersecting;go()}).observe(row);
  })();

  /* ---- chat: each question waits for the one before it, even if the visitor scrolls fast ---- */
  var lastQ=-1e4;
  $$('.chat>div').forEach(function(r){K.enter(r,function(){var now=performance.now(),t=r.getBoundingClientRect().bottom<0?now:Math.max(now,lastQ+900);
    lastQ=t;r.style.setProperty('--t',((t-now)/1000).toFixed(2)+'s')})});

  /* ---- dealt prints: after landing, hover answers straight away ---- */
  $$('.deal').forEach(function(el){K.enter(el,function(){setTimeout(function(){el.classList.add('done')},K.RM?0:1700)})});

  K.track($('.end'),[.85,.2],function(p){$('.end').style.setProperty('--g',sine(p))});
  K.start();
})();
