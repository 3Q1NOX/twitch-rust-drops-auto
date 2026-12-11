(() => {
  "use strict";
  const GAME = "Rust";
  const CLIENT_ID = "kimne78kx3ncx6brgo4mv6wki5h1ko";
  const INVENTORY_HASH = "d86775d0ef16a63a33ad52e80eaff963b2d5b72fada7c991504a57496e1d8e4b";
  const CLAIM_HASH = "a455deea71bdc9015b78eb49f4acfbce8baa7ccbedd28e549bb025bd0f751930";
  const DASHBOARD_HASH = "69750554e0a81492f2d343558f84bdf3e324767650a2dbb6e79a3c629b4548cf";
  const DETAILS_HASH = "039277bf98f3130929262cc7c6efd9c141ca3749cb6dca442fc8ead9a53f77c1";
  const AVAILABLE_HASH = "e589e213f16d9b17c6f0a8ccd18bdd6a8a6b78bc9db67a75efd43793884ff4e5";
  const DIRECTORY_HASH = "76cb069d835b8a02914c08dc42c421d0dafda8af5b113a3f19141824b901402f";
  const DROPS_TAG = "c2542d6d-cd10-4532-919b-3d19f30a768b";

  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem("rdo:" + k)) ?? d; } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem("rdo:" + k, JSON.stringify(v)); } catch {} },
  };

  const url = (f) => chrome.runtime.getURL(f);
  new FontFace("rdoFont", `url(${url("font.ttf")})`).load().then((f) => document.fonts.add(f)).catch(() => {});
  const host = document.createElement("div");
  const root = host.attachShadow({ mode: "closed" });
  root.innerHTML = `
  <style>
    *{box-sizing:border-box}
    .box{position:fixed;z-index:2147483647;width:600px;height:560px;display:flex;color:#fff;overflow:hidden;
      font:20px/1.2 rdoFont,"Arial Narrow",sans-serif;background:#111 url("${url("bg.png")}") center/cover;box-shadow:0 10px 30px #000b}
    #main,#side{background:#0006}
    #main{width:440px;padding:12px 18px;overflow:auto;scrollbar-width:none}
    #side{width:152px;margin-left:auto;padding:8px 7px;text-align:center}
    header{display:flex;justify-content:space-between;align-items:center;cursor:move;user-select:none}
    h1{margin:0;font-size:28px;font-weight:400;color:#bffcff}
    #status{font-size:17px;padding:3px 10px;border:1px solid #00f6ff59;border-radius:99px;color:#bffcff}
    button{font:inherit;color:#b1b1b1;background:#00f6ff38;border:0;cursor:pointer;width:100%;height:30px;margin-top:4px}
    button:hover{background:#00888d;color:#fff}
    button.on{background:#00d4db;color:#000}
    button:focus-visible,input:focus-visible+i{outline:2px solid #fff}
    .sw{position:relative;display:inline-block;width:70px;height:32px;margin:4px 0}
    .sw input{opacity:0;position:absolute;inset:0;width:100%;height:100%;margin:0;z-index:1;cursor:pointer}
    .sw i{position:absolute;inset:0;background:#ccc}
    .sw i::after{content:"";position:absolute;left:4px;top:4px;width:30px;height:24px;background:#000;transition:left .2s}
    .sw input:checked+i{background:#00afb5}
    .sw input:checked+i::after{left:36px}
    .game{background:#7575757e;height:30px;line-height:32px;margin:2px 0 8px}
    .page{display:none}.page.on{display:block}
    .big{text-align:center;margin-top:18px}
    .big img{width:140px;height:140px;object-fit:contain;border-radius:8px;box-shadow:0 0 54px 6px #c000ff6b}
    .name{color:#aaa;font-size:24px;margin:16px 0 8px}
    .bar{height:14px;background:#4d4d4d;border-radius:8px;overflow:hidden}
    .bar i{display:block;height:100%;background:#00afb5}
    .row{display:flex;gap:10px;align-items:center;background:#0006;padding:8px;margin-top:8px}
    .row img{width:48px;height:48px;object-fit:contain}
    .row div{flex:1;min-width:0}
    .row small{font-size:15px;color:#aaa}
    .row .bar{margin-top:6px;height:8px}
    .row.prio{outline:1px solid #00f6ff;background:#00f6ff22}
    .row .prio-btn{width:auto;height:26px;margin:0;padding:0 10px;font-size:14px;flex-shrink:0}
    .row .prio-btn.on{background:#00d4db;color:#000}
    #liveHead{margin:14px 0 4px;font-size:18px;color:#bffcff}
    .live-row{display:flex;gap:10px;align-items:center;background:#001a1c;padding:8px;margin-top:6px;cursor:pointer;border:1px solid #00f6ff33}
    .live-row:hover{background:#003338;border-color:#00f6ff}
    .live-row img{width:56px;height:32px;object-fit:cover;border-radius:3px;background:#222}
    .live-row .meta{flex:1;min-width:0}
    .live-row .meta b{display:block;font-weight:400;color:#fff}
    .live-row .meta span{font-size:14px;color:#9ad}
    .live-row .viewers{font-size:14px;color:#00f6ff;white-space:nowrap}
    .row .live-match{display:block;margin-top:4px;font-size:14px;color:#7dffb3}
    .row .live-match.off{color:#666}
    .row .live-match a{color:#7dffb3;text-decoration:none}
    .row .live-match a:hover{text-decoration:underline}
    #liveHead{display:none}
    #liveList{display:none}
    label.set{display:flex;justify-content:space-between;background:#0006;padding:12px;margin-top:10px;font-size:22px}
    p{margin:10px 0 0;text-align:center;color:#ddd}
    a{color:#00f6ff}
    #fab{display:none;position:fixed;right:16px;bottom:16px;width:auto;padding:0 14px;z-index:2147483647;background:#00afb5;color:#000}
  </style>
  <div class="box">
    <div id="main">
      <header><h1>Rust Drops</h1><span id="status">Başlıyor</span></header>
      <section class="page on" id="home">
        <div class="big" id="current"></div>
        <p id="msg" role="status">Yükleniyor…</p>
        <p id="note"></p>
        <p id="prioHint" style="font-size:15px;color:#aaa;margin:6px 0 0">Öncelik: birden fazla seçilebilir. Yayın arama sırayla önceliklere bakar.</p>
        <div id="list"></div>
        <div id="liveHead" hidden>Canlı drop yayınları</div>
        <div id="liveList" hidden></div>
        <p><a href="/drops/campaigns">Drop kampanyaları</a> · <a href="/drops/inventory">Envanter</a></p>
      </section>
      <section class="page" id="settings">
        <label class="set">Sekmeyi aktif tut <input type="checkbox" id="keepAlive"></label>
        <label class="set">Yayının sesini kapat <input type="checkbox" id="mute"></label>
        <label class="set">İlerleme durursa yayın değiştir <input type="checkbox" id="stall"></label>
        <label class="set">Tamamlananı otomatik al <input type="checkbox" id="autoClaim"></label>
        <label class="set">Reklamları engelle (deneysel) <input type="checkbox" id="adBlock"></label>
        <p>Alt+R paneli gizler veya gösterir.</p>
      </section>
      <section class="page" id="stats">
        <div class="row"><div>Bu eklentiyle alınan drop</div><b id="claimed">0</b></div>
        <div class="row"><div>Kullanmaya başlama</div><b id="since"></b></div>
      </section>
    </div>
    <div id="side">
      <span class="sw"><input type="checkbox" id="run" aria-label="Otomatik izleme"><i></i></span>
      <div class="game">Rust</div>
      <button class="on" data-page="home">Ana sayfa</button>
      <button data-page="settings">Ayarlar</button>
      <button data-page="stats">İstatistik</button>
      <button id="next">Sonraki yayın</button>
      <button id="min">Küçült</button>
    </div>
  </div>
  <button id="fab">Rust Drops</button>`;
  document.documentElement.append(host);

  const $ = (s) => root.querySelector(s);
  const box = $(".box");

  const place = ({ x, y }) => {
    box.style.left = Math.max(0, Math.min(x, innerWidth - 600)) + "px";
    box.style.top = Math.max(0, Math.min(y, innerHeight - 560)) + "px";
  };
  place(store.get("pos", { x: innerWidth - 620, y: 70 }));
  addEventListener("resize", () => place({ x: parseInt(box.style.left), y: parseInt(box.style.top) }));
  $("header").addEventListener("pointerdown", (e) => {
    const dx = e.clientX - box.offsetLeft, dy = e.clientY - box.offsetTop;
    const move = (m) => place({ x: m.clientX - dx, y: m.clientY - dy });
    addEventListener("pointermove", move);
    addEventListener("pointerup", () => {
      removeEventListener("pointermove", move);
      store.set("pos", { x: box.offsetLeft, y: box.offsetTop });
    }, { once: true });
  });

  const minimise = (on) => {
    store.set("min", on);
    box.style.display = on ? "none" : "flex";
    $("#fab").style.display = on ? "block" : "none";
  };
  minimise(store.get("min", false));
  $("#min").onclick = () => minimise(true);
  $("#fab").onclick = () => minimise(false);
  addEventListener("keydown", (e) => { if (e.altKey && e.code === "KeyR") host.hidden = !host.hidden; });
  root.querySelectorAll("[data-page]").forEach((btn) => (btn.onclick = () => {
    root.querySelectorAll("[data-page]").forEach((b) => b.classList.toggle("on", b === btn));
    root.querySelectorAll(".page").forEach((p) => p.classList.toggle("on", p.id === btn.dataset.page));
  }));

  async function gql(body) {
    const token = document.cookie.match(/(?:^| )auth-token=([^;]+)/)?.[1];
    if (!token) throw new Error("Önce Twitch'e giriş yap.");
    const res = await fetch("https://gql.twitch.tv/gql", {
      method: "POST",
      headers: { "Client-Id": CLIENT_ID, Authorization: "OAuth " + token },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (!res.ok || json.errors || !json.data) throw new Error("Twitch isteği reddetti: " + (json.errors?.[0]?.message ?? res.status));
    return json.data;
  }

  const persisted = (operationName, sha256Hash, variables) => ({
    operationName, variables, extensions: { persistedQuery: { version: 1, sha256Hash } },
  });

  // Only one tab drives, so other Twitch tabs are left alone.
  let tabId = sessionStorage.getItem("rdo:tab");
  if (!tabId) sessionStorage.setItem("rdo:tab", (tabId = String(Math.random())));
  const claimOwner = (force) => {
    const o = store.get("owner", null);
    if (!force && o && o.id !== tabId && Date.now() - o.at < 150000) return false;
    store.set("owner", { id: tabId, at: Date.now() });
    return true;
  };

  const el = (tag, props = {}, ...kids) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids);
    return node;
  };
  const info = (d) => {
    const need = d.requiredMinutesWatched;
    const have = d.self?.isClaimed ? need : Math.min(need, d.self?.currentMinutesWatched ?? 0);
    const b = d.benefitEdges?.[0]?.benefit;
    return { need, have, pct: Math.floor((have / need) * 100), name: b?.name ?? d.name, img: b?.imageAssetURL ?? "" };
  };
  // %100 olan drop, henüz alınmamış olsa da bitmiş sayılır; sıradakine geçilir.
  const finished = (d) => !!d.self?.isClaimed || info(d).have >= info(d).need;
  const bar = (pct) => {
    const fill = el("i");
    fill.style.width = pct + "%";
    return el("div", { className: "bar" }, fill);
  };
  const label = (d, i) => (d.self?.isClaimed ? "Alındı" : `${i.have}/${i.need} dk (%${i.pct})`);

  // Multi-priority: ordered list of drop ids (localStorage rdo:prios)
  const priorityIds = () => {
    const v = store.get("prios", null);
    if (Array.isArray(v)) return v;
    // migrate single prio
    const one = store.get("prio", null);
    return one ? [one] : [];
  };
  const setPriorityIds = (ids) => store.set("prios", ids);
  const togglePriority = (id) => {
    const cur = priorityIds();
    const i = cur.indexOf(id);
    if (i >= 0) cur.splice(i, 1);
    else cur.push(id);
    setPriorityIds(cur);
  };
  const isPrio = (id) => priorityIds().includes(id);
  const priorityId = () => priorityIds()[0] ?? null; // first = highest for stream pick

  // Full campaign list: saved definitions, merged with progress from the inventory.
  const gameOf = (c) => c.game?.displayName ?? c.game?.name;
  const catalog = () => store.get("catalog", {});
  function remember(c) {
    if (!c?.id || !c.timeBasedDrops?.length) return;
    const all = catalog(), old = all[c.id] ?? {};
    all[c.id] = {
      name: c.name ?? old.name ?? "Rust",
      startAt: c.startAt ?? old.startAt,
      endAt: c.endAt ?? old.endAt,
      channels: c.allow?.channels?.map((x) => x.name) ?? old.channels ?? [],
      drops: c.timeBasedDrops.filter((d) => d.requiredMinutesWatched > 0)
        .map(({ id, name, requiredMinutesWatched, benefitEdges }) => ({ id, name, requiredMinutesWatched, benefitEdges })),
    };
    store.set("catalog", all);
  }
  addEventListener("message", (e) => {
    if (e.source === window && e.data?.rdoCampaign) remember(e.data.rdoCampaign);
  });

  // Full interval once every known campaign is accounted for; short retry while
  // the dashboard hasn't surfaced a newly-started campaign yet (that lag is
  // what shows up as "added to the list late").
  const CATALOG_FULL_MS = 900000;
  const CATALOG_RETRY_MS = 120000;
  let complete = false, loadedAt = 0;
  async function loadCatalog() {
    const wait = complete ? CATALOG_FULL_MS : CATALOG_RETRY_MS;
    if (Date.now() - loadedAt < wait) return;
    loadedAt = Date.now();
    try {
      const dash = await gql(persisted("ViewerDropsDashboard", DASHBOARD_HASH, { fetchRewardCampaigns: true }));
      const rust = (dash.currentUser?.dropCampaigns ?? []).filter((c) => gameOf(c) === GAME && c.status === "ACTIVE");
      if (!Array.isArray(dash.currentUser?.dropCampaigns)) return;
      for (const c of rust) {
        const detail = await gql(persisted("DropCampaignDetails", DETAILS_HASH, { dropID: c.id, channelLogin: dash.currentUser.id }));
        const full = detail.user?.dropCampaign;
        if (full) remember({ ...full, startAt: full.startAt ?? c.startAt, endAt: full.endAt ?? c.endAt });
      }
      complete = rust.every((c) => catalog()[c.id]);
    } catch {
      complete = false; // Twitch may refuse the full list; the channel list and page capture still fill it.
    }
  }

  // Biten kampanya "InProgress" listesinden düşer; alındığı bilgisi gameEventDrops'ta kalır.
  let awarded = new Map(); // benefit id -> son verilme zamanı (ms)
  const wasAwarded = (d, startAt) => {
    const ids = (d.benefitEdges ?? []).map((e) => e.benefit?.id).filter(Boolean);
    const since = Date.parse(startAt) || Date.now() - 21 * 864e5;
    return ids.length > 0 && ids.every((id) => (awarded.get(id) ?? 0) >= since);
  };

  function merge(live) {
    const progress = new Map(live.map((d) => [d.id, d]));
    const done = new Set(store.get("done", []));
    const fp = store.get("fp", null)?.data;
    const out = [], seen = new Set();
    const add = (d, startAt) => {
      seen.add(d.id);
      const mine = progress.get(d.id)?.self;
      const claimed = mine?.isClaimed || done.has(d.id) || wasAwarded(d, startAt);
      if (claimed) done.add(d.id);
      const row = { ...d, self: claimed ? { ...mine, isClaimed: true } : mine };
      if (fp) row.channels = rdoChannelsFor(row, fp);
      out.push(row);
    };
    for (const c of Object.values(catalog())) {
      if (c.endAt && Date.parse(c.endAt) < Date.now()) continue;
      for (const d of c.drops) if (!seen.has(d.id)) add({ ...d, campaign: c.name, channels: c.channels }, c.startAt);
    }
    for (const d of live) if (!seen.has(d.id)) add(d, d.startAt);
    store.set("done", [...done]);
    return out;
  }

  const FP_MS = 600000;
  async function loadFacepunch() {
    const cached = store.get("fp", null);
    if (cached && Date.now() - cached.at < FP_MS) return;
    try {
      const r = await chrome.runtime.sendMessage({ type: "rdo:facepunch" });
      if (!r?.ok) return;
      const data = rdoParseFacepunch(new DOMParser().parseFromString(r.html, "text/html"));
      if (data.teams.length) store.set("fp", { at: Date.now(), data }); // boş sonuç eski listeyi ezmesin
    } catch {} // eski önbellek kalır
  }

  function render(drops) {
    const prios = priorityIds();
    const visible = drops.filter((d) => !d.self?.isClaimed);
    const ordered = [...visible].sort((a, b) => {
      const ai = prios.indexOf(a.id), bi = prios.indexOf(b.id);
      const ap = ai >= 0, bp = bi >= 0;
      if (ap && bp) return ai - bi;
      if (ap) return -1;
      if (bp) return 1;
      return info(b).pct - info(a).pct;
    });

    // liveCache from fetchDropStreams — login -> node
    const liveByLogin = new Map();
    for (const n of (typeof liveCache !== "undefined" ? liveCache : [])) {
      const login = (n.broadcaster?.login || "").toLowerCase();
      if (login) liveByLogin.set(login, n);
    }
    const here = (currentLogin() || "").toLowerCase();

    const liveForDrop = (d) => {
      const chans = (d.channels || []).map((x) => String(x).toLowerCase());
      if (!chans.length) {
        // unrestricted: any live drops stream counts; prefer highest viewers
        return [...liveByLogin.values()].filter((n) => n.general).sort((a, b) => (b.viewersCount ?? 0) - (a.viewersCount ?? 0))[0];
      }
      let best = null;
      for (const c of chans) {
        const n = liveByLogin.get(c);
        if (!n) continue;
        if (!best || (n.viewersCount ?? 0) > (best.viewersCount ?? 0)) best = n;
      }
      return best;
    };

    $("#list").replaceChildren(...ordered.map((d) => {
      const i = info(d);
      const live = liveForDrop(d);
      const liveLogin = live?.broadcaster?.login || "";
      const liveDisp = live?.broadcaster?.displayName || liveLogin;
      const viewers = live?.viewersCount ?? 0;

      const titleLine = live
        ? `${i.name} · ${liveDisp}${liveLogin.toLowerCase() === here ? " (şu an)" : ""}`
        : i.name;
      const body = el("div", {});
      body.append(document.createTextNode(`${titleLine} · ${label(d, i)}`));
      if (live) {
        const lm = el("small", { className: "live-match" });
        const a = el("a", { href: "/" + liveLogin.toLowerCase(), textContent: liveDisp });
        a.onclick = (e) => { e.preventDefault(); location.assign("/" + liveLogin.toLowerCase()); };
        lm.append(document.createTextNode("Canlı: "), a, document.createTextNode(` · ${viewers} izleyici`));
        body.append(el("br"), lm);
      } else {
        body.append(el("br"), el("small", { className: "live-match off", textContent: "Canlı yayın yok" }));
      }
      if (d.channels?.length) {
        const who = el("small", {}, "Kanallar: ");
        [...d.channels].sort((a, b) => liveByLogin.has(String(b).toLowerCase()) - liveByLogin.has(String(a).toLowerCase())).forEach((name) => who.append(el("a", { href: "/" + name.toLowerCase(), textContent: (liveByLogin.has(String(name).toLowerCase()) ? "● " : "") + name + " " })));
        body.append(el("br"), who);
      } else if (d.campaign) body.append(el("br"), el("small", { textContent: d.campaign }));
      body.append(bar(i.pct));

      const on = isPrio(d.id);
      const btn = el("button", {
        className: "prio-btn" + (on ? " on" : ""),
        textContent: on ? `Öncelik ${prios.indexOf(d.id) + 1}` : "Öncelik",
        title: "Öncelik listesine ekle / çıkar (birden fazla seçilebilir)",
      });
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        togglePriority(d.id);
        render(drops);
        updatePrioHint(drops);
      };

      const row = el("div", { className: "row" + (on ? " prio" : "") }, el("img", { src: i.img, alt: "" }), body, btn);
      if (live) {
        row.style.cursor = "pointer";
        row.addEventListener("click", (e) => {
          if (e.target.closest("button, a")) return;
          location.assign("/" + liveLogin.toLowerCase());
        });
      }
      return row;
    }));

    // Current: first priority still open, else best progress among open
    const open = drops.filter((d) => !finished(d));
    let next = null;
    for (const id of prios) {
      const d = open.find((x) => x.id === id);
      if (d) { next = d; break; }
    }
    if (!next) next = open.sort((a, b) => info(b).pct - info(a).pct)[0];
    if (!next) {
      $("#current").replaceChildren();
    } else {
      const i = info(next);
      const live = liveForDrop(next);
      const badge = isPrio(next.id) ? " · ÖNCELİK" : "";
      const liveBit = live ? ` · ${live.broadcaster?.displayName || live.broadcaster?.login}` : "";
      $("#current").replaceChildren(
        el("img", { src: i.img, alt: "" }),
        el("div", { className: "name", textContent: i.name + badge + liveBit }),
        bar(i.pct),
        el("p", { textContent: label(next, i) })
      );
    }
    // Drop claimed priorities
    const still = priorityIds().filter((id) => drops.some((d) => d.id === id && !d.self?.isClaimed));
    if (still.length !== priorityIds().length) setPriorityIds(still);
    updatePrioHint(drops);
  }

  function updatePrioHint(drops) {
    const hint = $("#prioHint");
    if (!hint) return;
    const ids = priorityIds();
    if (!ids.length) {
      hint.textContent = "Öncelik: birden fazla seçilebilir. Yayın arama sırayla önceliklere bakar.";
      return;
    }
    const names = ids.map((id) => {
      const d = drops.find((x) => x.id === id);
      return d ? info(d).name : id.slice(0, 6);
    });
    hint.textContent = `Öncelik sırası: ${names.join(" → ")} — yayın arama bu sırayla kanal arar.`;
  }

let drops = [], claimError = null;
  async function refresh() {
    const data = await gql(persisted("Inventory", INVENTORY_HASH));
    drops = (data.currentUser?.inventory?.dropCampaignsInProgress ?? [])
      .filter((c) => (c.game?.displayName ?? c.game?.name) === GAME && c.status === "ACTIVE")
      .flatMap((c) => (c.timeBasedDrops ?? []).map((d) => ({ ...d, startAt: c.startAt })))
      .filter((d) => d.requiredMinutesWatched > 0);
    awarded = new Map((data.currentUser?.inventory?.gameEventDrops ?? []).map((g) => [g.id, Date.parse(g.lastAwardedAt)]));
    claimError = null;
    if (store.get("autoClaim", true)) {
      for (const d of drops) {
        const i = info(d);
        // claimable when minutes full and Twitch gave an instance id (or progress says ready)
        const instanceId = d.self?.dropInstanceID;
        const ready = !d.self?.isClaimed && i.have >= i.need && (instanceId || d.self?.isClaimable);
        if (!ready) continue;
        if (!instanceId) {
          claimError = `"${i.name}" claim id yok — envanter sayfasını bir kez aç.`;
          continue;
        }
        try {
          const r = await gql(persisted("DropsPage_ClaimDropRewards", CLAIM_HASH, { input: { dropInstanceID: instanceId } }));
          const status = r?.claimDropRewards?.status ?? (r?.claimDropRewards ? "ELIGIBLE_FOR_ALL" : null);
          // Twitch returns status on success; null/false = rejected
          if (status === "ELIGIBLE_FOR_ALL" || status === "DROP_INSTANCE_ALREADY_CLAIMED" || r?.claimDropRewards === true) {
            d.self.isClaimed = true;
            store.set("claimed", store.get("claimed", 0) + 1);
            claimError = null;
          } else {
            claimError = `"${i.name}" alınamadı: ${status ?? "sunucu onaylamadı"}`;
          }
        } catch (e) {
          claimError = `"${i.name}" alınamadı: ${e.message}`;
        }
      }
    }
    // Inventory page DOM fallback: click every visible Claim button (Turkish + English)
    if (store.get("autoClaim", true) && /\/drops\/inventory/.test(location.pathname)) {
      claimInventoryButtons();
    }
    await Promise.all([loadCatalog(), loadFacepunch()]);
    drops = merge(drops);
    render(drops);
    $("#note").textContent = claimError ?? (complete ? `${drops.length} Rust drop'u` : `${drops.length} drop. Liste eksikse Drop kampanyaları sayfasında Rust kampanyalarını aç.`);
    $("#claimed").textContent = store.get("claimed", 0);
    refreshLive(false).catch(() => {});
  }

  const skipped = () => Object.fromEntries(Object.entries(store.get("skip", {})).filter(([, until]) => until > Date.now()));
  const currentLogin = () => {
    const m = location.pathname.match(/^\/([a-z0-9_]{3,25})\/?$/i)?.[1]?.toLowerCase();
    return m && !["directory", "drops", "settings", "wallet", "subscriptions", "messages", "search"].includes(m) ? m : null;
  };

  async function fetchDirectory() {
    const data = await gql(persisted("DirectoryPage_Game", DIRECTORY_HASH, {
      game: "rust", slug: "rust", limit: 30, sortTypeIsRecency: false, includeCostreaming: true,
      options: {
        includeRestricted: ["SUB_ONLY_LIVE"], sort: "VIEWER_COUNT", recommendationsContext: { platform: "web" },
        requestID: "JIRA-VXP-2397", tags: [DROPS_TAG],
      },
    }));
    return (data.game?.streams?.edges ?? []).map((e) => e.node).filter((n) => {
      const login = n.broadcaster?.login;
      return login && n.freeformTags?.some((t) => t.name === "DropsEnabled");
    }).map((n) => ({ ...n, general: true }));
  }

  async function fetchChannelStreams() {
    const logins = [...new Set(drops.filter((d) => !finished(d))
      .flatMap((d) => (d.channels || []).map((c) => String(c).toLowerCase())))];
    const out = [];
    for (let i = 0; i < logins.length; i += 50) {
      const data = await gql({
        query: "query($l:[String!]!){users(logins:$l){login displayName stream{viewersCount previewImageURL(width:112,height:63) game{name} freeformTags{name}}}}",
        variables: { l: logins.slice(i, i + 50) },
      });
      for (const u of data.users ?? []) {
        if (u?.stream?.game?.name !== GAME) continue;
        out.push({
          ...u.stream,
          broadcaster: { login: u.login, displayName: u.displayName },
          general: !!u.stream.freeformTags?.some((t) => t.name === "DropsEnabled"),
        });
      }
    }
    return out;
  }

  async function fetchDropStreams() {
    const [dir, own] = await Promise.all([fetchDirectory(), fetchChannelStreams()]);
    const all = new Map(dir.map((n) => [n.broadcaster.login.toLowerCase(), n]));
    for (const n of own) all.set(n.broadcaster.login.toLowerCase(), n);
    return [...all.values()];
  }

  const serves = (d, n) => d.channels?.length
    ? d.channels.some((c) => String(c).toLowerCase() === n.broadcaster.login.toLowerCase())
    : n.general;

  // Öncelikliler sırayla, sonra yayıncı drop'ları, sonra genel; canlı yayını olan ilk drop.
  function pickTarget(nodes) {
    const prios = priorityIds();
    const rank = (d) => (prios.includes(d.id) ? prios.indexOf(d.id) : d.channels?.length ? 1000 : 2000);
    const open = drops.filter((d) => !finished(d)).sort((a, b) => rank(a) - rank(b) || info(b).pct - info(a).pct);
    for (const d of open) {
      const live = nodes.filter((n) => serves(d, n)).sort((a, b) => (b.viewersCount ?? 0) - (a.viewersCount ?? 0));
      if (live.length) return { d, live };
    }
    return null;
  }

  function renderLive(nodes) {
    const box = $("#liveList");
    if (!box) return;
    if (!nodes.length) {
      box.replaceChildren(el("p", { style: "color:#888;font-size:15px;margin:6px 0", textContent: "Şu an drops açık Rust yayını yok." }));
      return;
    }
    const here = currentLogin();
    const prio = priorityId();
    const prioDrop = prio ? drops.find((d) => d.id === prio && !finished(d)) : null;
    const allowed = prioDrop?.channels?.length
      ? new Set(prioDrop.channels.map((x) => String(x).toLowerCase()))
      : null;
    const ranked = [...nodes].sort((a, b) => {
      if (allowed) {
        const aa = allowed.has((a.broadcaster?.login || "").toLowerCase()) ? 0 : 1;
        const bb = allowed.has((b.broadcaster?.login || "").toLowerCase()) ? 0 : 1;
        if (aa !== bb) return aa - bb;
      }
      return (b.viewersCount ?? 0) - (a.viewersCount ?? 0);
    });
    box.replaceChildren(...ranked.slice(0, 12).map((n) => {
      const login = n.broadcaster?.login || "";
      const disp = n.broadcaster?.displayName || login;
      const title = n.title || "";
      const viewers = n.viewersCount ?? 0;
      const thumb = n.previewImageURL
        ? n.previewImageURL.replace("{width}", "112").replace("{height}", "63")
        : "";
      const match = allowed && allowed.has(login.toLowerCase());
      const row = el("div", { className: "live-row" + (match ? " prio" : "") });
      if (thumb) row.append(el("img", { src: thumb, alt: "" }));
      else row.append(el("img", { alt: "" }));
      const meta = el("div", { className: "meta" });
      meta.append(el("b", { textContent: disp + (login === here ? " (şu an)" : "") }));
      meta.append(el("span", { textContent: title.slice(0, 48) + (title.length > 48 ? "…" : "") }));
      row.append(meta);
      row.append(el("div", { className: "viewers", textContent: String(viewers) }));
      row.onclick = () => { location.assign("/" + login); };
      return row;
    }));
  }

  let liveCache = [], liveAt = 0;
  async function refreshLive(force) {
    if (!force && Date.now() - liveAt < 45000) {
      renderLive(liveCache);
      return liveCache;
    }
    try {
      liveCache = await fetchDropStreams();
      liveAt = Date.now();
      renderLive(liveCache);
      if (drops.length) render(drops);
    } catch (e) {
      const box = $("#liveList");
      if (box) box.replaceChildren(el("p", { style: "color:#c66;font-size:15px;margin:6px 0", textContent: "Canlı liste: " + e.message }));
    }
    return liveCache;
  }

  async function goToStream() {
    const nodes = await fetchDropStreams();
    const skip = skipped(), here = currentLogin();
    const usable = nodes.filter((n) => {
      const login = n.broadcaster.login.toLowerCase();
      return login !== here && !skip[login];
    });
    const pick = pickTarget(usable)?.live[0];
    if (!pick) return void ($("#msg").textContent = "Açık drop'lar için canlı yayın yok. Bir dakika sonra tekrar denenecek.");
    liveCache = nodes;
    liveAt = Date.now();
    render(drops);
    $("#status").textContent = "Yayına gidiliyor";
    location.assign("/" + pick.broadcaster.login);
  }

  async function isRustStream(login) {
    const data = await gql({ query: "query($login:String!){user(login:$login){id stream{game{name}}}}", variables: { login } });
    const live = data.user?.stream?.game?.name === GAME;
    if (live) {
      try {
        const a = await gql(persisted("DropsHighlightService_AvailableDrops", AVAILABLE_HASH, { channelID: data.user.id }));
        (a.channel?.viewerDropCampaigns ?? []).filter((c) => !c.game || gameOf(c) === GAME).forEach(remember);
      } catch {}
    }
    return live;
  }

  function claimInventoryButtons() {
    // Twitch inventory SPA: claim CTAs are buttons/divs with claim text.
    const texts = ["claim now", "click to claim", "claim", "şimdi al", "hemen al", "almak için tıkla", "talep et", "al"];
    const nodes = document.querySelectorAll("button, [role='button'], [data-a-target*='claim'], [data-test-selector*='claim']");
    let clicked = 0;
    for (const el of nodes) {
      const t = (el.textContent || "").trim().toLowerCase();
      if (!t || t.length > 40) continue;
      if (!texts.includes(t)) continue;
      if (el.disabled || el.getAttribute("aria-disabled") === "true") continue;
      try { el.click(); clicked++; } catch {}
    }
    // Also walk shadow-less main content for "Claim" labels used as text nodes in flex rows
    if (!clicked) {
      document.querySelectorAll("p, span, div").forEach((el) => {
        const t = (el.textContent || "").trim().toLowerCase();
        if (t !== "claim" && t !== "claim now" && t !== "şimdi al") return;
        const btn = el.closest("button, [role='button']") || el;
        try { btn.click(); clicked++; } catch {}
      });
    }
    if (clicked) {
      store.set("claimed", store.get("claimed", 0) + clicked);
      const msg = $("#msg");
      if (msg) msg.textContent = `${clicked} drop envanterden alındı`;
    }
    return clicked;
  }

  function keepPlaying() {
    document.querySelector('[data-a-target="content-classification-gate-overlay-start-watching-button"]')?.click();
    const video = document.querySelector("video");
    if (!video || !store.get("run", true) || !currentLogin()) return;
    const wantMuted = store.get("mute", false);
    // Sync every tick, not just when muting on: a browser autoplay block can force
    // video.muted = true once, and without this it never gets unmuted again.
    if (video.muted !== wantMuted) video.muted = wantMuted;
    if (video.paused) video.play().catch(() => { video.muted = true; video.play().catch(() => {}); });
  }

  let busy = false, lastTotal = -1, stalled = 0;
  async function tick() {
    if (busy) return;
    busy = true;
    try {
      const running = store.get("run", true);
      const driver = running && claimOwner(false);
      let inventoryOk = true;
      try { await refresh(); } catch (e) { inventoryOk = false; $("#msg").textContent = e.message; }
      if (!running) return void ($("#status").textContent = "Durdu");
      if (!driver) return void ($("#status").textContent = "Diğer sekmede");
      if (complete && drops.length && drops.every(finished)) return void ($("#status").textContent = "Hepsi tamamlandı");
      const login = currentLogin();
      if (!login) {
        if (/^\/(drops|settings|wallet|subscriptions|messages)/.test(location.pathname)) {
          $("#status").textContent = "Bekliyor";
          if (/\/drops\/inventory/.test(location.pathname) && store.get("autoClaim", true)) claimInventoryButtons();
          return;
        }
        return await goToStream();
      }
      if (!(await isRustStream(login))) return await goToStream();
      const skip = skipped();
      const target = pickTarget(liveCache.filter((n) => !skip[n.broadcaster.login.toLowerCase()]));
      // Hedef yayıncı drop'uysa ve başka kanaldaysak geç.
      if (target?.d.channels?.length && !target.d.channels.some((c) => String(c).toLowerCase() === login)) return await goToStream();
      $("#status").textContent = "İzleniyor";
      if (!inventoryOk) return;
      $("#msg").textContent = drops.length ? `${login} izleniyor` : `${login} izleniyor. İlerleme birkaç dakikada görünür.`;
      const total = drops.reduce((sum, d) => sum + info(d).have, 0);
      stalled = drops.length && total === lastTotal ? stalled + 1 : 0;
      lastTotal = total;
      if (stalled >= 10 && store.get("stall", true)) {
        store.set("skip", { ...skipped(), [login]: Date.now() + 900000 });
        await goToStream();
      }
    } catch (e) {
      $("#msg").textContent = e.message;
    } finally {
      busy = false;
    }
  }

  const bind = (id, def) => {
    const input = $("#" + id);
    input.checked = store.get(id, def);
    input.onchange = () => {
      store.set(id, input.checked);
      if (id === "run" || id === "keepAlive") syncKeepAlive();
      if (id === "run") { if (input.checked) claimOwner(true); tick(); }
    };
  };
  const syncKeepAlive = () => chrome.runtime.sendMessage({ type: "rdo:keepalive", on: store.get("run", true) && store.get("keepAlive", true) }).catch(() => {});
  bind("keepAlive", true);
  bind("run", true);
  bind("mute", false);
  bind("stall", true);
  bind("autoClaim", true);
  bind("adBlock", true);
  $("#next").onclick = () => {
    const login = currentLogin();
    if (login) store.set("skip", { ...skipped(), [login]: Date.now() + 900000 });
    claimOwner(true);
    goToStream().catch((e) => ($("#msg").textContent = e.message));
  };

  store.set("since", store.get("since", Date.now()));
  $("#since").textContent = new Date(store.get("since", Date.now())).toLocaleDateString("tr-TR");

  tick();
  syncKeepAlive();

  // 5 sn'de bir oynatıcı kontrolü, 60 sn'de bir tick.
  let beats = 0, beatPort = null;
  const connectBeat = () => {
    if (beatPort) return;
    let port;
    try { port = chrome.runtime.connect({ name: "rdo:beat" }); } catch { return; } // eklenti yeniden yüklendi
    beatPort = port;
    port.onMessage.addListener(() => {
      try { port.postMessage(1); } catch { return; }
      keepPlaying();
      if (++beats % 12 === 0) tick();
    });
    port.onDisconnect.addListener(() => {
      void chrome.runtime.lastError;
      if (beatPort !== port) return;
      beatPort = null;
      setTimeout(connectBeat, 1000);
    });
  };
  connectBeat();
  // Sayfa geri/ileri önbelleğine girerken portu kapat, geri gelince yeniden bağlan.
  addEventListener("pagehide", () => { beatPort?.disconnect(); beatPort = null; });
  addEventListener("pageshow", (e) => { if (e.persisted) connectBeat(); });
})();
