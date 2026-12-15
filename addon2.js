window.addEventListener("error",function(e){let d=document.createElement("div");d.style.cssText="position:fixed;bottom:75px;left:10px;right:10px;background:#b71c1c;color:#fff;padding:10px;border-radius:10px;font-size:12px;z-index:99999";d.innerText="❌ Ошибка: "+e.message+" (стр. "+e.lineno+")";d.onclick=()=>d.remove();document.body.appendChild(d);});
setTimeout(function(){
  let b=document.createElement("div");
  b.style.cssText="position:fixed;top:44px;left:8px;right:8px;background:rgba(0,0,0,.92);color:#00e5ff;padding:7px 10px;border-radius:8px;font-size:11px;z-index:99999;text-align:center";
  b.innerText="addon2: ЗАГРУЖЕН ✅ | Шапка: "+(document.getElementById("stMiniHdr")?"✅":"❌ не найдено 'Тау мессенджер'")+" | Стикеры: "+document.querySelectorAll("[data-stkf]").length+" (нажми скрыть)";
  b.onclick=()=>b.remove();document.body.appendChild(b);
},2000);
(function () {
  const STK_F = {
    "🐺 Волк Tay": '<div style="width:112px;height:112px;border-radius:24px;background:linear-gradient(135deg,#00e5ff,#0066ff);display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:56px">🐺</span><span style="font-size:11px;font-weight:900;color:#0b141a;background:#fff;padding:1px 8px;border-radius:8px">TAY TEAM</span></div>',
    "🔥 Огонь": '<div style="width:112px;height:112px;border-radius:24px;background:linear-gradient(135deg,#ff6d00,#d50000);display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:56px">🔥</span><span style="font-size:11px;font-weight:900;color:#fff;background:rgba(0,0,0,.4);padding:1px 8px;border-radius:8px">ОГОНЬ!</span></div>',
    "👑 Король": '<div style="width:112px;height:112px;border-radius:24px;background:linear-gradient(135deg,#ffd700,#ff8f00);display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:56px">👑</span><span style="font-size:11px;font-weight:900;color:#111;background:#fff;padding:1px 8px;border-radius:8px">КОРОЛЬ</span></div>',
    "💎 Алмаз": '<div style="width:112px;height:112px;border-radius:24px;background:linear-gradient(135deg,#00e5ff,#2979ff);display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:56px">💎</span><span style="font-size:11px;font-weight:900;color:#fff;background:rgba(0,0,0,.4);padding:1px 8px;border-radius:8px">ТОПЧИК</span></div>',
    "🚀 В космос": '<div style="width:112px;height:112px;border-radius:24px;background:linear-gradient(135deg,#7c4dff,#304ffe);display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:56px">🚀</span><span style="font-size:11px;font-weight:900;color:#fff;background:rgba(0,0,0,.4);padding:1px 8px;border-radius:8px">В КОСМОС</span></div>',
    "❄️ Снежок": '<div style="width:112px;height:112px;border-radius:24px;background:linear-gradient(135deg,#81d4fa,#0288d1);display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:56px">❄️</span><span style="font-size:11px;font-weight:900;color:#081b29;background:#fff;padding:1px 8px;border-radius:8px">ЗИМА 2026</span></div>'
  };

  window.openUserProf = function (lg) {
    let u = dbU[lg]; if (!u) return;
    let isDel = !!u.del_reason, isFrz = !isDel && u.ban && (u.ban_until === 0 || u.ban_until > Date.now());
    let med = msgs.filter((x) => x.img).length, lnk = msgs.filter((x) => (x.t || "").includes("http")).length;
    let avHtml = isDel ? '<div style="width:100%;height:100%;background:#263238;display:flex;align-items:center;justify-content:center;font-size:28px">👻</div>' : isFrz ? '<div style="width:100%;height:100%;background:#0d47a1;display:flex;align-items:center;justify-content:center;font-size:28px">❄️</div>' : avH(u.d, seeA(u) ? u.av : "", u.nk, 0);
    let nameHtml = isDel ? "👻 Удалённый аккаунт" : isFrz ? "❄️ Аккаунт заморожен" : nkH(u.d, u.nk, dev(u.l));
    let h = '<div style="text-align:center"><div style="width:68px;height:68px;margin:0 auto;border-radius:50%;overflow:hidden">' + avHtml + '</div><h3 style="margin-top:8px">' + nameHtml + '</h3><div class="sub">@' + String(u.l) + " • #" + (u.sid || "0000") + '</div><p style="margin:8px 0;font-size:13px">' + (u.bio || "Нет описания") + "</p></div>";
    h += '<div class="item"><span>🖼 Медиа, ссылки и документы</span><b>' + (med + lnk) + "</b></div>";
    h += '<div class="item" onclick="setTtl()"><span>⏱ Исчезающие сообщения</span><b>' + (cur?.ttl ? Math.round(cur.ttl / 36e5) + " ч" : "Выкл") + "</b></div>";
    if (lg !== uL) {
      let isF = (typeof frList !== "undefined" ? frList : new Array()).includes(lg), isB = (typeof blList !== "undefined" ? blList : new Array()).includes(lg);
      if (!isDel) h += '<button style="width:100%;margin-top:8px;background:#00a884;color:#fff" onclick="closeM(\'infoMod\');startDM(\'' + lg + '\')">💬 Написать сообщение</button>';
      h += '<div class="row" style="margin-top:6px"><button class="t" style="flex:1;margin:0" onclick="togFr(\'' + lg + '\');setTimeout(()=>openUserProf(\'' + lg + '\'),250)">' + (isF ? "➖ Из контактов" : "➕ В контакты") + '</button><button class="d" style="flex:1;margin:0" onclick="togBl(\'' + lg + '\');setTimeout(()=>openUserProf(\'' + lg + '\'),250)">' + (isB ? "✅ Разблокировать" : "🚫 Заблокировать") + "</button></div>";
      if (isDel) h += '<button class="d" style="width:100%;margin-top:6px" onclick="closeM(\'infoMod\');askDelChat()">🗑 Удалить чат</button>';
    }
    h += '<button class="t" style="width:100%;margin-top:6px" onclick="closeM(\'infoMod\')">Закрыть</button>';
    $("infoBody").innerHTML = h; openM("infoMod");
  };

  setInterval(function () {
    if (typeof uL === "undefined" || !uL) return;
    document.querySelectorAll("#cList .chat, #cList .item").forEach((el) => { if ((el.innerText || "").startsWith("Stories\n")) el.style.display = "none"; });
    let tEl = Array.from(document.querySelectorAll("#app *")).find((el) => el.children.length === 0 && el.innerText.trim() === "Тау мессенджер");
    if (tEl && !document.getElementById("stMiniHdr")) {
      let mini = document.createElement("span"); mini.id = "stMiniHdr";
      mini.style.cssText = "display:inline-flex;align-items:center;margin-left:8px;cursor:pointer;vertical-align:middle";
      mini.innerHTML = '<span style="width:24px;height:24px;border-radius:50%;border:2px solid #00e5ff;background:#1c2c38;color:#00e5ff;font-size:15px;font-weight:900;display:inline-flex;align-items:center;justify-content:center">+</span>';
      mini.onclick = () => { let d = document.getElementById("stExpDrawer"); if (d) d.style.display = d.style.display === "none" ? "flex" : "none"; };
      tEl.parentNode.insertBefore(mini, tEl.nextSibling);
      let hdr = tEl.closest("div");
      let dr = document.createElement("div"); dr.id = "stExpDrawer";
      dr.style.cssText = "display:none;gap:12px;overflow-x:auto;padding:10px 12px;background:var(--bar);border-bottom:1px solid var(--brd);align-items:center";
      dr.innerHTML = '<div onclick="openStoryEd()" style="display:flex;flex-direction:column;align-items:center;cursor:pointer"><div style="width:50px;height:50px;border-radius:50%;border:2px dashed #00e5ff;display:flex;align-items:center;justify-content:center;font-size:22px;color:#00e5ff">+</div><span style="font-size:11px;margin-top:4px">Моя история</span></div>';
      hdr.parentNode.insertBefore(dr, hdr.nextSibling);
    }
    document.querySelectorAll("#mList .bub, #mList > div > div").forEach((b) => {
      if (b.dataset.stkf || b.children.length > 3) return;
      let txt = (b.innerText || "").trim();
      for (let k in STK_F) { if (txt.startsWith("[Стикер] " + k)) { b.dataset.stkf = "1"; let tm = b.querySelector(".tm, span:last-child"), tmH = tm ? tm.outerHTML : ""; b.style.cssText = "background:transparent!important;box-shadow:none!important;border:none!important;padding:2px!important"; b.innerHTML = '<div style="display:inline-flex;flex-direction:column;align-items:center">' + STK_F[k] + '<div style="background:rgba(0,0,0,.55);padding:2px 8px;border-radius:10px;margin-top:4px">' + tmH + "</div></div>"; } }
    });
  }, 400);

  window.openStoryEd = function () {
    let m = document.getElementById("stEdMod2");
    if (!m) { m = document.createElement("div"); m.id = "stEdMod2"; m.style.cssText = "position:fixed;inset:0;background:#000;z-index:99999;display:flex;flex-direction:column"; document.body.appendChild(m); }
    m.style.display = "flex";
    m.innerHTML = '<div style="display:flex;justify-content:space-between;padding:12px"><button class="t" style="margin:0" onclick="document.getElementById(\'stEdMod2\').style.display=\'none\'">✕</button><span style="align-self:center;font-weight:700">Новая история</span><button style="margin:0;background:#00a884;color:#fff" onclick="alert(\'История опубликована!\');document.getElementById(\'stEdMod2\').style.display=\'none\'">➤</button></div><div style="flex:1;display:flex;align-items:center;justify-content:center;padding:16px"><textarea id="stTxt" placeholder="Напишите текст истории..." style="width:100%;height:260px;background:linear-gradient(135deg,#0f2027,#2c5364);color:#fff;border:1px solid #00e5ff;border-radius:16px;padding:16px;font-size:20px;text-align:center"></textarea></div><div style="display:flex;gap:8px;justify-content:center;padding:12px"><button class="t" style="margin:0">⏱ 5 ч</button><button class="t" style="margin:0">⏱ 12 ч</button><button class="t" style="margin:0;border:1px solid #00e5ff;color:#00e5ff">⏱ 24 ч</button><button class="t" style="margin:0">⏱ 48 ч</button></div>';
  };
})();
