(function(){
  const GHOST='<div style="width:100%;height:100%;background:#263238;display:flex;align-items:center;justify-content:center;font-size:24px">👻</div>';
  const FRZ='<div style="width:100%;height:100%;background:#0d47a1;display:flex;align-items:center;justify-content:center;font-size:24px">❄️</div>';
  const STK={
    "🐺 Волк Tay":'<div style="width:112px;height:112px;border-radius:24px;background:linear-gradient(135deg,#00e5ff,#0066ff);display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:56px">🐺</span><span style="font-size:11px;font-weight:900;color:#0b141a;background:#fff;padding:1px 8px;border-radius:8px">TAY TEAM</span></div>',
    "🔥 Огонь":'<div style="width:112px;height:112px;border-radius:24px;background:linear-gradient(135deg,#ff6d00,#d50000);display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:56px">🔥</span><span style="font-size:11px;font-weight:900;color:#fff;background:rgba(0,0,0,.4);padding:1px 8px;border-radius:8px">ОГОНЬ!</span></div>',
    "👑 Король":'<div style="width:112px;height:112px;border-radius:24px;background:linear-gradient(135deg,#ffd700,#ff8f00);display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:56px">👑</span><span style="font-size:11px;font-weight:900;color:#111;background:#fff;padding:1px 8px;border-radius:8px">КОРОЛЬ</span></div>',
    "💎 Алмаз":'<div style="width:112px;height:112px;border-radius:24px;background:linear-gradient(135deg,#00e5ff,#2979ff);display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:56px">💎</span><span style="font-size:11px;font-weight:900;color:#fff;background:rgba(0,0,0,.4);padding:1px 8px;border-radius:8px">ТОПЧИК</span></div>',
    "🚀 В космос":'<div style="width:112px;height:112px;border-radius:24px;background:linear-gradient(135deg,#7c4dff,#304ffe);display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:56px">🚀</span><span style="font-size:11px;font-weight:900;color:#fff;background:rgba(0,0,0,.4);padding:1px 8px;border-radius:8px">В КОСМОС</span></div>',
    "❄️ Снежок":'<div style="width:112px;height:112px;border-radius:24px;background:linear-gradient(135deg,#81d4fa,#0288d1);display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:56px">❄️</span><span style="font-size:11px;font-weight:900;color:#081b29;background:#fff;padding:1px 8px;border-radius:8px">ЗИМА 2026</span></div>'
  };
  window.openUserProf=function(lg){
    let u=dbU[lg];if(!u)return;
    let isDel=!!u.del_reason,isFrz=!isDel&&u.ban&&(u.ban_until===0||u.ban_until>Date.now());
    let med=msgs.filter(x=>x.img).length,lnk=msgs.filter(x=>(x.t||"").includes("http")).length;
    let avHtm=isDel?GHOST:isFrz?FRZ:avH(u.d,seeA(u)?u.av:"",u.nk,0);
    let nmHtm=isDel?"👻 Удалённый аккаунт":isFrz?"❄️ Аккаунт заморожен":nkH(u.d,u.nk,dev(u.l));
    let h='<div style="text-align:center"><div style="width:68px;height:68px;margin:0 auto;border-radius:50%;overflow:hidden">'+avHtm+'</div><h3 style="margin-top:8px">'+nmHtm+'</h3><div class="sub">@'+String(u.l)+' • #'+(u.sid||"0000")+'</div><p style="margin:8px 0;font-size:13px">'+(u.bio||"Нет описания")+'</p></div>';
    h+='<div class="item"><span>🖼 Медиа, ссылки и документы</span><b>'+(med+lnk)+'</b></div>';
    h+='<div class="item" onclick="setTtl()"><span>⏱ Исчезающие сообщения</span><b>'+(cur?.ttl?Math.round(cur.ttl/36e5)+" ч":"Выкл")+'</b></div>';
    if(lg!==uL){
      let isF=(typeof frList!=="undefined"?frList:new Array()).includes(lg),isB=(typeof blList!=="undefined"?blList:new Array()).includes(lg);
      if(!isDel)h+='<button style="width:100%;margin-top:8px;background:#00a884;color:#fff" onclick="closeM(\'infoMod\');startDM(\''+lg+'\')">💬 Написать сообщение</button>';
      h+='<div class="row" style="margin-top:6px"><button class="t" style="flex:1;margin:0" onclick="togFr(\''+lg+'\');setTimeout(()=>openUserProf(\''+lg+'\'),250)">'+(isF?'➖ Из контактов':'➕ В контакты')+'</button><button class="d" style="flex:1;margin:0" onclick="togBl(\''+lg+'\');setTimeout(()=>openUserProf(\''+lg+'\'),250)">'+(isB?'✅ Разблокировать':'🚫 Заблокировать')+'</button></div>';
      if(isDel)h+='<button class="d" style="width:100%;margin-top:6px" onclick="closeM(\'infoMod\');askDelChat()">🗑 Удалить чат</button>';
    }
    h+='<button class="t" style="width:100%;margin-top:6px" onclick="closeM(\'infoMod\')">Закрыть</button>';
    $("infoBody").innerHTML=h;openM("infoMod");
  };
  setInterval(function(){
    if(typeof uL==="undefined"||!uL)return;
    document.querySelectorAll("#cList .chat, #cList .item").forEach(el=>{if((el.innerText||"").includes("Stories"))el.style.display="none";});
                 let topBar=document.querySelector("#app > .top, #app .top");
    if(topBar&&!document.getElementById("stMiniHdr")){
      let mini=document.createElement("span");mini.id="stMiniHdr";mini.style.cssText="display:inline-flex;align-items:center;margin-left:8px;cursor:pointer;vertical-align:middle";
      mini.innerHTML='<span style="width:24px;height:24px;border-radius:50%;border:2px solid #00e5ff;background:#1c2c38;color:#00e5ff;font-size:15px;font-weight:900;display:inline-flex;align-items:center;justify-content:center">+</span>';
      mini.onclick=()=>{let d=document.getElementById("stExpDrawer");if(d)d.style.display=d.style.display==="none"?"flex":"none";};
      (topBar.firstElementChild||topBar).appendChild(mini);
      let dr=document.createElement("div");dr.id="stExpDrawer";dr.style.cssText="display:none;gap:12px;overflow-x:auto;padding:10px 12px;background:var(--bar);border-bottom:1px solid var(--brd);align-items:center";
      dr.innerHTML='<div onclick="openStoryEd()" style="display:flex;flex-direction:column;align-items:center;cursor:pointer"><div style="width:50px;height:50px;border-radius:50%;border:2px dashed #00e5ff;display:flex;align-items:center;justify-content:center;font-size:22px;color:#00e5ff">+</div><span style="font-size:11px;margin-top:4px">Моя история</span></div>';
      topBar.parentNode.insertBefore(dr,topBar.nextSibling);
    }

    document.querySelectorAll("#mList .bub").forEach(b=>{
      if(b.dataset.stkf)return;
      let txt=(b.innerText||"").trim();
      for(let k in STK){if(txt.includes("[Стикер] "+k)){b.dataset.stkf="1";let tm=b.querySelector(".tm, span:last-child"),tmH=tm?tm.outerHTML:"";b.style.cssText="background:transparent!important;box-shadow:none!important;border:none!important;padding:2px!important";b.innerHTML='<div style="display:inline-flex;flex-direction:column;align-items:center">'+STK[k]+'<div style="background:rgba(0,0,0,.55);padding:2px 8px;border-radius:10px;margin-top:4px">'+tmH+'</div></div>';}}
    });
  },400);
  window.openStoryEd=function(){
    let m=document.getElementById("stEdMod2");if(!m){m=document.createElement("div");m.id="stEdMod2";m.style.cssText="position:fixed;inset:0;background:#000;z-index:99999;display:flex;flex-direction:column";document.body.appendChild(m);}
    m.style.display="flex";m.innerHTML='<div style="display:flex;justify-content:space-between;padding:12px"><button class="t" style="margin:0" onclick="document.getElementById(\'stEdMod2\').style.display=\'none\'">✕</button><span style="align-self:center;font-weight:700">Новая история</span><button style="margin:0;background:#00a884;color:#fff" onclick="alert(\'История опубликована!\');document.getElementById(\'stEdMod2\').style.display=\'none\'">➤</button></div><div style="flex:1;display:flex;align-items:center;justify-content:center;padding:16px"><textarea placeholder="Текст истории..." style="width:100%;height:260px;background:linear-gradient(135deg,#0f2027,#2c5364);color:#fff;border:1px solid #00e5ff;border-radius:16px;padding:16px;font-size:20px;text-align:center"></textarea></div>';
  };
})();
setInterval(function(){
  if(document.getElementById("stMiniHdr")||typeof uL==="undefined"||!uL)return;
  let target=null,w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while(n=w.nextNode()){if(n.nodeValue&&(n.nodeValue.includes("Тау мессенджер")||n.nodeValue.includes("Соединение"))){target=n.parentElement;break;}}
  if(!target)target=Array.from(document.querySelectorAll("#app b,#app h1,#app h2,#app h3,#app span,#app div")).find(el=>el.children.length<2&&(el.textContent||"").includes("Тау мессенджер"));
  let cList=document.getElementById("cList");
  let hdr=(target&&target.closest("div"))||(cList&&cList.parentElement&&cList.parentElement.firstElementChild);
  if(!target&&hdr)target=hdr.firstElementChild||hdr;
  if(target){
    let mini=document.createElement("span");mini.id="stMiniHdr";
    mini.style.cssText="display:inline-flex;align-items:center;margin-left:8px;cursor:pointer;vertical-align:middle;z-index:99";
    mini.innerHTML='<span style="width:24px;height:24px;border-radius:50%;border:2px solid #00e5ff;background:#1c2c38;color:#00e5ff;font-size:15px;font-weight:900;display:inline-flex;align-items:center;justify-content:center">+</span>';
    mini.onclick=(e)=>{e.stopPropagation();let d=document.getElementById("stExpDrawer");if(d)d.style.display=d.style.display==="none"?"flex":"none";};
    target.appendChild(mini);
    let dr=document.createElement("div");dr.id="stExpDrawer";
    dr.style.cssText="display:none;gap:12px;overflow-x:auto;padding:10px 12px;background:var(--bar);border-bottom:1px solid var(--brd);align-items:center";
    dr.innerHTML='<div onclick="openStoryEd()" style="display:flex;flex-direction:column;align-items:center;cursor:pointer"><div style="width:50px;height:50px;border-radius:50%;border:2px dashed #00e5ff;display:flex;align-items:center;justify-content:center;font-size:22px;color:#00e5ff">+</div><span style="font-size:11px;margin-top:4px">Моя история</span></div>';
    if(hdr&&hdr.parentNode)hdr.parentNode.insertBefore(dr,hdr.nextSibling);
  }
},400);
setInterval(function(){
  let old=document.getElementById("stMiniHdr");
  if(old&&old.closest("head"))old.remove();
  if(document.getElementById("stMiniHdr")||typeof uL==="undefined"||!uL)return;
  let tEl=Array.from(document.body.querySelectorAll("*")).find(el=>el.children.length===0&&el.textContent.trim()==="Тау мессенджер");
  if(tEl){
    let mini=document.createElement("span");mini.id="stMiniHdr";
    mini.style.cssText="display:inline-flex;align-items:center;margin-left:8px;cursor:pointer;vertical-align:middle";
    mini.innerHTML='<span style="width:24px;height:24px;border-radius:50%;border:2px solid #00e5ff;background:#1c2c38;color:#00e5ff;font-size:15px;font-weight:900;display:inline-flex;align-items:center;justify-content:center">+</span>';
    mini.onclick=(e)=>{e.stopPropagation();let d=document.getElementById("stExpDrawer");if(d)d.style.display=d.style.display==="none"?"flex":"none";};
    tEl.appendChild(mini);
    let hdr=tEl.closest("div");
    let dr=document.createElement("div");dr.id="stExpDrawer";
    dr.style.cssText="display:none;gap:12px;overflow-x:auto;padding:10px 12px;background:var(--bar);border-bottom:1px solid var(--brd);align-items:center";
    dr.innerHTML='<div onclick="openStoryEd()" style="display:flex;flex-direction:column;align-items:center;cursor:pointer"><div style="width:50px;height:50px;border-radius:50%;border:2px dashed #00e5ff;display:flex;align-items:center;justify-content:center;font-size:22px;color:#00e5ff">+</div><span style="font-size:11px;margin-top:4px">Моя история</span></div>';
    if(hdr&&hdr.parentNode)hdr.parentNode.insertBefore(dr,hdr.nextSibling);
  }
},400);
setInterval(function(){
  let ht=document.querySelector(".htitle"),hdr=document.querySelector(".hdr");
  if(!ht||!hdr||document.getElementById("stMiniHdr"))return;
  let mini=document.createElement("span");mini.id="stMiniHdr";
  mini.style.cssText="display:inline-flex;align-items:center;cursor:pointer";
  mini.innerHTML='<span style="width:26px;height:26px;border-radius:50%;border:2px solid #00e5ff;background:#1c2c38;color:#00e5ff;font-size:16px;font-weight:900;display:inline-flex;align-items:center;justify-content:center">+</span>';
  mini.onclick=(e)=>{e.stopPropagation();let d=document.getElementById("stExpDrawer");if(d)d.style.display=d.style.display==="none"?"flex":"none";};
  ht.appendChild(mini);
  let dr=document.createElement("div");dr.id="stExpDrawer";
  dr.style.cssText="display:none;gap:12px;overflow-x:auto;padding:10px 14px;background:var(--bar);border-bottom:1px solid var(--brd);align-items:center;flex-shrink:0";
  dr.innerHTML='<div onclick="openStoryEd()" style="display:flex;flex-direction:column;align-items:center;cursor:pointer"><div style="width:52px;height:52px;border-radius:50%;border:2px dashed #00e5ff;display:flex;align-items:center;justify-content:center;font-size:22px;color:#00e5ff">+</div><span style="font-size:11px;margin-top:4px">Моя история</span></div>';
  hdr.parentNode.insertBefore(dr,hdr.nextSibling);
},300);
setInterval(function(){
  let ht=Array.from(document.querySelectorAll(".htitle")).find(el=>el.offsetParent!==null),hdr=ht&&ht.closest(".hdr");
  if(!ht||!hdr||document.getElementById("stBtnNew"))return;
  let mini=document.createElement("span");mini.id="stBtnNew";
  mini.style.cssText="display:inline-flex;align-items:center;cursor:pointer;margin-left:6px";
  mini.innerHTML='<span style="width:26px;height:26px;border-radius:50%;border:2px solid #00e5ff;background:#1c2c38;color:#00e5ff;font-size:16px;font-weight:900;display:inline-flex;align-items:center;justify-content:center">+</span>';
  mini.onclick=(e)=>{e.stopPropagation();let d=document.getElementById("stDrawerNew");if(d)d.style.display=d.style.display==="none"?"flex":"none";};
  ht.appendChild(mini);
  let dr=document.createElement("div");dr.id="stDrawerNew";
  dr.style.cssText="display:none;gap:12px;overflow-x:auto;padding:10px 14px;background:var(--bar);border-bottom:1px solid var(--brd);align-items:center;flex-shrink:0";
  dr.innerHTML='<div onclick="openStoryEd()" style="display:flex;flex-direction:column;align-items:center;cursor:pointer"><div style="width:52px;height:52px;border-radius:50%;border:2px dashed #00e5ff;display:flex;align-items:center;justify-content:center;font-size:22px;color:#00e5ff">+</div><span style="font-size:11px;margin-top:4px">Моя история</span></div>';
  hdr.parentNode.insertBefore(dr,hdr.nextSibling);
},300);
(function(){
  let stList=[],stView={list:[],idx:0,t:null},ed={type:"img",img:null,vidUrl:null,col:"#00e5ff",paths:[],cur:null,texts:[],ttl:24};
  function pMeta(t){try{if(t&&t.startsWith("ST::"))return JSON.parse(t.slice(4));}catch(e){}return null;}

  async function syncStories(){
    if(typeof sb!=="function"||typeof uL==="undefined"||!uL)return;
    let res=await sb("app_messages?room_id=eq.__STORIES__&order=created_at.desc&limit=60");
    if(Array.isArray(res)){let now=Date.now();stList=res.filter(x=>{let m=pMeta(x.t);return m&&m.exp>now;});}
    drawDrawer();
  }
  setInterval(syncStories,8000);setTimeout(syncStories,1000);

  function drawDrawer(){
    let dr=document.getElementById("stDrawerNew");if(!dr||typeof uL==="undefined"||!uL)return;
    let byU={};stList.forEach(s=>{if(!byU[s.lg])byU[s.lg]=[];byU[s.lg].push(s);});
    let seen=JSON.parse(localStorage.getItem("tm_st_seen")||"[]");
    let me=(typeof dbU!=="undefined"&&dbU[uL])||{d:uL};
    let myAv=me.av?'<img src="'+me.av+'" style="width:100%;height:100%;border-radius:50%;object-fit:cover">':'<div style="width:100%;height:100%;border-radius:50%;background:#1c2c38;display:flex;align-items:center;justify-content:center;font-weight:700">'+(me.d||uL)[0].toUpperCase()+'</div>';
    let h='<div onclick="openStoryEd()" style="display:flex;flex-direction:column;align-items:center;min-width:60px;cursor:pointer"><div style="width:52px;height:52px;border-radius:50%;position:relative">'+myAv+'<div style="position:absolute;right:-2px;bottom:-2px;width:20px;height:20px;border-radius:50%;background:#00e5ff;color:#0b141a;font-size:15px;font-weight:900;display:flex;align-items:center;justify-content:center;border:2px solid var(--bar)">+</div></div><span style="font-size:11px;margin-top:4px">Моя</span></div>';
    Object.keys(byU).forEach(lg=>{
      let list=byU[lg],u=(typeof dbU!=="undefined"&&dbU[lg])||{d:lg},allS=list.every(x=>seen.includes(x.id));
      let brd=allS?"2px solid #555":"2.5px solid #00e5ff";
      h+='<div onclick="viewUserStories(\''+lg+'\')" style="display:flex;flex-direction:column;align-items:center;min-width:60px;cursor:pointer"><div style="width:52px;height:52px;border-radius:50%;padding:2px;border:'+brd+'"><div style="width:100%;height:100%;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#1c2c38;font-weight:700">'+(u.av&&seeA(u)?'<img src="'+u.av+'" style="width:100%;height:100%;object-fit:cover">':(u.d||lg)[0].toUpperCase())+'</div></div><span style="font-size:11px;margin-top:4px;max-width:60px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+(lg===uL?"Вы":u.d)+'</span></div>';
    });
    dr.innerHTML=h;
  }

  window.openStoryEd=function(){
    ed={type:"img",img:null,vidUrl:null,col:"#00e5ff",paths:[],cur:null,texts:[],ttl:24};
    let m=document.getElementById("stEdMod2");
    if(!m){m=document.createElement("div");m.id="stEdMod2";m.style.cssText="position:fixed;inset:0;background:#000;z-index:99999;display:flex;flex-direction:column";document.body.appendChild(m);}
    m.style.display="flex";
    m.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;padding:10px;background:rgba(0,0,0,.8)"><button class="t" style="margin:0;padding:6px 12px" onclick="document.getElementById(\'stEdMod2\').style.display=\'none\'">✕</button><div style="display:flex;gap:6px;align-items:center"><input type="color" value="#00e5ff" onchange="edSetCol(this.value)" style="width:30px;height:30px;border:none;background:none;padding:0"><button class="t" style="margin:0;padding:6px 9px" onclick="edAddTxt()">Aa</button><button class="t" style="margin:0;padding:6px 9px" onclick="edUndo()">↩️</button><label class="t" style="margin:0;padding:6px 9px;cursor:pointer">🖼/🎬<input type="file" accept="image/*,video/*" style="display:none" onchange="edPickMedia(this)"></label></div></div><div style="flex:1;display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative"><video id="stVidPrev" controls playsinline style="display:none;max-width:100%;max-height:100%;border-radius:12px"></video><canvas id="stCvsFull" width="360" height="540" style="max-width:100%;max-height:100%;border-radius:12px;touch-action:none"></canvas></div><div style="padding:10px;background:#111b21"><div style="display:flex;gap:6px;margin-bottom:8px;justify-content:center">'+[5,12,24,48].map(h=>'<button class="t stTtlB" data-h="'+h+'" onclick="edSetTtl('+h+')" style="margin:0;padding:4px 10px;font-size:12px;'+(h===24?'border:1px solid #00e5ff;color:#00e5ff':'')+'">⏱ '+h+' ч</button>').join("")+'</div><div class="row"><input id="stCapFull" placeholder="Добавить подпись..." style="margin:0"><button style="margin:0;background:#00a884;color:#fff" onclick="sendFullStory()">➤</button></div></div>';
    let c=document.getElementById("stCvsFull");
    const pos=e=>{let rc=c.getBoundingClientRect(),t=e.touches?e.touches[0]:e;return{x:(t.clientX-rc.left)*(c.width/rc.width),y:(t.clientY-rc.top)*(c.height/rc.height)};};
    const st=e=>{e.preventDefault();ed.cur={c:ed.col,pts:[pos(e)]};ed.paths.push(ed.cur);};
    const mv=e=>{if(!ed.cur)return;e.preventDefault();ed.cur.pts.push(pos(e));paintCvs();};
    c.onmousedown=st;c.onmousemove=mv;window.onmouseup=()=>{ed.cur=null;};
    c.ontouchstart=st;c.ontouchmove=mv;c.ontouchend=()=>{ed.cur=null;};
    paintCvs();
  };
  window.edSetCol=c=>{ed.col=c;};
  window.edSetTtl=h=>{ed.ttl=h;document.querySelectorAll(".stTtlB").forEach(b=>{let a=Number(b.dataset.h)===h;b.style.border=a?"1px solid #00e5ff":"";b.style.color=a?"#00e5ff":"";});};
  window.edUndo=()=>{if(ed.texts.length)ed.texts.pop();else ed.paths.pop();paintCvs();};
  window.edAddTxt=()=>{let t=prompt("Текст поверх истории:");if(t){ed.texts.push({t:t,x:180,y:270,c:ed.col});paintCvs();}};
  window.edPickMedia=inp=>{
    let f=inp.files&&inp.files[0];if(!f)return;
    let r=new FileReader();
    r.onload=e=>{
      if(f.type.startsWith("video/")){
        ed.type="vid";ed.vidUrl=e.target.result;
        document.getElementById("stCvsFull").style.display="none";
        let v=document.getElementById("stVidPrev");v.src=ed.vidUrl;v.style.display="block";
      }else{
        ed.type="img";ed.vidUrl=null;
        document.getElementById("stVidPrev").style.display="none";
        document.getElementById("stCvsFull").style.display="block";
        let im=new Image();im.onload=()=>{ed.img=im;paintCvs();};im.src=e.target.result;
      }
    };
    r.readAsDataURL(f);
  };
  function paintCvs(){
    let c=document.getElementById("stCvsFull");if(!c)return;
    let ctx=c.getContext("2d"),g=ctx.createLinearGradient(0,0,c.width,c.height);
    g.addColorStop(0,"#0f2027");g.addColorStop(0.5,"#203a43");g.addColorStop(1,"#2c5364");
    ctx.fillStyle=g;ctx.fillRect(0,0,c.width,c.height);
    if(ed.img){let r=Math.min(c.width/ed.img.width,c.height/ed.img.height),nw=ed.img.width*r,nh=ed.img.height*r;ctx.drawImage(ed.img,(c.width-nw)/2,(c.height-nh)/2,nw,nh);}
    ctx.lineWidth=4;ctx.lineCap="round";ctx.lineJoin="round";
    ed.paths.forEach(p=>{if(p.pts.length<2)return;ctx.strokeStyle=p.c;ctx.beginPath();ctx.moveTo(p.pts[0].x,p.pts[0].y);p.pts.forEach(pt=>ctx.lineTo(pt.x,pt.y));ctx.stroke();});
    ctx.font="bold 24px sans-serif";ctx.textAlign="center";
    ed.texts.forEach(tx=>{ctx.fillStyle="rgba(0,0,0,0.55)";ctx.fillRect(20,tx.y-24,c.width-40,34);ctx.fillStyle=tx.c;ctx.fillText(tx.t,tx.x,tx.y);});
  }
  window.sendFullStory=async function(){
    let cap=document.getElementById("stCapFull").value.trim(),now=Date.now();
    let media=ed.type==="vid"?ed.vidUrl:document.getElementById("stCvsFull").toDataURL("image/jpeg",0.72);
    let meta={exp:now+ed.ttl*3600000,ttl:ed.ttl,cap:cap,tp:ed.type,views:new Array()};
    document.getElementById("stEdMod2").style.display="none";
    await sb("app_rooms","POST",{id:"__STORIES__",tp:"sys",pub:0,own:"sys",mem:new Array(),n:"Stories",cnt:0,last:"",lw:"",typ:{}});
    await sb("app_messages","POST",{id:"ST_"+now,room_id:"__STORIES__",w:uN,lg:uL,nk:eqN,t:"ST::"+JSON.stringify(meta),img:media,tm:ed.ttl+"ч",ru:{},created_at:now});
    syncStories();
  };
  window.viewUserStories=function(lg){let list=stList.filter(x=>x.lg===lg);if(!list.length)return;stView={list:list,idx:0,t:null};renderOneStory();};
  function renderOneStory(){
    clearTimeout(stView.t);
    let s=stView.list[stView.idx];if(!s){closeFullSt();return;}
    let meta=pMeta(s.t)||{cap:"",tp:"img",views:new Array()},seen=JSON.parse(localStorage.getItem("tm_st_seen")||"[]");
    if(!seen.includes(s.id)){seen.push(s.id);localStorage.setItem("tm_st_seen",JSON.stringify(seen));drawDrawer();}
    if(s.lg!==uL&&!(meta.views||new Array()).includes(uL)){meta.views=(meta.views||new Array()).concat(new Array(uL));sb("app_messages?id=eq."+encodeURIComponent(s.id),"PATCH",{t:"ST::"+JSON.stringify(meta)});}
    let v=document.getElementById("stViewMod2");
    if(!v){v=document.createElement("div");v.id="stViewMod2";v.style.cssText="position:fixed;inset:0;background:#000;z-index:99999;display:flex;flex-direction:column";document.body.appendChild(v);}
    v.style.display="flex";
    let bars=stView.list.map((_,i)=>'<div style="flex:1;height:3px;border-radius:2px;background:'+(i<=stView.idx?'#00e5ff':'rgba(255,255,255,.3)')+'"></div>').join("");
    let u=(typeof dbU!=="undefined"&&dbU[s.lg])||{d:s.w};
    let medHtml=meta.tp==="vid"?'<video src="'+s.img+'" autoplay playsinline style="max-width:100%;max-height:100%"></video>':'<img src="'+s.img+'" style="max-width:100%;max-height:100%;object-fit:contain">';
    v.innerHTML='<div style="display:flex;gap:4px;padding:10px 10px 4px">'+bars+'</div><div style="display:flex;justify-content:space-between;align-items:center;padding:6px 12px"><div style="display:flex;align-items:center;gap:8px"><b>'+(u.d||s.w)+'</b><span class="sub">⏱ '+s.tm+'</span></div><div style="display:flex;gap:8px">'+(s.lg===uL?'<span class="sub" style="align-self:center">👁 '+(meta.views||new Array()).length+'</span><button class="d" style="margin:0;padding:4px 8px" onclick="delFullSt(\''+s.id+'\')">🗑</button>':'')+'<button class="t" style="margin:0;padding:4px 10px" onclick="closeFullSt()">✕</button></div></div><div onclick="nextFullSt()" style="flex:1;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden">'+medHtml+(meta.cap?'<div style="position:absolute;bottom:16px;left:12px;right:12px;background:rgba(0,0,0,.65);padding:10px;border-radius:12px;text-align:center">'+meta.cap+'</div>':'')+'</div>'+(s.lg!==uL?'<div class="row" style="padding:10px;background:#111b21"><input id="stRepFull" placeholder="Ответить на историю..." style="margin:0"><button style="margin:0" onclick="repFullSt(\''+s.lg+'\')">➤</button></div>':'');
    stView.t=setTimeout(nextFullSt,meta.tp==="vid"?12000:5000);
  }
  window.nextFullSt=()=>{stView.idx++;if(stView.idx>=stView.list.length)closeFullSt();else renderOneStory();};
  window.closeFullSt=()=>{clearTimeout(stView.t);let v=document.getElementById("stViewMod2");if(v)v.style.display="none";};
  window.delFullSt=async id=>{await sb("app_messages?id=eq."+encodeURIComponent(id),"DELETE");closeFullSt();syncStories();};
  window.repFullSt=async lg=>{let t=document.getElementById("stRepFull").value.trim();if(!t)return;closeFullSt();await startDM(lg);setTimeout(()=>pushM({t:"📖 Ответ на историю: "+t},"📖 Ответ на историю: "+t),400);};
})();
setInterval(function(){
  document.querySelectorAll("#stExpDrawer").forEach(e=>e.remove());
  let drs=document.querySelectorAll("#stDrawerNew");
  for(let i=1;i<drs.length;i++)drs[i].remove();
  if(drs[0]&&!drs[0].dataset.ok){drs[0].dataset.ok="1";drs[0].style.display="none";}
  let btns=document.querySelectorAll("#stBtnNew,#stMiniHdr");
  for(let i=1;i<btns.length;i++)btns[i].remove();
},200);
(function(){
  let stBar=null,stOpen=false,sy=0,myPriv=localStorage.getItem("tm_st_priv")||"all";

  setInterval(()=>{
    document.querySelectorAll("#stExpDrawer,#stDrawerNew,#stBtnNew,#stMiniHdr").forEach(e=>e.remove());
    let hdr=Array.from(document.querySelectorAll(".hdr")).find(e=>e.offsetParent!==null);
    if(hdr&&!document.getElementById("tgStWrap")){
      let w=document.createElement("div");w.id="tgStWrap";
      w.style.cssText="max-height:0;overflow:hidden;transition:max-height .28s ease;background:var(--bar);border-bottom:1px solid var(--brd);flex-shrink:0";
      w.innerHTML='<div id="tgStRow" style="display:flex;gap:12px;overflow-x:auto;padding:10px 14px;align-items:center"></div>';
      hdr.parentNode.insertBefore(w,hdr.nextSibling);
      stBar=w;
    }
    let privBtn=Array.from(document.querySelectorAll("button")).find(b=>b.textContent.trim()==="Готово"&&b.closest(".modal,[id*='Mod']"));
    if(privBtn&&!document.getElementById("stPrivSel")){
      let sel=document.createElement("select");sel.id="stPrivSel";
      sel.style.cssText="width:100%;padding:10px 12px;border-radius:12px;border:1px solid var(--brd);background:var(--in);color:var(--txt);margin-bottom:10px";
      sel.innerHTML='<option value="all">Истории видят все</option><option value="contacts">Истории видят мои контакты</option><option value="nobody">Истории не видит никто</option>';
      sel.value=myPriv;
      sel.onchange=()=>{myPriv=sel.value;localStorage.setItem("tm_st_priv",myPriv);if(typeof sb==="function"&&typeof uL!=="undefined"&&uL)sb("app_users?l=eq."+encodeURIComponent(uL),"PATCH",{st_priv:myPriv});};
      privBtn.parentNode.insertBefore(sel,privBtn);
    }
  },250);

  document.addEventListener("touchstart",e=>{if(e.touches[0])sy=e.touches[0].clientY;},{passive:true});
  document.addEventListener("touchmove",e=>{
    if(!stBar||!e.touches[0])return;
    let dy=e.touches[0].clientY-sy,m=document.querySelector(".main");
    if(dy>45&&(!m||m.scrollTop<=2)&&!stOpen){stOpen=true;stBar.style.maxHeight="96px";}
    else if(dy<-35&&stOpen){stOpen=false;stBar.style.maxHeight="0px";}
  },{passive:true});
  let allSt=[];
  function pM(t){try{if(t&&t.startsWith("ST::"))return JSON.parse(t.slice(4));}catch(e){}return null;}
  async function loadAllSt(){
    if(typeof sb!=="function"||typeof uL==="undefined"||!uL)return;
    let r=await sb("app_messages?room_id=eq.__STORIES__&order=created_at.desc&limit=80");
    if(Array.isArray(r)){
      let now=Date.now();
      allSt=r.filter(x=>{
        let m=pM(x.t);if(!m||m.exp<=now)return false;
        if(x.lg===uL)return true;
        let p=m.priv||"all";
        if(p==="nobody")return false;
        if(p==="contacts"&&!(m.fr||new Array()).includes(uL))return false;
        return true;
      });
    }
    paintRow();
  }
  setInterval(loadAllSt,6000);setTimeout(loadAllSt,800);

  function paintRow(){
    let row=document.getElementById("tgStRow");if(!row||typeof uL==="undefined"||!uL)return;
    let byU={};allSt.forEach(s=>{if(!byU[s.lg])byU[s.lg]=new Array();byU[s.lg].push(s);});
    let seen=JSON.parse(localStorage.getItem("tm_st_seen")||"[]");
    let me=(typeof dbU!=="undefined"&&dbU[uL])||{d:uL};
    let myAv=me.av?'<img src="'+me.av+'" style="width:100%;height:100%;border-radius:50%;object-fit:cover">':'<div style="width:100%;height:100%;border-radius:50%;background:#1c2c38;display:flex;align-items:center;justify-content:center;font-weight:700">'+(me.d||uL)[0].toUpperCase()+'</div>';
    let h='<div onclick="openStoryEd()" style="display:flex;flex-direction:column;align-items:center;min-width:60px;cursor:pointer"><div style="width:52px;height:52px;border-radius:50%;position:relative">'+myAv+'<div style="position:absolute;right:-2px;bottom:-2px;width:20px;height:20px;border-radius:50%;background:#00e5ff;color:#0b141a;font-size:15px;font-weight:900;display:flex;align-items:center;justify-content:center;border:2px solid var(--bar)">+</div></div><span style="font-size:11px;margin-top:4px">Моя</span></div>';
    Object.keys(byU).forEach(lg=>{
      let list=byU[lg],u=(typeof dbU!=="undefined"&&dbU[lg])||{d:lg},allS=list.every(x=>seen.includes(x.id));
      let brd=allS?"2px solid #555":"2.5px solid #00e5ff";
      h+='<div onclick="viewUserStories(\''+lg+'\')" style="display:flex;flex-direction:column;align-items:center;min-width:60px;cursor:pointer"><div style="width:52px;height:52px;border-radius:50%;padding:2px;border:'+brd+'"><div style="width:100%;height:100%;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#1c2c38;font-weight:700">'+(u.av&&seeA(u)?'<img src="'+u.av+'" style="width:100%;height:100%;object-fit:cover">':(u.d||lg)[0].toUpperCase())+'</div></div><span style="font-size:11px;margin-top:4px;max-width:60px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+(lg===uL?"Вы":u.d)+'</span></div>';
    });
    row.innerHTML=h;
  }

  const _oldSend=window.sendFullStory;
  window.sendFullStory=async function(){
    let cap=document.getElementById("stCapFull").value.trim(),now=Date.now();
    let cvs=document.getElementById("stCvsFull"),vid=document.getElementById("stVidPrev");
    let isVid=vid&&vid.style.display!=="none"&&vid.src;
    let media=isVid?vid.src:cvs.toDataURL("image/jpeg",0.72);
    let actBtn=document.querySelector(".stTtlB[style*='00e5ff']");
    let ttl=actBtn?Number(actBtn.dataset.h):24;
    let meta={exp:now+ttl*3600000,ttl:ttl,cap:cap,tp:isVid?"vid":"img",priv:myPriv,fr:typeof frList!=="undefined"?frList:new Array(),views:new Array()};
    document.getElementById("stEdMod2").style.display="none";
    await sb("app_rooms","POST",{id:"__STORIES__",tp:"sys",pub:0,own:"sys",mem:new Array(),n:"Stories",cnt:0,last:"",lw:"",typ:{}});
    await sb("app_messages","POST",{id:"ST_"+now,room_id:"__STORIES__",w:uN,lg:uL,nk:eqN,t:"ST::"+JSON.stringify(meta),img:media,tm:ttl+"ч",ru:{},created_at:now});
    loadAllSt();
  };
})();
setInterval(function(){
  let ib=document.getElementById("infoBody");
  if(ib&&ib.offsetParent!==null&&!ib.dataset.btnsOk){
    let sub=ib.querySelector(".sub");
    let m=sub&&(sub.textContent||"").match(/@([^\s•]+)/);
    let lg=m&&m[1];
    if(lg&&typeof uL!=="undefined"&&lg!==uL&&typeof dbU!=="undefined"&&dbU[lg]){
      ib.dataset.btnsOk="1";
      let u=dbU[lg],isDel=!!u.del_reason;
      let isF=(typeof frList!=="undefined"?frList:new Array()).includes(lg);
      let isB=(typeof blList!=="undefined"?blList:new Array()).includes(lg);
      let clsBtn=Array.from(ib.querySelectorAll("button")).find(b=>b.textContent.trim()==="Закрыть");
      let box=document.createElement("div");
      box.innerHTML=(!isDel?'<button style="width:100%;margin-top:8px;background:#00a884;color:#fff" onclick="closeM(\'infoMod\');startDM(\''+lg+'\')">💬 Написать сообщение</button>':'')
        +'<div class="row" style="margin-top:6px"><button class="t" style="flex:1;margin:0" onclick="togFr(\''+lg+'\');document.getElementById(\'infoBody\').dataset.btnsOk=\'\'">'+(isF?'➖ Из контактов':'➕ В контакты')+'</button>'
        +'<button class="d" style="flex:1;margin:0" onclick="togBl(\''+lg+'\');document.getElementById(\'infoBody\').dataset.btnsOk=\'\'">'+(isB?'✅ Разблокировать':'🚫 Заблокировать')+'</button></div>'
        +(isDel?'<button class="d" style="width:100%;margin-top:6px" onclick="closeM(\'infoMod\');askDelChat()">🗑 Удалить чат</button>':'');
      if(clsBtn)ib.insertBefore(box,clsBtn);else ib.appendChild(box);
    }
  }else if(ib&&ib.offsetParent===null){ib.dataset.btnsOk="";}
},300);

window.sendFullStory=async function(){
  let cap=document.getElementById("stCapFull").value.trim(),now=Date.now();
  let cvs=document.getElementById("stCvsFull"),vid=document.getElementById("stVidPrev");
  let isVid=vid&&vid.style.display!=="none"&&vid.src;
  let media=isVid?vid.src:cvs.toDataURL("image/jpeg",0.55);
  let actBtn=document.querySelector(".stTtlB[style*='00e5ff']");
  let ttl=actBtn?Number(actBtn.dataset.h):24;
  let priv=localStorage.getItem("tm_st_priv")||"all";
  let meta={exp:now+ttl*3600000,ttl:ttl,cap:cap,tp:isVid?"vid":"img",priv:priv,fr:typeof frList!=="undefined"?frList:new Array(),views:new Array()};
  document.getElementById("stEdMod2").style.display="none";
  await sb("app_rooms","POST",{id:"__STORIES__",tp:"sys",pub:0,own:"sys",mem:new Array(),n:"Stories",cnt:0,last:"",lw:"",typ:{}});
  let res=await sb("app_messages","POST",{id:"ST_"+now,room_id:"__STORIES__",w:uN,lg:uL,nk:eqN,t:"ST::"+JSON.stringify(meta),img:media,tm:ttl+"ч",ru:{},created_at:now});
  if(res&&res.message)alert("Ошибка публикации: "+res.message);
  let w=document.getElementById("tgStWrap");if(w)w.style.maxHeight="96px";
};
setInterval(function(){
  if(!window._delStRoom&&typeof sb==="function"){window._delStRoom=1;sb("app_rooms?id=eq.__STORIES__","DELETE");}
  document.querySelectorAll("#cList .chat, #cList .item").forEach(el=>{if((el.textContent||"").includes("Stories"))el.style.display="none";});
},300);

window.sendFullStory=async function(){
  let cap=document.getElementById("stCapFull").value.trim(),now=Date.now();
  let cvs=document.getElementById("stCvsFull"),vid=document.getElementById("stVidPrev");
  let isVid=vid&&vid.style.display!=="none"&&vid.src;
  let media=isVid?vid.src:cvs.toDataURL("image/jpeg",0.55);
  let actBtn=document.querySelector(".stTtlB[style*='00e5ff']");
  let ttl=actBtn?Number(actBtn.dataset.h):24;
  let priv=localStorage.getItem("tm_st_priv")||"all";
  let meta={exp:now+ttl*3600000,ttl:ttl,cap:cap,tp:isVid?"vid":"img",priv:priv,fr:typeof frList!=="undefined"?frList:new Array(),views:new Array()};
  document.getElementById("stEdMod2").style.display="none";
  await sb("app_messages","POST",{id:"ST_"+now,room_id:"__STORIES__",w:uN,lg:uL,nk:eqN,t:"ST::"+JSON.stringify(meta),img:media,tm:ttl+"ч",ru:{},created_at:now});
  let w=document.getElementById("tgStWrap");if(w)w.style.maxHeight="96px";
};
window.myTogFr=async function(lg){
  if(typeof frList==="undefined")window.frList=new Array();
  let i=frList.indexOf(lg);
  if(i>=0)frList.splice(i,1);else frList.push(lg);
  localStorage.setItem("tm_fr",JSON.stringify(frList));
  if(typeof sb==="function"&&typeof uL!=="undefined"&&uL)await sb("app_users?l=eq."+encodeURIComponent(uL),"PATCH",{fr:frList});
  let ib=document.getElementById("infoBody");if(ib)ib.dataset.btnsOk="";
};

window.myTogBl=async function(lg){
  if(typeof blList==="undefined")window.blList=new Array();
  let i=blList.indexOf(lg);
  if(i>=0)blList.splice(i,1);else blList.push(lg);
  localStorage.setItem("tm_bl",JSON.stringify(blList));
  if(typeof sb==="function"&&typeof uL!=="undefined"&&uL)await sb("app_users?l=eq."+encodeURIComponent(uL),"PATCH",{bl:blList});
  let ib=document.getElementById("infoBody");if(ib)ib.dataset.btnsOk="";
};

setInterval(function(){
  let ib=document.getElementById("infoBody");if(!ib||ib.offsetParent===null)return;
  ib.querySelectorAll("button[onclick*='togFr(']").forEach(b=>b.setAttribute("onclick",b.getAttribute("onclick").replace("togFr(","myTogFr(")));
  ib.querySelectorAll("button[onclick*='togBl(']").forEach(b=>b.setAttribute("onclick",b.getAttribute("onclick").replace("togBl(","myTogBl(")));
},250);
window.myTogFr=async function(lg){
  if(typeof frList==="undefined")window.frList=new Array();
  let i=frList.indexOf(lg);
  if(i>=0)frList.splice(i,1);else frList.push(lg);
  localStorage.setItem("tm_fr",JSON.stringify(frList));
  if(typeof sb==="function"&&typeof uL!=="undefined"&&uL)await sb("app_users?l=eq."+encodeURIComponent(uL),"PATCH",{fr:frList});
  let old=document.getElementById("profActionBox");if(old)old.remove();
  let ib=document.getElementById("infoBody");if(ib)ib.dataset.btnsOk="";
};

window.myTogBl=async function(lg){
  if(typeof blList==="undefined")window.blList=new Array();
  let i=blList.indexOf(lg);
  if(i>=0)blList.splice(i,1);else blList.push(lg);
  localStorage.setItem("tm_bl",JSON.stringify(blList));
  if(typeof sb==="function"&&typeof uL!=="undefined"&&uL)await sb("app_users?l=eq."+encodeURIComponent(uL),"PATCH",{bl:blList});
  let old=document.getElementById("profActionBox");if(old)old.remove();
  let ib=document.getElementById("infoBody");if(ib)ib.dataset.btnsOk="";
};

setInterval(function(){
  if(typeof cur!=="undefined"&&cur&&cur.tp==="dm"&&typeof dbU!=="undefined"){
    let otherLg=(cur.mem||new Array()).find(x=>x!==uL);
    let iBlocked=otherLg&&(typeof blList!=="undefined"?blList:new Array()).includes(otherLg);
    let meBlocked=otherLg&&dbU[otherLg]&&Array.isArray(dbU[otherLg].bl)&&dbU[otherLg].bl.includes(uL);
    let inBar=document.getElementById("inBar"),blBar=document.getElementById("cBlkBar");
    if(iBlocked||meBlocked){
      if(inBar)inBar.style.display="none";
      if(!blBar&&inBar){blBar=document.createElement("div");blBar.id="cBlkBar";blBar.style.cssText="padding:12px;text-align:center;color:#ff8a80;font-size:13px;background:var(--bar);border-top:1px solid var(--brd)";inBar.parentNode.insertBefore(blBar,inBar);}
      if(blBar){blBar.style.display="block";blBar.innerText=iBlocked?"🚫 Вы заблокировали этого пользователя":"🚫 Вы заблокированы этим пользователем";}
    }else if(blBar){blBar.style.display="none";}
  }
  let ib=document.getElementById("infoBody");
  if(!ib||ib.offsetParent===null){if(ib)ib.dataset.btnsOk="";return;}
  ib.querySelectorAll("button").forEach(b=>{
    let tx=b.textContent.trim();
    if((tx==="💬 Написать сообщение"||tx==="➕ В контакты"||tx==="➖ Из контактов"||tx==="🚫 Заблокировать"||tx==="✅ Разблокировать")&&!b.closest("#profActionBox")){
      let p=b.parentElement;if(p&&p.classList.contains("row"))p.remove();else b.remove();
    }
  });
  if(!ib.dataset.btnsOk){
    let sub=ib.querySelector(".sub"),m=sub&&(sub.textContent||"").match(/@([^\s•]+)/),lg=m&&m[1];
    if(lg&&typeof uL!=="undefined"&&lg!==uL&&typeof dbU!=="undefined"&&dbU[lg]){
      ib.dataset.btnsOk="1";
      let u=dbU[lg],isDel=!!u.del_reason;
      let isF=(typeof frList!=="undefined"?frList:new Array()).includes(lg);
      let isB=(typeof blList!=="undefined"?blList:new Array()).includes(lg);
      let clsBtn=Array.from(ib.querySelectorAll("button")).find(b=>b.textContent.trim()==="Закрыть");
      let box=document.createElement("div");box.id="profActionBox";
      box.innerHTML=(!isDel?'<button class="t" style="width:100%;margin-top:8px;border:1px solid var(--acc);color:var(--acc)" onclick="closeM(\'infoMod\');startDM(\''+lg+'\')">💬 Написать сообщение</button>':'')
        +'<div class="row" style="margin-top:6px">'
        +'<button class="t" style="flex:1;margin:0" onclick="myTogFr(\''+lg+'\')">'+(isF?'➖ Из контактов':'➕ В контакты')+'</button>'
        +'<button class="t" style="flex:1;margin:0;border:1px solid #ff5252;color:#ff8a80" onclick="myTogBl(\''+lg+'\')">'+(isB?'✅ Разблокировать':'🚫 Заблокировать')+'</button>'
        +'</div>';
      if(clsBtn)ib.insertBefore(box,clsBtn);else ib.appendChild(box);
    }
  }
},250);
setInterval(function(){
  document.querySelectorAll("#stBtnNew,#stMiniHdr,#stDrawerNew,#stExpDrawer").forEach(e=>e.remove());
  let ht=Array.from(document.querySelectorAll(".htitle")).find(e=>e.offsetParent!==null);
  if(ht&&!navigator.onLine&&!ht.textContent.includes("Ожидание сети")){
    ht.dataset.origTitle=ht.innerHTML;
    ht.innerHTML='<span class="spin"></span> Ожидание сети...';
  }else if(ht&&navigator.onLine&&ht.dataset.origTitle){
    ht.innerHTML=ht.dataset.origTitle;
    delete ht.dataset.origTitle;
  }
},200);
