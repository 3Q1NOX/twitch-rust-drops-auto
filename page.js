// Runs in the page, document_start, MAIN world.
// 1) Reads the Rust drop-campaign payloads Twitch's own client already requests.
// 2) When the ad-block setting is on, rewrites the outgoing PlaybackAccessToken
//    request to ask for an "embed" token instead of the page's own. Twitch's
//    live ad insertion is keyed off playerType server-side, and embed tokens
//    have not historically carried stitched ads. This is a known trick, not a
//    guarantee — Twitch can change that behavior at any time, so overlay.js
//    still mutes on an ad as a fallback in case one gets through.
(() => {
  // Sekmeyi aktif göster: Twitch sekmenin arkada olduğunu anlamasın.
  const keepAlive = () => {
    const on = (k) => { try { return JSON.parse(localStorage.getItem("rdo:" + k)) !== false; } catch { return true; } };
    return on("keepAlive") && on("run");
  };
  const spoof = (key, value) => {
    const real = Object.getOwnPropertyDescriptor(Document.prototype, key)?.get;
    if (!real) return;
    Object.defineProperty(document, key, { configurable: true, get: () => (keepAlive() ? value : real.call(document)) });
  };
  spoof("hidden", false);
  spoof("webkitHidden", false);
  spoof("visibilityState", "visible");
  spoof("webkitVisibilityState", "visible");
  const realFocus = document.hasFocus.bind(document);
  document.hasFocus = () => keepAlive() || realFocus();
  const swallow = (e) => { if (keepAlive()) e.stopImmediatePropagation(); };
  for (const type of ["visibilitychange", "webkitvisibilitychange"]) addEventListener(type, swallow, true);
  // Sadece pencerenin blur'u engellenir; input'ların blur'u çalışmaya devam eder.
  addEventListener("blur", (e) => { if (e.target === window) swallow(e); }, true);

  const original = window.fetch;

  function adBlockOn() {
    try {
      const v = JSON.parse(localStorage.getItem("rdo:adBlock"));
      return v !== false;
    } catch {
      return true;
    }
  }

  async function bodyText(input, init) {
    if (typeof init?.body === "string") return init.body;
    if (input instanceof Request) {
      try { return await input.clone().text(); } catch { return null; }
    }
    return null;
  }

  window.fetch = async function (input, init) {
    const url = String((input instanceof Request ? input.url : input) ?? "");
    const isGql = url.startsWith("https://gql.twitch.tv/gql");

    if (isGql && adBlockOn()) {
      const method = (init?.method ?? (input instanceof Request ? input.method : "GET") ?? "GET").toUpperCase();
      if (method === "POST") {
        const raw = await bodyText(input, init);
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            const ops = Array.isArray(parsed) ? parsed : [parsed];
            let changed = false;
            for (const op of ops) {
              if (op?.operationName === "PlaybackAccessToken" && op.variables && op.variables.playerType !== "embed") {
                op.variables.playerType = "embed";
                changed = true;
              }
            }
            if (changed) {
              const body = JSON.stringify(Array.isArray(parsed) ? ops : ops[0]);
              input = input instanceof Request ? new Request(input, { body }) : input;
              init = input instanceof Request ? init : { ...init, body };
            }
          } catch {} // malformed body: send the request unmodified rather than break playback
        }
      }
    }

    const res = await original.call(this, input, init);

    if (isGql) {
      res.clone().json().then((json) => {
        for (const item of [json].flat()) {
          const c = item?.data?.user?.dropCampaign;
          if (c?.game && (c.game.displayName ?? c.game.name) === "Rust") window.postMessage({ rdoCampaign: c }, location.origin);
        }
      }).catch(() => {});
    }

    return res;
  };
})();
