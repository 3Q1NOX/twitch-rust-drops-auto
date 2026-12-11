// twitch.facepunch.com ayrıştırıcı. Class adlarına değil, belge sırasına bakar:
// kanal linkleri -> drop adı -> "N Hours".
function rdoParseFacepunch(doc) {
  const out = { general: [], teams: [] };
  const walker = doc.createTreeWalker(doc.body, 1 | 4);
  let mode = null, last = "", chans = new Map();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (n.nodeType === 1) {
      const m = n.tagName === "A" && (n.getAttribute("href") || "").match(/^https?:\/\/(?:www\.)?twitch\.tv\/([a-z0-9_]{2,25})\/?$/i);
      if (m && mode === "streamer") chans.set(m[1].toLowerCase(), m[1]);
      continue;
    }
    if (n.parentElement?.closest("script,style,video")) continue;
    const t = n.textContent.replace(/\s+/g, " ").trim();
    if (!t) continue;
    if (/^General Drops/i.test(t)) mode = "general";
    else if (/^Streamer Drops/i.test(t)) { mode = "streamer"; chans = new Map(); }
    else if (/^Drops Metrics/i.test(t)) break;
    else if (mode && (/^\d+ ?Hours?$/i.test(t) || (/^Hours?$/i.test(t) && /^\d+$/.test(last)))) {
      const name = /^\d+$/.test(last) ? "" : last;
      if (name && mode === "general") out.general.push(name);
      if (name && mode === "streamer" && chans.size) out.teams.push({ name, channels: [...chans.keys()] });
      chans = new Map();
    }
    if (!/^\d+$/.test(t) || !/^\d+$/.test(last)) last = t;
  }
  return out;
}

// Twitch drop'una Facepunch'taki doğru kanal listesini bağlar.
function rdoChannelsFor(d, fp) {
  const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const names = [d.benefitEdges?.[0]?.benefit?.name, d.name].map(norm).filter(Boolean);
  const own = (d.channels || []).map((c) => String(c).toLowerCase());
  if (fp.general.some((g) => names.includes(norm(g)))) return [];
  const byName = fp.teams.find((t) => {
    const w = t.name.toLowerCase().split(/[^a-z0-9]+/);
    const key = w[0] === "team" && w[1] ? "team" + w[1] : norm(t.name);
    return names.some((x) => x.includes(key));
  });
  if (byName) return byName.channels;
  const overlap = fp.teams.filter((t) => t.channels.some((c) => own.includes(c)));
  return overlap.length === 1 ? [...new Set([...own, ...overlap[0].channels])] : own;
}
