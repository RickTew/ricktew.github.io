/* The Ninja Course on the home page: the Reserve a spot form (live-in, private groups, schools), the links that
   fill it, and the links that open the chat. The Ninja Menu is /js/ninja-menu.js. Prices here only go into the
   mail to Rick, and match the lists on the page. */
(function(){
  "use strict";
  var f=document.getElementById("reserveForm"); if(!f) return;
  var FN="https://qegfhbseccinnxnzfhxw.supabase.co/functions/v1/ricktew-contact";
  var LIVE_SITE=/(^|\.)ricktew\.com$/.test(location.hostname), shown=Date.now(), FIRST="2027-04-02";
  var $=function(id){ return document.getElementById(id); };
  var people={live:[1,4],long:[1,4],"private":[2,6],school:[6,16]};
  var AD=null, SRC="direct";
  try{
    var q=new URLSearchParams(location.search), cid=q.get("cid")||"", s=(q.get("src")||"").toLowerCase();
    if(/^[a-z]{1,20}$/.test(s)) SRC=s;
    ["gclid","gbraid","wbraid"].some(function(k){ if(!q.has(k)) return false; var v=q.get(k); AD={campaign:/^[0-9]{1,20}$/.test(cid)?cid:"0",click:/^[A-Za-z0-9_-]{1,190}$/.test(v)?k+":"+v:""}; return true; });
  }catch(e){}
  function kind(){ var o=$("reserveProgram").selectedOptions[0]; return o&&o.getAttribute("data-kind")||""; }
  function draw(){
    var k=kind(), p=$("reservePeople"), r=people[k||"long"], was=+p.value;
    p.textContent="";
    for(var n=r[0];n<=r[1];n++){ var o=document.createElement("option"); o.value=n; o.textContent=n===1?"1 person":n+" people"; p.appendChild(o); }
    p.value=was>=r[0]&&was<=r[1]?was:r[0];
    $("reservePeopleL").textContent=k==="school"?"How many students?":"How many of you?";
    $("fldStay").hidden=k!=="live"; $("fldDays").hidden=k!=="private"; $("fldBed").hidden=k!=="school"; $("fldSleep").hidden=k!=="live"&&k!=="long";
    $("reserveIn").hidden=k!=="live"&&k!=="long";
  }
  $("reserveProgram").addEventListener("change",draw); draw();
  function text(id){ var e=$(id); return e.selectedOptions?e.selectedOptions[0].textContent:e.value.trim(); }
  f.addEventListener("submit",function(e){
    e.preventDefault();
    var err=$("reserveErr"), send=$("reserveSend"), k=kind(), name=text("reserveName"), email=text("reserveEmail"), day=$("reserveArrive").value;
    function fail(m,id){ err.textContent=m; err.classList.add("on"); if(id) $(id).focus(); }
    err.classList.remove("on");
    if(!name) return fail("Please write your name.","reserveName");
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail("That email address does not look right. The reply goes there.","reserveEmail");
    if(!k) return fail("Please pick a program.","reserveProgram");
    if(day && day<FIRST) return fail("Classes start 2 April 2027: please pick a date from then.","reserveArrive");
    if(!$("reserveLevel").value) return fail("Please pick your level.","reserveLevel");
    var lines=["From Request a spot on ricktew.com/ninja","","Program: "+text("reserveProgram"),"People: "+text("reservePeople")];
    if(k==="live") lines.push("How long: "+text("reserveStay"));
    if(k==="live"&&$("reserveStay").value!=="days"&&Date.now()<Date.UTC(2027,1,1,10)) lines.push("Early price: 10% off, already taken off above");
    if(k==="live"||k==="long") lines.push("Sleeping: "+text("reserveSleep"));
    if(k==="private") lines.push("Days: "+text("reserveDays"));
    if(k==="school") lines.push("Dorm beds: "+text("reserveBed"));
    lines.push("First day: "+(day||"not sure yet"),"Level: "+text("reserveLevel"));
    if(text("reserveMsg")) lines.push("",text("reserveMsg"));
    var data={name:name,email:email,subject:"course",message:lines.join("\n"),website:$("askWebsite")?$("askWebsite").value:"",elapsedMs:Date.now()-shown,source:AD?"gads":SRC};
    if(AD){ data.adCampaign=AD.campaign; if(AD.click) data.adClick=AD.click; }
    send.disabled=true; send.textContent="Sending...";
    function done(){ f.hidden=true; var d=$("reserveDone"); d.hidden=false; d.focus(); }
    if(!LIVE_SITE){ window.__sent=data; done(); return; } /* a copy on this Mac sends nothing */
    fetch(FN,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)})
      .then(function(r){ if(!r.ok) throw 0; done(); })
      .catch(function(){ send.disabled=false; send.textContent="Send my request"; fail("That did not go through. Check your connection and press send again."); });
  });
  /* the floating chat button would cover the menu's and the form's own buttons on a phone */
  if("IntersectionObserver" in window){
    var on={}, io=new IntersectionObserver(function(es){ es.forEach(function(e){ on[e.target.id]=e.isIntersecting; }); document.body.classList.toggle("nc-busy",!!(on["nc-menu"]||on.reserveForm)); },{rootMargin:"0px 0px -90px 0px"});
    io.observe($("nc-menu")); io.observe(f);
    /* "Book now" stays one press away, but not over the prices, the menu or the form themselves */
    var seen={}, bk=$("ncBook"), all=["p-ninja-course","nc-top","nc-ways","nc-menu","nc-reserve"], io2=new IntersectionObserver(function(es){ es.forEach(function(e){ seen[e.target.id]=e.isIntersecting; }); bk.classList.toggle("on",!!seen[all[0]]&&!all.slice(1).some(function(k){ return seen[k]; })); },{rootMargin:"-60px 0px -60px 0px"});
    all.forEach(function(k){ io2.observe($(k)); });
    new IntersectionObserver(function(es){ document.body.classList.toggle("nc-atbook",es[es.length-1].isIntersecting); }).observe(document.querySelector(".nc-first .nc-acts"));
  }
  /* the films: each plays once as it comes into view, then becomes its photo (or stops on its last picture); a press plays
     it again. The film and its first picture load only when it is near. */
  [].forEach.call(document.querySelectorAll(".nc-kick,.nc-film"),function(k){
    var v=k.querySelector("video"), timer, run=0, wait=k.classList.contains("flash")?0:350;
    function photo(){ k.classList.add("go","photo"); k.dispatchEvent(new Event("nc-done")); }
    function near(){ if(v.dataset.poster){ v.poster=v.dataset.poster; delete v.dataset.poster; } v.preload="auto"; }
    function play(){ var me=++run; near(); clearTimeout(timer); k.classList.remove("go","photo"); v.currentTime=0; var p=v.play(); if(p&&p.catch) p.catch(function(){ if(me===run) photo(); }); timer=setTimeout(function(){ if(me===run) photo(); },9000); }
    v.addEventListener("ended",function(){ var me=run; clearTimeout(timer); timer=setTimeout(function(){ if(me===run) photo(); },wait); });
    v.addEventListener("error",photo); k.querySelector("button").addEventListener("click",play); k.ncPlay=play;
    if(!("IntersectionObserver" in window)){ near(); return; }
    var n=new IntersectionObserver(function(e){ if(e[0].isIntersecting){ n.disconnect(); near(); } },{rootMargin:"700px 0px"}); n.observe(k);
    if(matchMedia("(prefers-reduced-motion:reduce)").matches || k.closest(".sl")) return; /* a film inside a slide show is started by its show */
    var o=new IntersectionObserver(function(e){ if(e[0].isIntersecting){ o.disconnect(); play(); } },{threshold:.6}); o.observe(k);
  });
  /* the photos come as slides, never one alone (Rick, 30 Dec 2026): the next one cuts in along a blade. A set moves by itself only while it is on
     screen; an arrow, a dot, a swipe or the pause button stops it for good, and it never starts for people who switched motion off.
     Only the photo on show and the next one load. Without this code the photos are a strip to push sideways. */
  var STILL=matchMedia("(prefers-reduced-motion:reduce)").matches, LEAN=20;
  var ICON={before:"M15 4 7 12l8 8",next:"m9 4 8 8-8 8",pause:"M8 5v14M16 5v14",play:"M8 4.5v15l11-7.5z"};
  function icon(b,k){ b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+ICON[k]+'"/></svg>'; }
  function button(cls,label){ var b=document.createElement("button"); b.type="button"; b.className=cls; b.setAttribute("aria-label",label); return b; }
  [].forEach.call(document.querySelectorAll(".nc .sl"),function(box){
    var v=box.querySelector(".sl-v"), li=[].slice.call(v.children), n=li.length, at=0, timer, end=null, seen=false, held=STILL, over=false, ran=false;
    var film=li.map(function(e){ return e.querySelector(".nc-kick,.nc-film"); }), top=box.classList.contains("sl-top");
    var blade=document.createElement("i"), dots=document.createElement("div"), nav=document.createElement("div"), stop=button("sl-stop","Stop the slides");
    blade.className="sl-b"; dots.className="sl-dots"; nav.className="sl-nav";
    li.forEach(function(e,i){
      var c=top&&e.querySelector("[data-area]"), d=button("sl-dot",c?c.querySelector("b").textContent:"Photo "+(i+1)+" of "+n);
      if(c){ var m=document.createElement("img"); m.src="/hininja/img/menu/"+c.getAttribute("data-area")+".webp"; m.alt=""; m.width=m.height=52; d.appendChild(m); }
      d.addEventListener("click",function(){ hold(true); if(i!==at) cut(i,i>at?1:-1); }); dots.appendChild(d);
    });
    [["before","Photo before",-1],["next","Next photo",1]].forEach(function(o){ var b=button("sl-go",o[1]); icon(b,o[0]); b.addEventListener("click",function(){ hold(true); step(o[2]); }); nav.appendChild(b); });
    icon(stop,"pause"); stop.addEventListener("click",function(){ hold(!held); if(!held) step(1); });
    if(!STILL) nav.insertBefore(stop,nav.firstChild);
    var bar=document.createElement("div"); bar.className="sl-bar"; bar.appendChild(dots); v.appendChild(blade); (top?v:bar).appendChild(nav); box.appendChild(bar);
    function hold(h){ held=h; icon(stop,h?"play":"pause"); stop.setAttribute("aria-label",h?"Play the slides":"Stop the slides"); wait(); }
    function show(){ li.forEach(function(e,i){ e.className=i===at?"s-now":i===(at+1)%n?"s-near":""; }); [].forEach.call(dots.children,function(d,i){ if(i===at) d.setAttribute("aria-current","true"); else d.removeAttribute("aria-current"); }); }
    function wait(ms){ clearTimeout(timer); if(!seen||held||over||(film[at]&&!ran)) return; timer=setTimeout(function(){ var m=li[(at+1)%n].querySelector("img"); if(m&&!m.complete) return wait(500); step(1); },ms||(film[at]?3200:4200)); }
    function roll(){ ran=false; if(film[at]&&film[at].ncPlay&&!STILL) film[at].ncPlay(); }
    function step(d){ cut((at+d+n)%n,d); }
    function cut(to,d){
      if(end) end();
      var a=li[at], b=li[to], run=[], T={duration:560,easing:"cubic-bezier(.7,0,.2,1)",fill:"both"}; at=to; show(); clearTimeout(timer);
      end=function(){ end=null; run.forEach(function(r){ r.onfinish=null; r.cancel(); }); blade.style.display=""; a.classList.remove("s-was"); b.classList.remove("s-in"); if(film[at]) roll(); wait(); };
      if(STILL||!b.animate){ end(); return; }
      a.classList.add("s-was"); b.classList.add("s-in"); blade.style.display="block";
      /* the edge runs from the top right to the bottom left; it crosses the whole photo, then the clip is taken off */
      function side(x){ return d>0?"polygon("+(x+LEAN)+"% 0,200% 0,200% 100%,"+x+"% 100%)":"polygon(-100% 0,"+(x+LEAN)+"% 0,"+x+"% 100%,-100% 100%)"; }
      function edge(x){ return "polygon("+(x+LEAN)+"% 0,"+(x+LEAN+1.3)+"% 0,"+(x+1.3)+"% 100%,"+x+"% 100%)"; }
      var from=d>0?100:-LEAN, till=d>0?-LEAN:100, pic=b.querySelector(":scope > img");
      run.push(b.animate([{clipPath:side(from)},{clipPath:side(till)}],T), blade.animate([{clipPath:edge(from)},{clipPath:edge(till)}],T));
      if(pic) run.push(pic.animate([{transform:"scale(1.14)"},{transform:"none"}],{duration:560,easing:"cubic-bezier(.2,.7,.2,1)",fill:"both"}));
      run[0].onfinish=function(){ if(end) end(); };
    }
    film.forEach(function(k,i){ if(k) k.addEventListener("nc-done",function(){ if(i===at){ ran=true; wait(); } }); });
    /* a swipe; what was a swipe is not also a press on the link under the thumb */
    var x0=null, y0=0, swiped=false;
    v.addEventListener("pointerdown",function(e){ x0=e.clientX; y0=e.clientY; swiped=false; });
    window.addEventListener("pointerup",function(e){ if(x0===null) return; var dx=e.clientX-x0, dy=e.clientY-y0; x0=null; if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.3){ swiped=true; hold(true); step(dx<0?1:-1); } });
    window.addEventListener("pointercancel",function(){ x0=null; });
    v.addEventListener("click",function(e){ if(swiped){ e.preventDefault(); e.stopPropagation(); swiped=false; } },true);
    v.addEventListener("dragstart",function(e){ e.preventDefault(); });
    box.addEventListener("pointerenter",function(e){ if(e.pointerType==="mouse"){ over=true; wait(); } });
    box.addEventListener("pointerleave",function(){ if(over){ over=false; wait(); } });
    box.addEventListener("focusin",function(e){ if(e.target.matches(":focus-visible")){ over=true; wait(); } });
    box.addEventListener("focusout",function(){ over=false; wait(); });
    box.classList.add("on"); show();
    if("IntersectionObserver" in window) new IntersectionObserver(function(es){ var was=seen; seen=es[es.length-1].isIntersecting; if(seen&&!was&&film[at]&&!ran) roll(); wait(); },{threshold:.55}).observe(v);
  });
  /* a link to a folded part opens the fold (and the fold around it) */
  function unfold(h){ var e=h&&h.length>1&&document.getElementById(h.slice(1)); while(e&&e.id!=="p-ninja-course"){ if(e.tagName==="DETAILS") e.open=true; e=e.parentElement; } }
  document.addEventListener("click",function(e){ var a=e.target.closest&&e.target.closest('a[href^="#nc-"]'); if(a) unfold(a.getAttribute("href")); },true);
  if(/^#nc-/.test(location.hash)){ unfold(location.hash); window.dispatchEvent(new HashChangeEvent("hashchange")); }
  window.addEventListener("hashchange",function(){ unfold(location.hash); });
  [].forEach.call(document.querySelectorAll("[data-open-ninja]"),function(b){
    b.addEventListener("click",function(e){ if(window.rtAskOpen){ e.preventDefault(); window.rtAskOpen(b.getAttribute("data-open-ninja")||undefined); } });
  });
})();
