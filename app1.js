const SB_URL="https://"+"urwbwhqgfwgqfoiigrhp"+".supabase.co";
const SB_KEY="sb_publishable_8hIogIi57PQfnWx7mD4C2A_S7XPldAD";
const $=id=>document.getElementById(id);
const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const isDev=l=>String(l||"").toLowerCase()==="developer";

let authMode=0,curTab=0,uL=localStorage.getItem("tm_ul")||"",uN="",eqN="";
let dbU={},rms=[],msgs=[],cur=null,selChats=[],longT=null;
let frList=JSON.parse(localStorage.getItem("tm_fr")||"[]");
let blList=JSON.parse(localStorage.getItem("tm_bl")||"[]");
let pinList=JSON.parse(localStorage.getItem("tm_pin")||"[]");
let muteList=JSON.parse(localStorage.getItem("tm_mute")||"[]");
let chatBg=JSON.parse(localStorage.getItem("tm_cbg")||"{}");
let unrMap=JSON.parse(localStorage.getItem("tm_unr")||"{}");
let repObj=null,recObj=null,recChunks=[],netState="ok";

const STK={
  "🐺 Волк Tay":'<div style="width:112px;height:112px;border-radius:22px;background:linear-gradient(135deg,#00e5ff,#0066ff);display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:54px">🐺</span><span style="font-size:10px;font-weight:900;color:#0b141a;background:#fff;padding:1px 7px;border-radius:7px">TAY TEAM</span></div>',
  "🔥 Огонь":'<div style="width:112px;height:112px;border-radius:22px;background:linear-gradient(135deg,#ff6d00,#d50000);display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:54px">🔥</span><span style="font-size:10px;font-weight:900;color:#fff;background:rgba(0,0,0,.4);padding:1px 7px;border-radius:7px">ОГОНЬ!</span></div>',
  "👑 Король":'<div style="width:112px;height:112px;border-radius:22px;background:linear-gradient(135deg,#ffd700,#ff8f00);display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:54px">👑</span><span style="font-size:10px;font-weight:900;color:#111;background:#fff;padding:1px 7px;border-radius:7px">КОРОЛЬ</span></div>',
  "💎 Алмаз":'<div style="width:112px;height:112px;border-radius:22px;background:linear-gradient(135deg,#00e5ff,#2979ff);display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:54px">💎</span><span style="font-size:10px;font-weight:900;color:#fff;background:rgba(0,0,0,.4);padding:1px 7px;border-radius:7px">ТОПЧИК</span></div>',
  "🚀 В космос":'<div style="width:112px;height:112px;border-radius:22px;background:linear-gradient(135deg,#7c4dff,#304ffe);display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:54px">🚀</span><span style="font-size:10px;font-weight:900;color:#fff;background:rgba(0,0,0,.4);padding:1px 7px;border-radius:7px">В КОСМОС</span></div>',
  "❄️ Снежок":'<div style="width:112px;height:112px;border-radius:22px;background:linear-gradient(135deg,#81d4fa,#0288d1);display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:54px">❄️</span><span style="font-size:10px;font-weight:900;color:#081b29;background:#fff;padding:1px 7px;border-radius:7px">ЗИМА</span></div>'
};

function toast(t){let e=$("toast");e.textContent=t;e.style.top="14px";clearTimeout(e._t);e._t=setTimeout(()=>e.style.top="-70px",2400);}
function openModal(id){$(id).style.display="flex";}
function closeModal(id){$(id).style.display="none";}

function setNet(st){
  netState=st;if(curTab!==0||selChats.length)return;
  let h=$("hdrTitle");if(!h)return;
  if(st==="off")h.innerHTML='<span class="spin"></span> Ожидание сети...';
  else if(st==="conn")h.innerHTML='<span class="spin"></span> Соединение...';
  else if(st==="upd")h.innerHTML='<span class="spin"></span> Обновление...';
  else h.textContent="Тау мессенджер";
}
window.addEventListener("offline",()=>setNet("off"));
window.addEventListener("online",()=>{setNet("conn");setTimeout(()=>{if(navigator.onLine)setNet("ok");},1500);});

 async function sb(path,method="GET",body=null){
  if(!navigator.onLine){setNet("off");return null;}
  if(method!=="GET")setNet("upd");
  try{
    let opt={method,headers:{"apikey":SB_KEY,"Content-Type":"application/json","Prefer":"return=representation"}};
    if(body)opt.body=JSON.stringify(body);
    let r=await fetch(SB_URL+"/rest/v1/"+path,opt);
    if(netState!=="ok")setNet("ok");
    if(!r.ok){window._lastSbErr=r.status+" "+r.statusText;return null;}
    let txt=await r.text();return txt?JSON.parse(txt):[];
  }catch(e){window._lastSbErr=e.message;setNet(navigator.onLine?"conn":"off");return null;}
}

async function checkPing(){
  let t0=Date.now();window._lastSbErr="";$("pingRes").innerHTML='<span class="spin"></span> Проверка связи...';
  let r=await sb("app_users?limit=1");
  $("pingRes").innerHTML=r?'✅ Сервер доступен • Пинг: <b>'+(Date.now()-t0)+' мс</b>':'❌ Нет ответа ('+(window._lastSbErr||"проверьте сеть/таблицы")+')';
}

function setAM(m){authMode=m;$("aTab0").classList.toggle("a",m===0);$("aTab1").classList.toggle("a",m===1);$("aNick").style.display=m===1?"block":"none";}

async function doAuth(){
  let l=$("aLog").value.trim().toLowerCase().replace(/[^a-z0-9_]/g,"");
  let p=$("aPas").value.trim(),nk=$("aNick").value.trim();
  if(!l||!p)return toast("Введите логин и пароль");
  if(authMode===1){
    if(!nk)return toast("Введите никнейм");
    let ex=await sb("app_users?l=eq."+encodeURIComponent(l));
    if(ex&&ex.length)return toast("Логин уже занят");
    let sid=isDev(l)?"0001":String(Math.floor(1000+Math.random()*9000));
    let u={l,p,d:nk,sid,tay:isDev(l)?999999:1000,av:"",bio:"",nk:"",th:"",wp:"wp-bg0",fr:[],bl:[],priv:{av:"all",ls:"all",st:"all"},on:Date.now()};
    let r=await sb("app_users","POST",u);
    if(!r)return toast("Ошибка регистрации");
  }else{
    let ex=await sb("app_users?l=eq."+encodeURIComponent(l));
    if(!ex||!ex.length)return toast("Аккаунт не найден");
    let u=ex[0];
    if(u.del_reason)return toast("👻 Аккаунт удалён");
    if(u.ban&&(u.ban_until===0||u.ban_until>Date.now()))return toast("❄️ Аккаунт заморожен");
    if(u.p!==p)return toast("Неверный пароль");
  }
  uL=l;localStorage.setItem("tm_ul",l);bootApp();
}

function nkHtml(d,nk,dev){
  return '<span class="'+esc(nk||"")+'">'+esc(d)+'</span>'+(dev?' <span style="background:#7c4dff;color:#fff;font-size:10px;padding:1px 5px;border-radius:5px">DEV</span>':'');
}
function avHtml(u,cls=""){
  if(!u)return '<div class="av '+cls+'">?</div>';
  if(u.del_reason)return '<div class="av '+cls+'" style="background:#263238">👻</div>';
  if(u.ban&&(u.ban_until===0||u.ban_until>Date.now()))return '<div class="av '+cls+'" style="background:#0d47a1">❄️</div>';
  let priv=(u.priv&&u.priv.av)||"all";
  let canSee=u.l===uL||priv==="all"||(priv==="con"&&Array.isArray(u.fr)&&u.fr.includes(uL));
  let inner=(u.av&&canSee)?'<img src="'+u.av+'">':esc((u.d||u.l||"?")[0].toUpperCase());
  let on=(u.on&&Date.now()-Number(u.on)<45000&&((u.priv&&u.priv.ls)!=="none"))?'<span class="ondot"></span>':'';
  return '<div class="avw"><div class="av '+cls+'">'+inner+'</div>'+on+'</div>';
}

async function bootApp(){
  $("authScr").style.display="none";$("appScr").style.display="flex";
  await syncAll();goTab(0);
  if(!window._loop){
    window._loop=setInterval(syncAll,3500);
    setInterval(()=>{if(uL)sb("app_users?l=eq."+encodeURIComponent(uL),"PATCH",{on:Date.now()});},20000);
  }
}

async function syncAll(){
  if(!uL)return;
  let us=await sb("app_users?select=*");
  if(Array.isArray(us)){
    dbU={};us.forEach(x=>dbU[x.l]=x);
    let me=dbU[uL];
    if(!me||me.del_reason||(me.ban&&(me.ban_until===0||me.ban_until>Date.now()))){localStorage.clear();location.reload();return;}
    if(me.bio&&String(me.bio).startsWith("KICK_")){await sb("app_users?l=eq."+encodeURIComponent(uL),"PATCH",{bio:""});localStorage.clear();location.reload();return;}
    uN=me.d;eqN=me.nk||"";
    if(Array.isArray(me.fr))frList=me.fr;
    if(Array.isArray(me.bl))blList=me.bl;
    document.body.className=me.th||"";
    let navAv=$("navMyAv");if(navAv)navAv.innerHTML=me.av?'<img src="'+me.av+'">':esc((uN||uL)[0].toUpperCase());
  }
  let rs=await sb("app_rooms?order=id.asc");
  if(Array.isArray(rs)){
    rms=rs.filter(r=>r.id!=="__STORIES__"&&(r.pub===1||(Array.isArray(r.mem)&&r.mem.includes(uL))));
    if(!rms.some(r=>r.id==="fav_"+uL)){
      let fav={id:"fav_"+uL,tp:"fav",pub:0,own:uL,mem:[uL],n:"⭐ Избранное / Заметки",cnt:0,last:"Личные заметки и файлы",lw:uL,typ:{}};
      await sb("app_rooms","POST",fav);rms.unshift(fav);
    }
  }
  if(cur)await loadMsgs();
  else if(curTab===0&&!selChats.length)renderChats();
  if(typeof loadStories==="function")loadStories();
}
function goTab(t){
  curTab=t;selChats=[];
  for(let i=0;i<4;i++)$("nav"+i).classList.toggle("a",i===t);
  $("tgStWrap").style.maxHeight="0px";
  if(t===0)renderChats();
  else if(t===1&&typeof renderContacts==="function")renderContacts();
  else if(t===2&&typeof renderSettings==="function")renderSettings();
  else if(t===3&&typeof renderProfile==="function")renderProfile();
}

function renderChats(q=""){
  if(curTab!==0)return;
  if(selChats.length){
    $("hdrTitle").innerHTML='<span onclick="selChats=[];renderChats()" style="cursor:pointer">← '+selChats.length+'</span>';
    $("hdrRight").innerHTML='<button class="t" style="padding:5px 9px" onclick="bulkPin()">📌</button><button class="t" style="padding:5px 9px;color:#ff8a80" onclick="bulkDel()">🗑</button>';
  }else{
    setNet(netState);
    let mini=typeof miniStoryHtml==="function"?miniStoryHtml():"";
    $("hdrRight").innerHTML=mini+'<button class="btn" style="width:auto;padding:6px 11px;font-size:12px" onclick="openNewChat()">+ Новый</button>';
  }
  let list=rms.slice().sort((a,b)=>(pinList.includes(b.id)?1:0)-(pinList.includes(a.id)?1:0));
  if(q)list=list.filter(r=>(r.n||"").toLowerCase().includes(q.toLowerCase()));
  let h='<input placeholder="🔍 Поиск чатов и людей..." value="'+esc(q)+'" oninput="renderChats(this.value)">';
  list.forEach(r=>{
    let isDm=r.tp==="dm",other=isDm?(r.mem||[]).find(x=>x!==uL):null,u=other?dbU[other]:null;
    let title=r.tp==="fav"?"⭐ Избранное / Заметки":isDm?(u?nkHtml(u.d,u.nk,isDev(u.l)):esc(r.n)):esc(r.n)+(r.tp==="ch"?" 📢":"");
    let av=r.tp==="fav"?'<div class="av" style="background:linear-gradient(135deg,#ffd700,#ff8f00)">⭐</div>':isDm?avHtml(u):'<div class="av">'+esc((r.n||"#")[0].toUpperCase())+'</div>';
    let isSel=selChats.includes(r.id),isPin=pinList.includes(r.id),isMute=muteList.includes(r.id);
    h+='<div class="item'+(isSel?' sel':'')+'" ontouchstart="startHold(\''+r.id+'\')" ontouchend="endHold()" onmousedown="startHold(\''+r.id+'\')" onmouseup="endHold()" onclick="tapChat(\''+r.id+'\')">'+av+'<div class="imeta"><div class="iname">'+title+(isPin?' 📌':'')+(isMute?' 🔕':'')+'</div><div class="isub">'+esc(r.last||"Нет сообщений")+'</div></div></div>';
  });
  if(!list.length)h+='<div class="isub" style="text-align:center;padding:24px">Чатов пока нет. Нажмите «+ Новый»</div>';
  $("mainView").innerHTML=h;
}

function startHold(id){clearTimeout(longT);longT=setTimeout(()=>{longT=null;togSelChat(id);},450);}
function endHold(){clearTimeout(longT);}
function togSelChat(id){let i=selChats.indexOf(id);if(i>=0)selChats.splice(i,1);else selChats.push(id);renderChats();}
function tapChat(id){if(selChats.length){togSelChat(id);return;}let r=rms.find(x=>x.id===id);if(r)openChat(r);}
function bulkPin(){selChats.forEach(id=>{let i=pinList.indexOf(id);if(i>=0)pinList.splice(i,1);else pinList.push(id);});localStorage.setItem("tm_pin",JSON.stringify(pinList));selChats=[];renderChats();}
async function bulkDel(){for(let id of selChats){let r=rms.find(x=>x.id===id);if(!r||r.tp==="fav")continue;if(r.own===uL)await sb("app_rooms?id=eq."+encodeURIComponent(id),"DELETE");else{let m=(r.mem||[]).filter(x=>x!==uL);await sb("app_rooms?id=eq."+encodeURIComponent(id),"PATCH",{mem:m});}}selChats=[];await syncAll();}

async function openChat(r){
  cur=r;repObj=null;$("appScr").style.display="none";$("chatScr").style.display="flex";$("stkBar").style.display="none";$("repBar").style.display="none";
  let isDm=r.tp==="dm",other=isDm?(r.mem||[]).find(x=>x!==uL):null,u=other?dbU[other]:null;
  $("cTitle").innerHTML=r.tp==="fav"?"⭐ Избранное / Заметки":isDm?(u?nkHtml(u.d,u.nk,isDev(u.l)):esc(r.n)):esc(r.n);
  $("cSub").textContent=r.tp==="fav"?"Личное облако заметок":isDm?(u&&u.del_reason?"аккаунт удалён":u&&Date.now()-Number(u.on||0)<45000?"в сети":"был(а) недавно"):((r.mem||[]).length+" участников");
  $("cAv").innerHTML=r.tp==="fav"?"⭐":isDm?(u&&u.del_reason?"👻":u&&u.av?'<img src="'+u.av+'">':esc((u?.d||"?")[0].toUpperCase())):esc((r.n||"#")[0].toUpperCase());
  $("chatMsgs").className="main "+(chatBg[r.id]||(dbU[uL]&&dbU[uL].wp)||"wp-bg0");
  let iBlk=isDm&&other&&blList.includes(other),meBlk=isDm&&u&&Array.isArray(u.bl)&&u.bl.includes(uL),isDel=isDm&&u&&u.del_reason;
  let cantWrite=(r.tp==="ch"&&r.own!==uL)||iBlk||meBlk||isDel;
  $("inBar").style.display=cantWrite?"none":"flex";
  $("blkBar").style.display=cantWrite?"block":"none";
  if(cantWrite)$("blkBar").textContent=isDel?"👻 Аккаунт собеседника удалён":iBlk?"🚫 Вы заблокировали этого пользователя":meBlk?"🚫 Вы заблокированы этим пользователем":"📢 Только владелец может публиковать посты";
  await loadMsgs(1);
}

function closeChat(){cur=null;$("chatScr").style.display="none";$("appScr").style.display="flex";goTab(curTab);}
window.addEventListener("load",()=>{if(uL)bootApp();});
