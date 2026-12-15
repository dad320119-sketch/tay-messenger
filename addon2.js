(function () {
  const GHOST_AV = '<div style="width:100%;height:100%;border-radius:50%;background:#263238;display:flex;align-items:center;justify-content:center;font-size:22px">👻</div>';
  const FRZ_AV = '<div style="width:100%;height:100%;border-radius:50%;background:#0d47a1;display:flex;align-items:center;justify-content:center;font-size:22px">❄️</div>';
  const STK2 = {
    "🐺 Волк Tay": '<svg width="116" height="116" viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="#00e5ff" opacity=".2"/><circle cx="60" cy="60" r="46" fill="#13232f" stroke="#00e5ff" stroke-width="3"/><text x="60" y="72" font-size="54" text-anchor="middle">🐺</text><rect x="24" y="88" width="72" height="20" rx="10" fill="#00e5ff"/><text x="60" y="102" font-size="11" font-weight="bold" fill="#0b141a" text-anchor="middle">TAY TEAM</text></svg>',
    "🔥 Огонь": '<svg width="116" height="116" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="#ff5722" opacity=".22"/><text x="60" y="78" font-size="68" text-anchor="middle">🔥</text><rect x="28" y="90" width="64" height="18" rx="9" fill="#ff5722"/><text x="60" y="103" font-size="11" font-weight="bold" fill="#fff" text-anchor="middle">ОГОНЬ!</text></svg>',
    "👑 Король": '<svg width="116" height="116" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="#ffd700" opacity=".22"/><text x="60" y="78" font-size="68" text-anchor="middle">👑</text><rect x="26" y="90" width="68" height="18" rx="9" fill="#ffd700"/><text x="60" y="103" font-size="11" font-weight="bold" fill="#111" text-anchor="middle">КОРОЛЬ</text></svg>',
    "💎 Алмаз": '<svg width="116" height="116" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="#00e5ff" opacity=".22"/><text x="60" y="78" font-size="68" text-anchor="middle">💎</text><rect x="28" y="90" width="64" height="18" rx="9" fill="#00e5ff"/><text x="60" y="103" font-size="11" font-weight="bold" fill="#0b141a" text-anchor="middle">ТОПЧИК</text></svg>',
    "🚀 В космос": '<svg width="116" height="116" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="#7c4dff" opacity=".25"/><text x="60" y="78" font-size="68" text-anchor="middle">🚀</text><rect x="22" y="90" width="76" height="18" rx="9" fill="#7c4dff"/><text x="60" y="103" font-size="11" font-weight="bold" fill="#fff" text-anchor="middle">В КОСМОС</text></svg>',
    "❄️ Снежок": '<svg width="116" height="116" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="#81d4fa" opacity=".25"/><text x="60" y="78" font-size="68" text-anchor="middle">❄️</text><rect x="26" y="90" width="68" height="18" rx="9" fill="#81d4fa"/><text x="60" y="103" font-size="11" font-weight="bold" fill="#081b29" text-anchor="middle">ЗИМА 2026</text></svg>'
  };

  let _lastSend2 = 0;
  function getSlowLeft2() {
    if (typeof cur === "undefined" || !cur || cur.tp !== "grp" || cur.own === uL || (cur.admins || []).includes(uL) || dev(uL) || !cur.slow) return 0;
    return Math.max(0, Math.ceil((cur.slow * 1000 - (Date.now() - _lastSend2)) / 1000));
  }
  const _origPush2 = window.pushM;
  if (_origPush2) {
    window.pushM = async function (o, prev) {
      if (typeof cur !== "undefined" && cur && cur.tp === "grp" && cur.own !== uL && !(cur.admins || []).includes(uL) && !dev(uL)) {
        let p = cur.perms || {};
        if (p.txt === 0 && !o.img && !o.aud && !(o.t || "").startsWith("[Стикер]")) return alert("Администратор запретил текст");
        if (p.med === 0 && o.img) return alert("Администратор запретил медиа");
        if (p.aud === 0 && o.aud) return alert("Администратор запретил голосовые");
        if (p.stk === 0 && (o.t || "").startsWith("[Стикер]")) return alert("Администратор запретил стикеры");
        if (getSlowLeft2() > 0) return;
      }
      _lastSend2 = Date.now();
      return _origPush2(o, prev);
    };
  }

  window.openUserProf = function (lg) {
    let u = dbU[lg]; if (!u) return;
    let isDel = !!u.del_reason, isFrz = !isDel && u.ban && (u.ban_until === 0 || u.ban_until > Date.now());
    let med = msgs.filter((x) => x.img).length, lnk = msgs.filter((x) => (x.t || "").includes("http")).length;
    let avHtml = isDel ? GHOST_AV : isFrz ? FRZ_AV : avH(u.d, seeA(u) ? u.av : "", u.nk, 0);
    let nameHtml = isDel ? "👻 Удалённый аккаунт" : isFrz ? "❄️ Аккаунт заморожен" : nkH(u.d, u.nk, dev(u.l));
    let h = '<div style="text-align:center"><div style="width:68px;height:68px;margin:0 auto;border-radius:50%;overflow:hidden">' + avHtml + '</div><h3 style="margin-top:8px">' + nameHtml + '</h3><div class="sub">@' + String(u.l) + " • #" + (u.sid || "0000") + '</div><p style="margin:8px 0;font-size:13px">' + (u.bio || "Нет описания") + "</p></div>";
    h += '<div class="item"><span>🖼 Медиа, ссылки и документы</span><b>' + (med + lnk) + "</b></div>";
    h += '<div class="item" onclick="setTtl()"><span>⏱ Исчезающие сообщения</span><b>' + (cur?.ttl ? Math.round(cur.ttl / 36e5) + " ч" : "Выкл") + "</b></div>";
    if (lg !== uL) {
      let isF = (typeof frList !== "undefined" ? frList : []).includes(lg), isB = (typeof blList !== "undefined" ? blList : []).includes(lg);
      if (!isDel) h += '<button style="width:100%;margin-top:8px;background:#00a884;color:#fff" onclick="closeM(\'infoMod\');startDM(\'' + lg + '\')">💬 Написать сообщение</button>';
      h += '<div class="row" style="margin-top:6px"><button class="t" style="flex:1;margin:0" onclick="togFr(\'' + lg + '\');setTimeout(()=>openUserProf(\'' + lg + '\'),300)">' + (isF ? "➖ Из контактов" : "➕ В контакты") + '</button><button class="d" style="flex:1;margin:0" onclick="togBl(\'' + lg + '\');setTimeout(()=>openUserProf(\'' + lg + '\'),300)">' + (isB ? "✅ Разблокировать" : "🚫 Заблокировать") + "</button></div>";
      if (isDel) h += '<button class="d" style="width:100%;margin-top:6px" onclick="closeM(\'infoMod\');askDelChat()">🗑 Удалить чат</button>';
    }
    h += '<button class="t" style="width:100%;margin-top:6px" onclick="closeM(\'infoMod\')">Закрыть</button>';
    $("infoBody").innerHTML = h; openM("infoMod");
  };

  let stories = [], stView = { list: [], idx: 0, timer: null }, ed = { img: null, color: "#00e5ff", paths: [], curPath: null, texts: [], ttl: 24 };
  function parseMeta(t) { try { if (t && t.startsWith("ST::")) return JSON.parse(t.slice(4)); } catch (e) {} return null; }

  async function loadStories() {
    if (typeof sb !== "function" || typeof uL === "undefined" || !uL) return;
    let res = await sb("app_messages?room_id=eq.__STORIES__&order=created_at.desc&limit=60");
    if (Array.isArray(res)) {
      let now = Date.now();
      stories = res.filter((x) => { let m = parseMeta(x.t); return m && m.exp > now; });
    }
    renderStoriesBar();
  }
  setInterval(loadStories, 8000);
  setTimeout(loadStories, 1000);

  function renderStoriesBar() {
    if (typeof uL === "undefined" || !uL) return;
    let srch = document.querySelector('input[placeholder*="Поиск"]') || document.getElementById("cList");
    if (!srch) return;
    let target = srch.id === "cList" ? srch : srch.parentNode;
    let bar = document.getElementById("stBar2");
    if (!bar) { bar = document.createElement("div"); bar.id = "stBar2"; bar.style.cssText = "display:flex;gap:12px;overflow-x:auto;padding:8px 12px;border-bottom:1px solid var(--brd);background:var(--bar);align-items:center"; target.parentNode.insertBefore(bar, target); }
    let byUser = {}; stories.forEach((s) => { if (!byUser[s.lg]) byUser[s.lg] = []; byUser[s.lg].push(s); });
    let seenIds = JSON.parse(localStorage.getItem("tm_st_seen") || "[]");
    let me = (typeof dbU !== "undefined" && dbU[uL]) || { d: uL };
    let myAv = me.av ? '<img src="' + me.av + '" style="width:100%;height:100%;border-radius:50%;object-fit:cover">' : '<div style="width:100%;height:100%;border-radius:50%;background:#1c2c38;display:flex;align-items:center;justify-content:center;font-weight:700">' + (me.d || uL)[0].toUpperCase() + "</div>";
    let h = '<div onclick="openStoryCreator2()" style="display:flex;flex-direction:column;align-items:center;min-width:62px;cursor:pointer"><div style="width:52px;height:52px;border-radius:50%;position:relative">' + myAv + '<div style="position:absolute;right:-2px;bottom:-2px;width:20px;height:20px;border-radius:50%;background:#00e5ff;color:#0b141a;font-size:15px;font-weight:900;display:flex;align-items:center;justify-content:center;border:2px solid var(--bar)">+</div></div><span style="font-size:11px;margin-top:4px">Моя история</span></div>';
    Object.keys(byUser).forEach((lg) => {
      let list = byUser[lg], u = (typeof dbU !== "undefined" && dbU[lg]) || { d: lg }, allSeen = list.every((x) => seenIds.includes(x.id));
      let brd = allSeen ? "2px solid #555" : "2.5px solid #00e5ff";
      h += '<div onclick="openStoryViewer2(\'' + lg + '\')" style="display:flex;flex-direction:column;align-items:center;min-width:62px;cursor:pointer"><div style="width:52px;height:52px;border-radius:50%;padding:2px;border:' + brd + '"><div style="width:100%;height:100%;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#1c2c38;font-weight:700">' + (u.av && seeA(u) ? '<img src="' + u.av + '" style="width:100%;height:100%;object-fit:cover">' : (u.d || lg)[0].toUpperCase()) + '</div></div><span style="font-size:11px;margin-top:4px;max-width:62px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + (lg === uL ? "Вы" : u.d) + "</span></div>";
    });
    bar.innerHTML = h;
  }
  window.openStoryCreator2 = function () {
    ed = { img: null, color: "#00e5ff", paths: [], curPath: null, texts: [], ttl: 24 };
    let m = document.getElementById("stEdMod2");
    if (!m) { m = document.createElement("div"); m.id = "stEdMod2"; m.style.cssText = "position:fixed;inset:0;background:#000;z-index:99999;display:flex;flex-direction:column"; document.body.appendChild(m); }
    m.style.display = "flex";
    m.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;padding:12px;background:rgba(0,0,0,.7)"><button class="t" style="margin:0;padding:6px 12px" onclick="document.getElementById(\'stEdMod2\').style.display=\'none\'">✕</button><div style="display:flex;gap:8px;align-items:center"><input type="color" value="#00e5ff" onchange="ed.color=this.value" style="width:32px;height:32px;border:none;background:none;padding:0"><button class="t" style="margin:0;padding:6px 10px" onclick="stAddText2()">Aa Текст</button><button class="t" style="margin:0;padding:6px 10px" onclick="stUndo2()">↩️</button><label class="t" style="margin:0;padding:6px 10px;cursor:pointer">🖼 Фото<input type="file" accept="image/*" style="display:none" onchange="stPickImg2(this)"></label></div></div><div style="flex:1;display:flex;align-items:center;justify-content:center;overflow:hidden"><canvas id="stCvs2" width="360" height="540" style="max-width:100%;max-height:100%;border-radius:12px;touch-action:none"></canvas></div><div style="padding:10px;background:#111b21"><div style="display:flex;gap:6px;margin-bottom:8px;justify-content:center"><button class="t stTtlBtn2" data-h="5" onclick="stSetTtl2(5)" style="margin:0;padding:4px 10px;font-size:12px">⏱ 5 ч</button><button class="t stTtlBtn2" data-h="12" onclick="stSetTtl2(12)" style="margin:0;padding:4px 10px;font-size:12px">⏱ 12 ч</button><button class="t stTtlBtn2" data-h="24" onclick="stSetTtl2(24)" style="margin:0;padding:4px 10px;font-size:12px;border:1px solid #00e5ff;color:#00e5ff">⏱ 24 ч</button><button class="t stTtlBtn2" data-h="48" onclick="stSetTtl2(48)" style="margin:0;padding:4px 10px;font-size:12px">⏱ 48 ч</button></div><div class="row"><input id="stCap2" placeholder="Добавить подпись..." style="margin:0"><button style="margin:0;background:#00a884;color:#fff" onclick="publishStory2()">➤</button></div></div>';
    let c = document.getElementById("stCvs2");
    const pos = (e) => { let rc = c.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return { x: (t.clientX - rc.left) * (c.width / rc.width), y: (t.clientY - rc.top) * (c.height / rc.height) }; };
    const start = (e) => { e.preventDefault(); ed.curPath = { c: ed.color, pts: [pos(e)] }; ed.paths.push(ed.curPath); };
    const move = (e) => { if (!ed.curPath) return; e.preventDefault(); ed.curPath.pts.push(pos(e)); redraw2(); };
    c.onmousedown = start; c.onmousemove = move; window.onmouseup = () => { ed.curPath = null; };
    c.ontouchstart = start; c.ontouchmove = move; c.ontouchend = () => { ed.curPath = null; };
    redraw2();
  };
  window.stSetTtl2 = (h) => { ed.ttl = h; document.querySelectorAll(".stTtlBtn2").forEach((b) => { let act = Number(b.dataset.h) === h; b.style.border = act ? "1px solid #00e5ff" : ""; b.style.color = act ? "#00e5ff" : ""; }); };
  window.stUndo2 = () => { if (ed.texts.length) ed.texts.pop(); else ed.paths.pop(); redraw2(); };
  window.stAddText2 = () => { let t = prompt("Введите текст на фото:"); if (t) { ed.texts.push({ t: t, x: 180, y: 270, c: ed.color }); redraw2(); } };
  window.stPickImg2 = (inp) => { let f = inp.files && inp.files[0]; if (!f) return; let r = new FileReader(); r.onload = (e) => { let im = new Image(); im.onload = () => { ed.img = im; redraw2(); }; im.src = e.target.result; }; r.readAsDataURL(f); };
  function redraw2() {
    let c = document.getElementById("stCvs2"); if (!c) return;
    let ctx = c.getContext("2d"), g = ctx.createLinearGradient(0, 0, c.width, c.height);
    g.addColorStop(0, "#0f2027"); g.addColorStop(0.5, "#203a43"); g.addColorStop(1, "#2c5364");
    ctx.fillStyle = g; ctx.fillRect(0, 0, c.width, c.height);
    if (ed.img) { let r = Math.min(c.width / ed.img.width, c.height / ed.img.height), nw = ed.img.width * r, nh = ed.img.height * r; ctx.drawImage(ed.img, (c.width - nw) / 2, (c.height - nh) / 2, nw, nh); }
    ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ed.paths.forEach((p) => { if (p.pts.length < 2) return; ctx.strokeStyle = p.c; ctx.beginPath(); ctx.moveTo(p.pts[0].x, p.pts[0].y); p.pts.forEach((pt) => ctx.lineTo(pt.x, pt.y)); ctx.stroke(); });
    ctx.font = "bold 24px sans-serif"; ctx.textAlign = "center";
    ed.texts.forEach((tx) => { ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(20, tx.y - 24, c.width - 40, 34); ctx.fillStyle = tx.c; ctx.fillText(tx.t, tx.x, tx.y); });
  }
  window.publishStory2 = async function () {
    let c = document.getElementById("stCvs2"), cap = document.getElementById("stCap2").value.trim(), now = Date.now();
    let meta = { exp: now + ed.ttl * 3600000, ttl: ed.ttl, cap: cap, views: new Array() };
    document.getElementById("stEdMod2").style.display = "none";
    await sb("app_rooms", "POST", { id: "__STORIES__", tp: "chn", pub: 1, own: "sys", mem: new Array(), n: "Stories", cnt: 0, last: "", lw: "", typ: {} });
    await sb("app_messages", "POST", { id: "ST_" + now, room_id: "__STORIES__", w: uN, lg: uL, nk: eqN, t: "ST::" + JSON.stringify(meta), img: c.toDataURL("image/jpeg", 0.72), tm: ed.ttl + "ч", ru: {}, created_at: now });
    loadStories();
  };
  window.openStoryViewer2 = function (lg) { let list = stories.filter((x) => x.lg === lg); if (!list.length) return; stView = { list: list, idx: 0, timer: null }; showOne2(); };
  function showOne2() {
    clearTimeout(stView.timer);
    let s = stView.list[stView.idx]; if (!s) { closeSt2(); return; }
    let meta = parseMeta(s.t) || { cap: "", views: new Array() }, seenIds = JSON.parse(localStorage.getItem("tm_st_seen") || "[]");
    if (!seenIds.includes(s.id)) { seenIds.push(s.id); localStorage.setItem("tm_st_seen", JSON.stringify(seenIds)); renderStoriesBar(); }
    if (s.lg !== uL && !(meta.views || new Array()).includes(uL)) { meta.views = (meta.views || new Array()).concat(new Array(uL)); sb("app_messages?id=eq." + encodeURIComponent(s.id), "PATCH", { t: "ST::" + JSON.stringify(meta) }); }
    let v = document.getElementById("stViewMod2");
    if (!v) { v = document.createElement("div"); v.id = "stViewMod2"; v.style.cssText = "position:fixed;inset:0;background:#000;z-index:99999;display:flex;flex-direction:column"; document.body.appendChild(v); }
    v.style.display = "flex";
    let bars = stView.list.map((_, i) => '<div style="flex:1;height:3px;border-radius:2px;background:' + (i <= stView.idx ? "#00e5ff" : "rgba(255,255,255,.3)") + '"></div>').join("");
    let u = (typeof dbU !== "undefined" && dbU[s.lg]) || { d: s.w };
    v.innerHTML = '<div style="display:flex;gap:4px;padding:10px 10px 4px">' + bars + '</div><div style="display:flex;justify-content:space-between;align-items:center;padding:6px 12px"><div style="display:flex;align-items:center;gap:8px"><b>' + (u.d || s.w) + '</b><span class="sub">⏱ ' + s.tm + '</span></div><div style="display:flex;gap:8px">' + (s.lg === uL ? '<span class="sub" style="align-self:center">👁 ' + (meta.views || new Array()).length + '</span><button class="d" style="margin:0;padding:4px 8px" onclick="delSt2(\'' + s.id + '\')">🗑</button>' : "") + '<button class="t" style="margin:0;padding:4px 10px" onclick="closeSt2()">✕</button></div></div><div onclick="nextSt2()" style="flex:1;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden"><img src="' + s.img + '" style="max-width:100%;max-height:100%;object-fit:contain">' + (meta.cap ? '<div style="position:absolute;bottom:16px;left:12px;right:12px;background:rgba(0,0,0,.65);padding:10px;border-radius:12px;text-align:center">' + meta.cap + "</div>" : "") + "</div>" + (s.lg !== uL ? '<div class="row" style="padding:10px;background:#111b21"><input id="stRep2" placeholder="Ответить на историю..." style="margin:0"><button style="margin:0" onclick="repSt2(\'' + s.lg + '\')">➤</button></div>' : "");
    stView.timer = setTimeout(nextSt2, 5000);
  }
  window.nextSt2 = () => { stView.idx++; if (stView.idx >= stView.list.length) closeSt2(); else showOne2(); };
  window.closeSt2 = () => { clearTimeout(stView.timer); let v = document.getElementById("stViewMod2"); if (v) v.style.display = "none"; };
  window.delSt2 = async (id) => { await sb("app_messages?id=eq." + encodeURIComponent(id), "DELETE"); closeSt2(); loadStories(); };
  window.repSt2 = async (lg) => { let t = document.getElementById("stRep2").value.trim(); if (!t) return; closeSt2(); await startDM(lg); setTimeout(() => pushM({ t: "📖 Ответ на историю: " + t }, "📖 Ответ на историю: " + t), 400); };

  setInterval(function () {
    if (typeof uL === "undefined" || !uL) return;
    renderStoriesBar();
    if (typeof dbU !== "undefined") {
      Object.values(dbU).forEach((u) => {
        let isDel = !!u.del_reason, isFrz = !isDel && u.ban && (u.ban_until === 0 || u.ban_until > Date.now());
        if (isDel) { u._origD = u._origD || u.d; u.d = "👻 Удалённый аккаунт"; }
        else if (isFrz) { u._origD = u._origD || u.d; u.d = "❄️ Аккаунт заморожен"; }
        else if (u._origD) { u.d = u._origD; delete u._origD; }
      });
      document.querySelectorAll("#cList .chat, #cList .item").forEach((el) => {
        let txt = el.innerText || "", av = el.querySelector(".av"); if (!av) return;
        if (txt.includes("👻 Удалённый аккаунт") && av.dataset.st !== "del") { av.dataset.st = "del"; av.innerHTML = GHOST_AV; }
        else if (txt.includes("❄️ Аккаунт заморожен") && av.dataset.st !== "frz") { av.dataset.st = "frz"; av.innerHTML = FRZ_AV; }
      });
    }
    if (typeof cur !== "undefined" && cur && cur.tp === "dm" && typeof dbU !== "undefined") {
      let otherLg = (cur.mem || new Array()).find((x) => x !== uL), u = otherLg ? dbU[otherLg] : null;
      let inBar = document.getElementById("inBar"), delBar = document.getElementById("cDelBar");
      if (u && u.del_reason) {
        if (inBar) inBar.style.display = "none";
        if (!delBar && inBar) { delBar = document.createElement("div"); delBar.id = "cDelBar"; delBar.style.cssText = "padding:12px;background:var(--bar);border-top:1px solid var(--brd)"; delBar.innerHTML = '<button class="d" style="width:100%;margin:0" onclick="askDelChat()">🗑 Удалить чат</button>'; inBar.parentNode.insertBefore(delBar, inBar); }
        if (delBar) delBar.style.display = "block";
      } else { if (delBar) delBar.style.display = "none"; if (inBar) inBar.style.display = "flex"; }
    }
    let sBtn = document.querySelector("#inBar button:last-child"), left = getSlowLeft2();
    if (sBtn) {
      let badge = document.getElementById("slowBadge2");
      if (left > 0) { if (!badge) { badge = document.createElement("span"); badge.id = "slowBadge2"; badge.style.cssText = "font-size:11px;font-weight:700;color:#00e5ff;background:rgba(0,0,0,.45);padding:3px 7px;border-radius:10px;margin-right:4px"; sBtn.parentNode.insertBefore(badge, sBtn); } badge.innerText = "⏱ " + left + "с"; sBtn.style.opacity = "0.45"; }
      else { if (badge) badge.remove(); sBtn.style.opacity = "1"; }
    }
    document.querySelectorAll("#mList > div > div").forEach((b) => {
      if (b.dataset.stk2) return;
      let txt = (b.innerText || "").trim();
      for (let k in STK2) { if (txt.startsWith("[Стикер] " + k)) { b.dataset.stk2 = "1"; let tm = b.querySelector(".tm, span:last-child"), tmH = tm ? tm.outerHTML : ""; b.style.cssText = "background:transparent!important;box-shadow:none!important;border:none!important;padding:2px!important"; b.innerHTML = '<div style="display:inline-flex;flex-direction:column;align-items:center">' + STK2[k] + '<div style="background:rgba(0,0,0,.5);padding:2px 8px;border-radius:10px;margin-top:2px">' + tmH + "</div></div>"; } }
    });
  }, 400);
})();
setInterval(function(){
  if(typeof uL==="undefined"||!uL)return;
  if(!window._stFixTp&&typeof sb==="function"){window._stFixTp=1;sb("app_rooms?id=eq.__STORIES__","PATCH",{tp:"sys",pub:0});}
  document.querySelectorAll("#cList .chat, #cList .item").forEach(el=>{if((el.innerText||"").startsWith("Stories\n"))el.style.display="none";});
  let oldBar=document.getElementById("stBar2");if(oldBar)oldBar.remove();

  // Находим шапку где написано "Тау мессенджер"
  let titleEl=Array.from(document.querySelectorAll("#app b, #app h1, #app h2, #app .title, #app div")).find(el=>el.children.length===0&&el.innerText.trim()==="Тау мессенджер");
  if(!titleEl)return;
  let hdr=titleEl.parentNode;

  // 1. Компактные кружки прямо возле надписи "Тау мессенджер" (как в Telegram)
  let mini=document.getElementById("stMiniHdr");
  if(!mini){
    mini=document.createElement("div");mini.id="stMiniHdr";
    mini.style.cssText="display:inline-flex;align-items:center;margin-left:8px;cursor:pointer;vertical-align:middle";
    mini.onclick=function(){
      let exp=document.getElementById("stExpDrawer");
      if(exp)exp.style.display=exp.style.display==="none"?"flex":"none";
    };
    titleEl.parentNode.insertBefore(mini,titleEl.nextSibling);
  }
  let me=(typeof dbU!=="undefined"&&dbU[uL])||{d:uL};
  let mImg=me.av?'<img src="'+me.av+'" style="width:100%;height:100%;border-radius:50%;object-fit:cover">':'<span style="font-size:11px;font-weight:700">'+(me.d||uL)[0].toUpperCase()+'</span>';
  mini.innerHTML='<div style="width:26px;height:26px;border-radius:50%;border:2px solid #00e5ff;background:#1c2c38;display:flex;align-items:center;justify-content:center;position:relative;overflow:visible">'+mImg+'<span style="position:absolute;right:-3px;bottom:-3px;width:13px;height:13px;border-radius:50%;background:#00e5ff;color:#000;font-size:10px;font-weight:900;display:flex;align-items:center;justify-content:center">+</span></div>';

  // 2. Выдвижная панель историй прямо под шапкой (раскрывается по нажатию на кружок возле названия или свайпом вниз)
  let drawer=document.getElementById("stExpDrawer");
  if(!drawer){
    drawer=document.createElement("div");drawer.id="stExpDrawer";
    drawer.style.cssText="display:none;gap:12px;overflow-x:auto;padding:10px 12px;background:var(--bar);border-bottom:1px solid var(--brd);align-items:center;transition:all .2s";
    hdr.parentNode.insertBefore(drawer,hdr.nextSibling);
  }
  let myBig=me.av?'<img src="'+me.av+'" style="width:100%;height:100%;border-radius:50%;object-fit:cover">':'<div style="width:100%;height:100%;border-radius:50%;background:#1c2c38;display:flex;align-items:center;justify-content:center;font-weight:700">'+(me.d||uL)[0].toUpperCase()+'</div>';
  drawer.innerHTML='<div onclick="openStoryCreator2()" style="display:flex;flex-direction:column;align-items:center;min-width:62px;cursor:pointer"><div style="width:52px;height:52px;border-radius:50%;position:relative">'+myBig+'<div style="position:absolute;right:-2px;bottom:-2px;width:20px;height:20px;border-radius:50%;background:#00e5ff;color:#0b141a;font-size:15px;font-weight:900;display:flex;align-items:center;justify-content:center;border:2px solid var(--bar)">+</div></div><span style="font-size:11px;margin-top:4px">Моя история</span></div>';
},500);
window.openUserProf=function(lg){
  let u=dbU[lg];if(!u)return;
  let isDel=!!u.del_reason,isFrz=!isDel&&u.ban&&(u.ban_until===0||u.ban_until>Date.now());
  let med=msgs.filter(x=>x.img).length,lnk=msgs.filter(x=>(x.t||"").includes("http")).length;
  let avHtml=isDel?'<div style="width:100%;height:100%;background:#263238;display:flex;align-items:center;justify-content:center;font-size:28px">👻</div>':isFrz?'<div style="width:100%;height:100%;background:#0d47a1;display:flex;align-items:center;justify-content:center;font-size:28px">❄️</div>':avH(u.d,seeA(u)?u.av:"",u.nk,0);
  let nameHtml=isDel?"👻 Удалённый аккаунт":isFrz?"❄️ Аккаунт заморожен":nkH(u.d,u.nk,dev(u.l));
  let h='<div style="text-align:center"><div style="width:68px;height:68px;margin:0 auto;border-radius:50%;overflow:hidden">'+avHtml+'</div><h3 style="margin-top:8px">'+nameHtml+'</h3><div class="sub">@'+String(u.l)+' • #'+(u.sid||"0000")+'</div><p style="margin:8px 0;font-size:13px">'+(u.bio||"Нет описания")+'</p></div>';
  h+='<div class="item"><span>🖼 Медиа, ссылки и документы</span><b>'+(med+lnk)+'</b></div>';
  h+='<div class="item" onclick="setTtl()"><span>⏱ Исчезающие сообщения</span><b>'+(cur?.ttl?Math.round(cur.ttl/36e5)+" ч":"Выкл")+'</b></div>';
  if(lg!==uL){
    let isF=(typeof frList!=="undefined"?frList:[]).includes(lg),isB=(typeof blList!=="undefined"?blList:[]).includes(lg);
    if(!isDel)h+='<button style="width:100%;margin-top:8px;background:#00a884;color:#fff" onclick="closeM(\'infoMod\');startDM(\''+lg+'\')">💬 Написать сообщение</button>';
    h+='<div class="row" style="margin-top:6px"><button class="t" style="flex:1;margin:0" onclick="togFr(\''+lg+'\');setTimeout(()=>openUserProf(\''+lg+'\'),250)">'+(isF?'➖ Из контактов':'➕ В контакты')+'</button><button class="d" style="flex:1;margin:0" onclick="togBl(\''+lg+'\');setTimeout(()=>openUserProf(\''+lg+'\'),250)">'+(isB?'✅ Разблокировать':'🚫 Заблокировать')+'</button></div>';
    if(isDel)h+='<button class="d" style="width:100%;margin-top:6px" onclick="closeM(\'infoMod\');askDelChat()">🗑 Удалить чат</button>';
  }
  h+='<button class="t" style="width:100%;margin-top:6px" onclick="closeM(\'infoMod\')">Закрыть</button>';
  $("infoBody").innerHTML=h;openM("infoMod");
};

const STK_FINAL={
  "🐺 Волк Tay":'<div style="width:112px;height:112px;border-radius:24px;background:linear-gradient(135deg,#00e5ff,#0066ff);display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(0,229,255,.35)"><span style="font-size:56px">🐺</span><span style="font-size:11px;font-weight:900;color:#0b141a;background:#fff;padding:1px 8px;border-radius:8px;margin-top:2px">TAY TEAM</span></div>',
  "🔥 Огонь":'<div style="width:112px;height:112px;border-radius:24px;background:linear-gradient(135deg,#ff6d00,#d50000);display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(255,109,0,.35)"><span style="font-size:56px">🔥</span><span style="font-size:11px;font-weight:900;color:#fff;background:rgba(0,0,0,.4);padding:1px 8px;border-radius:8px;margin-top:2px">ОГОНЬ!</span></div>',
  "👑 Король":'<div style="width:112px;height:112px;border-radius:24px;background:linear-gradient(135deg,#ffd700,#ff8f00);display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(255,215,0,.35)"><span style="font-size:56px">👑</span><span style="font-size:11px;font-weight:900;color:#111;background:#fff;padding:1px 8px;border-radius:8px;margin-top:2px">КОРОЛЬ</span></div>',
  "💎 Алмаз":'<div style="width:112px;height:112px;border-radius:24px;background:linear-gradient(135deg,#00e5ff,#2979ff);display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(0,229,255,.35)"><span style="font-size:56px">💎</span><span style="font-size:11px;font-weight:900;color:#fff;background:rgba(0,0,0,.4);padding:1px 8px;border-radius:8px;margin-top:2px">ТОПЧИК</span></div>',
  "🚀 В космос":'<div style="width:112px;height:112px;border-radius:24px;background:linear-gradient(135deg,#7c4dff,#304ffe);display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(124,77,255,.35)"><span style="font-size:56px">🚀</span><span style="font-size:11px;font-weight:900;color:#fff;background:rgba(0,0,0,.4);padding:1px 8px;border-radius:8px;margin-top:2px">В КОСМОС</span></div>',
  "❄️ Снежок":'<div style="width:112px;height:112px;border-radius:24px;background:linear-gradient(135deg,#81d4fa,#0288d1);display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(129,212,250,.35)"><span style="font-size:56px">❄️</span><span style="font-size:11px;font-weight:900;color:#081b29;background:#fff;padding:1px 8px;border-radius:8px;margin-top:2px">ЗИМА 2026</span></div>'
};

setInterval(function(){
  document.querySelectorAll("#mList .bub, #mList > div > div").forEach(function(b){
    if(b.dataset.stkf||b.children.length>3)return;
    let txt=(b.innerText||"").trim();
    for(let k in STK_FINAL){
      if(txt.startsWith("[Стикер] "+k)){
        b.dataset.stkf="1";
        let tm=b.querySelector(".tm, span:last-child"),tmH=tm?tm.outerHTML:"";
        b.style.cssText="background:transparent!important;box-shadow:none!important;border:none!important;padding:2px!important";
        b.innerHTML='<div style="display:inline-flex;flex-direction:column;align-items:center">'+STK_FINAL[k]+'<div style="background:rgba(0,0,0,.55);padding:2px 8px;border-radius:10px;margin-top:4px">'+tmH+'</div></div>';
      }
    }
  });
},350);
