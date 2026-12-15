(function () {
  window.onerror = function (msg, url, line) {
    let d = document.getElementById("tayDiag");
    if (!d) {
      d = document.createElement("div");
      d.id = "tayDiag";
      d.style.cssText = "position:fixed;bottom:70px;left:10px;right:10px;background:#b71c1c;color:#fff;padding:10px;border-radius:10px;font-size:12px;z-index:99999";
      d.onclick = () => d.remove();
      document.body.appendChild(d);
    }
    d.innerText = "❌ Ошибка (стр. " + line + "): " + msg;
  };
  setTimeout(() => {
    let st = [
      "Память: " + (document.getElementById("memItem") ? "✅" : "❌"),
      "Прокси: " + (document.getElementById("pxGear") ? "✅" : "❌"),
      "Эмодзи: " + (document.getElementById("emoBtn") ? "✅" : "❌"),
      "Снос-акк: " + (document.getElementById("devExtra") ? "✅" : "❌"),
    ].join(" | ");
    let b = document.createElement("div");
    b.style.cssText = "position:fixed;top:42px;left:8px;right:8px;background:rgba(0,0,0,.9);color:#00e5ff;padding:7px 10px;border-radius:8px;font-size:11px;z-index:99999;text-align:center";
    b.innerText = st + " (нажми скрыть)";
    b.onclick = () => b.remove();
    document.body.appendChild(b);
  }, 2500);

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
    let card = document.querySelector("#auth .card");
    if (card && !document.getElementById("pxGear")) {
      card.style.position = "relative";
      let g = document.createElement("button"); g.id = "pxGear"; g.innerText = "⚙️";
      g.style.cssText = "position:absolute;top:12px;right:12px;background:var(--inp);border:1px solid var(--brd);border-radius:10px;padding:6px 9px;font-size:16px;width:auto;margin:0";
      g.onclick = openProxy; card.appendChild(g);
    }
    let cs = document.querySelector('[onclick*="openChatSet"]');
    if (cs && !document.getElementById("memItem")) {
      let m1 = document.createElement("div"); m1.id = "memItem"; m1.className = "item";
      m1.innerHTML = '<div><b>💾 Память и кэш</b><div class="sub">Оффлайн-кэш и видимость в галерее</div></div><span>›</span>'; m1.onclick = openMemSet;
      let m2 = document.createElement("div"); m2.className = "item";
      m2.innerHTML = '<div><b>🌐 Прокси и сеть</b><div class="sub">Обход блокировок и проверка пинга</div></div><span>›</span>'; m2.onclick = openProxy;
      cs.parentNode.insertBefore(m1, cs); cs.parentNode.insertBefore(m2, cs);
    }
    let clip = document.querySelector('[onclick*="askMedia"]');
    if (clip && !document.getElementById("emoBtn")) {
      let eb = document.createElement("button"); eb.id = "emoBtn"; eb.className = "ibtn"; eb.innerText = "😊"; eb.onclick = togEmo;
      clip.parentNode.insertBefore(eb, clip);
      let box = document.createElement("div"); box.id = "emoBox";
      box.style.cssText = "display:none;background:var(--bar);border-top:1px solid var(--brd);padding:8px;max-height:190px;overflow-y:auto";
      clip.parentNode.parentNode.insertBefore(box, clip.parentNode);
    }
    let unbanBtn = document.querySelector('[onclick*="devBan(0)"]');
    if (unbanBtn && !document.getElementById("devExtra")) {
      let d = document.createElement("div"); d.id = "devExtra"; d.style.marginTop = "10px";
      d.innerHTML = '<div class="row"><input id="dDelId" placeholder="ID/Ник/Логин" style="margin:0"><input id="dDelRs" placeholder="Причина сноса" style="margin:0"></div><div class="row" style="margin-top:6px"><button class="d" style="flex:1;margin:0" onclick="devDelAcc()">💀 Снести акк</button><button class="t" style="flex:1;margin:0" onclick="devKick()">🚪 Выкинуть</button></div>';
      unbanBtn.parentNode.parentNode.appendChild(d);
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
