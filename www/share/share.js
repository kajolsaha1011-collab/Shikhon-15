/* শিখন ভল্ট – শেয়ার: ভল্টের যেকোনো কিছু একটি সুন্দর, স্বয়ংসম্পূর্ণ ওয়েবপেজ (.html) বানিয়ে যে কাউকে পাঠানো যায়।
   যিনি পাবেন তাঁর অ্যাপ লাগবে না — ফোন/কম্পিউটারের যেকোনো ব্রাউজারে খুললেই সব দেখা যাবে (ছবি, টেবিল, চার্ট, ভিডিও সহ)। */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
function SK(){return window.__sk}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function bn(n){return SK().bn(n)}
function toast(m){try{SK().toast(m)}catch(e){}}
var LIMIT=24*1048576; /* পেজের ভেতরে ঢোকানো ছবি/ফাইলের মোট সীমা */
var CTX=null,swallow=0;

/* ───────── ডেটা সংগ্রহ ───────── */
function blobToData(b){return new Promise(function(ok){var r=new FileReader();r.onload=function(){ok(r.result)};r.onerror=function(){ok(null)};r.readAsDataURL(b)})}
async function imgData(b,max){ /* ছবি ছোট করে data: URL */
  try{var sh=window.Rich&&Rich.shrink;var nb=sh?await sh(b,max||1400):b;return await blobToData(nb)}catch(e){return null}}
function excerptOf(h,n){var d=document.createElement('div');d.innerHTML=h;[].forEach.call(d.querySelectorAll('svg,figure.chart,style,script'),function(x){x.remove()});
  var t=(d.textContent||'').replace(/\s+/g,' ').trim();return t.length>n?t.slice(0,n).replace(/\s+\S*$/,'')+'…':t}
function hostOf(u){try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return u}}

/* একটি আইটেম → {id,cat,kind,label,title,date,cover,excerpt,detail} */
async function pack(i,o,bud){
  var S=SK(),r=S.res(i),g=S.grp(i),title=S.ttl(i)||'শিরোনামহীন',d={id:i.id,cat:i.cat||'সাধারণ',kind:g,label:S.lbl(r),title:title,date:S.fmt(i.ts),done:!!i.done,cover:i.thumb||'',excerpt:'',media:'',body:''};
  var ex=[];
  if(i.art){
    var box=document.createElement('div');box.innerHTML=Rich.html(i.body||'');
    var imgs=[].slice.call(box.querySelectorAll('img[data-img]'));
    for(var k=0;k<imgs.length;k++){var im=imgs[k],id=im.getAttribute('data-img'),blob=null;
      try{blob=await SK().fget('img:'+id)}catch(e){}
      var du=null;if(blob&&bud.left>0){du=await imgData(blob,1400);if(du){bud.left-=du.length}}
      if(du){im.setAttribute('src',du);im.removeAttribute('data-img');im.removeAttribute('data-ok');im.removeAttribute('data-lk')}
      else{var ph=document.createElement('div');ph.className='miss';ph.textContent='🖼 ছবিটি এই পেজে যুক্ত করা যায়নি';im.replaceWith(ph)}}
    [].forEach.call(box.querySelectorAll('video[data-vid]'),function(v){var ph=document.createElement('div');ph.className='miss';ph.textContent='🎬 ভিডিও ফাইল (ফোনে সংরক্ষিত) — আলাদা করে পাঠাতে হবে';v.replaceWith(ph)});
    [].forEach.call(box.querySelectorAll('.sw,textarea'),function(x){x.remove()});
    [].forEach.call(box.querySelectorAll('figure.fig'),function(f){f.removeAttribute('data-ln');f.removeAttribute('data-mi')});
    d.body=box.innerHTML;d.excerpt=excerptOf(d.body,200);
    if(!d.cover){var fi=box.querySelector('img.rimg[src^="data:"]');if(fi)d.cover='@body'}
  }else if(i.file){
    var f=i.file,k2=f.k||'file',nm=f.name||'ফাইল',blob2=null;
    try{if(!S.miss(i))blob2=await S.fget(i.id)}catch(e){}
    d.media='<div class="fl2"><b>📎 '+esc(nm)+'</b><span>'+(f.size?esc(S.sz(f.size)):'')+'</span></div>';
    if(blob2&&k2==='image'&&bud.left>0){var u2=await imgData(blob2,1600);if(u2){bud.left-=u2.length;d.media='<figure class="fig"><img class="rimg" src="'+u2+'" alt="'+esc(nm)+'"></figure>';if(!d.cover)d.cover=u2}}
    else if(blob2&&k2==='audio'&&blob2.size<5*1048576&&bud.left>blob2.size*1.4){var u3=await blobToData(blob2);if(u3){bud.left-=u3.length;d.media+='<audio controls preload="none" src="'+u3+'"></audio>'}}
    else if(blob2&&k2==='video'&&blob2.size<8*1048576&&bud.left>blob2.size*1.4){var u4=await blobToData(blob2);if(u4){bud.left-=u4.length;d.media+='<video controls playsinline preload="metadata" src="'+u4+'"></video>'}}
    else if(blob2&&blob2.size<4*1048576&&bud.left>blob2.size*1.4){var u5=await blobToData(blob2);if(u5){bud.left-=u5.length;d.media+='<a class="btn" download="'+esc(nm)+'" href="'+u5+'">⬇ ফাইলটি ডাউনলোড করুন</a>'}}
    else d.media+='<p class="nt2">'+(blob2?'ফাইলটি বড় হওয়ায় এই পেজে যুক্ত হয়নি — চাইলে আলাদা করে পাঠানো যাবে।':'ফাইলটি এই ফোনে পাওয়া যায়নি।')+'</p>';
    d.excerpt=nm
  }else{
    var u=i.url||'';
    if(r.src&&/^(youtube|facebook|instagram|tiktok)$/.test(r.p)){
      d.media='<div class="vid'+(r.v?' vt':'')+'"><iframe src="'+esc(r.src)+'" loading="lazy" allowfullscreen title="'+esc(title)+'" allow="accelerometer;encrypted-media;gyroscope;picture-in-picture;fullscreen"></iframe></div>';
      if(!d.cover&&r.t)d.cover=r.t}
    else if(r.k==='video'&&u)d.media='<video controls playsinline preload="metadata" src="'+esc(u)+'"></video>';
    else if(r.k==='audio'&&u)d.media='<audio controls preload="none" src="'+esc(u)+'"></audio>';
    else if(r.k==='image'&&u){d.media='<figure class="fig"><img class="rimg" src="'+esc(u)+'" alt="" referrerpolicy="no-referrer"></figure>';if(!d.cover)d.cover=u}
    if(u)d.media+='<a class="btn pri" target="_blank" rel="noopener" href="'+esc(u)+'">মূল লিংক খুলুন ↗</a>';
    d.excerpt=hostOf(u)}
  if(i.note){d.note=i.note;if(!d.excerpt||!i.art)d.excerpt=i.note.length>160?i.note.slice(0,160)+'…':i.note}
  if(o.memo&&(i.memo||'').trim())d.memo=i.memo.trim();
  return d}

/* ───────── পেজ বানানো ───────── */
var CSS="@import url('about:blank');:root{--bg:#FCF9F4;--card:#fff;--ink:#25211A;--mut:#C59143;--line:#F5ECDF;--pri:#D7AA67;--tint:#FBF7F2;--ok:#16a34a;--sh:0 8px 28px rgba(92,75,49,.09)}"+
":root[data-t=dark]{--bg:#191612;--card:#29251E;--ink:#FBF7F2;--mut:#E1BF8D;--line:#4C3E29;--pri:#E6CAA0;--tint:#352F27;--sh:0 8px 28px rgba(0,0,0,.4)}"+
"@media(prefers-color-scheme:dark){:root:not([data-t=light]){--bg:#191612;--card:#29251E;--ink:#FBF7F2;--mut:#E1BF8D;--line:#4C3E29;--pri:#E6CAA0;--tint:#352F27;--sh:0 8px 28px rgba(0,0,0,.4)}}"+
"*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}body{margin:0;background:var(--bg);color:var(--ink);font-family:'Hind Siliguri','Noto Sans Bengali','Kalpurush','Nirmala UI','SolaimanLipi',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;line-height:1.7;font-size:16px}"+
".wrap{max-width:1120px;margin:0 auto;padding:0 max(16px,env(safe-area-inset-left)) 60px}"+
".hero{background:linear-gradient(135deg,#57472F 0%,#D7AA67 55%,#E2C292 100%);color:#fff;padding:calc(34px + env(safe-area-inset-top)) 0 34px}"+
".hero .wrap{padding-bottom:0}.brand{display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:700;letter-spacing:.3px;background:rgba(255,255,255,.16);padding:6px 12px;border-radius:999px}"+
".hero h1{font-size:clamp(26px,5vw,40px);line-height:1.25;margin:14px 0 8px;font-weight:800;text-wrap:balance}.hero p{margin:0;opacity:.88;max-width:60ch}"+
".stats{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}.stats span{background:rgba(255,255,255,.14);border-radius:12px;padding:6px 12px;font-size:13.5px;font-weight:600}"+
".bar{position:sticky;top:0;z-index:20;background:var(--bg);padding:12px 0 8px;display:grid;gap:10px}"+
".bar input[type=search]{width:100%;height:48px;border-radius:14px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;padding:0 16px;box-shadow:var(--sh)}"+
".chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}.chips::-webkit-scrollbar{display:none}"+
".chip{flex:none;height:36px;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:14px;font-weight:600;cursor:pointer}.chip.on{background:var(--pri);border-color:var(--pri);color:#fff}.chip em{font-style:normal;opacity:.7;margin-left:6px;font-size:12.5px}"+
".grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:16px;margin-top:14px}"+
".card{background:var(--card);border:1px solid var(--line);border-radius:20px;box-shadow:var(--sh);overflow:hidden;display:flex;flex-direction:column;cursor:pointer;transition:transform .15s,box-shadow .15s}.card:hover{transform:translateY(-2px)}.card:focus-visible{outline:3px solid var(--pri)}"+
".cv{aspect-ratio:16/9;background:linear-gradient(135deg,var(--tint),var(--line));display:flex;align-items:center;justify-content:center;font-size:34px;overflow:hidden;position:relative}.cv img{width:100%;height:100%;object-fit:cover;display:block}"+
".cv .pl{position:absolute;width:52px;height:52px;border-radius:50%;background:rgba(37,33,26,.7);color:#fff;display:flex;align-items:center;justify-content:center;font-size:20px}"+
".cb2{padding:14px 16px 16px;display:grid;gap:8px;flex:1}.mt2{display:flex;gap:6px;flex-wrap:wrap;font-size:12px;font-weight:700}.mt2 span{padding:3px 9px;border-radius:999px;background:var(--tint);color:var(--pri)}.mt2 .d{background:none;color:var(--mut);font-weight:500;margin-left:auto}.mt2 .ok{background:rgba(22,163,74,.12);color:var(--ok)}"+
".card h3{margin:0;font-size:17px;line-height:1.4}.card p.ex{margin:0;color:var(--mut);font-size:14px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}"+
".empty{text-align:center;color:var(--mut);padding:60px 0;grid-column:1/-1}"+
".ov{position:fixed;inset:0;z-index:50;background:rgba(21,19,15,.6);backdrop-filter:blur(3px);display:flex;justify-content:center;align-items:flex-end}.ov[hidden]{display:none}"+
".pn{background:var(--card);width:min(860px,100%);max-height:94vh;overflow:auto;border-radius:24px 24px 0 0;padding:20px max(18px,env(safe-area-inset-left)) calc(30px + env(safe-area-inset-bottom));position:relative;animation:up .22s ease-out}@keyframes up{from{transform:translateY(30px);opacity:0}}"+
"@media(min-width:760px){.ov{align-items:center;padding:24px}.pn{border-radius:24px}}"+
".x2{position:sticky;top:0;float:right;width:40px;height:40px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:16px;cursor:pointer;z-index:2}"+
".dh h2{font-size:clamp(22px,4vw,30px);line-height:1.35;margin:10px 0 6px}.dh .mt2{margin-top:4px}"+
".btn{display:inline-flex;align-items:center;gap:6px;height:42px;padding:0 16px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-weight:700;font-size:14.5px;text-decoration:none;cursor:pointer;margin:10px 8px 0 0}.btn.pri{background:var(--pri);border-color:var(--pri);color:#fff}"+
".blk{margin-top:18px}.lab{font-size:12.5px;font-weight:800;letter-spacing:.4px;color:var(--mut);margin-bottom:6px}.nt2{white-space:pre-wrap;background:var(--tint);border-radius:14px;padding:12px 14px;margin:0}.memo{white-space:pre-wrap;background:#fffbea;color:#3b3200;border-radius:14px;padding:12px 14px;border:1px solid #f2e3a0}"+
".fl2{display:flex;justify-content:space-between;gap:10px;padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:var(--tint);margin-top:12px}.fl2 span{color:var(--mut)}"+
"video,audio{width:100%;border-radius:12px;margin-top:12px}video{background:#000;max-height:70vh}"+
".art{margin-top:14px;font-size:17px;line-height:1.9;overflow-wrap:anywhere}.art p{margin:0 0 1em}.art h2,.art h3,.art h4{line-height:1.4;margin:1.3em 0 .5em;clear:both}.art ul,.art ol{padding-left:1.4em;margin:0 0 1em}.art li{margin:.2em 0}.art blockquote{margin:0 0 1em;padding:.6em 1em;border-left:4px solid var(--pri);background:var(--tint);border-radius:0 12px 12px 0}.art hr{border:0;border-top:1px solid var(--line);margin:1.4em 0;clear:both}.art a{color:var(--pri)}"+
".art mark{padding:0 .15em;border-radius:3px;color:inherit}.art code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.9em;background:var(--tint);border-radius:5px;padding:.1em .4em}.art pre.cb{margin:0 0 1em;padding:12px 14px;background:#25211A;color:#F9F4EC;border-radius:12px;overflow-x:auto;white-space:pre;font-size:14px;line-height:1.6;clear:both}.art pre.cb code{background:none;padding:0;color:inherit}"+
".art .tbw{overflow-x:auto;margin:0 0 1em;border:1px solid var(--line);border-radius:12px;clear:both}.art table{border-collapse:collapse;width:100%;font-size:.95em;line-height:1.55}.art th{background:var(--tint);font-weight:700;text-align:left}.art th,.art td{padding:9px 13px;border-bottom:1px solid var(--line);vertical-align:top;min-width:70px}.art tbody tr:nth-child(even) td{background:rgba(212,165,95,.07)}.art tbody tr:last-child td{border-bottom:0}"+
".art figure.fig,.fig{margin:0 auto 1em;padding:8px;border:1px solid var(--line);border-radius:16px;background:var(--tint);max-width:100%}.art figure.fig.fl{float:left;margin:4px 16px 10px 0}.art figure.fig.fr{float:right;margin:4px 0 10px 16px}.fig img,.art img.rimg{max-width:100%;height:auto;border-radius:11px;display:block;margin:0 auto}.art figcaption,.fig figcaption{font-size:.85em;color:var(--mut);margin-top:6px;text-align:center}.art::after{content:'';display:block;clear:both}"+
".vid{position:relative;aspect-ratio:16/9;border-radius:14px;overflow:hidden;background:#000;margin-top:12px}.vid.vt{aspect-ratio:9/16;max-width:380px;margin-left:auto;margin-right:auto}.vid iframe{position:absolute;inset:0;width:100%;height:100%;border:0}"+
".miss{padding:14px;border:1px dashed var(--line);border-radius:12px;color:var(--mut);text-align:center;margin:0 0 1em;font-size:14px}"+
".art li.td{list-style:none;margin-left:-1.2em}.art .ck.on{color:var(--ok)}"+
".art figure.chart{margin:0 0 1.1em;padding:14px 14px 10px;border:1px solid var(--line);border-radius:14px;background:#fff;color:#25211A;clear:both}.art .cht{font-weight:700;margin:0 0 8px;text-align:center}.art .chsvg{display:block;width:100%;height:auto}.art .chsvg.dn{max-width:260px;margin:0 auto}.art .chd{display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:center}.art ul.chl{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:6px 14px;justify-content:center;font-size:.9em}.art ul.chl.big{flex-direction:column;flex-wrap:nowrap;gap:5px;flex:1 1 200px;margin:0;min-width:0}.art ul.chl li{margin:0;display:flex;align-items:center;gap:8px}.art ul.chl i{flex:none;width:12px;height:12px;border-radius:4px}.art ul.chl .ln{flex:1;min-width:0}.art ul.chl em{font-style:normal;color:#C3944C;min-width:3.2em;text-align:right}.chempty{color:#D1AB72;text-align:center;padding:24px 0}"+
".foot{margin-top:40px;text-align:center;color:var(--mut);font-size:13.5px}.foot a{color:var(--pri);text-decoration:none;font-weight:700}"+
".tools{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:calc(14px + env(safe-area-inset-bottom));display:flex;gap:8px;z-index:30}.tools button{width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink);box-shadow:var(--sh);font-size:18px;cursor:pointer}"+
".one .grid{display:none}.single{margin-top:34px;background:var(--card);border:1px solid var(--line);border-radius:24px;box-shadow:var(--sh);padding:22px max(18px,2vw) 30px}"+
"@media print{.bar,.tools,.x2,.btn{display:none!important}.hero{background:#fff!important;color:#000;padding-top:0}.card{break-inside:avoid;box-shadow:none}.ov{position:static;background:none}.pn{max-height:none;box-shadow:none}}";

var JS="(function(){var D=document,$=function(s,r){return(r||D).querySelector(s)},A=function(s,r){return[].slice.call((r||D).querySelectorAll(s))};"+
"var cat='সব',kind='all',q='';function f(){var n=0;A('.card').forEach(function(c){var ok=(cat==='সব'||c.dataset.cat===cat)&&(kind==='all'||c.dataset.kind===kind)&&(!q||c.dataset.s.indexOf(q)>-1);c.hidden=!ok;if(ok)n++});var e=$('#emp');if(e)e.hidden=n>0}"+
"A('[data-cat-chip]').forEach(function(b){b.onclick=function(){cat=b.dataset.catChip;A('[data-cat-chip]').forEach(function(x){x.classList.toggle('on',x===b)});f()}});"+
"A('[data-kind-chip]').forEach(function(b){b.onclick=function(){kind=b.dataset.kindChip;A('[data-kind-chip]').forEach(function(x){x.classList.toggle('on',x===b)});f()}});"+
"var s=$('#q');if(s)s.oninput=function(){q=s.value.trim().toLowerCase();f()};"+
"A('.cv[data-from]').forEach(function(c){var t=$('#'+c.dataset.from);if(!t)return;var im=t.content.querySelector('img.rimg');if(im){var i=D.createElement('img');i.src=im.src;i.alt='';c.insertBefore(i,c.firstChild)}});"+
"A('.cv img[data-src]').forEach(function(i){i.src=i.dataset.src;i.onerror=function(){i.remove()}});"+
"var ov=$('#ov'),pn=$('#pn');function open(id){var t=$('#'+id);if(!t)return;pn.innerHTML='<button class=x2 aria-label=বন্ধ>✕</button>'+'';pn.appendChild(t.content.cloneNode(true));ov.hidden=false;D.body.style.overflow='hidden';pn.scrollTop=0;pn.querySelector('.x2').onclick=close}"+
"function close(){ov.hidden=true;pn.innerHTML='';D.body.style.overflow=''}"+
"A('.card').forEach(function(c){c.onclick=function(){open(c.dataset.d)};c.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(c.dataset.d)}}});"+
"if(ov){ov.onclick=function(e){if(e.target===ov)close()};D.addEventListener('keydown',function(e){if(e.key==='Escape')close()})}"+
"var one=$('#one');if(one){var t=$('#'+one.dataset.d);if(t)one.appendChild(t.content.cloneNode(true));var x=$('.x2',one);if(x)x.remove()}"+
"var th=$('#th');if(th)th.onclick=function(){var r=D.documentElement,d=r.dataset.t==='dark'||(!r.dataset.t&&matchMedia('(prefers-color-scheme:dark)').matches);r.dataset.t=d?'light':'dark'};"+
"var pr=$('#pr');if(pr)pr.onclick=function(){window.print()};})();";

var KN={all:'সব',video:'ভিডিও',audio:'অডিও',pdf:'পিডিএফ',image:'ছবি',note:'লেখা',other:'অন্যান্য'},KI={video:'▶',audio:'♪',pdf:'📄',image:'🖼',note:'📝',other:'📎'};
function detail(d){return '<div class="dh"><div class="mt2"><span>'+esc(d.cat)+'</span><span>'+esc(d.label)+'</span>'+(d.done?'<span class="ok">✓ সম্পন্ন</span>':'')+'<span class="d">'+esc(d.date)+'</span></div><h2>'+esc(d.title)+'</h2></div>'+
  (d.media||'')+(d.body?'<div class="art">'+d.body+'</div>':'')+
  (d.note?'<div class="blk"><div class="lab">নোট</div><p class="nt2">'+esc(d.note)+'</p></div>':'')+
  (d.memo?'<div class="blk"><div class="lab">নোটবুক</div><div class="memo">'+esc(d.memo)+'</div></div>':'')}
function pageHtml(ds,o){
  var single=ds.length===1,title=o.title||(single?ds[0].title:'আমার শিখন ভল্ট'),cats=[],kinds={},n=ds.length;
  ds.forEach(function(d){if(cats.indexOf(d.cat)<0)cats.push(d.cat);kinds[d.kind]=(kinds[d.kind]||0)+1});
  var by=o.by?'<p>শেয়ার করেছেন <b>'+esc(o.by)+'</b></p>':'',date=new Date().toLocaleDateString('bn-BD',{year:'numeric',month:'long',day:'numeric'});
  var h='<!doctype html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>'+esc(title)+'</title><meta name="description" content="শিখন ভল্ট থেকে শেয়ার করা — '+esc(title)+'"><style>'+CSS+'</style></head><body'+(single?' class="one"':'')+'>';
  h+='<header class="hero"><div class="wrap"><span class="brand">📚 শিখন ভল্ট</span><h1>'+esc(title)+'</h1>'+(single?'':'<p>বাছাই করা শেখার সংগ্রহ — ভিডিও, লেখা, ছবি ও নোট এক জায়গায়।</p>')+by+
    '<div class="stats"><span>'+bn(n)+' টি আইটেম</span>'+(single?'':'<span>'+bn(cats.length)+' টি বিভাগ</span>')+'<span>'+esc(date)+'</span></div></div></header><main class="wrap">';
  if(single){h+='<div class="single" id="one" data-d="d-'+esc(ds[0].id)+'"></div>'}
  else{
    h+='<div class="bar"><input id="q" type="search" placeholder="খুঁজুন — শিরোনাম, নোট, বিভাগ…" aria-label="খুঁজুন">';
    if(cats.length>1)h+='<div class="chips" role="group" aria-label="বিভাগ"><button class="chip on" data-cat-chip="সব">সব<em>'+bn(n)+'</em></button>'+cats.map(function(c){return '<button class="chip" data-cat-chip="'+esc(c)+'">'+esc(c)+'<em>'+bn(ds.filter(function(d){return d.cat===c}).length)+'</em></button>'}).join('')+'</div>';
    var ks=Object.keys(kinds);if(ks.length>1)h+='<div class="chips" role="group" aria-label="ধরন"><button class="chip on" data-kind-chip="all">সব ধরন</button>'+ks.map(function(k){return '<button class="chip" data-kind-chip="'+k+'">'+(KI[k]||'')+' '+(KN[k]||k)+'<em>'+bn(kinds[k])+'</em></button>'}).join('')+'</div>';
    h+='</div><div class="grid">';
    ds.forEach(function(d){var cv=d.cover==='@body'?'':(d.cover?(/^data:/.test(d.cover)?'<img src="'+d.cover+'" alt="">':'<img data-src="'+esc(d.cover)+'" alt="" loading="lazy" referrerpolicy="no-referrer">'):'');
      var play=(d.kind==='video'||d.kind==='audio')?'<span class="pl">▶</span>':'';
      h+='<article class="card" tabindex="0" role="button" data-d="d-'+esc(d.id)+'" data-cat="'+esc(d.cat)+'" data-kind="'+d.kind+'" data-s="'+esc((d.title+' '+d.cat+' '+(d.note||'')+' '+(d.excerpt||'')+' '+(d.memo||'')).toLowerCase())+'">'+
        '<div class="cv"'+(d.cover==='@body'?' data-from="d-'+esc(d.id)+'"':'')+'>'+cv+(cv||d.cover==='@body'?'':(KI[d.kind]||'📎'))+play+'</div>'+
        '<div class="cb2"><div class="mt2"><span>'+esc(d.cat)+'</span><span>'+esc(d.label)+'</span>'+(d.done?'<span class="ok">✓</span>':'')+'<span class="d">'+esc(d.date)+'</span></div><h3>'+esc(d.title)+'</h3>'+(d.excerpt?'<p class="ex">'+esc(d.excerpt)+'</p>':'')+'</div></article>'});
    h+='<div class="empty" id="emp" hidden>কিছু পাওয়া যায়নি — অন্য শব্দে খুঁজুন।</div></div>'}
  h+='<footer class="foot">এই পেজটি <a href="#" onclick="return false">শিখন ভল্ট</a> অ্যাপ থেকে বানানো · কোনো অ্যাপ বা লগইন ছাড়াই দেখা যায়</footer></main>';
  h+='<div class="tools"><button id="th" aria-label="থিম বদলান" title="থিম">◐</button><button id="pr" aria-label="ছাপুন বা PDF করুন" title="ছাপুন / PDF">⎙</button></div><div class="ov" id="ov" hidden><div class="pn" id="pn" role="dialog" aria-modal="true"></div></div>';
  ds.forEach(function(d){h+='<template id="d-'+esc(d.id)+'">'+detail(d)+'</template>'});
  return h+'<script>'+JS+'<\/script></body></html>'}

async function build(list,o,onp){var bud={left:o.inline===false?0:LIMIT},out=[];
  for(var k=0;k<list.length;k++){if(onp)onp(k,list.length);out.push(await pack(list[k],o,bud))}
  return pageHtml(out,o)}

/* ───────── পাঠানো ───────── */
function safeName(s){return String(s||'shikhon').replace(/[\\\/:*?"<>|\s]+/g,'_').slice(0,40)||'shikhon'}

/* ── শেয়ার/সেভ: সব পরিবেশে (অ্যান্ড্রয়েড অ্যাপ, ব্রাউজার, স্যান্ডবক্স) কাজ করার ধাপে ধাপে বিকল্প ── */
async function saveFile(data,name,type){
  try{var C=window.claude&&window.claude.use?await window.claude.use('downloads'):null;
    if(C&&C.save){await C.save({filename:name,data:new Blob([data],{type:type})});return}}catch(e){if(e&&e.code==='declined')return}
  var u=URL.createObjectURL(new Blob([data],{type:type})),a=document.createElement('a');a.href=u;a.download=name;a.rel='noopener';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},5000)}
function copyText(t){
  if(navigator.clipboard&&navigator.clipboard.writeText){return navigator.clipboard.writeText(t).then(function(){return true},function(){return legacyCopy(t)})}
  return Promise.resolve(legacyCopy(t))}
function legacyCopy(t){try{var x=document.createElement('textarea');x.value=t;x.setAttribute('readonly','');x.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(x);x.select();x.setSelectionRange(0,t.length);var ok=document.execCommand('copy');x.remove();return !!ok}catch(e){return false}}
function manualCopy(t,url){
  var old=document.getElementById('shkSheet');if(old)old.remove();
  var enc=encodeURIComponent,u=url||'',tt=enc(t),
  L=[['WhatsApp','https://wa.me/?text='+tt,'#25D366'],['Telegram','https://t.me/share/url?url='+enc(u||' ')+'&text='+tt,'#2AABEE'],['ইমেইল','mailto:?subject='+enc(t.split('\n')[0].slice(0,80))+'&body='+tt,'#8a6a2f']];
  var b=document.createElement('div');b.id='shkSheet';b.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center';
  var h='<div role="dialog" aria-label="শেয়ার করুন" style="background:var(--card,#fff);color:var(--ink,#222);border-radius:24px 24px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom,0px));width:100%;max-width:520px;box-shadow:0 -20px 60px rgba(0,0,0,.35)"><div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px"><b style="font-size:18px;font-family:var(--fd,inherit)">শেয়ার করুন</b><button type="button" data-a="cl" aria-label="বন্ধ" style="width:34px;height:34px;border-radius:50%;border:1px solid var(--line,#ddd);background:transparent;color:inherit;font-size:14px">✕</button></div>'
   +'<textarea readonly style="width:100%;height:96px;border-radius:14px;padding:10px 12px;font:inherit;font-size:14px;box-sizing:border-box;background:var(--field,#f6f6f6);color:inherit;border:1px solid var(--line,#ddd);resize:none"></textarea>'
   +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin-top:12px"><button type="button" data-a="cp" style="padding:12px;border-radius:14px;border:0;background:var(--pri,#d7aa67);color:var(--pri-ink,#1a1206);font:inherit;font-weight:700">📋 কপি করুন</button>';
  L.forEach(function(x,i){h+='<button type="button" data-a="go" data-i="'+i+'" style="padding:12px;border-radius:14px;border:1px solid var(--line,#ddd);background:transparent;color:inherit;font:inherit;font-weight:600"><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:'+x[2]+';margin-right:7px"></span>'+x[0]+'</button>'});
  b.innerHTML=h+'</div></div>';
  var ta=b.querySelector('textarea');ta.value=t;document.body.appendChild(b);
  b.onclick=function(e){var el=e.target.closest?e.target.closest('[data-a]'):null,a=el&&el.getAttribute('data-a');
    if(e.target===b||a==='cl'){b.remove();return}
    if(a==='cp'){copyText(t).then(function(ok){if(ok){toast('✓ কপি হয়েছে');b.remove()}else{ta.focus();ta.select();toast('লেখাটি চেপে ধরে কপি করুন')}});return}
    if(a==='go'){var w=window.open(L[+el.getAttribute('data-i')][1],'_blank','noopener');if(!w){copyText(t);toast('✓ কপি হয়েছে — অ্যাপে গিয়ে পেস্ট করুন')}}}}
function shareText(title,t,url){
  var P=window.Capacitor&&window.Capacitor.Plugins;
  var fallback=function(){manualCopy(t,url)};
  if(P&&P.Share){P.Share.share({title:title,text:t,dialogTitle:'শেয়ার করুন'}).catch(function(e){if(!/cancel|abort/i.test(String(e&&(e.name||e.message||e))))fallback()});return}
  if(navigator.share){var sd={title:title,text:t};if(url)sd.url=url;navigator.share(sd).catch(function(e){if(e&&e.name==='AbortError')return;fallback()});return}
  fallback()}
function deliver(html,name,title){var P=window.Capacitor&&window.Capacitor.Plugins;
  if(P&&P.Filesystem&&P.Share)return P.Filesystem.writeFile({path:'share/'+name,data:html,directory:'CACHE',encoding:'utf8',recursive:true}).then(function(w){return P.Share.share({title:title,url:w.uri,dialogTitle:'ওয়েবপেজটি শেয়ার করুন'})});
  return saveFile(html,name,'text/html')}
function plainText(list,o){var S=SK();return list.map(function(i){var r=S.res(i),t=S.ttl(i),s=[t];
  if(i.url)s.push(i.url);if(i.note)s.push(i.note);if(i.art&&i.body)s.push(String(i.body).replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/```chart[\s\S]*?```/g,'[চার্ট]').replace(/\{\{=?#[0-9a-fA-F]{3,8}\|([^{}]*)\}\}/g,'$1'));
  if(o.memo&&i.memo)s.push('নোটবুক:\n'+i.memo);return s.join('\n')}).join('\n\n— — —\n\n')}

/* ───────── শিট (UI) ───────── */
function sheet(){var s=$('shs');if(s)return s;s=document.createElement('div');s.id='shs';s.className='rcs';s.hidden=true;
  s.innerHTML='<div class="rcbk" data-sh="x"></div><div class="rcp" role="dialog" aria-modal="true" aria-labelledby="shT"><div class="rcg"></div><div class="rch"><b id="shT">শেয়ার করুন</b><button type="button" class="rcx" data-sh="x" aria-label="বন্ধ করুন">✕</button></div><div class="rcb" id="shB"></div><div class="rcf" id="shF"></div></div>';
  document.body.appendChild(s);s.addEventListener('click',onClick);s.addEventListener('input',onInput);return s}
function close(pop){var s=$('shs');if(!s||s.hidden)return;s.hidden=true;$('shB').innerHTML='';
  if(!pop&&history.state&&history.state.sh){swallow=1;try{history.back()}catch(e){swallow=0}}CTX=null}
function back(){var s=$('shs');if(swallow){swallow=0;return true}if(s&&!s.hidden){close(true);return true}return false}
function esc2(){var pv=$('shPv');if(pv&&!pv.hidden){pv.querySelector('button').click();return true}var s=$('shs');if(s&&!s.hidden){close();return true}return false}
function pool(){return SK().items()}
function open(opt){opt=opt||{};var S=SK(),all=pool();if(!all.length){toast('শেয়ার করার মতো কিছু নেই');return}
  var sel={};if(opt.ids)opt.ids.forEach(function(id){sel[id]=1});else all.forEach(function(i){sel[i.id]=1});
  var nm='';try{nm=localStorage.getItem('shikhon-share-name')||''}catch(e){}
  CTX={sel:sel,q:'',memo:false,inline:true,by:nm,title:'',single:!!opt.ids&&opt.ids.length===1,busy:false};
  var s=sheet();s.hidden=false;try{history.pushState({sh:1},'')}catch(e){}paint()}
function chosen(){return pool().filter(function(i){return CTX.sel[i.id]})}
function paint(){var all=pool(),c=CTX,S=SK(),n=chosen().length,B=$('shB');
  var cats=[];all.forEach(function(i){var k=i.cat||'সাধারণ';if(cats.indexOf(k)<0)cats.push(k)});
  var h='<div class="shs-why"><b>🌐 যে কাউকে পাঠান — অ্যাপ লাগবে না</b><span>একটি সুন্দর ওয়েবপেজ ফাইল তৈরি হবে। WhatsApp, Messenger, ইমেইল বা যেকোনো মাধ্যমে পাঠান; যিনি পাবেন তিনি ব্রাউজারে খুললেই ছবি, ভিডিও, টেবিল, চার্ট সহ সব দেখতে পাবেন।</span></div>';
  h+='<label class="rcl">পেজের শিরোনাম<input id="shTi" placeholder="'+esc(c.single?S.ttl(chosen()[0]||all[0]):'যেমন: আমার শেখার সংগ্রহ')+'" value="'+esc(c.title)+'"></label>';
  h+='<label class="rcl">আপনার নাম (ঐচ্ছিক)<input id="shBy" placeholder="পেজে \'শেয়ার করেছেন…\' হিসেবে দেখাবে" value="'+esc(c.by)+'"></label>';
  if(!c.single||!c.fixed){
    h+='<div class="shs-hd"><b>কী কী পাঠাবেন <em id="shN">'+bn(n)+'/'+bn(all.length)+'</em></b><span><button type="button" class="shs-lk" data-sh="all">সব</button><button type="button" class="shs-lk" data-sh="none">কিছুই না</button></span></div>';
    if(cats.length>1)h+='<div class="rcty">'+cats.map(function(k){return '<button type="button" class="rcc" data-sh="cat" data-v="'+esc(k)+'">'+esc(k)+'</button>'}).join('')+'</div>';
    h+='<input id="shQ" class="shs-q" type="search" placeholder="তালিকায় খুঁজুন…" value="'+esc(c.q)+'"><div class="shs-ls" id="shL">'+list()+'</div>'}
  h+='<div class="shs-op"><label class="shs-tg"><input type="checkbox" id="shMe"'+(c.memo?' checked':'')+'><span><b>আমার নোটবুকও দিন</b><small>প্রতিটি আইটেমের ভেতরের ব্যক্তিগত নোটবুক</small></span></label>'+
    '<label class="shs-tg"><input type="checkbox" id="shIn"'+(c.inline?' checked':'')+'><span><b>ছবি ও ছোট ফাইল পেজের ভেতরেই দিন</b><small>নেট ছাড়াও দেখা যাবে; ফাইল বড় হবে</small></span></label></div>';
  B.innerHTML=h;
  $('shF').innerHTML='<button type="button" class="rcpri" data-sh="go"'+(n?'':' disabled')+'>🌐 ওয়েবপেজ বানিয়ে শেয়ার করুন'+(n?' ('+bn(n)+' টি)':'')+'</button><div class="shs-two"><button type="button" class="rcsec shs-sec" data-sh="pv"'+(n?'':' disabled')+'>👁 আগে দেখে নিন</button><button type="button" class="rcsec shs-sec" data-sh="txt"'+(n?'':' disabled')+'>শুধু লেখা পাঠান</button></div>'}
function list(){var q=(CTX.q||'').toLowerCase(),S=SK(),h='';
  pool().forEach(function(i){var t=S.ttl(i),s=(t+' '+(i.cat||'')+' '+(i.note||'')).toLowerCase();if(q&&s.indexOf(q)<0)return;
    h+='<label class="shs-it"><input type="checkbox" data-id="'+esc(i.id)+'"'+(CTX.sel[i.id]?' checked':'')+'><span class="k">'+esc(S.lbl(S.res(i)))+'</span><span class="t">'+esc(t)+'</span></label>'});
  return h||'<div class="shs-em">কিছু পাওয়া যায়নি</div>'}
function counts(){var n=chosen().length,e=$('shN');if(e)e.textContent=bn(n)+'/'+bn(pool().length);var g=document.querySelector('[data-sh="go"]'),t=document.querySelector('[data-sh="txt"]'),pv=document.querySelector('[data-sh="pv"]');if(pv)pv.disabled=!n;
  if(g){g.disabled=!n;g.textContent='🌐 ওয়েবপেজ বানিয়ে শেয়ার করুন'+(n?' ('+bn(n)+' টি)':'')}if(t)t.disabled=!n}
function onInput(e){var t=e.target,c=CTX;if(!c)return;
  if(t.id==='shTi')c.title=t.value;else if(t.id==='shBy')c.by=t.value;
  else if(t.id==='shQ'){c.q=t.value;$('shL').innerHTML=list()}
  else if(t.id==='shMe')c.memo=t.checked;else if(t.id==='shIn')c.inline=t.checked;
  else if(t.dataset&&t.dataset.id){if(t.checked)c.sel[t.dataset.id]=1;else delete c.sel[t.dataset.id];counts()}}
function opts(){var c=CTX;try{localStorage.setItem('shikhon-share-name',c.by||'')}catch(e){}return{title:(c.title||'').trim(),by:(c.by||'').trim(),memo:c.memo,inline:c.inline}}
async function go(){var c=CTX;if(c.busy)return;var L=chosen();if(!L.length)return;c.busy=true;var b=document.querySelector('[data-sh="go"]'),o=opts();
  try{var html=await build(L,o,function(k,n){if(b)b.textContent='তৈরি হচ্ছে… '+bn(k+1)+'/'+bn(n)});
    var nm=safeName(o.title||(L.length===1?SK().ttl(L[0]):'shikhon-vault'))+'.html';
    await deliver(html,nm,o.title||'শিখন ভল্ট');toast('✓ ওয়েবপেজ তৈরি হয়েছে ('+bn((html.length/1048576).toFixed(1))+' MB)');close()}
  catch(e){if(!/cancel/i.test(String(e&&e.message||e)))toast('ওয়েবপেজ বানানো যায়নি — আইটেম কমিয়ে বা "ছবি ভেতরে দিন" বন্ধ করে দেখুন')}
  if(CTX){CTX.busy=false;if(b)counts()}}
async function preview(){var c=CTX;if(c.busy)return;var L=chosen();if(!L.length)return;c.busy=true;var b=document.querySelector('[data-sh="pv"]'),o=opts();
  try{if(b)b.textContent='তৈরি হচ্ছে…';var html=await build(L,o);var v=$('shPv');
    if(!v){v=document.createElement('div');v.id='shPv';v.className='shs-pv';v.innerHTML='<div class="shs-pb"><b>যিনি পাবেন তিনি এভাবে দেখবেন</b><button type="button" aria-label="বন্ধ করুন">✕</button></div><iframe title="প্রিভিউ" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"></iframe>';document.body.appendChild(v);
      v.querySelector('button').onclick=function(){v.hidden=true;v.querySelector('iframe').srcdoc=''}}
    v.querySelector('iframe').srcdoc=html;v.hidden=false}
  catch(e){toast('প্রিভিউ বানানো যায়নি')}
  if(CTX){CTX.busy=false;if(b)b.textContent='👁 আগে দেখে নিন'}}
function sendText(){var L=chosen();if(!L.length)return;var o=opts(),t=plainText(L,o),P=window.Capacitor&&window.Capacitor.Plugins;
  if(P&&P.Share){P.Share.share({title:o.title||'শিখন ভল্ট',text:t,dialogTitle:'শেয়ার করুন'}).catch(function(){});return}
  shareText(o.title||'শিখন ভল্ট',t)}
function onClick(e){var t=e.target.closest('[data-sh]');if(!t||!CTX)return;var a=t.dataset.sh,c=CTX;
  if(a==='x'){close();return}if(a==='go'){go();return}if(a==='pv'){preview();return}if(a==='txt'){sendText();return}
  if(a==='all'){pool().forEach(function(i){c.sel[i.id]=1});paint();return}
  if(a==='none'){c.sel={};paint();return}
  if(a==='cat'){var k=t.dataset.v,ids=pool().filter(function(i){return(i.cat||'সাধারণ')===k});c.sel={};ids.forEach(function(i){c.sel[i.id]=1});paint()}}

document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-sp]');if(b){e.preventDefault();e.stopPropagation();open({ids:[b.getAttribute('data-sp')]});return}
  if(e.target.closest&&e.target.closest('#shAll')){e.preventDefault();open({})}},true);

window.ShikhonShare={open:open,back:back,esc:esc2,build:build,kit:{text:shareText,save:saveFile,copy:copyText}};
})();
