/* The Ninja Menu: pick what you want to learn, how you live and how long you stay, then book. From the course page on
   martialartcamp.com (29 Dec 2026). STAYS and LIVE hold the prices; the lists in index.html show the same ones. */
(function(){
  "use strict";
  var root=document.getElementById("nc-menu");
  if(!root) return;

  /* [name, level, line]; level 0 = no level shown */
  var MENU=[
    {id:"st", name:"Stances", items:[
      ["Horse Stance",1,"Balance from the side. Builds focus, side vision and stamina in the legs."],
      ["Cat Stance",1,"A defensive retreat stance: most of your weight on the back leg, the front leg light and ready."],
      ["Defensive Stance",2,"Move back and adapt away from an attack."],
      ["Power Stance",2,"Maximum stability, with power for strikes drawn from the hips."],
      ["Fighting Stance",3,"The mobile, ready position: one fist guards the face, the other is set to strike."],
      ["Low Defensive Stance",3,"Lower your shape to sink into shadow and out of sight."],
      ["Open / Bow Stance",4,"Sweep the air with sensitivity, the way wind sweeps the earth."],
      ["Blade Stance",4,"Turn your body narrow to cover your vital side."],
      ["Reactive Stance",5,"An instant cover for when there is no time for any other move."],
      ["Combat Stance",5,"A mobile base, ready to strike, defend, move or drop into a roll."]]},
    {id:"ro", name:"Rolls", items:[
      ["Forward Roll",1,"Roll forward to close distance, break a fall or scoop something up."],
      ["Reverse Roll",1,"Roll backward out of a push or a trip and come up ready."],
      ["Side Roll",2,"Roll across the shoulders like a wheel, past or behind cover."],
      ["Diving Roll",2,"Dive over an object and land in a forward roll."],
      ["Dropping Roll",3,"Turn a drop from a height into a roll, so the impact flows away."],
      ["Superman Roll",3,"A diving roll that holds a flying pose through a narrow gap before you tuck."],
      ["Table Roll",4,"Roll over an obstacle and land on the far side, fast. Used in stunt training."],
      ["Rolling with Objects",4,"Carry a tool through the roll as part of your hand."],
      ["Rolling Attack",5,"Use any roll to set up, deliver or escape a move."],
      ["Rolls Form",5,"Every roll strung together until rolling comes naturally."]]},
    {id:"fa", name:"Falls", items:[
      ["Flat Fall Forward",1,"Fall forward without getting hurt, and land ready."],
      ["Flat Fall Back",1,"Fall backward without getting hurt, and turn the landing into a counter."],
      ["Flat Fall Side",2,"Drop sideways and land safely, ready for a side kick."],
      ["Rolling Fall",2,"A forward roll that opens into a side fall: the step before the Air Fall."],
      ["Air Fall",3,"A stunt fall that spreads the impact of height and speed across your side."],
      ["Offensive Falls",3,"A fall used on purpose to set up a move."],
      ["Defensive Falls",4,"Fall out of the line of attack, then get back in position."],
      ["Falling with Objects",4,"Fall safely with a tool in your hand, still free to use it."],
      ["Stunt Falls",5,"Advanced falls for the camera, built on how the fall looks."],
      ["Falls Form",5,"Every fall strung together until falling safely comes naturally."]]},
    {id:"sk", name:"Strikes", items:[
      ["Fist Strikes",1,"Make a safe fist first, then four fist strikes and where each one lands."],
      ["Palm Heel Strike",1,"A safe, powerful open-hand strike. Easy to learn, hard to hurt your own hand."],
      ["Knife Hand Strike",2,"A circular strike with the narrow outside edge of the hand."],
      ["Jab, Cross, Hook & Uppercut",2,"The four core boxing punches, adapted for Rick's system."],
      ["Finger Strikes",3,"Precise strikes to small, soft targets."],
      ["Bent Wrist",3,"A backup strike with the bent top of the wrist, for when the hand is hurt."],
      ["Forearm Strikes",4,"A wide, forceful striking surface: the forearm."],
      ["Elbow",4,"A hard, sharp strike for close range."],
      ["Ridge Hand",5,"A chopping strike with the ridge of the knuckles."],
      ["Knuckle Fist",5,"A deceptive straight and circular strike with folded knuckles."]]},
    {id:"ki", name:"Kicks", items:[
      ["Front Kicks",1,"Three forward kicks, each with its own striking surface and job."],
      ["Low Sweep Kick",1,"A quick, simple kick to low targets, standing or from the ground."],
      ["Back Kicks",2,"A powerful heel kick behind you, also called the Mule Kick."],
      ["Round Kicks",2,"Circular kicks that come around into the target."],
      ["Side Kicks",3,"A straight, precise kick with the edge of the foot and the heel."],
      ["Crescent Kicks",3,"The leg swings in a crescent arc onto the target."],
      ["Knee",4,"A rising close-range strike, and a block."],
      ["Reverse Heel Kick",4,"A spinning kick that drives the heel into the target."],
      ["Dropping Heel Kick",5,"The heel comes down from above onto the target."],
      ["Advanced Kicks",5,"The basic kicks combined and chained past their textbook form."]]},
    {id:"bm", name:"Body Movement", items:[
      ["Duck",1,"Drop under an attack or a moving object, head covered, and spring back."],
      ["Jump",1,"Leave the ground to clear a low attack or get on top of an obstacle."],
      ["Pivot, Shuffle, Shift & Step",2,"Four everyday leg movements that become martial art footwork."],
      ["Cartwheel",2,"A sideways handspring to escape and evade."],
      ["Kip",3,"The kip-up: spring from lying down to your feet without pushing up with the hands."],
      ["Hand Springs",3,"Use your hands like a springboard to vault, flip and land on your feet."],
      ["Stealthing",4,"The art of invisibility, hidden in plain sight."],
      ["Climbing",4,"One of the most exciting parts of outdoor ninja training."],
      ["Strikes & Kicks Form",5,"A two-person drill that mixes every strike and kick."],
      ["1-40 Form",5,"A fun 40-count freestyle drill that works almost every basic."]]},
    {id:"nt", name:"Ninja Tools", note:"Taught after you sign a waiver.", items:[
      ["Stick / Tonfa",1,"The stick is the foundation of all weapons: the grips, the fourteen angles of attack and the checking hand."],
      ["Knife",1,"Defending against the most common real-world weapon. Mindset and survival come before any disarm."],
      ["Chain / Rope",2,"Flexible weapons worked through the fourteen angles of attack."],
      ["Staff",2,"The Bo staff: a long, two-handed weapon worked through the fourteen angles of attack."],
      ["Sword / Half Staff",3,"The blade in three stages, from a wooden trainer to the real sword."],
      ["Environmental Weapons",3,"Anything around you, used as a weapon or a shield."],
      ["Sai",4,"The traditional Okinawan weapon that traps and breaks an opponent's weapon."],
      ["Nunchaku",4,"Two sticks and a chain that become part of you in fluid motion."],
      ["Blinding Powder",5,"The ninja's metsubishi: fine powder thrown to the eyes to buy time."],
      ["Tactical Training",5,"The red belt's tactical training, set with Rick."]]},
    {id:"sd", name:"Self-defense", items:[
      ["Natural Reactions",1,"Train a move until it happens on its own, without thinking."],
      ["Combat Reality",1,"What actually works, stripped of the showmanship."],
      ["Triangulation",2,"An angled step that takes you out of the way while you counter."],
      ["Inside & Outside Defense",2,"Block and counter from the inside or the outside line."],
      ["Jam, Block & Run",3,"Step in, jam and block, then get away."],
      ["Phases of Combat",3,"Six phases of a hostile situation, before, during and after, so you can escape or defuse it."],
      ["Grappling",4,"Ground skills, knowing the street is not a cage."],
      ["Sparring",4,"Practice your defenses and timing with a partner."],
      ["Magnificent 7's",5,"The seven areas that organize all of self-defense."],
      ["Personal Security Course",5,"Real defense in real places."]]}
  ];

  /* Popular quick picks, one fills a whole week (Rick, 27 Oct 2026: "popular quick picks that easily last a
     week for those that don't want to choose"), his four names as he wrote them; ids q0 to q3, each with an
     icon from the same HSP sheet */
  var QUICK=["Mini-Martial Art System via Stances","PSC Self-Defense Program","Ninja Tools and tactics","Strikes and Kicks form"];
  /* one plain line under each: 6 of 6 readers did not know what PSC or a stance system was (28 Dec 2026). PSC is his Personal
     Security Course (his book); "each stance is a mini-martial art" is the page's own answer on rank */
  var QUICK_LINE=["Each stance is a mini-martial art, with up to 10 tactics.","Personal Security Course: real defense in real places.","Stick, knife, staff, sword and more, after a waiver.","Fists, palms, elbows and kicks."];

  var PER_WEEK=5, WEEK_MIN=5; /* single picks before the stays and Book show */
  /* key: the checkout's stay (d1-d4 go as ?days=, m1-m3 as ?months=, w1d1-w2d4 as ?weeks=&days=, the rest as ?weeks=);
     cap: how many Ninja Weeks of picks it holds; book: the Book button's words. No `two`: paid in full, one Book button.
     The ladder is Day, Week, Month, Year, Mastery (Rick, 29 Oct 2026: "a simple day, week, month, year strategy").
     Every Buy names its price list to the checkout (p=), so old links keep theirs. */
  /* 28 Dec 2026, Rick's click "Lower, bed extra": the THIRD price list, p=3 at the checkout. Training only. Its $111 bed is
     gone since 30 Dec 2026 (Rick: "we don't sell beds we just provide them for free but sell the training"; his click "Take
     the $111 bed off"): never sell a bed here. A week takes up to 3 extra days, since a 4th would cost more than 2 weeks. */
  var DAY=66, DEPOSIT=222, LIVE_DEPOSIT=555, LIVE_KEPT=177; /* LIVE_KEPT: a week or less, after the first class */
  var STAYS=[
    {key:"d1", cap:1, name:"1 day", price:66, book:"Book my day", day:1},
    {key:"d2", cap:1, name:"2 days", price:132, book:"Book my 2 days", day:2},
    {key:"d3", cap:1, name:"3 days", price:198, book:"Book my 3 days", day:3},
    {key:"d4", cap:1, name:"4 days", price:264, book:"Book my 4 days", day:4},
    {key:"1", cap:1, name:"1 week", price:333, book:"Book my week"},
    {key:"2", cap:2, name:"2 weeks", price:555, two:true, book:"Book my two weeks"},
    {key:"m1", cap:4, name:"1 month", price:888, two:true, book:"Book my month"},
    {key:"m2", cap:8, name:"2 months, the belt program", price:1555, two:true, book:"Book my 2 months", belt:true},
    {key:"m3", cap:12, name:"3 months", price:1999, two:true, book:"Book my 3 months"}];
  /* 29 Dec 2026 ("Two ways to come"): how they live comes first, then how long. Live-in (CMS) has both classes and a breakfast voucher in
     the price, and a dorm bed free for who needs one. Since 30 Dec 2026 it is paid right on the page too (Rick's clicks "Pay right on the
     page" and "Yes, turn it on"): the checkout's list p=4, $555 holds a spot from 2 weeks up, no days on top of a week, and never a bed. */
  var LIVE={d1:111, d2:222, d3:333, d4:444, "1":555, "2":1111, m1:1999, m2:2998, m3:3997};
  function livesIn(){ return plan.way==="live"; }
  function list(o){ return livesIn() ? LIVE[o.key] : o.price; }
  function deposit(){ return livesIn() ? LIVE_DEPOSIT : DEPOSIT; }
  /* THE EARLY PRICE (Rick's click, 29 Dec 2026: "10% off until 31 January", both ways, a week to 3 months; live in the checkout
     since 30 Dec 2026). The checkout's own rule: 90%, rounded down to whole dollars, on the whole stay with its extra days, never a
     single day, Instructor or Mastery; it stops when 31 January is over in all of the US. The page keeps the list prices in its HTML,
     and showEarly() below puts the early ones on, so after that moment every price is right again by itself. */
  var EARLY_END=Date.UTC(2027,1,1,10);
  function early(){ return Date.now()<EARLY_END; }
  function off(n){ return early() ? Math.floor(n*90/100) : n; }
  function cost(o){ var n=list(o); return o.day ? n : off(n); }
  function maxExtra(w){ return String(w)==="1" ? 3 : 4; }
  [1,2].forEach(function(w){ for(var d=1; d<=maxExtra(w); d++) STAYS.push({key:"w"+w+"d"+d, cap:w, base:String(w), extra:d,
    name:w+(w>1?" weeks":" week")+" and "+d+(d>1?" days":" day"), price:(w===1?333:555)+DAY*d, two:w===2, book:"Book my stay"}); });
  /* two ways to pay from 2 weeks up: $222 now and the rest 2 weeks before arrival, or the whole stay now. The $222 is PART
     of the price, kept on a cancel (Rick's click, 28 Dec 2026: "$222, part of the price"; until then it was on top). */
  function total(){ return cost(stay()); }
  function find(k){ for(var i=0;i<STAYS.length;i++) if(STAYS[i].key===k) return STAYS[i]; return null; }
  function stay(){ return find(plan.stay)||find("1"); } /* else the week */
  function money(n){ return "$"+String(n).replace(/\B(?=(\d{3})+(?!\d))/g,","); }
  var KEY="ricktew-ninja-plan"; /* was "hininja-plan-v1" on ricktew.com; named plainly here because the privacy page names it (31 Oct 2026) */
  var FN="https://qegfhbseccinnxnzfhxw.supabase.co/functions/v1/ricktew-contact";
  var shown=Date.now();

  var DRAFT=!/(^|\.)ricktew\.com$/.test(location.hostname); /* a copy on this Mac sends nothing and opens no payment */

  var byId={};
  MENU.forEach(function(c){ c.items.forEach(function(it,i){ byId[c.id+i]={cat:c, name:it[0], level:it[1], line:it[2]}; }); });
  QUICK.forEach(function(n,i){ byId["q"+i]={cat:null, quick:true, name:n, level:0, line:""}; });
  function isQuick(id){ return byId[id].quick===true; }

  var plan={picks:[], stay:"1", way:"train"};
  /* the plan as weeks: a quick pick is a week of its own, single picks fill weeks 5 at a time,
     and a week still filling up comes last */
  function weeksOf(){
    var out=[], cur=null;
    plan.picks.forEach(function(id){
      if(isQuick(id)) out.push([id]);
      else { if(!cur||cur.length>=PER_WEEK){ cur=[]; out.push(cur); } cur.push(id); }
    });
    if(cur && cur.length<PER_WEEK){ out.splice(out.indexOf(cur),1); out.push(cur); }
    return out;
  }
  /* room for one more single pick, or (quick) for a whole week */
  function room(quick){
    var w=weeksOf(), last=w[w.length-1];
    if(!quick && last && !isQuick(last[0]) && last.length<PER_WEEK) return true;
    return w.length<stay().cap;
  }
  /* a week still being filled (under 5 picks) gives way to a quick pick, which is a full week by itself; before 28 Dec
     2026 the quick picks went grey, or the plan grew to 2 weeks without a word */
  function swap(){ return !ready() && stay().cap===1 && plan.picks.length>0 && !plan.picks.some(isQuick); }
  /* a shorter stay keeps the picks it has room for, full weeks first; the others wait, and come back with a longer stay (29 Dec
     2026: the "A day" row took a plan of 2 weeks of picks as it was, and the second week was gone on the next visit) */
  var spare=[];
  function fit(){
    var all=[].concat.apply([],weeksOf()).concat(spare.filter(function(id){ return plan.picks.indexOf(id)<0; }));
    plan.picks=[]; spare=[];
    all.forEach(function(id){ (room(isQuick(id))?plan.picks:spare).push(id); });
  }
  try{
    var saved=JSON.parse(localStorage.getItem(KEY)||"null");
    /* a plan saved before 29 Oct 2026 kept the stay as weeks; its 8 was the belt, now the 2 months */
    var sk=saved ? (typeof saved.stay==="string" ? saved.stay : saved.weeks===8 ? "m2" : String(saved.weeks)) : "";
    if(find(sk)) plan.stay=sk;
    if(saved && saved.way==="live"){ plan.way="live"; if(stay().extra) plan.stay=stay().base; }
    if(saved && Array.isArray(saved.picks)) saved.picks.forEach(function(id){ if(byId[id] && plan.picks.indexOf(id)<0 && room(isQuick(id))) plan.picks.push(id); });
  }catch(e){}
  function keep(){ try{ localStorage.setItem(KEY,JSON.stringify(plan)); }catch(e){} }

  /* An ad click rides on to the checkout in the same src shape NerdHostel's GNS page
     makes (gns-gads-<campaign>-<g|b|w><click id>), which TEWBEDO counts; and into the
     plan mail as source "gads", as the ask box does. */
  var AD=null, SRC="direct";
  try{
    var q=new URLSearchParams(location.search);
    [["gclid","g"],["gbraid","b"],["wbraid","w"]].some(function(k){
      if(!q.has(k[0])) return false;
      var id=q.get(k[0])||"", cid=q.get("cid")||"";
      AD={campaign:/^[0-9]{1,20}$/.test(cid)?cid:"0", kind:k[0], letter:k[1], click:/^[A-Za-z0-9_-]{1,170}$/.test(id)?id:""};
      return true;
    });
    var s0=(q.get("src")||"").toLowerCase(); if(/^[a-z]{1,20}$/.test(s0)) SRC=s0;
  }catch(e){}
  function stayParam(){ var o=stay(), k=o.key; if(o.extra) return "&weeks="+o.base+"&days="+o.extra; return k.charAt(0)==="d" ? "&days="+k.slice(1) : k.charAt(0)==="m" ? "&months="+k.slice(1) : "&weeks="+k; }
  function checkoutUrl(pay){
    /* a partner's or a post's ?src= rides on the order too (ricktew-plan-nerdhostel) */
    var src=AD&&AD.click ? "gns-gads-"+AD.campaign+"-"+AD.letter+AD.click : "ricktew-ninja"+(SRC!=="direct"?"-"+SRC:"");
    return "/hininja/buy/?sku=HIN-GNS-2W&src="+encodeURIComponent(src)+stayParam()+(livesIn()?"&p=4&sleep="+draft.sleep:"&p=3")+(pay==="deposit"||pay==="full"?"&pay="+pay:"")+(/^20\d\d-\d\d-\d\d$/.test(draft.arrive)?"&arrive="+draft.arrive:""); /* the payment page's own arrival box starts filled in (Rick, 2 Jan 2027: asked once; the Digital Dojo reads it) */
  }

  function el(tag,cls,text){ var n=document.createElement(tag); if(cls) n.className=cls; if(text!=null) n.textContent=text; return n; }
  function btn(cls,text,fn){ var b=el("button",cls,text); b.type="button"; b.addEventListener("click",fn); return b; }
  function has(id){ return plan.picks.indexOf(id)>=0; }
  function toggle(id){
    var i=plan.picks.indexOf(id);
    if(i>=0){ plan.picks.splice(i,1); if(isQuick(id) && spare.length) fit(); } /* a quick pick taken out makes room again for the picks it pushed aside */
    else if(room(isQuick(id))) plan.picks.push(id);
    keep();
  }
  /* a pick in the plan, tapped to take it out; a Ninja Week no longer complete goes back to the menu */
  function chip(id,where,focus){
    var c=btn("chip"+(isQuick(id)?" quick":""),byId[id].name,function(){ toggle(id); if(!ready() && (step==="ready" || step==="book" && !stay().belt)) step="menu"; render(focus); });
    c.setAttribute("aria-label","Remove "+byId[id].name+" from your "+where);
    c.appendChild(el("span","x","×")).setAttribute("aria-hidden","true");
    return c;
  }
  var BELTS=["","Yellow belt","Orange belt","Green belt","Blue belt","Red belt"];
  function levelText(it){ return it.level ? BELTS[it.level] : ""; }

  var step="menu", openCat=null, chose=false; /* chose: they came from a price, so the menu says what is still to do (a reader nearly left, 2 Jan 2027) */
  var draft={name:"", email:"", friend:"", cls:"", arrive:"", sleep:""}; /* what was typed in the form survives a re-render (a week added on the form step) */
  function go(s,focus){ step=s; render(focus!==false); }

  /* how they live: one choice for the menu, the price lists and the form. Live-in has no days on top of a week */
  function setWay(w){
    plan.way=w==="live"?"live":"train";
    if(livesIn() && stay().extra) plan.stay=stay().base;
    /* live-in books without picks; training only needs its week first */
    if(!livesIn() && step==="book" && !ready() && !stay().belt) step="ready";
    keep(); showWay();
  }
  function showWay(){
    [["train","price-train"],["live","price-live"]].forEach(function(x){ var p=document.getElementById(x[1]); if(p) p.hidden=plan.way!==x[0]; });
    [].forEach.call(document.querySelectorAll(".way-tabs"),function(t){ t.hidden=false;
      [].forEach.call(t.querySelectorAll("button"),function(b){ b.setAttribute("aria-pressed",b.getAttribute("data-way")===plan.way?"true":"false"); }); });
  }
  /* the big button under a plan, both ways to the booking step */
  function bookBtn(cls){ return btn(cls,livesIn()?"Book live-in: "+stay().name+", "+money(total()):stay().book,function(){ go("book"); }); }
  function toReserve(program,length){
    var g=document.getElementById("reserveProgram"), t=document.getElementById("reserveMsg");
    if(g && program){ g.value=program; g.dispatchEvent(new Event("change",{bubbles:true})); }
    /* the length's box is drawn once the program is picked */
    if(length) setTimeout(function(){ var l=document.getElementById("reserveStay"); if(l) l.value=length; },80);
    if(t && plan.picks.length && (!t.value.trim() || /^My picks from the Ninja Menu: [^\n]*\n*$/.test(t.value))) t.value="My picks from the Ninja Menu: "+plan.picks.map(function(id){ return byId[id].name; }).join(", ")+"\n\n";
  }

  /* the plan, week by week: picks fill the weeks in order, 5 a week */
  function tray(onBook){
    var t=el("div","tray");
    if(onBook){
      var sl=el("div","stay-line");
      sl.appendChild(el("span","stay-l","Your stay"));
      sl.appendChild(el("b",null,(livesIn()?"Live-in, ":"")+stay().name+", "+money(total())));
      sl.appendChild(btn("mc-back","Change",function(){ go("ready"); }));
      t.appendChild(sl);
    } else {
    var wr=el("div","stays ways-o"); wr.setAttribute("role","group"); wr.setAttribute("aria-label","How do you want to live?");
    wr.appendChild(el("span","stay-l","How do you want to live?"));
    [["train","Training only","One class a day"],["live","Live-in","Both classes, breakfast, free bed"]].forEach(function(w){
      var b=btn("stay-o",null,function(){ setWay(w[0]); render(false); var f=root.querySelector('.ways-o .stay-o[aria-pressed="true"]'); if(f) f.focus(); say(w[1]+". "+stay().name+", "+money(cost(stay()))+"."); });
      b.setAttribute("aria-pressed",plan.way===w[0]?"true":"false");
      b.appendChild(el("b",null,w[1])); b.appendChild(el("span",null,w[2]));
      wr.appendChild(b);
    });
    t.appendChild(wr);
    var st=el("div","stays"); st.setAttribute("role","group"); st.setAttribute("aria-label","Your stay");
    st.appendChild(el("span","stay-l","How long?"));
    var used=weeksOf().length;
    /* the days are one choice ("Days", $222 a day) with its own row of 1 to 4 under it */
    var pick=function(k){ plan.stay=k; fit(); keep(); render(false); var f=root.querySelector('.stays:not(.ways-o) .stay-o[aria-pressed="true"]'); if(f) f.focus(); };
    STAYS.forEach(function(o){
      if(o.day>1 || o.extra) return;
      var on=o.day ? !!stay().day : o.key===plan.stay || stay().base===o.key;
      var b=btn("stay-o",null,function(){ pick(o.day && stay().day ? plan.stay : o.key); });
      b.setAttribute("aria-pressed",on?"true":"false");
      b.disabled=used>o.cap;
      b.appendChild(el("b",null,o.day?"Days":o.name)); b.appendChild(el("span",null,o.day?money(cost(o))+" a day":money(cost(o))));
      st.appendChild(b);
    });
    if(early()) st.appendChild(el("p","tray-n early-n","Early price: 10% off, from a week to 3 months. Until 31 January 2027."));
    t.appendChild(st);
    if(stay().day){
      var dr=el("div","stays days"); dr.setAttribute("role","group"); dr.setAttribute("aria-label","How many days");
      dr.appendChild(el("span","stay-l","How many days?"));
      STAYS.forEach(function(o){
        if(!o.day) return;
        var b=btn("stay-o",null,function(){ pick(o.key); });
        b.setAttribute("aria-pressed",o.key===plan.stay?"true":"false");
        b.appendChild(el("b",null,String(o.day))); b.appendChild(el("span",null,money(cost(o))));
        dr.appendChild(b);
      });
      t.appendChild(dr);
    }
    /* 1 week or 2 weeks: extra days on top, none to 4 */
    var wk=stay().base || (plan.stay==="1"||plan.stay==="2" ? plan.stay : "");
    if(wk && !livesIn()){
      var xr=el("div","stays days"); xr.setAttribute("role","group"); xr.setAttribute("aria-label","Add days");
      xr.appendChild(el("span","stay-l","Add days? "+money(DAY)+" a day"+(early()?", less the early 10%":"")));
      for(var x=0; x<=maxExtra(wk); x++){
        var o=x ? find("w"+wk+"d"+x) : find(wk);
        var b=btn("stay-o",null,(function(k){ return function(){ pick(k); }; })(o.key));
        b.setAttribute("aria-pressed",o.key===plan.stay?"true":"false");
        b.appendChild(el("b",null,x ? "+"+x+(x>1?" days":" day") : "None")); b.appendChild(el("span",null,money(cost(o))));
        xr.appendChild(b);
      }
      t.appendChild(xr);
    }
    }
    if(stay().belt) t.appendChild(el("p","tray-n","The belt program: yellow belt first. Your picks join the class too."));
    /* only the weeks that hold picks: an empty Week 2 under "ready" read as unfinished (25 Oct round) */
    var weeks=weeksOf(); if(!weeks.length) weeks=[[]];
    weeks.forEach(function(wk,w){
      var row=el("div","wk");
      row.appendChild(el("span","wk-l","Week "+(w+1)));
      var chips=el("div","wk-c");
      if(wk.length && isQuick(wk[0])) chips.appendChild(chip(wk[0],"plan",true));
      else for(var s=0; s<PER_WEEK; s++){
        if(wk[s]) chips.appendChild(chip(wk[s],"plan",true));
        else { var e=el("span","chip open"); e.setAttribute("aria-hidden","true"); chips.appendChild(e); }
      }
      row.appendChild(chips);
      t.appendChild(row);
    });
    var out=spare.filter(function(id){ return !has(id); }).length;
    if(out) t.appendChild(el("p","tray-n",out>1?out+" more picks do not fit this stay. They come back if you pick a longer one.":"1 more pick does not fit this stay. It comes back if you pick a longer one."));
    if(plan.picks.length || stay().belt || livesIn()) t.appendChild(el("p","tray-n",!plan.picks.length?(livesIn()?"No picks needed to book live-in. Add some if you like.":"No picks needed for the belt program. Add some if you like."):room(false)?plan.picks.length+" picked. Add more for your other weeks if you like, up to "+PER_WEEK+" a week.":plan.picks.length+" picked. "+(stay().day?"That fills your days.":"That fills your stay.")));
    return t;
  }

  /* the first week filling up, before the stays and Book show */
  function weekProgress(){
    var t=el("div","tray");
    var row=el("div","wk");
    row.appendChild(el("span","wk-l","Week 1"));
    var chips=el("div","wk-c");
    for(var s=0; s<WEEK_MIN; s++){
      var id=plan.picks[s];
      if(id) chips.appendChild(chip(id,"Ninja Week",false));
      else { var e=el("span","chip open"); e.setAttribute("aria-hidden","true"); chips.appendChild(e); }
    }
    row.appendChild(chips);
    var left=WEEK_MIN-plan.picks.length;
    var h=el("div","stay-l","Your Ninja Week");
    t.appendChild(h);
    t.appendChild(row);
    t.appendChild(el("p","tray-n",plan.picks.length?left+" more to go."+(stay().day?" Even for "+(stay().day>1?"a few days":"one day")+", pick 5: Rick fits in as many as he can.":""):"Rick fits in as many of your picks as the week allows, and you also learn what the others chose."));
    return t;
  }
  function ready(){ return plan.picks.length>=WEEK_MIN || plan.picks.some(isQuick); }
  var live=el("p","sr-only"); live.setAttribute("aria-live","polite"); root.parentNode.insertBefore(live,root.nextSibling);
  function say(m){ live.textContent=""; setTimeout(function(){ live.textContent=m; },60); }

  function head(kicker,title){
    var h=el("h2","mc-h",title); h.tabIndex=-1;
    var f=document.createDocumentFragment();
    f.appendChild(el("div","mc-k",kicker)); f.appendChild(h);
    return {frag:f, h:h};
  }

  function render(focus){
    root.textContent="";
    var hd;
    if(step==="menu"){
      hd=head("The Ninja Menu: personalize your martial art camp","What do you want to learn?"); /* "Need to label this NINJA MENU so that we can mention it in the text" (Rick, 29 Oct 2026) */
      root.appendChild(hd.frag);
      /* two sentences at most in this box (Rick, 27 Oct 2026: "Max of two sentences on the right"); the
         workshop line is the hero's, beside it; "Pick 5 Tactics" and the kicker are his, 27 Oct ("it is not a quiz") */
      /* "tactics" explained once (Rick's click "Explain it once", 29 Oct 2026: 8 of 11 readers asked "you mean techniques?") */
      root.appendChild(el("p","mc-p",chose&&!ready()&&!livesIn()?"You chose "+stay().name+", "+money(total())+". First pick 5 tactics, the techniques you want to learn, or one quick pick. Then you book.":"Pick 5 tactics: the techniques you want to learn. Press one to start."));
      /* no video here: Vid's explainer of how to pick was dropped (Rick's click, 27 Oct 2026, "Drop the video",
         after the menu got its icons and quick picks); its cuts stay on the Extreme Pro */
      var tiles=el("div","tiles");
      MENU.forEach(function(c){
        var picked=plan.picks.filter(function(id){ return byId[id].cat===c; }).length;
        /* an icon from the Home Study Program's yellow belt set (Level_1complete.ai) in place of the
           technique list, so the menu is shorter (Rick, 27 Oct 2026: "Is there a way to shorten the height of
           the ninja menu? Maybe don't list stances but show an image icon instead. We actually made a bunch
           for HSP a long time ago") */
        var b=btn("tile",null,function(){ openCat=c; go("pick"); });
        var im=el("img"); im.src="/hininja/img/menu/"+c.id+".webp"; im.alt=""; im.width=52; im.height=52;
        b.appendChild(im);
        b.appendChild(el("b",null,c.name));
        if(picked){ b.appendChild(el("span","tile-n",String(picked))).setAttribute("aria-hidden","true"); b.setAttribute("aria-label",c.name+", "+picked+" picked"); }
        tiles.appendChild(b);
      });
      root.appendChild(tiles);
      /* the five boxes sit right under the icons, so "pick 5" shows what it means (Rick, 1 Jan 2027: "the ninja menu concept is not straight forward like we designed it") */
      var filling=!ready() && !livesIn(); /* live-in can book without picks */
      if(filling) root.appendChild(weekProgress());
      var ql=el("div","qp-l",filling?"Or a popular quick pick · a full week each":"Popular quick picks · a full week each"); ql.id="qpL";
      root.appendChild(ql);
      var qs=el("div","qps"); qs.setAttribute("role","group"); qs.setAttribute("aria-labelledby","qpL");
      QUICK.forEach(function(n,i){
        var id="q"+i, on=has(id);
        var b=btn("qp",null,function(){
          var wasReady=ready(); if(!on && !room(true) && swap()){ spare=plan.picks.concat(spare); plan.picks=[]; } /* they wait, and the plan says so (three readers, 2 Jan 2027: gone without a word) */
          toggle(id);
          if(!on && !wasReady && ready()){ go("ready"); return; }
          render(false);
          var again=root.querySelectorAll(".qp")[i]; if(again) again.focus();
          say((on?"Removed ":"Added ")+n+".");
        });
        b.setAttribute("aria-pressed",on?"true":"false");
        if(!on && !room(true) && !swap()) b.disabled=true;
        var im=el("img"); im.src="/hininja/img/menu/"+id+".webp"; im.alt=""; im.width=34; im.height=34;
        var qt=el("span",null,n); qt.appendChild(el("small",null,QUICK_LINE[i])); b.appendChild(im); b.appendChild(qt);
        qs.appendChild(b);
      });
      root.appendChild(qs);
      if(!filling){
        root.appendChild(tray());
        root.appendChild(bookBtn("btn btn-red mc-go"));
      }
    }
    else if(step==="pick"){
      var c=openCat;
      root.appendChild(btn("mc-back","Back to the menu",function(){ go("menu"); }));
      hd=head("The Ninja Menu","Which "+(c.id==="nt"?"tool":c.id==="sd"?"one":c.id==="bm"?"move":c.name.toLowerCase().replace(/s$/,""))+"?");
      root.appendChild(hd.frag);
      if(c.note) root.appendChild(el("p","mc-p",c.note));
      root.appendChild(el("p","mc-any","Any level can pick any technique: every drill has an easier version."));
      var full=!room(false);
      var ul=el("ul","picks");
      c.items.forEach(function(it,i){
        var id=c.id+i, on=has(id);
        var li=el("li");
        var b=btn("pick",null,function(){
          var was=has(id), wasReady=ready(); toggle(id);
          if(!was && !wasReady && ready()){ go("ready"); return; }
          render(false);
          var again=root.querySelectorAll(".pick")[i]; if(again) again.focus();
          if(!was) say("Added "+it[0]+". "+(ready()?"":(WEEK_MIN-plan.picks.length)+" more to go."));
          else say("Removed "+it[0]+".");
        });
        b.setAttribute("aria-pressed",on?"true":"false");
        if(full && !on) b.disabled=true;
        var top=el("span","pick-t");
        top.appendChild(el("b",null,it[0]));
        top.appendChild(el("span","pick-l"+(on||!it[1]?"":" lv"+it[1]),on?"Added":levelText(byId[id])));
        b.appendChild(top);
        b.appendChild(el("span","pick-d",it[2]));
        li.appendChild(b); ul.appendChild(li);
      });
      root.appendChild(ul);
      if(full) root.appendChild(el("p","mc-p",!stay().belt?"That fills your stay. Pick a longer one in your plan, or tap a pick to swap it out.":"Your weeks are full. Tap a pick in your plan to swap it out."));
      var bar=el("div","mc-bar");
      bar.appendChild(el("span",null,ready()?"Your Ninja Week is ready":plan.picks.length+" of "+WEEK_MIN+" picked"));
      bar.appendChild(ready()?btn("btn btn-red","See my week",function(){ go("ready"); }):btn("btn btn-quiet","Other areas",function(){ go("menu"); }));
      root.appendChild(bar);
      if(!ready() && !livesIn()){
        root.appendChild(weekProgress());
      } else {
        root.appendChild(tray());
        root.appendChild(bookBtn("btn btn-red mc-go"));
      }
    }
    else if(step==="ready"){
      /* the belt program and live-in book without picks; any other stay needs its 5 first, said here and not after the form */
      var need=!ready() && !stay().belt && !livesIn() ? WEEK_MIN-plan.picks.length : 0;
      hd=head("Your Ninja Week",ready()?"Your Ninja Week is ready":need?"Pick "+need+" more":"Your stay");
      root.appendChild(hd.frag);
      var get=el("ul","mc-get");
      /* short ticks, not sentences (Rick's pick "Short ticks", 27 Oct 2026); the times, who teaches
         and the dates are on the page below, in When and How */
      ["A workshop, built from everyone's picks",
       livesIn()?"Both 2-hour classes, 8 to 10am and 8 to 10pm":"One 2-hour class a day: 8 to 10am, or 8 to 10pm",
       "The WinJitsu app",
       livesIn()?"A breakfast voucher each class day, a T-shirt, and a free dorm bed if you need one":"You sleep at your own place",
       "Arrive any day from 2 April 2027"].forEach(function(t){ get.appendChild(el("li",null,t)); });
      root.appendChild(get);
      root.appendChild(el("p","mc-p","Now pick how you live, then how long you stay."));
      root.appendChild(tray());
      var row=el("div","mc-stack");
      row.appendChild(need?btn("btn btn-red","Pick "+need+" more",function(){ go("menu"); }):bookBtn("btn btn-red"));
      if(!need && room(false)) row.appendChild(btn("btn btn-quiet","Add more picks",function(){ go("menu"); }));
      root.appendChild(row);
    }
    else if(step==="book"){
      root.appendChild(btn("mc-back","Back to the menu",function(){ go("menu"); }));
      hd=head("Your plan","Save your plan and book");
      root.appendChild(hd.frag);
      root.appendChild(tray(true));
      /* one step up from each stay; nothing past the belt or the 3 months */
      var k=stay().key, set=function(n){ return function(){ plan.stay=n; fit(); keep(); render(false); }; };
      var $k=function(n){ return money(cost(find(n))); }, DAYTXT=early()?"Add a day":"Add a day for "+money(DAY);
      var ORDAY=livesIn()?"":" Or add a day.";
      var DAYUP="Stay longer? Add a day for "+$k("d1")+", or make it a week for "+$k("1")+".";
      var UP={d1:[DAYUP,"d2","2 days in all, "+$k("d2")], d2:[DAYUP,"d3","3 days in all, "+$k("d3")], d3:[DAYUP,"d4","4 days in all, "+$k("d4")],
        d4:["Stay longer? A week is 7 days with "+(livesIn()?10:5)+" classes, "+$k("1")+"."],
        "1":["Stay longer? Make it 2 weeks for "+$k("2")+", or a month for "+$k("m1")+"."+ORDAY,"2","2 weeks in all, "+$k("2")],
        "2":["Stay longer? Make it a month for "+$k("m1")+", or 2 months in the belt program for "+$k("m2")+"."+ORDAY,"m1","1 month, "+$k("m1")],
        m1:["Stay longer? 2 months in the belt program is "+$k("m2")+"."]}[k];
      /* a week or two plus days: one more day while there is room, else the next stay up */
      var o0=stay(), nx=o0.extra && o0.extra<maxExtra(o0.base) ? find("w"+o0.base+"d"+(o0.extra+1)) : null;
      if(o0.extra) UP = nx ? ["Stay longer? "+DAYTXT+".",nx.key,nx.name+", "+money(cost(nx))]
        : o0.base==="1" ? ["Stay longer? Make it 2 weeks for "+$k("2")+".","2","2 weeks in all, "+$k("2")] : ["Stay longer? Make it a month for "+$k("m1")+".","m1","1 month, "+$k("m1")];
      if(UP){
        var up=el("div","upsell");
        up.appendChild(el("p",null,UP[0]));
        if(UP[1]) up.appendChild(btn("btn btn-quiet",UP[2],set(UP[1])));
        if(stay().day) up.appendChild(btn("btn btn-quiet","1 week, "+$k("1"),set("1")));
        /* the buttons are the ones the words name (a reader, 2 Jan 2027: the text said a month, the button 2 months) */
        if(k==="1") up.appendChild(btn("btn btn-quiet","1 month, "+$k("m1"),set("m1")));
        if(k==="2"||k==="m1") up.appendChild(btn("btn btn-quiet","2 months, the belt program, "+$k("m2"),set("m2")));
        if((k==="1"||k==="2") && !livesIn()) up.appendChild(btn("btn btn-quiet",early()?find("w"+k+"d1").name+", "+$k("w"+k+"d1"):"Add a day, $66",set("w"+k+"d1")));
        root.appendChild(up);
      }
      root.appendChild(bookForm());
    }
    /* a step can be much shorter than the last (a long list, then the form): bring the
       card's top back into view, then put focus on the step's heading */
    if(focus && hd){
      if(root.getBoundingClientRect().top<0) root.scrollIntoView({block:"start"});
      hd.h.focus({preventScroll:true});
    }
  }

  var MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
  function longDate(v){ var p=v.split("-"); return (+p[2])+" "+MONTHS[+p[1]-1]+" "+p[0]; }
  var FIRST_DAY="2027-04-02"; /* the page: "Arrive any day from 2 April 2027" (Rick, 28 Dec 2026) */

  var SLEEP={later:"decides later", dorm:"a free dorm bed, please", own:"own place"};
  function planText(friend,pay){
    var lines=["My plan, from the Ninja Menu on the Ninja Course page.","","Stay: "+(livesIn()?"Live-in, ":"")+stay().name+", "+money(total())+(stay().belt?" (yellow belt first)":"")];
    if(total()<list(stay())) lines.push("Early price: 10% off, already taken off. The list price is "+money(list(stay())));
    if(pay==="deposit") lines.push("Paying: "+money(deposit())+" now to hold the spot, the rest, "+money(total()-deposit())+", 2 weeks before arrival");
    if(pay==="full") lines.push("Paying: in full now, "+money(total()));
    if(!pay) lines.push("Paying: in full, "+money(total()));
    if(friend) lines.push("Friend, FREE (booked in November): "+friend+", same dates, same stay");
    if(draft.arrive) lines.push("Arrival, desired or estimated: "+longDate(draft.arrive));
    if(livesIn()) lines.push("Class: both, morning and evening","Sleeping: "+SLEEP[draft.sleep]);
    else if(draft.cls) lines.push("Class: "+(draft.cls==="unsure"?"not sure yet":draft.cls));
    lines.push("");
    if(!plan.picks.length) lines.push("No picks yet.");
    weeksOf().forEach(function(wk,w){
      lines.push("Week "+(w+1)+": "+(isQuick(wk[0])?"Quick pick: "+byId[wk[0]].name:wk.map(function(id){ return byId[id].name+" ("+byId[id].cat.name+")"; }).join(", ")));
    });
    return lines.join("\n");
  }

  function bookForm(){
    var f=el("form","mc-form"); f.noValidate=true;
    var r2=el("div","row2");
    function fld(id,label,type,ac,max){
      var d=el("div","fld"); var l=el("label",null,label); l.htmlFor=id;
      var i=el("input"); i.id=id; i.type=type; i.autocomplete=ac; i.maxLength=max; i.required=true;
      d.appendChild(l); d.appendChild(i); return {d:d,i:i};
    }
    var nm=fld("planName","Your name","text","name",100), em=fld("planEmail","Your email","email","email",200);
    nm.i.value=draft.name; em.i.value=draft.email;
    nm.i.addEventListener("input",function(){ draft.name=nm.i.value; });
    em.i.addEventListener("input",function(){ draft.email=em.i.value; });
    r2.appendChild(nm.d); r2.appendChild(em.d); f.appendChild(r2);
    f.appendChild(el("p","mc-small","Booking for somebody else? Write the name of the person who comes, and an email you read."));
    /* Rick, 29 Oct 2026: "include desired arrival date or estimated arival date" */
    var ar=fld("planArrive","Your arrival date, or your best guess","date","off",10);
    ar.d.className="fld fr"; ar.i.min=FIRST_DAY; ar.i.value=draft.arrive;
    ar.i.addEventListener("input",function(){ draft.arrive=ar.i.value; });
    f.appendChild(ar.d);
    /* the November friend promo (the page's script sets promo-on until 30 November 2026): the friend rides in
       the plan mail, the checkout stays one item */
    var fr=null;
    if(document.documentElement.classList.contains("promo-on")){
      fr=fld("planFriend","Bringing a friend for free? Their name","text","off",100);
      fr.d.className="fld fr"; fr.i.required=false; fr.i.value=draft.friend;
      fr.i.addEventListener("input",function(){ draft.friend=fr.i.value; });
      f.appendChild(fr.d);
    }
    if(!livesIn()) f.appendChild(el("p","mc-small","Training only comes without a bed. Need one? With live-in, a dorm bed is free."));
    /* which class (Rick, 28 Dec 2026: "Two classes a day", each student picks one); it rides in the plan mail */
    function choice(legend,opts,key,attr){
      var box=el("fieldset","mc-bed"); box.appendChild(el("legend",null,legend));
      opts.forEach(function(o){
        var b=el("button","bed-o",o[1]); b.type="button"; b.setAttribute(attr,o[0]);
        b.setAttribute("aria-pressed",draft[key]===o[0]?"true":"false");
        b.addEventListener("click",function(){ draft[key]=o[0];
          [].forEach.call(box.querySelectorAll(".bed-o"),function(x){ x.setAttribute("aria-pressed",x===b?"true":"false"); }); });
        box.appendChild(b);
      });
      f.appendChild(box);
    }
    /* live-in has both classes, so it asks where they sleep; the answer rides to the checkout and in the plan mail */
    if(livesIn()) choice("Where will you sleep?",[["later","I will decide later"],["dorm","A free dorm bed"],["own","My own place"]],"sleep","data-sleep");
    else choice("Which class?",[["morning","Morning, 8 to 10am"],["evening","Evening, 8 to 10pm"],["unsure","Not sure yet"]],"cls","data-class");
    /* a stay with no pay-now price (a day, the 1 week) has one button, paid in full: no ?pay rides to the checkout */
    var twoWays=!!stay().two, payWith=twoWays?"deposit":"";
    var pays=el("div","mc-pay");
    var send=el("button","btn btn-red",twoWays?"Hold my spot: "+money(deposit())+" now":stay().book+": "+money(total())); send.type="submit"; send.setAttribute("data-pay",twoWays?"deposit":"none");
    var whole=el("button","btn btn-quiet",twoWays?"Pay in full now: "+money(total()):""); whole.type="submit"; whole.setAttribute("data-pay","full");
    send.addEventListener("click",function(){ payWith=twoWays?"deposit":""; });
    whole.addEventListener("click",function(){ payWith="full"; });
    pays.appendChild(send); if(twoWays) pays.appendChild(whole); f.appendChild(pays);
    var err=el("p","err"); err.setAttribute("role","alert"); f.appendChild(err);
    /* live-in, after the first class: a week or less keeps $177, from 2 weeks up the $555, never more than was paid (one day is $111) */
    /* cancelled before arrival (Rick's click, 30 Dec 2026: "All but the hold"): the part that holds the spot is kept, for a day or a week $66 or $177 */
    var hold=twoWays?deposit():livesIn()?LIVE_KEPT:DAY, cancelled=total()>hold?"If you cancel before you come, we keep "+money(hold)+", and anything more you paid goes back to you. ":"";
    var back=!livesIn()?"Not for you after your first class? You get your money back, minus $66 for that class. After that, all sales are final."
      :total()<=LIVE_KEPT?"All sales are final."
      :"Not for you after your first class? We keep "+money(twoWays?LIVE_DEPOSIT:LIVE_KEPT)+", and the rest goes back to you. After that, all sales are final.";
    f.appendChild(el("p","mc-small","Your plan goes to Rick. Then comes the secure checkout, with your arrival date already filled in. "+(twoWays?money(deposit())+" holds your spot. It is part of the price: the rest, "+money(total()-deposit())+", is due 2 weeks before you arrive. Or pay in full now. ":"A day or a week is paid in full. ")+cancelled+"Ill, or your flights change? Your dates can move, within a year of buying. "+back));
    var askA=btn("mc-ask","A question about your plan? Ask the ninja",function(){ if(window.rtAskOpen) window.rtAskOpen(); });
    f.appendChild(askA);
    f.addEventListener("submit",function(e){
      e.preventDefault(); err.textContent=""; err.classList.remove("on");
      var name=nm.i.value.trim(), email=em.i.value.trim();
      function fail(m){ err.textContent=m; err.classList.add("on"); }
      if(!name||!email){ fail("Your name and an email for Rick to send your plan to."); return; }
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){ fail("That email address does not look right."); return; }
      draft.arrive=ar.i.value;
      if(!draft.arrive){ fail("Your arrival date, or your best guess."); return; }
      if(draft.arrive<FIRST_DAY){ fail("Classes start 2 April 2027: pick a date from then."); return; }
      if(livesIn() && !draft.sleep){ fail("Where will you sleep: pick one. You can decide later."); return; }
      if(!livesIn() && !draft.cls){ fail("Which class: morning, evening or not sure yet?"); return; }
      if(!livesIn() && !ready() && !stay().belt){ fail("Build your Ninja Week first: 5 picks from the menu."); return; }
      var trap=document.getElementById("askWebsite");
      var data={name:name, email:email, subject:"plan", message:planText(fr?fr.i.value.trim():"",payWith), website:trap?trap.value:"",
        elapsedMs:Date.now()-shown, source:AD?"gads":SRC};
      if(AD){ data.adCampaign=AD.campaign; if(AD.click) data.adClick=AD.kind+":"+AD.click; }
      var pressed=payWith==="full"?whole:send; send.disabled=true; whole.disabled=true; pressed.textContent="Saving your plan...";
      /* the sale never waits on the mail: on an answer, an error or 6 seconds, on to the checkout */
      var left=false;
      function on(){ if(left) return; left=true; pressed.textContent="Taking you to the checkout..."; if(DRAFT){ window.__checkout=checkoutUrl(payWith); pressed.textContent="Draft: the payment page opens here"; return; } location.assign(checkoutUrl(payWith)); }
      setTimeout(on,6000);
      if(DRAFT){ window.__plan=data; on(); return; }
      fetch(FN,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)}).then(on,on);
    });
    return f;
  }

  /* a stay button outside the menu (the belt program, and the price cards since 28 Oct 2026) picks the
     stay; the belt needs no picks, any other stay still builds its Ninja Week first */
  [].forEach.call(document.querySelectorAll("a[data-stay]"),function(a){
    a.addEventListener("click",function(){
      var k=a.getAttribute("data-stay"); if(k==="8") k="m2"; /* the belt's old key, in links already out */
      if(k==="keep") k=plan.stay; /* Book now: the stay stays what it was */
      if(!find(k)) return;
      /* a price card names its way (training only when it does not); "keep" keeps the stay they had, and the way too unless it names one */
      var w=a.getAttribute("data-way"); if(w || a.getAttribute("data-stay")!=="keep") setWay(w||"train");
      /* live-in books without picks; data-step="ready" shows first what they get and how long they can stay */
      plan.stay=k; if(livesIn() && stay().extra) plan.stay=stay().base;
      fit(); keep(); step=livesIn()?(a.getAttribute("data-step")||"book"):(stay().belt||ready())?"book":"menu"; chose=step==="menu"; render(false);
      setTimeout(function(){ var h=root.querySelector(".mc-h"); if(h) h.focus({preventScroll:true}); },400);
    });
  });
  /* a photo at the top opens its own area of the menu (30 Dec 2026) */
  [].forEach.call(document.querySelectorAll("#p-ninja-course a[data-area]"),function(a){
    a.addEventListener("click",function(){
      var c=MENU.filter(function(m){ return m.id===a.getAttribute("data-area"); })[0]; if(!c) return;
      openCat=c; step="pick"; render(false);
      setTimeout(function(){ var h=root.querySelector(".mc-h"); if(h) h.focus({preventScroll:true}); },400);
    });
  });
  /* "Book now" once there is a plan goes back to that plan, not to the price list (three readers, 30 Dec 2026) */
  [].forEach.call(document.querySelectorAll('#p-ninja-course .nc-acts a[href="#nc-ways"],#ncBook'),function(a){
    a.addEventListener("click",function(){
      var has=step!=="menu"||ready(); a.setAttribute("href",has?"#nc-menu":"#nc-ways");
      if(has && step==="menu"){ step="ready"; render(false); }
    });
  });
  /* Reserve a spot (Instructor, Mastery, a private group, a school): the picks go into the message, the card's program into the form (28 Dec 2026) */
  [].forEach.call(document.querySelectorAll('a[href="#nc-reserve"]'),function(a){
    a.addEventListener("click",function(){
      toReserve(a.getAttribute("data-program"),a.getAttribute("data-length"));
    });
  });
  /* the two ways: the switch in the prices, and every link that names a way */
  [].forEach.call(document.querySelectorAll("#p-ninja-course [data-way]"),function(a){
    if(root.contains(a) || a.hasAttribute("data-stay")) return; /* a price row does both, above */
    a.addEventListener("click",function(){ setWay(a.getAttribute("data-way")); render(false); });
  });
  showWay();
  /* the early price on the page's own lists and in the form: the list price struck through, the early one beside it */
  (function showEarly(){
    if(!early()) return;
    [].forEach.call(document.querySelectorAll("#p-ninja-course [data-early]"),function(e){
      var p=/^(.*?)\$([\d,]+)(.*)$/.exec(e.textContent); if(!p) return;
      var now=money(off(+p[2].replace(/,/g,"")));
      if(e.tagName==="OPTION"){ e.textContent=p[1]+now+p[3]; return; }
      e.textContent="";
      e.appendChild(el("span","sr-only","List price ")); e.appendChild(el("s",null,"$"+p[2]));
      e.appendChild(el("span","sr-only",", early price")); e.appendChild(document.createTextNode(" "+now+p[3]));
    });
    [].forEach.call(document.querySelectorAll("#p-ninja-course .nc-early"),function(e){ e.hidden=false; });
  })();
  /* Back from the checkout: a phone shows this page just as it was left, with the Book buttons off and "Taking you to the checkout..." on them. Drawn
     again, they work, and what was typed is still there (martialartcamp's sim test, 1 Jan 2027) */
  window.addEventListener("pageshow",function(e){ if(e.persisted && step==="book") render(false); });
  render(false);
})();
