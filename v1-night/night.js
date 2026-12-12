(function(){
  var q=new URLSearchParams(location.search), still=q.has('still');
  var rm=matchMedia('(prefers-reduced-motion: reduce)').matches||still;
  var $=function(s){return document.querySelector(s)},$$=function(s){return [].slice.call(document.querySelectorAll(s))};
  var st=$('.stage'),hero=$('.hero'),range=$('#range'),photo=$('.photo'),zoom=$('.zoom'),poly=$('.flood polygon');
  var tg=$$('.tgl button'),words=$$('.say .w'),pics=$$('.pic'),ui=$$('.copy,.tgl,.range,.proof');
  var cl=function(v){return Math.max(0,Math.min(1,v))};
  var sine=function(t){return .5-Math.cos(Math.PI*cl(t))/2};          // gentle start and stop
  var seg=function(p,a,b){return cl((p-a)/(b-a))};

  /* The inside edge of the cabin's gable, traced on the 2234 x 1489 photo. */
  var IMG=[2234,1489],GABLE=[[1025,170],[1374,1056],[728,1058]];
  var REST=71,pos=0,raf=0,touched=false,drag=false;
  var orig=$('.orig'),tagB=$('.tag-b'),tagO=$('.tag-o'),tgl=$('.tgl'),text=$$('.copy h1,.copy .sub,.copy .act');

  /* Scroll timeline, as fractions of the pinned distance */
  var T={ui:[0,.12],wipe:[0,.34],tagIn:[.015,.07],tagOut:[.3,.36],light:[.3,.46],push:[.25,.82]};

  /* ---- geometry: where the photo and gable sit, and the zoom that makes the gable cover the screen ---- */
  var g={};
  function layout(){
    var W=st.clientWidth,Hh=st.clientHeight,bx=photo.offsetLeft,bw=photo.offsetWidth;
    var k=Math.max(bw/IMG[0],Hh/IMG[1]),w=IMG[0]*k,h=IMG[1]*k,x=bx+(bw-w)*.42,y=(Hh-h)*.45;
    var tri=GABLE.map(function(v){return [x+v[0]*k,y+v[1]*k]});
    zoom.style.left=(x-bx)+'px';zoom.style.top=y+'px';zoom.style.width=w+'px';zoom.style.height=h+'px';zoom.style.right=zoom.style.bottom='auto';
    /* Smallest enlargement of this exact triangle (same angles) that contains the whole screen */
    var m=.03,x0=-W*m,x1=W*(1+m),y0=-Hh*m,y1=Hh*(1+m),e=[],num=0,den=0;
    for(var i=0;i<3;i++){var a=tri[i],b=tri[(i+1)%3],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/L,-(b[0]-a[0])/L];
      var c=n[0]*a[0]+n[1]*a[1],s=Math.max(n[0]*x0,n[0]*x1)+Math.max(n[1]*y0,n[1]*y1);e.push([n,c,s]);num+=L*s;den+=L*c}
    var S=num/den,A=e[0],B=e[1],r1=A[2]-S*A[1],r2=B[2]-S*B[1],d=A[0][0]*B[0][1]-A[0][1]*B[0][0];
    var tx=(r1*B[0][1]-r2*A[0][1])/d,ty=(A[0][0]*r2-B[0][0]*r1)/d;
    /* right edge of the headline block, so the divider line never draws over words */
    var ed=0,sl=st.getBoundingClientRect().left;
    text.forEach(function(el){var r=document.createRange();r.selectNodeContents(el);[].forEach.call(r.getClientRects(),function(c){ed=Math.max(ed,c.right-sl)})});
    REST=tgl.offsetWidth?Math.min(71,(tgl.offsetLeft-14-bx)/bw*100):71;
    g={end:Math.max(104,100+40/bw*100),ed:ed,k:Math.max(.86,Math.min(W/1440,Hh/900,1.7778)),bW:tagB.offsetWidth,oW:tagO.offsetWidth,W:W,H:Hh,bx:bx,bw:bw,x:x,y:y,w:w,h:h,S:S,f:[tx/(1-S),ty/(1-S)],tri:tri};
  }

  /* ---- one frame ---- */
  function draw(v,p){
    var z=rm?1:Math.pow(g.S,sine(seg(p,T.push[0],T.push[1]))),f=g.f;
    zoom.style.transform='translate('+((f[0]-g.x)*(1-z))+'px,'+((f[1]-g.y)*(1-z))+'px) scale('+z+')';
    var lx=g.bx+g.bw*v/100,ix=(lx-f[0])/z+f[0];                          // divider on screen, then on the zoomed photo
    st.style.setProperty('--lx',lx+'px');st.style.setProperty('--clip',cl((ix-g.x)/g.w)*100+'%');
    var u=1-sine(seg(p,T.ui[0],T.ui[1]));                                 // 1 = headline showing, 0 = gone
    st.style.setProperty('--lit',cl((v-30)/35));st.style.setProperty('--ui',u);
    var gone=cl((.12-u)/.12);                                              // the line may cross this area only once the words have left
    st.style.setProperty('--tg',cl((u-.75)/.25));st.style.setProperty('--end',1-sine(gone));
    /* Behind the headline the edge is a soft spread of light; past it, it sharpens into the line and handle */
    var ln=drag?1:Math.max(sine((lx-g.ed-36*g.k)/(90*g.k)),gone),soft=(1-ln)*g.w*.2,e=ix-g.x;
    var mk=soft>1?'linear-gradient(90deg,transparent '+(e-soft)+'px,#000 '+e+'px)':'none';
    st.style.setProperty('--ln',ln);orig.style.webkitMaskImage=orig.style.maskImage=mk;orig.style.clipPath=soft>1?'none':'';
    /* tags ride either side of the divider; Original fades as the divider reaches it */
    var t=sine(seg(p,T.tagIn[0],T.tagIn[1]))*(1-sine(seg(p,T.tagOut[0],T.tagOut[1])));
    var off=44*g.k,xb=Math.min(lx-off,g.W-24)-g.bW,xo=Math.min(lx+off,g.W-24-g.oW);
    tagB.style.transform='translateX('+xb+'px)';tagB.style.opacity=t*Math.max(cl((xb-g.ed-12)/(40*g.k)),gone);
    tagO.style.transform='translateX('+xo+'px)';tagO.style.opacity=t*ln*cl((xo-lx-28*g.k)/(16*g.k));
    var L=seg(p,T.light[0],T.light[1]);
    poly.setAttribute('points',g.tri.map(function(t){return ((t[0]-f[0])*z+f[0]).toFixed(2)+','+((t[1]-f[1])*z+f[1]).toFixed(2)}).join(' '));
    poly.style.opacity=sine(L);
    var m=cl((L-.35)/.65),mix=function(a,b){return Math.round(a+(b-a)*m)};  // window light warms into peach
    poly.setAttribute('fill','rgb('+mix(251,246)+','+mix(172,217)+','+mix(56,198)+')');
  }
  function set(v){pos=v;range.value=v;range.setAttribute('aria-valuetext',Math.round(v)+'% BNBBoost version');
    tg[0].setAttribute('aria-pressed',v<50);tg[1].setAttribute('aria-pressed',v>=50)}
  function go(to,ms){cancelAnimationFrame(raf);if(rm){set(to);draw(pos,0);return}var a=pos,t0=performance.now();
    (function f(t){var k=cl((t-t0)/ms);set(a+(to-a)*sine(k));if(cur<.002)draw(pos,cur);if(k<1)raf=requestAnimationFrame(f);else raf=0})(t0)}

  /* ---- scroll: ease towards the real scroll position so wheel steps never show ---- */
  var cur=0,goal=0,tick=0,last=0,from=null;
  function read(){goal=rm?0:cl(-hero.getBoundingClientRect().top/(hero.offsetHeight-g.H))}
  function frame(t){
    var dt=Math.min(50,t-last||16);last=t;cur+=(goal-cur)*(1-Math.exp(-dt/90));if(Math.abs(goal-cur)<.0004)cur=goal;
    if(cur>.002){
      /* pick the divider up from wherever it is now, and finish the wipe with the scroll */
      if(!from){if(raf){cancelAnimationFrame(raf);raf=0}from={v:pos,w:sine(seg(cur,T.wipe[0],T.wipe[1]))}}
      var w=sine(seg(cur,T.wipe[0],T.wipe[1])),k=from.w<1?cl((w-from.w)/(1-from.w)):1;
      draw(from.v+(g.end-from.v)*k,cur);
    }else{if(from){from=null;if(!touched&&pos<REST-1)go(REST,2200)}draw(pos,cur)}
    ui.forEach(function(e){e.style.visibility=cur>=T.ui[1]?'hidden':''});
    tick=cur===goal?0:requestAnimationFrame(frame);
  }
  function wake(){read();if(!tick&&!rm){last=performance.now();tick=requestAnimationFrame(frame)}reveal()}
  function reveal(){if(rm)return;var vh=innerHeight;
    words.forEach(function(w){w.classList.toggle('on',w.getBoundingClientRect().top<vh*.8)});
    pics.forEach(function(i){i.style.setProperty('--w',cl((vh*.95-i.getBoundingClientRect().top)/(vh*.35)))})}

  range.addEventListener('input',function(){touched=true;cancelAnimationFrame(raf);raf=0;set(+range.value);draw(pos,cur)});
  range.addEventListener('pointerdown',function(){drag=true;st.classList.add('drag');draw(pos,cur)});
  ['pointerup','pointercancel'].forEach(function(n){addEventListener(n,function(){if(drag){drag=false;st.classList.remove('drag');draw(pos,cur)}})});
  tg.forEach(function(b){b.addEventListener('click',function(){touched=true;go(+b.dataset.to,1100)})});
  addEventListener('scroll',wake,{passive:true});addEventListener('resize',function(){layout();wake();if(cur<.002)draw(pos,0)});

  layout();
  if(document.fonts)document.fonts.ready.then(function(){layout();if(cur<.002)draw(pos,0)});
  if(rm){$('.say').style.marginTop=0;hero.style.height='100vh';layout();words.forEach(function(w){w.classList.add('on')});set(q.has('pos')?+q.get('pos'):REST);draw(pos,0)}
  else{set(0);draw(0,0);var done=false,start=function(){if(done)return;done=true;setTimeout(function(){if(!touched&&cur<.002)go(REST,2600)},900)};
    Promise.all($$('.zoom img').map(function(i){return i.decode().catch(function(){})})).then(start);setTimeout(start,3000);wake()}
})();
