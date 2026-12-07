/* শিখন ভল্ট · পারফরম্যান্স স্তর
   ডিজাইন (pro/pro.css) ব্লার ছাড়াই ৩ডি দেখায়, তাই সব ফোনে একই মসৃণ গতি।
   পুরনো ফোনে কখনো ভারী ব্লার ফেরাতে চাইলে: localStorage 'shikhon-lite' = '0' */
(function(){var r=document.documentElement,f=null;
try{f=localStorage.getItem('shikhon-lite')}catch(e){}
r.classList.add('pro');if(f!=='0')r.classList.add('lite')})();
