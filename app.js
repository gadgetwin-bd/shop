"use strict";
const LITE=(()=>{try{const q=location.search;if(/[?&]lite=1/.test(q))localStorage.setItem("gw-lite","1");if(/[?&]lite=0/.test(q))localStorage.removeItem("gw-lite");return localStorage.getItem("gw-lite")==="1"||(navigator.deviceMemory&&navigator.deviceMemory<=3)||false}catch(e){return false}})();
if(LITE)document.documentElement.classList.add("lite");
const RM=()=>LITE||matchMedia("(prefers-reduced-motion:reduce)").matches;
const $=id=>document.getElementById(id);
const ICO={
 search:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
 cart:'<svg viewBox="0 0 24 24"><path d="M3 4h2l2.4 11h10.2L20 8H6.2"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg>',
 home:'<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9a1 1 0 01-1 1h-4v-6H9v6H5a1 1 0 01-1-1z"/></svg>',
 grid:'<svg viewBox="0 0 24 24"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg>',
 menu:'<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
 admin:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>',
 plus:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
 back:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>'
};
const ico=n=>{const s=document.createElement("span");s.style.display="contents";s.innerHTML=ICO[n]||"";return s};
function h(tag,p,...kids){
 const e=document.createElement(tag);
 for(const k in (p||{})){const v=p[k];if(v==null||v===false)continue;
  if(k==="class")e.className=v;else if(k==="text")e.textContent=v;
  else if(k.startsWith("on")&&typeof v==="function")e.addEventListener(k.slice(2),v);
  else if(k==="value")e.value=v;else if(k==="checked")e.checked=!!v;else if(k==="disabled")e.disabled=!!v;
  else e.setAttribute(k,v===true?"":v)}
 if(tag==="img"){if(!e.hasAttribute("loading"))e.setAttribute("loading","lazy");e.setAttribute("decoding","async")}
 for(const c of kids.flat()){if(c==null||c===false)continue;e.append(c.nodeType?c:document.createTextNode(String(c)))}
 return e}
const safeImg=u=>typeof u==="string"&&(/^[A-Za-z0-9_-]+\.(jpg|png)$/.test(u)||u.startsWith("data:image/")||u.startsWith("https://"))?u:"";
const money=n=>(Math.round(+n||0)).toLocaleString("en-US");
const tk=n=>h("b",{},money(n)," ",h("small",{text:"টাকা"}));
function rnd(){try{const a=new Uint8Array(9);crypto.getRandomValues(a);return Array.from(a,x=>x.toString(36).padStart(2,"0")).join("").slice(0,14)}catch(e){return Math.random().toString(36).slice(2,12)+Date.now().toString(36)}}
const rid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
function toast(t){const e=h("div",{class:"toast",role:"status",text:t});document.body.append(e);setTimeout(()=>e.remove(),2400)}
function waNum(p){p=String(p||"").replace(/\D/g,"");if(p.startsWith("880"))return p;if(p.startsWith("0"))return "88"+p;return p}
const okPhone=p=>/^01[3-9]\d{8}$/.test(String(p||"").replace(/[\s+-]/g,"").replace(/^88/,""));
function setTitle(t){document.title=t}

/* ---------- state ---------- */
const DEF_MAIN={shopName:"Gadget WIN",tagline:"Smart Gadgets. Real Value.",phone:"01922995567",address:"",facebook:"",announce:"",about:"",dhaka:70,outside:120,logo:""};
let ordFirst=true;
function beep(){try{const A=window.AudioContext||window.webkitAudioContext,a=new A(),t=a.currentTime;[880,1175,1480].forEach((fq,i)=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=fq;o.connect(g);g.connect(a.destination);g.gain.setValueAtTime(.0001,t+i*.16);g.gain.exponentialRampToValueAtTime(.35,t+i*.16+.02);g.gain.exponentialRampToValueAtTime(.0001,t+i*.16+.15);o.start(t+i*.16);o.stop(t+i*.16+.16)})}catch(e){}}
const NTFY="gadgetwin-5ccd3ef21637";
function sendNtfy(title,m,tags){return new Promise(res=>{try{const q="title="+encodeURIComponent(title)+"&priority=5&tags="+(tags||"shopping_cart,bell")+"&click="+encodeURIComponent("https://gadgetwin-bd.github.io/shop/#admin-panel");
 const im=new Image();im.onload=im.onerror=()=>res({ok:true});im.src="https://ntfy.sh/"+NTFY+"/publish?"+q+"&message="+encodeURIComponent(m);setTimeout(()=>res({ok:true}),4000)}catch(e){res({ok:false})}})}
function pushNtfy(o,test){try{const its=(o.items||[]).map(i=>i.name+(i.code?" ["+i.code+"]":"")+" ×"+i.qty).join(", ");
 const m=test?"এটা টেস্ট মেসেজ। অর্ডার আসলে এভাবেই নোটিফিকেশন আসবে।":(o.name+" • "+o.phone+"\n"+its+"\nমোট: "+money(o.total)+" টাকা"+(o.adv?" (অগ্রিম "+money(o.adv)+")":"")+"\n"+(o.addr||""));
 return sendNtfy(test?"টেস্ট: Gadget WIN":"নতুন অর্ডার "+(o.no||""),m)}catch(e){return Promise.reject(e)}}
function pushNtfyCancel(o){const its=(o.items||[]).map(i=>i.name+" ×"+i.qty).join(", ");return sendNtfy("অর্ডার বাতিল "+(o.no||""),(o.name||"")+" • "+(o.phone||"")+"\n"+its+"\nমোট: "+money(o.total||0)+" টাকা\nকাস্টমার নিজে অর্ডারটি বাতিল করেছেন।","warning,x")}
function chimeOk(){try{const A=window.AudioContext||window.webkitAudioContext,a=new A(),t0=a.currentTime;[523,659,784,1047].forEach((fq,i)=>{const o=a.createOscillator(),g=a.createGain();o.type="sine";o.frequency.value=fq;o.connect(g);g.connect(a.destination);const t1=t0+i*.17;g.gain.setValueAtTime(.0001,t1);g.gain.exponentialRampToValueAtTime(.4,t1+.03);g.gain.exponentialRampToValueAtTime(.0001,t1+.5);o.start(t1);o.stop(t1+.55)})}catch(e){}}
function notifyCancel(o){
 const msg="অর্ডার বাতিল "+(o.no||"")+" • "+(o.name||"")+" • "+money(o.total||0)+" টাকা";
 toast("⚠️ "+msg);try{const A=window.AudioContext||window.webkitAudioContext,a=new A(),t=a.currentTime;[440,330,440,330].forEach((fq,i)=>{const o=a.createOscillator(),g=a.createGain();o.type="square";o.frequency.value=fq;o.connect(g);g.connect(a.destination);g.gain.setValueAtTime(.0001,t+i*.2);g.gain.exponentialRampToValueAtTime(.25,t+i*.2+.02);g.gain.exponentialRampToValueAtTime(.0001,t+i*.2+.18);o.start(t+i*.2);o.stop(t+i*.2+.2)})}catch(e){}
 try{if("Notification" in window&&Notification.permission==="granted"){const opt={body:msg,icon:"icon-192.png",tag:"gw-cancel-"+(o.no||Date.now()),renotify:true};
  if(navigator.serviceWorker&&navigator.serviceWorker.ready)navigator.serviceWorker.ready.then(r=>r.showNotification("Gadget WIN: অর্ডার বাতিল!",opt)).catch(()=>new Notification("Gadget WIN: অর্ডার বাতিল!",opt));else new Notification("Gadget WIN: অর্ডার বাতিল!",opt)}}catch(e){}}
function notifyOrder(o){
 const msg="নতুন অর্ডার "+(o.no||"")+" • "+(o.name||"")+" • "+money(o.total||0)+" টাকা";
 toast("🔔 "+msg);beep();try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}
 try{if("Notification" in window&&Notification.permission==="granted"){const opt={body:msg,icon:"icon-192.png",tag:"gw-order-"+(o.no||Date.now()),renotify:true};
  if(navigator.serviceWorker&&navigator.serviceWorker.ready)navigator.serviceWorker.ready.then(r=>r.showNotification("Gadget WIN: নতুন অর্ডার!",opt)).catch(()=>new Notification("Gadget WIN: নতুন অর্ডার!",opt));else new Notification("Gadget WIN: নতুন অর্ডার!",opt)}}catch(e){}}
const DEF_PAY={cod:true,bkash:false,bkashNo:"",bkashType:"Personal",nagad:false,nagadNo:"",nagadType:"Personal",bkashLogo:"",nagadLogo:"",extra:"",advOn:true,advAmt:125,advFix:99};
let LANG=(()=>{try{return localStorage.getItem("gw-lang")=="en"?"en":"bn"}catch(e){return"bn"}})();
const pn=p=>LANG==="en"&&p.nameEn?p.nameEn:p.name,pd=p=>LANG==="en"&&p.descEn?p.descEn:p.desc;
const S={products:[],cats:[],banners:[],reviews:[],orders:[],main:{...DEF_MAIN},pay:{...DEF_PAY},loaded:{},db:null,user:null,editor:false,q:"",cat:"",slide:0,tab:"products",lastOrder:null,lastSaved:false,adminTab:"dash",ev:[],dp:7,dash:{target:0}};
let cart={};try{cart=JSON.parse(localStorage.getItem("gw-cart")||"{}")||{}}catch(e){cart={}}
const saveCart=()=>{try{localStorage.setItem("gw-cart",JSON.stringify(cart))}catch(e){}};
const GEO={"ঢাকা":["আদাবর","উত্তরা","উত্তরখান","কদমতলী","কলাবাগান","কামরাঙ্গীরচর","কাফরুল","কোতোয়ালী","খিলক্ষেত","খিলগাঁও","গুলশান","গেন্ডারিয়া","চকবাজার","তেজগাঁও","তুরাগ","দক্ষিণখান","দারুস সালাম","ডেমরা","ধানমন্ডি","নিউমার্কেট","পল্লবী","পল্টন","বংশাল","বনানী","বাড্ডা","বিমানবন্দর","ভাটারা","মতিঝিল","মিরপুর","মুগদা","মোহাম্মদপুর","যাত্রাবাড়ী","রমনা","রামপুরা","লালবাগ","শাহজাহানপুর","শাহবাগ","শ্যামপুর","সবুজবাগ","সূত্রাপুর","হাজারীবাগ","ক্যান্টনমেন্ট","শেরেবাংলা নগর","ধামরাই","দোহার","কেরানীগঞ্জ","নবাবগঞ্জ","সাভার"],"কক্সবাজার":["কক্সবাজার সদর","চকরিয়া","কুতুবদিয়া","মহেশখালী","পেকুয়া","রামু","টেকনাফ","উখিয়া"],"কিশোরগঞ্জ":["কিশোরগঞ্জ সদর","অষ্টগ্রাম","বাজিতপুর","ভৈরব","হোসেনপুর","ইটনা","করিমগঞ্জ","কটিয়াদী","কুলিয়ারচর","মিঠামইন","নিকলী","পাকুন্দিয়া","তাড়াইল"],"কুড়িগ্রাম":["কুড়িগ্রাম সদর","ভুরুঙ্গামারী","চর রাজিবপুর","চিলমারী","ফুলবাড়ী","নাগেশ্বরী","রাজারহাট","রৌমারী","উলিপুর"],"কুমিল্লা":["কুমিল্লা আদর্শ সদর","কুমিল্লা সদর দক্ষিণ","বরুড়া","ব্রাহ্মণপাড়া","বুড়িচং","চান্দিনা","চৌদ্দগ্রাম","দাউদকান্দি","দেবিদ্বার","হোমনা","লাকসাম","লালমাই","মনোহরগঞ্জ","মেঘনা","মুরাদনগর","নাঙ্গলকোট","তিতাস"],"কুষ্টিয়া":["কুষ্টিয়া সদর","ভেড়ামারা","দৌলতপুর","খোকসা","কুমারখালী","মিরপুর"],"খাগড়াছড়ি":["খাগড়াছড়ি সদর","দীঘিনালা","লক্ষ্মীছড়ি","মহালছড়ি","মানিকছড়ি","মাটিরাঙ্গা","পানছড়ি","রামগড়","গুইমারা"],"খুলনা":["খুলনা সদর","সোনাডাঙ্গা","খালিশপুর","দৌলতপুর","খান জাহান আলী","বটিয়াঘাটা","দাকোপ","ডুমুরিয়া","দিঘলিয়া","কয়রা","পাইকগাছা","ফুলতলা","রূপসা","তেরখাদা"],"গাইবান্ধা":["গাইবান্ধা সদর","ফুলছড়ি","গোবিন্দগঞ্জ","পলাশবাড়ী","সাদুল্লাপুর","সাঘাটা","সুন্দরগঞ্জ"],"গাজীপুর":["গাজীপুর সদর","কালিয়াকৈর","কালীগঞ্জ","কাপাসিয়া","শ্রীপুর","টঙ্গী"],"গোপালগঞ্জ":["গোপালগঞ্জ সদর","কাশিয়ানী","কোটালীপাড়া","মুকসুদপুর","টুঙ্গিপাড়া"],"চট্টগ্রাম":["কোতোয়ালী","পাঁচলাইশ","চান্দগাঁও","ডবলমুরিং","বায়েজিদ বোস্তামী","খুলশী","পাহাড়তলী","হালিশহর","পতেঙ্গা","বাকলিয়া","চকবাজার","সদরঘাট","কর্ণফুলী","আকবর শাহ","বন্দর","আনোয়ারা","বাঁশখালী","বোয়ালখালী","চন্দনাইশ","ফটিকছড়ি","হাটহাজারী","লোহাগাড়া","মীরসরাই","পটিয়া","রাঙ্গুনিয়া","রাউজান","সন্দ্বীপ","সাতকানিয়া","সীতাকুণ্ড"],"চাঁদপুর":["চাঁদপুর সদর","ফরিদগঞ্জ","হাইমচর","হাজীগঞ্জ","কচুয়া","মতলব দক্ষিণ","মতলব উত্তর","শাহরাস্তি"],"চাঁপাইনবাবগঞ্জ":["চাঁপাইনবাবগঞ্জ সদর","ভোলাহাট","গোমস্তাপুর","নাচোল","শিবগঞ্জ"],"চুয়াডাঙ্গা":["চুয়াডাঙ্গা সদর","আলমডাঙ্গা","দামুড়হুদা","জীবননগর"],"জয়পুরহাট":["জয়পুরহাট সদর","আক্কেলপুর","কালাই","ক্ষেতলাল","পাঁচবিবি"],"জামালপুর":["জামালপুর সদর","বকশীগঞ্জ","দেওয়ানগঞ্জ","ইসলামপুর","মাদারগঞ্জ","মেলান্দহ","সরিষাবাড়ী"],"ঝালকাঠি":["ঝালকাঠি সদর","কাঁঠালিয়া","নলছিটি","রাজাপুর"],"ঝিনাইদহ":["ঝিনাইদহ সদর","হরিণাকুন্ডু","কালীগঞ্জ","কোটচাঁদপুর","মহেশপুর","শৈলকুপা"],"টাঙ্গাইল":["টাঙ্গাইল সদর","বাসাইল","ভূঞাপুর","দেলদুয়ার","ধনবাড়ী","ঘাটাইল","গোপালপুর","কালিহাতী","মধুপুর","মির্জাপুর","নাগরপুর","সখীপুর"],"ঠাকুরগাঁও":["ঠাকুরগাঁও সদর","বালিয়াডাঙ্গী","হরিপুর","পীরগঞ্জ","রাণীশংকৈল"],"দিনাজপুর":["দিনাজপুর সদর","বিরামপুর","বীরগঞ্জ","বিরল","বোচাগঞ্জ","চিরিরবন্দর","ফুলবাড়ী","ঘোড়াঘাট","হাকিমপুর","কাহারোল","খানসামা","নবাবগঞ্জ","পার্বতীপুর"],"নওগাঁ":["নওগাঁ সদর","আত্রাই","বদলগাছী","ধামইরহাট","মান্দা","মহাদেবপুর","নিয়ামতপুর","পত্নীতলা","পোরশা","রানীনগর","সাপাহার"],"নড়াইল":["নড়াইল সদর","কালিয়া","লোহাগড়া"],"নরসিংদী":["নরসিংদী সদর","বেলাবো","মনোহরদী","পলাশ","রায়পুরা","শিবপুর"],"নাটোর":["নাটোর সদর","বাগাতিপাড়া","বড়াইগ্রাম","গুরুদাসপুর","লালপুর","সিংড়া","নলডাঙ্গা"],"নারায়ণগঞ্জ":["নারায়ণগঞ্জ সদর","আড়াইহাজার","বন্দর","রূপগঞ্জ","সোনারগাঁ","ফতুল্লা","সিদ্ধিরগঞ্জ"],"নীলফামারী":["নীলফামারী সদর","ডিমলা","ডোমার","জলঢাকা","কিশোরগঞ্জ","সৈয়দপুর"],"নেত্রকোণা":["নেত্রকোণা সদর","আটপাড়া","বারহাট্টা","দুর্গাপুর","খালিয়াজুরী","কলমাকান্দা","কেন্দুয়া","মদন","মোহনগঞ্জ","পূর্বধলা"],"নোয়াখালী":["নোয়াখালী সদর","বেগমগঞ্জ","চাটখিল","কোম্পানীগঞ্জ","হাতিয়া","কবিরহাট","সেনবাগ","সোনাইমুড়ী","সুবর্ণচর"],"পঞ্চগড়":["পঞ্চগড় সদর","আটোয়ারী","বোদা","দেবীগঞ্জ","তেঁতুলিয়া"],"পটুয়াখালী":["পটুয়াখালী সদর","বাউফল","দশমিনা","দুমকি","গলাচিপা","কলাপাড়া","মির্জাগঞ্জ","রাঙ্গাবালী"],"পাবনা":["পাবনা সদর","আটঘরিয়া","বেড়া","ভাঙ্গুড়া","চাটমোহর","ফরিদপুর","ঈশ্বরদী","সাঁথিয়া","সুজানগর"],"পিরোজপুর":["পিরোজপুর সদর","ভান্ডারিয়া","কাউখালী","মঠবাড়িয়া","নাজিরপুর","নেছারাবাদ","জিয়ানগর"],"ফরিদপুর":["ফরিদপুর সদর","আলফাডাঙ্গা","ভাঙ্গা","বোয়ালমারী","চরভদ্রাসন","মধুখালী","নগরকান্দা","সদরপুর","সালথা"],"ফেনী":["ফেনী সদর","ছাগলনাইয়া","দাগনভূঁইয়া","ফুলগাজী","পরশুরাম","সোনাগাজী"],"বগুড়া":["বগুড়া সদর","আদমদীঘি","ধুনট","দুপচাঁচিয়া","গাবতলী","কাহালু","নন্দীগ্রাম","সারিয়াকান্দি","শাজাহানপুর","শেরপুর","শিবগঞ্জ","সোনাতলা"],"বরগুনা":["বরগুনা সদর","আমতলী","বামনা","বেতাগী","পাথরঘাটা","তালতলী"],"বরিশাল":["বরিশাল সদর","আগৈলঝাড়া","বাবুগঞ্জ","বাকেরগঞ্জ","বানারীপাড়া","গৌরনদী","হিজলা","মেহেন্দীগঞ্জ","মুলাদী","উজিরপুর"],"বাগেরহাট":["বাগেরহাট সদর","চিতলমারী","ফকিরহাট","কচুয়া","মোল্লাহাট","মোংলা","মোড়েলগঞ্জ","রামপাল","শরণখোলা"],"বান্দরবান":["বান্দরবান সদর","আলীকদম","লামা","নাইক্ষ্যংছড়ি","রোয়াংছড়ি","রুমা","থানচি"],"ব্রাহ্মণবাড়িয়া":["ব্রাহ্মণবাড়িয়া সদর","আখাউড়া","আশুগঞ্জ","বাঞ্ছারামপুর","বিজয়নগর","কসবা","নবীনগর","নাসিরনগর","সরাইল"],"ভোলা":["ভোলা সদর","বুরহানউদ্দিন","চরফ্যাশন","দৌলতখান","লালমোহন","মনপুরা","তজুমদ্দিন"],"ময়মনসিংহ":["ময়মনসিংহ সদর","ভালুকা","ধোবাউড়া","ফুলবাড়িয়া","গফরগাঁও","গৌরীপুর","হালুয়াঘাট","ঈশ্বরগঞ্জ","মুক্তাগাছা","নান্দাইল","ফুলপুর","তারাকান্দা","ত্রিশাল"],"মাগুরা":["মাগুরা সদর","মহম্মদপুর","শালিখা","শ্রীপুর"],"মাদারীপুর":["মাদারীপুর সদর","কালকিনি","রাজৈর","শিবচর"],"মানিকগঞ্জ":["মানিকগঞ্জ সদর","দৌলতপুর","ঘিওর","হরিরামপুর","সাটুরিয়া","শিবালয়","সিংগাইর"],"মুন্সীগঞ্জ":["মুন্সীগঞ্জ সদর","গজারিয়া","লৌহজং","সিরাজদিখান","শ্রীনগর","টঙ্গীবাড়ি"],"মেহেরপুর":["মেহেরপুর সদর","গাংনী","মুজিবনগর"],"মৌলভীবাজার":["মৌলভীবাজার সদর","বড়লেখা","জুড়ী","কমলগঞ্জ","কুলাউড়া","রাজনগর","শ্রীমঙ্গল"],"যশোর":["যশোর সদর","অভয়নগর","বাঘারপাড়া","চৌগাছা","ঝিকরগাছা","কেশবপুর","মণিরামপুর","শার্শা"],"রংপুর":["রংপুর সদর","বদরগঞ্জ","গঙ্গাচড়া","কাউনিয়া","মিঠাপুকুর","পীরগাছা","পীরগঞ্জ","তারাগঞ্জ"],"রাঙ্গামাটি":["রাঙ্গামাটি সদর","বাঘাইছড়ি","বরকল","বিলাইছড়ি","জুরাছড়ি","কাপ্তাই","কাউখালী","লংগদু","নানিয়ারচর","রাজস্থলী"],"রাজবাড়ী":["রাজবাড়ী সদর","বালিয়াকান্দি","গোয়ালন্দ","কালুখালী","পাংশা"],"রাজশাহী":["বোয়ালিয়া","রাজপাড়া","মতিহার","শাহমখদুম","পবা","দুর্গাপুর","মোহনপুর","চারঘাট","পুঠিয়া","বাঘা","গোদাগাড়ী","তানোর","বাগমারা"],"লক্ষ্মীপুর":["লক্ষ্মীপুর সদর","কমলনগর","রায়পুর","রামগঞ্জ","রামগতি"],"লালমনিরহাট":["লালমনিরহাট সদর","আদিতমারী","হাতীবান্ধা","কালীগঞ্জ","পাটগ্রাম"],"শরীয়তপুর":["শরীয়তপুর সদর","ভেদরগঞ্জ","ডামুড্যা","গোসাইরহাট","নড়িয়া","জাজিরা"],"শেরপুর":["শেরপুর সদর","ঝিনাইগাতী","নকলা","নালিতাবাড়ী","শ্রীবরদী"],"সাতক্ষীরা":["সাতক্ষীরা সদর","আশাশুনি","দেবহাটা","কলারোয়া","কালিগঞ্জ","শ্যামনগর","তালা"],"সিরাজগঞ্জ":["সিরাজগঞ্জ সদর","বেলকুচি","চৌহালী","কামারখন্দ","কাজীপুর","রায়গঞ্জ","শাহজাদপুর","তাড়াশ","উল্লাপাড়া"],"সিলেট":["সিলেট সদর","বালাগঞ্জ","বিয়ানীবাজার","বিশ্বনাথ","কোম্পানীগঞ্জ","দক্ষিণ সুরমা","ফেঞ্চুগঞ্জ","গোলাপগঞ্জ","গোয়াইনঘাট","জৈন্তাপুর","কানাইঘাট","ওসমানীনগর","জকিগঞ্জ"],"সুনামগঞ্জ":["সুনামগঞ্জ সদর","বিশ্বম্ভরপুর","ছাতক","দক্ষিণ সুনামগঞ্জ","দিরাই","ধর্মপাশা","দোয়ারাবাজার","জগন্নাথপুর","জামালগঞ্জ","শাল্লা","তাহিরপুর","মধ্যনগর"],"হবিগঞ্জ":["হবিগঞ্জ সদর","আজমিরীগঞ্জ","বাহুবল","বানিয়াচং","চুনারুঘাট","লাখাই","মাধবপুর","নবীগঞ্জ","শায়েস্তাগঞ্জ"]};
let draft={name:"",phone:"",addr:"",dist:"",thana:"",area:"dhaka",note:"",pay:"cod",trx:"",sender:"",gender:""};
const hot=window.claude&&window.claude.hot;
if(hot&&hot.snapshot)hot.snapshot(()=>({draft}));
const cartCount=()=>Object.values(cart).reduce((a,b)=>a+b,0);
const prod=id=>S.products.find(p=>p.id===id);
const active=()=>S.products.filter(p=>p.active!==false);
const inStock=p=>p.stock==null||p.stock===""||+p.stock>0;
const delivery=area=>area==="outside"?+S.main.outside:+S.main.dhaka;

/* ---------- data (Firebase) ---------- */
const CFG=window.GW_CONFIG||{};
let fdb=null,fauth=null,unsubOrders=null;const imgCache={},imgBusy={};
const DEF_CATS=[{name:"Earbuds",image:"cat-earbuds.jpg"},{name:"Power Bank",image:"cat-powerbank.jpg"},{name:"Mobile Accessories",image:"cat-accessories.jpg"},{name:"Wooden Speaker",image:"cat-speaker.jpg"},{name:"Showpieces",image:"cat-showpieces.jpg"}];
let loadTimer=null;
async function initDb(){
 loadTimer=setTimeout(()=>{if(!S.loaded.products){S.timeout=true;render()}},10000);
 const fc=CFG.firebase||{};
 if(!fc.apiKey||/^PASTE/i.test(fc.apiKey)||typeof firebase==="undefined"){S.noConfig=true;S.loaded.products=true;clearTimeout(loadTimer);S.cats=DEF_CATS;render();return}
 try{firebase.initializeApp(fc);fdb=firebase.firestore();fauth=firebase.auth();S.db=fdb}catch(e){S.noConfig=true;S.loaded.products=true;clearTimeout(loadTimer);render();return}
 const err=()=>{S.loaded.products=true;render()};
 let rT=0,cT=0;const softR=()=>{clearTimeout(rT);rT=setTimeout(()=>render(true),70)};
 const cacheSave=()=>{clearTimeout(cT);cT=setTimeout(()=>{try{const j=JSON.stringify({p:S.products,b:S.banners,m:S.main,y:S.pay,c:S.cats});if(j.length<3500000)lsSet("gw-c1",j)}catch(e){}},900)};
 const sub=(q,fn)=>q.onSnapshot(s=>{fn(s);cacheSave();softR()},err);
 sub(fdb.collection("products"),s=>{S.products=s.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));S.loaded.products=true;clearTimeout(loadTimer);S.timeout=false});
 sub(fdb.collection("banners"),s=>{S.banners=s.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>(a.order||0)-(b.order||0))});
 sub(fdb.doc("settings/main"),s=>{S.main={...DEF_MAIN,...(s.exists?s.data():{})}});
 sub(fdb.doc("settings/pay"),s=>{S.pay={...DEF_PAY,...(s.exists?s.data():{})}});
 sub(fdb.doc("settings/cats"),s=>{S.cats=(s.exists&&s.data().list)||DEF_CATS});
 sub(fdb.collection("reviews"),s=>{S.reviews=s.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0))});
 fauth.onAuthStateChanged(u=>{
  S.user=u;S.editor=!!(u&&[CFG.adminUid,"uhiRjcHBkYSplLbva1BpRIN9t8a2"].includes(u.uid));if(S.editor)lsSet("gw-owner","1");
  if(unsubOrders){unsubOrders();unsubOrders=null}S.orders=[];ordFirst=true;
  if(S.editor)unsubOrders=fdb.collection("orders").onSnapshot(s=>{if(ordFirst)ordFirst=false;else s.docChanges().forEach(ch=>{if(ch.type==="added")notifyOrder(ch.doc.data());else if(ch.type==="modified"){const d=ch.doc.data();if(d.status==="cancelled"&&d.cancelBy==="customer")notifyCancel(d)}});S.orders=s.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));render(true)},()=>{});
  render(true)});
 startTracking();
}
/* ---------- full-site language (বাংলা / English) ---------- */
const I18={ex:null,re:null,seg:null,obs:null};
const BN_D="০১২৩৪৫৬৭৮৯";
function i18nPrep(){
 if(I18.re||!window.GW_EN)return;
 const D=window.GW_EN,ex={},seg={};
 for(const k in D){const t=k.trim();if(t&&!(t in ex)){ex[t]=D[k].trim()}}
 const keys=Object.keys(ex).filter(t=>t.length>=3).sort((a,b)=>b.length-a.length);
 keys.forEach(t=>{seg[t]=ex[t]});
 const esc=t=>t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
 I18.ex=ex;I18.seg=seg;I18.re=new RegExp("(?<![\\u0980-\\u09FF])(?:"+keys.map(esc).join("|")+")(?![\\u0980-\\u09FF])","g")}
const HAS_BN=/[\u0980-\u09FF]/;
function i18nTr(s){
 if(!HAS_BN.test(s))return s;
 const m=s.match(/^(\s*)([\s\S]*?)(\s*)$/),core=m[2];
 let r=I18.ex[core];
 if(r===undefined)r=core.replace(I18.re,x=>I18.seg[x]);
 r=r.replace(/(\d|[০-৯])\s*জন(?![\u0980-\u09FF])/g,"$1 people").replace(/(\d|[০-৯])\s*টি(?![\u0980-\u09FF])/g,"$1").replace(/(?<![\u0980-\u09FF])শপ(?![\u0980-\u09FF])/g,"Shop");
 r=r.replace(/[০-৯]/g,d=>BN_D.indexOf(d));
 return m[1]+r+m[3]}
function i18nApply(root){
 if(LANG!=="en"||!I18.re)return;
 const w=document.createTreeWalker(root||document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentElement;
  if(!p||/^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/.test(p.tagName)||p.closest('[translate="no"]'))return NodeFilter.FILTER_REJECT;
  return HAS_BN.test(n.data)||n._bn?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});
 const ns=[];while(w.nextNode())ns.push(w.currentNode);
 ns.forEach(n=>{if(n._bn===undefined||n._en!==n.data)n._bn=n.data;const t=i18nTr(n._bn);n._en=t;if(n.data!==t)n.data=t});
 (root||document.body).querySelectorAll("[placeholder],[aria-label],[title],[alt]").forEach(el=>{
  if(el.closest('[translate="no"]'))return;
  ["placeholder","aria-label","title","alt"].forEach(a=>{const v=el.getAttribute(a);if(v==null)return;
   el._ba=el._ba||{};const o=el._ba[a];if(!o||o.en!==v)el._ba[a]={bn:v,en:v};const t=i18nTr(el._ba[a].bn);el._ba[a].en=t;if(v!==t)el.setAttribute(a,t)})});
 document.documentElement.lang="en"}
function i18nRestore(){
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){if(n._bn!==undefined&&n._en===n.data)n.data=n._bn}
 document.body.querySelectorAll("*").forEach(el=>{if(el._ba)for(const a in el._ba){const o=el._ba[a];if(el.getAttribute(a)===o.en)el.setAttribute(a,o.bn)}});
 document.documentElement.lang="bn"}
function i18nStart(){
 if(!I18.obs){I18.obs=new MutationObserver(()=>{if(LANG!=="en"||!I18.re)return;I18.obs.disconnect();try{i18nApply(document.body)}finally{I18.obs.takeRecords();I18.obs.observe(document.body,{childList:true,subtree:true,characterData:true})}});
  I18.obs.observe(document.body,{childList:true,subtree:true,characterData:true})}
 i18nApply(document.body)}
function i18nLoad(cb){
 if(window.GW_EN){i18nPrep();cb();return}
 const sc=document.createElement("script");sc.src="en.js?v=1";sc.onload=()=>{i18nPrep();cb()};sc.onerror=()=>{};document.head.append(sc)}
function setLang(l){
 LANG=l;try{localStorage.setItem("gw-lang",LANG)}catch(e){}
 if(l==="en"){i18nLoad(()=>{render();i18nStart()})}
 else{if(I18.obs)I18.obs.disconnect();i18nRestore();render()}}
if(LANG==="en")addEventListener("DOMContentLoaded",()=>i18nLoad(i18nStart));
addEventListener("scroll",()=>{window.__sc=Date.now()},{passive:true});
/* ---------- visitor tracking (no personal data) ---------- */
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function ssGet(k){try{return sessionStorage.getItem(k)}catch(e){return null}}
function ssSet(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}
const dayKey=t=>new Date((t||Date.now())+6*36e5).toISOString().slice(0,10);
const TR={sent:{},geoP:null};
function visitorId(){let v=lsGet("gw-vid");if(!v){v="v"+Math.random().toString(36).slice(2,12)+Date.now().toString(36).slice(-4);lsSet("gw-vid",v)}return v}
function refSrc(){let u="",r="";try{u=(new URLSearchParams(location.search).get("utm_source")||"").toLowerCase()}catch(e){}
 try{r=document.referrer?new URL(document.referrer).hostname.replace(/^www\./,""):""}catch(e){}
 const x=u||r;if(!x||r===location.hostname&&!u)return "Direct";
 if(/facebook|fb\.|messenger|\bm\.me/.test(x))return "Facebook";if(/whatsapp|wa\.me/.test(x))return "WhatsApp";if(/google/.test(x))return "Google";
 if(/instagram/.test(x))return "Instagram";if(/youtube|youtu\.be/.test(x))return "YouTube";if(/tiktok/.test(x))return "TikTok";return "Other"}
function geo(){
 if(TR.geoP)return TR.geoP;
 TR.geoP=(async()=>{
  const c=ssGet("gw-geo");if(c){try{return JSON.parse(c)}catch(e){}}
  const get=async(u,f)=>{const ac=new AbortController(),t=setTimeout(()=>ac.abort(),4000);try{const r=await fetch(u,{signal:ac.signal});if(!r.ok)throw 0;return f(await r.json())}finally{clearTimeout(t)}};
  let g=null;
  try{g=await get("https://ipapi.co/json/",j=>j&&j.country_name?{c:j.country_name,city:j.city||""}:null)}catch(e){}
  if(!g)try{g=await get("https://ipwho.is/",j=>j&&j.success?{c:j.country,city:j.city||""}:null)}catch(e){}
  g=g||{c:"অজানা",city:""};ssSet("gw-geo",JSON.stringify(g));return g})();
 return TR.geoP}
function fsVal(v){return typeof v==="number"?{integerValue:String(Math.round(v))}:typeof v==="boolean"?{booleanValue:v}:{stringValue:String(v)}}
function fsPut(path,obj){try{const fc=CFG.firebase||{};if(!fc.apiKey||!fc.projectId||/^PASTE/i.test(fc.apiKey))return Promise.resolve();const f={};for(const k in obj)f[k]=fsVal(obj[k]);
 return fetch("https://firestore.googleapis.com/v1/projects/"+fc.projectId+"/databases/(default)/documents/"+path+"?key="+encodeURIComponent(fc.apiKey),{method:"PATCH",keepalive:true,headers:{"Content-Type":"application/json"},body:JSON.stringify({fields:f})}).catch(()=>{if(fdb)fdb.doc(path).set(obj).catch(()=>{})})}catch(e){return Promise.resolve()}}
async function track(t,extra){
 try{if(lsGet("gw-owner")==="1"||S.editor)return;
  const g=(await Promise.race([geo(),new Promise(r=>setTimeout(()=>r(null),1500))]))||{c:"অজানা",city:""};
  const d={t,day:dayKey(),vid:visitorId(),c:String(g.c||"").slice(0,60),city:String(g.city||"").slice(0,60),dev:/Mobi|Android|iPhone/i.test(navigator.userAgent)?"mobile":"desktop",ref:ssGet("gw-ref")||"Direct",ts:Date.now(),...(extra||{})};
  fsPut("ev/"+rid("e"),d)}catch(e){}}
function trackOnce(key,t,extra){if(TR.sent[key])return;TR.sent[key]=1;track(t,extra)}
function startViewing(pid,el){
 if(!el)return;const own=lsGet("gw-owner")==="1"||S.editor,vid=visitorId(),myView=view();let t;
 const eye='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
 const tick=async()=>{
  if(view()!==myView||!document.body.contains(el))return;
  if(!fdb){t=setTimeout(tick,800);return}
  try{
   const ref=fdb.doc("pv/"+pid),snap=await ref.get(),now=Date.now(),m=(snap.exists&&snap.data().v)||{};
   let n=0,del={};
   for(const k in m){if(now-m[k]<240000){if(k!==vid)n++}else if(Object.keys(del).length<15)del[k]=firebase.firestore.FieldValue.delete()}
   const W=window.__pvw=window.__pvw||{};
   if(!own&&!document.hidden){n++;if(now-(W[pid]||0)>25000){W[pid]=now;del[vid]=now;ref.set({v:del},{merge:true}).catch(()=>{})}}
   else if(Object.keys(del).length){ref.set({v:del},{merge:true}).catch(()=>{})}
   if(n>=2){el.innerHTML=eye+"<span><b>"+n+" জন</b> এখন এই প্রোডাক্টটি দেখছে</span>";el.style.display="flex"}else{el.style.display="none"}
  }catch(e){}
  t=setTimeout(tick,30000)};
 t=setTimeout(tick,60)}
function startLive(){
 if(TR.live)return;TR.live=1;let last=0;
 const beat=(force)=>{try{if(document.hidden||lsGet("gw-owner")==="1"||S.editor)return;
  const now=Date.now();if(!force&&now-last<50000)return;last=now;
  const v=view();if(v==="admin-panel"||v==="login")return;const pg=v.startsWith("p-")?"product":v;
  let f=+ssGet("gw-f");if(!f){f=now;ssSet("gw-f",String(f))}
  fsPut("live/"+visitorId(),{ts:now,pg:String(pg).slice(0,20),f})}catch(e){}};
 beat(true);setInterval(()=>beat(true),90000);
 window.addEventListener("hashchange",()=>beat(true));
 ["pointerdown","touchstart","scroll","keydown"].forEach(ev=>window.addEventListener(ev,()=>beat(false),{passive:true}));
 ["focus","pageshow"].forEach(ev=>window.addEventListener(ev,()=>beat(true)));
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)beat(true)})}
function startTracking(){startLive();if(ssGet("gw-sess"))return;ssSet("gw-sess","1");ssSet("gw-ref",refSrc());track("visit",{})}
async function dbSet(path,data){if(!fdb)throw new Error("db");await fdb.doc(path).set(data)}
async function dbDel(path){if(!fdb)throw new Error("db");await fdb.doc(path).delete()}
async function ensureImgs(id){if(imgCache[id]||!fdb)return;try{const s=await fdb.doc("productimgs/"+id).get();imgCache[id]=(s.exists&&s.data().images)||[]}catch(e){}}
function loadImgs(id){if(imgCache[id]||imgBusy[id]||!fdb)return;imgBusy[id]=1;ensureImgs(id).then(()=>{const u=safeImg((imgCache[id]||[])[0]);return u?new Promise(r=>{const i=new Image();i.onload=i.onerror=r;i.src=u;setTimeout(r,2500)}):0}).then(()=>{if(view()==="p-"+id)render(true)})}
function prefetchP(p){if(p&&p.n>0&&!imgCache[p.id])loadImgs(p.id)}
function thumbOf(url){return new Promise(res=>{const im=new Image();im.onload=()=>{const k=Math.min(1,360/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);res(c.toDataURL("image/jpeg",.72))};im.onerror=()=>res(url);im.src=url})}
let deferredPrompt=null;addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;if(view()==="menu")render(true)});
function installBox(){
 if(window.matchMedia("(display-mode: standalone)").matches)return h("div",{});
 const b=h("div",{class:"box"},h("h2",{text:"ফোনে অ্যাপ হিসেবে রাখুন"}));
 if(deferredPrompt)b.append(h("button",{class:"btn wide",onclick:async()=>{deferredPrompt.prompt();try{await deferredPrompt.userChoice}catch(e){}deferredPrompt=null;render(true)}},"অ্যাপ ইনস্টল করুন"));
 else b.append(h("p",{class:"note",text:"Chrome-এর মেনু (⋮) খুলে \"Add to Home screen\" বা \"Install app\" চাপুন। iPhone-এ Safari-র Share বাটন থেকে \"Add to Home Screen\"।"}));
 return b}
function vLogin(){
 if(!fauth)return h("div",{},header(),h("div",{class:"box empty"},h("b",{text:"সেটআপ বাকি আছে"}),"Firebase কনফিগ বসানোর পর লগইন কাজ করবে।"));
 if(S.user)return h("div",{},header(),h("div",{class:"box"},h("h2",{text:S.editor?"আপনি ওনার হিসেবে লগইন আছেন":"এই অ্যাকাউন্টে অ্যাডমিন অনুমতি নেই"}),h("div",{class:"row"},S.editor?h("a",{class:"btn",href:"#admin-panel",text:"অ্যাডমিন প্যানেল"}):null,h("button",{class:"btn ghost",onclick:()=>fauth.signOut().then(()=>{location.hash="home"})},"লগআউট"))));
 const em=h("input",{id:"lg-email",type:"email",autocomplete:"username",placeholder:"ইমেইল"}),pw=h("input",{id:"lg-pass",type:"password",autocomplete:"current-password",placeholder:"পাসওয়ার্ড"}),err=h("div",{class:"err",role:"alert"});
 return h("div",{},header(),backBtn("মেনু","#menu"),h("div",{class:"box"},h("h2",{text:"ওনার লগইন"}),h("div",{class:"f"},h("label",{for:"lg-email",text:"ইমেইল"}),em),h("div",{class:"f"},h("label",{for:"lg-pass",text:"পাসওয়ার্ড"}),pw),err,
  h("button",{class:"btn wide",onclick:async()=>{err.textContent="";try{await fauth.signInWithEmailAndPassword(em.value.trim(),pw.value);location.hash="admin-panel"}catch(e){err.textContent="লগইন হয়নি। ইমেইল ও পাসওয়ার্ড ঠিক আছে কিনা দেখুন।"}}},"লগইন")))}

/* ---------- image helpers ---------- */
function shrink(file,max,q){return new Promise((res,rej)=>{
 const u=URL.createObjectURL(file),im=new Image();
 im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
  const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
  c.toBlob(b=>b?res(b):rej(new Error("img")),"image/jpeg",q||.8)};
 im.onerror=()=>rej(new Error("img"));im.src=u})}
async function uploadImg(file,max,q){const b=await shrink(file,max||900,q||.74);return await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(new Error("ছবি পড়া যায়নি"));r.readAsDataURL(b)})}

/* ---------- shell ---------- */
const root=$("root");
function logoEl(){const u=safeImg(S.main.logo);return h("span",{class:"logo"},u?h("img",{src:u,alt:S.main.shopName}):(S.main.shopName||"G").trim().charAt(0).toUpperCase())}
function header(){
 return h("div",{class:"top"},
  h("a",{class:"brand",href:"#home"},logoEl(),h("span",{style:"min-width:0"},h("small",{text:"স্বাগতম"}),h("b",{text:S.main.shopName}))),
  h("div",{class:"hr"},h("button",{class:"lang","aria-label":"Language",translate:"no",onclick:()=>setLang(LANG==="en"?"bn":"en")},h("b",{class:LANG==="bn"?"on":"",text:"বাং"}),h("b",{class:LANG==="en"?"on":"",text:"EN"})),
   h("a",{class:"iconbtn",href:"#cart","aria-label":"কার্ট"},ico("cart"),cartCount()?h("span",{class:"badge",text:cartCount()}):null)))}
function annBar(){
 const a=$("ann");a.replaceChildren();
 const t=S.main.announce;
 const bar=h("div",{class:"announce"},t?t:[ "সারা বাংলাদেশে ক্যাশ অন ডেলিভারি • ঢাকায় ",h("b",{text:S.main.dhaka+" টাকা"})," • ঢাকার বাইরে ",h("b",{text:S.main.outside+" টাকা"})]);
 a.append(bar)}
function navBar(v){
 const n=$("nav");
 const items=[["home","হোম","home"],["shop","শপ","grid"],["cart","কার্ট","cart"],["menu","মেনু","menu"]];
 if(S.editor)items.push(["admin-panel","অ্যাডমিন","admin"]);
 const cur=v.startsWith("p-")?"shop":["offer","track","about","contact","delivery-return","privacy","terms"].includes(v)?"menu":v==="checkout"||v==="done"?"cart":v;
 let ci=items.findIndex(x=>x[0]===cur);
 const key=items.map(x=>x[0]).join(",");
 if(n.dataset.k!==key){
  n.dataset.k=key;n._items=items;n.replaceChildren();n.style.setProperty("--n",items.length);
  const trk=h("div",{class:"trk","aria-hidden":"true"},h("i",{}));
  n.append(trk);
  items.forEach(([k,l,i])=>{const a=h("a",{href:"#"+k,"aria-label":l},h("span",{class:"ic"},ico(i)),h("span",{class:"n",text:l}));n.append(a)});
  if(!n._wired){n._wired=true;
  let sx=null,sf=0,drag=false,fw=0;
  const near=f=>Math.max(0,Math.min(n._items.length-1,Math.round(f)));
  const mark=i=>[...n.querySelectorAll("a")].forEach((a,j)=>a.classList.toggle("on",j===i));
  n.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;const r=n.getBoundingClientRect();fw=r.width/n._items.length;sx=e.clientX;sf=parseFloat(n.style.getPropertyValue("--f"))||0;drag=false});
  n.addEventListener("pointermove",e=>{if(sx===null)return;const dx=e.clientX-sx;
   if(!drag&&Math.abs(dx)>8){drag=true;n.classList.add("drag");try{n.setPointerCapture(e.pointerId)}catch(_){}}
   if(drag){const f=Math.max(0,Math.min(n._items.length-1,sf+dx/fw));n.style.setProperty("--f",f);mark(near(f))}});
  const end=e=>{if(sx===null)return;const was=drag;sx=null;drag=false;n.classList.remove("drag");
   if(was){const f=parseFloat(n.style.getPropertyValue("--f"))||0,i=near(f);n.style.setProperty("--f",i);mark(i);n.dataset.sup="1";setTimeout(()=>{delete n.dataset.sup},60);const t="#"+n._items[i][0];if(location.hash!==t)location.hash=t}};
  n.addEventListener("pointerup",end);n.addEventListener("pointercancel",end);
  n.addEventListener("click",e=>{if(n.dataset.sup){e.preventDefault();return}const a=e.target.closest("a");if(!a)return;const i=[...n.querySelectorAll("a")].indexOf(a);n.style.setProperty("--f",i);mark(i)},true);
  }
 }
 if(ci<0)ci=0;
 n.style.setProperty("--f",ci);
 [...n.querySelectorAll("a")].forEach((a,j)=>{a.classList.toggle("on",j===ci);const b=a.querySelector(".badge");if(b)b.remove();if(items[j][0]==="cart"&&cartCount())a.append(h("span",{class:"badge",text:cartCount()}))})}

/* ---------- views ---------- */
function searchBox(onq){
 const i=h("input",{id:"q",type:"search",placeholder:"প্রোডাক্ট খুঁজুন…",value:S.q,autocomplete:"off","aria-label":"সার্চ",oninput:e=>{S.q=e.target.value;onq()}});
 return h("div",{class:"search"},ico("search"),i)}
function card(p){
 const img=safeImg(p.thumb||(p.images||[])[0]||p.image),save=p.oldPrice>p.price?Math.round(p.oldPrice-p.price):0,off=save?Math.max(1,Math.round(save/p.oldPrice*100)):0,ok=inStock(p);
 const go=()=>{location.hash="p-"+p.id};
 const act=!ok?h("button",{class:"atc out",disabled:true},"স্টক আউট")
  :h("button",{class:"atc","aria-label":"কার্টে যোগ করুন",onclick:e=>{e.stopPropagation();addCart(p.id,1);toast("কার্টে যোগ হয়েছে")}},ico("cart"),"Add To Cart");
 return h("div",{class:"card",role:"link",tabindex:"0",onclick:go,onpointerdown:()=>prefetchP(p),onmouseenter:()=>prefetchP(p),onkeydown:e=>{if(e.key==="Enter")go()}},
  h("div",{class:"pic"},img?h("img",{src:img,alt:pn(p),loading:"lazy"}):(pn(p)||"?").charAt(0),
   !ok?h("span",{class:"tag out",text:"স্টক আউট"}):null,
   ok&&off?h("span",{class:"sv",text:"Save "+off+"%"}):null),
  h("h3",{text:pn(p),translate:"no"}),
  h("div",{class:"pr"},h("b",{},money(p.price)," ",h("small",{text:"টাকা"})),p.oldPrice>p.price?h("s",{text:money(p.oldPrice)}):null),
  act)}
function filtered(){
 const q=S.q.trim().toLowerCase();
 return active().filter(p=>(!S.cat||p.category===S.cat)&&(!q||(p.name||"").toLowerCase().includes(q)||(p.nameEn||"").toLowerCase().includes(q)||(p.code||"").toLowerCase().includes(q)||(p.category||"").toLowerCase().includes(q)))}
function emptyShop(){
 if(!S.loaded.products)return h("div",{class:"load",text:"লোড হচ্ছে…"});
 if(S.timeout)return h("div",{class:"empty"},h("b",{text:"ডেটা আনতে দেরি হচ্ছে"}),"ইন্টারনেট চেক করে একটু পরে আবার দেখুন।");
 if(S.noConfig)return h("div",{class:"empty"},h("b",{text:"সেটআপ বাকি আছে"}),"firebase-config.js ফাইলে Firebase তথ্য বসান (SETUP গাইড দেখুন)।");
 return h("div",{class:"empty"},h("b",{text:S.editor?"এখনো কোনো প্রোডাক্ট নেই":"নতুন প্রোডাক্ট শীঘ্রই আসছে"}),S.editor?h("div",{},"অ্যাডমিন প্যানেল থেকে প্রথম প্রোডাক্ট যোগ করুন।",h("br"),h("a",{class:"btn sm",style:"margin-top:12px",href:"#admin-panel",text:"প্রোডাক্ট যোগ করুন"})):"")}
function bnum(n){return String(n).replace(/\d/g,d=>"০১২৩৪৫৬৭৮৯"[d])}
function bnum(n){return String(n).replace(/\d/g,d=>"০১২৩৪৫৬৭৮৯"[d])}
function promoCfg(){const P=S.pay||{};if(!P.advOn)return null;const dsc=Math.max(0,Math.round(+P.advAmt)||0);if(!dsc)return null;return{dsc,adv:+P.advFix>0?Math.round(+P.advFix):0,P}}
function promoCard(){
 const v=h("video",{src:"promo%20(2).mp4",poster:"promo-poster.jpg",muted:true,loop:true,playsinline:true,autoplay:true,preload:"none","aria-label":"Gadget WIN ডেলিভারি অ্যানিমেশন",width:"720",height:"360"});
 v.muted=true;v.setAttribute("muted","");v.setAttribute("playsinline","");
 const go=()=>{if(LITE)return;const p=v.play();if(p&&p.catch)p.catch(()=>{})};
 if("IntersectionObserver" in window){new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)go();else v.pause()}),{threshold:.35}).observe(v)}else go();
 return h("div",{class:"offer-img"},v)}
function vOffer(){
 const c=promoCfg(),f=h("div",{},header(),backBtn("হোমে ফিরুন","#home"));
 if(!c){f.append(h("div",{class:"box empty"},h("b",{text:"এই অফারটি এখন চালু নেই"}),h("a",{class:"btn sm",href:"#shop",style:"margin-top:10px",text:"শপে যান"})));return f}
 const a=c.adv?bnum(c.adv)+"৳":"চার্জ",row=(t1,t2)=>h("div",{class:"of-r"},h("b",{text:t1}),h("span",{text:t2}));
 f.append(h("img",{class:"offer-big",src:"offer-banner.jpg",alt:"অগ্রিমে সরাসরি ছাড়"}),
  h("div",{class:"box"},h("h2",{text:(c.adv?bnum(c.adv)+"৳ অগ্রিমে ":"অগ্রিমে ")+bnum(c.dsc)+"৳ সরাসরি ছাড়!"}),h("p",{text:"ডেলিভারি চার্জ অগ্রিম পেমেন্ট করলে পণ্যের মূল দাম থেকে "+bnum(c.dsc)+" টাকা ছাড় পাবেন।"}),
   row("১. অগ্রিম "+a+" দিন","বিকাশ বা নগদ পেমেন্ট"),row("২. "+bnum(c.dsc)+"৳ সরাসরি ছাড়","পণ্যের মূল দাম থেকে কমবে"),row("৩. বাকি টাকা ডেলিভারিতে","পণ্য হাতে পেয়ে পরিশোধ")),
  h("a",{class:"btn",href:"#shop",style:"margin-top:6px",text:"শপে যান →"}));
 return f}
function fillGrid(el,list){el.replaceChildren();if(!list.length){el.style.display="block";el.append(S.q||S.cat?h("div",{class:"empty"},h("b",{text:"কিছু পাওয়া যায়নি"}),"অন্য নাম দিয়ে খুঁজুন।"):emptyShop());return}el.style.display="";const pr=S.q?null:promoCard();list.forEach((p,i)=>{if(pr&&(i===6||(i>6&&(i-6)%10===0)))el.append(promoCard());el.append(card(p))})}
function catRow(){
 const row=h("div",{class:"cats"}),track=h("div",{class:"ctrack"});row.append(track);
 const mk=(name,val,img)=>h("button",{class:"cat"+(S.cat===val?" on":""),style:"--y:"+(Math.round(-15*Math.sin(2*Math.PI*(48+110*(track.children.length))/440+0.6)*10)/10)+"px",onclick:()=>{S.cat=val;if(view()==="home")location.hash="shop";else render()}},h("div",{class:"c"},safeImg(img)?h("img",{src:safeImg(img),alt:""}):(val?name.charAt(0).toUpperCase():"সব")),name);
 track.append(mk("সব","",""));
 const names=S.cats.map(c=>c.name);
 S.cats.forEach(c=>track.append(mk(c.name,c.name,c.image)));
 [...new Set(active().map(p=>p.category).filter(Boolean))].filter(n=>!names.includes(n)).forEach(n=>track.append(mk(n,n,"")));
 const step=()=>{halt();const max=row.scrollWidth-row.clientWidth;if(max<=4)return;row.scrollTo({left:row.scrollLeft>=max-4?0:Math.min(max,row.scrollLeft+110),behavior:"smooth"})};
 const wrap=h("div",{class:"catwrap"},row,h("button",{class:"catnext","aria-label":"পরের ক্যাটাগরি",onclick:step},"›"));
 let anim=null,vis=true,rt=0,own=0;
 const mx=()=>row.scrollWidth-row.clientWidth,T=()=>Math.max(8000,mx()/0.028/0.92);
 const go=from=>{if(anim||!vis||document.hidden||!document.body.contains(row))return;const m=mx();if(m<=4)return;const d=T();
  own=Date.now();row.scrollLeft=0;
  anim=track.animate([{transform:"translateX(0)",offset:0},{transform:"translateX(0)",offset:.04},{transform:"translateX(-"+m+"px)",offset:.96},{transform:"translateX(-"+m+"px)",offset:1}],{duration:d,iterations:Infinity,direction:"alternate",easing:"linear"});
  anim.currentTime=(.04+.92*Math.min(1,Math.max(0,from/m)))*d};
 const halt=()=>{clearTimeout(rt);if(anim){const mt=new DOMMatrix(getComputedStyle(track).transform),off=-mt.m41;anim.cancel();anim=null;own=Date.now();row.scrollLeft=off}
  rt=setTimeout(()=>{if(!anim&&document.body.contains(row)){const sx=row.scrollLeft;go(sx)}},3500)};
 ["pointerdown","touchstart","wheel"].forEach(ev=>row.addEventListener(ev,halt,{passive:true}));
 row.addEventListener("scroll",()=>{if(!anim&&Date.now()-own>120)halt()},{passive:true});
 if("IntersectionObserver" in window)new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(anim){vis?anim.play():anim.pause()}else if(vis&&!rt)go(row.scrollLeft)}).observe(row);
 document.addEventListener("visibilitychange",()=>{if(anim)document.hidden?anim.pause():(vis&&anim.play())});
 if(!RM())setTimeout(()=>go(0),400);
 return wrap}
function heroSlide(){
 const G=["#9db2c8,#5f7a96,#3d5470","#ff9b7c,#e8644a,#c4452f","#8fa9d6,#5272a8,#344e7e","#a9dcc8,#6fb39b,#488a74","#e3e6ec,#b3b9c6,#868d9d"];
 const box=h("div",{class:"slide hx"});
 const bgs=G.map((g,i)=>{const c=g.split(",");return h("div",{class:"hxbg"+(i?"":" on"),style:"background:radial-gradient(circle at 50% 45%,"+c[0]+" 0%,"+c[1]+" 55%,"+c[2]+" 100%)"})});
 const its=G.map((_,i)=>h("div",{class:"hxi"},h("img",{src:"hx"+(i+1)+".webp",alt:"",decoding:"async"})));
 box.append(...bgs,...its);
 const n=G.length;let cur=0;
 const draw=()=>{its.forEach((el,i)=>{const k=(i-cur+n)%n;el.className="hxi "+(k===0?"a":k===1?"n":k===n-1?"p":"h")});bgs.forEach((b,i)=>b.classList.toggle("on",i===cur))};
 let hv=true;if("IntersectionObserver" in window)new IntersectionObserver(es=>{hv=es[0].isIntersecting}).observe(box);
 draw();clearInterval(window.__hx);
 if(!RM())window.__hx=setInterval(()=>{if(!document.body.contains(box)){clearInterval(window.__hx);return}if(!hv||document.hidden)return;cur=(cur+1)%n;draw()},3200);
 return box}
function slider(){
 const wrap=h("div",{});const sl=h("div",{class:"slider",id:"slider"});
 const items=["hx",...(S.banners.length?S.banners:[{image:"banner.jpg",title:"",sub:""}])];
 items.forEach(b=>{
  if(b==="hx"){sl.append(heroSlide());return}
  if(!b){sl.append(h("div",{class:"slide hero"},h("div",{class:"txt"},h("h2",{},"Smart ",h("em",{text:"Gadgets"}),h("br"),"Real Value"),h("p",{text:"ক্যাশ অন ডেলিভারি, হাতে পেয়ে চেক করে টাকা দিন"}),h("a",{class:"btn sm",href:"#shop",text:"এখনই কিনুন"})),h("div",{class:"big"},"COD",h("span",{text:"অ্যাডভান্স ছাড়াই"}))));return}
  const u=safeImg(b.image);
  const bp=b.pid?prod(b.pid):null;
  const s=h("div",{class:"slide"+(u?" img":" hero"),style:"background-color:#151515"+(bp?";cursor:pointer":""),...(bp?{role:"link",tabindex:"0",onclick:()=>{location.hash="p-"+bp.id},onkeydown:e=>{if(e.key==="Enter")location.hash="p-"+bp.id}}:{})},u?h("img",{class:"bg",src:u,alt:b.title||"ব্যানার"}):null,
   (b.title||b.sub)?h("div",{class:"txt"},b.title?h("h2",{text:b.title}):null,b.sub?h("p",{text:b.sub}):null):null,bp?h("span",{class:"bcta",text:"এখনই কিনুন ›"}):null);
  sl.append(s)});
 wrap.append(sl);
 if(items.length>1){const d=h("div",{class:"dots"});items.forEach((_,i)=>d.append(h("i",{class:i===0?"on":""})));wrap.append(d);
  sl.addEventListener("scroll",()=>{const i=Math.round(sl.scrollLeft/sl.clientWidth);S.slide=i;[...d.children].forEach((c,j)=>c.classList.toggle("on",j===i))},{passive:true})}
 return wrap}
let slideTimer=null;
function autoSlide(){clearInterval(slideTimer);const sl=$("slider");if(!sl||sl.children.length<2||RM())return;
 slideTimer=setInterval(()=>{const s=$("slider");if(!s){clearInterval(slideTimer);return}const n=(Math.round(s.scrollLeft/s.clientWidth)+1)%s.children.length;s.scrollTo({left:n*s.clientWidth,behavior:"smooth"})},5000)}
let driftT=null;
function autoDrift(){
 clearInterval(driftT);
 const g=$("grid");
 if(view()!=="home"||!g||RM())return;
 let hold=Date.now()+4000;
 const stop=()=>{hold=Date.now()+6000};
 ["touchstart","pointerdown","wheel","mouseenter","focusin"].forEach(ev=>g.addEventListener(ev,stop,{passive:true}));
 driftT=setInterval(()=>{
  const el=$("grid");if(!el||el!==g||view()!=="home"){clearInterval(driftT);return}
  const a=S.homeAll||[];if(a.length<=8||S.q.trim()||Date.now()<hold||Date.now()-(window.__sc||0)<9000||document.hidden)return;{const r=g.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return}
  g.classList.add("fade");
  setTimeout(()=>{if($("grid")!==g)return;S.homeOff=((S.homeOff||0)+2)%a.length;const n=a.length,o=S.homeOff;fillGrid(g,Array.from({length:8},(_,i)=>a[(o+i)%n]));g.classList.remove("fade")},400)},6000)}
function footer(){
 const m=S.main,p=S.pay,chips=[];
 const chip=(n,l)=>h("i",{},safeImg(l)?h("img",{src:safeImg(l),alt:n}):n);
 if(p.cod)chips.push(chip("Cash on Delivery",""));if(p.bkash&&p.bkashNo)chips.push(chip("bKash",p.bkashLogo));if(p.nagad&&p.nagadNo)chips.push(chip("Nagad",p.nagadLogo));
 return h("footer",{class:"foot"},
  h("div",{},h("h3",{text:m.shopName}),h("div",{text:m.tagline}),m.address?h("div",{style:"margin-top:8px",text:m.address}):null),
  h("div",{},h("h3",{text:"তথ্য"}),h("a",{href:"#about",text:"আমাদের সম্পর্কে"}),h("a",{href:"#delivery-return",text:"ডেলিভারি ও এক্সচেঞ্জ"}),h("a",{href:"#privacy",text:"প্রাইভেসি পলিসি"}),h("a",{href:"#terms",text:"শর্তাবলি"})),
  h("div",{},h("h3",{text:"যোগাযোগ"}),h("div",{class:"nrow"},"ফোন / WhatsApp: "+m.phone,cpBtn(m.phone)),h("a",{href:"https://wa.me/"+waNum(m.phone),target:"_blank",rel:"noopener",text:"WhatsApp-এ মেসেজ করুন"}),h("a",{href:"#contact",text:"আরও যোগাযোগ"}),m.facebook&&m.facebook.startsWith("https://")?h("a",{href:m.facebook,target:"_blank",rel:"noopener",text:"Facebook পেজ"}):null),
  h("div",{},h("h3",{text:"পেমেন্ট মেথড"}),h("div",{class:"pay"},chips)),
  h("div",{class:"copy",text:"© "+new Date().getFullYear()+" "+m.shopName+". সর্বস্বত্ব সংরক্ষিত।"}))}
function rvAdd(id){try{let a=JSON.parse(localStorage.getItem("gw-rv")||"[]").filter(x=>x!==id);a.unshift(id);localStorage.setItem("gw-rv",JSON.stringify(a.slice(0,10)))}catch(e){}}
function rvBox(){let a=[];try{a=JSON.parse(localStorage.getItem("gw-rv")||"[]")}catch(e){}
 const ps=a.map(id=>S.products.find(p=>p.id===id)).filter(p=>p&&p.active!==false&&inStock(p)).slice(0,6);
 if(!ps.length)return null;
 const g=h("div",{class:"grid rail"});ps.forEach(p=>g.append(card(p)));
 return h("div",{},h("div",{class:"sec"},h("h2",{text:"সম্প্রতি দেখেছেন"})),g)}
function vHome(){
 const f=h("div",{}),grid=h("div",{class:"grid",id:"grid"});
 const heading=h("h2",{text:"জনপ্রিয় প্রোডাক্ট"});
 const upd=()=>{const q=S.q.trim();heading.textContent=q?"সার্চ রেজাল্ট":"জনপ্রিয় প্রোডাক্ট";grid.className="grid";let l;if(q)l=filtered();else{const a=active().sort((x,y)=>(y.featured?1:0)-(x.featured?1:0)).slice(0,24);S.homeAll=a;const n=a.length,o=n>8?(S.homeOff||0)%n:0;l=n>8?Array.from({length:8},(_,i)=>a[(o+i)%n]):a}fillGrid(grid,l)};
 f.append(header(),searchBox(upd),slider(),
  h("div",{class:"sec"},h("h2",{text:"ক্যাটাগরি"})),catRow(),
  h("div",{class:"sec"},heading,h("a",{href:"#shop",text:"সব দেখুন"})),grid,
  h("div",{class:"trust"},h("div",{},h("b",{text:"ক্যাশ অন ডেলিভারি"}),"হাতে পেয়ে টাকা দিন"),h("div",{},h("b",{text:"চেক করে নিন"}),"ডেলিভারির সময় পণ্য দেখে নিন"),h("a",{href:"#about",class:"trl"},h("b",{text:"২৪ ঘণ্টায় এক্সচেঞ্জ"}),"ভুল বা ত্রুটিপূর্ণ হলে",h("span",{class:"more",text:"আমাদের সম্পর্কে দেখুন ›"})),h("div",{},h("b",{text:"সারা দেশে ডেলিভারি"}),"ঢাকা "+S.main.dhaka+" • বাইরে "+S.main.outside+" টাকা")),
  footer());
 upd();return f}
function vShop(){
 const f=h("div",{}),grid=h("div",{class:"grid",id:"grid"});
 const upd=()=>fillGrid(grid,filtered());
 f.append(header(),searchBox(upd),catRow(),h("div",{class:"sec"},h("h2",{text:S.cat||"সব প্রোডাক্ট"})),S.editor?h("button",{class:"btn wide",style:"margin-bottom:12px",onclick:()=>productForm(null,S.cat||"")},S.cat?"+ প্রোডাক্ট যোগ করুন ("+S.cat+" এ)":"+ প্রোডাক্ট যোগ করুন"):"",grid,footer());upd();return f}
function backBtn(t,href){return h("a",{class:"back",href:href||"#home"},ico("back"),t||"পেছনে")}
function stars(n){return "★".repeat(n)+"☆".repeat(5-n)}
let gal=0;
function vProduct(id){
 const p=prod(id);
 if(!p){return h("div",{},header(),backBtn("শপে ফিরুন","#shop"),S.loaded.products?h("div",{class:"empty"},h("b",{text:"প্রোডাক্টটি পাওয়া যায়নি"})):h("div",{class:"load",text:"লোড হচ্ছে…"}))}
 setTitle(pn(p)+" | "+S.main.shopName);
 trackOnce("pv"+p.id,"pv",{pid:String(p.id).slice(0,40),cat:String(p.category||"").slice(0,60)});
 const full=imgCache[p.id];if(!full&&p.n>0)loadImgs(p.id);
 const imgs=((full&&full.length)?full:(p.images&&p.images.length)?p.images:[p.thumb||p.image]).map(safeImg).filter(Boolean);
 if(gal>=imgs.length)gal=0;
 const main=h("div",{class:"main"},imgs[gal]?h("img",{src:imgs[gal],alt:pn(p),loading:"eager"}):(pn(p)||"?").charAt(0));
 const thumbs=imgs.length>1?h("div",{class:"thumbs"},imgs.map((u,i)=>h("button",{class:i===gal?"on":"","aria-label":"ছবি "+(i+1),onclick:()=>{gal=i;render(true)}},h("img",{src:u,alt:""})))):null;
 let q=1;const qv=h("span",{text:"1"});
 const off=p.oldPrice>p.price?Math.round((1-p.price/p.oldPrice)*100):0,ok=inStock(p);
 const specs=String(p.specs||"").split("\n").map(s=>s.trim()).filter(Boolean);
 const rv=S.reviews.filter(r=>r.productId===p.id);
 const avg=rv.length?(rv.reduce((a,b)=>a+b.rating,0)/rv.length):0;
 const info=h("div",{class:"info"},
  h("h1",{text:pn(p),translate:"no"}),
  p.code?h("div",{class:"pcode",text:"প্রোডাক্ট কোড: "+p.code}):null,
  rv.length?h("div",{},h("span",{class:"stars",text:stars(Math.round(avg))})," "+avg.toFixed(1)+" ("+rv.length+" রিভিউ)"):null,
  h("div",{class:"big-price"},money(p.price)," ",h("small",{text:"টাকা"}),p.oldPrice>p.price?h("s",{text:money(p.oldPrice)}):null,off?h("span",{class:"off",style:"margin-left:8px",text:off+"% ছাড়"}):null),
  h("div",{style:"margin-bottom:12px"},ok?h("span",{class:"pill ok",text:"স্টকে আছে"}):h("span",{class:"pill no",text:"স্টক আউট"}),p.category?h("span",{class:"pill",text:p.category}):null),
  (ok&&p.stock!=null&&p.stock!==""&&+p.stock>0&&+p.stock<=20)?h("div",{class:"lowst"},h("b",{text:"তাড়াতাড়ি করুন! মাত্র "+(+p.stock)+" টি স্টকে বাকি আছে"}),h("div",{class:"lbar"},h("i",{style:"width:"+Math.max(8,Math.round(+p.stock/20*100))+"%"}))):null,
  h("div",{class:"viewing",style:"display:none"}),
  ok?h("div",{class:"row",style:"margin-bottom:12px"},h("div",{class:"qty"},h("button",{"aria-label":"কমান",onclick:()=>{q=Math.max(1,q-1);qv.textContent=q}},"−"),qv,h("button",{"aria-label":"বাড়ান",onclick:()=>{q=Math.min(20,q+1);qv.textContent=q}},"+"))):null,
  h("div",{class:"b4"},
   ok?h("button",{class:"b4a",onclick:()=>{addCart(p.id,q);toast("কার্টে যোগ হয়েছে")}},"ADD TO CART"):null,
   ok?h("button",{class:"b4b",onclick:()=>{addCart(p.id,q);location.hash="checkout"}},"BUY NOW"):null,
   h("a",{class:"b4c",href:"https://wa.me/"+waNum(S.main.phone),target:"_blank",rel:"noopener",onclick:e=>{e.currentTarget.href="https://wa.me/"+waNum(S.main.phone)+"?text="+encodeURIComponent("আসসালামু আলাইকুম, আমি এই প্রোডাক্টটি অর্ডার করতে চাই:\n"+p.name+"\nপরিমাণ: "+q+"\nদাম: "+money(p.price*q)+" টাকা")}},"Order On WhatsApp"),
   h("a",{class:"b4d",href:"tel:"+String(S.main.phone).replace(/[^\d+]/g,"")},"Call For Order")),
  h("div",{class:"note nrow",style:"margin-top:8px"},"কল করতে না পারলে নম্বর: "+S.main.phone,cpBtn(S.main.phone)),
  h("a",{class:"note nlink",style:"margin-top:10px;display:block",href:"#about",text:"ক্যাশ অন ডেলিভারি • ডেলিভারির সময় চেক করে নিন • ২৪ ঘণ্টার মধ্যে এক্সচেঞ্জ ›"}));
 const f=h("div",{},header(),backBtn("শপে ফিরুন","#shop"),h("div",{class:"pd"},h("div",{class:"gal"},main,thumbs),info));
 startViewing(p.id,info.querySelector(".viewing"));
 const feats=autoFeatures(pd(p));
 if(feats.length)f.append(h("div",{class:"box feat"},h("h2",{text:"মূল বৈশিষ্ট্য"}),h("ul",{class:"ft",translate:"no"},feats.map(s=>h("li",{text:s})))));
 if(pd(p))f.append(h("div",{class:"box"},h("h2",{text:LANG==="en"&&p.descEn?"Description":"বিবরণ"}),h("div",{style:"white-space:pre-line",translate:"no",text:pd(p)})));
 if(specs.length)f.append(h("div",{class:"box"},h("h2",{text:"স্পেসিফিকেশন"}),h("ul",{class:"spec",translate:"no"},specs.map(s=>h("li",{text:s})))));
 f.append(reviewBox(p,rv));
 const others=active().filter(x=>x.id!==p.id),same=x=>p.category&&x.category===p.category;
 const rel=[...others.filter(same),...others.filter(x=>!same(x))].slice(0,12);
 if(rel.length){const g=h("div",{class:"grid rail"});rel.forEach(x=>g.append(card(x)));f.append(h("div",{class:"sec"},h("h2",{text:"আরও প্রোডাক্ট"})),g);railAuto(g)}
 f.append(footer());return f}
function reviewBox(p,rv){
 const b=h("div",{class:"box"},h("h2",{text:"কাস্টমার রিভিউ"}));
 if(!rv.length)b.append(h("p",{class:"note",text:"এখনো কোনো রিভিউ নেই। পণ্য হাতে পেলে প্রথম রিভিউ আপনি দিন।"}));
 rv.forEach(r=>b.append(h("div",{class:"rv"},h("span",{class:"stars",text:stars(r.rating)})," ",h("b",{text:r.name||"কাস্টমার"}),h("div",{text:r.text||""}),S.editor?h("button",{class:"btn sm red",style:"margin-top:6px",onclick:()=>confirmBox("রিভিউটি মুছবেন?",async()=>{try{await dbDel("reviews/"+r.id)}catch(e){toast("মোছা যায়নি")}})},"মুছুন"):null)));
 const msg=h("div",{class:"note",id:"rv-msg"});
 const nm=h("input",{id:"rv-name",placeholder:"আপনার নাম",maxlength:"40"}),sel=h("select",{id:"rv-rate"},[5,4,3,2,1].map(n=>h("option",{value:n,text:stars(n)}))),tx=h("textarea",{id:"rv-text",placeholder:"পণ্য সম্পর্কে আপনার অভিজ্ঞতা লিখুন",maxlength:"400"});
 b.append(h("div",{style:"margin-top:12px"},h("div",{class:"f2"},h("div",{class:"f"},nm),h("div",{class:"f"},sel)),h("div",{class:"f"},tx),
  h("button",{class:"btn sm dark",onclick:async()=>{
   if(!nm.value.trim()||tx.value.trim().length<5){msg.textContent="নাম ও রিভিউ লিখুন।";return}
   try{await dbSet("reviews/"+rid("r"),{productId:p.id,name:nm.value.trim().slice(0,40),rating:+sel.value,text:tx.value.trim().slice(0,400),createdAt:Date.now()});nm.value="";tx.value="";msg.textContent="ধন্যবাদ, রিভিউ যোগ হয়েছে।"}
   catch(e){msg.textContent="রিভিউ সেভ করতে Claude-এ সাইন ইন থাকতে হবে।"}}},"রিভিউ দিন"),msg));
 return b}
function addCart(id,n){const p=prod(id);if(!p)return;let q=(cart[id]||0)+n;if(p.stock!=null&&p.stock!==""&&+p.stock>0)q=Math.min(q,+p.stock);cart[id]=Math.min(q,20);saveCart();trackOnce("cart"+id,"cart",{pid:String(id).slice(0,40),cat:String(p.category||"").slice(0,60)});render(true)}
function cartItems(){const out=[];for(const id in cart){const p=prod(id);if(p)out.push({p,q:cart[id]})}return out}
function vCart(){
 const its=cartItems(),f=h("div",{},header(),h("div",{class:"sec",style:"margin-top:6px"},h("h2",{text:"আপনার কার্ট"})));
 if(!its.length){f.append(h("div",{class:"box empty"},h("b",{text:"কার্ট খালি"}),"পছন্দের প্রোডাক্ট কার্টে যোগ করুন।",h("br"),h("a",{class:"btn sm",style:"margin-top:12px",href:"#shop",text:"শপে যান"})));return f}
 const box=h("div",{class:"box"});let sub=0;
 its.forEach(({p,q})=>{sub+=p.price*q;const u=safeImg(p.thumb||(p.images||[])[0]||p.image);
  box.append(h("div",{class:"line"},h("div",{class:"t"},u?h("img",{src:u,alt:""}):p.name.charAt(0)),h("div",{class:"m"},h("b",{text:pn(p),translate:"no"}),h("div",{},tk(p.price))),
   h("div",{class:"qty"},h("button",{"aria-label":"কমান",onclick:()=>{if(q<=1)delete cart[p.id];else cart[p.id]=q-1;saveCart();render(true)}},"−"),h("span",{text:q}),h("button",{"aria-label":"বাড়ান",onclick:()=>addCart(p.id,1)},"+"))))});
 f.append(box,h("div",{class:"box"},h("div",{class:"sum"},h("div",{},h("span",{text:"সাবটোটাল"}),tk(sub)),h("div",{class:"note"},h("span",{text:"ডেলিভারি চার্জ চেকআউটে এলাকা অনুযায়ী যোগ হবে (ঢাকা "+S.main.dhaka+", বাইরে "+S.main.outside+" টাকা)"}))),
  h("a",{class:"btn wide",style:"margin-top:12px",href:"#checkout",text:"চেকআউট করুন"})));
 return f}
function vCheckout(){
 const its=cartItems();
 if(!its.length)return vCart();
 trackOnce("co","co",{});
 const sub=its.reduce((a,{p,q})=>a+p.price*q,0);
 const P=S.pay,pays=[];
 if(P.cod)pays.push(["cod","ক্যাশ অন ডেলিভারি","কোনো অ্যাডভান্স নেই। পণ্য হাতে পেয়ে চেক করে টাকা দিন।"]);
 const dsc=P.advOn?Math.max(0,Math.round(+P.advAmt)||0):0,dtxt=dsc?(" — "+money(dsc)+" টাকা পর্যন্ত ছাড়"):"",amt=(+P.advFix>0?money(P.advFix):(+S.main.dhaka===+S.main.outside?money(S.main.dhaka):money(S.main.dhaka)+" / "+money(S.main.outside)))+" টাকা অ্যাডভান্স করুন";
 if(P.bkash&&P.bkashNo)pays.push(["bkash","বিকাশে "+amt+dtxt,dsc?("আগে Send Money করলে পণ্যের দাম থেকে "+money(dsc)+" টাকা ছাড় পাবেন। বাকি টাকা পণ্য হাতে পেয়ে দেবেন।"):"আগে Send Money করুন। বাকি টাকা পণ্য হাতে পেয়ে দেবেন।"]);
 if(P.nagad&&P.nagadNo)pays.push(["nagad","নগদে "+amt+dtxt,dsc?("আগে Send Money করলে পণ্যের দাম থেকে "+money(dsc)+" টাকা ছাড় পাবেন। বাকি টাকা পণ্য হাতে পেয়ে দেবেন।"):"আগে Send Money করুন। বাকি টাকা পণ্য হাতে পেয়ে দেবেন।"]);
 if(!pays.some(x=>x[0]===draft.pay))draft.pay=pays.length?pays[0][0]:"cod";
 const f=h("div",{},header(),backBtn("কার্টে ফিরুন","#cart"),h("div",{class:"sec",style:"margin-top:0"},h("h2",{text:"চেকআউট"})));
 const bind=(k)=>e=>{draft[k]=e.target.value;if(k==="area")upTotals()};
 const fld=(id,k,label,props)=>h("div",{class:"f"},h("label",{for:id,text:label}),h(props.tag||"input",{id,value:draft[k],oninput:bind(k),...props.a}));
 const tot=h("div",{class:"sum"}),payBox=h("div",{});
 const calc=()=>{const d=delivery(draft.area),pre=draft.pay!=="cod",disc=pre?Math.min(dsc,sub):0,total=sub+d-disc,adv=pre?(+P.advFix>0?Math.min(Math.round(+P.advFix),total):d):0;return{d,disc,total,adv,due:total-adv}};
 function upTotals(){const c=calc();tot.replaceChildren(...[
   h("div",{},h("span",{text:"সাবটোটাল"}),tk(sub)),h("div",{},h("span",{text:"ডেলিভারি চার্জ"}),tk(c.d)),c.disc?h("div",{},h("span",{text:"অগ্রিম ছাড়"}),h("b",{style:"color:var(--ok)",text:"− "+money(c.disc)+" টাকা"})):null,h("div",{class:"tot"},h("span",{text:"মোট"}),tk(c.total)),
   draft.pay!=="cod"?h("div",{class:"note"},h("span",{text:"এখন Send Money: "+money(c.adv)+" টাকা • ডেলিভারির সময় দিন: "+money(c.due)+" টাকা"})):null].filter(Boolean));upPay()}
 function upPay(){payBox.replaceChildren();const c=calc();
  if(draft.pay==="bkash"||draft.pay==="nagad"){const b=draft.pay==="bkash",no=b?P.bkashNo:P.nagadNo,ty=b?P.bkashType:P.nagadType,nm=b?"bKash":"Nagad",plg=safeImg(b?P.bkashLogo:P.nagadLogo);
   payBox.append(h("div",{class:"paybox"},plg?h("img",{class:"plogo",src:plg,alt:nm}):null,h("div",{text:nm+" "+(ty==="Merchant"?"Merchant (Payment)":"Personal (Send Money)")+" নম্বর:"}),h("div",{class:"numrow"},h("div",{class:"num",text:no}),cpBtn(no)),
    h("div",{},"আপনার "+nm+" অ্যাপ থেকে এই নম্বরে অগ্রিম ",h("b",{text:money(c.adv)+" টাকা"})," "+(ty==="Merchant"?"Payment":"Send Money")+" করুন, তারপর নিচের বাটনে অর্ডার কনফার্ম করুন।"),
    h("div",{class:"note",style:"margin-top:6px",text:"বাকি "+money(c.due)+" টাকা পণ্য হাতে পেয়ে দেবেন।"}),
    P.extra?h("div",{class:"note",style:"margin-top:6px",text:P.extra}):null))}}
 const pl=h("div",{}),nm0=k=>k==="nagad"?"Nagad":"bKash";
 pays.forEach(([k,t,s])=>{const r=h("input",{type:"radio",name:"pay",id:"pay-"+k,value:k,checked:draft.pay===k,onchange:()=>{draft.pay=k;[...pl.children].forEach(c=>c.classList.toggle("on",c.dataset.k===k));upTotals()}});
  const lg=safeImg(k==="nagad"?P.nagadLogo:(k==="bkash"||k==="adv")?P.bkashLogo:"");
  pl.append(h("label",{class:"opt"+(draft.pay===k?" on":""),"data-k":k,for:"pay-"+k},r,h("span",{},h("b",{text:t}),h("small",{text:s})),lg?h("img",{class:"plogo",src:lg,alt:nm0(k)}):null))});
 if(!pays.length)pl.append(h("div",{class:"note",text:"পেমেন্ট মেথড এখনো সেট করা হয়নি।"}));
 const gsel=h("select",{id:"c-gender",onchange:bind("gender")},h("option",{value:"",text:"বলতে চাই না"}),h("option",{value:"male",text:"ছেলে"}),h("option",{value:"female",text:"মেয়ে"}));gsel.value=draft.gender||"";
 const err=h("div",{class:"err",id:"c-err",role:"alert"});
 const dsel=h("select",{id:"c-dist",onchange:e=>{draft.dist=e.target.value;draft.thana="";draft.area=draft.dist==="ঢাকা"?"dhaka":"outside";fillThana();upTotals();dnote.textContent=draft.dist?"ডেলিভারি চার্জ: "+money(delivery(draft.area))+" টাকা":""}},h("option",{value:"",text:"জেলা বেছে নিন"}),Object.keys(GEO).map(k=>h("option",{value:k,text:k})));dsel.value=draft.dist;
 const tsel=h("select",{id:"c-thana",onchange:e=>{draft.thana=e.target.value}});
 const fillThana=()=>{tsel.replaceChildren(h("option",{value:"",text:draft.dist?"থানা/উপজেলা বেছে নিন":"আগে জেলা বেছে নিন"}),...(GEO[draft.dist]||[]).map(k=>h("option",{value:k,text:k})),...(draft.dist?[h("option",{value:"অন্য",text:"অন্য (ঠিকানায় লিখুন)"})]:[]));tsel.disabled=!draft.dist;tsel.value=draft.thana||""};
 const dnote=h("div",{class:"note",style:"margin-top:4px",text:draft.dist?"ডেলিভারি চার্জ: "+money(delivery(draft.area))+" টাকা":""});fillThana();
 const btn=h("button",{class:"btn wide",onclick:async()=>{
  const d=draft;err.textContent="";
  if(d.name.trim().length<2)return err.textContent="আপনার নাম লিখুন।";
  if(!okPhone(d.phone))return err.textContent="সঠিক মোবাইল নম্বর দিন (যেমন 01XXXXXXXXX)।";
  if(!d.dist)return err.textContent="জেলা বেছে নিন।";
  if(!d.thana)return err.textContent="থানা/উপজেলা বেছে নিন।";
  if(d.addr.trim().length<5)return err.textContent="বাড়ির ঠিকানা লিখুন (গ্রাম/মহল্লা, রোড, বাড়ি নম্বর)।";
  btn.disabled=true;
  const c=calc(),dl=c.d,o={no:"GW"+String(Date.now()).slice(-7),items:its.map(({p,q})=>({id:p.id,name:p.name,code:p.code||"",price:p.price,qty:q})),subtotal:sub,delivery:dl,total:c.total,disc:c.disc,adv:c.adv,due:c.due,gender:d.gender||"",name:d.name.trim(),phone:d.phone.trim(),addr:(d.addr.trim()+", "+(d.thana==="অন্য"?"":d.thana+", ")+d.dist).slice(0,300),area:d.area,note:d.note.trim(),pay:d.pay,trx:"",sender:"",status:"new",createdAt:Date.now()};
  let saved=false;const oid=rid("o")+rnd();try{await dbSet("orders/"+oid,o);saved=true}catch(e){}if(saved){addMy(oid,o.no);pushNtfy(o).catch(()=>{});chimeOk()}
  S.lastOrder=o;S.lastSaved=saved;cart={};saveCart();draft.note="";draft.trx="";draft.sender="";location.hash="done"}},"অর্ডার কনফার্ম করুন");
 f.append(h("div",{class:"box"},h("h2",{text:"ডেলিভারি তথ্য"}),
  fld("c-name","name","নাম",{a:{autocomplete:"name",placeholder:"আপনার পূর্ণ নাম"}}),
  fld("c-phone","phone","মোবাইল নম্বর",{a:{inputmode:"tel",autocomplete:"tel",placeholder:"01XXXXXXXXX"}}),
  h("div",{class:"f"},h("label",{for:"c-dist",text:"জেলা"}),dsel,dnote),
  h("div",{class:"f"},h("label",{for:"c-thana",text:"থানা / উপজেলা"}),tsel),
  fld("c-addr","addr","বাড়ির ঠিকানা",{tag:"textarea",a:{placeholder:"গ্রাম/মহল্লা, রোড, বাড়ি নম্বর"}}),
  fld("c-note","note","নোট (ঐচ্ছিক)",{a:{placeholder:"কালার বা অন্য কিছু জানাতে চাইলে"}}),h("div",{class:"f"},h("label",{for:"c-gender",text:"আপনি (ঐচ্ছিক)"}),gsel)),
 h("div",{class:"box"},h("h2",{text:"পেমেন্ট মেথড"}),pl,payBox),
 h("div",{class:"box"},h("h2",{text:"অর্ডার সামারি"}),its.map(({p,q})=>h("div",{class:"line",style:"padding:6px 0"},h("div",{class:"m"},p.name+" × "+q),tk(p.price*q))),tot,err,h("div",{style:"margin-top:10px"},btn)));
 upTotals();return f}
function vDone(){
 const o=S.lastOrder;
 if(!o)return h("div",{},header(),h("div",{class:"empty box"},h("b",{text:"কোনো সাম্প্রতিক অর্ডার নেই"}),h("a",{class:"btn sm",style:"margin-top:10px",href:"#shop",text:"শপে যান"})));
 const lines=["নতুন অর্ডার "+o.no,"নাম: "+o.name,"মোবাইল: "+o.phone,"ঠিকানা: "+o.addr+(o.area==="outside"?" (ঢাকার বাইরে)":" (ঢাকা)"),"","পণ্য:",...o.items.map(i=>"- "+i.name+(i.code?" ["+i.code+"]":"")+" × "+i.qty+" = "+money(i.price*i.qty)+" টাকা"),"","সাবটোটাল: "+money(o.subtotal)+" টাকা","ডেলিভারি: "+money(o.delivery)+" টাকা",...(o.disc?["অগ্রিম ছাড়: -"+money(o.disc)+" টাকা"]:[]),"মোট: "+money(o.total)+" টাকা",...(o.pay!=="cod"?[(o.pay==="nagad"?"নগদে":"বিকাশে")+"  অগ্রিম: "+money(o.adv)+" টাকা Send Money করেছি","ডেলিভারির সময় দিতে হবে: "+money(o.due)+" টাকা"]:[]),"পেমেন্ট: "+(o.pay==="cod"?"ক্যাশ অন ডেলিভারি":payLabel(o))];
 if(o.note)lines.push("নোট: "+o.note);
 const url="https://wa.me/"+waNum(S.main.phone)+"?text="+encodeURIComponent(lines.join("\n"));
 const cg=S.lastSaved?h("div",{class:"box cong"},h("div",{class:"cf",text:"🎉"}),h("h2",{text:"অভিনন্দন, "+o.name+"!"}),h("p",{text:"আপনার অর্ডারটি কনফার্ম হয়েছে। আমাদের একজন প্রতিনিধি আপনার সাথে অতি শীঘ্রই যোগাযোগ করবে, আপনি একটু অপেক্ষায় থাকুন।"}),h("a",{class:"btn sm",href:"#track",text:"অর্ডারের অবস্থা দেখুন বা বাতিল করুন"})):null;
 return h("div",{},header(),cg,h("div",{class:"box",style:"text-align:center"},h("div",{class:"ok-ic",text:"✓"}),h("h2",{text:"অর্ডার তৈরি হয়েছে"}),h("p",{},"অর্ডার নম্বর: ",h("b",{text:o.no})),
  h("p",{text:"অর্ডার কনফার্ম করতে নিচের বাটনে চেপে WhatsApp-এ মেসেজটি পাঠিয়ে দিন। আমরা ফোন বা মেসেজে নিশ্চিত করব।"}),
  h("a",{class:"btn wa wide",href:url,target:"_blank",rel:"noopener",text:"WhatsApp-এ অর্ডার পাঠান"}),
  h("p",{class:"note",style:"margin-top:10px",text:S.lastSaved?"অর্ডারটি আমাদের সিস্টেমে সেভ হয়েছে।":"অর্ডারটি সিস্টেমে সেভ হয়নি, তাই WhatsApp-এ পাঠানো জরুরি।"}),
  h("p",{},"মোট: ",tk(o.total)),o.pay!=="cod"&&o.adv?h("p",{class:"note",text:"অগ্রিম "+money(o.adv)+" টাকা • ডেলিভারির সময় "+money(o.due)+" টাকা"}):null,h("a",{class:"btn sm ghost",href:"#home",text:"হোমে ফিরুন"})))}
const MYK="gw-my",STEPS=[["new","অর্ডার পেয়েছি"],["confirmed","কনফার্ম"],["processing","প্রসেসিং"],["shipped","পাঠানো হয়েছে"],["delivered","ডেলিভারি হয়েছে"]],CANCEL_MIN=60;
function myOrders(){try{return JSON.parse(lsGet(MYK)||"[]")}catch(e){return[]}}
function addMy(id,no){const a=myOrders().filter(x=>x.id!==id);a.unshift({id,no,at:Date.now()});try{lsSet(MYK,JSON.stringify(a.slice(0,20)))}catch(e){}TC.ts=0}
const TC={ts:0,rows:[]};
const OT_C=["#2f80ed","#8b5cf6","#f59e0b","#16a34a"],OT_L=["অর্ডার হয়েছে","কনফার্ম","প্যাকেজিং","ডেলিভারি"];
const OT_I=[
 '<path d="M9 4h6v3H9z"/><rect x="5" y="5" width="14" height="16" rx="2" fill="none"/><path d="M9 11h6M9 15h6"/>',
 '<circle cx="12" cy="12" r="8"/><path d="M8.5 12.5l2.4 2.4 4.6-5"/>',
 '<path d="M12 3l8 4v10l-8 4-8-4V7z"/><path d="M4 7l8 4 8-4M12 11v10"/>',
 '<rect x="2" y="7" width="11" height="9" rx="1"/><path d="M13 10h4l4 3v3h-8"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'];
function orderTl(o){
 const done=({new:1,confirmed:2,processing:3,shipped:3,delivered:4})[o.status]||1;
 const w=h("div",{class:"otl"});
 const rail=h("div",{class:"orail"});
 for(let i=0;i<3;i++){const sg=h("div",{class:"oseg",style:"left:"+((i+.5)*25)+"%;--c:"+OT_C[i+1]},h("i"));rail.append(sg)}
 const cols=h("div",{class:"ocols"});
 OT_L.forEach((l,i)=>{
  const st=i<done?"done":i===done?"cur":"todo";
  const ci=h("div",{class:"odot "+st,style:"--c:"+OT_C[i]});
  ci.innerHTML=st==="done"?'<svg viewBox="0 0 24 24"><path d="M6.5 12.5l3.6 3.6 7.4-8"/></svg>':"";
  const ic=h("div",{class:"oic "+st,style:"--c:"+OT_C[i]});ic.innerHTML='<svg viewBox="0 0 24 24">'+OT_I[i]+'</svg>';
  cols.append(h("div",{class:"ocol"},ci,ic,h("span",{text:l})))});
 w.append(rail,cols);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{rail.querySelectorAll(".oseg").forEach((sg,i)=>{if(done>i+1)sg.classList.add("on")})}));
 return w}
function trackCard(o){
 const cancelled=o.status==="cancelled",idx=Math.max(0,STEPS.findIndex(s=>s[0]===o.status)),left=CANCEL_MIN*60000-(Date.now()-(o.createdAt||0)),canC=["new","confirmed"].includes(o.status)&&left>0;
 const c=h("div",{class:"box"},h("div",{class:"row",style:"justify-content:space-between"},h("b",{text:o.no}),h("span",{class:"note",text:new Date(o.createdAt).toLocaleString("en-GB")})),
  h("div",{class:"note",text:(o.items||[]).map(i=>i.name+" ×"+i.qty).join(", ")}),h("div",{},"মোট: ",tk(o.total)));
 if(cancelled)c.append(h("div",{class:"err",style:"margin-top:8px;font-weight:600",text:"এই অর্ডারটি বাতিল হয়েছে"+(o.cancelBy==="customer"?" (আপনি বাতিল করেছেন)":"")}));
 else c.append(orderTl(o),h("div",{class:"note",text:"বর্তমান অবস্থা: "+STEPS[idx][1]}));
 if(canC)c.append(h("button",{class:"btn sm red",style:"margin-top:10px",onclick:()=>confirmBox("অর্ডার "+o.no+" বাতিল করবেন?",async()=>{try{await fdb.doc("orders/"+o.id).update({status:"cancelled",cancelledAt:Date.now(),cancelBy:"customer"});pushNtfyCancel(o).catch(()=>{});toast("অর্ডার বাতিল হয়েছে");TC.ts=0;render()}catch(e){toast("বাতিল করা যায়নি। WhatsApp-এ জানান।")}})},"অর্ডার বাতিল করুন"),h("div",{class:"note",text:"আর "+Math.ceil(left/60000)+" মিনিট পর্যন্ত বাতিল করা যাবে"}));
 else if(!cancelled&&o.status!=="delivered")c.append(h("div",{class:"note",style:"margin-top:8px"},"বাতিল করার সময় শেষ। বাতিল করতে চাইলে ",h("a",{href:"https://wa.me/"+waNum(S.main.phone),target:"_blank",rel:"noopener",text:"WhatsApp-এ জানান"})));
 return c}
function vTrack(){
 const f=h("div",{},header(),backBtn("হোমে ফিরুন","#home"),h("div",{class:"sec",style:"margin-top:0"},h("h2",{text:"আমার অর্ডার"})));
 const list=h("div",{});f.append(list);const mine=myOrders();
 if(!mine.length){list.append(h("div",{class:"empty box"},h("b",{text:"এই ফোনে কোনো অর্ডার পাওয়া যায়নি"}),h("p",{class:"note",text:"যে ফোন বা ব্রাউজার থেকে অর্ডার দিয়েছেন, সেখান থেকেই অবস্থা দেখা যাবে।"})));return f}
 const paint=rows=>{list.textContent="";if(!rows.length){list.append(h("div",{class:"empty box"},h("b",{text:"অর্ডার পাওয়া যায়নি"})));return}rows.forEach(o=>list.append(trackCard(o)));list.append(h("button",{class:"btn sm ghost",onclick:()=>{TC.ts=0;render()}},"রিফ্রেশ"))};
 if(Date.now()-TC.ts<15000&&TC.rows.length){paint(TC.rows);return f}
 list.append(h("div",{class:"load",text:"লোড হচ্ছে…"}));let tries=0;
 const load=async()=>{if(view()!=="track")return;if(!fdb){if(++tries<24)return setTimeout(load,500);list.textContent="";list.append(h("div",{class:"err",text:"লোড করা যায়নি। নেট চেক করে আবার চেষ্টা করুন।"}));return}
  const rows=[];for(const m of mine){try{const s=await fdb.doc("orders/"+m.id).get();if(s.exists)rows.push({...s.data(),id:m.id})}catch(e){}}
  TC.ts=Date.now();TC.rows=rows;if(view()==="track")paint(rows)};
 load();return f}
function vMenu(){
 const items=[["track","আমার অর্ডার"],["about","আমাদের সম্পর্কে"],["contact","যোগাযোগ"],["delivery-return","ডেলিভারি ও এক্সচেঞ্জ"],["privacy","প্রাইভেসি পলিসি"],["terms","শর্তাবলি"]];
 if(S.editor)items.push(["admin-panel","অ্যাডমিন প্যানেল"]);
 if(S.editor||lsGet("gw-owner")==="1")items.push(["login",S.editor?"লগআউট":"ওনার লগইন"]);
 return h("div",{},header(),installBox(),h("div",{class:"box menu"},items.map(([k,t])=>h("a",{href:"#"+k},t,h("span",{text:"›"})))),footer())}
function vPage(k){
 const m=S.main,P=(...a)=>a.map(t=>h("p",{text:t}));
 const T={
 about:["আমাদের সম্পর্কে",m.about?[h("p",{style:"white-space:pre-line",text:m.about})]:P(m.shopName+" একটি অনলাইন গ্যাজেট শপ। আমরা প্রতিটি অর্ডার নিজে কনফার্ম করে সারা বাংলাদেশে ক্যাশ অন ডেলিভারিতে পাঠাই।","পণ্য হাতে পেয়ে চেক করে টাকা দেওয়ার সুযোগ আছে, আর কোনো সমস্যা হলে ২৪ ঘণ্টার মধ্যে জানালে এক্সচেঞ্জের ব্যবস্থা আছে।")],
 contact:["যোগাযোগ",[h("p",{class:"nrow"},"ফোন / WhatsApp: "+m.phone,cpBtn(m.phone)),h("p",{},h("a",{class:"btn wa sm",href:"https://wa.me/"+waNum(m.phone),target:"_blank",rel:"noopener",text:"WhatsApp-এ মেসেজ করুন"})),m.facebook&&m.facebook.startsWith("https://")?h("p",{},h("a",{href:m.facebook,target:"_blank",rel:"noopener",text:"আমাদের Facebook পেজ"})):null,m.address?h("p",{text:"ঠিকানা: "+m.address}):null,h("p",{class:"note",text:"অর্ডার ও জিজ্ঞাসার জন্য সকাল থেকে রাত পর্যন্ত WhatsApp-এ মেসেজ দিন।"})]],
 "delivery-return":["ডেলিভারি ও এক্সচেঞ্জ",[h("h3",{text:"ডেলিভারি চার্জ"}),...P("ঢাকার ভেতরে "+m.dhaka+" টাকা এবং ঢাকার বাইরে "+m.outside+" টাকা।","অর্ডার কনফার্মের পর কুরিয়ারে পাঠানো হয়। এলাকাভেদে সময় আলাদা হতে পারে।"),h("h3",{text:"পেমেন্ট"}),...P("ক্যাশ অন ডেলিভারিতে কোনো অ্যাডভান্স লাগে না। চাইলে bKash বা Nagad-এ আগে পেমেন্টও করা যায় (যেগুলো চালু আছে)।"),h("h3",{text:"চেক করে নিন"}),...P("ডেলিভারি ম্যানের সামনে পার্সেল খুলে পণ্য দেখে নিন।"),h("h3",{text:"এক্সচেঞ্জ"}),...P("ভুল পণ্য বা ত্রুটিপূর্ণ পণ্য পেলে ২৪ ঘণ্টার মধ্যে WhatsApp-এ ছবিসহ জানান। আমরা এক্সচেঞ্জের ব্যবস্থা করব।")]],
 privacy:["প্রাইভেসি পলিসি",P("সাইটে কতজন আসছে বোঝার জন্য আমরা নাম-পরিচয় ছাড়া দেশ ও শহর (আইপি থেকে আনুমানিক, আইপি জমা রাখা হয় না) এবং কোন পেজ দেখা হলো তা গণনা করি।","অর্ডারের সময় আপনার নাম, মোবাইল নম্বর ও ঠিকানা শুধু অর্ডার প্রসেস ও ডেলিভারির জন্য ব্যবহার করা হয়।","আপনার তথ্য কোনো তৃতীয় পক্ষের কাছে বিক্রি করা হয় না। কুরিয়ার সার্ভিসকে ডেলিভারির জন্য প্রয়োজনীয় তথ্য দেওয়া হয়।","bKash/Nagad পিন বা পাসওয়ার্ড আমরা কখনো চাই না। কেউ চাইলে দেবেন না।")],
 terms:["শর্তাবলি",P("অর্ডার করার আগে পণ্যের নাম, দাম ও ডেলিভারি চার্জ দেখে নিন। অর্ডার কনফার্ম হলে আমরা ফোন বা WhatsApp-এ জানাব।","স্টক শেষ হয়ে গেলে অর্ডার বাতিল হতে পারে; সেক্ষেত্রে অগ্রিম পেমেন্ট ফেরত দেওয়া হবে।","দাম ও অফার আগাম নোটিশ ছাড়াই বদলাতে পারে।")]};
 const [t,body]=T[k];setTitle(t+" | "+m.shopName);
 return h("div",{},header(),backBtn("মেনু","#menu"),h("div",{class:"page"},h("h1",{text:t}),body),footer())}

/* ---------- admin ---------- */
function confirmBox(msg,yes){
 const host=$("modal-host");
 const close=()=>host.replaceChildren();
 host.replaceChildren(h("div",{class:"modal",role:"dialog","aria-modal":"true"},h("div",{class:"sheet",style:"max-width:380px;text-align:center"},h("h2",{text:msg}),h("div",{class:"row",style:"justify-content:center"},h("button",{class:"btn ghost",onclick:close},"না"),h("button",{class:"btn red",onclick:async()=>{close();await yes()}},"হ্যাঁ, মুছুন")))))}
async function setDoc(path,data,okMsg){try{await dbSet(path,data);toast(okMsg||"সেভ হয়েছে")}catch(e){toast("সেভ হয়নি। আবার চেষ্টা করুন।")}}
function vAdmin(){
 if(!S.editor)return vLogin();
 const f=h("div",{},header(),h("div",{class:"sec",style:"margin-top:6px"},h("h2",{text:"অ্যাডমিন প্যানেল"})));
 const tabs=[["dash","ড্যাশবোর্ড"],["products","প্রোডাক্ট"],["cats","ক্যাটাগরি"],["banners","ব্যানার"],["orders","অর্ডার"+(S.orders.filter(o=>o.status==="new").length?" ("+S.orders.filter(o=>o.status==="new").length+")":"")],["settings","সেটিংস"]];
 const aw=h("div",{class:"aw"}),ac=h("div",{class:"ac"});
 aw.append(h("div",{class:"tabs"},tabs.map(([k,t])=>h("button",{class:S.adminTab===k?"on":"",onclick:()=>{S.adminTab=k;render(true)}},t))));
 ac.append(({dash:aDash,products:aProducts,cats:aCats,banners:aBanners,orders:aOrders,settings:aSettings})[S.adminTab](),h("div",{style:"margin-top:14px"},h("a",{class:"btn sm ghost",href:"#login",text:"লগআউট"})));
 aw.append(ac);f.append(aw);return f}
function thumb(u,t){return h("div",{class:"t"},safeImg(u)?h("img",{src:safeImg(u),alt:""}):(t||"?").charAt(0))}
function railAuto(g){clearInterval(window.__rl);let pz=0;const stop=()=>{pz=Date.now()+5000};g.addEventListener("touchstart",stop,{passive:true});g.addEventListener("pointerdown",stop);g.addEventListener("mouseenter",stop);g.addEventListener("wheel",stop,{passive:true});
 if(RM())return;
 window.__rl=setInterval(()=>{if(!document.body.contains(g)){clearInterval(window.__rl);return}if(Date.now()<pz)return;const max=g.scrollWidth-g.clientWidth;if(max<=4)return;if(g.scrollLeft>=max-2)g.scrollLeft=0;else g.scrollLeft+=1},30)}
function prodLink(p){return location.origin+location.pathname+"#p-"+p.id}
function copyText(t,msg){const ok=()=>toast(msg||"কপি হয়েছে");
 const fb=()=>{try{const x=h("textarea",{style:"position:fixed;opacity:0"});x.value=t;document.body.append(x);x.select();document.execCommand("copy");x.remove();ok()}catch(e){prompt("কপি করুন:",t)}};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok).catch(fb);else fb()}
const cpBtn=(t)=>h("button",{type:"button",class:"cpy","aria-label":"কপি",onclick:e=>{e.preventDefault();e.stopPropagation();copyText(String(t).replace(/[^\d+]/g,"")||String(t),"নম্বর কপি হয়েছে")}},"কপি");
function copyLink(p){const u=prodLink(p);const ok=()=>toast("লিংক কপি হয়েছে");
 const fb=()=>{try{const t=h("textarea",{style:"position:fixed;opacity:0"});t.value=u;document.body.append(t);t.select();document.execCommand("copy");t.remove();ok()}catch(e){prompt("লিংকটি কপি করুন:",u)}};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(ok).catch(fb);else fb()}
function autoFeatures(d){
 const raw=String(d||"").split(/\r?\n/).map(s=>s.trim()).filter(Boolean),mk=/^([•\-–—*▪●✓✔✅☑►▶→➤◆■★✨🔹🔸👉]+|[০-৯0-9]{1,2}[.)।:])\s*/;
 const clean=s=>s.replace(mk,"").replace(/\s+/g," ").replace(/[:：]\s*$/,"").trim();
 let marked=raw.filter(s=>mk.test(s)).map(clean).filter(s=>s.length>=4&&s.length<=110);
 let out=marked;
 if(out.length<3){const kv=raw.map(clean).filter(s=>/^[^:：]{2,28}[:：]\s*\S/.test(s)&&s.length<=110);out=[...marked,...kv]}
 if(out.length<3){const sen=[];raw.forEach(l=>clean(l).split(/(?<=[।.!?])\s+/).forEach(x=>{x=x.trim();if(x.length>=8&&x.length<=100)sen.push(x)}));out=[...out,...sen]}
 const seen={};return out.filter(s=>{const k=s.toLowerCase();if(seen[k])return false;seen[k]=1;return true}).slice(0,8)}
function aProducts(){
 const b=h("div",{class:"box"},h("div",{class:"pcount"},h("b",{text:String(S.products.length)}),"টি প্রোডাক্ট যোগ করা আছে",S.products.some(p=>p.active===false)?h("span",{text:" ("+S.products.filter(p=>p.active!==false).length+"টি চালু)"}):null),h("button",{class:"btn wide",onclick:()=>productForm(null)},"+ নতুন প্রোডাক্ট যোগ করুন"));
 if(!S.products.length)b.append(h("p",{class:"note",style:"margin-top:10px",text:"এখনো কোনো প্রোডাক্ট নেই। উপরের বাটনে চাপ দিন।"}));
 S.products.forEach(p=>b.append(h("div",{class:"adm"},thumb(p.thumb||(p.images||[])[0]||p.image,p.name),h("div",{class:"m"},h("b",{text:p.name}),h("span",{class:"pill "+(p.active===false?"no":"ok"),text:p.active===false?"লুকানো":"চালু"}),h("span",{class:"pill",text:money(p.price)+" টাকা"}),h("span",{class:"pill",text:"স্টক: "+(p.stock==null||p.stock===""?"সীমাহীন":p.stock)})),
  h("button",{class:"btn sm ghost",onclick:async()=>{await ensureImgs(p.id);productForm(p)}},"এডিট"),h("button",{class:"btn sm lk",onclick:()=>copyLink(p)},"🔗 লিংক"),h("button",{class:"btn sm red","aria-label":"মুছুন",onclick:()=>confirmBox("\""+p.name+"\" মুছবেন?",()=>Promise.all([dbDel("products/"+p.id),dbDel("productimgs/"+p.id)]).then(()=>toast("মুছে গেছে")).catch(()=>toast("মোছা যায়নি")))},"মুছুন"))));
 return b}
function productForm(p,preCat){
 const host=$("modal-host");let imgs=p?[...(imgCache[p.id]||p.images||(p.image?[p.image]:[]))]:[];
 const close=()=>host.replaceChildren();
 const catList=[...new Set([...S.cats.map(c=>c.name),...S.products.map(x=>x.category).filter(Boolean)])];
 const v=(k,d)=>p&&p[k]!=null?p[k]:d;
 const strip=h("div",{class:"imgs"});
 const drawImgs=()=>{strip.replaceChildren(...imgs.map((u,i)=>h("div",{},h("img",{src:safeImg(u),alt:""}),h("button",{"aria-label":"সরান",onclick:()=>{imgs.splice(i,1);drawImgs()}},"×"))))};drawImgs();
 const msg=h("div",{class:"err",role:"alert"});
 const fi=h("input",{id:"pf-files",type:"file",accept:"image/*",multiple:true,onchange:async e=>{
  const fs=[...e.target.files];msg.textContent="ছবি আপলোড হচ্ছে…";
  try{for(const fl of fs){if(imgs.length>=6)break;imgs.push(await uploadImg(fl,800,.7));drawImgs()}msg.textContent=""}catch(er){msg.textContent=er.message||"আপলোড হয়নি"}e.target.value=""}});
 const F=(id,label,el)=>h("div",{class:"f"},h("label",{for:id,text:label}),el);
 const name=h("input",{id:"pf-name",value:v("name",""),maxlength:"120",placeholder:"প্রোডাক্টের নাম"}),code=h("input",{id:"pf-code",value:v("code",""),maxlength:"30",placeholder:"যেমন GW-101"});
 const price=h("input",{id:"pf-price",type:"number",inputmode:"numeric",min:"0",value:v("price","")}),old=h("input",{id:"pf-old",type:"number",inputmode:"numeric",min:"0",value:v("oldPrice","")});
 const cat=h("select",{id:"pf-cat"},h("option",{value:"",text:"ক্যাটাগরি বেছে নিন"}),catList.map(c=>h("option",{value:c,text:c}))),dl=null;cat.value=v("category",preCat||"");
 let touched=!!(p&&p.category)||!!preCat;cat.addEventListener("change",()=>{touched=true});
 const KW=[["Earbuds",/ear\s?buds?|airpods?|\bbuds\b|\btws\b|ইয়ারবাড|ইয়ারবাট/i],["Power Bank",/power\s?bank|পাওয়ার\s?ব্যাংক/i],["Mobile Accessories",/charger|cable|adapter|holder|phone stand|phone case|চার্জার|ক্যাবল/i],["Wooden Speaker",/wooden\s?speaker/i],["Showpieces",/showpiece|moon lamp|decor/i]];
 name.addEventListener("input",()=>{if(touched)return;const k=KW.find(([c,r])=>r.test(name.value)&&catList.includes(c));cat.value=k?k[0]:""});
 const stock=h("input",{id:"pf-stock",type:"number",inputmode:"numeric",min:"0",value:v("stock",""),placeholder:"ফাঁকা = সীমাহীন"});
 const desc=h("textarea",{id:"pf-desc",placeholder:"পণ্যের বিবরণ (শুধু সঠিক তথ্য লিখুন)"});desc.value=v("desc","");
 const nameEn=h("input",{id:"pf-nameEn",value:v("nameEn",""),maxlength:"120",placeholder:"Product name in English (optional)"});
 const descEn=h("textarea",{id:"pf-descEn",placeholder:"Description in English (optional)"});descEn.value=v("descEn","");
 const specs=h("textarea",{id:"pf-specs",placeholder:"প্রতি লাইনে একটি করে, যেমন:\nকালার: Black\nপাওয়ার: 1000W"});specs.value=v("specs","");
 const feat=h("input",{id:"pf-feat",type:"checkbox",checked:!!v("featured",false)}),act=h("input",{id:"pf-act",type:"checkbox",checked:v("active",true)!==false});
 const save=h("button",{class:"btn wide",onclick:async()=>{
  if(name.value.trim().length<2)return msg.textContent="প্রোডাক্টের নাম লিখুন।";
  if(!(+price.value>0))return msg.textContent="সঠিক দাম লিখুন।";
  if(!cat.value)return msg.textContent="ক্যাটাগরি বেছে নিন।";
  {const nk=t=>String(t||"").toLowerCase().replace(/\s+/g," ").trim(),cc=nk(code.value),nn=nk(name.value);
   const dup=S.products.find(x=>(!p||x.id!==p.id)&&((cc&&nk(x.code)===cc)||nk(x.name)===nn));
   if(dup)return msg.textContent="এই প্রোডাক্ট আগেই যোগ করা আছে: "+dup.name+(dup.code?" ("+dup.code+")":"")+"। আবার যোগ করা যাবে না।"}
  save.disabled=true;
  const d={name:name.value.trim(),nameEn:nameEn.value.trim(),descEn:descEn.value.trim(),code:code.value.trim().slice(0,30),price:Math.round(+price.value),oldPrice:old.value?Math.round(+old.value):0,category:cat.value.trim(),stock:stock.value===""?null:Math.max(0,Math.round(+stock.value)),desc:desc.value.trim(),specs:specs.value.trim(),thumb:imgs[0]?await thumbOf(imgs[0]):"",n:imgs.length,featured:feat.checked,active:act.checked,createdAt:p?p.createdAt||Date.now():Date.now()};
  try{const pid=p?p.id:rid("p");await dbSet("products/"+pid,d);await dbSet("productimgs/"+pid,{images:imgs});imgCache[pid]=imgs.slice();toast("প্রোডাক্ট সেভ হয়েছে");close()}catch(e){msg.textContent="সেভ হয়নি। আবার চেষ্টা করুন।";save.disabled=false}}},"সেভ করুন");
 host.replaceChildren(h("div",{class:"modal",role:"dialog","aria-modal":"true"},h("div",{class:"sheet"},h("h2",{text:p?"প্রোডাক্ট এডিট":"নতুন প্রোডাক্ট"}),
  F("pf-name","নাম (বাংলা)",name),F("pf-nameEn","Name (English)",nameEn),F("pf-code","প্রোডাক্ট কোড (ঐচ্ছিক)",code),h("div",{class:"f2"},F("pf-price","বিক্রয় মূল্য (টাকা)",price),F("pf-old","আগের দাম (ঐচ্ছিক)",old)),
  h("div",{class:"f2"},F("pf-cat","ক্যাটাগরি (নাম লিখলে নিজে সিলেক্ট হবে)",cat),F("pf-stock","স্টক সংখ্যা",stock)),
  h("div",{class:"f"},h("label",{for:"pf-files",text:"ছবি (সর্বোচ্চ ৬টি, প্রথমটি মূল ছবি)"}),strip,fi),
  F("pf-desc","বিবরণ (বাংলা)",desc),F("pf-descEn","Description (English)",descEn),F("pf-specs","স্পেসিফিকেশন",specs),
  h("label",{class:"chk",for:"pf-feat"},feat,"হোমে জনপ্রিয় হিসেবে আগে দেখান"),h("label",{class:"chk",for:"pf-act"},act,"দোকানে দেখান (বন্ধ করলে লুকানো থাকবে)"),
  msg,h("div",{class:"row",style:"margin-top:8px"},h("button",{class:"btn ghost",onclick:close},"বাতিল"),h("div",{style:"flex:1"},save)))))}
function aCats(){
 const b=h("div",{class:"box"},h("h2",{text:"ক্যাটাগরি (হোমের গোল আইকন)"}));
 let img="";const nm=h("input",{id:"ct-name",placeholder:"ক্যাটাগরির নাম"}),msg=h("div",{class:"err"});
 const pv=h("div",{class:"note",text:"ছবি ঐচ্ছিক"});
 const fi=h("input",{id:"ct-file",type:"file",accept:"image/*",onchange:async e=>{try{img=await uploadImg(e.target.files[0],300);pv.textContent="ছবি যোগ হয়েছে"}catch(er){msg.textContent=er.message||"আপলোড হয়নি"}}});
 b.append(h("div",{class:"f"},nm),h("div",{class:"f"},fi,pv),msg,h("button",{class:"btn sm",onclick:()=>{const n=nm.value.trim();if(!n)return msg.textContent="নাম লিখুন।";if(S.cats.some(c=>c.name===n))return msg.textContent="এই ক্যাটাগরি আছে।";setDoc("settings/cats",{list:[...S.cats,{name:n,image:img}]})}},"যোগ করুন"));
 S.cats.forEach((c,i)=>b.append(h("div",{class:"adm"},thumb(c.image,c.name),h("div",{class:"m"},h("b",{text:c.name})),h("button",{class:"btn sm red",onclick:()=>confirmBox("\""+c.name+"\" ক্যাটাগরি মুছবেন?",()=>setDoc("settings/cats",{list:S.cats.filter((_,j)=>j!==i)},"মুছে গেছে"))},"মুছুন"))));
 return b}
function aBanners(){
 const b=h("div",{class:"box"},h("h2",{text:"হোম ব্যানার"}),h("p",{class:"note",text:"ব্যানার না দিলে ডিফল্ট ব্যানার দেখাবে। ভালো সাইজ: ১৯২০×৬৪০ বা ১০৮০×৫৪০।"}));
 let img="";const pidSel=h("select",{id:"bn-pid"},h("option",{value:"",text:"ক্লিক করলে কোনো লিংক নেই"}),...S.products.map(p=>h("option",{value:p.id,text:"→ "+p.name})));
 const t=h("input",{id:"bn-title",placeholder:"শিরোনাম (ঐচ্ছিক)"}),s=h("input",{id:"bn-sub",placeholder:"ছোট লেখা (ঐচ্ছিক)"}),msg=h("div",{class:"err"}),pv=h("div",{class:"note"});
 const fi=h("input",{id:"bn-file",type:"file",accept:"image/*",onchange:async e=>{try{pv.textContent="আপলোড হচ্ছে…";img=await uploadImg(e.target.files[0],1920);pv.textContent="ছবি যোগ হয়েছে"}catch(er){msg.textContent=er.message||"আপলোড হয়নি";pv.textContent=""}}});
 b.append(h("div",{class:"f"},fi,pv),h("div",{class:"f"},t),h("div",{class:"f"},s),h("div",{class:"f"},h("label",{for:"bn-pid",text:"ব্যানারে ক্লিক করলে যে প্রোডাক্টে যাবে"}),pidSel),msg,h("button",{class:"btn sm",onclick:()=>{if(!img&&!t.value.trim())return msg.textContent="ছবি বা শিরোনাম দিন।";setDoc("banners/"+rid("b"),{image:img,title:t.value.trim(),sub:s.value.trim(),pid:pidSel.value||"",order:Date.now()},"ব্যানার যোগ হয়েছে")}},"ব্যানার যোগ করুন"));
 S.banners.forEach(x=>b.append(h("div",{class:"adm"},thumb(x.image,x.title),h("div",{class:"m"},h("b",{text:x.title||"(শিরোনাম নেই)"}),h("select",{style:"margin-top:6px;max-width:100%","aria-label":"লিংক",onchange:e=>fdb.doc("banners/"+x.id).update({pid:e.target.value}).then(()=>toast("লিংক সেভ হয়েছে")).catch(()=>toast("সেভ হয়নি"))},h("option",{value:"",text:"লিংক নেই"}),...S.products.map(p=>h("option",{value:p.id,text:"→ "+p.name,selected:String(x.pid)===String(p.id)})))),h("button",{class:"btn sm red",onclick:()=>confirmBox("ব্যানারটি মুছবেন?",()=>dbDel("banners/"+x.id).then(()=>toast("মুছে গেছে")).catch(()=>toast("মোছা যায়নি")))},"মুছুন"))));
 return b}
const STAT={new:"নতুন",confirmed:"কনফার্ম",processing:"প্রসেসিং",shipped:"পাঠানো হয়েছে",delivered:"ডেলিভারি হয়েছে",cancelled:"বাতিল"};
function aOrders(){
 const b=h("div",{class:"box"},h("h2",{text:"অর্ডার ("+S.orders.length+")"}));
 if(!S.orders.length)b.append(h("p",{class:"note",text:"এখনো কোনো অর্ডার আসেনি। অর্ডার এখানে জমা হবে, সাথে কাস্টমার WhatsApp-এও মেসেজ পাঠাবে।"}));
 S.orders.forEach(o=>{
  const st=h("select",{id:"os-"+o.id,"aria-label":"স্ট্যাটাস",onchange:e=>fdb.doc("orders/"+o.id).update({status:e.target.value}).then(()=>toast("স্ট্যাটাস আপডেট হয়েছে")).catch(()=>toast("আপডেট হয়নি"))},Object.entries(STAT).map(([k,t])=>h("option",{value:k,text:t,selected:o.status===k})));
  b.append(h("div",{class:"rv"},h("div",{class:"row",style:"justify-content:space-between"},h("b",{text:o.no}),h("span",{class:"note",text:new Date(o.createdAt).toLocaleString("en-GB")})),
   h("div",{text:o.name+" • "+o.phone}),h("div",{class:"note",text:o.addr+(o.area==="outside"?" (ঢাকার বাইরে)":" (ঢাকা)")}),
   h("div",{},(o.items||[]).map(i=>h("div",{text:i.name+(i.code?" ["+i.code+"]":"")+" × "+i.qty}))),
   h("div",{},"মোট: ",tk(o.total)," ",h("span",{class:"pill",text:payLabel(o)}),o.pay!=="cod"&&o.adv!=null&&o.due!=null?h("span",{class:"pill",text:"ডেলিভারিতে: "+money(o.due)}):null,o.gender?h("span",{class:"pill",text:o.gender==="male"?"ছেলে":"মেয়ে"}):null,o.trx?h("span",{class:"pill",text:"TrxID: "+o.trx}):null,o.sender?h("span",{class:"pill",text:"পাঠিয়েছে: "+o.sender}):null,o.cancelBy==="customer"?h("span",{class:"pill no",text:"গ্রাহক বাতিল করেছেন"}):null),
   o.note?h("div",{class:"note",text:"নোট: "+o.note}):null,
   h("div",{class:"row",style:"margin-top:8px"},h("div",{style:"flex:1;min-width:150px"},st),h("a",{class:"btn sm wa",href:"https://wa.me/"+waNum(o.phone),target:"_blank",rel:"noopener",text:"WhatsApp"}),h("button",{class:"btn sm red",onclick:()=>confirmBox("অর্ডার "+o.no+" মুছবেন?",()=>dbDel("orders/"+o.id).then(()=>toast("মুছে গেছে")).catch(()=>toast("মোছা যায়নি")))},"মুছুন"))))});
 return b}
function aSettings(){
 const m=S.main,P=S.pay,f=h("div",{});
 let logo=m.logo||"",bl=P.bkashLogo||"",nl=P.nagadLogo||"";
 const T=(id,v,ph,t)=>h("input",{id,value:v||"",placeholder:ph||"",type:t||"text"});
 const F=(id,l,el)=>h("div",{class:"f"},h("label",{for:id,text:l}),el);
 const up=(id,set,max,note)=>{const n=h("div",{class:"note",text:note||""});return h("div",{},h("input",{id,type:"file",accept:"image/*",onchange:async e=>{try{n.textContent="আপলোড হচ্ছে…";set(await uploadImg(e.target.files[0],max));n.textContent="ছবি যোগ হয়েছে। নিচে সেভ চাপুন।"}catch(er){n.textContent=er.message||"আপলোড হয়নি"}}}),n)};
 const sn=T("s-name",m.shopName),tg=T("s-tag",m.tagline),ph=T("s-phone",m.phone,"01XXXXXXXXX","tel"),ad=T("s-addr",m.address),fb=T("s-fb",m.facebook,"https://facebook.com/..."),an=T("s-ann",m.announce,"ফাঁকা রাখলে ডেলিভারি চার্জ দেখাবে"),ab=h("textarea",{id:"s-about"});ab.value=m.about||"";
 const dh=T("s-dh",m.dhaka,"","number"),ou=T("s-out",m.outside,"","number");
 const msg=h("div",{class:"err"});
 const nst=("Notification" in window)?Notification.permission:"na";
 f.append(h("div",{class:"box"},h("h2",{text:"নতুন অর্ডারের নোটিফিকেশন"}),
  h("p",{class:"note",text:nst==="granted"?"চালু আছে। অ্যাডমিন হিসেবে লগইন করা অবস্থায় অ্যাপ বা সাইট খোলা (ব্যাকগ্রাউন্ডেও চলছে) থাকলে নতুন অর্ডারে আওয়াজ, ভাইব্রেশন ও নোটিফিকেশন আসবে।":nst==="denied"?"ব্রাউজারে বন্ধ করা আছে। ফোনের সেটিংস → অ্যাপ → Gadget WIN → নোটিফিকেশন চালু করুন।":nst==="na"?"এই ব্রাউজারে নোটিফিকেশন সাপোর্ট নেই।":"নিচের বাটন চাপলে ফোন অনুমতি চাইবে, সেখানে Allow দিন।"}),
  nst==="default"?h("button",{class:"btn sm",onclick:async()=>{try{const r=await Notification.requestPermission();toast(r==="granted"?"নোটিফিকেশন চালু হয়েছে":"চালু হয়নি");beep();render(true)}catch(e){toast("চালু হয়নি")}}},"নোটিফিকেশন চালু করুন"):null,
  nst==="granted"?h("button",{class:"btn sm ghost",onclick:()=>{notifyOrder({no:"TEST",name:"টেস্ট",total:0})}},"টেস্ট নোটিফিকেশন পাঠান"):null,
  h("h3",{text:"ফোনে নোটিফিকেশন (অ্যাপ বন্ধ থাকলেও)",style:"margin-top:16px"}),
  h("p",{class:"note",text:"ntfy অ্যাপে এই টপিকের নামে Subscribe করুন:"}),
  h("div",{class:"pcode",text:NTFY,style:"user-select:all;word-break:break-all"}),
  h("div",{class:"row",style:"margin-top:8px"},h("button",{class:"btn sm",onclick:()=>{pushNtfy({},true).then(r=>toast(r.ok?"টেস্ট পাঠানো হয়েছে":"পাঠানো যায়নি ("+r.status+")")).catch(e=>toast("পাঠানো যায়নি: "+(e&&e.message||"নেট/ব্লক")))}},"ntfy টেস্ট পাঠান"))));
 f.append(h("div",{class:"box"},h("h2",{text:"দোকানের তথ্য"}),F("s-name","দোকানের নাম",sn),F("s-tag","ট্যাগলাইন",tg),F("s-phone","ফোন / WhatsApp নম্বর",ph),F("s-addr","ঠিকানা (ঐচ্ছিক)",ad),F("s-fb","Facebook পেজ লিংক",fb),F("s-ann","ওপরের ঘোষণা বার",an),F("s-about","আমাদের সম্পর্কে (ঐচ্ছিক)",ab),
  h("div",{class:"f2"},F("s-dh","ঢাকায় ডেলিভারি চার্জ",dh),F("s-out","ঢাকার বাইরে ডেলিভারি চার্জ",ou)),
  h("div",{class:"f"},h("label",{for:"s-logo",text:"লোগো"}),up("s-logo",u=>logo=u,400,"গোল করে দেখানো হবে। বর্গাকার ছবি ভালো।"))));
 const cod=h("input",{id:"p-cod",type:"checkbox",checked:P.cod}),bk=h("input",{id:"p-bk",type:"checkbox",checked:P.bkash}),ng=h("input",{id:"p-ng",type:"checkbox",checked:P.nagad});
 const bn=T("p-bkno",P.bkashNo,"01XXXXXXXXX","tel"),nn=T("p-ngno",P.nagadNo,"01XXXXXXXXX","tel");
 const bt=h("select",{id:"p-bkt"},h("option",{value:"Personal",text:"Personal (Send Money)"}),h("option",{value:"Merchant",text:"Merchant (Payment)"})),nt=h("select",{id:"p-ngt"},h("option",{value:"Personal",text:"Personal (Send Money)"}),h("option",{value:"Merchant",text:"Merchant (Payment)"}));bt.value=P.bkashType;nt.value=P.nagadType;
 const ex=T("p-extra",P.extra,"যেমন: Reference-এ আপনার নাম লিখুন");
 const ao=h("input",{id:"p-adv",type:"checkbox",checked:!!P.advOn}),aa=T("p-advamt",P.advAmt,"125","number"),af=T("p-advfix",P.advFix==null?99:P.advFix,"99","number");
 f.append(h("div",{class:"box"},h("h2",{text:"পেমেন্ট মেথড"}),
  h("p",{class:"note",text:"এটি ম্যানুয়াল পেমেন্ট: কাস্টমার আপনার নম্বরে টাকা পাঠিয়ে TrxID দেয়, আপনি নিজে মিলিয়ে অর্ডার কনফার্ম করবেন। অটো গেটওয়ে নয়।"}),
  h("label",{class:"chk",for:"p-cod"},cod,"ক্যাশ অন ডেলিভারি চালু"),
  h("label",{class:"chk",for:"p-bk"},bk,"bKash চালু"),F("p-bkno","bKash নম্বর",bn),F("p-bkt","bKash ধরন",bt),h("div",{class:"f"},h("label",{for:"p-bklogo",text:"bKash লোগো (ঐচ্ছিক, আপনার নিজের ফাইল)"}),up("p-bklogo",u=>bl=u,300)),
  h("label",{class:"chk",for:"p-ng"},ng,"Nagad চালু"),F("p-ngno","Nagad নম্বর",nn),F("p-ngt","Nagad ধরন",nt),h("div",{class:"f"},h("label",{for:"p-nglogo",text:"Nagad লোগো (ঐচ্ছিক)"}),up("p-nglogo",u=>nl=u,300)),
  F("p-extra","কাস্টমারের জন্য অতিরিক্ত নির্দেশনা",ex),
  h("h2",{style:"margin-top:16px",text:"অগ্রিম দিলে ছাড়"}),h("label",{class:"chk",for:"p-adv"},ao,"বিকাশ/নগদে অগ্রিম দিলে ছাড় দেখাও"),F("p-advfix","অগ্রিম কত টাকা Send Money করবে (০ দিলে ডেলিভারি চার্জ)",af),F("p-advamt","ছাড়ের পরিমাণ (টাকা)",aa),
  h("p",{class:"note",text:"চালু করলে চেকআউটে নতুন অপশন আসবে। কাস্টমার শুধু অগ্রিমের টাকা বিকাশে দেবে, মোট দামে এই ছাড় পাবে, বাকি টাকা পণ্য হাতে পেয়ে দেবে। মনে রাখুন ঢাকায় ডেলিভারি চার্জ "+m.dhaka+" ও বাইরে "+m.outside+" টাকা, ছাড় এর চেয়ে বেশি হলে বাড়তি অংশ আপনার লোকসান।"})));
 f.append(msg,h("button",{class:"btn wide",onclick:async()=>{
  if(!okPhone(ph.value))return msg.textContent="সঠিক ফোন নম্বর দিন।";
  if(bk.checked&&!okPhone(bn.value))return msg.textContent="bKash নম্বর সঠিকভাবে দিন।";
  if(ng.checked&&!okPhone(nn.value))return msg.textContent="Nagad নম্বর সঠিকভাবে দিন।";
  if(ao.checked&&!((bk.checked&&okPhone(bn.value))||(ng.checked&&okPhone(nn.value))))return msg.textContent="অগ্রিম ছাড়ের জন্য bKash বা Nagad চালু করে নম্বর দিন।";
  if(fb.value.trim()&&!fb.value.trim().startsWith("https://"))return msg.textContent="Facebook লিংক https:// দিয়ে শুরু হতে হবে।";
  msg.textContent="";
  await setDoc("settings/main",{shopName:sn.value.trim()||"Gadget WIN",tagline:tg.value.trim(),phone:ph.value.trim(),address:ad.value.trim(),facebook:fb.value.trim(),announce:an.value.trim(),about:ab.value.trim(),dhaka:Math.max(0,+dh.value||0),outside:Math.max(0,+ou.value||0),logo});
  await setDoc("settings/pay",{cod:cod.checked,bkash:bk.checked,bkashNo:bn.value.trim(),bkashType:bt.value,nagad:ng.checked,nagadNo:nn.value.trim(),nagadType:nt.value,bkashLogo:bl,nagadLogo:nl,extra:ex.value.trim(),advOn:ao.checked,advAmt:Math.max(0,Math.round(+aa.value||0)),advFix:Math.max(0,Math.round(+af.value||0))},"সব সেটিংস সেভ হয়েছে")}},"সেটিংস সেভ করুন"));
 return f}

/* ---------- dashboard ---------- */
const COLORS=["#ff7a00","#121212","#ffb066","#8a867c","#ffd9b3","#d96400"];
const dkeys=n=>Array.from({length:n},(_,i)=>dayKey(Date.now()-(n-1-i)*864e5));
const svgBox=html=>{const s=document.createElement("span");s.style.display="block";s.innerHTML=html;return s};
const pct=(a,b)=>b?Math.round(a/b*100):0;
const advGot=o=>o.adv!=null?+o.adv:(o.pay&&o.pay!=="cod"?+o.total:0);
const payLabel=o=>o.pay==="cod"?"COD":o.pay==="adv"?"bKash (চার্জ অগ্রিম)":(o.pay==="nagad"?"Nagad":"bKash")+(o.adv!=null?" (চার্জ অগ্রিম)":"");
const topList=(map,n)=>Object.entries(map).sort((a,b)=>b[1]-a[1]).slice(0,n);
const dmy=k=>k.slice(8)+"/"+k.slice(5,7);
const shiftDay=(k,n)=>new Date(Date.parse(k+"T00:00:00Z")+n*864e5).toISOString().slice(0,10);
const keysBetween=(a,b)=>{const o=[];let k=a;for(let i=0;i<92&&k<=b;i++){o.push(k);k=shiftDay(k,1)}return o};
const delta=(a,b)=>b?Math.round((a-b)/b*100):(a?100:0);
function dlPill(a,b){if(!S.cmp)return null;const p=delta(a,b);return h("span",{class:"dl "+(p>=0?"up":"dn"),title:"আগের সময়: "+money(b)},(p>=0?"▲ ":"▼ ")+Math.abs(p)+"%")}
function animNums(root,key){if(S.animKey===key)return;S.animKey=key;if(RM())return;
 root.querySelectorAll("[data-n]").forEach(el=>{const to=+el.dataset.n,suf=el.dataset.s||"",t0=performance.now();const st=t=>{const p=Math.min(1,(t-t0)/700),e=1-Math.pow(1-p,3);el.textContent=money(Math.round(to*e))+suf;if(p<1&&el.isConnected)requestAnimationFrame(st)};requestAnimationFrame(st)})}
function chartX(series,labels,o){o=o||{};
 const W=320,H=150,pl=8,pr=8,pt=12,pb=22,n=labels.length,mx=Math.max(1,...series.flatMap(s=>s.vals)),fm=o.fmt||(v=>money(v));
 const x=i=>pl+(n<2?(W-pl-pr)/2:i*(W-pl-pr)/(n-1)),y=v=>pt+(H-pt-pb)*(1-v/mx);
 let g="";[0,.5,1].forEach(f=>{const yy=pt+(H-pt-pb)*f;g+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+yy+'" y2="'+yy+'" stroke="#eee8dd"/>'});
 const fr=o.fresh?" draw":"";let body="";
 series.forEach(s=>{const d=s.vals.map((v,i)=>(i?"L":"M")+x(i).toFixed(1)+","+y(v).toFixed(1)).join(" ");
  if(s.dash)body+='<path d="'+d+'" fill="none" stroke="'+s.color+'" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round" opacity=".7"/>';
  else{body+='<path class="ar'+fr+'" d="'+d+" L"+x(n-1).toFixed(1)+","+(H-pb)+" L"+x(0).toFixed(1)+","+(H-pb)+' Z" fill="'+s.color+'" fill-opacity=".13"/><path class="ln'+fr+'" pathLength="1" d="'+d+'" fill="none" stroke="'+s.color+'" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>'}});
 const idx=[0,Math.floor((n-1)/2),n-1].filter((v,i,a)=>a.indexOf(v)===i);
 const lab=idx.map(i=>'<text x="'+x(i).toFixed(1)+'" y="'+(H-6)+'" font-size="10" fill="#8a867c" text-anchor="'+(n<2?"middle":i===0?"start":i===n-1?"end":"middle")+'">'+labels[i]+'</text>').join("");
 const wrap=h("div",{class:"cx"}),holder=svgBox('<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="'+(o.label||"চার্ট")+'">'+g+body+lab+'<line class="vl" y1="'+pt+'" y2="'+(H-pb)+'" stroke="#121212" stroke-opacity=".25" style="display:none"/>'+series.map((s,k)=>'<circle class="hd" r="4.5" fill="#fff" stroke="'+s.color+'" stroke-width="2.5" style="display:none"/>').join("")+'</svg>');
 const svg=holder.firstChild,vl=svg.querySelector(".vl"),hds=[...svg.querySelectorAll(".hd")],tip=h("div",{class:"tip"});
 wrap.append(holder,tip);
 const show=e=>{const r=svg.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*W;let i=n<2?0:Math.round((px-pl)/((W-pl-pr)/(n-1)));i=Math.max(0,Math.min(n-1,i));
  vl.setAttribute("x1",x(i));vl.setAttribute("x2",x(i));vl.style.display="";
  series.forEach((s,k)=>{hds[k].setAttribute("cx",x(i));hds[k].setAttribute("cy",y(s.vals[i]));hds[k].style.display=""});
  tip.replaceChildren(h("b",{text:labels[i]}),...series.map(s=>h("div",{},h("i",{style:"background:"+s.color}),(s.name?s.name+": ":"")+fm(s.vals[i]))));
  tip.style.left=Math.max(14,Math.min(86,x(i)/W*100))+"%";tip.style.opacity=1};
 const hide=()=>{vl.style.display="none";hds.forEach(d=>d.style.display="none");tip.style.opacity=0};
 svg.addEventListener("pointermove",show);svg.addEventListener("pointerdown",show);svg.addEventListener("pointerleave",hide);svg.addEventListener("pointerup",e=>{if(e.pointerType!=="mouse")setTimeout(hide,1800)});
 return wrap}
function barList(rows,total,empty){const w=h("div",{});if(!rows.length){w.append(h("p",{class:"note",text:empty||"এখনো তথ্য নেই"}));return w}
 rows.forEach(([k,v])=>w.append(h("div",{class:"bar"},h("div",{class:"l"},h("span",{text:k}),h("b",{text:v+" ("+pct(v,total)+"%)"})),h("div",{class:"t"},h("i",{style:"width:"+Math.max(3,pct(v,total))+"%"})))));return w}
function lineChart(vals,labels){
 const W=320,H=140,pl=6,pr=6,pt=10,pb=22,mx=Math.max(1,...vals),n=vals.length;
 const x=i=>pl+(n<2?0:i*(W-pl-pr)/(n-1)),y=v=>pt+(H-pt-pb)*(1-v/mx);
 const pts=vals.map((v,i)=>x(i).toFixed(1)+","+y(v).toFixed(1));
 const area="M"+x(0).toFixed(1)+","+(H-pb)+" L"+pts.join(" L")+" L"+x(n-1).toFixed(1)+","+(H-pb)+" Z";
 const grid=[0,.5,1].map(f=>'<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+(pt+(H-pt-pb)*f)+'" y2="'+(pt+(H-pt-pb)*f)+'" stroke="#eee8dd"/>').join("");
 const idx=[0,Math.floor((n-1)/2),n-1].filter((v,i,a)=>a.indexOf(v)===i);
 const lab=idx.map(i=>'<text x="'+x(i).toFixed(1)+'" y="'+(H-6)+'" font-size="10" fill="#8a867c" text-anchor="'+(i===0?"start":i===n-1?"end":"middle")+'">'+labels[i]+'</text>').join("");
 const dots=vals.map((v,i)=>v>0?'<circle cx="'+x(i).toFixed(1)+'" cy="'+y(v).toFixed(1)+'" r="3" fill="#ff7a00"/>':"").join("");
 return svgBox('<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="দৈনিক বিক্রির চার্ট">'+grid+'<path d="'+area+'" fill="rgba(255,122,0,.14)"/><polyline points="'+pts.join(" ")+'" fill="none" stroke="#ff7a00" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>'+dots+lab+'</svg>')}
function gauge(p){const len=Math.PI*70,f=Math.min(1,p/100);
 return svgBox('<svg viewBox="0 0 180 105" width="100%" style="max-width:240px;display:block;margin:0 auto" role="img" aria-label="টার্গেট '+p+' শতাংশ"><path d="M20 90 A70 70 0 0 1 160 90" fill="none" stroke="#f1eee8" stroke-width="16" stroke-linecap="round"/><path d="M20 90 A70 70 0 0 1 160 90" fill="none" stroke="#ff7a00" stroke-width="16" stroke-linecap="round" stroke-dasharray="'+(len*f).toFixed(1)+' '+len.toFixed(1)+'"/><text x="90" y="84" text-anchor="middle" font-size="26" font-weight="700" fill="#121212" font-family="Poppins">'+p+'%</text></svg>')}
function donut(rows,total){const C=2*Math.PI*40;let off=0;
 const segs=rows.map(([k,v],i)=>{const f=v/total,s='<circle r="40" cx="60" cy="60" fill="none" stroke="'+COLORS[i%COLORS.length]+'" stroke-width="20" stroke-dasharray="'+(C*f).toFixed(2)+' '+C.toFixed(2)+'" stroke-dashoffset="'+(-off).toFixed(2)+'" transform="rotate(-90 60 60)"/>';off+=C*f;return s}).join("");
 return svgBox('<svg viewBox="0 0 120 120" width="130" height="130" role="img" aria-label="টপ ক্যাটাগরি">'+(total?segs:'<circle r="40" cx="60" cy="60" fill="none" stroke="#f1eee8" stroke-width="20"/>')+'</svg>')}
async function loadEv(){
 if(!fdb||!S.editor||S.evLoading)return;S.evLoading=true;S.evErr=false;render(true);
 try{const since=dayKey(Date.now()-65*864e5);
  const s=await fdb.collection("ev").where("day",">=",since).orderBy("day","desc").limit(6000).get();
  S.ev=s.docs.map(d=>d.data());S.evAt=Date.now()}catch(e){S.evErr=true}
 S.evLoading=false;S.evLoaded=true;render(true)}
function liveSub(){
 if(S.liveUnsub||!fdb||!S.editor)return;
 const un=fdb.collection("live").where("ts",">",Date.parse(dayKey()+"T00:00:00+06:00")).onSnapshot(s=>{S.live=s.docs.map(d=>d.data());render(true)},()=>{S.liveErr=true});
 const tm=setInterval(()=>render(true),30000);
 S.liveUnsub=()=>{un();clearInterval(tm);S.liveUnsub=null}}
function aDash(){
 liveSub();
 if(!S.evLoaded&&!S.evLoading)setTimeout(loadEv,0);
 if(!S.dashLoaded&&fdb){S.dashLoaded=true;fdb.doc("owner/dash").get().then(s=>{S.dash=s.exists?s.data():{target:0};render(true)}).catch(()=>{})}
 const dr=S.dr||(S.dr={k:"7"}),td=dayKey();let from,to=td;
 if(dr.k==="1")from=td;else if(dr.k==="30")from=shiftDay(td,-29);else if(dr.k==="c"&&dr.from&&dr.to){from=dr.from<=dr.to?dr.from:dr.to;to=dr.from<=dr.to?dr.to:dr.from}else from=shiftDay(td,-6);
 const rk=keysBetween(from,to),len=rk.length,ks=new Set(rk),pks=new Set(keysBetween(shiftDay(from,-len),shiftDay(from,-1)));
 const ck=len>=7?rk:keysBetween(shiftDay(to,-6),to),cpk=keysBetween(shiftDay(ck[0],-ck.length),shiftDay(ck[0],-1));
 const fresh=S.animKey!==[dr.k,from,to,!!S.cmp,S.adminTab].join("|");
 const ev=S.ev.filter(e=>ks.has(e.day));
 const ord=S.orders.filter(o=>o.status!=="cancelled"),ordP=ord.filter(o=>ks.has(dayKey(o.createdAt)));
 const sales=ordP.reduce((a,o)=>a+(+o.total||0),0);
 const visits=ev.filter(e=>e.t==="visit"),vids=new Set(visits.map(e=>e.vid));
 const uniqBy=(f)=>{const m={};const seen={};visits.forEach(e=>{const k=f(e)||"অজানা",key=k+"|"+e.vid;if(seen[key])return;seen[key]=1;m[k]=(m[k]||0)+1});return m};
 const byC=uniqBy(e=>e.c),byCity=uniqBy(e=>e.city?e.city+(e.c?", "+e.c:""):"");
 const cnt=(f)=>{const m={};visits.forEach(e=>{const k=f(e)||"Direct";m[k]=(m[k]||0)+1});return m};
 const byRef=cnt(e=>e.ref),byDev=cnt(e=>e.dev==="desktop"?"কম্পিউটার":"মোবাইল");
 const pv=ev.filter(e=>e.t==="pv").length,ct=ev.filter(e=>e.t==="cart").length,co=ev.filter(e=>e.t==="co").length;
 /* chart */
 const perDay={};ord.forEach(o=>{const k=dayKey(o.createdAt);perDay[k]=(perDay[k]||0)+(+o.total||0)});
 const vpd={};S.ev.forEach(e=>{if(e.t==="visit"){(vpd[e.day]=vpd[e.day]||new Set()).add(e.vid)}});
 const sv=k=>perDay[k]||0,vv=k=>vpd[k]?vpd[k].size:0;
 const chart=chartX([{vals:ck.map(sv),color:"#ff7a00",name:"এখন"}].concat(S.cmp?[{vals:cpk.map(sv),color:"#8a867c",dash:1,name:"আগে"}]:[]),ck.map(dmy),{fresh,label:"দৈনিক বিক্রি",fmt:v=>money(v)+" টাকা"});
 const chartV=chartX([{vals:ck.map(vv),color:"#121212",name:"এখন"}].concat(S.cmp?[{vals:cpk.map(vv),color:"#c9c4b8",dash:1,name:"আগে"}]:[]),ck.map(dmy),{fresh,label:"দৈনিক ভিজিটর",fmt:v=>v+" জন"});
 const pOrd=ord.filter(o=>pks.has(dayKey(o.createdAt))),pSales=pOrd.reduce((a,o)=>a+(+o.total||0),0),pVids=new Set(S.ev.filter(e=>e.t==="visit"&&pks.has(e.day)).map(e=>e.vid)).size;
 const avgO=ordP.length?Math.round(sales/ordP.length):0,pAvg=pOrd.length?Math.round(pSales/pOrd.length):0;
 /* target */
 const mk=dayKey().slice(0,7),mSales=ord.filter(o=>dayKey(o.createdAt).startsWith(mk)).reduce((a,o)=>a+(+o.total||0),0);
 const target=+(S.dash&&S.dash.target)||0,tp=target?Math.min(100,Math.round(mSales/target*100)):0;
 const tin=h("input",{id:"dash-target",type:"number",inputmode:"numeric",min:"0",value:target||"",placeholder:"যেমন 50000"});
 /* categories */
 const cats={};ordP.forEach(o=>(o.items||[]).forEach(i=>{const p=prod(i.id),k=(p&&p.category)||"অন্যান্য";cats[k]=(cats[k]||0)+i.price*i.qty}));
 const catRows=topList(cats,5),catTot=catRows.reduce((a,r)=>a+r[1],0);
 /* gender */
 const gm={ছেলে:0,মেয়ে:0};ordP.forEach(o=>{if(o.gender==="male")gm["ছেলে"]++;else if(o.gender==="female")gm["মেয়ে"]++});
 const gTot=gm["ছেলে"]+gm["মেয়ে"];
 /* money */
 let rb=0,rn=0,rc=0,due=0;
 ordP.forEach(o=>{const a=Math.min(advGot(o),+o.total||0),r=(+o.total||0)-a;if(o.pay==="nagad")rn+=a;else rb+=a;if(o.status==="delivered")rc+=r;else due+=r});
 const unver=S.orders.filter(o=>o.status==="new"&&o.trx).length;
 const canc=S.orders.filter(o=>o.status==="cancelled"&&ks.has(dayKey(o.createdAt)));
 /* build */
 const f=h("div",{});
 const now=Date.now(),all=S.live||[],lv=all.filter(x=>x.ts>now-3e5).sort((x,y)=>(y.f||y.ts)-(x.f||x.ts)),lp=k=>lv.filter(x=>x.pg===k).length;
 const dur=x=>{const m=Math.max(0,Math.round((x.ts-(x.f||x.ts))/6e4));return m<1?"১ মিনিটের কম":m<60?m+" মিনিট":Math.floor(m/60)+" ঘণ্টা "+(m%60?m%60+" মিনিট":"")};
 const t0=Date.parse(dayKey()+"T00:00:00+06:00"),hin=Array(24).fill(0),hr=t=>Math.min(23,Math.max(0,Math.floor((t-t0)/36e5)));
 all.forEach(x=>{hin[hr(x.f||x.ts)]++});
 const hmax=Math.max(1,...hin),nh=Math.max(1,new Date(now+6*36e5).getUTCHours()+1);
 f.append(h("div",{class:"live"},h("span",{class:"dot"}),h("div",{},h("small",{text:"এখন সাইটে আছে"}),h("b",{text:S.liveErr?"—":String(lv.length)+" জন"})),
  h("div",{class:"k3"},h("div",{},h("small",{text:"আজ ঢুকেছে"}),h("b",{text:String(all.length)}))),
  h("div",{class:"lp"},[["home","হোম"],["shop","শপ"],["product","প্রোডাক্ট"],["cart","কার্ট"],["checkout","চেকআউট"]].map(([k,t])=>h("span",{text:t+" "+lp(k)}))),
  h("div",{class:"hr"},h("h4",{},h("span",{},h("i",{style:"background:#FF7A00"}),"ঢুকেছে"),h("span",{text:"(ঘণ্টা অনুযায়ী, আজ)"})),
   h("div",{class:"bars"},Array.from({length:nh},(_,i)=>h("div",{title:i+":00 — ঢুকেছে "+hin[i]},h("span",{style:"background:#FF7A00;height:"+Math.round(hin[i]/hmax*100)+"%"})))),
   h("div",{class:"ax"},h("span",{text:"12am"}),h("span",{text:nh>12?"12pm":""}),h("span",{text:(nh-1)+":00"}))),
  h("p",{class:"note",style:"color:#8d8d86;width:100%;margin:2px 0 0",text:"আপনার নিজের ভিজিট গণনায় নেই।"})));
 if(S.liveErr)f.append(h("p",{class:"note",text:"লাইভ সংখ্যা আনা যায়নি। Firebase-এ নতুন rules পাবলিশ করা হয়েছে কিনা দেখুন।"}));
 const setR=o=>{S.dr=o;render(true)};
 const dIn=(id,v,key)=>h("input",{type:"date",id,value:v,max:td,onchange:e=>{const o={k:"c",from,to};o[key]=e.target.value;if(o.from&&o.to)setR(o)}});
 f.append(h("div",{class:"dbar"},
  h("div",{class:"seg"},[["1","আজ"],["7","৭ দিন"],["30","৩০ দিন"],["c","📅 তারিখ"]].map(([n,t])=>h("button",{class:dr.k===n?"on":"",onclick:()=>setR(n==="c"?{k:"c",from:dr.k==="c"?from:from,to}:{k:n})},t))),
  h("div",{class:"seg"},h("button",{class:S.cmp?"on":"",onclick:()=>{S.cmp=!S.cmp;render(true)}},(S.cmp?"✓ ":"")+"আগের সময়ের সাথে তুলনা"),h("button",{class:"rf",onclick:()=>{S.evLoaded=false;S.evLoading=false;loadEv()}},S.evLoading?"লোড হচ্ছে…":"রিফ্রেশ"))));
 if(dr.k==="c")f.append(h("div",{class:"dpick"},h("label",{},"শুরু",dIn("dr-from",from,"from")),h("span",{text:"→"}),h("label",{},"শেষ",dIn("dr-to",to,"to"))));
 f.append(h("p",{class:"note",style:"margin:2px 2px 10px",text:(len===1?dmy(from):dmy(from)+" থেকে "+dmy(to))+" ("+len+" দিন)"+(S.cmp?" • তুলনা: "+dmy(shiftDay(from,-len))+" – "+dmy(shiftDay(from,-1)):"")}));
 if(S.evErr)f.append(h("div",{class:"box err",text:"ভিজিটরের তথ্য আনা যায়নি। Firebase-এ নতুন rules পাবলিশ করা হয়েছে কিনা দেখুন।"}));
 const kp=(cls,lab,n,suf,a,b)=>h("div",{class:"kpi "+cls},h("small",{text:lab}),h("b",{"data-n":n,"data-s":suf,text:money(n)+suf}),dlPill(a,b));
 f.append(h("div",{class:"kpis"},kp("o","মোট বিক্রি",sales," টাকা",sales,pSales),kp("","মোট অর্ডার",ordP.length,"",ordP.length,pOrd.length),kp("","ভিজিটর",vids.size,"",vids.size,pVids),kp("","গড় অর্ডার",avgO," টাকা",avgO,pAvg)));
 if(!S.evLoading&&!visits.length&&!S.evErr)f.append(h("p",{class:"note",style:"margin:8px 2px",text:"ভিজিটর ট্র্যাকিং চালু আছে। কাস্টমার সাইটে আসা শুরু করলে এখানে সংখ্যা জমবে। আপনার নিজের ভিজিট গণনা হয় না।"}));
 const g=h("div",{class:"dg",style:"margin-top:12px"});
 g.append(h("div",{class:"dc"},h("h3",{},"বিক্রি (টাকা)",h("span",{class:"note",text:ck.length+" দিন • আঙুল রাখুন"})),chart));
 g.append(h("div",{class:"dc"},h("h3",{},"ভিজিটর",h("span",{class:"note",text:ck.length+" দিন • আঙুল রাখুন"})),chartV));
 g.append(h("div",{class:"dc"},h("h3",{},"এই মাসের টার্গেট"),gauge(tp),
  h("p",{class:"note",style:"text-align:center",text:target?("এই মাসে বিক্রি "+money(mSales)+" টাকা, টার্গেট "+money(target)+" টাকা"):"টার্গেট বসালে এখানে দেখাবে"}),
  h("div",{class:"row",style:"margin-top:8px"},h("div",{style:"flex:1;min-width:120px"},tin),h("button",{class:"btn sm",onclick:async()=>{const v=Math.max(0,Math.round(+tin.value||0));try{await fdb.doc("owner/dash").set({target:v});S.dash={target:v};toast("টার্গেট সেভ হয়েছে");render(true)}catch(e){toast("সেভ হয়নি")}}},"সেভ"))));
 g.append(h("div",{class:"dc"},h("h3",{},"টপ ক্যাটাগরি (বিক্রি অনুযায়ী)"),
  h("div",{class:"donut"},donut(catRows,catTot),h("div",{class:"leg"},catRows.length?catRows.map(([k,v],i)=>h("span",{},h("i",{style:"background:"+COLORS[i%COLORS.length]}),k+" — "+money(v)+" টাকা")):h("span",{class:"note",text:"এখনো বিক্রি নেই"})))));
 g.append(h("div",{class:"dc"},h("h3",{},"কোন দেশ থেকে আসছে"),barList(topList(byC,6),vids.size,"এখনো ভিজিটর নেই")));
 g.append(h("div",{class:"dc"},h("h3",{},"কোন শহর থেকে আসছে"),barList(topList(byCity,6),vids.size,"এখনো ভিজিটর নেই"),h("p",{class:"note",text:"দেশ ও শহর আইপি থেকে আনুমানিক, কিছু ভুল হতে পারে।"})));
 g.append(h("div",{class:"dc"},h("h3",{},"কেনার ধাপ (ফানেল)"),
  barList([["প্রোডাক্ট দেখেছে",pv],["কার্টে নিয়েছে",ct],["চেকআউটে গেছে",co],["অর্ডার করেছে",ordP.length]].map(([k,v])=>[k,v]),Math.max(pv,1),"")));
 g.append(h("div",{class:"dc"},h("h3",{},"কোথা থেকে এসেছে"),barList(topList(byRef,6),visits.length,"এখনো তথ্য নেই"),
  h("p",{class:"note",text:"ডিভাইস:"}),barList(topList(byDev,2),visits.length,"")));
 g.append(h("div",{class:"dc"},h("h3",{},"ছেলে / মেয়ে কাস্টমার"),barList(Object.entries(gm).filter(([k,v])=>v>0),gTot,"অর্ডার ফর্মে যারা বেছে নেয় শুধু তাদের গণনা আসে"),
  h("p",{class:"note",text:ordP.length-gTot>0?(ordP.length-gTot)+"টি অর্ডারে বলেনি।":""})));
 f.append(g);
 f.append(h("div",{class:"dc",style:"margin-top:12px"},h("h3",{},"টাকার হিসাব"),
  h("div",{class:"money"},
   h("div",{},h("small",{text:"বিকাশে পাওয়া"}),h("b",{text:money(rb)+" টাকা"})),
   h("div",{},h("small",{text:"নগদে পাওয়া"}),h("b",{text:money(rn)+" টাকা"})),
   h("div",{},h("small",{text:"ডেলিভারিতে পাওয়া (ক্যাশ)"}),h("b",{text:money(rc)+" টাকা"})),
   h("div",{},h("small",{text:"আদায় বাকি"}),h("b",{text:money(due)+" টাকা"})),
   h("div",{},h("small",{text:"বাতিল অর্ডার"}),h("b",{text:canc.length+"টি"}))),
  h("p",{class:"note",style:"margin-top:10px",text:(unver?unver+"টি অর্ডারের TrxID যাচাই বাকি। ":"")+"টাকা তোলা (withdraw) বিকাশ অ্যাপ থেকেই করতে হবে। সাইটে শুধু হিসাব দেখা যায়, বিকাশের আসল ব্যালান্স নয়।"})));
 const rt=h("table",{class:"tbl"},h("tr",{},h("th",{text:"অর্ডার"}),h("th",{text:"নাম"}),h("th",{text:"মোট"}),h("th",{text:"স্ট্যাটাস"})));
 S.orders.slice(0,6).forEach(o=>rt.append(h("tr",{},h("td",{text:o.no}),h("td",{text:o.name}),h("td",{text:money(o.total)}),h("td",{},h("span",{class:"pill",text:STAT[o.status]||o.status})))));
 f.append(h("div",{class:"dc",style:"margin-top:12px"},h("h3",{},"সাম্প্রতিক অর্ডার",h("button",{class:"btn sm ghost",onclick:()=>{S.adminTab="orders";render(true)}},"সব দেখুন")),S.orders.length?h("div",{style:"overflow-x:auto"},rt):h("p",{class:"note",text:"এখনো অর্ডার নেই"})));
setTimeout(()=>animNums(f,[dr.k,from,to,!!S.cmp,S.adminTab].join("|")),0);
 return f}

/* ---------- router ---------- */
const view=()=>(location.hash||"#home").slice(1)||"home";
let lastView="";
function render(soft){
 const v=view();
 if(S.liveUnsub&&!(v==="admin-panel"&&S.adminTab==="dash"))S.liveUnsub();
 const ae=document.activeElement;
 if(soft===true&&ae&&root.contains(ae)&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)&&v!=="home"&&v!=="shop"){return}
 if(soft===true&&ae&&ae.id==="q"){annBar();navBar(v);return}
 const keep=soft===true&&v===lastView?window.scrollY:0;
 const gl=soft===true&&v===lastView&&$("grid")?$("grid").scrollLeft:0;
 let el;
 setTitle(S.main.shopName);
 if(v==="home")el=vHome();else if(v==="shop")el=vShop();else if(v==="cart")el=vCart();else if(v==="checkout")el=vCheckout();else if(v==="done")el=vDone();
 else if(v==="track")el=vTrack();else if(v==="offer")el=vOffer();else if(v==="menu")el=vMenu();else if(v==="login")el=vLogin();else if(v==="admin-panel")el=vAdmin();else if(v.startsWith("p-"))el=vProduct(v.slice(2));
 else if(["about","contact","delivery-return","privacy","terms"].includes(v))el=vPage(v);else el=vHome();
 root.replaceChildren(el);if(!soft&&!RM()){root.classList.remove("pgn");void root.offsetWidth;root.classList.add("pgn");clearTimeout(window.__pg);window.__pg=setTimeout(()=>root.classList.remove("pgn"),400)}document.body.classList.toggle("wide",v==="admin-panel"&&!!S.editor);annBar();navBar(v);if(gl&&$("grid"))$("grid").scrollLeft=gl;
 if(v!==lastView||soft!==true){if(v!==lastView)window.scrollTo(0,0)}else window.scrollTo(0,keep);
 lastView=v;autoSlide();autoDrift()}
window.addEventListener("hashchange",()=>render());
function start(d){if(d&&d.draft)Object.assign(draft,d.draft);
 try{const c=JSON.parse(lsGet("gw-c1")||"null");if(c&&Array.isArray(c.p)&&c.p.length){S.products=c.p;S.banners=c.b||[];S.main={...DEF_MAIN,...(c.m||{})};S.pay={...DEF_PAY,...(c.y||{})};S.cats=c.c||[];S.loaded.products=true}}catch(e){}
 render();initDb()}
if(hot&&hot.ready)hot.ready(start);else start({});
