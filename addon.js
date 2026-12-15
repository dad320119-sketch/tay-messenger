(function () {
  const E = (s) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const goOff = () => { if (typeof uL !== "undefined" && uL) sb("app_users?l=eq." + encodeURIComponent(uL), "PATCH", { on: Date.now() - 180000 }); };
  document.addEventListener("visibilitychange", () => { if (document.hidden) goOff(); else if (typeof uL !== "undefined" && uL) sb("app_users?l=eq." + encodeURIComponent(uL), "PATCH", { on: Date.now() }); });
  window.addEventListener("pagehide", goOff);

  window.rMsg = async function (id, em) {
    let m = (typeof msgs !== "undefined" ? msgs : []).find((x) => x.id === id);
    if (!m) return;
    let r = Object.assign({}, m.ru || {}), my = r._u || {};
    if (my[uL] === em) { r[em] = Math.max(0, (r[em] || 1) - 1); if (!r[em]) delete r[em]; delete my[uL]; }
    else { if (my[uL]) { let old = my[uL]; r[old] = Math.max(0, (r[old] || 1) - 1); if (!r[old]) delete r[old]; } my[uL] = em; r[em] = (r[em] || 0) + 1; }
    r._u = my;
    await sb("app_messages?id=eq." + encodeURIComponent(id), "PATCH", { ru: r });
    if (typeof loadM === "function") loadM(1);
  };

  function patchDOM() {
    let authBox = document.querySelector("#auth .card") || document.querySelector("#auth > div");
    if (authBox && !document.getElementById("pxGear")) {
      authBox.style.position = "relative";
      let g = document.createElement("button"); g.id = "pxGear"; g.innerText = "⚙️";
      g.style.cssText = "position:absolute;top:12px;right:12px;background:var(--inp);border:1px solid var(--brd);border-radius:10px;padding:6px 9px;font-size:16px;width:auto;margin:0";
      g.onclick = openProxy; authBox.appendChild(g);
    }

    if (!document.getElementById("memItem")) {
      let cs = Array.from(document.querySelectorAll(".item")).find((el) => el.innerText.includes("Чаты и Обои"));
      if (cs) {
        let m1 = document.createElement("div"); m1.id = "memItem"; m1.className = "item";
        m1.innerHTML = '<div><b>💾 Память и кэш</b><div class="sub">Оффлайн-кэш и видимость в галерее</div></div><span>›</span>'; m1.onclick = openMemSet;
        let m2 = document.createElement("div"); m2.className = "item";
        m2.innerHTML = '<div><b>🌐 Прокси и сеть</b><div class="sub">Обход блокировок и проверка пинга</div></div><span>›</span>'; m2.onclick = openProxy;
        cs.parentNode.insertBefore(m1, cs); cs.parentNode.insertBefore(m2, cs);
      }
    }

    let clip = document.querySelector('[onclick*="askMedia"]');
    if (clip && !document.getElementById("emoBtn")) {
      let eb = document.createElement("button"); eb.id = "emoBtn"; eb.className = "ibtn"; eb.innerText = "😊"; eb.onclick = togEmo;
      clip.parentNode.insertBefore(eb, clip);
      let box = document.createElement("div"); box.id = "emoBox";
      box.style.cssText = "display:none;background:var(--bar);border-top:1px solid var(--brd);padding:8px;max-height:190px;overflow-y:auto";
      clip.parentNode.parentNode.insertBefore(box, clip.parentNode);
    }

    if (!document.getElementById("devExtra")) {
      let unbanBtn = Array.from(document.querySelectorAll("button")).find((b) => b.innerText.includes("Разбан"));
      if (unbanBtn) {
        let d = document.createElement("div"); d.id = "devExtra"; d.style.marginTop = "10px";
        d.innerHTML = '<div class="row"><input id="dDelId" placeholder="ID/Ник/Логин" style="margin:0"><input id="dDelRs" placeholder="Причина сноса" style="margin:0"></div><div class="row" style="margin-top:6px"><button class="d" style="flex:1;margin:0" onclick="devDelAcc()">💀 Снести акк</button><button class="t" style="flex:1;margin:0" onclick="devKick()">🚪 Выкинуть</button></div>';
        unbanBtn.parentNode.parentNode.appendChild(d);
      }
    }

    document.querySelectorAll("#infoBody .item, #infoBody .box").forEach((bx) => {
      if (bx.innerText.includes("Жалоба") && !bx.querySelector(".delRepBtn")) {
        let btn = document.createElement("button"); btn.className = "d delRepBtn"; btn.innerText = "🗑 Удалить";
        btn.style.cssText = "padding:4px 8px;font-size:11px;margin-top:6px;width:auto";
        btn.onclick = async () => { let id = bx.dataset.id; if (id) await sb("app_reports?id=eq." + encodeURIComponent(id), "DELETE"); bx.remove(); };
        bx.appendChild(btn);
      }
    });

    if (typeof cur !== "undefined" && cur) {
      document.querySelectorAll("#mList > div").forEach((r, idx) => {
        let m = (typeof msgs !== "undefined" ? msgs : [])[idx]; if (!m) return;
        let av = r.querySelector(".av"), nm = r.querySelector(".wname, b");
        if (av && !av.dataset.p) { av.dataset.p = "1"; av.style.cursor = "pointer"; av.onclick = (e) => { e.stopPropagation(); openUserProf(m.lg); }; }
        if (nm && !nm.dataset.p && m.lg !== uL) { nm.dataset.p = "1"; nm.style.cursor = "pointer"; nm.onclick = (e) => { e.stopPropagation(); openUserProf(m.lg); }; }
        let bub = r.querySelector(".bub");
        if (bub && cur.tp === "chn" && !m.parent_id && !bub.querySelector(".cmBtn")) {
          let cm = document.createElement("div"); cm.className = "cmBtn";
          cm.style.cssText = "margin-top:6px;padding-top:5px;border-top:1px solid rgba(255,255,255,.12);font-size:12px;color:#00e5ff;cursor:pointer;font-weight:600";
          cm.innerText = "💬 Комментарии"; cm.onclick = (e) => { e.stopPropagation(); openComments(m); };
          bub.appendChild(cm);
        }
      });
    }
  }
  setInterval(patchDOM, 600);
  window.devDelAcc = async function () {
    let q = $("dDelId").value.trim().toLowerCase(), rs = $("dDelRs").value.trim() || "Нарушение правил";
    let u = Object.values(dbU).find((x) => x.l.toLowerCase() === q || (x.sid || "").toLowerCase() === q.replace("#", "") || (x.d || "").toLowerCase() === q);
    if (!u) return alert("Пользователь не найден");
    await sb("app_users?l=eq." + encodeURIComponent(u.l), "PATCH", { del_reason: rs, d: "Удалённый аккаунт", av: "" });
    alert("Аккаунт снесён");
  };
  window.devKick = async function () {
    let q = $("dDelId").value.trim().toLowerCase();
    let u = Object.values(dbU).find((x) => x.l.toLowerCase() === q || (x.sid || "").toLowerCase() === q.replace("#", "") || (x.d || "").toLowerCase() === q);
    if (!u) return alert("Пользователь не найден");
    await sb("app_users?l=eq." + encodeURIComponent(u.l), "PATCH", { kick_ts: Date.now() });
    alert("Пользователь выкинут из аккаунта");
  };
  window.openMemSet = function () {
    let sz = (JSON.stringify(localStorage).length / 1024 / 1024).toFixed(2), gal = localStorage.getItem("tm_gal") === "1";
    $("infoBody").innerHTML = '<h3>💾 Память и кэш</h3><div class="item"><span>Занято кэшем</span><b>' + sz + ' МБ</b></div><div class="item"><span>Видимость медиа в галерее</span><input type="checkbox" ' + (gal ? "checked" : "") + ' onchange="localStorage.setItem(\'tm_gal\',this.checked?\'1\':\'0\')"></div><button class="d" style="width:100%;margin-top:8px" onclick="localStorage.removeItem(\'tm_uc\');localStorage.removeItem(\'tm_rc\');alert(\'Кэш очищен\');openMemSet()">🧹 Очистить кэш</button><button class="t" style="width:100%;margin-top:6px" onclick="closeM(\'infoMod\')">Закрыть</button>';
    openM("infoMod");
  };
  window.openProxy = function () {
    let px = localStorage.getItem("tm_px") || "";
    $("infoBody").innerHTML = '<h3>🌐 Прокси / Сеть</h3><input id="pxInp" value="' + E(px) + '" placeholder="https://... или host:port"><div id="pxSt" class="sub" style="margin:6px 0"></div><div class="row"><button style="flex:1" onclick="localStorage.setItem(\'tm_px\',$(\'pxInp\').value.trim());if(window.TayNative?.setProxy)window.TayNative.setProxy($(\'pxInp\').value.trim());closeM(\'infoMod\')">Сохранить</button><button class="t" style="flex:1" onclick="testProxy()">Пинг</button></div><button class="t" style="width:100%;margin-top:6px" onclick="closeM(\'infoMod\')">Закрыть</button>';
    openM("infoMod");
  };
  window.testProxy = async function () {
    let t0 = Date.now(); $("pxSt").innerText = "Проверка...";
    try { await fetch(URL + "/rest/v1/", { headers: { apikey: KEY } }); $("pxSt").innerText = "✅ Пинг: " + (Date.now() - t0) + " мс"; }
    catch (e) { $("pxSt").innerText = "❌ Ошибка сети"; }
  };
  window.togEmo = function () {
    let b = $("emoBox"); if (b.style.display === "block") { b.style.display = "none"; return; }
    b.style.display = "block";
    let ems = new Array("😀","😂","🥰","😎","😭","😡","👍","👎","❤️","🔥","🎉","💯","🙏","🤝","👀","💀","🤡","👑","🚀","⚡","❄️","🎄","🎁","💎");
    let stks = new Array("🐺 Волк Tay","🔥 Огонь","👑 Король","💎 Алмаз","🚀 В космос","❄️ Снежок");
    b.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">' + ems.map((e) => '<span onclick="$(\'mInp\').value+=\'' + e + '\'" style="font-size:22px;cursor:pointer">' + e + "</span>").join("") + '</div><div style="display:flex;flex-wrap:wrap;gap:6px">' + stks.map((k) => '<button class="t" style="font-size:12px;padding:6px 10px;margin:0" onclick="$(\'emoBox\').style.display=\'none\';pushM({t:\'[Стикер] ' + k + '\'},\'' + k + '\')">' + k + "</button>").join("") + "</div>";
  };
  window.openUserProf = function (lg) {
    let u = dbU[lg]; if (!u) return;
    let med = msgs.filter((x) => x.img).length, lnk = msgs.filter((x) => (x.t || "").includes("http")).length;
    let h = '<div style="text-align:center">' + avH(u.d, seeA(u) ? u.av : "", u.nk, 0) + '<h3 style="margin-top:8px">' + nkH(u.d, u.nk, dev(u.l)) + '</h3><div class="sub">@' + E(u.l) + " • #" + E(u.sid || "0000") + '</div><p style="margin:8px 0;font-size:13px">' + E(u.bio || "Нет описания") + "</p></div>";
    h += '<div class="item"><span>🖼 Медиа, ссылки и документы</span><b>' + (med + lnk) + "</b></div>";
    h += '<div class="item" onclick="setTtl()"><span>⏱ Исчезающие сообщения</span><b>' + (cur?.ttl ? Math.round(cur.ttl / 36e5) + " ч" : "Выкл") + "</b></div>";
    if (lg !== uL) h += '<button style="width:100%;margin-top:8px" onclick="closeM(\'infoMod\');startDM(\'' + lg + '\')">💬 Написать сообщение</button>';
    h += '<button class="t" style="width:100%;margin-top:6px" onclick="closeM(\'infoMod\')">Закрыть</button>';
    $("infoBody").innerHTML = h; openM("infoMod");
  };
  window.setTtl = function () {
    if (!cur) return;
    let opts = new Array({ l: "Выкл", v: 0 }, { l: "24 часа", v: 864e5 }, { l: "15 дней", v: 15 * 864e5 }, { l: "30 дней", v: 30 * 864e5 }, { l: "100 дней", v: 100 * 864e5 });
    $("infoBody").innerHTML = "<h3>⏱ Исчезающие сообщения</h3>" + opts.map((o) => '<div class="mitem" onclick="applyTtl(' + o.v + ',\'' + o.l + '\')">' + o.l + "</div>").join("") + '<button class="t" style="width:100%;margin-top:8px" onclick="closeM(\'infoMod\')">Отмена</button>';
    openM("infoMod");
  };
  window.applyTtl = async function (ms, lbl) {
    closeM("infoMod"); cur.ttl = ms;
    await sb("app_rooms?id=eq." + encodeURIComponent(cur.id), "PATCH", { ttl: ms });
    let txt = ms ? "⏱ Вы включили исчезающие сообщения (" + lbl + "). Новые сообщения будут исчезать после отправки." : "⏱ Исчезающие сообщения отключены.";
    await pushM({ t: txt }, txt);
  };
  window.openComments = async function (post) {
    let cms = (await sb("app_messages?parent_id=eq." + encodeURIComponent(post.id) + "&order=created_at.asc")) || new Array();
    let h = '<h3>💬 Комментарии</h3><div class="sub" style="margin-bottom:8px;padding:6px;background:var(--inp);border-radius:8px">' + E(post.t || "Пост") + '</div><div style="max-height:220px;overflow-y:auto;margin-bottom:8px">' + (cms.length ? cms.map((c) => '<div style="padding:6px;border-bottom:1px solid var(--brd)"><b>' + E(c.w) + '</b> <span class="sub">' + E(c.tm) + "</span><div>" + E(c.t) + "</div></div>").join("") : '<div class="sub">Пока нет комментариев</div>') + '</div><div class="row"><input id="cmInp" placeholder="Написать комментарий..." style="margin:0"><button style="margin:0" onclick="sendComment(\'' + post.id + '\')">➤</button></div><button class="t" style="width:100%;margin-top:8px" onclick="closeM(\'infoMod\')">Закрыть</button>';
    $("infoBody").innerHTML = h; openM("infoMod");
  };
  window.sendComment = async function (pid) {
    let t = $("cmInp").value.trim(); if (!t) return;
    let n = new Date(), ts = String(n.getHours()).padStart(2, "0") + ":" + String(n.getMinutes()).padStart(2, "0");
    await sb("app_messages", "POST", { id: "C_" + Date.now(), room_id: cur.id, parent_id: pid, w: uN, lg: uL, nk: eqN, t: t, tm: ts, ru: {}, created_at: Date.now() });
    openComments({ id: pid, t: "" });
  };
  const _origOpenInfo = typeof openInfo === "function" ? openInfo : null;
  window.openInfo = function () {
    if (!cur) { if (_origOpenInfo) _origOpenInfo(); return; }
    if (cur.tp === "dm") { openUserProf((cur.mem || new Array()).find((x) => x !== uL) || uL); return; }
    if (_origOpenInfo) _origOpenInfo();
    if (cur.own === uL || (cur.admins || new Array()).includes(uL) || dev(uL))
      $("infoBody").insertAdjacentHTML("afterbegin", '<div class="item" onclick="openGrpAdmin()" style="margin-bottom:8px;border:1px solid #00e5ff"><div><b>⚙️ Управление ' + (cur.tp === "chn" ? "каналом" : "группой") + '</b><div class="sub">Администраторы, разрешения, медленный режим</div></div><span>›</span></div>');
  };
  window.openGrpAdmin = function () {
    let h = '<h3>⚙️ Управление ' + (cur.tp === "chn" ? "каналом" : "группой") + '</h3><div class="item" onclick="openAdminsList()"><span>👑 Администраторы</span><b>' + ((cur.admins || new Array()).length + 1) + " ›</b></div>";
    if (cur.tp === "grp") h += '<div class="item" onclick="openPermsSet()"><span>🔐 Разрешения участников</span><b>›</b></div><div class="item" onclick="openSlowSet()"><span>⏱ Медленный режим</span><b>' + (cur.slow ? cur.slow + " сек" : "Выкл") + " ›</b></div>";
    h += '<div class="item" onclick="openLogsList()"><span>📋 Недавние действия</span><b>' + (cur.logs || new Array()).length + ' ›</b></div><button class="t" style="width:100%;margin-top:10px" onclick="openInfo()">Назад</button>';
    $("infoBody").innerHTML = h;
  };
  window.openAdminsList = function () {
    let adms = cur.admins || new Array(), h = '<h3>👑 Администраторы</h3><div style="max-height:240px;overflow-y:auto;margin:8px 0">';
    (cur.mem || new Array()).forEach((lg) => {
      let u = dbU[lg], isOwn = lg === cur.own, isA = adms.includes(lg);
      h += '<div class="item"><div><b>' + E(u ? u.d : lg) + '</b><div class="sub">' + (isOwn ? "Владелец" : isA ? "Администратор" : "Участник") + "</div></div>" + (isOwn || (cur.own !== uL && !dev(uL)) ? "" : '<button class="t" style="padding:5px 10px;margin:0" onclick="togAdmin(\'' + lg + '\')">' + (isA ? "Снять" : "Назначить") + "</button>") + "</div>";
    });
    $("infoBody").innerHTML = h + '</div><button class="t" style="width:100%" onclick="openGrpAdmin()">Назад</button>';
  };
  window.togAdmin = async function (lg) {
    let adms = cur.admins || new Array();
    adms = adms.includes(lg) ? adms.filter((x) => x !== lg) : adms.concat(new Array(lg));
    cur.admins = adms; let logs = cur.logs || new Array(); logs.unshift(uN + " изменил(а) права " + lg);
    await sb("app_rooms?id=eq." + encodeURIComponent(cur.id), "PATCH", { admins: adms, logs: logs.slice(0, 30) });
    openAdminsList();
  };
  window.openPermsSet = function () {
    let p = Object.assign({ txt: 1, med: 1, stk: 1, aud: 1, add: 1, prof: 0 }, cur.perms || {}),
      items = new Array(new Array("txt", "Отправка текста"), new Array("med", "Фото и видео"), new Array("stk", "Стикеры и эмодзи"), new Array("aud", "Голосовые сообщения"), new Array("add", "Добавление участников"), new Array("prof", "Изменение профиля группы")),
      h = "<h3>🔐 Разрешения</h3>";
    items.forEach((it) => { h += '<div class="item"><span>' + it[1] + '</span><input type="checkbox" ' + (p[it[0]] ? "checked" : "") + ' onchange="savePerm(\'' + it[0] + '\',this.checked?1:0)"></div>'; });
    $("infoBody").innerHTML = h + '<button class="t" style="width:100%;margin-top:8px" onclick="openGrpAdmin()">Назад</button>';
  };
  window.savePerm = async function (k, v) {
    let p = Object.assign({ txt: 1, med: 1, stk: 1, aud: 1, add: 1, prof: 0 }, cur.perms || {});
    p[k] = v; cur.perms = p; let logs = cur.logs || new Array(); logs.unshift(uN + " изменил(а) разрешения");
    await sb("app_rooms?id=eq." + encodeURIComponent(cur.id), "PATCH", { perms: p, logs: logs.slice(0, 30) });
  };
  window.openSlowSet = function () {
    let opts = new Array(0, 5, 10, 30, 60, 300, 900, 3600);
    $("infoBody").innerHTML = "<h3>⏱ Медленный режим</h3>" + opts.map((v) => '<div class="mitem" onclick="saveSlow(' + v + ')">' + (v === 0 ? "Выключен" : v < 60 ? v + " сек" : v / 60 + " мин") + "</div>").join("") + '<button class="t" style="width:100%;margin-top:8px" onclick="openGrpAdmin()">Назад</button>';
  };
  window.saveSlow = async function (v) {
    cur.slow = v; let logs = cur.logs || new Array(); logs.unshift(uN + " установил(а) медленный режим: " + v + "с");
    await sb("app_rooms?id=eq." + encodeURIComponent(cur.id), "PATCH", { slow: v, logs: logs.slice(0, 30) });
    openGrpAdmin();
  };
  window.openLogsList = function () {
    let logs = cur.logs || new Array();
    $("infoBody").innerHTML = '<h3>📋 Недавние действия</h3><div style="max-height:240px;overflow-y:auto;margin:8px 0">' + (logs.length ? logs.map((x) => '<div class="item" style="font-size:12px">' + E(x) + "</div>").join("") : '<div class="sub">Действий пока нет</div>') + '</div><button class="t" style="width:100%" onclick="openGrpAdmin()">Назад</button>';
  };
})();
document.addEventListener("click",function(e){
  let rEl=e.target.closest("[onclick*='rMsg(']");
  if(rEl){let m=rEl.getAttribute("onclick").match(/rMsg\(['"]([^'"]+)['"],\s*['"]([^'"]+)['"]\)/);if(m){e.preventDefault();e.stopImmediatePropagation();window.rMsg(m[1],m[2]);return;}}
  let av=e.target.closest("#mList .av, #mList .wname, #mList .msg-w");
  if(av){let row=av.closest("#mList > div"),all=Array.from(document.querySelectorAll("#mList > div")),idx=all.indexOf(row),m=(typeof msgs!=="undefined"?msgs:[])[idx];if(m&&m.lg){e.preventDefault();e.stopImmediatePropagation();openUserProf(m.lg);return;}}
  let mbr=e.target.closest("#infoBody .item, #infoBody .row");
  if(mbr&&!e.target.closest("button,input")&&typeof dbU!=="undefined"){let txt=mbr.innerText||"",u=Object.values(dbU).find(x=>x.d&&txt.includes(x.d));if(u){e.preventDefault();e.stopImmediatePropagation();openUserProf(u.l);}}
},true);

const _oldProf=window.openUserProf;
window.openUserProf=function(lg){
  _oldProf(lg);let u=dbU[lg];if(!u||lg===uL)return;
  let isF=(typeof frList!=="undefined"?frList:[]).includes(lg),isB=(typeof blList!=="undefined"?blList:[]).includes(lg);
  let btns='<div class="row" style="margin-top:8px"><button class="t" style="flex:1;margin:0" onclick="togFr(\''+lg+'\');openUserProf(\''+lg+'\')">'+(isF?'➖ Из контактов':'➕ В контакты')+'</button><button class="d" style="flex:1;margin:0" onclick="togBl(\''+lg+'\');openUserProf(\''+lg+'\')">'+(isB?'✅ Разблокировать':'🚫 Заблокировать')+'</button></div>';
  if(u.del_reason)btns+='<button class="d" style="width:100%;margin-top:6px" onclick="closeM(\'infoMod\');askDelChat()">🗑 Удалить чат</button>';
  let cl=Array.from($("infoBody").querySelectorAll("button")).pop();if(cl)cl.insertAdjacentHTML("beforebegin",btns);
};

const _origSb=window.sb;
window.sb=async function(p,m,b){
  let r=await _origSb(p,m,b);
  if((!m||m==="GET")&&r){try{localStorage.setItem("tm_c_"+p.split("?")[0],JSON.stringify(r));}catch(e){}}
  else if((!m||m==="GET")&&!r){try{let c=localStorage.getItem("tm_c_"+p.split("?")[0]);if(c)return JSON.parse(c);}catch(e){}}
  return r;
};

const STK_SVG={
  "🐺 Волк Tay":'<svg width="116" height="116" viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="#00e5ff" opacity=".2"/><circle cx="60" cy="60" r="46" fill="#13232f" stroke="#00e5ff" stroke-width="3"/><text x="60" y="72" font-size="54" text-anchor="middle">🐺</text><rect x="24" y="88" width="72" height="20" rx="10" fill="#00e5ff"/><text x="60" y="102" font-size="11" font-weight="bold" fill="#0b141a" text-anchor="middle">TAY TEAM</text></svg>',
  "🔥 Огонь":'<svg width="116" height="116" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="#ff5722" opacity=".22"/><text x="60" y="78" font-size="68" text-anchor="middle">🔥</text><rect x="28" y="90" width="64" height="18" rx="9" fill="#ff5722"/><text x="60" y="103" font-size="11" font-weight="bold" fill="#fff" text-anchor="middle">ОГОНЬ!</text></svg>',
  "👑 Король":'<svg width="116" height="116" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="#ffd700" opacity=".22"/><text x="60" y="78" font-size="68" text-anchor="middle">👑</text><rect x="26" y="90" width="68" height="18" rx="9" fill="#ffd700"/><text x="60" y="103" font-size="11" font-weight="bold" fill="#111" text-anchor="middle">КОРОЛЬ</text></svg>',
  "💎 Алмаз":'<svg width="116" height="116" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="#00e5ff" opacity=".22"/><text x="60" y="78" font-size="68" text-anchor="middle">💎</text><rect x="28" y="90" width="64" height="18" rx="9" fill="#00e5ff"/><text x="60" y="103" font-size="11" font-weight="bold" fill="#0b141a" text-anchor="middle">ТОПЧИК</text></svg>',
  "🚀 В космос":'<svg width="116" height="116" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="#7c4dff" opacity=".25"/><text x="60" y="78" font-size="68" text-anchor="middle">🚀</text><rect x="22" y="90" width="76" height="18" rx="9" fill="#7c4dff"/><text x="60" y="103" font-size="11" font-weight="bold" fill="#fff" text-anchor="middle">В КОСМОС</text></svg>',
  "❄️ Снежок":'<svg width="116" height="116" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="#81d4fa" opacity=".25"/><text x="60" y="78" font-size="68" text-anchor="middle">❄️</text><rect x="26" y="90" width="68" height="18" rx="9" fill="#81d4fa"/><text x="60" y="103" font-size="11" font-weight="bold" fill="#081b29" text-anchor="middle">ЗИМА 2026</text></svg>'
};

setInterval(function(){
  let d=document.getElementById("devExtra");if(d&&d.closest("#infoMod"))d.remove();
  document.querySelectorAll("#mList .bub").forEach(function(b){
    if(b.dataset.stk)return;
    let txt=(b.innerText||"").trim();
    for(let k in STK_SVG){if(txt.startsWith("[Стикер] "+k)){b.dataset.stk="1";let tm=b.querySelector(".tm, span:last-child"),tmH=tm?tm.outerHTML:"";b.style.cssText="background:transparent;box-shadow:none;border:none;padding:2px";b.innerHTML='<div style="display:inline-flex;flex-direction:column;align-items:center">'+STK_SVG[k]+'<div style="background:rgba(0,0,0,.45);padding:2px 8px;border-radius:10px;margin-top:2px">'+tmH+'</div></div>';}}
  });
},350);
const GHOST_AV='<div style="width:100%;height:100%;border-radius:50%;background:#263238;display:flex;align-items:center;justify-content:center;font-size:22px">👻</div>';
const FRZ_AV='<div style="width:100%;height:100%;border-radius:50%;background:#0d47a1;display:flex;align-items:center;justify-content:center;font-size:22px">❄️</div>';

setInterval(function(){
  if(typeof dbU==="undefined")return;
  Object.values(dbU).forEach(function(u){
    let isDel=!!u.del_reason,isFrz=!isDel&&u.ban&&(u.ban_until===0||u.ban_until>Date.now());
    if(isDel){u._origD=u._origD||u.d;u.d="👻 Удалённый аккаунт";u._isDel=1;}
    else if(isFrz){u._origD=u._origD||u.d;u.d="❄️ Аккаунт заморожен";u._isFrz=1;}
    else if(u._origD){u.d=u._origD;delete u._origD;delete u._isDel;delete u._isFrz;}
  });
  document.querySelectorAll("#cList .chat, #cList .item").forEach(function(el){
    let txt=el.innerText||"",av=el.querySelector(".av");if(!av)return;
    if(txt.includes("👻 Удалённый аккаунт")&&av.dataset.st!=="del"){av.dataset.st="del";av.innerHTML=GHOST_AV;}
    else if(txt.includes("❄️ Аккаунт заморожен")&&av.dataset.st!=="frz"){av.dataset.st="frz";av.innerHTML=FRZ_AV;}
  });
},500);

const _prof2=window.openUserProf;
window.openUserProf=function(lg){
  _prof2(lg);let u=dbU[lg];if(!u)return;
  let av=$("#infoBody .av");
  if(av&&u._isDel)av.innerHTML=GHOST_AV;
  else if(av&&u._isFrz)av.innerHTML=FRZ_AV;
};
window.openUserProf=function(lg){
  let u=dbU[lg];if(!u)return;
  let isDel=!!u.del_reason,isFrz=!isDel&&u.ban&&(u.ban_until===0||u.ban_until>Date.now());
  let med=msgs.filter(x=>x.img).length,lnk=msgs.filter(x=>(x.t||"").includes("http")).length;
  let avHtml=isDel?GHOST_AV:isFrz?FRZ_AV:avH(u.d,seeA(u)?u.av:"",u.nk,0);
  let nameHtml=isDel?"👻 Удалённый аккаунт":isFrz?"❄️ Аккаунт заморожен":nkH(u.d,u.nk,dev(u.l));
  let h='<div style="text-align:center"><div style="width:68px;height:68px;margin:0 auto;border-radius:50%;overflow:hidden">'+avHtml+'</div><h3 style="margin-top:8px">'+nameHtml+'</h3><div class="sub">@'+String(u.l)+' • #'+(u.sid||"0000")+'</div><p style="margin:8px 0;font-size:13px">'+(u.bio||"Нет описания")+'</p></div>';
  h+='<div class="item"><span>🖼 Медиа, ссылки и документы</span><b>'+(med+lnk)+'</b></div>';
  h+='<div class="item" onclick="setTtl()"><span>⏱ Исчезающие сообщения</span><b>'+(cur?.ttl?Math.round(cur.ttl/36e5)+" ч":"Выкл")+'</b></div>';
  if(lg!==uL){
    let isF=(typeof frList!=="undefined"?frList:[]).includes(lg),isB=(typeof blList!=="undefined"?blList:[]).includes(lg);
    h+='<button style="width:100%;margin-top:8px;background:var(--acc);color:#fff" onclick="closeM(\'infoMod\');startDM(\''+lg+'\')">💬 Написать сообщение</button>';
    h+='<div class="row" style="margin-top:6px"><button class="t" style="flex:1;margin:0" onclick="togFr(\''+lg+'\');setTimeout(()=>openUserProf(\''+lg+'\'),300)">'+(isF?'➖ Из контактов':'➕ В контакты')+'</button><button class="d" style="flex:1;margin:0" onclick="togBl(\''+lg+'\');setTimeout(()=>openUserProf(\''+lg+'\'),300)">'+(isB?'✅ Разблокировать':'🚫 Заблокировать')+'</button></div>';
    if(isDel)h+='<button class="d" style="width:100%;margin-top:6px" onclick="closeM(\'infoMod\');askDelChat()">🗑 Удалить чат</button>';
  }
  h+='<button class="t" style="width:100%;margin-top:6px" onclick="closeM(\'infoMod\')">Закрыть</button>';
  $("infoBody").innerHTML=h;openM("infoMod");
};

const _origPushM=window.pushM;let _lastSendTs=0;
function getSlowLeft(){
  if(!cur||cur.tp!=="grp"||cur.own===uL||(cur.admins||[]).includes(uL)||dev(uL)||!cur.slow)return 0;
  return Math.max(0,Math.ceil((cur.slow*1000-(Date.now()-_lastSendTs))/1000));
}
window.pushM=async function(o,prev){
  if(cur&&cur.tp==="grp"&&cur.own!==uL&&!(cur.admins||[]).includes(uL)&&!dev(uL)){
    let p=cur.perms||{};
    if(p.txt===0&&!o.img&&!o.aud&&!(o.t||"").startsWith("[Стикер]"))return alert("Администратор запретил отправку текста");
    if(p.med===0&&o.img)return alert("Администратор запретил отправку фото и видео");
    if(p.aud===0&&o.aud)return alert("Администратор запретил голосовые сообщения");
    if(p.stk===0&&(o.t||"").startsWith("[Стикер]"))return alert("Администратор запретил стикеры");
    let left=getSlowLeft();if(left>0)return;
  }
  _lastSendTs=Date.now();
  return _origPushM(o,prev);
};

setInterval(function(){
  if(document.hidden&&typeof uL!=="undefined"&&uL)sb("app_users?l=eq."+encodeURIComponent(uL),"PATCH",{on:Date.now()-180000});
  let sBtn=document.querySelector("#inBar button:last-child"),left=getSlowLeft();
  if(sBtn){
    let badge=document.getElementById("slowBadge");
    if(left>0){
      if(!badge){badge=document.createElement("span");badge.id="slowBadge";badge.style.cssText="font-size:11px;font-weight:700;color:#00e5ff;background:rgba(0,0,0,.45);padding:3px 7px;border-radius:10px;margin-right:4px;white-space:nowrap";sBtn.parentNode.insertBefore(badge,sBtn);}
      badge.innerText="⏱ "+left+"с";sBtn.style.opacity="0.45";
    }else{if(badge)badge.remove();sBtn.style.opacity="1";}
  }
  document.querySelectorAll("#mList > div > div").forEach(function(b){
    if(b.dataset.stk)return;
    let txt=(b.innerText||"").trim();
    for(let k in STK_SVG){if(txt.startsWith("[Стикер] "+k)){b.dataset.stk="1";let tm=b.querySelector(".tm, span:last-child"),tmH=tm?tm.outerHTML:"";b.style.cssText="background:transparent!important;box-shadow:none!important;border:none!important;padding:2px!important";b.innerHTML='<div style="display:inline-flex;flex-direction:column;align-items:center">'+STK_SVG[k]+'<div style="background:rgba(0,0,0,.5);padding:2px 8px;border-radius:10px;margin-top:2px">'+tmH+'</div></div>';}}
  });
},300);
// === ИСТОРИИ + РЕДАКТОР КАК В WHATSAPP ===
(function(){
  let stories=[],stView={list:[],idx:0,timer:null},ed={img:null,tool:"pen",color:"#00e5ff",paths:[],curPath:null,texts:[],ttl:24};

  async function loadStories(){
    if(typeof sb!=="function"||typeof uL==="undefined"||!uL)return;
    let res=await sb("app_messages?room_id=eq.__STORIES__&order=created_at.desc&limit=60");
    if(!Array.isArray(res))return;
    let now=Date.now();
    stories=res.filter(x=>{let m=parseMeta(x.t);return m&&m.exp>now;});
    renderStoriesBar();
  }
  function parseMeta(t){try{if(t&&t.startsWith("ST::"))return JSON.parse(t.slice(4));}catch(e){}return null;}
  setInterval(loadStories,8000);setTimeout(loadStories,1500);

  function renderStoriesBar(){
    let cList=document.getElementById("cList");if(!cList)return;
    let bar=document.getElementById("stBar");
    if(!bar){
      bar=document.createElement("div");bar.id="stBar";
      bar.style.cssText="display:flex;gap:10px;overflow-x:auto;padding:8px 10px;border-bottom:1px solid var(--brd);background:var(--bar);align-items:center";
      cList.parentNode.insertBefore(bar,cList);
    }
    let byUser={};
    stories.forEach(s=>{if(!byUser[s.lg])byUser[s.lg]=[];byUser[s.lg].push(s);});
    let seenIds=JSON.parse(localStorage.getItem("tm_st_seen")||"[]");
    let myList=byUser[uL]||[];
    let h='<div onclick="openStoryCreator()" style="display:flex;flex-direction:column;align-items:center;min-width:60px;cursor:pointer"><div style="width:52px;height:52px;border-radius:50%;border:2px dashed #00e5ff;display:flex;align-items:center;justify-content:center;font-size:22px;background:var(--inp);position:relative">'+(myList.length?'📸':'➕')+'</div><span style="font-size:11px;margin-top:4px;max-width:60px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">Моя</span></div>';
    Object.keys(byUser).forEach(lg=>{
      let list=byUser[lg],u=dbU[lg]||{d:lg},allSeen=list.every(x=>seenIds.includes(x.id));
      let brd=allSeen?"2px solid #555":"2.5px solid #00e5ff";
      h+='<div onclick="openStoryViewer(\''+lg+'\')" style="display:flex;flex-direction:column;align-items:center;min-width:60px;cursor:pointer"><div style="width:52px;height:52px;border-radius:50%;padding:2px;border:'+brd+'"><div style="width:100%;height:100%;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#1c2c38;font-weight:700">'+(u.av&&seeA(u)?'<img src="'+u.av+'" style="width:100%;height:100%;object-fit:cover">':(u.d||lg)[0].toUpperCase())+'</div></div><span style="font-size:11px;margin-top:4px;max-width:60px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+(lg===uL?"Вы":u.d)+'</span></div>';
    });
    bar.innerHTML=h;
  }

  window.openStoryCreator=function(){
    ed={img:null,tool:"pen",color:"#00e5ff",paths:[],curPath:null,texts:[],ttl:24};
    let m=document.getElementById("stEdMod");
    if(!m){m=document.createElement("div");m.id="stEdMod";m.style.cssText="position:fixed;inset:0;background:#000;z-index:99999;display:flex;flex-direction:column";document.body.appendChild(m);}
    m.style.display="flex";
    m.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;padding:12px;background:rgba(0,0,0,.7)"><button class="t" style="margin:0;padding:6px 12px" onclick="document.getElementById(\'stEdMod\').style.display=\'none\'">✕</button><div style="display:flex;gap:8px;align-items:center"><input type="color" value="#00e5ff" onchange="stSetCol(this.value)" style="width:32px;height:32px;border:none;background:none;padding:0"><button class="t" style="margin:0;padding:6px 10px" onclick="stAddText()">Aa Текст</button><button class="t" style="margin:0;padding:6px 10px" onclick="stUndo()">↩️</button><label class="t" style="margin:0;padding:6px 10px;cursor:pointer">🖼 Фото<input type="file" accept="image/*" style="display:none" onchange="stPickImg(this)"></label></div></div><div style="flex:1;display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative"><canvas id="stCvs" width="360" height="540" style="max-width:100%;max-height:100%;border-radius:12px;touch-action:none"></canvas></div><div style="padding:10px;background:#111b21"><div style="display:flex;gap:6px;margin-bottom:8px;justify-content:center">'+[5,12,24,48].map(h=>'<button class="t stTtlBtn" data-h="'+h+'" onclick="stSetTtl('+h+')" style="margin:0;padding:4px 10px;font-size:12px;'+(h===24?'border:1px solid #00e5ff;color:#00e5ff':'')+'">⏱ '+h+' ч</button>').join("")+'</div><div class="row"><input id="stCap" placeholder="Добавить подпись..." style="margin:0"><button style="margin:0;background:#00a884;color:#fff" onclick="publishStory()">➤</button></div></div>';
    initCanvas();redrawCanvas();
  };
  window.stSetCol=c=>{ed.color=c;};
  window.stSetTtl=h=>{ed.ttl=h;document.querySelectorAll(".stTtlBtn").forEach(b=>{let act=Number(b.dataset.h)===h;b.style.border=act?"1px solid #00e5ff":"";b.style.color=act?"#00e5ff":"";});};
  window.stUndo=()=>{if(ed.texts.length)ed.texts.pop();else ed.paths.pop();redrawCanvas();};
  window.stAddText=()=>{let t=prompt("Введите текст на фото:");if(t){ed.texts.push({t:t,x:180,y:270,c:ed.color});redrawCanvas();}};
  window.stPickImg=inp=>{let f=inp.files&&inp.files[0];if(!f)return;let r=new FileReader();r.onload=e=>{let im=new Image();im.onload=()=>{ed.img=im;redrawCanvas();};im.src=e.target.result;};r.readAsDataURL(f);};

  function initCanvas(){
    let c=document.getElementById("stCvs");if(!c)return;
    const pos=e=>{let rc=c.getBoundingClientRect(),t=e.touches?e.touches[0]:e;return{x:(t.clientX-rc.left)*(c.width/rc.width),y:(t.clientY-rc.top)*(c.height/rc.height)};};
    const start=e=>{e.preventDefault();let p=pos(e);ed.curPath={c:ed.color,pts:[p]};ed.paths.push(ed.curPath);};
    const move=e=>{if(!ed.curPath)return;e.preventDefault();ed.curPath.pts.push(pos(e));redrawCanvas();};
    const end=()=>{ed.curPath=null;};
    c.onmousedown=start;c.onmousemove=move;window.onmouseup=end;
    c.ontouchstart=start;c.ontouchmove=move;c.ontouchend=end;
  }

  function redrawCanvas(){
    let c=document.getElementById("stCvs");if(!c)return;
    let ctx=c.getContext("2d");
    let g=ctx.createLinearGradient(0,0,c.width,c.height);g.addColorStop(0,"#0f2027");g.addColorStop(0.5,"#203a43");g.addColorStop(1,"#2c5364");
    ctx.fillStyle=g;ctx.fillRect(0,0,c.width,c.height);
    if(ed.img){
      let r=Math.min(c.width/ed.img.width,c.height/ed.img.height),nw=ed.img.width*r,nh=ed.img.height*r;
      ctx.drawImage(ed.img,(c.width-nw)/2,(c.height-nh)/2,nw,nh);
    }
    ctx.lineWidth=4;ctx.lineCap="round";ctx.lineJoin="round";
    ed.paths.forEach(p=>{if(p.pts.length<2)return;ctx.strokeStyle=p.c;ctx.beginPath();ctx.moveTo(p.pts[0].x,p.pts[0].y);p.pts.forEach(pt=>ctx.lineTo(pt.x,pt.y));ctx.stroke();});
    ctx.font="bold 24px sans-serif";ctx.textAlign="center";
    ed.texts.forEach(tx=>{ctx.fillStyle="rgba(0,0,0,0.55)";ctx.fillRect(20,tx.y-24,c.width-40,34);ctx.fillStyle=tx.c;ctx.fillText(tx.t,tx.x,tx.y);});
  }

  window.publishStory=async function(){
    let c=document.getElementById("stCvs"),cap=document.getElementById("stCap").value.trim();
    let dataUrl=c.toDataURL("image/jpeg",0.72);
    let now=Date.now(),meta={exp:now+ed.ttl*3600000,ttl:ed.ttl,cap:cap,views:[]};
    document.getElementById("stEdMod").style.display="none";
    await sb("app_messages","POST",{id:"ST_"+now,room_id:"__STORIES__",w:uN,lg:uL,nk:eqN,t:"ST::"+JSON.stringify(meta),img:dataUrl,tm:ed.ttl+"ч",ru:{},created_at:now});
    loadStories();
  };

  window.openStoryViewer=function(lg){
    let list=stories.filter(x=>x.lg===lg);if(!list.length)return;
    stView={list:list,idx:0,timer:null};showOneStory();
  };

  function showOneStory(){
    clearTimeout(stView.timer);
    let s=stView.list[stView.idx];if(!s){closeStoryViewer();return;}
    let meta=parseMeta(s.t)||{cap:"",views:[]};
    let seenIds=JSON.parse(localStorage.getItem("tm_st_seen")||"[]");
    if(!seenIds.includes(s.id)){seenIds.push(s.id);localStorage.setItem("tm_st_seen",JSON.stringify(seenIds));renderStoriesBar();}
    if(s.lg!==uL&&!(meta.views||[]).includes(uL)){meta.views=(meta.views||[]).concat([uL]);sb("app_messages?id=eq."+encodeURIComponent(s.id),"PATCH",{t:"ST::"+JSON.stringify(meta)});}
    let v=document.getElementById("stViewMod");
    if(!v){v=document.createElement("div");v.id="stViewMod";v.style.cssText="position:fixed;inset:0;background:#000;z-index:99999;display:flex;flex-direction:column";document.body.appendChild(v);}
    v.style.display="flex";
    let bars=stView.list.map((_,i)=>'<div style="flex:1;height:3px;border-radius:2px;background:'+(i<=stView.idx?'#00e5ff':'rgba(255,255,255,.3)')+'"></div>').join("");
    let u=dbU[s.lg]||{d:s.w};
    v.innerHTML='<div style="display:flex;gap:4px;padding:10px 10px 4px">'+bars+'</div><div style="display:flex;justify-content:space-between;align-items:center;padding:6px 12px"><div style="display:flex;align-items:center;gap:8px"><b>'+(u.d||s.w)+'</b><span class="sub">⏱ '+s.tm+'</span></div><div style="display:flex;gap:8px">'+(s.lg===uL?'<span class="sub" style="align-self:center">👁 '+(meta.views||[]).length+'</span><button class="d" style="margin:0;padding:4px 8px" onclick="delStory(\''+s.id+'\')">🗑</button>':'')+'<button class="t" style="margin:0;padding:4px 10px" onclick="closeStoryViewer()">✕</button></div></div><div onclick="nextStory()" style="flex:1;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden"><img src="'+s.img+'" style="max-width:100%;max-height:100%;object-fit:contain">'+(meta.cap?'<div style="position:absolute;bottom:16px;left:12px;right:12px;background:rgba(0,0,0,.65);padding:10px;border-radius:12px;text-align:center">'+meta.cap+'</div>':'')+'</div>'+(s.lg!==uL?'<div class="row" style="padding:10px;background:#111b21"><input id="stRep" placeholder="Ответить на историю..." style="margin:0"><button style="margin:0" onclick="replyStory(\''+s.lg+'\')">➤</button></div>':'');
    stView.timer=setTimeout(nextStory,5000);
  }
  window.nextStory=()=>{stView.idx++;if(stView.idx>=stView.list.length)closeStoryViewer();else showOneStory();};
  window.closeStoryViewer=()=>{clearTimeout(stView.timer);let v=document.getElementById("stViewMod");if(v)v.style.display="none";};
  window.delStory=async id=>{await sb("app_messages?id=eq."+encodeURIComponent(id),"DELETE");closeStoryViewer();loadStories();};
  window.replyStory=async lg=>{let t=document.getElementById("stRep").value.trim();if(!t)return;closeStoryViewer();await startDM(lg);setTimeout(()=>pushM({t:"📖 Ответ на историю: "+t},"📖 Ответ на историю: "+t),400);};
})();
setInterval(function(){
  let bar=document.getElementById("stBar"),srch=document.querySelector('input[placeholder*="Поиск"]');
  if(bar&&srch&&srch.parentNode&&bar.nextSibling!==srch.parentNode)srch.parentNode.parentNode.insertBefore(bar,srch.parentNode);
  let myAv=bar&&bar.firstElementChild&&bar.firstElementChild.firstElementChild;
  if(myAv&&!myAv.dataset.tg&&typeof dbU!=="undefined"&&typeof uL!=="undefined"&&dbU[uL]){
    myAv.dataset.tg="1";let u=dbU[uL];myAv.style.border="none";
    myAv.innerHTML=(u.av?'<img src="'+u.av+'" style="width:100%;height:100%;border-radius:50%;object-fit:cover">':'<div style="width:100%;height:100%;border-radius:50%;background:#1c2c38;display:flex;align-items:center;justify-content:center;font-weight:700">'+(u.d||uL)[0].toUpperCase()+'</div>')+'<div style="position:absolute;right:-2px;bottom:-2px;width:20px;height:20px;border-radius:50%;background:#00e5ff;color:#0b141a;font-size:15px;font-weight:900;display:flex;align-items:center;justify-content:center;border:2px solid var(--bar)">+</div>';
  }
},400);
