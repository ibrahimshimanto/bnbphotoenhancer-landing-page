/* Version A below the statement. Needs ../kit/kit.js. */
(function(){
  var K=window.Kit,$=K.$,$$=K.$$,sine=K.sine,seg=K.seg;

  /* ---- what it can do: five photos, four words, one scroll ---- */
  var what=$('.what'),big=$$('.big .lay'),small=$$('.small .lay'),words=$$('.scenes button');
  var WORD=[0,1,2,2,3],SMALL=[0,1,2,2,3],N=5;                 // photo -> word, photo -> original
  function wipe(l,k){l.style.clipPath=k>=1?'none':'inset('+((1-k)*100).toFixed(2)+'% 0 0 0)';l.style.visibility=k<=0?'hidden':'';
    l.firstElementChild.style.transform=k>=1||k<=0?'':'translateY('+((1-k)*14).toFixed(2)+'%)'}
  function scenes(p){
    var k=big.map(function(_,i){return i?sine(seg(p*N,i-.34,i+.16)):1});   // each change takes half a step, then holds
    big.forEach(function(l,i){if(i)wipe(l,k[i])});
    small.forEach(function(l,j){if(j)wipe(l,k[SMALL.indexOf(j)])});
    var on=[0,0,0,0];k.forEach(function(v,i){on[WORD[i]]+=v-(i<N-1?k[i+1]:0)});
    var best=on.indexOf(Math.max.apply(0,on));
    words.forEach(function(w,j){w.style.setProperty('--on',on[j].toFixed(3));if(j===best)w.setAttribute('aria-current','true');else w.removeAttribute('aria-current')})}
  if(K.RM){what.style.height='100vh';scenes(0)}else K.track(what,'pin',scenes);
  words.forEach(function(w){w.addEventListener('click',function(){var i=+w.dataset.go;
    if(K.RM){scenes((i+.5)/N);return}
    scrollTo({top:K.topOf(what)+(i?(i+.4)/N:0)*(what.offsetHeight-innerHeight),behavior:'smooth'})})});

  /* ---- photos that settle into place as they arrive ---- */
  K.track($('.vsl'),[1,.28],function(p){$('.vsl').style.setProperty('--g',.88+.12*sine(p))});
  K.track($('.steven'),[1,0],function(p){$('.face img').style.setProperty('--g',1.1-.1*sine(p))});
  K.track($('.end'),[.9,.15],function(p){var s=$('.end').style;s.setProperty('--g',1.12-.12*sine(p));s.setProperty('--l',.12+.88*sine(p))});

  /* ---- Steven: one small photo turns over to a new one every few seconds, only while visible ---- */
  (function(){
    var box=$('.turns'),slots=$$('span',box),all=['cobblestones','mongolia','snow','stairs','photobooth'],show=[0,1,2],next=3,s=0,t=0,hover=false,seen=false;
    if(K.RM)return;all.slice(3).forEach(function(n){new Image().src='../kit/media/'+n+'.webp'});
    function step(){if(hover||!seen||document.hidden)return;var sl=slots[s],im=new Image();im.alt='';im.className='new';im.src='../kit/media/'+all[next]+'.webp';
      sl.appendChild(im);im.addEventListener('animationend',function(){while(sl.children.length>1)sl.firstElementChild.remove();im.className=''});
      show[s]=next;s=(s+1)%3;do{next=(next+1)%all.length}while(show.indexOf(next)>-1)}
    new IntersectionObserver(function(e){seen=e[0].isIntersecting;clearInterval(t);if(seen)t=setInterval(step,2600)},{threshold:.6}).observe(box);
    box.addEventListener('mouseenter',function(){hover=true});box.addEventListener('mouseleave',function(){hover=false})})();

  /* ---- billing switch ---- */
  (function(){
    var bill=$('.bill'),btn=$$('button',bill),plan=$('.plan'),roll=$('.roll'),nums=$$('b',roll);
    function place(){var b=$('[aria-pressed=true]',bill);bill.style.setProperty('--bx',b.offsetLeft+'px');bill.style.setProperty('--bw',b.offsetWidth+'px');
      roll.style.width=nums[plan.classList.contains('month')?1:0].offsetWidth+'px'}
    btn.forEach(function(b){b.addEventListener('click',function(){var m=b.dataset.bill==='month';bill.classList.add('go');
      btn.forEach(function(x){x.setAttribute('aria-pressed',x===b)});plan.classList.toggle('month',m);
      $$('[data-when]').forEach(function(x){x.hidden=x.dataset.when!==b.dataset.bill});$('.amt .sr').textContent=m?'$37 a month':'$16 a month';place()})});
    place();addEventListener('resize',function(){bill.classList.remove('go');place()});if(document.fonts)document.fonts.ready.then(place)})();

  /* ---- questions: one open at a time ---- */
  $$('.q button').forEach(function(b){b.addEventListener('click',function(){var q=b.closest('.q'),was=q.classList.contains('open');
    $$('.q.open').forEach(function(o){o.classList.remove('open');$('button',o).setAttribute('aria-expanded','false')});
    if(!was){q.classList.add('open');b.setAttribute('aria-expanded','true')}})});

  K.start();
})();
