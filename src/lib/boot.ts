import { translate, type Locale } from "@/i18n";
import { COURSE_LEVELS } from "./course";
import { CLIP_FIRST_MOTION, CLIP_FIRST_STILL } from "./clip-first";
import { OPEN_READY, UNLOCK_ALL, XU_UNLOCK } from "./unlock";

/**
 * First-visit fast path (rendered into every page's HTML by app/layout.tsx; server-side only, no client bundle cost).
 *
 * The app is a client-rendered static export, so on a slow phone link nothing useful shows until ~300 KB of JS has loaded
 * and hydrated. For a returning learner (language, profile and reminder choice already saved) this tiny inline script:
 *  - hides the server-rendered language picker so it never flashes;
 *  - on a topic screen (/bai/hoc/?id=…) fetches that topic's small JSON at once and paints the same topic screen
 *    (same classes, same strings in en/pt/fr, same progress numbers) as a temporary layer; the real screen replaces it
 *    the moment React has the data (LessonDetail calls window.__bootRemove);
 *  - a tap on Dialogue before the app is ready shows the topic's first still and plays its first-line clip (muted) at
 *    once, and the app opens the real Dialogue as soon as it is ready (window.__bootGo).
 * Desktop widths, first-time visitors and the iPhone xu-unlock build are left alone.
 */
const KEYS = [
  "Quay lại", "Bài khóa", "Đang tải…", "Từ vựng", "Phần {n}", "Ngữ pháp", "Bài kiểm tra", "Củng cố từ vừa học", "Luyện nói",
  "Nghe mẫu và nói lại", "{a}-{b} phút", "{minutes} · {words} từ · {today} phút hôm nay", "Bấm một mục để học. Mục có khóa nằm trong gói học.",
  "Ôn tập", "Học thử", "Gói học",
];

export function bootConfig(base: string) {
  const strings: Record<string, Record<string, string>> = {};
  for (const locale of ["en", "pt", "fr"] as Locale[]) {
    strings[locale] = Object.fromEntries(KEYS.map((key) => [key, translate(locale, key)]));
  }
  const ready = COURSE_LEVELS.flatMap((level) => level.lessons).filter((lesson) => lesson.ready).map((lesson) => lesson.id);
  const open = !XU_UNLOCK && (OPEN_READY || UNLOCK_ALL);
  return {
    base,
    ready: open ? ready : ready.filter((id) => id.startsWith("l1-")),
    still: ready.filter((id) => CLIP_FIRST_STILL.has(id)),
    clip: ready.filter((id) => CLIP_FIRST_MOTION.has(id)),
    s: strings,
    on: !XU_UNLOCK,
  };
}

/** Runs in <head>: decides, hides the picker, starts the topic JSON request. */
export const BOOT_HEAD = String.raw`(function(C){try{
if(!C.on)return;var ls=window.localStorage,loc=ls.getItem("spanishsayhi.locale.v1");
if(loc!=="en"&&loc!=="pt"&&loc!=="fr")return;
if(!ls.getItem("spanishsayhi.profile.v1")||!ls.getItem("spanishsayhi.reminders.v1"))return;
var st=document.createElement("style");st.textContent="[data-boot-hide]{display:none!important}";document.head.appendChild(st);
if(window.matchMedia&&window.matchMedia("(min-width: 900px)").matches)return;
var path=location.pathname.slice(C.base.length).replace(/\/?$/,"/"),id=new URLSearchParams(location.search).get("id");
var topic=path==="/bai/hoc/",dlg=path==="/bai-khoa/";
if(!id||C.ready.indexOf(id)<0||(!topic&&!dlg))return;
var B={C:C,loc:loc,id:id,topic:topic,dlg:dlg,started:Date.now()};
B.still=C.still.indexOf(id)>=0?C.base+"/bai-khoa/"+id+"-first.webp":"";
B.clip=C.clip.indexOf(id)>=0?C.base+"/bai-khoa/"+id+"-first.mp4":"";
if(topic){B.lesson=fetch(C.base+"/course/"+id+".json").then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){return d.lesson});B.lesson.catch(function(){});
// Warm the first Dialogue picture, then its clip, so a quick tap on Dialogue has them.
var warmClip=function(){if(B.clip)fetch(B.clip,{priority:"high"}).then(function(r){return r.blob()}).catch(function(){})};
if(B.still){var im=new Image();im.fetchPriority="high";im.onload=im.onerror=warmClip;im.src=B.still}else warmClip();}
window.__boot=B;
}catch(e){}})(` ;

/** Runs at the end of <body>: paints the temporary topic / dialogue layer. */
export const BOOT_BODY = String.raw`(function(){try{var B=window.__boot;if(!B)return;var C=B.C,loc=B.loc,id=B.id,T=C.s[loc];
function t(k,v){var s=T[k]||k;if(v)for(var n in v)s=s.split("{"+n+"}").join(String(v[n]));return s}
function g(x){if(!x)return"";if(typeof x==="string")return x;if(x[loc])return x[loc];if(x.th&&x.th.indexOf("\u241e")>=0){var p=x.th.split("\u241e")[["en","pt","fr"].indexOf(loc)];if(p)return p}return x.vi||""}
function e(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]})}
var code="L"+Number(id.split("-")[0].slice(1))+"-"+Number(id.split("-")[1]);
var el=document.createElement("div");el.id="boot-preview";el.setAttribute("aria-busy","true");
el.style.cssText="position:fixed;inset:0;z-index:60;overflow-y:auto;-webkit-overflow-scrolling:touch";
el.innerHTML='<div class="app-root"><div class="app-frame" data-boot-frame></div></div>';
var frame=el.querySelector("[data-boot-frame]");
var removed=false;window.__bootRemove=function(){removed=true;var x=document.getElementById("boot-preview");if(x&&x.parentNode)x.parentNode.removeChild(x)};
setTimeout(window.__bootRemove,60000);
function header(title,back,sticky){return'<header class="'+(sticky?"sticky top-0 z-20 ":"")+'flex items-center gap-2 bg-paper/90 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 backdrop-blur"><a href="'+C.base+back+'" class="grid h-11 w-11 place-items-center rounded-full bg-white shadow-sm" aria-label="'+e(t("Quay lại"))+'"><span class="text-xl leading-none">←</span></a><h1 class="min-w-0 flex-1 truncate text-lg font-extrabold">'+e(title)+'</h1></header>'}
function dialogue(){var media=(B.still?'<img src="'+B.still+'" alt="" class="absolute inset-0 h-full w-full object-cover">':'')+(B.clip?'<video src="'+B.clip+'" autoplay muted loop playsinline preload="auto" disablepictureinpicture class="absolute inset-0 h-full w-full object-cover"></video>':'');
return'<div class="min-h-dvh bg-[#fff6ea] pb-28">'+header(t("Bài khóa"),"/bai/hoc/?id="+id,false)+'<div class="relative mx-4 mt-2 aspect-video overflow-hidden rounded-3xl bg-[#d7f3e8]">'+media+'<span data-clip-loading role="status" class="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 text-xs font-extrabold text-white"><span class="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"></span>'+e(t("Đang tải…"))+'</span></div></div>'}
function showDialogue(){frame.innerHTML=dialogue();var v=frame.querySelector("video");if(v){v.muted=true;var p=v.play();if(p&&p.catch)p.catch(function(){})}}
var CHECK='<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4"><path d="M20 6 9 17l-5-5"></path></svg>';
function topicHtml(L){var P={};try{P=JSON.parse(localStorage.getItem("spanishsayhi.progress.v1")||"{}")||{}}catch(x){}
var words=[],sent=0;(L.parts||[]).forEach(function(p){words=words.concat(p.words||[]);sent+=(p.sentences||[]).length});
var W=P.words||{},SB=P.speakingBest||{},LS=P.lessons||{},PS=P.passed||{},SS=P.studySeconds||{};
var known=words.filter(function(w){return W[w.id]&&W[w.id].known}).length,vocab=Math.round(known/(words.length||1)*100);
var spoken=words.filter(function(w){return(SB[w.id]||0)>=60}).length,speak=Math.round(spoken/Math.max(1,words.length)*100);
var gDone=!!LS["grammar:"+id],rDone=!!LS["reading:"+id]||(P.dialogues||[]).indexOf(id)>=0,quiz=(LS[id]&&LS[id].score)||0;
var learned=Object.keys(PS).filter(function(k){return/-w\d+$/.test(k)&&PS[k]>=40}).length;
var today="";try{today=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Ho_Chi_Minh",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date())}catch(x){}
var mins=Math.floor((SS[today]||0)/60);
var rows=(L.parts||[]).map(function(p,i){return{title:L.parts.length>1?t("Phần {n}",{n:i+1}):t("Từ vựng"),icon:"Aa",sub:(p.words||[]).slice(0,6).map(function(w){return w.hanzi}).join(", "),href:"/doc/?id="+id+"&phan="+(i+1),pct:vocab,done:vocab>=80,tone:"bg-[#ffe8c2]"}});
rows.push({title:t("Ngữ pháp"),icon:"📐",sub:g(L.grammar&&L.grammar.title),href:"/ngu-phap/?id="+id,pct:gDone?100:0,done:gDone,tone:"bg-[#efe4ff]"});
rows.push({title:t("Bài khóa"),icon:"🎬",sub:g(L.reading&&L.reading.title),href:"/bai-khoa/?id="+id,pct:rDone?100:0,done:rDone,tone:"bg-[#d9f3ea]"});
rows.push({title:t("Bài kiểm tra"),icon:"✅",sub:t("Củng cố từ vừa học"),href:"/quiz/?bai="+id,pct:quiz,done:quiz>=60,tone:"bg-[#dce8ff]"});
rows.push({title:t("Luyện nói"),icon:"🎤",sub:t("Nghe mẫu và nói lại"),href:"/doc/?id="+id+"&phan=cau",pct:speak,done:speak>=60,tone:"bg-[#ffe1d6]"});
var h='<div class="min-h-dvh bg-[#f4f7ff]">'+header(code,"/bai/?id="+id,true)+'<div class="px-4 pb-24"><div class="flex items-center gap-3 py-2"><span class="grid h-16 w-16 place-items-center rounded-2xl bg-white text-3xl shadow-sm">'+e(L.icon||"")+'</span><div><h2 class="text-lg font-extrabold">'+e(code+" "+g(L.titles))+'</h2><p class="mt-1 text-xs font-bold text-soft">'+e(t("{minutes} · {words} từ · {today} phút hôm nay",{minutes:t("{a}-{b} phút",{a:8+sent,b:12+sent}),words:learned,today:mins}))+'</p></div></div><ul class="mt-2 space-y-2">';
rows.forEach(function(r){h+='<li><a href="'+C.base+r.href+'" data-boot-href="'+r.href+'" class="card flex items-center gap-3 px-3 py-3"><span class="hanzi grid h-11 w-11 shrink-0 place-items-center rounded-xl text-lg '+r.tone+'">'+r.icon+'</span><span class="min-w-0 flex-1"><span class="flex flex-wrap items-center gap-1 font-extrabold">'+e(r.title)+'</span><span class="hanzi mt-0.5 block truncate text-sm font-semibold text-soft">'+e(r.sub)+'</span></span>'+(r.done?'<span class="flex items-center gap-1 text-sm font-extrabold text-jade">'+r.pct+'% '+CHECK+'</span>':'<span class="text-sm font-extrabold text-[#c98412]">'+r.pct+'%</span>')+'</a></li>'});
h+='</ul><p class="mt-4 text-center text-xs text-soft">'+e(t("Bấm một mục để học. Mục có khóa nằm trong gói học."))+'</p></div></div>';return h}
frame.addEventListener("click",function(ev){var a=ev.target&&ev.target.closest?ev.target.closest("a[data-boot-href]"):null;if(!a)return;ev.preventDefault();var href=a.getAttribute("data-boot-href");window.__bootGo=href;
if(href.indexOf("/bai-khoa/")===0)showDialogue();else a.style.opacity="0.6"});
document.body.appendChild(el);
if(B.dlg){showDialogue();return}
frame.innerHTML='<div class="min-h-dvh bg-[#f4f7ff]">'+header(code,"/bai/?id="+id,true)+'</div>';
B.lesson.then(function(L){if(removed||window.__bootGo)return;frame.innerHTML=topicHtml(L);
if(B.still){var i=new Image();i.src=B.still}},function(){window.__bootRemove()});
}catch(x){try{window.__bootRemove&&window.__bootRemove()}catch(y){}}})();`;
