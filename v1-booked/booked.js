/* Version B. Needs ../kit/kit.js. */
(function(){
  var K=window.Kit,$=K.$,$$=K.$$,sine=K.sine,seg=K.seg;

  /* ---- hero: the print lands, turns over, then grows with the scroll until the room fills the window ---- */
  var hero=$('.hero'),st=$('.stage'),print=$('.print'),turn=$('.turn'),front=$('.front'),back=$('.back'),over=$('.over');
  var ang=0,busy=0,touched=false,prog=0,g={};
  function layout(){var W=st.clientWidth,H=st.clientHeight,w=print.offsetWidth,h=print.offsetHeight,u=w/776,hc=$('.hc');
    g={dx:W/2-(print.offsetLeft+w/2),dy:H/2-(hc.offsetTop+print.offsetTop+h/2),s:Math.max(W/(740*u),H/(530*u))*1.015}}
  function boosted(){return Math.round(ang/180)%2!==0}
  function settle(){busy=0;var b=boosted();front.classList.toggle('off',b);back.classList.toggle('off',!b);print.classList.add('flat')}
  function flip(){
    over.classList.remove('go');void over.offsetWidth;over.classList.add('go');
    if(K.RM){ang+=180;settle();return}
    /* start from the true 3D pose, then turn */
    turn.style.transition='none';print.classList.remove('flat');turn.style.transform='perspective(1900px) rotateY('+ang+'deg)';void turn.offsetWidth;turn.style.transition='';
    ang+=180;turn.style.transform='perspective(1900px) rotateY('+ang+'deg)';clearTimeout(busy);busy=setTimeout(settle,1200)}
  function draw(p){prog=p;
    var a=sine(seg(p,.03,.67)),s=Math.pow(g.s,a);
    /* move and scale finish together, so the photo heads straight for the middle of the window */
    var m=g.s>1?(s-1)/(g.s-1)*.5+a*.5:a;
    print.style.transform='translate('+(g.dx*m)+'px,'+(g.dy*m)+'px) rotate('+5*(1-sine(seg(p,0,.5)))+'deg) scale('+s+')';
    print.style.zIndex=p>.1?4:'';
    var u=1-sine(seg(p,0,.14));st.style.setProperty('--ui',u);
    st.style.setProperty('--bk',sine(seg(p,.75,.83)));
    $$('.copy,.over,.nav,.proof').forEach(function(e){e.style.visibility=u<=0?'hidden':''});
    if(p>.05&&!touched&&st.classList.contains('ready')){touched=true;flip()}     // scrolled early: show the new photo now
  }
  over.addEventListener('click',function(){touched=true;flip()});
  layout();
  if(K.RM){hero.style.height='100vh';$('.say').style.marginTop=0;layout();ang=180;settle();st.classList.add('ready')}
  else{
    K.track(hero,'pin',draw);addEventListener('resize',function(){layout();draw(prog)});
    var gone=false,begin=function(){if(gone)return;gone=true;st.classList.add('ready');setTimeout(function(){if(!touched){touched=true;flip()}},prog>.05?0:1900)};
    Promise.all($$('.side img').map(function(i){return i.decode().catch(function(){})})).then(begin);setTimeout(begin,3000)}

  /* ---- statement: four prints fly in from the corners and keep drifting ---- */
  var fly=$$('.fly');
  K.track($('.say'),[1,-.9],function(p){fly.forEach(function(f,i){f.style.setProperty('--f',K.RM?1:sine(seg(p,.06+i*.03,.36+i*.03)));
    f.style.setProperty('--d',K.RM?0:((.5-p)*(i%2?70:46)).toFixed(2))})});

  /* ---- chat: each question waits for the one before it, even if the visitor scrolls fast ---- */
  var lastQ=-1e4;
  $$('.chat>div').forEach(function(r){K.enter(r,function(){var now=performance.now(),t=r.getBoundingClientRect().bottom<0?now:Math.max(now,lastQ+900);
    lastQ=t;r.style.setProperty('--t',((t-now)/1000).toFixed(2)+'s')})});

  /* ---- dealt prints: after landing, hover answers straight away ---- */
  $$('.deal').forEach(function(el){K.enter(el,function(){setTimeout(function(){el.classList.add('done')},K.RM?0:1700)})});

  K.track($('.end'),[.85,.2],function(p){$('.end').style.setProperty('--g',sine(p))});
  K.start();
})();
