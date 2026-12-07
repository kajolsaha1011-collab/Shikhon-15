/* শিখন ভল্ট · Glass 3D থিম — প্যারালাক্স, কার্ড টিল্ট, ডক, স্পটলাইট */
(function(){
var d=document,root=d.documentElement,$=function(i){return d.getElementById(i)};
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
if(rm)root.classList.add('rm');
/* lite/full স্তর ঠিক করে perf/perf.js (ডিভাইস ও ফ্রেম-ড্রপ দেখে) */
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}

/* ১) ওয়ালপেপার প্যারালাক্স: স্ক্রল + ফোন হেলানো */
var layers=[].slice.call(d.querySelectorAll('.scene .sc[data-d]')),gx=0,gy=0,tx=0,ty=0,sy=0,busy=false,hero=null,lhx=-1,lhy=-1;
function paint(){busy=false;gx+=(tx-gx)*.12;gy+=(ty-gy)*.12;
  layers.forEach(function(el){var k=+el.dataset.d,s=+el.dataset.s||0;
    el.style.transform='translate3d('+(gx*k).toFixed(1)+'px,'+(gy*k-sy*s).toFixed(1)+'px,0)'});
  var h=hero||(hero=d.querySelector('.hero'));if(h){var hx=Math.round(50+gx*30),hy=Math.round(20+gy*30);
    if(hx!==lhx){lhx=hx;h.style.setProperty('--mx',hx+'%')}if(hy!==lhy){lhy=hy;h.style.setProperty('--my',hy+'%')}}
  if(Math.abs(tx-gx)>.002||Math.abs(ty-gy)>.002)kick()}
function kick(){return;if(!busy&&!rm&&!d.hidden){busy=true;requestAnimationFrame(paint)}}
var lastO=0;
if(0)window.addEventListener('deviceorientation',function(e){if(e.gamma==null||d.hidden)return;
  var n=performance.now();if(n-lastO<60)return;lastO=n;  /* সেন্সর সেকেন্ডে ~১৬ বারের বেশি কাজ করাবে না */
  var nx=clamp(e.gamma/28,-1,1),ny=clamp(((e.beta||0)-55)/28,-1,1);
  if(Math.abs(nx-tx)<.02&&Math.abs(ny-ty)<.02)return;  /* হাতের সামান্য কাঁপুনিতে রিপেইন্ট নয় */
  tx=nx;ty=ny;kick()},{passive:true});
d.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;tx=(e.clientX/innerWidth-.5)*2;ty=(e.clientY/innerHeight-.5)*2;kick()},{passive:true});

/* ২) কার্ডের ৩ডি টিল্ট: স্ক্রলে গভীরতা, মাউসে হোভার */
var grid=$('grid'),vis=new Set(),io=null;
if(0&&grid&&'IntersectionObserver' in window&&!rm){
  io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)vis.add(e.target);else{vis.delete(e.target);e.target.__tv='';e.target.style.transform=''}})},{rootMargin:'100px 0px'});
  var watch=function(){grid.querySelectorAll('.c').forEach(function(c){if(!c.__w){c.__w=1;io.observe(c)}})};
  new MutationObserver(watch).observe(grid,{childList:true});watch()}
function tilt(){var vh=innerHeight,list=[];
  vis.forEach(function(c){if(!c.isConnected){vis.delete(c);return}
    if(c.__hov)return;
    if(c.querySelector('.fr.on')||c.classList.contains('stack')){if(c.__tv){c.__tv='';c.style.transform=''}return}
    list.push(c)});
  var rs=list.map(function(c){return c.getBoundingClientRect()});   /* আগে সব পড়া… */
  list.forEach(function(c,n){var r=rs[n],dd=clamp(((r.top+r.height/2)-vh*.5)/(vh*.5),-1.3,1.3),k=Math.max(0,Math.abs(dd)-.3),v='';
    if(k>=.01)v='perspective(1000px) rotateX('+((dd>0?1:-1)*k*7).toFixed(1)+'deg) scale('+(1-k*.045).toFixed(3)+')';
    if(c.__tv!==v){c.__tv=v;c.style.transform=v}})}   /* …তারপর সব লেখা, আর বদলালে তবেই */
var tk=false;
function onScroll(){sy=clamp(window.pageYOffset,0,1400);kick();if(!tk){tk=true;requestAnimationFrame(function(){tk=false;dockState()})}}
window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll);
if(grid)grid.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;var c=e.target.closest('.c');if(!c||c.querySelector('.fr.on'))return;
  var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.__hov=1;c.__tv='';
  c.style.transform='perspective(900px) translateY(-4px) rotateX('+(-y*7).toFixed(2)+'deg) rotateY('+(x*9).toFixed(2)+'deg)'});
if(grid)grid.addEventListener('pointerout',function(e){var c=e.target.closest&&e.target.closest('.c');if(c&&!c.contains(e.relatedTarget)){c.__hov=0;c.__tv='';c.style.transform=''}});

/* ৩) স্পটলাইট: ছোঁয়া/মাউসের জায়গায় আলোর ঝলক */
d.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;var g=e.target.closest&&e.target.closest('.g');if(!g)return;var r=g.getBoundingClientRect();g.style.setProperty('--mx',(e.clientX-r.left)+'px');g.style.setProperty('--my',(e.clientY-r.top)+'px')},{passive:true});
d.addEventListener('pointerdown',function(e){var g=e.target.closest&&e.target.closest('.g');if(!g)return;var r=g.getBoundingClientRect();g.style.setProperty('--mx',(e.clientX-r.left)+'px');g.style.setProperty('--my',(e.clientY-r.top)+'px');g.classList.add('lit');clearTimeout(g.__t);g.__t=setTimeout(function(){g.classList.remove('lit')},650)},{passive:true});

/* ৪) নিচের ফ্লোটিং ডক */
var dock=$('gdock');
function go(id){var el=$(id);if(el)el.click()}
function toTop(){window.scrollTo({top:0,behavior:'smooth'})}
if(dock){
  dock.addEventListener('click',function(e){var b=e.target.closest('[data-g]');if(!b)return;var a=b.dataset.g;
    /* পূর্ণ-স্ক্রিন কার্ড খোলা থাকলে আগে সেটি বন্ধ হয় (ভিডিও চলতে থাকে), তারপর ডকের কাজটি হয় */
    var cf=window.shikhonCF;if(cf&&cf.open()){cf.close();setTimeout(function(){b.click()},220);return}
    if(a==='home')toTop();
    else if(a==='lib'){var s=d.querySelector('.sec');if(s)window.scrollTo({top:s.getBoundingClientRect().top+window.pageYOffset-10,behavior:'smooth'})}
    else if(a==='add')go('fab');
    else if(a==='search'){var q=$('q'),t=d.querySelector('.tools');if(t)window.scrollTo({top:t.getBoundingClientRect().top+window.pageYOffset-8,behavior:'smooth'});if(q)setTimeout(function(){q.focus({preventScroll:true})},350)}
    else if(a==='set')go('dkTog');
    setTimeout(dockState,380)});
  var last=0,lastCur='',dBtns=[].slice.call(dock.querySelectorAll('[data-g]')),dAdd=dock.querySelector('.gd-add')||d.createElement('i');
  window.dockState=dockState;
  function dockState(){var y=window.pageYOffset,sec=d.querySelector('.sec'),open=$('addbox')&&!$('addbox').hidden,set=$('dkTog')&&$('dkTog').getAttribute('aria-expanded')==='true',st=sec?sec.getBoundingClientRect().top:9999,f=d.activeElement&&d.activeElement.id==='q';
    var cur=open?'add':(set&&$('dock')&&$('dock').getBoundingClientRect().top<innerHeight*.7)?'set':f?'search':(st<innerHeight*.35)?'lib':'home';
    if(cur!==lastCur){lastCur=cur;dBtns.forEach(function(b){b.classList.toggle('on',b.dataset.g===cur)})}
    var fb=$('fab');dAdd.classList.toggle('open',!!(fb&&fb.classList.contains('open')));
    if(y>last+6&&y>160)dock.classList.add('mini');else if(y<last-6||y<120)dock.classList.remove('mini');last=y}
  var sT=$('sT'),bd=$('gdBadge');
  function badge(){if(!sT||!bd)return;var t=sT.textContent.trim();bd.textContent=t;bd.hidden=(t===''||t==='০')}
  if(sT){badge();new MutationObserver(badge).observe(sT,{childList:true,characterData:true,subtree:true})}
  ['fab','dkTog','addbox'].forEach(function(id){var el=$(id);if(el)new MutationObserver(dockState).observe(el,{attributes:true})});
  d.addEventListener('focusin',function(e){if(e.target.matches&&e.target.matches('input:not([type=file]),textarea,select,[contenteditable]'))root.classList.add('kb');dockState()});
  d.addEventListener('focusout',function(){setTimeout(function(){var a=d.activeElement;if(!(a&&a.matches&&a.matches('input:not([type=file]),textarea,select,[contenteditable]')))root.classList.remove('kb');dockState()},120)});
  dockState()}

/* ৫) যোগ করার শিট: ব্যাকড্রপ, বন্ধ করা, Esc */
(function(){var box=$('addbox'),fab=$('fab');if(!box||!fab)return;
  var bd=d.createElement('div');bd.className='sheet-bd';bd.id='sheetBd';d.body.appendChild(bd);
  function sync(){root.classList.toggle('sheet-open',!box.hidden)}
  function close(){if(!box.hidden)fab.click()}
  new MutationObserver(sync).observe(box,{attributes:true,attributeFilter:['hidden']});sync();
  bd.addEventListener('click',close);var x=$('sheetX');if(x)x.addEventListener('click',close);
  d.addEventListener('keydown',function(e){if(e.key==='Escape')close()})})();
onScroll();
})();
