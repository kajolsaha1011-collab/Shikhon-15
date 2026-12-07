/* শিখন ভল্ট – রিচ এডিটর: রং, ছবি, টেবিল, চার্ট, স্মার্ট পেস্ট
   লেখা সবসময় সাধারণ মার্কডাউন-জাতীয় টেক্সট হিসেবে থাকে (ব্যাকআপ/সার্চ/শেয়ার/পড়ে শোনানো সব ঠিক থাকে)।
   ছবি থাকে IndexedDB-তে (img:ID), লেখায় শুধু রেফারেন্স। */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
var BD='০১২৩৪৫৬৭৮৯';
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function bn(n){return String(n).replace(/\d/g,function(d){return BD[d]})}
function num(s){s=String(s==null?'':s).replace(/[০-৯]/g,function(c){return BD.indexOf(c)}).replace(/[,\s৳$€£¥%]/g,'').replace(/[^\d.\-]/g,'');var v=parseFloat(s);return isFinite(v)?v:0}
function grp(n){var neg=n<0;n=Math.abs(n);var r=Math.round(n*100)/100,p=String(r).split('.'),i=p[0],f=p[1]||'';
  if(i.length>3){var l=i.slice(-3),h=i.slice(0,-3).replace(/\B(?=(\d{2})+(?!\d))/g,',');i=h+','+l}
  return bn((neg?'-':'')+i+(f?'.'+f:''))}
function toast(m){try{window.__sk.toast(m)}catch(e){}}

/* ═════════ ছবি রাখা ═════════ */
var IMGU={};
function newId(){return 'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function dataToBlob(u){var m=/^data:([^;,]+)(;base64)?,(.*)$/.exec(u);if(!m)return null;
  try{var bin=m[2]?atob(m[3]):decodeURIComponent(m[3]),a=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:m[1]})}catch(e){return null}}
function shrink(file,max){return new Promise(function(ok){
  var u=URL.createObjectURL(file),im=new Image();
  im.onload=function(){var w=im.naturalWidth,h=im.naturalHeight,k=Math.min(1,max/Math.max(w,h));
    if(k===1&&file.size<450000){URL.revokeObjectURL(u);return ok(file)}
    if(/gif|svg/.test(file.type)&&file.size<2500000){URL.revokeObjectURL(u);return ok(file)}
    var c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));
    var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
    c.toBlob(function(j){ok(j||file)},'image/jpeg',.84)};
  im.onerror=function(){URL.revokeObjectURL(u);ok(file)};im.src=u})}
function saveVideo(file){var id=newId();window.__sk.fput('vid:'+id,file).catch(function(){toast('ভিডিও সংরক্ষণ করা যায়নি')});return id}
/* আইডি সাথে সাথে ফেরত আসে; সংকোচন+সংরক্ষণ ব্যাকগ্রাউন্ডে */
function saveImage(blob){var id=newId();
  shrink(blob,1600).then(function(b){return window.__sk.fput('img:'+id,b)}).catch(function(){toast('ছবি সংরক্ষণ করা যায়নি')});return id}
function hydrate(root){if(!root)return;
  [].forEach.call(root.querySelectorAll('video[data-vid]'),function(v){var id=v.getAttribute('data-vid');if(v.getAttribute('data-ok'))return;
    if(IMGU['v'+id]){v.src=IMGU['v'+id];v.setAttribute('data-ok','1');return}
    window.__sk.fget('vid:'+id).then(function(b){if(b){IMGU['v'+id]=URL.createObjectURL(b);v.src=IMGU['v'+id];v.setAttribute('data-ok','1')}else v.outerHTML='<div class="chempty">ভিডিওটি পাওয়া যায়নি</div>'}).catch(function(){})});
  [].forEach.call(root.querySelectorAll('img[data-img]'),function(im){
    var id=im.getAttribute('data-img');if(im.getAttribute('data-ok'))return;
    if(IMGU[id]){im.src=IMGU[id];im.setAttribute('data-ok','1');return}
    var tries=0;(function go(){
      window.__sk.fget('img:'+id).then(function(b){
        if(b){IMGU[id]=URL.createObjectURL(b);im.src=IMGU[id];im.setAttribute('data-ok','1')}
        else if(++tries<6)setTimeout(go,600);else{im.alt=im.alt||'ছবি পাওয়া যায়নি';im.classList.add('miss')}
      }).catch(function(){})})()})}

/* ═════════ লেখা → HTML ═════════ */
function imgTag(alt,src,cls){alt=esc(alt||'');
  var m=/^img:([a-z0-9]+)$/.exec(src);
  if(m)return '<img class="rimg '+(cls||'')+'" data-img="'+m[1]+'" alt="'+alt+'" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==">';
  if(/^https?:\/\/[^\s"'<>]+$/.test(src))return '<img class="rimg '+(cls||'')+'" src="'+src+'" alt="'+alt+'" loading="lazy" referrerpolicy="no-referrer" data-lk="'+src+'">';
  if(/^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+\/=]+$/.test(src))return '<img class="rimg '+(cls||'')+'" src="'+src+'" alt="'+alt+'">';
  return ''}
var IMGX=/\.(jpe?g|png|gif|webp|avif|bmp|svg)(\?[^\s]*)?(#\S*)?$/i,VIDX=/\.(mp4|webm|mov|m4v|ogv)(\?[^\s]*)?(#\S*)?$/i,AUDX=/\.(mp3|m4a|aac|wav|oga|opus)(\?[^\s]*)?(#\S*)?$/i,
  IMGH=/(images\.unsplash\.com|i\.imgur\.com|pbs\.twimg\.com|googleusercontent\.com|cdn\.discordapp|images\.pexels\.com|picsum\.photos|raw\.githubusercontent|upload\.wikimedia\.org|\/photo-[\w-]+|[?&]format=(jpg|png|webp))/i;
function ytId(u){var m=/^https?:\/\/(?:www\.|m\.|music\.)?(?:youtube\.com\/(?:watch\?(?:[^\s#]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(u);return m&&m[1]}
function vimeoId(u){var m=/^https?:\/\/(?:www\.)?vimeo\.com\/(?:video\/)?(\d+)/.exec(u);return m&&m[1]}
/* লিংক/রেফারেন্স থেকে ছবি, ভিডিও বা অডিও এমবেড; চিনতে না পারলে খালি */
function mediaHtml(alt,u){var m,id;
  if((m=/^vid:([a-z0-9]+)$/.exec(u)))return '<video class="rvid" controls playsinline preload="metadata" data-vid="'+m[1]+'"></video>';
  if(!/^https?:\/\/[^\s"'<>]+$/.test(u))return imgTag(alt,u,'');
  if((id=ytId(u)))return '<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/'+id+'?rel=0" title="'+esc(alt||'ইউটিউব ভিডিও')+'" loading="lazy" allowfullscreen allow="accelerometer;encrypted-media;gyroscope;picture-in-picture;fullscreen"></iframe></div>';
  if((id=vimeoId(u)))return '<div class="vid"><iframe src="https://player.vimeo.com/video/'+id+'" title="'+esc(alt||'ভিডিও')+'" loading="lazy" allowfullscreen></iframe></div>';
  if(VIDX.test(u))return '<video class="rvid" controls playsinline preload="metadata" src="'+u+'"></video>';
  if(AUDX.test(u))return '<audio class="raud" controls preload="metadata" src="'+u+'"></audio>';
  if(IMGX.test(u)||IMGH.test(u))return imgTag(alt,u,'');
  return ''}
function emph(t){
  t=t.replace(/\{\{(=?)(#[0-9a-fA-F]{3,8})\|([^{}]*?)\}\}/g,function(m,h,c,x){return h?'<mark style="background:'+c+'">'+x+'</mark>':'<span style="color:'+c+'">'+x+'</span>'});
  return t.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g,'$1<em>$2</em>')
    .replace(/(^|[^_\w])__([^_\n]+)__(?!\w)/g,'$1<u>$2</u>').replace(/~~([^~\n]+)~~/g,'<s>$1</s>')}
function inline(t){var st=[];function hold(h){st.push(h);return '\u0001'+(st.length-1)+'\u0001'}
  t=esc(t);
  t=t.replace(/`([^`\n]+)`/g,function(m,c){return hold('<code>'+c+'</code>')});
  t=t.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g,function(m,a,u){var h=imgTag(a.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>'),u.replace(/&amp;/g,'&'),'in');return h?hold(h):m});
  t=t.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,function(m,a,u){return hold('<a href="'+u+'">'+emph(a)+'</a>')});
  t=emph(t);
  t=t.replace(/(https?:\/\/[^\s<\u0001]+)/g,function(u){var tl=(u.match(/[.,;:!?)\]]+$/)||[''])[0];if(tl)u=u.slice(0,-tl.length);return '<a href="'+u+'">'+u+'</a>'+tl});
  for(var k=0;k<3;k++)t=t.replace(/\u0001(\d+)\u0001/g,function(m,n){return st[n]});
  return t}

function splitRow(l){l=l.trim();if(l.charAt(0)==='|')l=l.slice(1);var c=[],cur='';
  for(var i=0;i<l.length;i++){var ch=l.charAt(i);
    if(ch==='\\'&&l.charAt(i+1)==='|'){cur+='|';i++}else if(ch==='|'){c.push(cur.trim());cur=''}else cur+=ch}
  if(cur.trim()!==''||c.length===0)c.push(cur.trim());return c}
var BLKS=/^(\s*```|\s*#{1,3}\s|\s*>|\s*[-*•]\s|\s*[0-9০-৯]+[.)]\s|\s*!\[|\s*\||\s*---\s*$|\s*https?:\/\/\S+\s*$)/;
var SEP=/^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;
function tableHtml(rows,al){
  var h='<div class="tbw"><table><thead><tr>';
  rows[0].forEach(function(c,i){h+='<th'+(al[i]?' style="text-align:'+al[i]+'"':'')+'>'+cell(c)+'</th>'});h+='</tr></thead><tbody>';
  rows.slice(1).forEach(function(r){h+='<tr>';for(var i=0;i<rows[0].length;i++)h+='<td'+(al[i]?' style="text-align:'+al[i]+'"':'')+'>'+cell(r[i]||'')+'</td>';h+='</tr>'});
  return h+'</tbody></table></div>'}
function cell(c){return inline(c).replace(/&lt;br\s*\/?&gt;/gi,'<br>')}

/* চার্ট */
var PAL=['#C9964F','#8A6A45','#E7C98F','#5E9E7E','#B9803A','#6F7C8C','#D4675C','#A8957A','#7FA08A','#F0D9AE'];
var TYPES={donut:'donut','ডোনাট':'donut',pie:'pie','পাই':'pie',bar:'bar','বার':'bar',column:'bar',hbar:'hbar','আড়াআড়ি':'hbar',line:'line','লাইন':'line'};
function parseChart(src){var o={type:'bar',title:'',unit:'',series:[],rows:[]};
  String(src||'').split('\n').forEach(function(ln){ln=ln.trim();if(!ln)return;
    var m=/^(type|ধরন|title|শিরোনাম|unit|একক|series|সিরিজ)\s*[:：]\s*(.*)$/i.exec(ln);
    if(m){var k=m[1].toLowerCase(),v=m[2].trim();
      if(k==='type'||k==='ধরন')o.type=TYPES[v.toLowerCase()]||'bar';
      else if(k==='title'||k==='শিরোনাম')o.title=v;
      else if(k==='unit'||k==='একক')o.unit=v;
      else o.series=v.split('|').map(function(s){return s.trim()});return}
    var p;if(ln.indexOf('|')>-1)p=ln.replace(/^\||\|$/g,'').split('|').map(function(s){return s.trim()});
    else{var c=ln.lastIndexOf(':');if(c<1)return;p=[ln.slice(0,c).trim(),ln.slice(c+1).trim()]}
    if(p.length<2)return;o.rows.push({l:p[0],v:p.slice(1).map(num)})});
  var ns=1;o.rows.forEach(function(r){if(r.v.length>ns)ns=r.v.length});
  if(o.type==='donut'||o.type==='pie')ns=1;
  o.rows.forEach(function(r){while(r.v.length<ns)r.v.push(0);r.v.length=ns});
  while(o.series.length<ns)o.series.push(ns>1?'সিরিজ '+bn(o.series.length+1):'');o.series.length=ns;return o}
function chartMd(o){var s='```chart\ntype: '+o.type+'\n';if(o.title)s+='title: '+o.title+'\n';if(o.unit)s+='unit: '+o.unit+'\n';
  if(o.series.length>1)s+='series: '+o.series.join(' | ')+'\n';
  o.rows.forEach(function(r){s+=r.l.replace(/\|/g,'/')+' | '+r.v.join(' | ')+'\n'});return s+'```'}
function niceScale(vals){var mx=Math.max.apply(null,vals.concat([0])),mn=Math.min.apply(null,vals.concat([0]));if(mx===mn)mx=mn+1;
  var raw=(mx-mn)/4,p=Math.pow(10,Math.floor(Math.log(raw)/Math.LN10)),f=raw/p,st=(f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p;
  var lo=Math.floor(mn/st+1e-9)*st,hi=Math.ceil(mx/st-1e-9)*st,tk=[];
  for(var v=lo;v<=hi+st/2;v+=st)tk.push(Math.round(v*1e6)/1e6);return{lo:lo,hi:hi,tk:tk}}
function wrapLbl(s,max){var w=String(s).split(/\s+/),L=[''],i;
  w.forEach(function(x){var cur=L[L.length-1];if(!cur)L[L.length-1]=x;else if(Array.from(cur+' '+x).length<=max)L[L.length-1]=cur+' '+x;else L.push(x)});
  L=L.slice(0,2).map(function(x){var a=Array.from(x);return a.length>max?a.slice(0,max-1).join('')+'…':x});
  if(w.length&&L.length===2&&Array.from(L[1]).length<Array.from(w.slice(-1)[0]).length&&false)L[1]+='…';return L}
function svgText(x,y,lines,o){o=o||{};var s='<text x="'+x+'" y="'+y+'" text-anchor="'+(o.a||'middle')+'" font-size="'+(o.s||12)+'" fill="'+(o.f||'#475569')+'"'+(o.w?' font-weight="'+o.w+'"':'')+'>';
  lines.forEach(function(l,i){s+='<tspan x="'+x+'"'+(i?' dy="'+((o.s||12)+2)+'"':'')+'>'+esc(l)+'</tspan>'});return s+'</text>'}
function legend(o){if(o.series.length<2)return '';var h='<ul class="chl">';
  o.series.forEach(function(s,i){h+='<li><i style="background:'+PAL[i%PAL.length]+'"></i><span class="ln">'+esc(s)+'</span></li>'});return h+'</ul>'}
function empty(){return '<div class="chempty">চার্টে দেখানোর মতো তথ্য নেই</div>'}
function arcP(cx,cy,R,r0,a0,a1){var lg=a1-a0>Math.PI?1:0,
  x0=cx+R*Math.cos(a0),y0=cy+R*Math.sin(a0),x1=cx+R*Math.cos(a1),y1=cy+R*Math.sin(a1),
  X1=cx+r0*Math.cos(a1),Y1=cy+r0*Math.sin(a1),X0=cx+r0*Math.cos(a0),Y0=cy+r0*Math.sin(a0);
  function f(n){return Math.round(n*100)/100}
  return 'M'+f(x0)+' '+f(y0)+'A'+R+' '+R+' 0 '+lg+' 1 '+f(x1)+' '+f(y1)+(r0?'L'+f(X1)+' '+f(Y1)+'A'+r0+' '+r0+' 0 '+lg+' 0 '+f(X0)+' '+f(Y0):'L'+cx+' '+cy)+'Z'}
function donut(o){var rows=o.rows.filter(function(r){return r.v[0]>0}),tot=0;rows.forEach(function(r){tot+=r.v[0]});if(!tot)return empty();
  var R=112,r0=o.type==='pie'?0:70,cx=130,cy=130,a=-Math.PI/2,P='',T='',u=o.unit?' '+esc(o.unit):'';
  rows.forEach(function(r,k){var f=r.v[0]/tot,a1=a+f*2*Math.PI,col=PAL[k%PAL.length];
    if(f>=.9999)P+='<path fill-rule="evenodd" fill="'+col+'" d="M'+(cx-R)+' '+cy+'a'+R+' '+R+' 0 1 0 '+2*R+' 0a'+R+' '+R+' 0 1 0 -'+2*R+' 0Z'+(r0?'M'+(cx-r0)+' '+cy+'a'+r0+' '+r0+' 0 1 0 '+2*r0+' 0a'+r0+' '+r0+' 0 1 0 -'+2*r0+' 0Z':'')+'"/>';
    else P+='<path d="'+arcP(cx,cy,R,r0,a,a1)+'" fill="'+col+'" stroke="#fff" stroke-width="2"/>';
    if(f>=.07){var mid=(a+a1)/2,rr=r0?(R+r0)/2:R*.62;T+='<text x="'+Math.round(cx+rr*Math.cos(mid))+'" y="'+Math.round(cy+rr*Math.sin(mid))+'" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="700" fill="#fff">'+bn(Math.round(f*100))+'%</text>'}
    a=a1});
  var mid=r0?'<text x="'+cx+'" y="'+(cy-2)+'" text-anchor="middle" font-size="22" font-weight="700" fill="#0f1730">'+grp(tot)+'</text>'+
    (o.unit?'<text x="'+cx+'" y="'+(cy+16)+'" text-anchor="middle" font-size="12" fill="#64748b">'+esc(o.unit)+'</text>':'<text x="'+cx+'" y="'+(cy+16)+'" text-anchor="middle" font-size="12" fill="#64748b">মোট</text>'):'';
  var lg='<ul class="chl big">';
  rows.forEach(function(r,k){var pc=Math.round(r.v[0]/tot*1000)/10;lg+='<li><i style="background:'+PAL[k%PAL.length]+'"></i><span class="ln">'+esc(r.l)+'</span><b>'+grp(r.v[0])+u+'</b><em>'+bn(pc)+'%</em></li>'});
  return '<div class="chd"><svg viewBox="0 0 260 260" class="chsvg dn" role="img" aria-label="'+esc(o.title||'ডোনাট চার্ট')+'">'+P+T+mid+'</svg>'+lg+'</ul></div>'}
function frame(o,W,H,L,T,B){var all=[];o.rows.forEach(function(r){r.v.forEach(function(v){all.push(v)})});
  var sc=niceScale(all),ph=H-T-B,g='';function y(v){return T+ph*(sc.hi-v)/(sc.hi-sc.lo)}
  sc.tk.forEach(function(t){var yy=Math.round(y(t)*10)/10;g+='<line x1="'+L+'" x2="'+(W-10)+'" y1="'+yy+'" y2="'+yy+'" stroke="'+(t===0?'#94a3b8':'#e2e8f0')+'"/>'+svgText(L-7,yy+4,[grp(t)],{a:'end',s:11,f:'#64748b'})});
  return{sc:sc,y:y,g:g,pw:W-L-10}}
function bar(o){var W=520,H=300,L=52,T=26,B=60,n=o.rows.length,ns=o.series.length,F=frame(o,W,H,L,T,B),gw=F.pw/n,bw=Math.min(46,gw*.72/ns),s=F.g,mx=n>8?6:10;
  o.rows.forEach(function(r,i){var x0=L+gw*i+(gw-bw*ns)/2;
    r.v.forEach(function(v,k){var y0=F.y(0),y1=F.y(v),yy=Math.min(y0,y1),hh=Math.max(1,Math.abs(y0-y1)),x=x0+bw*k;
      s+='<rect x="'+Math.round(x*10)/10+'" y="'+Math.round(yy*10)/10+'" width="'+Math.round((bw-(ns>1?2:0))*10)/10+'" height="'+Math.round(hh*10)/10+'" rx="4" fill="'+PAL[k%PAL.length]+'"><title>'+esc(r.l+(ns>1?' · '+o.series[k]:'')+': '+grp(v))+'</title></rect>';
      if(ns===1&&n<=10)s+=svgText(Math.round((x+bw/2)*10)/10,(v>=0?yy-6:yy+hh+13),[grp(v)],{s:11,f:'#334155',w:600})});
    s+=svgText(Math.round((L+gw*i+gw/2)*10)/10,H-B+18,wrapLbl(r.l,gw>80?11:mx),{s:n>8?10.5:12})});
  return '<svg viewBox="0 0 '+W+' '+H+'" class="chsvg" role="img" aria-label="'+esc(o.title||'বার চার্ট')+'">'+s+'</svg>'+legend(o)}
function hbar(o){var W=520,n=o.rows.length,ns=o.series.length,Lw=132,rh=ns*20+18,T=14,H=T+n*rh+8,all=[],s='',x0=Lw,pw=W-Lw-64;
  o.rows.forEach(function(r){r.v.forEach(function(v){all.push(v)})});
  var mx=Math.max.apply(null,all.concat([1])),mn=Math.min.apply(null,all.concat([0])),span=(mx-mn)||1;function xv(v){return x0+pw*(v-mn)/span}
  o.rows.forEach(function(r,i){var y=T+i*rh;
    s+=svgText(Lw-10,y+rh/2-(wrapLbl(r.l,16).length>1?4:-1),wrapLbl(r.l,16),{a:'end',s:12});
    r.v.forEach(function(v,k){var a=xv(Math.min(0,v)),b=xv(Math.max(0,v)),yy=y+6+k*20;
      s+='<rect x="'+Math.round(a)+'" y="'+yy+'" width="'+Math.max(2,Math.round(b-a))+'" height="16" rx="4" fill="'+PAL[k%PAL.length]+'"><title>'+esc(r.l+': '+grp(v))+'</title></rect>'+svgText(Math.round(b)+6,yy+12,[grp(v)],{a:'start',s:11,f:'#334155',w:600})})});
  s='<line x1="'+Math.round(xv(0))+'" x2="'+Math.round(xv(0))+'" y1="'+T+'" y2="'+(H-8)+'" stroke="#94a3b8"/>'+s;
  return '<svg viewBox="0 0 '+W+' '+H+'" class="chsvg" role="img" aria-label="'+esc(o.title||'বার চার্ট')+'">'+s+'</svg>'+legend(o)}
function line(o){var W=520,H=300,L=52,T=26,B=60,n=o.rows.length,ns=o.series.length,F=frame(o,W,H,L,T,B),s=F.g,px=16;
  function xs(i){return n===1?L+F.pw/2:L+px+i*(F.pw-2*px)/(n-1)}
  for(var k=0;k<ns;k++){var col=PAL[k%PAL.length],pts=o.rows.map(function(r,i){return Math.round(xs(i)*10)/10+','+Math.round(F.y(r.v[k])*10)/10});
    if(ns===1&&n>1)s+='<polygon points="'+pts.join(' ')+' '+Math.round(xs(n-1))+','+Math.round(F.y(0))+' '+Math.round(xs(0))+','+Math.round(F.y(0))+'" fill="'+col+'" opacity=".12"/>';
    if(n>1)s+='<polyline points="'+pts.join(' ')+'" fill="none" stroke="'+col+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
    o.rows.forEach(function(r,i){s+='<circle cx="'+Math.round(xs(i)*10)/10+'" cy="'+Math.round(F.y(r.v[k])*10)/10+'" r="4.5" fill="#fff" stroke="'+col+'" stroke-width="2.5"><title>'+esc(r.l+(ns>1?' · '+o.series[k]:'')+': '+grp(r.v[k]))+'</title></circle>';
      if(ns===1&&n<=10)s+=svgText(Math.round(xs(i)*10)/10,Math.round(F.y(r.v[k]))-11,[grp(r.v[k])],{s:11,f:'#334155',w:600})})}
  o.rows.forEach(function(r,i){s+=svgText(Math.round(xs(i)*10)/10,H-B+18,wrapLbl(r.l,n>8?6:10),{s:n>8?10.5:12})});
  return '<svg viewBox="0 0 '+W+' '+H+'" class="chsvg" role="img" aria-label="'+esc(o.title||'লাইন চার্ট')+'">'+s+'</svg>'+legend(o)}
function chartHtml(o){
  var b=!o.rows.length?empty():(o.type==='donut'||o.type==='pie')?donut(o):o.type==='line'?line(o):o.type==='hbar'?hbar(o):bar(o);
  return '<figure class="chart">'+(o.title?'<figcaption class="cht">'+esc(o.title)+'</figcaption>':'')+b+'</figure>'}

/* ব্লক পার্সার */
function figOpt(str){var o={w:0,al:''},m=/=(\d{1,3})%/.exec(str||'');if(m)o.w=Math.max(15,Math.min(100,+m[1]));m=/\b(left|right|center)\b/.exec(str||'');if(m)o.al=m[1];if(o.w&&!o.al&&o.w<100)o.al='center';return o}
function html(t,opt){var L=String(t||'').replace(/\r/g,'').split('\n'),o='',list=null,para=[],i=0,m;
  function flush(){if(para.length){o+='<p>'+para.map(inline).join('<br>')+'</p>';para=[]}}
  function close(){if(list){o+='</'+list+'>';list=null}}
  while(i<L.length){var ln=L[i];
    if(!ln.trim()){flush();close();i++;continue}
    if((m=/^\s*```\s*([\w-]*)\s*$/.exec(ln))){flush();close();var lang=m[1].toLowerCase(),buf=[];i++;
      while(i<L.length&&!/^\s*```\s*$/.test(L[i])){buf.push(L[i]);i++}i++;
      if(lang==='chart')o+=chartHtml(parseChart(buf.join('\n')));
      else o+='<pre class="cb"><code>'+esc(buf.join('\n'))+'</code></pre>';continue}
    if(ln.indexOf('|')>-1&&i+1<L.length&&SEP.test(L[i+1])&&L[i+1].indexOf('-')>-1){flush();close();
      var hd=splitRow(ln),al=splitRow(L[i+1]).map(function(c){return/^:-+:$/.test(c)?'center':/-:$/.test(c)?'right':''}),rows=[hd];i+=2;
      while(i<L.length&&L[i].trim()&&L[i].indexOf('|')>-1){rows.push(splitRow(L[i]));i++}
      o+=tableHtml(rows,al);continue}
    if((m=/^\s*(https?:\/\/[^\s<>"']+)\s*$/.exec(ln))){var bm=mediaHtml('',m[1]);if(bm&&opt&&opt.nomedia){flush();close();i++;continue}if(bm){flush();close();o+='<figure class="fig" data-ln="'+i+'">'+bm+'</figure>';i++;continue}}
    if((m=/^\s*!\[([^\]]*)\]\(([^)\s]+)((?:\s+(?:=\d{1,3}%|left|right|center))*)\)\s*$/.exec(ln))){var im=mediaHtml(m[1],m[2]);if(im&&opt&&opt.nomedia){flush();close();i++;continue}if(im){flush();close();var tk=figOpt(m[3]),wp=tk.w,side=opt&&opt.edit&&(tk.al==='left'||tk.al==='right')&&wp&&wp<=80,
      fg='<figure class="fig'+(!side&&tk.al==='left'?' fl':!side&&tk.al==='right'?' fr':'')+'" data-ln="'+i+'"'+(wp?' style="width:'+wp+'%" data-w="'+wp+'"':'')+(tk.al?' data-al="'+tk.al+'"':'')+'>'+im+(m[1].trim()?'<figcaption>'+esc(m[1])+'</figcaption>':'')+'</figure>';
    if(side){var j=i+1;if(j<L.length&&!L[j].trim())j++;var ps=-1,pe=-1,tx=[];
      if(j<L.length&&L[j].trim()&&!BLKS.test(L[j])){ps=j;while(j<L.length&&L[j].trim()&&!BLKS.test(L[j])){tx.push(L[j]);pe=j;j++}}
      o+='<div class="sw '+(tk.al==='left'?'sl':'sr')+'" data-pl="'+ps+','+pe+'">'+fg+'<textarea class="swt" rows="3" placeholder="'+(tk.al==='left'?'ছবির ডান পাশে':'ছবির বাম পাশে')+' লিখুন…" aria-label="ছবির পাশের লেখা">'+esc(tx.join('\n'))+'</textarea></div>';i=ps>=0?pe+1:i+1;continue}
    o+=fg;i++;continue}}
    if((m=/^(#{1,3})\s+(.*)$/.exec(ln))){flush();close();var lv=m[1].length+1;o+='<h'+lv+'>'+inline(m[2])+'</h'+lv+'>';i++;continue}
    if(/^\s*(---|\*\*\*)\s*$/.test(ln)){flush();close();o+='<hr>';i++;continue}
    if((m=/^>\s?(.*)$/.exec(ln))){flush();close();o+='<blockquote>'+inline(m[1])+'</blockquote>';i++;continue}
    if((m=/^(\s*)[-*•]\s+(.*)$/.exec(ln))){flush();if(list!=='ul'){close();o+='<ul>';list='ul'}
      var tx=m[2],ck='',ind=Math.min(3,Math.floor(m[1].length/2));
      if(/^\[( |x|X)\]\s/.test(tx)){ck=/^\[ \]/.test(tx)?'<span class="ck">☐</span> ':'<span class="ck on">☑</span> ';tx=tx.slice(4)}
      o+='<li'+(ck?' class="td"':'')+(ind?' style="margin-left:'+ind*1.2+'em"':'')+'>'+ck+inline(tx)+'</li>';i++;continue}
    if((m=/^(\s*)[0-9০-৯]+[.)]\s+(.*)$/.exec(ln))){flush();if(list!=='ol'){close();o+='<ol>';list='ol'}var ind2=Math.min(3,Math.floor(m[1].length/2));o+='<li'+(ind2?' style="margin-left:'+ind2*1.2+'em"':'')+'>'+inline(m[2])+'</li>';i++;continue}
    close();para.push(ln);i++}
  flush();close();return o}

/* ═════════ HTML → মার্কডাউন (স্মার্ট পেস্ট) ═════════ */
var SKIP={script:1,style:1,meta:1,link:1,button:1,svg:1,noscript:1,head:1,title:1,template:1,select:1,textarea:1};
var BLK=/^(p|div|section|article|main|header|footer|aside|nav|h[1-6]|ul|ol|li|table|pre|blockquote|hr|figure|figcaption|details|summary|dl|dt|dd|form|body|html)$/;
function conv(root){var flag=false;
  function wrap(x,m){var r=/^(\s*)([\s\S]*?)(\s*)$/.exec(x);return r[2]?r[1]+m+r[2]+m+r[3]:x}
  function src(im){var s=im.getAttribute('src')||'';
    if(/^data:image\//.test(s)){var b=dataToBlob(s);if(!b)return '';return 'img:'+saveImage(b)}
    if(/^https?:\/\//.test(s))return s;return ''}
  function imgMd(im){var s=src(im);if(!s)return '';flag=true;return '!['+(im.getAttribute('alt')||'').replace(/[\[\]\n]/g,' ').trim()+']('+s+')'}
  function inl(n){var s='';for(var c=n.firstChild;c;c=c.nextSibling)s+=node(c);return s}
  function node(c){
    if(c.nodeType===3)return c.nodeValue.replace(/\s+/g,' ');
    if(c.nodeType!==1)return '';var t=c.tagName.toLowerCase();if(SKIP[t])return '';
    var st=(c.getAttribute('style')||'').toLowerCase(),x;
    switch(t){
      case 'strong':case 'b':x=inl(c);flag=true;return wrap(x,'**');
      case 'em':case 'i':x=inl(c);flag=true;return wrap(x,'*');
      case 'u':x=inl(c);flag=true;return wrap(x,'__');
      case 's':case 'del':case 'strike':x=inl(c);flag=true;return wrap(x,'~~');
      case 'code':flag=true;return c.textContent?'`'+c.textContent.replace(/`/g,"'")+'`':'';
      case 'a':x=inl(c);var h=c.getAttribute('href')||'';if(/^https?:\/\//.test(h)&&x.trim()){flag=true;return x.trim()===h?h:'['+x.trim().replace(/[\[\]]/g,'')+']('+h+')'}return x;
      case 'br':return '\n';
      case 'img':return imgMd(c);
      case 'p':case 'div':case 'li':case 'span':case 'font':default:
        x=inl(c);
        if(t==='span'||t==='font'){
          if(/font-weight:\s*(bold|[6-9]00)/.test(st)){flag=true;x=wrap(x,'**')}
          if(/font-style:\s*italic/.test(st)){flag=true;x=wrap(x,'*')}
          if(/text-decoration[^;]*line-through/.test(st)){flag=true;x=wrap(x,'~~')}}
        return BLK.test(t)?x+' ':x}}
  function cellTxt(c){return inl(c).replace(/\s*\n\s*/g,' ').replace(/\s+/g,' ').trim().replace(/\|/g,'\\|')}
  function tableMd(tb){flag=true;var rs=[].slice.call(tb.querySelectorAll('tr')).filter(function(r){return r.closest('table')===tb}),rows=[],al=[],hdrAl=null;
    rs.forEach(function(r,ri){var row=[];[].forEach.call(r.children,function(c){if(!/^(td|th)$/i.test(c.tagName))return;
      var span=Math.max(1,Math.min(20,parseInt(c.getAttribute('colspan')||'1',10)||1)),tx=cellTxt(c);row.push(tx);for(var k=1;k<span;k++)row.push('');
      if(ri===0||!hdrAl){var a=(c.getAttribute('align')||(/text-align:\s*(center|right)/.exec((c.getAttribute('style')||'').toLowerCase())||[])[1]||'');for(var q=0;q<span;q++)al.push(a)}});
      if(ri===0)hdrAl=al;if(row.length)rows.push(row)});
    if(!rows.length)return '';var nc=0;rows.forEach(function(r){if(r.length>nc)nc=r.length});
    function pad(r){var a=r.slice();while(a.length<nc)a.push('');return '| '+a.join(' | ')+' |'}
    var sep='|'+Array.apply(null,Array(nc)).map(function(_,i){var a=al[i];return a==='center'?' :-: ':a==='right'?' --: ':' --- '}).join('|')+'|';
    return [pad(rows[0]),sep].concat(rows.slice(1).map(pad)).join('\n')}
  function listMd(ul,depth){var ord=ul.tagName.toLowerCase()==='ol',n=0,L=[];
    [].forEach.call(ul.children,function(li){if(li.tagName.toLowerCase()!=='li')return;n++;
      var own='',subs=[];for(var c=li.firstChild;c;c=c.nextSibling){if(c.nodeType===1&&/^(ul|ol)$/i.test(c.tagName))subs.push(c);else own+=node(c)}
      var tx=own.replace(/\s*\n\s*/g,' ').replace(/\s+/g,' ').trim(),box=li.querySelector(':scope>input[type=checkbox],:scope>p>input[type=checkbox]');
      if(box)tx=(box.checked?'[x] ':'[ ] ')+tx;
      if(tx||!subs.length)L.push(new Array(depth*2+1).join(' ')+(ord?n+'. ':'- ')+tx);
      subs.forEach(function(s){L.push(listMd(s,depth+1))})});
    return L.join('\n')}
  function blocks(par,out){var buf='';
    function flush(){var t=buf.replace(/[ \t]*\n[ \t]*/g,'\n').trim();if(t)out.push(t);buf=''}
    for(var c=par.firstChild;c;c=c.nextSibling){
      if(c.nodeType===3){buf+=c.nodeValue.replace(/\s+/g,' ');continue}
      if(c.nodeType!==1)continue;var t=c.tagName.toLowerCase();if(SKIP[t])continue;
      if(/^h[1-6]$/.test(t)){flush();var tx=inl(c).replace(/\s+/g,' ').trim().replace(/^\*\*(.*)\*\*$/,'$1');if(tx){flag=true;out.push(new Array(Math.min(3,+t[1])+1).join('#')+' '+tx)}}
      else if(t==='ul'||t==='ol'){flush();flag=true;var lm=listMd(c,0);if(lm)out.push(lm)}
      else if(t==='table'){flush();var tm=tableMd(c);if(tm)out.push(tm)}
      else if(t==='pre'){flush();flag=true;var cd=c.querySelector('code'),lg=((cd&&cd.className)||'').match(/language-([\w-]+)/);out.push('```'+(lg?lg[1]:'')+'\n'+c.textContent.replace(/\n+$/,'')+'\n```')}
      else if(t==='blockquote'){flush();flag=true;var sub=[];blocks(c,sub);var q=sub.join('\n\n').split('\n').map(function(l){return '> '+l}).join('\n');out.push(q)}
      else if(t==='hr'){flush();flag=true;out.push('---')}
      else if(t==='img'){flush();var im=imgMd(c);if(im)out.push(im)}
      else if(t==='iframe'){flush();var fs=c.getAttribute('src')||'';var yy=/youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})/.exec(fs);if(yy){flag=true;out.push('https://youtu.be/'+yy[1])}else if(/player\.vimeo\.com\/video\/(\d+)/.test(fs)){flag=true;out.push('https://vimeo.com/'+/video\/(\d+)/.exec(fs)[1])}}
      else if(t==='video'){flush();var vs=c.getAttribute('src')||(c.querySelector('source')||{getAttribute:function(){return ''}}).getAttribute('src')||'';if(/^https?:\/\//.test(vs)){flag=true;out.push(vs)}}
      else if(t==='figure'){flush();blocks(c,out)}
      else if(t==='p'||t==='li'||t==='dt'||t==='dd'||t==='summary'||t==='figcaption'){flush();var px=inl(c).replace(/[ \t]*\n[ \t]*/g,'\n').trim();if(px)out.push(px)}
      else if(BLK.test(t)||hasBlk(c)){flush();blocks(c,out)}
      else buf+=node(c)}
    flush()}
  function hasBlk(n){for(var c=n.firstChild;c;c=c.nextSibling){if(c.nodeType===1){if(BLK.test(c.tagName.toLowerCase())||/^(img|pre)$/i.test(c.tagName)||hasBlk(c))return true}}return false}
  var out=[];blocks(root,out);return{md:out.join('\n\n').replace(/\n{3,}/g,'\n\n').trim(),rich:flag}}
function htmlToMd(h){try{var d=new DOMParser().parseFromString(h,'text/html');return conv(d.body)}catch(e){return null}}
function tsvToMd(t){var L=t.replace(/\r/g,'').replace(/\n+$/,'').split('\n');if(L.length<2||!L.every(function(l){return l.indexOf('\t')>-1}))return null;
  var rows=L.map(function(l){return l.split('\t').map(function(c){return c.trim().replace(/\|/g,'\\|')})}),nc=0;rows.forEach(function(r){if(r.length>nc)nc=r.length});
  function pad(r){var a=r.slice();while(a.length<nc)a.push('');return '| '+a.join(' | ')+' |'}
  return [pad(rows[0]),'|'+new Array(nc+1).join(' --- |')].concat(rows.slice(1).map(pad)).join('\n')}

/* ═════════ টেক্সটএরিয়ায় বসানো ═════════ */
function ins(ta,a,b,text,sa,sb){ta.focus();ta.setSelectionRange(a,b);var ok=false;
  try{ok=document.execCommand('insertText',false,text)}catch(e){}
  if(!ok||ta.value.slice(a,a+text.length)!==text){ta.value=ta.value.slice(0,a)+text+ta.value.slice(b);ta.dispatchEvent(new Event('input',{bubbles:true}))}
  if(sa==null){sa=sb=a+text.length}if(sb==null)sb=sa;ta.setSelectionRange(sa,sb)}
function putBlock(ta,a,b,md){var v=ta.value,pre=v.slice(0,a),post=v.slice(b),
  lead=a===0?'':(/\n\n$/.test(pre)?'':(/\n$/.test(pre)?'\n':'\n\n')),trail=post===''?'\n':(/^\n\n/.test(post)?'':(/^\n/.test(post)?'\n':'\n\n'));
  ins(ta,a,b,lead+md+trail)}
function prefixLines(ta,pf){var v=ta.value,a=ta.selectionStart,b=ta.selectionEnd,ls=v.lastIndexOf('\n',a-1)+1,le=v.indexOf('\n',b);if(le<0)le=v.length;
  var seg=v.slice(ls,le),lines=seg.split('\n'),re=new RegExp('^\\s*'+pf.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')),all=lines.every(function(l){return re.test(l)||!l.trim()});
  var n=lines.map(function(l,i){if(!l.trim()&&lines.length>1)return l;
    if(all)return l.replace(re,'');
    return pf.replace(/^1\. $/,(i+1)+'. ')+l.replace(/^(#{1,3}\s+|[-*•]\s+|[0-9০-৯]+[.)]\s+|>\s?)/,'')}).join('\n');
  ins(ta,ls,le,n,ls,ls+n.length)}
function wrapSel(ta,w,ph){var v=ta.value,a=ta.selectionStart,b=ta.selectionEnd,sel=v.slice(a,b);
  if(sel.length>w.length*2&&sel.slice(0,w.length)===w&&sel.slice(-w.length)===w){var u=sel.slice(w.length,-w.length);ins(ta,a,b,u,a,a+u.length);return}
  if(a>=w.length&&v.slice(a-w.length,a)===w&&v.slice(b,b+w.length)===w&&sel){ins(ta,a-w.length,b+w.length,sel,a-w.length,a-w.length+sel.length);return}
  var inner=sel||ph;ins(ta,a,b,w+inner+w,a+w.length,a+w.length+inner.length)}
function inRange(v,pos,re){re.lastIndex=0;var m;while((m=re.exec(v))){if(pos>=m.index&&pos<=m.index+m[0].length)return m;if(m.index+m[0].length>pos)break}return null}
function findTable(v,pos){var ls=v.split('\n'),off=0,idx=-1,i;
  for(i=0;i<ls.length;i++){if(pos<=off+ls[i].length){idx=i;break}off+=ls[i].length+1}
  if(idx<0||ls[idx].indexOf('|')<0)return null;var s=idx,e=idx;
  while(s>0&&ls[s-1].trim()&&ls[s-1].indexOf('|')>-1)s--;while(e<ls.length-1&&ls[e+1].trim()&&ls[e+1].indexOf('|')>-1)e++;
  if(s+1>e||!SEP.test(ls[s+1]))return null;
  var st=0;for(i=0;i<s;i++)st+=ls[i].length+1;var en=st;for(i=s;i<=e;i++)en+=ls[i].length+(i<e?1:0);
  return{a:st,b:en,lines:ls.slice(s,e+1)}}

/* ═════════ নিচের শিট (রং / ছবি / টেবিল / চার্ট / লিংক) ═════════ */
var CTX=null,TB=null,CH=null,swallow=0;
var TXT=['#dc2626','#ea580c','#d97706','#16a34a','#0d9488','#2563eb','#4f46e5','#9333ea','#db2777','#64748b','#0f1730'];
var HLC=['#fef08a','#bbf7d0','#bfdbfe','#fbcfe8','#fed7aa','#e9d5ff','#e2e8f0'];
function sheet(){var s=$('rcs');if(s)return s;s=document.createElement('div');s.id='rcs';s.className='rcs';s.hidden=true;
  s.innerHTML='<div class="rcbk" data-rc="x"></div><div class="rcp" role="dialog" aria-modal="true" aria-labelledby="rcT"><div class="rcg"></div><div class="rch"><b id="rcT"></b><button type="button" class="rcx" data-rc="x" aria-label="বন্ধ করুন">✕</button></div><div class="rcb" id="rcB"></div><div class="rcf" id="rcF"></div></div>';
  document.body.appendChild(s);
  s.addEventListener('click',onSheetClick);s.addEventListener('input',onSheetInput);s.addEventListener('paste',onSheetPaste);
  s.addEventListener('change',function(e){var t=e.target;if(t.id==='rcFile'||t.id==='rcCam')takeFiles(t.files);if(t.id==='rcVid')takeVideo(t.files[0]);if(t.id==='rcCT'){CH.type=t.value;chartBody()}});return s}
function open(title,body,foot){var s=sheet();$('rcT').textContent=title;$('rcB').innerHTML=body;$('rcF').innerHTML=foot||'';s.hidden=false;
  try{history.pushState({rc:1},'')}catch(e){}}
function close(pop){var s=$('rcs');if(!s||s.hidden)return;s.hidden=true;$('rcB').innerHTML='';
  if(!pop&&history.state&&history.state.rc){swallow=1;try{history.back()}catch(e){swallow=0}}
  var c=CTX;CTX=null;if(c&&c.ta){try{c.ta.focus()}catch(e){}}}
function back(){var s=$('rcs');if(swallow){swallow=0;return true}if(s&&!s.hidden){close(true);return true}return false}
function esc2(){var s=$('rcs');if(s&&!s.hidden){close();return true}var l=$('rcLb');if(l&&!l.hidden){l.hidden=true;return true}return false}
function cap(ta){return{ta:ta,a:ta.selectionStart,b:ta.selectionEnd}}

/* রং */
function openColor(ta,kind){CTX=cap(ta);CTX.kind=kind;var pal=kind==='mark'?HLC:TXT,h='<div class="rcsw">';
  pal.forEach(function(c){h+='<button type="button" class="sw" data-rc="clr" data-v="'+c+'" style="background:'+c+'" aria-label="'+c+'"></button>'});
  h+='<button type="button" class="sw none" data-rc="clr" data-v="" aria-label="রং মুছুন">✕</button></div>'+
   '<label class="rccu"><span>নিজের পছন্দের রং</span><input type="color" id="rcCol" value="'+(kind==='mark'?'#fef08a':'#2563eb')+'"></label>'+
   '<p class="rcnt">'+(kind==='mark'?'লেখা সিলেক্ট করে হাইলাইট রং বেছে নিন।':'লেখা সিলেক্ট করে রং বেছে নিন। সিলেক্ট না করলে নমুনা লেখা বসবে।')+'</p>';
  open(kind==='mark'?'হাইলাইট':'লেখার রং',h,'<button type="button" class="rcpri" data-rc="clr" data-v="custom">এই রংটি দিন</button>')}
function applyColor(hex){var c=CTX,ta=c.ta,v=ta.value,a=c.a,b=c.b,sel=v.slice(a,b),kind=c.kind,eq=kind==='mark'?'=':'';
  var re=/^\{\{=?(#[0-9a-fA-F]{3,8})\|([\s\S]*)\}\}$/;
  var m=re.exec(sel);if(m)sel=m[2];
  if(!sel){if(!hex)return;sel=kind==='mark'?'হাইলাইট করা লেখা':'রঙিন লেখা'}
  var out=hex?sel.split('\n').map(function(l){return l.trim()?'{{'+eq+hex+'|'+l.replace(/[{}]/g,'')+'}}':l}).join('\n'):sel;
  close();ins(ta,a,b,out,a,a+out.length)}

/* লিংক */
function openLink(ta){CTX=cap(ta);var sel=ta.value.slice(CTX.a,CTX.b),isU=/^https?:\/\//.test(sel);
  open('লিংক যোগ করুন','<label class="rcl">লেখা<input id="rcLt" placeholder="যে লেখায় লিংক হবে" value="'+(isU?'':esc(sel))+'"></label><label class="rcl">ঠিকানা (URL)<input id="rcLu" inputmode="url" placeholder="https://…" value="'+(isU?esc(sel):'')+'"></label>',
    '<button type="button" class="rcpri" data-rc="link">লিংক বসান</button>')}
function applyLink(){var u=$('rcLu').value.trim(),t=$('rcLt').value.trim();if(!/^https?:\/\//i.test(u)){if(u&&/^[\w.-]+\.\w{2,}/.test(u))u='https://'+u;else{toast('সঠিক লিংক দিন (https://…)');return}}
  var c=CTX,md='['+(t||u).replace(/[\[\]]/g,'')+']('+u+')';close();ins(c.ta,c.a,c.b,md)}

/* ছবি */
function openImage(ta){CTX=cap(ta);
  open('ছবি / ভিডিও যোগ করুন','<div class="rcim"><label class="rcbig"><input type="file" id="rcFile" accept="image/*" multiple hidden><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5-5 4 4 3-3 4 4"/></svg><b>গ্যালারি / ফাইল থেকে</b><small>একসাথে একাধিক ছবি বাছা যায়</small></label>'+
    '<label class="rcbig"><input type="file" id="rcCam" accept="image/*" capture="environment" hidden><svg viewBox="0 0 24 24"><path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 011 1v9a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z"/><circle cx="12" cy="13" r="3.6"/></svg><b>ক্যামেরা</b><small>এখনই ছবি তুলুন</small></label>'+
    '<label class="rcbig wide"><input type="file" id="rcVid" accept="video/*" hidden><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/></svg><b>ভিডিও ফাইল</b><small>ফোনের ভেতরেই রাখা হয় (ব্যাকআপ ফাইলে যায় না)</small></label></div>'+
    '<label class="rcl">ছবির নিচের লেখা (ঐচ্ছিক)<input id="rcCap" placeholder="যেমন: চিত্র ১ – বছরওয়ারি বিক্রি"></label>'+
    '<label class="rcl">অথবা ছবি/ভিডিওর লিংক<div class="rcrow"><input id="rcUrl" inputmode="url" placeholder="ছবির লিংক, ইউটিউব, mp4 …"><button type="button" class="rcsec" data-rc="imgurl">যোগ</button></div></label>'+
    '<p class="rcnt">লিংক দিলে ছবি বা ভিডিও সরাসরি লেখার মাঝে দেখা যাবে। ছবি ফোনে ছোট করে রাখা হয় ও ব্যাকআপে থাকে।</p>')}
function takeFiles(fs){fs=[].slice.call(fs||[]).filter(function(f){return/^image\//.test(f.type)});if(!fs.length)return;
  var c=CTX,cap=($('rcCap')&&$('rcCap').value||'').replace(/[\[\]\n]/g,' ').trim();
  var md=fs.map(function(f){return '!['+cap+'](img:'+saveImage(f)+')'}).join('\n\n');close();putBlock(c.ta,c.a,c.b,md);toast('✓ '+bn(fs.length)+' টি ছবি যোগ হয়েছে')}
function addImageUrl(){var u=$('rcUrl').value.trim();if(!/^https?:\/\/\S+$/.test(u)){toast('সঠিক লিংক দিন (https://…)');return}
  var c=CTX,cap=($('rcCap').value||'').replace(/[\[\]\n]/g,' ').trim();close();putBlock(c.ta,c.a,c.b,mediaHtml('',u)?(cap?'!['+cap+']('+u+')':u):'!['+cap+']('+u+')')}
function takeVideo(f){if(!f||!/^video\//.test(f.type))return;if(f.size>400*1048576){toast('ভিডিওটি ৪০০ এমবির বেশি — ছোট ভিডিও দিন');return}
  var c=CTX,cap=($('rcCap')&&$('rcCap').value||'').replace(/[\[\]\n]/g,' ').trim();close();putBlock(c.ta,c.a,c.b,'!['+cap+'](vid:'+saveVideo(f)+')');toast('✓ ভিডিও যোগ হয়েছে')}

/* টেবিল */
function openTable(ta){CTX=cap(ta);var f=findTable(ta.value,CTX.a);TB={rows:[['শিরোনাম ১','শিরোনাম ২','শিরোনাম ৩'],['','',''],['','',''],['','','']],al:[],rng:null};
  if(f){TB.rng=[f.a,f.b];TB.rows=[splitRow(f.lines[0])].concat(f.lines.slice(2).map(splitRow));
    var nc=TB.rows[0].length;TB.rows=TB.rows.map(function(r){r=r.slice(0,nc);while(r.length<nc)r.push('');return r});
    TB.al=splitRow(f.lines[1]).map(function(c){return/^:-+:$/.test(c)?'center':/-:$/.test(c)?'right':''})}
  open(f?'টেবিল সম্পাদনা':'টেবিল বানান','<div id="rcTg"></div><div class="rctl"><button type="button" class="rcsec" data-rc="tr+">＋ সারি</button><button type="button" class="rcsec" data-rc="tc+">＋ কলাম</button><button type="button" class="rcsec" data-rc="tr-">− সারি</button><button type="button" class="rcsec" data-rc="tc-">− কলাম</button></div><p class="rcnt">Excel/Google Sheets থেকে কপি করে যেকোনো ঘরে পেস্ট করলে পুরো টেবিল বসে যাবে।</p>',
    '<button type="button" class="rcpri" data-rc="tbl">'+(f?'পরিবর্তন সংরক্ষণ':'টেবিল বসান')+'</button>');tblGrid()}
function tblGrid(){var h='<div class="rctw"><table class="rctb">';
  TB.rows.forEach(function(r,ri){h+='<tr>';r.forEach(function(c,ci){h+='<td><input data-tr="'+ri+'" data-tc="'+ci+'" class="'+(ri===0?'th':'')+'" value="'+esc(c)+'" placeholder="'+(ri===0?'শিরোনাম':'')+'"></td>'});h+='</tr>'});
  $('rcTg').innerHTML=h+'</table></div>'}
function tblMd(){var nc=TB.rows[0].length;function row(r){return '| '+r.map(function(c){return String(c).replace(/\n/g,' ').replace(/\|/g,'\\|').trim()}).join(' | ')+' |'}
  var sep='|'+TB.rows[0].map(function(_,i){var a=TB.al[i];return a==='center'?' :-: ':a==='right'?' --: ':' --- '}).join('|')+'|';
  return [row(TB.rows[0]),sep].concat(TB.rows.slice(1).map(row)).join('\n')}
function applyTable(){var c=CTX,md=tblMd(),a=c.a,b=c.b;if(TB.rng){a=TB.rng[0];b=TB.rng[1]}close();putBlock(c.ta,a,b,md)}
function onSheetPaste(e){var t=e.target;if(!t||t.getAttribute('data-tr')==null)return;
  var tx=(e.clipboardData||window.clipboardData).getData('text');if(!tx||(tx.indexOf('\t')<0&&tx.indexOf('\n')<0))return;
  e.preventDefault();var r0=+t.getAttribute('data-tr'),c0=+t.getAttribute('data-tc'),L=tx.replace(/\r/g,'').replace(/\n+$/,'').split('\n');
  L.forEach(function(l,i){l.split('\t').forEach(function(v,j){var r=r0+i,c=c0+j;
    while(TB.rows.length<=r)TB.rows.push(TB.rows[0].map(function(){return ''}));
    while(TB.rows[0].length<=c)TB.rows.forEach(function(x){x.push('')});TB.rows[r][c]=v.trim()})});tblGrid()}

/* চার্ট */
var CT=[['donut','ডোনাট'],['pie','পাই'],['bar','বার'],['hbar','আড়াআড়ি'],['line','লাইন']];
function openChart(ta){CTX=cap(ta);var m=inRange(ta.value,CTX.a,/```chart[^\n]*\n[\s\S]*?(?:\n```|$)/g);
  CH=m?parseChart(m[0].replace(/^```chart[^\n]*\n/,'').replace(/\n?```$/,'')):{type:'donut',title:'',unit:'',series:['মান'],rows:[{l:'খাবার',v:[40]},{l:'যাতায়াত',v:[25]},{l:'বিল',v:[20]},{l:'অন্যান্য',v:[15]}]};
  CH.rng=m?[m.index,m.index+m[0].length]:null;if(CH.series.length<1)CH.series=['মান'];
  var h='<div class="rcty" role="tablist">';CT.forEach(function(t){h+='<button type="button" role="tab" class="rcc" data-rc="ctype" data-v="'+t[0]+'">'+t[1]+'</button>'});
  h+='</div><div class="rcrow2"><label class="rcl">চার্টের শিরোনাম<input id="rcCt" placeholder="যেমন: মাসিক খরচ" value="'+esc(CH.title)+'"></label><label class="rcl sm">একক<input id="rcCu" placeholder="৳, কেজি, %" value="'+esc(CH.unit)+'"></label></div>'+
    '<div id="rcCd"></div><div class="rctl"><button type="button" class="rcsec" data-rc="cr+">＋ সারি</button><button type="button" class="rcsec" data-rc="cr-">− সারি</button><button type="button" class="rcsec" data-rc="cs+" id="rcAddS">＋ সিরিজ</button></div><div class="rcpvw" id="rcPv"></div>';
  open(m?'চার্ট সম্পাদনা':'চার্ট বানান',h,'<button type="button" class="rcpri" data-rc="chart">'+(m?'পরিবর্তন সংরক্ষণ':'চার্ট বসান')+'</button>');chartBody()}
function chartBody(){var multi=CH.type!=='donut'&&CH.type!=='pie',ns=multi?CH.series.length:1,h='<div class="rctw"><table class="rctb rcct"><tr><td class="hd">নাম</td>';
  for(var k=0;k<ns;k++)h+='<td>'+(ns>1||multi&&k>0?'<input class="th" data-cs="'+k+'" value="'+esc(CH.series[k]||'')+'" placeholder="সিরিজ">':'<span class="hd">মান</span>')+'</td>';
  h+='</tr>';CH.rows.forEach(function(r,i){h+='<tr><td><input data-cl="'+i+'" value="'+esc(r.l)+'" placeholder="নাম"></td>';
    for(var k=0;k<ns;k++)h+='<td><input data-cv="'+i+'" data-ck="'+k+'" inputmode="decimal" value="'+(r.v[k]==null?'':r.v[k])+'" placeholder="০"></td>';h+='</tr>'});
  $('rcCd').innerHTML=h+'</table></div>';
  [].forEach.call(document.querySelectorAll('.rcty .rcc'),function(b){b.classList.toggle('on',b.getAttribute('data-v')===CH.type)});
  var ad=$('rcAddS');if(ad)ad.hidden=!multi||ns>=3;chartPrev()}
function chartObj(){var o={type:CH.type,title:CH.title,unit:CH.unit,series:CH.series.slice(),rows:CH.rows.map(function(r){return{l:r.l,v:r.v.slice()}})};
  var ns=(o.type==='donut'||o.type==='pie')?1:Math.max(1,o.series.length);o.series=o.series.slice(0,ns);o.rows.forEach(function(r){while(r.v.length<ns)r.v.push(0);r.v.length=ns});
  o.rows=o.rows.filter(function(r){return r.l||r.v.some(function(v){return v})});return o}
function chartPrev(){var pv=$('rcPv');if(pv)pv.innerHTML=chartHtml(chartObj())}
function applyChart(){var o=chartObj();if(!o.rows.length){toast('অন্তত একটি সারি দিন');return}
  o.series=o.series.map(function(s,i){return s||'সিরিজ '+bn(i+1)});
  var c=CTX,a=c.a,b=c.b;if(CH.rng){a=CH.rng[0];b=CH.rng[1]}close();putBlock(c.ta,a,b,chartMd(o))}
function onSheetInput(e){var t=e.target,d=t.dataset||{};
  if(d.tr!=null){TB.rows[+d.tr][+d.tc]=t.value;return}
  if(t.id==='rcCt'){CH.title=t.value;chartPrev();return}if(t.id==='rcCu'){CH.unit=t.value;chartPrev();return}
  if(d.cl!=null){CH.rows[+d.cl].l=t.value;chartPrev();return}
  if(d.cv!=null){CH.rows[+d.cv].v[+d.ck]=num(t.value);chartPrev();return}
  if(d.cs!=null){CH.series[+d.cs]=t.value;chartPrev();return}}
function onSheetClick(e){var t=e.target.closest('[data-rc]');if(!t)return;var a=t.getAttribute('data-rc');
  if(a==='x'){close();return}
  if(a==='clr'){var v=t.getAttribute('data-v');if(v==='custom')v=$('rcCol').value;applyColor(v);return}
  if(a==='link'){applyLink();return}if(a==='imgurl'){addImageUrl();return}
  if(a==='tbl'){applyTable();return}if(a==='chart'){applyChart();return}
  if(a==='tr+'){TB.rows.push(TB.rows[0].map(function(){return ''}));tblGrid()}
  else if(a==='tr-'){if(TB.rows.length>2)TB.rows.pop();tblGrid()}
  else if(a==='tc+'){if(TB.rows[0].length<12){TB.rows.forEach(function(r,i){r.push(i?'':'শিরোনাম')});tblGrid()}}
  else if(a==='tc-'){if(TB.rows[0].length>1){TB.rows.forEach(function(r){r.pop()});tblGrid()}}
  else if(a==='ctype'){CH.type=t.getAttribute('data-v');if((CH.type==='donut'||CH.type==='pie'))CH.series=[CH.series[0]||'মান'];chartBody()}
  else if(a==='cr+'){CH.rows.push({l:'',v:CH.series.map(function(){return 0})});chartBody()}
  else if(a==='cr-'){if(CH.rows.length>1)CH.rows.pop();chartBody()}
  else if(a==='cs+'){if(CH.series.length<3){CH.series.push('সিরিজ '+bn(CH.series.length+1));CH.rows.forEach(function(r){r.v.push(0)});chartBody()}}}

/* ═════════ টুলবার ═════════ */
var SV={
  img:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5-5 4 4 3-3 4 4"/></svg>',
  table:'<svg viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M3.5 15h17M9.5 4.5v15"/></svg>',
  chart:'<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 109 9h-9z"/><path d="M15.5 2.6A9 9 0 0121.4 8.5h-5.9z"/></svg>',
  link:'<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3A4 4 0 0011 18.7l1-1"/></svg>',
  eye:'<svg viewBox="0 0 24 24"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>'};
var BTNS=[['undo','↶','পূর্বাবস্থায় ফিরুন'],['redo','↷','আবার করুন'],0,
  ['b','<b>B</b>','মোটা'],['i','<i>I</i>','বাঁকা'],['u','<u>U</u>','নিচে দাগ'],['s','<s>S</s>','মাঝে দাগ'],0,
  ['color','<span class="rca">A</span>','লেখার রং'],['mark','<span class="rcm">অ</span>','হাইলাইট'],0,
  ['h','H1','বড় শিরোনাম'],['h2','H2','ছোট শিরোনাম'],['ul','•','বুলেট তালিকা'],['ol','১.','নম্বর তালিকা'],['todo','☑','করণীয় তালিকা'],['q','❝','উদ্ধৃতি'],0,
  ['img',SV.img,'ছবি/ভিডিও'],['table',SV.table,'টেবিল'],['chart',SV.chart,'চার্ট'],['link',SV.link,'লিংক'],['code','&lt;/&gt;','কোড'],['hr','―','বিভাজক'],0,
  ['fsm','A<small>−</small>','লেখা ছোট করুন'],['fsp','A<small>+</small>','লেখা বড় করুন'],['prev',SV.eye+'<span class="rcl2">প্রিভিউ</span>','লাইভ প্রিভিউ চালু/বন্ধ']];
function toolbarHtml(){return BTNS.map(function(b){if(!b)return '<i class="rcsp" aria-hidden="true"></i>';
  var wide=b[0]==='prev'||b[0]==='img'||b[0]==='table'||b[0]==='chart';
  return '<button type="button" data-fmt="'+b[0]+'" class="'+(wide?'ic':'')+(b[0]==='prev'?' rcprev':'')+'" aria-label="'+b[2]+'" title="'+b[2]+'">'+b[1]+'</button>'}).join('')}

/* লাইভ প্রিভিউ: লিখতে লিখতেই নিচে ছবি/ভিডিও/টেবিল/চার্ট ফ্রেমে দেখা যায় */
var PREF='off',FS=0;
try{FS=+localStorage.getItem('shikhon-fs')||0}catch(e){}
function setFs(v){FS=v;if(v)document.documentElement.style.setProperty('--rcfs',v+'px');else document.documentElement.style.removeProperty('--rcfs')}
setFs(FS);
/* ═════ এডিটরের ভেতরেই ছবি/ভিডিও: লেখা ও মিডিয়া খণ্ড খণ্ড করে সাজানো ═════ */
function mLine(l){var m=/^\s*(https?:\/\/[^\s<>"']+)\s*$/.exec(l);if(m&&mediaHtml('',m[1]))return{url:m[1],alt:'',o:{w:0,al:''}};
  m=/^\s*!\[([^\]]*)\]\(([^)\s]+)((?:\s+(?:=\d{1,3}%|left|right|center))*)\)\s*$/.exec(l);if(m&&mediaHtml(m[1],m[2]))return{url:m[2],alt:m[1],o:figOpt(m[3])};return null}
function hasMedia(v){var L=String(v).split('\n');for(var i=0;i<L.length;i++)if(mLine(L[i]))return true;return false}
function segsOf(v){var L=String(v).replace(/\r/g,'').split('\n'),S=[],run=[];
  function fl(){while(run.length&&!run[0].trim())run.shift();while(run.length&&!run[run.length-1].trim())run.pop();S.push({t:'x',v:run.join('\n')});run=[]}
  L.forEach(function(l){var m=mLine(l);if(m){fl();S.push({t:'m',line:l,m:m})}else run.push(l)});fl();return S}
function mediaLines(v){var r=[];String(v).split('\n').forEach(function(l,i){if(mLine(l))r.push(i)});return r}
function boxOf(ta){var id=ta.id+'Bx',b=$(id);if(b)return b;b=document.createElement('div');b.id=id;b.className='rcbx';b.hidden=true;ta.parentNode.insertBefore(b,ta);
  b.addEventListener('click',function(e){if(e.target===b){var t=b.querySelectorAll('textarea.sgt');if(t.length)t[t.length-1].focus()}});return b}
function boxOn(ta){var b=$(ta.id+'Bx');return !!(b&&!b.hidden)}
function edOf(el){var c=el.closest('.rclive,.rcbx');return c?$(c.id.replace(/(Pv|Bx)$/,'')):null}
function lnOf(f,ta){if(f.hasAttribute('data-mi')){var r=mediaLines(ta.value);var v=r[+f.getAttribute('data-mi')];return v==null?-1:v}return+f.getAttribute('data-ln')}
function fit(t){t.style.height='auto';t.style.height=Math.max(t.scrollHeight+2,t.classList.contains('swt')?96:46)+'px'}
function figBox(m,mi){var o=m.o,w=o.w,al=o.al;
  return '<figure class="fig" data-mi="'+mi+'"'+(w?' style="width:'+w+'%" data-w="'+w+'"':'')+(al?' data-al="'+al+'"':'')+'>'+mediaHtml(m.alt,m.url)+(m.alt.trim()?'<figcaption>'+esc(m.alt)+'</figcaption>':'')+'</figure>'}
function renderBox(ta,opt){opt=opt||{};var b=boxOf(ta),S=segsOf(ta.value),h='',mi=0,i;
  for(i=0;i<S.length;i++){var sg=S[i];
    if(sg.t==='x'){h+='<textarea class="sgt" rows="1" placeholder="'+(i===0?'এখানে লিখুন…':'এখানে লিখুন… (ছবির আগে/পরে)')+'" aria-label="লেখা">'+esc(sg.v)+'</textarea>';continue}
    var al=sg.m.o.al,w=sg.m.o.w,side=(al==='left'||al==='right')&&w&&w<=80&&S[i+1]&&S[i+1].t==='x',fg=figBox(sg.m,mi++);
    if(side){h+='<div class="sw '+(al==='left'?'sl':'sr')+'">'+fg+'<textarea class="sgt swt" rows="3" placeholder="'+(al==='left'?'ছবির ডান পাশে':'ছবির বাম পাশে')+' লিখুন…" aria-label="ছবির পাশের লেখা">'+esc(S[i+1].v)+'</textarea></div>';i++}
    else h+=fg}
  b.innerHTML=h;ta.hidden=true;b.hidden=false;
  [].forEach.call(b.querySelectorAll('figure.fig'),function(f,k){var mm=null,c=0;S.forEach(function(x){if(x.t==='m'){if(c===k)mm=x;c++}});f._line=mm?mm.line:''});
  hydrate(b);[].forEach.call(b.querySelectorAll('textarea.sgt'),fit);
  if(opt.focusMi!=null){var f=b.querySelector('figure.fig[data-mi="'+opt.focusMi+'"]'),nx=f&&(f.closest('.sw')||f).nextElementSibling;
    if(f&&!f.closest('.sw')&&nx&&nx.tagName==='TEXTAREA'){nx.focus();nx.setSelectionRange(0,0)}else if(f&&f.closest('.sw')){var st=f.closest('.sw').querySelector('textarea');st.focus();st.setSelectionRange(0,0)}}
  paintPrev(ta,false)}
function composeBox(ta){var b=boxOf(ta),parts=[];
  [].forEach.call(b.children,function(c){
    var arr=c.classList.contains('sw')?[].slice.call(c.children):[c];
    arr.forEach(function(e){if(e.tagName==='TEXTAREA'){var v=e.value.replace(/\r/g,'').replace(/^(\s*\n)+/,'').replace(/\s+$/,'');if(v.trim())parts.push(v)}else if(e.tagName==='FIGURE'){if(e._line)parts.push(e._line)}})});
  var v=parts.join('\n\n');if(v!==ta.value){ta.value=v;ta.dispatchEvent(new Event('input',{bubbles:true}))}}
function leaveBox(ta,focus){var b=$(ta.id+'Bx');if(b){b.hidden=true;b.innerHTML=''}ta.hidden=false;if(focus){ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length)}try{window.__sk.artSize&&window.__sk.artSize()}catch(e){}}
function syncMode(ta,focus){if(hasMedia(ta.value)){if(!boxOn(ta)||focus==='rebuild')renderBox(ta)}else if(boxOn(ta))leaveBox(ta,focus)}
function segTarget(ta){var b=$(ta.id+'Bx');if(!b||b.hidden)return ta;var a=document.activeElement;if(a&&a.classList&&a.classList.contains('sgt')&&b.contains(a))return a;
  if(b._last&&document.body.contains(b._last))return b._last;var all=b.querySelectorAll('textarea.sgt');return all.length?all[all.length-1]:ta}
function pvOf(ta){var id=ta.id+'Pv',pv=$(id);if(pv)return pv;
  pv=document.createElement('div');pv.id=id;pv.className='dpg art rcpv rclive';pv.hidden=true;
  pv.innerHTML='<div class="rclh"><span>লাইভ প্রিভিউ — যেমন দেখাবে</span></div><div class="rcbody"></div>';ta.parentNode.insertBefore(pv,ta.nextSibling);return pv}
function patch(pv,h){if(SEL&&document.body.contains(SEL.f))SEL.ln=+SEL.f.getAttribute('data-ln');var body=pv.lastChild,tmp=document.createElement('div');tmp.innerHTML=h;var nw=[].slice.call(tmp.children),old=[].slice.call(body.children);
  nw.forEach(function(n,i){var k=n.outerHTML.replace(/ data-ln="\d+"/,''),o=old[i];
    if(o&&o.classList.contains('sw')&&o.contains(document.activeElement)&&n.classList.contains('sw')){o.setAttribute('data-pl',n.getAttribute('data-pl'));var f0=o.querySelector('figure'),f1=n.querySelector('figure');if(f0&&f1)f0.setAttribute('data-ln',f1.getAttribute('data-ln'));o._k=k;return}
    if(o&&o._k===k){if(n.getAttribute('data-ln')!=null)o.setAttribute('data-ln',n.getAttribute('data-ln'));var nf=n.querySelector('figure'),of=o.querySelector('figure');if(nf&&of)of.setAttribute('data-ln',nf.getAttribute('data-ln'));var pl=n.getAttribute('data-pl');if(pl!=null)o.setAttribute('data-pl',pl);return}
    n._k=k;if(o)body.replaceChild(n,o);else body.appendChild(n)});
  while(body.children.length>nw.length)body.removeChild(body.lastChild);
  hydrate(body);sizeSide(body);
  if(SEL&&!document.body.contains(SEL.f)){var nf=body.querySelector('figure.fig[data-ln="'+SEL.ln+'"]');if(nf){SEL.f=nf;nf.classList.add('sel');paintBar()}else hideBar()}}
var LT={};
function sizeSide(root){[].forEach.call(root.querySelectorAll('textarea.swt'),function(t){t.style.height='auto';t.style.height=Math.max(96,t.scrollHeight+2)+'px'})}
function sideEdit(t){var w=t.closest('.sw'),pv=t.closest('.rclive'),ta=$(pv.id.slice(0,-2)),fg=w.querySelector('figure'),ln=+fg.getAttribute('data-ln'),pl=(w.getAttribute('data-pl')||'-1,-1').split(',').map(Number),
  L=ta.value.split('\n'),tx=t.value.replace(/\r/g,'').replace(/\n{2,}/g,'\n').replace(/^\n+|\n+$/g,''),lines=tx?tx.split('\n'):[];
  if(pl[0]>=0){L.splice.apply(L,[pl[0],pl[1]-pl[0]+1].concat(lines));pl=lines.length?[pl[0],pl[0]+lines.length-1]:[-1,-1];}
  else if(lines.length){L.splice.apply(L,[ln+1,0,''].concat(lines));pl=[ln+2,ln+1+lines.length]}
  w.setAttribute('data-pl',pl.join(','));ta.value=L.join('\n');ta.dispatchEvent(new Event('input',{bubbles:true}));sizeSide(w)}
document.addEventListener('input',function(e){var t=e.target;if(t&&t.classList&&t.classList.contains('swt')&&t.closest('.rclive'))sideEdit(t)},true);
function refresh(ta){if(!ta)return;var pv=pvOf(ta),v=ta.value;
  if(PREF==='on'&&v.trim()){ /* প্রিভিউ মোড: এডিটর লুকিয়ে পুরো লেখা দেখানো হয় */
    var bx0=$(ta.id+'Bx');ta.hidden=true;if(bx0)bx0.hidden=true;pv.hidden=false;patch(pv,html(v));paintPrev(ta,true);return}
  PREF='off';pv.hidden=true;paintPrev(ta,false);
  var ae=document.activeElement,bx=$(ta.id+'Bx');
  if(!(ae&&(ae===ta||(bx&&bx.contains(ae))))){if(hasMedia(v)){if(!boxOn(ta))renderBox(ta)}else{if(bx&&!bx.hidden){bx.hidden=true;bx.innerHTML=''}ta.hidden=false}}}
function liveSoon(ta){clearTimeout(LT[ta.id]);LT[ta.id]=setTimeout(function(){refresh(ta)},260)}
function exitPrev(){}
function paintPrev(ta,on){var root=ta.closest('#srcNote,#viewer')||document;[].forEach.call(root.querySelectorAll('[data-fmt="prev"]'),function(b){b.classList.toggle('on',on);var l=b.querySelector('.rcl2');if(l)l.textContent=on?'এডিটিং':'প্রিভিউ';b.setAttribute('aria-label',on?'এডিটিংয়ে ফিরুন':'প্রিভিউ দেখুন')})}
function togglePrev(ta){if(PREF==='on'){PREF='off';refresh(ta);try{window.__sk.artSize&&window.__sk.artSize()}catch(e){}var t=segTarget(ta);try{t.focus()}catch(e){}return}
  if(!ta.value.trim()){toast('আগে কিছু লিখুন');return}
  var T=segTarget(ta);composeIfBox(ta);PREF='on';refresh(ta);var pv=pvOf(ta);pv.scrollIntoView({block:'start',behavior:'smooth'})}
function composeIfBox(ta){if(boxOn(ta))composeBox(ta)}
function fresh(){PREF='off'}
var SEL=null;
function setFig(ta,ln,ch){var L=ta.value.split('\n'),l=L[ln];if(l==null)return false;
  var m=/^\s*(?:!\[([^\]]*)\]\(([^)\s]+)((?:\s+(?:=\d{1,3}%|left|right|center))*)\)|(https?:\/\/\S+))\s*$/.exec(l);if(!m)return false;
  var url=m[2]||m[4],alt=m[1]||'',o=figOpt(m[3]);if(ch.w!=null)o.w=ch.w;if(ch.al!=null)o.al=ch.al;
  var w=o.w||100,al=o.al||'center',tail='';
  if(w<100)tail+=' ='+w+'%';if(al==='left'||al==='right')tail+=' '+al;
  L[ln]=(!alt&&!tail&&m[4])?url:'!['+alt+']('+url+tail+')';
  ta.value=L.join('\n');ta.dispatchEvent(new Event('input',{bubbles:true}));return true}
function bar(){var b=$('rcIb');if(b)return b;b=document.createElement('div');b.id='rcIb';b.className='rcib';b.hidden=true;
  b.innerHTML='<div class="ibh"><b>ছবি / ভিডিওর সেটিং</b><button type="button" data-ib="x" aria-label="বন্ধ">✕</button></div>'+
  '<div class="ial" role="group" aria-label="অবস্থান"><button type="button" data-al="left"><i class="gl l"></i>ছবি বামে<small>লেখা ডানে</small></button><button type="button" data-al="center"><i class="gl c"></i>শুধু ছবি<small>লেখা নিচে</small></button><button type="button" data-al="right"><i class="gl r"></i>ছবি ডানে<small>লেখা বামে</small></button></div>'+
  '<div class="ipc"><span>আকার</span><button type="button" data-st="-5" aria-label="কমান">−</button><input type="range" min="15" max="100" step="5" aria-label="আকার শতাংশ"><button type="button" data-st="5" aria-label="বাড়ান">+</button><output>১০০%</output></div>'+
  '<div class="imv"><button type="button" data-mv="up">↑ লেখার উপরে নিন</button><button type="button" data-mv="down">↓ লেখার নিচে নিন</button></div>'+
  '<button type="button" class="idl" data-mv="del">🗑 ছবি/ভিডিওটি মুছুন</button>'+
  '<div class="iqk"><button type="button" data-q="25">২৫%</button><button type="button" data-q="33">৩৩%</button><button type="button" data-q="50">৫০%</button><button type="button" data-q="75">৭৫%</button><button type="button" data-q="100">১০০%</button></div>';
  document.body.appendChild(b);
  b.addEventListener('input',function(e){if(e.target.type==='range')applyFig({w:+e.target.value})});
  b.addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;
    if(t.dataset.ib==='x')hideBar();else if(t.dataset.al)applyFig({al:t.dataset.al});
    else if(t.dataset.st){var r=b.querySelector('input');applyFig({w:Math.max(15,Math.min(100,(+r.value||100)+(+t.dataset.st)))})}
    else if(t.dataset.q)applyFig({w:+t.dataset.q});else if(t.dataset.mv==='del')delFig();else if(t.dataset.mv)moveFig(t.dataset.mv)});
  return b}
function paintBar(){if(!SEL)return;var f=SEL.f,b=bar(),w=+f.getAttribute('data-w')||100,al=f.getAttribute('data-al')||'center';
  b.querySelector('input').value=w;b.querySelector('output').textContent=bn(w)+'%';
  [].forEach.call(b.querySelectorAll('[data-al]'),function(x){x.classList.toggle('on',x.dataset.al===al)});
  [].forEach.call(b.querySelectorAll('[data-q]'),function(x){x.classList.toggle('on',+x.dataset.q===w)})}
function showBar(f,ta){hideBar(true);SEL={f:f,ta:ta,ln:+f.getAttribute('data-ln'),mi:f.hasAttribute('data-mi')?+f.getAttribute('data-mi'):-1};f.classList.add('sel');bar().hidden=false;paintBar();document.documentElement.classList.add('rcib-on')}
function hideBar(keep){if(SEL&&SEL.f)SEL.f.classList.remove('sel');SEL=null;var b=$('rcIb');if(b)b.hidden=true;if(!keep)document.documentElement.classList.remove('rcib-on')}
function blocksOf(L){var B=[],i=0;while(i<L.length){if(!L[i].trim()){i++;continue}var s0=i;while(i<L.length&&L[i].trim())i++;B.push({s:s0,e:i-1})}return B}
function moveFig(dir){if(!SEL)return;var ta=SEL.ta,L=ta.value.split('\n'),ln=lnOf(SEL.f,ta),fig=L[ln];if(fig==null)return;
  var B0=blocksOf(L),own=B0.filter(function(b){return b.s<=ln&&ln<=b.e})[0];L.splice(ln,1);var B=blocksOf(L),at=-1,pre=[];
  if(dir==='up'){var prev=B.filter(function(b){return b.e<ln&&!(own&&b.s>=own.s)}).pop();if(!prev){toast('এর ওপরে আর কিছু নেই');return}at=prev.s;pre=[fig,'']}
  else{var nx=B.filter(function(b){return b.s>=ln}).shift();if(!nx){toast('এর নিচে আর কিছু নেই');return}at=nx.e+1;pre=['',fig]}
  L.splice.apply(L,[at,0].concat(pre));var v=L.join('\n').replace(/\n{3,}/g,'\n\n').replace(/^\n+/,''),L2=v.split('\n');ta.value=v;
  SEL.ln=Math.max(0,L2.indexOf(fig));ta.dispatchEvent(new Event('input',{bubbles:true}));clearTimeout(LT[ta.id]);SEL.f=document.createElement('i');
  if(boxOn(ta)){var nmi=mediaLines(ta.value).indexOf(SEL.ln);renderBox(ta);var bf=boxOf(ta).querySelector('figure.fig[data-mi="'+nmi+'"]');if(bf){SEL.f=bf;SEL.mi=nmi;bf.classList.add('sel');paintBar();bf.scrollIntoView({block:'center',behavior:'smooth'})}else hideBar();return}
  refresh(ta);
  var nf=pvOf(ta).querySelector('figure.fig[data-ln="'+SEL.ln+'"]');if(nf){SEL.f=nf;nf.classList.add('sel');paintBar();nf.scrollIntoView({block:'center',behavior:'smooth'})}else hideBar()}
/* দুই আঙুলে ছোট-বড়, টেনে বাম/ডান/উপর/নিচে সরানো */
var PT={},G=null,GT=0;
function dz(t){var d=$('rcDz');if(!d){d=document.createElement('div');d.id='rcDz';d.className='rcdz';document.body.appendChild(d)}if(t){d.textContent=t;d.hidden=false}else d.hidden=true}
function dist(){var k=Object.keys(PT);if(k.length<2)return 0;var a=PT[k[0]],b=PT[k[1]];return Math.hypot(a.x-b.x,a.y-b.y)}
function curW(f){return+f.getAttribute('data-w')||100}
function gEnd(commit,e){if(!G)return;var f=G.f,ta=G.ta;f.style.transform='';f.style.opacity='';f.style.zIndex='';dz('');var mode=G.mode,w=G.w,ch=null,mv='';
  if(commit&&mode==='pinch'&&w!==G.w0)ch={w:w};
  if(commit&&mode==='drag'&&e){var dx=e.clientX-G.sx,dy=e.clientY-G.sy;
    if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>60)mv=dy<0?'up':'down';
    else if(Math.abs(dx)>40){var r=G.box.getBoundingClientRect(),fr=(e.clientX-r.left)/Math.max(1,r.width),al=fr<.34?'left':fr>.66?'right':'center';ch={al:al};if(al!=='center'&&curW(f)>=90)ch.w=50}}
  var keep=SEL&&SEL.f===f;G=null;if(mode)GT=Date.now();
  if(!mode){return}
  if(!keep)showBar(f,ta);
  if(mv)moveFig(mv);else if(ch)applyFig(ch);else{f.style.width=curW(f)<100?curW(f)+'%':''}}
document.addEventListener('pointerdown',function(e){var f=e.target.closest&&e.target.closest('.rclive figure.fig,.rcbx figure.fig');if(!f)return;
  PT[e.pointerId]={x:e.clientX,y:e.clientY};var n=Object.keys(PT).length,ta=edOf(f);if(!ta)return;
  if(e.pointerType==='mouse'&&!(SEL&&SEL.f===f))showBar(f,ta);
  if(!G)G={f:f,ta:ta,box:f.closest('.rclive,.rcbx'),sx:e.clientX,sy:e.clientY,w0:curW(f),w:curW(f),mode:'',d0:0};
  if(n>=2&&G.f===f){if(!(SEL&&SEL.f===f))showBar(f,ta);G.mode='pinch';G.d0=dist()||1;G.w0=curW(f);G.w=G.w0;dz(bn(G.w0)+'%')}},true);
document.addEventListener('pointermove',function(e){if(!G||!PT[e.pointerId])return;PT[e.pointerId]={x:e.clientX,y:e.clientY};var f=G.f;
  if(G.mode==='pinch'){var k=dist()/G.d0,w=Math.max(15,Math.min(100,Math.round(G.w0*k/5)*5));G.w=w;f.style.width=w+'%';dz('আকার '+bn(w)+'%');e.preventDefault();return}
  if(!(SEL&&SEL.f===f))return;var dx=e.clientX-G.sx,dy=e.clientY-G.sy;
  if(!G.mode&&Math.max(Math.abs(dx),Math.abs(dy))>14){G.mode='drag';f.style.zIndex='5'}
  if(G.mode==='drag'){f.style.transform='translate('+dx+'px,'+dy+'px)';f.style.opacity='.8';
    var vert=Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>60,r=G.box.getBoundingClientRect(),fr=(e.clientX-r.left)/Math.max(1,r.width);
    dz(vert?(dy<0?'↑ লেখার উপরে যাবে':'↓ লেখার নিচে যাবে'):(Math.abs(dx)>40?(fr<.34?'◧ ছবি বামে · লেখা ডানে':fr>.66?'◨ ছবি ডানে · লেখা বামে':'▣ মাঝখানে'):'ছেড়ে দিলে এখানেই থাকবে'));e.preventDefault()}},true);
function pEnd(e){var had=!!PT[e.pointerId];delete PT[e.pointerId];if(!had||!G)return;
  if(G.mode==='pinch'){if(Object.keys(PT).length<2){var w=G.w;gEnd(true,null);PT={}}return}
  gEnd(e.type==='pointerup',e)}
document.addEventListener('pointerup',pEnd,true);document.addEventListener('pointercancel',pEnd,true);
function applyFig(ch){if(!SEL)return;var f=SEL.f,ta=SEL.ta,ln=lnOf(f,ta);if(ln<0||!setFig(ta,ln,ch))return;
  if(boxOn(ta)){var mi=SEL.mi;renderBox(ta);var bf=boxOf(ta).querySelector('figure.fig[data-mi="'+mi+'"]');if(bf){SEL.f=bf;bf.classList.add('sel');paintBar()}else hideBar();return}
  clearTimeout(LT[ta.id]);refresh(ta);var nf=ta&&pvOf(ta).querySelector('figure.fig[data-ln="'+ln+'"]');
  if(nf){SEL.f=nf;nf.classList.add('sel');paintBar()}else hideBar()}
function delFig(){if(!SEL)return;var ta=SEL.ta,L=ta.value.split('\n'),ln=lnOf(SEL.f,ta);if(ln<0)return;L.splice(ln,1);
  ta.value=L.join('\n').replace(/\n{3,}/g,'\n\n').replace(/^\n+/,'');ta.dispatchEvent(new Event('input',{bubbles:true}));hideBar();
  if(boxOn(ta)){if(hasMedia(ta.value))renderBox(ta);else leaveBox(ta,false)}else refresh(ta);toast('✓ মুছে ফেলা হয়েছে')}

function fmt(ta,k){if(!ta)return;
  if(k==='prev'){togglePrev(ta);return}
  if(PREF==='on'){PREF='off';refresh(ta)}
  ta=segTarget(ta);
  if(k==='fsm'||k==='fsp'){var base=FS||(ta.id==='aBody'?17:16),nv=Math.max(13,Math.min(26,base+(k==='fsp'?1:-1)));setFs(nv);try{localStorage.setItem('shikhon-fs',nv)}catch(e){}
    try{window.__sk.artSize&&window.__sk.artSize()}catch(e){}toast('লেখার আকার '+bn(nv));return}
  ta.focus();
  if(k==='undo'||k==='redo'){try{document.execCommand(k)}catch(e){}ta.dispatchEvent(new Event('input',{bubbles:true}));return}
  if(k==='b'){wrapSel(ta,'**','মোটা লেখা');return}
  if(k==='i'){wrapSel(ta,'*','বাঁকা লেখা');return}
  if(k==='u'){wrapSel(ta,'__','দাগ দেওয়া লেখা');return}
  if(k==='s'){wrapSel(ta,'~~','কাটা লেখা');return}
  if(k==='code'){var sel=ta.value.slice(ta.selectionStart,ta.selectionEnd);
    if(sel.indexOf('\n')>-1){putBlock(ta,ta.selectionStart,ta.selectionEnd,'```\n'+sel+'\n```')}else wrapSel(ta,'`','কোড');return}
  if(k==='h'||k==='h2'||k==='ul'||k==='ol'||k==='q'||k==='todo'){prefixLines(ta,{h:'# ',h2:'## ',ul:'- ',ol:'1. ',q:'> ',todo:'- [ ] '}[k]);return}
  if(k==='hr'){var v=ta.value,a=ta.selectionStart;ins(ta,a,ta.selectionEnd,(a>0&&v.charAt(a-1)!=='\n'?'\n':'')+'---\n');return}
  if(k==='color'||k==='mark'){openColor(ta,k);return}
  if(k==='img'){openImage(ta);return}if(k==='table'){openTable(ta);return}if(k==='chart'){openChart(ta);return}if(k==='link'){openLink(ta);return}}

/* ═════════ স্মার্ট পেস্ট ═════════ */
function isEd(t){return t&&(t.id==='abody'||t.id==='aBody'||(t.classList&&t.classList.contains('sgt')))}
function onPaste(e){var ta=e.target;if(!isEd(ta))return;
  var cd=e.clipboardData;if(!cd)return;
  var files=[].slice.call(cd.files||[]).filter(function(f){return/^image\//.test(f.type)}),h=cd.getData('text/html'),tx=cd.getData('text/plain'),md=null,rich=false;
  if(h&&h.length>10){var r=htmlToMd(h);if(r&&r.rich&&r.md){md=r.md;rich=true}}
  if(!rich&&files.length){e.preventDefault();var ids=files.map(function(f){return '![]'+'(img:'+saveImage(f)+')'});putBlock(ta,ta.selectionStart,ta.selectionEnd,ids.join('\n\n'));toast('✓ ছবি বসানো হয়েছে');return}
  if(!rich&&tx){var t2=tsvToMd(tx);if(t2){md=t2;rich=true}}
  if(!rich||!md)return;
  e.preventDefault();var a=ta.selectionStart,b=ta.selectionEnd;
  if(md.indexOf('\n')>-1||/^(#|>|-|\d+\.|```|!\[)/.test(md))putBlock(ta,a,b,md);else ins(ta,a,b,md);
  var hasT=/^\|.*\|$/m.test(md),hasI=/!\[[^\]]*\]\(/.test(md);
  toast(hasT?'✓ টেবিল সহ বসানো হয়েছে':hasI?'✓ ছবি সহ বসানো হয়েছে':'✓ ফরম্যাট সহ বসানো হয়েছে')}
function onDrop(e){var ta=e.target;if(!isEd(ta))return;var fs=[].slice.call((e.dataTransfer&&e.dataTransfer.files)||[]).filter(function(f){return/^image\//.test(f.type)});
  if(!fs.length)return;e.preventDefault();putBlock(ta,ta.selectionStart,ta.selectionEnd,fs.map(function(f){return '![](img:'+saveImage(f)+')'}).join('\n\n'))}

/* ═════════ ব্যাকআপ: ছবিসহ ═════════ */
function idsOf(body){var s={},m,re=/\(img:([a-z0-9]+)\)/g;body=String(body||'');while((m=re.exec(body)))s[m[1]]=1;return Object.keys(s)}
function blobToData(b){return new Promise(function(ok){var r=new FileReader();r.onload=function(){ok(r.result)};r.onerror=function(){ok(null)};r.readAsDataURL(b)})}
function pack(items){var jobs=[];
  var copy=items.map(function(x){var ids=idsOf(x.body);if(!ids.length)return x;var c={};for(var k in x)c[k]=x[k];c.imgs={};
    ids.forEach(function(id){jobs.push(window.__sk.fget('img:'+id).then(function(b){return b?blobToData(b):null}).then(function(d){if(d)c.imgs[id]=d}).catch(function(){}))});return c});
  return Promise.all(jobs).then(function(){return JSON.stringify(copy)})}
function unpack(list){var jobs=[];list.forEach(function(x){if(x&&x.imgs&&typeof x.imgs==='object'){
  Object.keys(x.imgs).forEach(function(id){if(!/^[a-z0-9]+$/.test(id))return;var b=dataToBlob(String(x.imgs[id]));if(b&&/^image\//.test(b.type))jobs.push(window.__sk.fput('img:'+id,b).catch(function(){}))});delete x.imgs}else if(x&&x.imgs)delete x.imgs});
  return Promise.all(jobs)}
function inUse(key,items){var pf=String(key).slice(0,3),id=String(key).slice(4),ex=['abody','aBody'];
  for(var i=0;i<items.length;i++)if(String(items[i].body||'').indexOf('('+pf+':'+id+')')>-1)return true;
  for(var j=0;j<ex.length;j++){var t=$(ex[j]);if(t&&t.value.indexOf('('+pf+':'+id+')')>-1)return true}
  try{var d=localStorage.getItem('shikhon-draft');if(d&&d.indexOf('('+pf+':'+id+')')>-1)return true}catch(e){}
  return false}

/* ছবিতে ট্যাপ করলে বড় করে দেখা */
function lightbox(src,alt){var l=$('rcLb');if(!l){l=document.createElement('div');l.id='rcLb';l.className='rclb';l.hidden=true;l.innerHTML='<img alt=""><button type="button" aria-label="বন্ধ করুন">✕</button>';document.body.appendChild(l);l.addEventListener('click',function(){l.hidden=true})}
  var im=l.querySelector('img');im.src=src;im.alt=alt||'';l.hidden=false}
function reset(){['abody','aBody'].forEach(function(id){var ta=$(id);if(ta)refresh(ta)})}

document.addEventListener('error',function(e){var t=e.target;if(!t||t.tagName!=='IMG'||!t.getAttribute||!t.getAttribute('data-lk'))return;
  var u=t.getAttribute('data-lk');
  if(!t.getAttribute('data-try')){t.setAttribute('data-try','1');t.src='https://images.weserv.nl/?url='+encodeURIComponent(u.replace(/^https?:\/\//,''))+'&n=-1';return}
  var h=u.replace(/^https?:\/\//,'').slice(0,52),d=document.createElement('div');d.className='rfail';
  d.innerHTML='<b>ছবিটি দেখানো যায়নি</b><span class="u">'+esc(h)+'</span><p>সাইটটি বাইরে থেকে ছবি দেখাতে দেয় না, অথবা লিংকটি সরাসরি ছবির ঠিকানা নয় (ছবির ওপর রাইট-ক্লিক/লং-প্রেস করে "Copy image address" দিন)।</p><a href="'+esc(u)+'" target="_blank" rel="noopener">লিংকটি খুলুন ↗</a>';
  var fg=t.closest('figure');t.replaceWith(d)},true);
document.addEventListener('focusin',function(e){var t=e.target;if(t&&t.classList&&t.classList.contains('sgt')){var b=t.closest('.rcbx');if(b)b._last=t}});
/* কার্সর যে লাইনে নেই এমন মিডিয়া লাইন আছে কি, এবং সেটি কত নম্বর মিডিয়া */
function newMediaIdx(v,pos){var L=v.split('\n'),off=0,cur=0,i;for(i=0;i<L.length;i++){if(pos<=off+L[i].length){cur=i;break}off+=L[i].length+1}
  var k=0;for(i=0;i<L.length;i++){if(mLine(L[i])){if(i!==cur)return{k:k,line:i};k++}}return null}
document.addEventListener('input',function(e){var t=e.target;if(!t)return;
  if(t.classList&&t.classList.contains('sgt')&&t.closest('.rcbx')){var bx=t.closest('.rcbx'),ta=$(bx.id.replace(/Bx$/,''));fit(t);
    var nm=newMediaIdx(t.value,t.selectionStart);
    if(nm){var kids=[].slice.call(bx.querySelectorAll('textarea.sgt,figure.fig')),ix=kids.indexOf(t),pre=0,q;for(q=0;q<ix;q++)if(kids[q].tagName==='FIGURE')pre++;
      /* সেগমেন্টের ভেতরের টেক্সট সরাসরি মাস্টারে বসিয়ে নতুন করে খণ্ড করা */
      var segLines=t.value.split('\n');t.setAttribute('data-raw','1');
      var Lm=ta.value;composeBoxRaw(ta,bx,t);renderBox(ta,{focusMi:pre+nm.k});return}
    composeBox(ta);return}
  if(t.id==='abody'||t.id==='aBody'){if(!boxOn(t)){var n2=newMediaIdx(t.value,t.selectionStart);if(n2)renderBox(t,{focusMi:n2.k})}
    else if(!hasMedia(t.value))leaveBox(t,true);liveSoon(t)}});
function composeBoxRaw(ta,b,seg){var parts=[];
  [].forEach.call(b.children,function(c){var arr=c.classList.contains('sw')?[].slice.call(c.children):[c];
    arr.forEach(function(e){if(e.tagName==='TEXTAREA'){var v=e.value.replace(/\r/g,'').replace(/^(\s*\n)+/,'').replace(/\s+$/,'');if(v.trim())parts.push(v)}else if(e.tagName==='FIGURE'&&e._line)parts.push(e._line)})});
  ta.value=parts.join('\n\n');ta.dispatchEvent(new Event('input',{bubbles:true}))}
document.addEventListener('click',function(e){if(Date.now()-GT<450&&e.target.closest&&e.target.closest('.rclive,.rcbx')){e.stopPropagation();return}var f=e.target.closest&&e.target.closest('.rclive figure.fig,.rcbx figure.fig');
  if(f){var ta=edOf(f);if(ta){e.stopPropagation();showBar(f,ta)}return}
  if(SEL&&!(e.target.closest&&e.target.closest('#rcIb')))hideBar()},true);
document.addEventListener('paste',onPaste,true);
document.addEventListener('drop',onDrop,true);
document.addEventListener('click',function(e){var im=e.target&&e.target.closest&&e.target.closest('.dpg img.rimg');if(im&&im.src&&!im.classList.contains('in')&&im.getAttribute('data-ok')!==null||(im&&im.src&&/^https?:/.test(im.src)))lightbox(im.src,im.alt)});

window.Rich={shrink:shrink,html:html,inline:inline,fmt:fmt,toolbar:toolbarHtml,hydrate:hydrate,refresh:refresh,fresh:fresh,pack:pack,unpack:unpack,inUse:inUse,back:back,esc:esc2,reset:reset,
  _t:{htmlToMd:htmlToMd,parseChart:parseChart,chartHtml:chartHtml,tsvToMd:tsvToMd}};
})();
