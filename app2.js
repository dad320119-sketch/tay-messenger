async function loadMsgs(sc=0){
  if(!cur)return;
  let r=await sb("app_messages?room_id=eq."+encodeURIComponent(cur.id)+"&order=created_at.asc&limit=120");
  if(!Array.isArray(r))return;
  msgs=r;
  let pin=msgs.find(x=>x.pin);
  $("pinBar").style.display=pin?"flex":"none";
  if(pin)$("pinTxt").textContent="📌 "+(pin.t||"Медиа");
  let h="";
  msgs.forEach(m=>{
    let me=m.lg===uL,u=dbU[m.lg]||{d:m.w};
    let isStk=m.t&&STK[m.t.replace("[Стикер] ","")];
    let body=isStk?STK[m.t.replace("[Стикер] ","")]:"";
    if(!isStk){
      if(m.rep)body+='<div class="repq" onclick="scrollMsg(\''+m.rep.id+'\')"><b>'+esc(m.rep.w)+'</b>: '+esc(m.rep.t)+'</div>';
      if(m.img){
        if(String(m.img).startsWith("data:audio"))body+='<audio controls src="'+m.img+'" style="max-width:210px;height:36px"></audio>';
        else if(String(m.img).startsWith("data:video"))body+='<video controls playsinline src="'+m.img+'" style="max-width:220px;border-radius:10px"></video>';
        else body+='<img src="'+m.img+'" style="max-width:220px;border-radius:10px;display:block;margin-bottom:4px" onclick="openImgView(this.src)">';
      }
      if(m.t)body+='<div>'+esc(m.t)+'</div>';
    }
    let ru=m.ru||{},rH="";
    Object.keys(ru).forEach(k=>{if(ru[k]>0)rH+='<span onclick="reactMsg(\''+m.id+'\',\''+k+'\')" style="background:rgba(0,0,0,.3);padding:2px 6px;border-radius:10px;font-size:11px;margin-right:3px;cursor:pointer">'+k+' '+ru[k]+'</span>';});
    let boxStyle=isStk?"background:transparent;border:none;padding:2px":"";
    h+='<div id="msg_'+m.id+'" class="mrow '+(me?'me':'oth')+'" onclick="msgMenu(\''+m.id+'\')">'
      +(!me&&cur.tp==="grp"?avHtml(u,"xs"):"")
      +'<div class="msg" style="'+boxStyle+'">'
      +(!me&&cur.tp==="grp"&&!isStk?'<div style="font-size:11px;font-weight:700;color:var(--acc);margin-bottom:2px">'+nkHtml(u.d,u.nk,isDev(u.l))+'</div>':'')
      +body+(rH?'<div style="margin-top:4px">'+rH+'</div>':'')
      +'<div class="mmeta">'+(m.ed?'изм. ':'')+esc(m.tm||"")+(me?' ✓✓':'')+'</div></div></div>';
  });
  let box=$("chatMsgs");let atBot=box.scrollHeight-box.scrollTop-box.clientHeight<90;
  box.innerHTML=h||'<div class="isub" style="text-align:center;margin:auto">Напишите первое сообщение</div>';
  if(sc||atBot)box.scrollTop=box.scrollHeight;
}

async function sendMsg(extraImg=null,extraTxt=null){
  if(!cur)return;
  let inp=$("mInp"),txt=extraTxt!==null?extraTxt:inp.value.trim();
  if(!txt&&!extraImg)return;
  if(extraTxt===null)inp.value="";
  let now=Date.now(),dt=new Date(now),tm=String(dt.getHours()).padStart(2,"0")+":"+String(dt.getMinutes()).padStart(2,"0");
  let lastPreview=STK[txt]?"🎨 Стикер":extraImg?(String(extraImg).startsWith("data:audio")?"🎤 Голосовое":String(extraImg).startsWith("data:video")?"🎬 Видео":"🖼 Фото"):txt;
  let msg={id:"M_"+now,room_id:cur.id,w:uN,lg:uL,nk:eqN,t:txt,img:extraImg||"",tm,ru:{},rep:repObj,created_at:now};
  cancelRep();
  await sb("app_messages","POST",msg);
  await sb("app_rooms?id=eq."+encodeURIComponent(cur.id),"PATCH",{last:lastPreview,lw:uL});
  if(dbU[uL])await sb("app_users?l=eq."+encodeURIComponent(uL),"PATCH",{tay:Number(dbU[uL].tay||0)+15});
  await loadMsgs(1);
}

function toggleStk(){
  let b=$("stkBar");b.style.display=b.style.display==="grid"?"none":"grid";
  if(b.style.display==="grid"){
    b.innerHTML=Object.keys(STK).map(k=>'<div onclick="sendMsg(null,\''+k+'\');$(\'stkBar\').style.display=\'none\'" style="background:var(--in);border-radius:12px;padding:8px;text-align:center;cursor:pointer;font-size:12px;font-weight:700">'+k+'</div>').join("");
  }
}

async function reactMsg(id,em){
  let m=msgs.find(x=>x.id===id);if(!m)return;
  let ru=Object.assign({},m.ru||{});ru[em]=(ru[em]||0)+1;
  await sb("app_messages?id=eq."+encodeURIComponent(id),"PATCH",{ru});
  await loadMsgs();
}

function msgMenu(id){
  let m=msgs.find(x=>x.id===id);if(!m)return;
  let ems=["❤️","🔥","👍","😂","😮","😢"].map(e=>'<button class="t" style="padding:6px" onclick="reactMsg(\''+id+'\',\''+e+'\');closeModal(\'mainMod\')">'+e+'</button>').join("");
  let h='<div class="r">'+ems+'</div>';
  h+='<button class="t" style="width:100%;margin-bottom:6px" onclick="setRep(\''+id+'\')">↩️ Ответить</button>';
  h+='<button class="t" style="width:100%;margin-bottom:6px" onclick="pinMsg(\''+id+'\')">📌 Закрепить</button>';
  h+='<button class="t" style="width:100%;margin-bottom:6px" onclick="fwdFav(\''+id+'\')">⭐ В Избранное</button>';
  if(m.lg===uL){
    h+='<button class="t" style="width:100%;margin-bottom:6px" onclick="editMsg(\''+id+'\')">✏️ Изменить</button>';
    h+='<button class="t" style="width:100%;margin-bottom:6px;color:#ff8a80" onclick="delMsg(\''+id+'\')">🗑 Удалить</button>';
  }
  h+='<button class="t" style="width:100%" onclick="closeModal(\'mainMod\')">Закрыть</button>';
  $("modBody").innerHTML=h;openModal("mainMod");
}

function setRep(id){let m=msgs.find(x=>x.id===id);if(!m)return;repObj={id:m.id,w:m.w,t:m.t||"Медиа"};$("repTxt").textContent="↩️ "+m.w+": "+repObj.t;$("repBar").style.display="flex";closeModal("mainMod");$("mInp").focus();}
function cancelRep(){repObj=null;$("repBar").style.display="none";}
function scrollMsg(id){let el=$("msg_"+id);if(el)el.scrollIntoView({behavior:"smooth",block:"center"});}
async function pinMsg(id){await sb("app_messages?room_id=eq."+encodeURIComponent(cur.id),"PATCH",{pin:false});await sb("app_messages?id=eq."+encodeURIComponent(id),"PATCH",{pin:true});closeModal("mainMod");await loadMsgs();}
async function unpinMsg(){await sb("app_messages?room_id=eq."+encodeURIComponent(cur.id),"PATCH",{pin:false});await loadMsgs();}
async function editMsg(id){let m=msgs.find(x=>x.id===id);closeModal("mainMod");let nt=prompt("Изменить сообщение:",m?.t||"");if(nt&&nt.trim()){await sb("app_messages?id=eq."+encodeURIComponent(id),"PATCH",{t:nt.trim(),ed:true});await loadMsgs();}}
async function delMsg(id){closeModal("mainMod");await sb("app_messages?id=eq."+encodeURIComponent(id),"DELETE");await loadMsgs();}
async function fwdFav(id){let m=msgs.find(x=>x.id===id);closeModal("mainMod");if(!m)return;let now=Date.now();await sb("app_messages","POST",{id:"M_"+now,room_id:"fav_"+uL,w:uN,lg:uL,t:m.t||"",img:m.img||"",tm:m.tm||"",ru:{},created_at:now});toast("⭐ Сохранено в Избранное");}

async function toggleRec(){
  if(recObj&&recObj.state==="recording"){recObj.stop();$("micBtn").textContent="🎤";return;}
  try{
    let st=await navigator.mediaDevices.getUserMedia({audio:true});
    recChunks=[];recObj=new MediaRecorder(st);
    recObj.ondataavailable=e=>recChunks.push(e.data);
    recObj.onstop=()=>{st.getTracks().forEach(t=>t.stop());let r=new FileReader();r.onload=()=>sendMsg(r.result,"");r.readAsDataURL(new Blob(recChunks,{type:"audio/webm"}));};
    recObj.start();$("micBtn").textContent="⏹";toast("🎤 Запись голоса...");
  }catch(e){toast("Нет доступа к микрофону");}
}
function onTyping(){}
function openImgView(src){$("modBody").innerHTML='<img src="'+src+'" style="width:100%;border-radius:12px"><button class="t" style="width:100%;margin-top:8px" onclick="closeModal(\'mainMod\')">Закрыть</button>';openModal("mainMod");}

function toggleChatMenu(){
  if(!cur)return;
  let isMute=muteList.includes(cur.id);
  let h='<h3 style="margin-bottom:10px">Действия с чатом</h3>';
  h+='<button class="t" style="width:100%;margin-bottom:6px" onclick="togMuteChat()">'+(isMute?'🔔 Включить звук':'🔕 Без звука')+'</button>';
  h+='<button class="t" style="width:100%;margin-bottom:6px" onclick="pickChatBg()">🖼 Обои этого чата</button>';
  h+='<button class="t" style="width:100%;margin-bottom:6px" onclick="clearChatMsgs()">🧹 Очистить чат</button>';
  if(cur.tp!=="fav")h+='<button class="t" style="width:100%;margin-bottom:6px;color:#ff8a80" onclick="delCurChat()">🗑 Удалить / Выйти</button>';
  h+='<button class="t" style="width:100%" onclick="closeModal(\'mainMod\')">Закрыть</button>';
  $("modBody").innerHTML=h;openModal("mainMod");
}
function togMuteChat(){let i=muteList.indexOf(cur.id);if(i>=0)muteList.splice(i,1);else muteList.push(cur.id);localStorage.setItem("tm_mute",JSON.stringify(muteList));closeModal("mainMod");toast("Настройка звука сохранена");}
function pickChatBg(){let wps=[["wp-bg0","Стандарт"],["wp-bg1","Космос"],["wp-bg2","Изумруд"],["wp-bg3","Карбон"],["wp-bg4","Киберпанк"],["wp-win","Зима"]];$("modBody").innerHTML='<h3 style="margin-bottom:8px">Обои чата</h3>'+wps.map(w=>'<button class="t" style="width:100%;margin-bottom:6px" onclick="chatBg[\''+cur.id+'\']=\''+w[0]+'\';localStorage.setItem(\'tm_cbg\',JSON.stringify(chatBg));$(\'chatMsgs\').className=\'main '+w[0]+'\';closeModal(\'mainMod\')">'+w[1]+'</button>').join("");}
async function clearChatMsgs(){closeModal("mainMod");await sb("app_messages?room_id=eq."+encodeURIComponent(cur.id),"DELETE");await loadMsgs();toast("Чат очищен");}
async function delCurChat(){let id=cur.id,own=cur.own,mem=cur.mem||[];closeModal("mainMod");closeChat();if(own===uL)await sb("app_rooms?id=eq."+encodeURIComponent(id),"DELETE");else await sb("app_rooms?id=eq."+encodeURIComponent(id),"PATCH",{mem:mem.filter(x=>x!==uL)});await syncAll();}
function openNewChat(){
  let h='<h3 style="margin-bottom:8px">Новый чат</h3><div class="r"><button class="t a" id="nc0" onclick="ncTab(0)">ЛС</button><button class="t" id="nc1" onclick="ncTab(1)">Группа</button><button class="t" id="nc2" onclick="ncTab(2)">Канал</button></div>';
  h+='<div id="ncB0"><input placeholder="🔍 Ник, @логин или #ID..." oninput="searchNewU(this.value)"><div id="ncList" style="max-height:220px;overflow-y:auto"></div></div>';
  h+='<div id="ncB1" style="display:none"><input id="gName" placeholder="Название группы"><button class="btn" onclick="createRoom(\'grp\')">Создать группу</button></div>';
  h+='<div id="ncB2" style="display:none"><input id="cNameIn" placeholder="Название канала"><button class="btn" onclick="createRoom(\'ch\')">Создать канал</button></div>';
  h+='<button class="t" style="width:100%;margin-top:8px" onclick="closeModal(\'mainMod\')">Закрыть</button>';
  $("modBody").innerHTML=h;openModal("mainMod");searchNewU("");
}
function ncTab(n){for(let i=0;i<3;i++){$("nc"+i).classList.toggle("a",i===n);$("ncB"+i).style.display=i===n?"block":"none";}}
function searchNewU(q){
  q=q.trim().replace(/^[@#]/,"").toLowerCase();
  let list=Object.values(dbU).filter(u=>u&&u.l!==uL&&!u.del_reason&&(!q||u.l.includes(q)||(u.d||"").toLowerCase().includes(q)||String(u.sid||"").includes(q)));
  $("ncList").innerHTML=list.map(u=>'<div class="item" onclick="startDM(\''+u.l+'\')">'+avHtml(u,"sm")+'<div class="imeta"><div class="iname">'+nkHtml(u.d,u.nk,isDev(u.l))+'</div><div class="isub">@'+u.l+' • #'+(u.sid||"0000")+'</div></div></div>').join("")||'<div class="isub">Никого не найдено</div>';
}
async function startDM(lg){
  closeModal("mainMod");let pair=[uL,lg].sort(),rid="dm_"+pair[0]+"_"+pair[1];
  let ex=rms.find(r=>r.id===rid);
  if(!ex){let u=dbU[lg]||{d:lg};ex={id:rid,tp:"dm",pub:0,own:uL,mem:pair,n:u.d||lg,cnt:0,last:"",lw:uL,typ:{}};await sb("app_rooms","POST",ex);rms.unshift(ex);}
  openChat(ex);
}
async function createRoom(tp){
  let name=(tp==="grp"?$("gName").value:$("cNameIn").value).trim();
  if(!name)return toast("Введите название");
  let r={id:tp+"_"+Date.now(),tp,pub:tp==="ch"?1:0,own:uL,mem:[uL],n:name,cnt:1,last:"Создано",lw:uL,typ:{}};
  await sb("app_rooms","POST",r);rms.unshift(r);closeModal("mainMod");openChat(r);
}

function openChatInfo(){
  if(!cur||cur.tp==="fav")return;
  if(cur.tp==="dm"){let lg=(cur.mem||[]).find(x=>x!==uL);if(lg)openUserModal(lg);return;}
  let h='<h3>'+esc(cur.n)+'</h3><p class="isub" style="margin:6px 0">Участников: '+(cur.mem||[]).length+'</p>';
  (cur.mem||[]).forEach(l=>{let u=dbU[l]||{d:l};h+='<div class="item" onclick="openUserModal(\''+l+'\')">'+avHtml(u,"sm")+'<div class="imeta"><div class="iname">'+nkHtml(u.d,u.nk,isDev(u.l))+'</div><div class="isub">@'+l+'</div></div></div>';});
  h+='<button class="t" style="width:100%;margin-top:8px" onclick="closeModal(\'mainMod\')">Закрыть</button>';
  $("modBody").innerHTML=h;openModal("mainMod");
}
function openUserModal(lg){
  let u=dbU[lg];if(!u)return;
  let isF=frList.includes(lg),isB=blList.includes(lg),isDel=!!u.del_reason;
  let h='<div style="text-align:center">'+avHtml(u,"lg")+'<h3>'+nkHtml(isDel?"Удалённый аккаунт":u.d,u.nk,isDev(u.l))+'</h3><div class="isub" style="margin:4px 0">@'+u.l+' • #'+(u.sid||"0000")+'</div><p style="font-size:13px;margin:8px 0">'+esc(u.bio||"Нет описания")+'</p></div>';
  if(lg!==uL){
    if(!isDel)h+='<button class="btn" style="margin-bottom:8px" onclick="startDM(\''+lg+'\')">💬 Написать сообщение</button>';
    h+='<div class="r"><button class="t" onclick="togFr(\''+lg+'\')">'+(isF?'➖ Из контактов':'➕ В контакты')+'</button><button class="t" style="border-color:#ff5252;color:#ff8a80" onclick="togBl(\''+lg+'\')">'+(isB?'✅ Разблокировать':'🚫 Заблокировать')+'</button></div>';
  }
  h+='<button class="t" style="width:100%" onclick="closeModal(\'mainMod\')">Закрыть</button>';
  $("modBody").innerHTML=h;openModal("mainMod");
}
async function togFr(lg){let i=frList.indexOf(lg);if(i>=0)frList.splice(i,1);else frList.push(lg);localStorage.setItem("tm_fr",JSON.stringify(frList));await sb("app_users?l=eq."+encodeURIComponent(uL),"PATCH",{fr:frList});openUserModal(lg);if(curTab===1)renderContacts();}
async function togBl(lg){let i=blList.indexOf(lg);if(i>=0)blList.splice(i,1);else blList.push(lg);localStorage.setItem("tm_bl",JSON.stringify(blList));await sb("app_users?l=eq."+encodeURIComponent(uL),"PATCH",{bl:blList});openUserModal(lg);if(cur)openChat(cur);}

// Истории (строго во вкладке Чаты + мини-кружок последнего автора в шапке)
let stList=[],stOpen=false,sy=0,stView={list:[],idx:0,t:null};
function pSt(t){try{if(t&&t.startsWith("ST::"))return JSON.parse(t.slice(4));}catch(e){}return null;}
async function loadStories(){
  let r=await sb("app_messages?room_id=eq.__STORIES__&order=created_at.desc&limit=80");
  if(Array.isArray(r)){
    let now=Date.now();
    stList=r.filter(x=>{let m=pSt(x.t);if(!m||m.exp<=now)return false;if(x.lg===uL)return true;let p=m.priv||"all";if(p==="none")return false;if(p==="con"&&!(m.fr||[]).includes(uL))return false;return true;});
  }
  paintStories();
}
function miniStoryHtml(){
  let seen=JSON.parse(localStorage.getItem("tm_st_seen")||"[]");
  let fresh=stList.find(x=>x.lg!==uL&&!seen.includes(x.id))||stList[0];
  if(!fresh)return "";
  let u=dbU[fresh.lg]||{d:fresh.w};
  return '<div onclick="toggleStBar()" style="display:flex;align-items:center;gap:4px;border:2px solid var(--acc);border-radius:20px;padding:2px 7px 2px 2px;cursor:pointer;font-size:11px;font-weight:700"><div class="av xs">'+(u.av?'<img src="'+u.av+'">':esc((u.d||"?")[0].toUpperCase()))+'</div><span>'+esc(u.d)+'</span></div>';
}
function toggleStBar(){if(curTab!==0)return;stOpen=!stOpen;$("tgStWrap").style.maxHeight=stOpen?"96px":"0px";}
document.addEventListener("touchstart",e=>{if(e.touches[0])sy=e.touches[0].clientY;},{passive:true});
document.addEventListener("touchmove",e=>{if(curTab!==0||!e.touches[0])return;let dy=e.touches[0].clientY-sy,m=$("mainView");if(dy>50&&m.scrollTop<=2&&!stOpen){stOpen=true;$("tgStWrap").style.maxHeight="96px";}else if(dy<-40&&stOpen){stOpen=false;$("tgStWrap").style.maxHeight="0px";}},{passive:true});
function paintStories(){
  let row=$("tgStRow");if(!row)return;
  let byU={};stList.forEach(s=>{if(!byU[s.lg])byU[s.lg]=[];byU[s.lg].push(s);});
  let seen=JSON.parse(localStorage.getItem("tm_st_seen")||"[]"),me=dbU[uL]||{d:uL};
  let h='<div onclick="openMediaEd(\'story\')" style="display:flex;flex-direction:column;align-items:center;min-width:58px;cursor:pointer"><div class="av" style="position:relative">'+(me.av?'<img src="'+me.av+'">':esc((me.d||"Я")[0].toUpperCase()))+'<span style="position:absolute;right:0;bottom:0;background:var(--acc);color:var(--bt);width:18px;height:18px;border-radius:50%;font-size:14px;font-weight:900;display:flex;align-items:center;justify-content:center">+</span></div><span style="font-size:11px;margin-top:3px">Моя</span></div>';
  Object.keys(byU).forEach(lg=>{
    let u=dbU[lg]||{d:lg},allS=byU[lg].every(x=>seen.includes(x.id));
    h+='<div onclick="viewStUser(\''+lg+'\')" style="display:flex;flex-direction:column;align-items:center;min-width:58px;cursor:pointer"><div class="av" style="border:2.5px solid '+(allS?'#555':'var(--acc)')+'">'+(u.av?'<img src="'+u.av+'">':esc((u.d||lg)[0].toUpperCase()))+'</div><span style="font-size:11px;margin-top:3px;max-width:58px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+(lg===uL?"Вы":esc(u.d))+'</span></div>';
  });
  row.innerHTML=h;
}
function viewStUser(lg){let list=stList.filter(x=>x.lg===lg);if(!list.length)return;stView={list,idx:0,t:null};showOneSt();}
function showOneSt(){
  clearTimeout(stView.t);let s=stView.list[stView.idx];if(!s){closeStView();return;}
  let m=pSt(s.t)||{cap:"",tp:"img",views:[]},seen=JSON.parse(localStorage.getItem("tm_st_seen")||"[]");
  if(!seen.includes(s.id)){seen.push(s.id);localStorage.setItem("tm_st_seen",JSON.stringify(seen));paintStories();}
  if(s.lg!==uL&&!(m.views||[]).includes(uL)){m.views=(m.views||[]).concat([uL]);sb("app_messages?id=eq."+encodeURIComponent(s.id),"PATCH",{t:"ST::"+JSON.stringify(m)});}
  let v=$("stViewBox");if(!v){v=document.createElement("div");v.id="stViewBox";v.style.cssText="position:fixed;inset:0;background:#000;z-index:99;display:flex;flex-direction:column";document.body.appendChild(v);}
  v.style.display="flex";
  let u=dbU[s.lg]||{d:s.w},med=m.tp==="vid"?'<video src="'+s.img+'" autoplay playsinline style="max-width:100%;max-height:100%"></video>':'<img src="'+s.img+'" style="max-width:100%;max-height:100%;object-fit:contain">';
  v.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px"><b>'+esc(u.d||s.w)+' <span class="isub" style="display:inline">⏱ '+esc(s.tm)+'</span></b><div class="r" style="margin:0">'+(s.lg===uL?'<span class="isub">👁 '+(m.views||[]).length+'</span><button class="t" style="padding:4px 8px;color:#ff8a80" onclick="delSt(\''+s.id+'\')">🗑</button>':'')+'<button class="t" style="padding:4px 10px" onclick="closeStView()">✕</button></div></div><div onclick="nextSt()" style="flex:1;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden">'+med+(m.cap?'<div style="position:absolute;bottom:16px;left:12px;right:12px;background:rgba(0,0,0,.65);padding:10px;border-radius:12px;text-align:center">'+esc(m.cap)+'</div>':'')+'</div>'+(s.lg!==uL?'<div class="r" style="padding:10px;background:#111b21;margin:0"><input id="stRepIn" placeholder="Ответить на историю..." style="margin:0"><button class="btn" style="width:auto;padding:9px 14px" onclick="repSt(\''+s.lg+'\')">➤</button></div>':'');
  stView.t=setTimeout(nextSt,m.tp==="vid"?12000:5000);
}
function nextSt(){stView.idx++;if(stView.idx>=stView.list.length)closeStView();else showOneSt();}
function closeStView(){clearTimeout(stView.t);let v=$("stViewBox");if(v)v.style.display="none";}
async function delSt(id){await sb("app_messages?id=eq."+encodeURIComponent(id),"DELETE");closeStView();loadStories();}
async function repSt(lg){
  let txt=$("stRepIn")?.value.trim();if(!txt)return;closeStView();
  let pair=[uL,lg].sort(),rid="dm_"+pair[0]+"_"+pair[1],now=Date.now(),dt=new Date(now),tm=String(dt.getHours()).padStart(2,"0")+":"+String(dt.getMinutes()).padStart(2,"0");
  if(!rms.find(r=>r.id===rid)){let u=dbU[lg]||{d:lg};await sb("app_rooms","POST",{id:rid,tp:"dm",pub:0,own:uL,mem:pair,n:u.d||lg,cnt:0,last:"",lw:uL,typ:{}});}
  await sb("app_messages","POST",{id:"M_"+now,room_id:rid,w:uN,lg:uL,nk:eqN,t:"📖 Ответ на историю: "+txt,tm,ru:{},created_at:now});
  await sb("app_rooms?id=eq."+encodeURIComponent(rid),"PATCH",{last:"📖 Ответ на историю: "+txt,lw:uL});
  toast("✅ Ответ отправлен");await syncAll();startDM(lg);
}

// Общий редактор фото и видео (для Историй и для Чатов)
let ed={mode:"story",type:"img",img:null,vid:null,col:"#00e5ff",paths:[],cur:null,texts:[],ttl:24};
function openMediaEd(mode,inp=null){
  ed={mode,type:"img",img:null,vid:null,col:"#00e5ff",paths:[],cur:null,texts:[],ttl:24};
  let m=$("medEdBox");if(!m){m=document.createElement("div");m.id="medEdBox";m.style.cssText="position:fixed;inset:0;background:#000;z-index:99;display:flex;flex-direction:column";document.body.appendChild(m);}
  m.style.display="flex";
  let ttlRow=mode==="story"?'<div class="r" style="justify-content:center">'+[5,12,24,48].map(h=>'<button class="t stTtl" data-h="'+h+'" onclick="setEdTtl('+h+')" style="flex:none;padding:4px 10px;font-size:12px;'+(h===24?'border-color:var(--acc);color:var(--acc)':'')+'">⏱ '+h+' ч</button>').join("")+'</div>':"";
  m.innerHTML='<div class="hdr"><button class="t" style="flex:none;padding:6px 11px" onclick="$(\'medEdBox\').style.display=\'none\'">✕</button><div class="r" style="margin:0"><input type="color" value="#00e5ff" onchange="ed.col=this.value" style="width:30px;height:30px;border:none;background:none;padding:0;margin:0"><button class="t" style="padding:6px 9px" onclick="edTxt()">Aa</button><button class="t" style="padding:6px 9px" onclick="edUndo()">↩️</button><label class="t" style="padding:6px 9px;cursor:pointer">🖼/🎬<input type="file" accept="image/*,video/*" style="display:none" onchange="loadEdFile(this)"></label></div></div><div style="flex:1;display:flex;align-items:center;justify-content:center;overflow:hidden"><video id="edVid" controls playsinline style="display:none;max-width:100%;max-height:100%;border-radius:12px"></video><canvas id="edCvs" width="360" height="520" style="max-width:100%;max-height:100%;border-radius:12px;touch-action:none"></canvas></div><div style="padding:10px;background:var(--bar)">'+ttlRow+'<div class="r" style="margin:0"><input id="edCap" placeholder="Подпись..." style="margin:0"><button class="btn" style="width:auto;padding:9px 14px" onclick="finishMediaEd()">➤</button></div></div>';
  let c=$("edCvs"),pos=e=>{let rc=c.getBoundingClientRect(),t=e.touches?e.touches[0]:e;return{x:(t.clientX-rc.left)*(c.width/rc.width),y:(t.clientY-rc.top)*(c.height/rc.height)};};
  c.onmousedown=c.ontouchstart=e=>{e.preventDefault();ed.cur={c:ed.col,pts:[pos(e)]};ed.paths.push(ed.cur);};
  c.onmousemove=c.ontouchmove=e=>{if(!ed.cur)return;e.preventDefault();ed.cur.pts.push(pos(e));drawEd();};
  window.onmouseup=c.ontouchend=()=>{ed.cur=null;};
  drawEd();if(inp)loadEdFile(inp);
}
function setEdTtl(h){ed.ttl=h;document.querySelectorAll(".stTtl").forEach(b=>{let a=Number(b.dataset.h)===h;b.style.borderColor=a?"var(--acc)":"";b.style.color=a?"var(--acc)":"";});}
function edUndo(){if(ed.texts.length)ed.texts.pop();else ed.paths.pop();drawEd();}
function edTxt(){let t=prompt("Текст поверх кадра:");if(t){ed.texts.push({t,x:180,y:260,c:ed.col});drawEd();}}
function loadEdFile(inp){
  let f=inp.files&&inp.files[0];if(!f)return;
  let r=new FileReader();r.onload=e=>{if(f.type.startsWith("video/")){ed.type="vid";ed.vid=e.target.result;$("edCvs").style.display="none";$("edVid").src=ed.vid;$("edVid").style.display="block";}else{ed.type="img";ed.vid=null;$("edVid").style.display="none";$("edCvs").style.display="block";let im=new Image();im.onload=()=>{ed.img=im;drawEd();};im.src=e.target.result;}};r.readAsDataURL(f);
}
function drawEd(){
  let c=$("edCvs");if(!c)return;let ctx=c.getContext("2d"),g=ctx.createLinearGradient(0,0,c.width,c.height);
  g.addColorStop(0,"#0f2027");g.addColorStop(1,"#2c5364");ctx.fillStyle=g;ctx.fillRect(0,0,c.width,c.height);
  if(ed.img){let k=Math.min(c.width/ed.img.width,c.height/ed.img.height),w=ed.img.width*k,h=ed.img.height*k;ctx.drawImage(ed.img,(c.width-w)/2,(c.height-h)/2,w,h);}
  ctx.lineWidth=4;ctx.lineCap="round";ed.paths.forEach(p=>{if(p.pts.length<2)return;ctx.strokeStyle=p.c;ctx.beginPath();ctx.moveTo(p.pts[0].x,p.pts[0].y);p.pts.forEach(pt=>ctx.lineTo(pt.x,pt.y));ctx.stroke();});
  ctx.font="bold 22px sans-serif";ctx.textAlign="center";ed.texts.forEach(tx=>{ctx.fillStyle="rgba(0,0,0,.55)";ctx.fillRect(20,tx.y-22,c.width-40,30);ctx.fillStyle=tx.c;ctx.fillText(tx.t,tx.x,tx.y);});
}
async function finishMediaEd(){
  let cap=$("edCap").value.trim(),media=ed.type==="vid"?ed.vid:$("edCvs").toDataURL("image/jpeg",0.65);
  $("medEdBox").style.display="none";
  if(ed.mode==="chat"){await sendMsg(media,cap);return;}
  let now=Date.now(),me=dbU[uL]||{},priv=(me.priv&&me.priv.st)||"all";
  let meta={exp:now+ed.ttl*3600000,ttl:ed.ttl,cap,tp:ed.type,priv,fr:frList,views:[]};
  await sb("app_messages","POST",{id:"ST_"+now,room_id:"__STORIES__",w:uN,lg:uL,nk:eqN,t:"ST::"+JSON.stringify(meta),img:media,tm:ed.ttl+"ч",ru:{},created_at:now});
  toast("✅ История опубликована");loadStories();
}

function renderContacts(q=""){
  $("hdrTitle").textContent="Контакты";$("hdrRight").innerHTML='<span class="pill">'+frList.length+'</span>';
  let list=frList.map(l=>dbU[l]).filter(u=>u&&!u.del_reason);
  if(q)list=list.filter(u=>u.l.includes(q.toLowerCase())||(u.d||"").toLowerCase().includes(q.toLowerCase()));
  let h='<input placeholder="🔍 Поиск контактов..." value="'+esc(q)+'" oninput="renderContacts(this.value)">';
  list.forEach(u=>{h+='<div class="item" onclick="openUserModal(\''+u.l+'\')">'+avHtml(u)+'<div class="imeta"><div class="iname">'+nkHtml(u.d,u.nk,isDev(u.l))+'</div><div class="isub">@'+u.l+' • #'+(u.sid||"0000")+'</div></div><button class="t" style="flex:none;padding:6px 10px" onclick="event.stopPropagation();startDM(\''+u.l+'\')">💬</button></div>';});
  if(!list.length)h+='<div class="isub" style="text-align:center;padding:24px">Контактов пока нет. Откройте профиль любого пользователя и нажмите «➕ В контакты»</div>';
  $("mainView").innerHTML=h;
}
function renderSettings(){
  let me=dbU[uL]||{};
  $("hdrTitle").textContent="Настройки";$("hdrRight").innerHTML='<span class="pill">💰 '+Number(me.tay||0)+' Tay</span>';
  let h='<div class="item" onclick="openShop()"><div class="av" style="background:linear-gradient(135deg,#00e5ff,#0077ff)">🛒</div><div class="imeta"><div class="iname">Магазин Tay</div><div class="isub">Ники, обои и новые темы оформления</div></div></div>';
  h+='<div class="item" onclick="openAch()"><div class="av" style="background:linear-gradient(135deg,#ffd700,#ff8f00)">🏆</div><div class="imeta"><div class="iname">Достижения и 🎰 Казино</div><div class="isub">Ежедневные награды и рулетка Tay</div></div></div>';
  h+='<div class="item" onclick="openPriv()"><div class="av" style="background:linear-gradient(135deg,#00a884,#00695c)">🔒</div><div class="imeta"><div class="iname">Конфиденциальность</div><div class="isub">Фото, время в сети и видимость Историй</div></div></div>';
  h+='<div class="item" onclick="openModal(\'proxyMod\')"><div class="av" style="background:linear-gradient(135deg,#2979ff,#1565c0)">🌐</div><div class="imeta"><div class="iname">Прокси и сеть</div><div class="isub">Проверка соединения и пинга</div></div></div>';
  h+='<div class="item" onclick="localStorage.removeItem(\'tm_st_seen\');toast(\'Кэш очищен\')"><div class="av" style="background:linear-gradient(135deg,#546e7a,#37474f)">💾</div><div class="imeta"><div class="iname">Память и кэш</div><div class="isub">Очистить локальный кэш</div></div></div>';
  if(isDev(uL))h+='<div class="item" style="border:1.5px solid #7c4dff" onclick="openDevPanel()"><div class="av" style="background:#7c4dff">👑</div><div class="imeta"><div class="iname">Панель разработчика</div><div class="isub">База всех аккаунтов, выдача Tay, снос и выброс</div></div></div>';
  $("mainView").innerHTML=h;
}

function openShop(){
  let me=dbU[uL]||{},own=me.own_items||[];
  const items=[
    {id:"nk-rain",tp:"nk",n:"Ник: Радужный",p:4500},{id:"nk-gold",tp:"nk",n:"Ник: Золотой",p:6200},{id:"nk-cyber",tp:"nk",n:"Ник: Кибер",p:8500},{id:"nk-tox",tp:"nk",n:"Ник: Токсик",p:7500},
    {id:"wp-bg1",tp:"wp",n:"Обои: Глубокий космос",p:3000},{id:"wp-bg2",tp:"wp",n:"Обои: Изумрудный шёлк",p:4200},{id:"wp-bg4",tp:"wp",n:"Обои: Киберпанк неон",p:7000},{id:"wp-win",tp:"wp",n:"Обои: ❄️ Зимняя сказка",p:9500},
    {id:"neon",tp:"th",n:"Тема: ✨ Неон",p:9500},{id:"lava",tp:"th",n:"Тема: 🔥 Вулканический обсидиан",p:11000},{id:"emerald",tp:"th",n:"Тема: 💎 Изумрудный люкс",p:12500},{id:"amethyst",tp:"th",n:"Тема: 🌌 Аметистовая ночь",p:14000}
  ];
  let h='<h3>🛒 Магазин Tay</h3><p class="isub" style="margin-bottom:8px">Баланс: <b>'+Number(me.tay||0)+' Tay</b></p>';
  items.forEach(it=>{
    let has=own.includes(it.id)||isDev(uL);
    let act=(it.tp==="nk"&&me.nk===it.id)||(it.tp==="wp"&&me.wp===it.id)||(it.tp==="th"&&me.th===it.id);
    let btn=has?'<button class="t" style="flex:none;padding:6px 10px" onclick="equipItem(\''+it.tp+'\',\''+(act?'':it.id)+'\')">'+(act?'Снять':'Надеть')+'</button>':'<button class="btn" style="width:auto;padding:6px 10px;font-size:12px" onclick="buyItem(\''+it.id+'\','+it.p+')">'+it.p+' Tay</button>';
    h+='<div class="item"><div class="imeta"><div class="iname">'+it.n+'</div></div>'+btn+'</div>';
  });
  h+='<button class="t" style="width:100%;margin-top:8px" onclick="closeModal(\'mainMod\')">Закрыть</button>';
  $("modBody").innerHTML=h;openModal("mainMod");
}
async function buyItem(id,p){let me=dbU[uL]||{};if(Number(me.tay||0)<p)return toast("Недостаточно Tay");let own=(me.own_items||[]).concat([id]);await sb("app_users?l=eq."+encodeURIComponent(uL),"PATCH",{tay:Number(me.tay)-p,own_items:own});await syncAll();openShop();}
async function equipItem(tp,val){let patch={};patch[tp]=val;await sb("app_users?l=eq."+encodeURIComponent(uL),"PATCH",patch);await syncAll();openShop();}

function openAch(){
  let me=dbU[uL]||{};
  let h='<h3>🏆 Достижения и 🎰 Казино</h3><div class="box"><b>🎰 Казино Тау</b><p class="isub" style="margin:4px 0 8px">Баланс: <b>'+Number(me.tay||0)+' Tay</b></p><div class="r"><input id="casBet" type="number" value="100" style="margin:0"><select id="casCh" style="margin:0"><option value="0.5">50% (x1.9)</option><option value="0.3">30% (x3.1)</option><option value="0.15">15% (x6.0)</option></select></div><button class="btn" onclick="spinCas()">🎲 Крутить!</button></div>';
  h+='<div class="item"><div class="imeta"><div class="iname">💬 Активный участник</div><div class="isub">+15 Tay за каждое сообщение</div></div><span class="pill">Активно</span></div>';
  h+='<button class="t" style="width:100%;margin-top:8px" onclick="closeModal(\'mainMod\')">Закрыть</button>';
  $("modBody").innerHTML=h;openModal("mainMod");
}
async function spinCas(){
  let me=dbU[uL]||{},bet=Math.floor(Number($("casBet").value||0)),ch=Number($("casCh").value);
  if(bet<10||bet>Number(me.tay||0))return toast("Неверная ставка");
  let mult=ch===0.5?1.9:ch===0.3?3.1:6.0,win=Math.random()<ch;
  let nt=win?Math.floor(Number(me.tay)+bet*(mult-1)):Number(me.tay)-bet;
  await sb("app_users?l=eq."+encodeURIComponent(uL),"PATCH",{tay:nt});await syncAll();openAch();
  toast(win?"🎉 Выигрыш! Баланс: "+nt+" Tay":"😢 Не повезло! Баланс: "+nt+" Tay");
}

function openPriv(){
  let p=(dbU[uL]&&dbU[uL].priv)||{av:"all",ls:"all",st:"all"};
  let opts=(v)=>'<option value="all"'+(v==="all"?' selected':'')+'>Все</option><option value="con"'+(v==="con"?' selected':'')+'>Мои контакты</option><option value="none"'+(v==="none"?' selected':'')+'>Никто</option>';
  let h='<h3>🔒 Конфиденциальность</h3><div class="lbl">Кто видит фото профиля</div><select id="prAv">'+opts(p.av)+'</select>';
  h+='<div class="lbl">Кто видит время в сети</div><select id="prLs">'+opts(p.ls)+'</select>';
  h+='<div class="lbl">Кто видит мои Истории</div><select id="prSt">'+opts(p.st)+'</select>';
  h+='<button class="btn" onclick="savePriv()">Готово</button>';
  $("modBody").innerHTML=h;openModal("mainMod");
}
async function savePriv(){let priv={av:$("prAv").value,ls:$("prLs").value,st:$("prSt").value};await sb("app_users?l=eq."+encodeURIComponent(uL),"PATCH",{priv});closeModal("mainMod");toast("✅ Сохранено");await syncAll();}

function renderProfile(){
  let me=dbU[uL]||{};
  $("hdrTitle").textContent="Профиль";$("hdrRight").innerHTML='<span class="pill">#'+(me.sid||"0000")+'</span>';
  let h='<div style="text-align:center">'+avHtml(me,"lg")+'<label class="t" style="display:inline-block;padding:6px 14px;margin-bottom:10px;cursor:pointer">📷 Сменить фото<input type="file" accept="image/*" style="display:none" onchange="pickMyAv(this)"></label></div>';
  h+='<div class="lbl">Никнейм</div><input id="pNick" value="'+esc(me.d||"")+'">';
  h+='<div class="lbl">О себе</div><textarea id="pBio" rows="2">'+esc(me.bio||"")+'</textarea>';
  h+='<button class="btn" style="margin-bottom:8px" onclick="saveProf()">💾 Сохранить профиль</button>';
  h+='<button class="t" style="width:100%;color:#ff8a80" onclick="localStorage.clear();location.reload()">🚪 Выйти из аккаунта</button>';
  $("mainView").innerHTML=h;
}
function pickMyAv(inp){let f=inp.files&&inp.files[0];if(!f)return;let r=new FileReader();r.onload=async e=>{await sb("app_users?l=eq."+encodeURIComponent(uL),"PATCH",{av:e.target.result});await syncAll();renderProfile();toast("Фото обновлено");};r.readAsDataURL(f);}
async function saveProf(){await sb("app_users?l=eq."+encodeURIComponent(uL),"PATCH",{d:$("pNick").value.trim()||uN,bio:$("pBio").value.trim()});await syncAll();toast("✅ Профиль сохранён");}

function openDevPanel(){
  let users=Object.values(dbU).filter(u=>u&&!u.del_reason);
  let h='<h3>👑 Панель разработчика</h3>';
  h+='<div class="box"><div class="lbl" style="margin-top:0">Выдать валюту Tay</div><div class="r" style="margin:0"><input id="dvTayU" placeholder="@логин или #ID" style="margin:0"><input id="dvTayA" type="number" value="5000" style="margin:0"><button class="btn" style="width:auto" onclick="devGiveTay()">+</button></div></div>';
  h+='<div class="box"><div class="lbl" style="margin-top:0">Снос / Выброс аккаунта</div><input id="dvTarget" placeholder="ID / Ник / @логин"><input id="dvReason" placeholder="Причина сноса"><div class="r" style="margin:0"><button class="t" style="color:#ff5252;border-color:#ff5252" onclick="devSnos(1)">💀 Снести акк</button><button class="t" onclick="devSnos(0)">🚪 Выкинуть</button></div></div>';
  h+='<div class="lbl">База всех аккаунтов ('+users.length+')</div><div style="max-height:240px;overflow-y:auto">';
  users.forEach(u=>{
    h+='<div class="box" style="padding:9px;margin-bottom:6px;font-size:12px"><b>'+esc(u.d)+'</b> (@'+esc(u.l)+' • #'+(u.sid||"0000")+')<br>Пароль: <b>'+esc(u.p)+'</b> • Баланс: <b>'+Number(u.tay||0)+' Tay</b><br>Статус: '+(u.ban?'❄️ Заморожен':'✅ Активен')+'</div>';
  });
  h+='</div><button class="t" style="width:100%;margin-top:8px" onclick="closeModal(\'mainMod\')">Закрыть</button>';
  $("modBody").innerHTML=h;openModal("mainMod");
}
function findDevU(q){q=String(q||"").trim().replace(/^[@#]/,"").toLowerCase();return q?Object.values(dbU).find(u=>u&&(u.l.toLowerCase()===q||String(u.sid||"").toLowerCase()===q||(u.d||"").toLowerCase()===q)):null;}
async function devGiveTay(){let u=findDevU($("dvTayU").value);if(!u)return toast("Не найден");await sb("app_users?l=eq."+encodeURIComponent(u.l),"PATCH",{tay:Number(u.tay||0)+Number($("dvTayA").value||0)});await syncAll();openDevPanel();toast("✅ Выдано");}
async function devSnos(hard){
  let u=findDevU($("dvTarget").value);if(!u)return toast("Введите точный логин или ID");
  if(isDev(u.l)||u.l===uL)return toast("❌ Нельзя снести разработчика!");
  if(hard){let rsn=$("dvReason").value.trim()||"Нарушение правил";await sb("app_users?l=eq."+encodeURIComponent(u.l),"PATCH",{d:"👻 Удалённый аккаунт",del_reason:rsn,p:"DEL_"+Date.now(),av:"",bio:"",ban:true,ban_until:0});toast("💀 Аккаунт снесён");}
  else{await sb("app_users?l=eq."+encodeURIComponent(u.l),"PATCH",{bio:"KICK_"+Date.now()});toast("🚪 Пользователь выкинут");}
  await syncAll();openDevPanel();
}
// === ДОПОЛНЕНИЕ: МИРОВОЕ ВРЕМЯ, ПРОКСИ, ДАТЫ, БАН, ТЕХРАБОТЫ И ПЕРЕЗАГРУЗКА ===
let _srvOff=0,srvNow=()=>Date.now()+_srvOff;

const _origSb=window.sb;
window.sb=async function(path,method="GET",body=null){
  let pxOn=localStorage.getItem("tm_px_on")==="1",pxUrl=(localStorage.getItem("tm_px_url")||"").trim().replace(/\/+$/,"");
  let base=(pxOn&&pxUrl)?pxUrl:SB_URL;
  if(!navigator.onLine){setNet("off");return null;}
  if(method!=="GET")setNet("upd");
  try{
    let opt={method,headers:{"apikey":SB_KEY,"Content-Type":"application/json","Prefer":"return=representation"}};
    if(body)opt.body=JSON.stringify(body);
    let r=await fetch(base+"/rest/v1/"+path,opt);
    let sd=r.headers.get("date");if(sd){let st=Date.parse(sd);if(!isNaN(st))_srvOff=st-Date.now();}
    if(netState!=="ok"&&!window._reloadingAll)setNet("ok");
    if(!r.ok){window._lastSbErr=r.status+" "+r.statusText;return null;}
    let txt=await r.text();return txt?JSON.parse(txt):[];
  }catch(e){window._lastSbErr=e.message;setNet(navigator.onLine?"conn":"off");return null;}
};

setInterval(()=>{
  let m=$("proxyMod");if(!m||m.style.display!=="flex"||$("pxUrlIn"))return;
  let b=m.querySelector(".mbox"),pr=$("pingRes");if(!b||!pr)return;
  let d=document.createElement("div");
  d.innerHTML='<input id="pxUrlIn" placeholder="Адрес прокси / зеркала (https://...)" value="'+esc(localStorage.getItem("tm_px_url")||"")+'"><label style="display:flex;align-items:center;gap:8px;font-size:13px;margin-bottom:9px"><input id="pxOnIn" type="checkbox" style="width:auto;margin:0"'+(localStorage.getItem("tm_px_on")==="1"?" checked":"")+'> Включить прокси</label>';
  b.insertBefore(d,pr);
  let btn=b.querySelector(".btn");if(btn)btn.onclick=()=>{localStorage.setItem("tm_px_url",$("pxUrlIn").value.trim());localStorage.setItem("tm_px_on",$("pxOnIn").checked?"1":"0");checkPing();};
},300);

function fmtLastSeen(u){
  if(!u)return "был(а) недавно";
  if(u.del_reason)return "аккаунт удалён";
  if(u.ban&&(u.ban_until===0||u.ban_until>srvNow()))return "❄️ аккаунт заморожен";
  let p=(u.priv&&u.priv.ls)||"all";
  let can=u.l===uL||p==="all"||(p==="con"&&Array.isArray(u.fr)&&u.fr.includes(uL));
  if(!can)return "был(а) недавно";
  let ts=Number(u.on||0);if(!ts)return "был(а) недавно";
  if(srvNow()-ts<45000)return "в сети";
  let d=new Date(ts),n=new Date(srvNow()),hm=String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");
  if(d.toDateString()===n.toDateString())return "был(а) сегодня в "+hm;
  let y=new Date(srvNow()-86400000);if(d.toDateString()===y.toDateString())return "был(а) вчера в "+hm;
  return "был(а) "+d.toLocaleDateString("ru-RU",{day:"numeric",month:"short"})+" в "+hm;
}

const _origOpenChat=window.openChat;
window.openChat=async function(r){
  await _origOpenChat(r);
  if(r.tp==="dm"){let lg=(r.mem||[]).find(x=>x!==uL);$("cSub").textContent=fmtLastSeen(dbU[lg]);}
};
const _origLoadMsgs=window.loadMsgs;
window.loadMsgs=async function(sc=0){
  await _origLoadMsgs(sc);
  let box=$("chatMsgs");if(!box||!msgs.length)return;
  let lastD="",nStr=new Date(srvNow()).toDateString(),yStr=new Date(srvNow()-86400000).toDateString();
  msgs.forEach(m=>{
    let el=$("msg_"+m.id),ts=Number(m.created_at||0);if(!el||!ts)return;
    let d=new Date(ts),ds=d.toDateString();
    if(ds!==lastD){
      lastD=ds;
      let lbl=ds===nStr?"Сегодня":ds===yStr?"Вчера":d.toLocaleDateString("ru-RU",{day:"numeric",month:"long"});
      let sep=document.createElement("div");
      sep.style.cssText="align-self:center;background:var(--bar);color:var(--sub);font-size:11px;font-weight:700;padding:3px 11px;border-radius:12px;margin:8px 0;border:1px solid var(--brd)";
      sep.textContent=lbl;box.insertBefore(sep,el);
    }
  });
};

window.openDevPanel=function(){
  let users=Object.values(dbU).filter(u=>u&&!u.del_reason),maint=dbU.developer&&dbU.developer.th==="MAINT";
  let h='<h3>👑 Панель разработчика</h3>';
  h+='<div class="box"><div class="lbl" style="margin-top:0">Система и управление</div><div class="r" style="margin:0"><button class="t" style="'+(maint?'border-color:#ff5252;color:#ff8a80':'')+'" onclick="devMaint()">'+(maint?'✅ Включить сеть':'🔧 Техработы')+'</button><button class="t" onclick="devReloadAll()">🔄 Перезагрузить у всех</button></div></div>';
  h+='<div class="box"><div class="lbl" style="margin-top:0">Выдать валюту Tay</div><div class="r" style="margin:0"><input id="dvTayU" placeholder="@логин или #ID" style="margin:0"><input id="dvTayA" type="number" value="5000" style="margin:0"><button class="btn" style="width:auto" onclick="devGiveTay()">+</button></div></div>';
  h+='<div class="box"><div class="lbl" style="margin-top:0">Бан / Заморозка / Снос</div><input id="dvTarget" placeholder="ID / Ник / @логин"><input id="dvReason" placeholder="Причина бана или сноса"><select id="dvBanDur"><option value="3600000">Бан: 1 час</option><option value="86400000">Бан: 24 часа</option><option value="604800000">Бан: 7 дней</option><option value="0">Бан: Навсегда</option></select><div class="r"><button class="t" style="color:#81d4fa;border-color:#81d4fa" onclick="devBan(1)">❄️ Забанить</button><button class="t" style="color:#00e676;border-color:#00e676" onclick="devBan(0)">✅ Разбанить</button></div><div class="r" style="margin:0"><button class="t" style="color:#ff5252;border-color:#ff5252" onclick="devSnos(1)">💀 Снести акк</button><button class="t" onclick="devSnos(0)">🚪 Выкинуть</button></div></div>';
  h+='<div class="lbl">База всех аккаунтов ('+users.length+')</div><div style="max-height:200px;overflow-y:auto">';
  users.forEach(u=>{h+='<div class="box" style="padding:9px;margin-bottom:6px;font-size:12px"><b>'+esc(u.d)+'</b> (@'+esc(u.l)+' • #'+(u.sid||"0000")+')<br>Пароль: <b>'+esc(u.p)+'</b> • Баланс: <b>'+Number(u.tay||0)+' Tay</b><br>Статус: '+(u.ban?'❄️ Заморожен':'✅ Активен')+' • '+fmtLastSeen(u)+'</div>';});
  h+='</div><button class="t" style="width:100%;margin-top:8px" onclick="closeModal(\'mainMod\')">Закрыть</button>';
  $("modBody").innerHTML=h;openModal("mainMod");
};

async function devBan(on){
  let u=findDevU($("dvTarget").value);if(!u)return toast("Введите логин или ID");
  if(isDev(u.l)||u.l===uL)return toast("❌ Нельзя забанить разработчика");
  let dur=Number($("dvBanDur").value),until=on?(dur===0?0:srvNow()+dur):0;
  await sb("app_users?l=eq."+encodeURIComponent(u.l),"PATCH",{ban:!!on,ban_until:until});
  toast(on?"❄️ Аккаунт заморожен":"✅ Аккаунт разбанен");await syncAll();openDevPanel();
}
async function devMaint(){
  let curM=dbU.developer&&dbU.developer.th==="MAINT";
  await sb("app_users?l=eq.developer","PATCH",{th:curM?"":"MAINT"});
  toast(curM?"✅ Мессенджер снова включён":"🔧 Включён режим техработ");await syncAll();openDevPanel();
}
async function devReloadAll(){
  await sb("app_users?l=eq.developer","PATCH",{bio:"RELOAD_"+srvNow()});
  closeModal("mainMod");triggerSmoothReload();
}
function triggerSmoothReload(){
  if(window._reloadingAll)return;window._reloadingAll=1;setNet("conn");
  setTimeout(()=>{setNet("upd");syncAll();setTimeout(()=>{window._reloadingAll=0;setNet("ok");},5000);},2000);
}

const _origSyncAll=window.syncAll;
window.syncAll=async function(){
  await _origSyncAll();
  let dev=dbU.developer;if(!dev)return;
  if(dev.th==="MAINT"&&!isDev(uL)){$("appScr").innerHTML='<div class="auth"><div class="logo">🔧</div><h2>Технические работы</h2><p class="isub" style="margin-top:8px">Разработчик временно отключил мессенджер для обновления</p></div>';return;}
  let rb=String(dev.bio||"");
  if(rb.startsWith("RELOAD_")&&rb!==localStorage.getItem("tm_last_rl")){localStorage.setItem("tm_last_rl",rb);triggerSmoothReload();}
};
// === ФИНАЛЬНОЕ ОБНОВЛЕНИЕ: УВЕДОМЛЕНИЯ, ПРАВА ГРУПП, АДМИНЫ И УДАЛЕНИЕ ===
let _lastNotifId=localStorage.getItem("tm_lnid")||"",_hideChats=JSON.parse(localStorage.getItem("tm_hchat")||"[]"),_hideMsgs=JSON.parse(localStorage.getItem("tm_hmsg")||"[]");

function showBanBanner(rsn,until=0){
  let b=$("banAuthBox");if(!b){b=document.createElement("div");b.id="banAuthBox";b.style.cssText="background:rgba(255,82,82,.15);border:1.5px solid #ff5252;color:#ff8a80;padding:12px;border-radius:14px;margin-bottom:12px;text-align:left;font-size:13px";let a=$("authScr");if(a)a.insertBefore(b,a.children[3]);}
  b.innerHTML=until!==null?'<b>❄️ Ваш аккаунт заморожен</b><br>Причина: <b>'+esc(rsn||"Нарушение правил")+'</b>'+(until>0?'<br>До: '+new Date(until).toLocaleString("ru-RU"):' (Навсегда)'):'<b>👻 Ваш аккаунт был удалён</b><br>Причина: <b>'+esc(rsn||"Нарушение правил")+'</b>';
}
window.addEventListener("load",()=>{let saved=localStorage.getItem("tm_del_info");if(saved){try{let d=JSON.parse(saved);showBanBanner(d.r,d.u);}catch(e){}}});

const _origDoAuth=window.doAuth;
window.doAuth=async function(){
  let l=$("aLog").value.trim().toLowerCase().replace(/[^a-z0-9_]/g,"");
  if(authMode===0&&l){
    let ex=await sb("app_users?l=eq."+encodeURIComponent(l));
    if(ex&&ex[0]){
      if(ex[0].del_reason){showBanBanner(ex[0].del_reason,null);return;}
      if(ex[0].ban&&(ex[0].ban_until===0||ex[0].ban_until>srvNow())){showBanBanner("Заморозка администратором",ex[0].ban_until);return;}
    }
  }
  await _origDoAuth();
};

const _origSync2=window.syncAll;
window.syncAll=async function(){
  let prevLast={};rms.forEach(r=>prevLast[r.id]=r.last+"_"+r.lw);
  if(uL){
    let chk=await sb("app_users?l=eq."+encodeURIComponent(uL)+"&select=l,del_reason,ban,ban_until");
    if(Array.isArray(chk)&&chk[0]){
      if(chk[0].del_reason){localStorage.clear();localStorage.setItem("tm_del_info",JSON.stringify({r:chk[0].del_reason,u:null}));location.reload();return;}
      if(chk[0].ban&&(chk[0].ban_until===0||chk[0].ban_until>srvNow())){localStorage.clear();localStorage.setItem("tm_del_info",JSON.stringify({r:"Заморозка аккаунта",u:chk[0].ban_until}));location.reload();return;}
    }
  }
  await _origSync2();
  rms=rms.filter(r=>!_hideChats.includes(r.id));
  rms.forEach(r=>{
    let key=r.last+"_"+r.lw;
    if(prevLast[r.id]&&prevLast[r.id]!==key&&r.lw!==uL&&(!cur||cur.id!==r.id)){
      unrMap[r.id]=(unrMap[r.id]||0)+1;localStorage.setItem("tm_unr",JSON.stringify(unrMap));
      if(!muteList.includes(r.id))fireSysNotif(r);
    }
  });
  let tot=Object.values(unrMap).reduce((a,b)=>a+b,0),nb=$("navUnr");
  if(nb){nb.style.display=tot>0?"inline-block":"none";nb.textContent=tot;}
  if(curTab===0&&!cur&&!selChats.length)renderChats();
};

async function fireSysNotif(r){
  let u=r.tp==="dm"?dbU[r.lw]:null,title=r.tp==="dm"?(u?u.d:r.lw):r.n,txt=r.last||"Новое сообщение";
  toast("💬 "+title+": "+txt);
  try{
    let LN=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.LocalNotifications;
    if(LN){
      await LN.requestPermissions();
      await LN.registerActionTypes({types:[{id:"MSG_ACT",actions:[{id:"read",title:"✅ Прочитано"},{id:"reply",title:"↩️ Ответить",input:true,inputPlaceholder:"Ваш ответ..."}]}]});
      await LN.schedule({notifications:[{id:Math.floor(Math.random()*90000)+1000,title,body:txt,actionTypeId:"MSG_ACT",extra:{rid:r.id}}]});
    }else if("Notification" in window){
      if(Notification.permission==="default")await Notification.requestPermission();
      if(Notification.permission==="granted")new Notification(title,{body:txt});
    }
  }catch(e){}
}
const _origRenderChats=window.renderChats;
window.renderChats=function(q=""){
  if(curTab!==0)return;
  if(selChats.length){
    $("hdrTitle").innerHTML='<span onclick="selChats=[];renderChats()" style="cursor:pointer">← '+selChats.length+'</span>';
    $("hdrRight").innerHTML='<button class="t" style="padding:5px 9px" onclick="bulkPin()">📌</button><button class="t" style="padding:5px 9px;color:#ff8a80" onclick="bulkDel()">🗑</button>';
  }else{
    setNet(netState);
    let mini=typeof miniStoryHtml==="function"?miniStoryHtml():"";
    $("hdrRight").innerHTML=mini+'<button class="btn" style="width:auto;padding:6px 11px;font-size:12px" onclick="openNewChat()">+ Новый</button>';
  }
  let list=rms.filter(r=>!_hideChats.includes(r.id)).slice().sort((a,b)=>{
    let pa=pinList.includes(a.id)?1:0,pb=pinList.includes(b.id)?1:0;
    if(pa!==pb)return pb-pa;
    return Number(b.upd||b.cnt||0)-Number(a.upd||a.cnt||0);
  });
  if(q)list=list.filter(r=>(r.n||"").toLowerCase().includes(q.toLowerCase()));
  let h='<input placeholder="🔍 Поиск чатов и людей..." value="'+esc(q)+'" oninput="renderChats(this.value)">';
  list.forEach(r=>{
    let isDm=r.tp==="dm",other=isDm?(r.mem||[]).find(x=>x!==uL):null,u=other?dbU[other]:null;
    let title=r.tp==="fav"?"⭐ Избранное / Заметки":isDm?(u?nkHtml(u.d,u.nk,isDev(u.l)):esc(r.n)):esc(r.n)+(r.tp==="ch"?" 📢":"");
    let av=r.tp==="fav"?'<div class="av" style="background:linear-gradient(135deg,#ffd700,#ff8f00)">⭐</div>':isDm?avHtml(u):'<div class="av">'+esc((r.n||"#")[0].toUpperCase())+'</div>';
    let isSel=selChats.includes(r.id),isPin=pinList.includes(r.id),isMute=muteList.includes(r.id),unr=Number(unrMap[r.id]||0);
    h+='<div class="item'+(isSel?' sel':'')+'" ontouchstart="startHold(\''+r.id+'\')" ontouchend="endHold()" onmousedown="startHold(\''+r.id+'\')" onmouseup="endHold()" onclick="tapChat(\''+r.id+'\')">'+av+'<div class="imeta"><div class="iname">'+title+(isPin?' 📌':'')+(isMute?' 🔕':'')+'</div><div class="isub">'+esc(r.last||"Нет сообщений")+'</div></div>'+(unr>0?'<span class="ubadge">'+unr+'</span>':'')+'</div>';
  });
  if(!list.length)h+='<div class="isub" style="text-align:center;padding:24px">Чатов пока нет. Нажмите «+ Новый»</div>';
  $("mainView").innerHTML=h;
};

const _origOpenChat2=window.openChat;
window.openChat=async function(r){
  if(unrMap[r.id]){delete unrMap[r.id];localStorage.setItem("tm_unr",JSON.stringify(unrMap));}
  let tot=Object.values(unrMap).reduce((a,b)=>a+b,0),nb=$("navUnr");if(nb){nb.style.display=tot>0?"inline-block":"none";nb.textContent=tot;}
  await _origOpenChat2(r);
  if(typeof applyGrpRights==="function")applyGrpRights();
};

const _origSendMsg=window.sendMsg;
window.sendMsg=async function(extraImg=null,extraTxt=null){
  if(!cur)return;
  if(typeof canSendInGrp==="function"&&!canSendInGrp(extraImg,extraTxt))return;
  let newCnt=Number(cur.cnt||0)+1;cur.cnt=newCnt;cur.upd=srvNow();
  await _origSendMsg(extraImg,extraTxt);
  await sb("app_rooms?id=eq."+encodeURIComponent(cur.id),"PATCH",{cnt:newCnt,upd:cur.upd});
};

window.delMsg=function(id){
  let isAdm=cur&&cur.tp==="grp"&&(cur.own===uL||isDev(uL)||(cur.typ&&cur.typ.adm&&cur.typ.adm[uL]));
  let canAll=cur&&(cur.tp!=="grp"||isAdm);
  let h='<h3>Удалить сообщение?</h3><button class="t" style="width:100%;margin-bottom:6px" onclick="_hideMsgs.push(\''+id+'\');localStorage.setItem(\'tm_hmsg\',JSON.stringify(_hideMsgs));closeModal(\'mainMod\');loadMsgs()">🗑 Удалить только у меня</button>';
  if(canAll)h+='<button class="t" style="width:100%;margin-bottom:6px;color:#ff8a80;border-color:#ff5252" onclick="closeModal(\'mainMod\');sb(\'app_messages?id=eq.'+encodeURIComponent(id)+'\',\'DELETE\').then(()=>loadMsgs())">💥 Удалить у всех</button>';
  h+='<button class="t" style="width:100%" onclick="closeModal(\'mainMod\')">Отмена</button>';
  $("modBody").innerHTML=h;openModal("mainMod");
};

window.delCurChat=function(){
  if(!cur)return;let id=cur.id,tp=cur.tp,own=cur.own,mem=cur.mem||[];
  let h='<h3>Удалить чат?</h3><button class="t" style="width:100%;margin-bottom:6px" onclick="_hideChats.push(\''+id+'\');localStorage.setItem(\'tm_hchat\',JSON.stringify(_hideChats));closeModal(\'mainMod\');closeChat()">🗑 Удалить только у меня</button>';
  if(tp==="dm"||own===uL)h+='<button class="t" style="width:100%;margin-bottom:6px;color:#ff8a80;border-color:#ff5252" onclick="closeModal(\'mainMod\');closeChat();sb(\'app_rooms?id=eq.'+encodeURIComponent(id)+'\',\'DELETE\').then(()=>syncAll())">💥 Удалить у всех</button>';
  else h+='<button class="t" style="width:100%;margin-bottom:6px;color:#ff8a80" onclick="closeModal(\'mainMod\');closeChat();sb(\'app_rooms?id=eq.'+encodeURIComponent(id)+'\',\'PATCH\',{mem:'+JSON.stringify(mem.filter(x=>x!==uL))+'}).then(()=>syncAll())">🚪 Выйти из группы</button>';
  h+='<button class="t" style="width:100%" onclick="closeModal(\'mainMod\')">Отмена</button>';
  $("modBody").innerHTML=h;openModal("mainMod");
};
const _origLoadMsgs2=window.loadMsgs;
window.loadMsgs=async function(sc=0){
  await _origLoadMsgs2(sc);
  _hideMsgs.forEach(id=>{let el=$("msg_"+id);if(el)el.remove();});
  if(cur&&cur.tp==="grp"&&cur.typ&&cur.typ.adm){
    msgs.forEach(m=>{
      let role=cur.typ.adm[m.lg];if(!role||m.lg===uL)return;
      let el=$("msg_"+m.id);if(!el)return;
      let nm=el.querySelector(".msg>div:first-child");
      if(nm&&!nm.dataset.rOk){nm.dataset.rOk="1";nm.innerHTML+=' <span style="background:rgba(0,229,255,.18);color:var(--acc);font-size:10px;padding:1px 5px;border-radius:5px">'+esc(role)+'</span>';}
    });
  }
};

window.openNewChat=function(){
  let h='<h3 style="margin-bottom:8px">Новый чат</h3><div class="r"><button class="t a" id="nc0" onclick="ncTab(0)">ЛС</button><button class="t" id="nc1" onclick="ncTab(1)">Группа</button><button class="t" id="nc2" onclick="ncTab(2)">Канал</button></div>';
  h+='<div id="ncB0"><input placeholder="🔍 Ник, @логин или #ID..." oninput="searchNewU(this.value)"><div id="ncList" style="max-height:220px;overflow-y:auto"></div></div>';
  h+='<div id="ncB1" style="display:none"><input id="gName" placeholder="Название группы"><textarea id="gDesc" rows="2" placeholder="Описание группы (необязательно)"></textarea><button class="btn" onclick="createGrpFull()">Создать группу</button></div>';
  h+='<div id="ncB2" style="display:none"><input id="cNameIn" placeholder="Название канала"><button class="btn" onclick="createRoom(\'ch\')">Создать канал</button></div>';
  h+='<button class="t" style="width:100%;margin-top:8px" onclick="closeModal(\'mainMod\')">Закрыть</button>';
  $("modBody").innerHTML=h;openModal("mainMod");searchNewU("");
};
async function createGrpFull(){
  let n=$("gName").value.trim(),desc=($("gDesc")?.value||"").trim();if(!n)return toast("Введите название");
  let r={id:"grp_"+srvNow(),tp:"grp",pub:0,own:uL,mem:[uL],n,cnt:1,last:"Группа создана",lw:uL,typ:{desc,slow:0,canWrite:true,adm:{},perms:{}}};
  await sb("app_rooms","POST",r);rms.unshift(r);closeModal("mainMod");openChat(r);
}

window.openChatInfo=function(){
  if(!cur||cur.tp==="fav")return;
  if(cur.tp==="dm"){let lg=(cur.mem||[]).find(x=>x!==uL);if(lg)openUserModal(lg);return;}
  let t=cur.typ||{},isOwn=cur.own===uL||isDev(uL),isAdm=isOwn||(t.adm&&t.adm[uL]);
  let h='<h3>'+esc(cur.n)+'</h3><p class="isub" style="margin:4px 0">'+(t.desc?esc(t.desc):'Нет описания')+'</p>';
  if(isAdm&&cur.tp==="grp"){
    h+='<div class="box"><div class="lbl" style="margin-top:0">⚙️ Настройки группы</div><input id="gEdDesc" placeholder="Описание группы" value="'+esc(t.desc||"")+'"><div class="lbl">Медленный режим (Slow Mode)</div><select id="gSlowSel">'+[[0,"Выкл"],[5,"5 сек"],[15,"15 сек"],[30,"30 сек"],[60,"1 мин"],[300,"5 мин"]].map(x=>'<option value="'+x[0]+'"'+(Number(t.slow||0)===x[0]?' selected':'')+'>'+x[1]+'</option>').join("")+'</select><label style="display:flex;align-items:center;gap:8px;font-size:13px;margin-bottom:8px"><input id="gCanW" type="checkbox" style="width:auto;margin:0"'+(t.canWrite!==false?' checked':'')+'> Разрешить участникам писать</label><button class="btn" onclick="saveGrpCfg()">Сохранить настройки</button></div>';
  }
  h+='<div class="lbl">Участники ('+(cur.mem||[]).length+')</div>';
  (cur.mem||[]).forEach(l=>{
    let u=dbU[l]||{d:l},role=l===cur.own?"Владелец":(t.adm&&t.adm[l])||"";
    h+='<div class="item" onclick="'+(isOwn&&l!==uL?'openMemberPerms(\''+l+'\')':'openUserModal(\''+l+'\')')+'">'+avHtml(u,"sm")+'<div class="imeta"><div class="iname">'+nkHtml(u.d,u.nk,isDev(u.l))+(role?' <span class="pill" style="padding:1px 6px;font-size:10px">'+esc(role)+'</span>':'')+'</div><div class="isub">@'+l+'</div></div></div>';
  });
  h+='<button class="t" style="width:100%;margin-top:8px" onclick="closeModal(\'mainMod\')">Закрыть</button>';
  $("modBody").innerHTML=h;openModal("mainMod");
};
async function saveGrpCfg(){
  let t=Object.assign({},cur.typ||{});t.desc=$("gEdDesc").value.trim();t.slow=Number($("gSlowSel").value||0);t.canWrite=$("gCanW").checked;cur.typ=t;
  await sb("app_rooms?id=eq."+encodeURIComponent(cur.id),"PATCH",{typ:t});toast("✅ Настройки сохранены");openChatInfo();
}
function openMemberPerms(lg){
  let u=dbU[lg]||{d:lg},t=cur.typ||{},adm=(t.adm&&t.adm[lg])||"",p=(t.perms&&t.perms[lg])||{msg:true,med:true,stk:true};
  let h='<h3>⚙️ Права: '+esc(u.d)+'</h3><div class="lbl">Должность админа (оставьте пустым, чтобы снять)</div><input id="mpRole" placeholder="Напр: Модератор" value="'+esc(adm)+'">';
  h+='<label style="display:flex;align-items:center;gap:8px;font-size:13px;margin-bottom:8px"><input id="mpMsg" type="checkbox" style="width:auto;margin:0"'+(p.msg!==false?' checked':'')+'> 💬 Отправка сообщений</label>';
  h+='<label style="display:flex;align-items:center;gap:8px;font-size:13px;margin-bottom:8px"><input id="mpMed" type="checkbox" style="width:auto;margin:0"'+(p.med!==false?' checked':'')+'> 🖼 Фото и видео</label>';
  h+='<label style="display:flex;align-items:center;gap:8px;font-size:13px;margin-bottom:10px"><input id="mpStk" type="checkbox" style="width:auto;margin:0"'+(p.stk!==false?' checked':'')+'> 🎨 Стикеры и голосовые</label>';
  h+='<button class="btn" style="margin-bottom:6px" onclick="saveMemberPerms(\''+lg+'\')">Сохранить</button><button class="t" style="width:100%" onclick="openChatInfo()">Назад</button>';
  $("modBody").innerHTML=h;
}
async function saveMemberPerms(lg){
  let t=Object.assign({adm:{},perms:{}},cur.typ||{});t.adm=Object.assign({},t.adm);t.perms=Object.assign({},t.perms);
  let r=$("mpRole").value.trim();if(r)t.adm[lg]=r;else delete t.adm[lg];
  t.perms[lg]={msg:$("mpMsg").checked,med:$("mpMed").checked,stk:$("mpStk").checked};cur.typ=t;
  await sb("app_rooms?id=eq."+encodeURIComponent(cur.id),"PATCH",{typ:t});toast("✅ Права обновлены");openChatInfo();
}

function applyGrpRights(){
  if(!cur||cur.tp!=="grp")return;
  let t=cur.typ||{},isAdm=cur.own===uL||isDev(uL)||(t.adm&&t.adm[uL]);
  if(isAdm)return;
  let p=(t.perms&&t.perms[uL])||{msg:true,med:true,stk:true};
  if(t.canWrite===false||p.msg===false){$("inBar").style.display="none";$("blkBar").style.display="block";$("blkBar").textContent="🚫 Администратор ограничил отправку сообщений";return;}
  let lbl=$("inBar").querySelector("label");if(lbl)lbl.style.display=p.med===false?"none":"inline-flex";
  let btns=$("inBar").querySelectorAll("button.t");if(btns[0])btns[0].style.display=p.stk===false?"none":"inline-flex";if($("micBtn"))$("micBtn").style.display=p.stk===false?"none":"inline-flex";
}
let _lastGrpSend={};
function canSendInGrp(img,txt){
  if(!cur||cur.tp!=="grp")return true;
  let t=cur.typ||{},isAdm=cur.own===uL||isDev(uL)||(t.adm&&t.adm[uL]);if(isAdm)return true;
  let p=(t.perms&&t.perms[uL])||{msg:true,med:true,stk:true};
  if(t.canWrite===false||p.msg===false){toast("🚫 Отправка сообщений запрещена");return false;}
  if(img&&!String(img).startsWith("data:audio")&&p.med===false){toast("🚫 Фото и видео запрещены");return false;}
  if((STK[txt]||(img&&String(img).startsWith("data:audio")))&&p.stk===false){toast("🚫 Стикеры и голосовые запрещены");return false;}
  let slow=Number(t.slow||0);
  if(slow>0){let left=Math.ceil(((_lastGrpSend[cur.id]||0)+slow*1000-srvNow())/1000);if(left>0){toast("⏱ Медленный режим: подождите "+left+" сек.");return false;}_lastGrpSend[cur.id]=srvNow();}
  return true;
}

window.renderProfile=function(){
  let me=dbU[uL]||{};
  $("hdrTitle").textContent="Профиль";$("hdrRight").innerHTML='<span class="pill">#'+(me.sid||"0000")+'</span>';
  let h='<div style="text-align:center">'+avHtml(me,"lg")+'<label class="t" style="display:inline-block;padding:6px 14px;margin-bottom:10px;cursor:pointer">📷 Сменить фото<input type="file" accept="image/*" style="display:none" onchange="pickMyAv(this)"></label></div>';
  h+='<div class="box" style="display:flex;justify-content:space-between;align-items:center" onclick="navigator.clipboard&&navigator.clipboard.writeText(\'@\'+uL);toast(\'Логин скопирован\')"><div><div class="isub">Ваш юзернейм и ID</div><b>@'+esc(uL)+' • #'+(me.sid||"0000")+'</b></div><span class="pill">Копировать</span></div>';
  h+='<div class="lbl">Никнейм</div><input id="pNick" value="'+esc(me.d||"")+'">';
  h+='<div class="lbl">О себе</div><textarea id="pBio" rows="2">'+esc(me.bio||"")+'</textarea>';
  h+='<button class="btn" style="margin-bottom:8px" onclick="saveProf()">💾 Сохранить профиль</button>';
  h+='<button class="t" style="width:100%;margin-bottom:8px" onclick="localStorage.clear();location.reload()">🚪 Выйти из аккаунта</button>';
  h+='<button class="t" style="width:100%;color:#ff5252;border-color:#ff5252" onclick="askDelMyAcc()">🗑 Удалить аккаунт</button>';
  $("mainView").innerHTML=h;
};
function askDelMyAcc(){
  $("modBody").innerHTML='<h3 style="color:#ff5252;margin-bottom:8px">⚠️ Удаление аккаунта</h3><p style="font-size:13px;line-height:1.4;margin-bottom:12px">Внимание! Все ваши сообщения, чаты и валюта <b>Tay</b> будут удалены безвозвратно. Восстановить аккаунт будет невозможно.</p><button class="btn" style="background:#ff5252;color:#fff;margin-bottom:6px" onclick="confirmDelMyAcc()">Да, удалить навсегда</button><button class="t" style="width:100%" onclick="closeModal(\'mainMod\')">Отмена</button>';
  openModal("mainMod");
}
async function confirmDelMyAcc(){
  closeModal("mainMod");
  await sb("app_users?l=eq."+encodeURIComponent(uL),"PATCH",{d:"👻 Удалённый аккаунт",del_reason:"Удалён пользователем",p:"DEL_"+srvNow(),av:"",bio:"",ban:true,ban_until:0});
  localStorage.clear();location.reload();
}
// === ДОПОЛНЕНИЕ 2: ЗАПОМИНАНИЕ СТИЛЯ, ЖИВОЙ ПОИСК, МАГАЗИН 3 ВКЛАДКИ И УЧАСТНИКИ ===
(function(){
  let stTh=localStorage.getItem("tm_th");
  if(stTh&&stTh!=="MAINT")document.body.className=stTh;
})();

const _origSync3=window.syncAll;
window.syncAll=async function(){
  await _origSync3();
  let me=dbU[uL];
  if(me){
    if(me.th&&me.th!=="MAINT"){localStorage.setItem("tm_th",me.th);document.body.className=me.th;}
    else if(localStorage.getItem("tm_th")&&!me.th){me.th=localStorage.getItem("tm_th");document.body.className=me.th;}
    if(me.wp)localStorage.setItem("tm_wp",me.wp);
    else if(localStorage.getItem("tm_wp"))me.wp=localStorage.getItem("tm_wp");
    if(me.nk)localStorage.setItem("tm_nk",me.nk);
    else if(localStorage.getItem("tm_nk")){me.nk=localStorage.getItem("tm_nk");eqN=me.nk;}
  }
};

const _origEquip=window.equipItem;
window.equipItem=async function(tp,val){
  localStorage.setItem("tm_"+tp,val);
  if(tp==="th")document.body.className=val;
  if(dbU[uL])dbU[uL][tp]=val;
  await _origEquip(tp,val);
};

window.renderChats=function(q=""){
  if(curTab!==0)return;
  if(selChats.length){
    $("hdrTitle").innerHTML='<span onclick="selChats=[];renderChats()" style="cursor:pointer">← '+selChats.length+'</span>';
    $("hdrRight").innerHTML='<button class="t" style="padding:5px 9px" onclick="bulkPin()">📌</button><button class="t" style="padding:5px 9px;color:#ff8a80" onclick="bulkDel()">🗑</button>';
  }else{
    setNet(netState);
    let mini=typeof miniStoryHtml==="function"?miniStoryHtml():"";
    $("hdrRight").innerHTML=mini+'<button class="btn" style="width:auto;padding:6px 11px;font-size:12px" onclick="openNewChat()">+ Новый</button>';
  }
  let inp=$("chatSearchInp");
  if(!inp||!$("chatCardsBox")){
    $("mainView").innerHTML='<input id="chatSearchInp" placeholder="🔍 Поиск чатов и людей..." value="'+esc(q)+'" oninput="paintChatCards(this.value)"><div id="chatCardsBox"></div>';
  }
  paintChatCards($("chatSearchInp")?$("chatSearchInp").value:q);
};

function paintChatCards(q=""){
  let box=$("chatCardsBox");if(!box)return;
  let list=rms.filter(r=>!_hideChats.includes(r.id)).slice().sort((a,b)=>{
    let pa=pinList.includes(a.id)?1:0,pb=pinList.includes(b.id)?1:0;
    if(pa!==pb)return pb-pa;
    return Number(b.upd||b.cnt||0)-Number(a.upd||a.cnt||0);
  });
  if(q)list=list.filter(r=>(r.n||"").toLowerCase().includes(q.toLowerCase()));
  let h="";
  list.forEach(r=>{
    let isDm=r.tp==="dm",other=isDm?(r.mem||[]).find(x=>x!==uL):null,u=other?dbU[other]:null;
    let title=r.tp==="fav"?"⭐ Избранное / Заметки":isDm?(u?nkHtml(u.d,u.nk,isDev(u.l)):esc(r.n)):esc(r.n)+(r.tp==="ch"?" 📢":"");
    let av=r.tp==="fav"?'<div class="av" style="background:linear-gradient(135deg,#ffd700,#ff8f00)">⭐</div>':isDm?avHtml(u):'<div class="av">'+esc((r.n||"#")[0].toUpperCase())+'</div>';
    let isSel=selChats.includes(r.id),isPin=pinList.includes(r.id),isMute=muteList.includes(r.id),unr=Number(unrMap[r.id]||0);
    h+='<div class="item'+(isSel?' sel':'')+'" ontouchstart="startHold(\''+r.id+'\')" ontouchend="endHold()" onmousedown="startHold(\''+r.id+'\')" onmouseup="endHold()" onclick="tapChat(\''+r.id+'\')">'+av+'<div class="imeta"><div class="iname">'+title+(isPin?' 📌':'')+(isMute?' 🔕':'')+'</div><div class="isub">'+esc(r.last||"Нет сообщений")+'</div></div>'+(unr>0?'<span class="ubadge">'+unr+'</span>':'')+'</div>';
  });
  box.innerHTML=h||'<div class="isub" style="text-align:center;padding:24px">Чатов пока нет. Нажмите «+ Новый»</div>';
}

window.renderContacts=function(q=""){
  $("hdrTitle").textContent="Контакты";$("hdrRight").innerHTML='<span class="pill">'+frList.length+'</span>';
  if(!$("conSearchInp")||!$("conCardsBox")){
    $("mainView").innerHTML='<input id="conSearchInp" placeholder="🔍 Поиск контактов..." value="'+esc(q)+'" oninput="paintConCards(this.value)"><div id="conCardsBox"></div>';
  }
  paintConCards($("conSearchInp")?$("conSearchInp").value:q);
};
function paintConCards(q=""){
  let box=$("conCardsBox");if(!box)return;
  let list=frList.map(l=>dbU[l]).filter(u=>u&&!u.del_reason);
  if(q)list=list.filter(u=>u.l.includes(q.toLowerCase())||(u.d||"").toLowerCase().includes(q.toLowerCase()));
  box.innerHTML=list.map(u=>'<div class="item" onclick="openUserModal(\''+u.l+'\')">'+avHtml(u)+'<div class="imeta"><div class="iname">'+nkHtml(u.d,u.nk,isDev(u.l))+'</div><div class="isub">@'+u.l+' • #'+(u.sid||"0000")+'</div></div><button class="t" style="flex:none;padding:6px 10px" onclick="event.stopPropagation();startDM(\''+u.l+'\')">💬</button></div>').join("")||'<div class="isub" style="text-align:center;padding:24px">Контактов пока нет</div>';
}
let _shopTab="nk";
window.openShop=function(tab){
  if(tab)_shopTab=tab;
  let me=dbU[uL]||{},own=me.own_items||[];
  const items=[
    {id:"nk-rain",tp:"nk",n:"Радужный",p:4500},{id:"nk-gold",tp:"nk",n:"Золотой",p:6200},{id:"nk-cyber",tp:"nk",n:"Кибер",p:8500},{id:"nk-tox",tp:"nk",n:"Токсик",p:7500},
    {id:"wp-bg1",tp:"wp",n:"Глубокий космос",p:3000},{id:"wp-bg2",tp:"wp",n:"Изумрудный шёлк",p:4200},{id:"wp-bg4",tp:"wp",n:"Киберпанк неон",p:7000},{id:"wp-win",tp:"wp",n:"❄️ Зимняя сказка",p:9500},
    {id:"neon",tp:"th",n:"✨ Неон",p:9500,c:"#0f0f24"},{id:"lava",tp:"th",n:"🔥 Вулканический обсидиан",p:11000,c:"#1c0d0a"},{id:"emerald",tp:"th",n:"💎 Изумрудный люкс",p:12500,c:"#0a211b"},{id:"amethyst",tp:"th",n:"🌌 Аметистовая ночь",p:14000,c:"#180e29"}
  ];
  let h='<h3>🛒 Магазин Tay</h3><p class="isub" style="margin-bottom:8px">Баланс: <b>'+Number(me.tay||0)+' Tay</b></p>';
  h+='<div class="r"><button class="t'+(_shopTab==="nk"?" a":"")+'" onclick="openShop(\'nk\')">✨ Ники</button><button class="t'+(_shopTab==="wp"?" a":"")+'" onclick="openShop(\'wp\')">🖼 Обои</button><button class="t'+(_shopTab==="th"?" a":"")+'" onclick="openShop(\'th\')">🎨 Темы</button></div>';
  items.filter(it=>it.tp===_shopTab).forEach(it=>{
    let has=own.includes(it.id)||isDev(uL);
    let act=(it.tp==="nk"&&me.nk===it.id)||(it.tp==="wp"&&me.wp===it.id)||(it.tp==="th"&&me.th===it.id);
    let prev=it.tp==="nk"?'<span class="'+it.id+'">'+esc(me.d||it.n)+'</span>':it.tp==="wp"?'<div style="display:flex;align-items:center;gap:8px"><div class="'+it.id+'" style="width:28px;height:28px;border-radius:8px;border:1px solid var(--brd)"></div><span>'+it.n+'</span></div>':'<div style="display:flex;align-items:center;gap:8px"><div style="width:28px;height:28px;border-radius:8px;background:'+it.c+';border:1px solid var(--acc)"></div><span>'+it.n+'</span></div>';
    let btn=has?'<button class="t" style="flex:none;padding:6px 10px;'+(act?'border-color:#00e676;color:#00e676':'')+'" onclick="equipItem(\''+it.tp+'\',\''+(act?'':it.id)+'\')">'+(act?'✅ Надето':'Надеть')+'</button>':'<button class="btn" style="width:auto;padding:6px 10px;font-size:12px" onclick="buyItem(\''+it.id+'\','+it.p+')">'+it.p+' Tay</button>';
    h+='<div class="item" style="'+(act?'border:1.5px solid #00e676':'')+'"><div class="imeta"><div class="iname">'+prev+'</div></div>'+btn+'</div>';
  });
  h+='<button class="t" style="width:100%;margin-top:8px" onclick="closeModal(\'mainMod\')">Закрыть</button>';
  $("modBody").innerHTML=h;openModal("mainMod");
};

const _origOpenChatInfo=window.openChatInfo;
window.openChatInfo=function(){
  _origOpenChatInfo();
  if(!cur||(cur.tp!=="grp"&&cur.tp!=="ch"))return;
  let isOwn=cur.own===uL||isDev(uL),isAdm=isOwn||(cur.typ&&cur.typ.adm&&cur.typ.adm[uL]);
  if(isAdm){
    let b=$("modBody"),btn=document.createElement("button");
    btn.className="btn";btn.style.marginBottom="8px";btn.textContent="➕ Добавить участника";
    btn.onclick=openAddMember;
    let lbl=Array.from(b.querySelectorAll(".lbl")).find(x=>x.textContent.includes("Участники"));
    if(lbl)b.insertBefore(btn,lbl);
  }
};

function openAddMember(){
  let h='<h3>➕ Добавить участника</h3><input placeholder="🔍 Ник, @логин или #ID..." oninput="paintAddMem(this.value)"><div id="addMemBox" style="max-height:240px;overflow-y:auto"></div><button class="t" style="width:100%;margin-top:8px" onclick="openChatInfo()">Назад</button>';
  $("modBody").innerHTML=h;paintAddMem("");
}
function paintAddMem(q=""){
  q=q.trim().replace(/^[@#]/,"").toLowerCase();
  let mem=cur.mem||[],list=Object.values(dbU).filter(u=>u&&!u.del_reason&&!mem.includes(u.l)&&(!q||u.l.includes(q)||(u.d||"").toLowerCase().includes(q)||String(u.sid||"").includes(q)));
  $("addMemBox").innerHTML=list.map(u=>'<div class="item">'+avHtml(u,"sm")+'<div class="imeta"><div class="iname">'+nkHtml(u.d,u.nk,isDev(u.l))+'</div><div class="isub">@'+u.l+' • #'+(u.sid||"0000")+'</div></div><button class="btn" style="width:auto;padding:6px 11px" onclick="addMemToRoom(\''+u.l+'\')">+</button></div>').join("")||'<div class="isub" style="text-align:center;padding:14px">Нет доступных пользователей</div>';
}
async function addMemToRoom(lg){
  let mem=(cur.mem||[]).concat([lg]);cur.mem=mem;
  await sb("app_rooms?id=eq."+encodeURIComponent(cur.id),"PATCH",{mem,cnt:mem.length});
  toast("✅ Участник добавлен");openAddMember();
}

const _origOpenMemPerms=window.openMemberPerms;
window.openMemberPerms=function(lg){
  _origOpenMemPerms(lg);
  let b=$("modBody"),delBtn=document.createElement("button");
  delBtn.className="t";delBtn.style.cssText="width:100%;margin-top:6px;color:#ff5252;border-color:#ff5252";
  delBtn.textContent="🚪 Исключить из группы";
  delBtn.onclick=async()=>{
    let mem=(cur.mem||[]).filter(x=>x!==lg);cur.mem=mem;
    await sb("app_rooms?id=eq."+encodeURIComponent(cur.id),"PATCH",{mem,cnt:mem.length});
    toast("Участник исключён");openChatInfo();
  };
  b.appendChild(delBtn);
};
// === ЧИСТОЕ ПОЛЕ "О СЕБЕ" (ПЕРЕЗАГРУЗКА ЧЕРЕЗ __SYS__) ===
window.devReloadAll=async function(){
  let rl="RELOAD_"+srvNow();
  let ex=await sb("app_rooms?id=eq.__SYS__");
  if(ex&&ex.length)await sb("app_rooms?id=eq.__SYS__","PATCH",{last:rl});
  else await sb("app_rooms","POST",{id:"__SYS__",tp:"sys",pub:0,own:"developer",mem:[],n:"sys",cnt:0,last:rl,lw:"developer",typ:{}});
  closeModal("mainMod");triggerSmoothReload();
};

const _origSyncClean=window.syncAll;
window.syncAll=async function(){
  await _origSyncClean();
  let sys=await sb("app_rooms?id=eq.__SYS__&select=last");
  let rl=Array.isArray(sys)&&sys[0]&&String(sys[0].last||"");
  if(rl.startsWith("RELOAD_")&&rl!==localStorage.getItem("tm_last_rl")){
    localStorage.setItem("tm_last_rl",rl);triggerSmoothReload();
  }
  if(dbU[uL]&&String(dbU[uL].bio||"").startsWith("RELOAD_")){
    dbU[uL].bio="";await sb("app_users?l=eq."+encodeURIComponent(uL),"PATCH",{bio:""});
    if(curTab===3)renderProfile();
  }
};
