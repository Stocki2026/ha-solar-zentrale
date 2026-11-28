/*
 * Solar-Zentrale – Lovelace-Karte für mehrere Solaranlagen, Speicher und
 * Home-Assistant-Server. MIT-Lizenz.
 *
 * Eine Datei, keine Abhängigkeiten. Die reine Rechenlogik ist exportiert,
 * damit sie ohne Browser getestet werden kann.
 */

export const VERSION = "1.1.0";

/* ------------------------------------------------------------------ */
/* Texte                                                               */
/* ------------------------------------------------------------------ */

const TEXTE = {
  de: {
    titel: "Energie",
    verbrauch: "Verbrauch",
    haus: "Haus",
    netz: "Netz",
    bezug: "Bezug",
    einspeisung: "Einspeisung",
    laden: "lädt",
    entladen: "entlädt",
    ruhe: "Ruhe",
    heute: "heute",
    erzeugung: "Erzeugung",
    autarkie: "Autarkie",
    eigenverbrauch: "Eigenverbrauch",
    speicher: "Speicher",
    anlagen: "Solaranlagen",
    verbraucher: "Verbraucher",
    server: "Server",
    offline: "offline",
    vollIn: "voll in",
    leerIn: "leer in",
    keineDaten: "Noch nichts eingerichtet. Öffne den Editor und füge eine Solaranlage hinzu.",
    demo: "Demo",
    vonPeak: "der Spitzenleistung",
    sonne: "Sonne",
    akku: "Akku",
    alleHaeuser: "Alle Häuser",
    netzKurz: "Netz",
  },
  en: {
    titel: "Energy",
    verbrauch: "Consumption",
    haus: "Home",
    netz: "Grid",
    bezug: "Import",
    einspeisung: "Export",
    laden: "charging",
    entladen: "discharging",
    ruhe: "idle",
    heute: "today",
    erzeugung: "Production",
    autarkie: "Self-sufficiency",
    eigenverbrauch: "Self-consumption",
    speicher: "Batteries",
    anlagen: "Solar plants",
    verbraucher: "Consumers",
    server: "Server",
    offline: "offline",
    vollIn: "full in",
    leerIn: "empty in",
    keineDaten: "Nothing set up yet. Open the editor and add a solar plant.",
    demo: "Demo",
    vonPeak: "of peak power",
    sonne: "Solar",
    akku: "Battery",
    alleHaeuser: "All homes",
    netzKurz: "Grid",
  },
};

export function texte(sprache) {
  return String(sprache || "de").toLowerCase().startsWith("de") ? TEXTE.de : TEXTE.en;
}

/* ------------------------------------------------------------------ */
/* Farben                                                              */
/* ------------------------------------------------------------------ */

export const FARBEN = {
  anlagen: ["#FFB300", "#FF7A1A", "#FFD95A", "#FF5FA2", "#B98CFF", "#FFC6E0"],
  speicher: ["#2EE59D", "#1DD3C0", "#9BE15D", "#5CE1FF", "#C3F584", "#00BFA5"],
  verbraucher: ["#4FC3FF", "#9C8CFF", "#FF8A65", "#F48FB1", "#80DEEA", "#E6EE9C"],
  haeuser: ["#4FC3FF", "#FFB300", "#2EE59D", "#FF5FA2", "#B98CFF", "#FF7A1A"],
  bezug: "#FF5C7A",
  einspeisung: "#3BE2FF",
  haus: "#E8EEFF",
};

/* ------------------------------------------------------------------ */
/* Einheiten und Zahlen                                                */
/* ------------------------------------------------------------------ */

/** Zahl aus einem Zustand lesen, ungültig -> null. */
export function zahl(zustand) {
  if (!zustand) return null;
  const s = zustand.state;
  if (s === undefined || s === null || s === "unknown" || s === "unavailable" || s === "") return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** Leistung in Watt. Erkennt W, kW, MW und mW. */
export function watt(zustand) {
  const n = zahl(zustand);
  if (n === null) return null;
  const e = String(zustand.attributes?.unit_of_measurement || "W").trim();
  const f = { mW: 0.001, W: 1, kW: 1000, MW: 1e6, GW: 1e9 }[e];
  return n * (f ?? 1);
}

/** Energie in kWh. Erkennt Wh, kWh, MWh. */
export function kwh(zustand) {
  const n = zahl(zustand);
  if (n === null) return null;
  const e = String(zustand.attributes?.unit_of_measurement || "kWh").trim();
  const f = { Wh: 0.001, kWh: 1, MWh: 1000, GWh: 1e6 }[e];
  return n * (f ?? 1);
}

export function formatLeistung(w, sprache = "de") {
  if (w === null || w === undefined || !Number.isFinite(w)) return "–";
  const a = Math.abs(w);
  const loc = sprache;
  if (a < 1000) return `${Math.round(a).toLocaleString(loc)} W`;
  if (a < 1e6) return `${(a / 1000).toLocaleString(loc, { minimumFractionDigits: a < 10000 ? 2 : 1, maximumFractionDigits: a < 10000 ? 2 : 1 })} kW`;
  return `${(a / 1e6).toLocaleString(loc, { maximumFractionDigits: 2 })} MW`;
}

export function formatEnergie(k, sprache = "de") {
  if (k === null || k === undefined || !Number.isFinite(k)) return "–";
  if (Math.abs(k) >= 1000) return `${(k / 1000).toLocaleString(sprache, { maximumFractionDigits: 2 })} MWh`;
  return `${k.toLocaleString(sprache, { maximumFractionDigits: k < 10 ? 2 : 1 })} kWh`;
}

export function formatDauer(stunden) {
  if (!Number.isFinite(stunden) || stunden <= 0 || stunden > 99) return null;
  const h = Math.floor(stunden);
  const m = Math.round((stunden - h) * 60);
  return `${h}:${String(m === 60 ? 59 : m).padStart(2, "0")} h`;
}

/* ------------------------------------------------------------------ */
/* Konfiguration                                                       */
/* ------------------------------------------------------------------ */

/** Füllt fehlende Felder auf, ohne das Original zu verändern. */
export function normalisiere(config = {}) {
  const c = JSON.parse(JSON.stringify(config || {}));
  c.servers = Array.isArray(c.servers) ? c.servers : [];
  c.plants = Array.isArray(c.plants) ? c.plants : [];
  c.batteries = Array.isArray(c.batteries) ? c.batteries : [];
  c.consumers = Array.isArray(c.consumers) ? c.consumers : [];
  c.grid = c.grid && typeof c.grid === "object" ? c.grid : {};
  c.home = c.home && typeof c.home === "object" ? c.home : {};
  c.plants.forEach((p, i) => (p.color = p.color || FARBEN.anlagen[i % FARBEN.anlagen.length]));
  c.batteries.forEach((b, i) => (b.color = b.color || FARBEN.speicher[i % FARBEN.speicher.length]));
  c.consumers.forEach((v, i) => (v.color = v.color || FARBEN.verbraucher[i % FARBEN.verbraucher.length]));
  c.servers.forEach((s, i) => (s.id = s.id || `server${i + 1}`));
  return c;
}

/** Alle Entitäten, die eine Konfiguration braucht, gruppiert nach Server ("" = lokal). */
export function benoetigteEntitaeten(config) {
  const out = {};
  for (const c of haeuser(config)) sammle(c, out);
  const res = {};
  for (const [k, v] of Object.entries(out)) res[k] = [...v];
  return res;
}

function sammle(c, out) {
  const add = (server, id) => {
    if (!id) return;
    const k = server || "";
    (out[k] = out[k] || new Set()).add(id);
  };
  for (const p of c.plants) {
    add(p.server, p.power);
    add(p.server, p.energy_today);
  }
  for (const b of c.batteries) {
    add(b.server, b.soc);
    add(b.server, b.power);
    add(b.server, b.power_charge);
    add(b.server, b.power_discharge);
  }
  for (const v of c.consumers) add(v.server, v.power);
  add(c.grid.server, c.grid.power);
  add(c.grid.server, c.grid.power_import);
  add(c.grid.server, c.grid.power_export);
  add(c.home.server, c.home.power);
}

/**
 * Liefert die Häuser einer Konfiguration. Ohne "houses" ist die ganze Karte ein Haus.
 * Einträge erben den Server ihres Hauses; "_lokal" erzwingt dieses Home Assistant.
 */
export function haeuser(config) {
  const c = config || {};
  const liste = Array.isArray(c.houses) && c.houses.length
    ? c.houses
    : [{ plants: c.plants, batteries: c.batteries, grid: c.grid, home: c.home, consumers: c.consumers }];
  return liste.map((h, i) => {
    const erbe = (x) => {
      const srv = x?.server ?? h.server;
      const y = { ...(x || {}) };
      if (srv && srv !== "_lokal") y.server = srv; else delete y.server;
      return y;
    };
    const n = normalisiere({
      plants: (h.plants || []).map(erbe),
      batteries: (h.batteries || []).map(erbe),
      consumers: (h.consumers || []).map(erbe),
      grid: erbe(h.grid),
      home: erbe(h.home),
    });
    return { ...n, name: h.name || (liste.length > 1 ? `${i + 1}` : ""), color: h.color || FARBEN.haeuser[i % FARBEN.haeuser.length], server: h.server && h.server !== "_lokal" ? h.server : undefined };
  });
}

/**
 * Baut aus den Bilanzen aller Häuser eine Gesamt-Konfiguration mit virtuellen Sensoren:
 * je Haus ein Sonnen- und ein Speicherknoten, ein gemeinsames Netz und ein gemeinsamer Verbrauch.
 */
export function gesamt(hs, bil) {
  const cfg = { plants: [], batteries: [], grid: {}, home: { power: "v.home" }, consumers: [] };
  const st = {};
  const s = (v, u = "W") => ({ state: v === null || v === undefined || !Number.isFinite(v) ? "unavailable" : String(v), attributes: { unit_of_measurement: u } });
  let netzDa = false, netz = 0, haus = 0;
  hs.forEach((h, i) => {
    const b = bil[i];
    if (!b) return;
    if (h.plants.length) {
      const peak = h.plants.reduce((x, p) => x + (Number(p.peak) || 0), 0);
      cfg.plants.push({ name: h.name, color: h.color, power: `v.h${i}.pv`, haus: i, ...(h.server ? { server: h.server } : {}), ...(h.plants.some((p) => p.energy_today) ? { energy_today: `v.h${i}.heute` } : {}), ...(peak > 0 ? { peak } : {}) });
      st[`v.h${i}.pv`] = s(b.solar);
      st[`v.h${i}.heute`] = s(b.heute, "kWh");
    }
    if (h.batteries.length) {
      const kap = h.batteries.reduce((x, y) => x + (Number(y.capacity) || 0), 0);
      cfg.batteries.push({ name: h.name, color: h.color, soc: `v.h${i}.soc`, power: `v.h${i}.bat`, haus: i, ...(h.server ? { server: h.server } : {}), ...(kap > 0 ? { capacity: kap } : {}) });
      st[`v.h${i}.soc`] = s(b.socMittel, "%");
      st[`v.h${i}.bat`] = s(b.batteries.some((x) => x.w !== null) ? b.batt : null);
    }
    if (h.grid.power || h.grid.power_import || h.grid.power_export) netzDa = true;
    if (b.grid.w !== null) netz += b.grid.w;
    haus += b.home.w || 0;
  });
  if (netzDa) { cfg.grid = { power: "v.grid" }; st["v.grid"] = s(netz); }
  st["v.home"] = s(haus);
  return { cfg: normalisiere(cfg), st };
}

/* ------------------------------------------------------------------ */
/* Energiebilanz                                                       */
/* ------------------------------------------------------------------ */

/**
 * Rechnet aus den Zuständen eine Bilanz.
 * lese(server, entityId) liefert ein Zustandsobjekt oder undefined.
 * Vorzeichen der Ergebnisse:
 *   plant.w      >= 0  Erzeugung
 *   battery.w    > 0   Entladen (ins Haus), < 0 Laden
 *   grid.w       > 0   Bezug, < 0 Einspeisung
 */
export function bilanz(config, lese) {
  const c = normalisiere(config);
  const st = (server, id) => (id ? lese(server || "", id) : undefined);

  const plants = c.plants.map((p) => {
    const w = watt(st(p.server, p.power));
    const heute = kwh(st(p.server, p.energy_today));
    const peak = Number(p.peak) > 0 ? Number(p.peak) * 1000 : null;
    return { ...p, w: w === null ? null : Math.max(0, w), heute, anteilPeak: peak && w !== null ? Math.min(1, Math.max(0, w) / peak) : null };
  });

  const batteries = c.batteries.map((b) => {
    let w = null;
    if (b.power) {
      const roh = watt(st(b.server, b.power));
      // Standard: positiv = Entladen. charge_positive: positiv = Laden.
      if (roh !== null) w = b.charge_positive ? -roh : roh;
    } else if (b.power_charge || b.power_discharge) {
      const l = watt(st(b.server, b.power_charge)) ?? 0;
      const e = watt(st(b.server, b.power_discharge)) ?? 0;
      w = e - l;
    }
    const soc = zahl(st(b.server, b.soc));
    const kap = Number(b.capacity) > 0 ? Number(b.capacity) : null;
    let rest = null;
    if (kap && soc !== null && w !== null && Math.abs(w) > 30) {
      rest = w < 0 ? ((100 - soc) / 100) * kap / (-w / 1000) : (soc / 100) * kap / (w / 1000);
    }
    return { ...b, w, soc, restStunden: rest };
  });

  let gridW = null;
  const g = c.grid;
  if (g.power) {
    const roh = watt(st(g.server, g.power));
    // Standard: positiv = Bezug. export_positive: positiv = Einspeisung.
    if (roh !== null) gridW = g.export_positive ? -roh : roh;
  } else if (g.power_import || g.power_export) {
    const i = watt(st(g.server, g.power_import)) ?? 0;
    const e = watt(st(g.server, g.power_export)) ?? 0;
    gridW = i - e;
  }

  const consumers = c.consumers.map((v) => ({ ...v, w: watt(st(v.server, v.power)) }));

  const solar = plants.reduce((s, p) => s + (p.w || 0), 0);
  const batt = batteries.reduce((s, b) => s + (b.w || 0), 0);
  const entladen = batteries.reduce((s, b) => s + Math.max(0, b.w || 0), 0);
  const geladen = batteries.reduce((s, b) => s + Math.max(0, -(b.w || 0)), 0);
  const bezug = Math.max(0, gridW || 0);
  const einspeisung = Math.max(0, -(gridW || 0));

  let haus = c.home.power ? watt(st(c.home.server, c.home.power)) : null;
  const berechnet = haus === null;
  if (berechnet) haus = Math.max(0, solar + batt + (gridW || 0));

  // Woher kommt der Hausverbrauch? Reihenfolge: Sonne, Speicher, Netz.
  const sonneZumHaus = Math.max(0, Math.min(haus, solar - geladen - einspeisung));
  const speicherZumHaus = Math.max(0, Math.min(haus - sonneZumHaus, entladen));
  const netzZumHaus = Math.max(0, Math.min(haus - sonneZumHaus - speicherZumHaus, bezug));
  const summe = sonneZumHaus + speicherZumHaus + netzZumHaus;
  const mix = summe > 0 ? { sonne: sonneZumHaus / summe, speicher: speicherZumHaus / summe, netz: netzZumHaus / summe } : { sonne: 0, speicher: 0, netz: 0 };

  const autarkie = haus > 0 ? Math.max(0, Math.min(1, 1 - netzZumHaus / haus)) : null;
  const eigenverbrauch = solar > 0 ? Math.max(0, Math.min(1, 1 - einspeisung / solar)) : null;
  const heute = plants.some((p) => p.heute !== null) ? plants.reduce((s, p) => s + (p.heute || 0), 0) : null;
  const socs = batteries.filter((b) => b.soc !== null);
  const kapSumme = socs.reduce((s, b) => s + (Number(b.capacity) || 0), 0);
  const socMittel = socs.length
    ? kapSumme > 0 && socs.every((b) => Number(b.capacity) > 0)
      ? socs.reduce((s, b) => s + b.soc * (Number(b.capacity) || 0), 0) / kapSumme
      : socs.reduce((s, b) => s + b.soc, 0) / socs.length
    : null;

  return {
    plants, batteries, consumers,
    grid: { ...g, w: gridW },
    home: { w: haus, berechnet },
    solar, batt, bezug, einspeisung, geladen, entladen,
    mix, autarkie, eigenverbrauch, heute, socMittel,
  };
}

/** Geschwindigkeit (px/s) und Anzahl der Lichtpunkte für eine Leistung. */
export function fluss(w) {
  const a = Math.abs(w || 0);
  if (a < 10) return { aktiv: false, tempo: 0, punkte: 0 };
  return { aktiv: true, tempo: 28 + 62 * Math.log10(1 + a / 100), punkte: Math.min(6, 2 + Math.floor(a / 1500)) };
}

/* ------------------------------------------------------------------ */
/* Andere Home-Assistant-Server (WebSocket-API, Langzeit-Token)        */
/* ------------------------------------------------------------------ */

/** Wendet ein subscribe_entities-Ereignis auf eine Zustandstabelle an. */
export function wendeAn(states, ev) {
  if (ev.a) {
    for (const [id, s] of Object.entries(ev.a)) {
      states[id] = { entity_id: id, state: s.s, attributes: s.a || {}, last_changed: s.lc, last_updated: s.lu ?? s.lc };
    }
  }
  if (ev.c) {
    for (const [id, d] of Object.entries(ev.c)) {
      const alt = states[id];
      if (!alt) continue;
      const neu = { ...alt, attributes: { ...alt.attributes } };
      if (d["+"]) {
        if ("s" in d["+"]) neu.state = d["+"].s;
        if (d["+"].a) Object.assign(neu.attributes, d["+"].a);
        if (d["+"].lc) neu.last_changed = neu.last_updated = d["+"].lc;
        if (d["+"].lu) neu.last_updated = d["+"].lu;
      }
      if (d["-"]?.a) for (const k of d["-"].a) delete neu.attributes[k];
      states[id] = neu;
    }
  }
  if (ev.r) for (const id of ev.r) delete states[id];
  return states;
}

export function wsAdresse(url) {
  let u = String(url || "").trim().replace(/\/+$/, "");
  if (!/^[a-z]+:\/\//i.test(u)) u = "http://" + u;
  u = u.replace(/^http:/i, "ws:").replace(/^https:/i, "wss:");
  return u.replace(/\/api\/websocket$/, "") + "/api/websocket";
}

const VERBINDUNGEN = new Map();

export class FernServer {
  static hole(server) {
    const k = `${wsAdresse(server.url)}|${server.token}`;
    if (!VERBINDUNGEN.has(k)) VERBINDUNGEN.set(k, new FernServer(server));
    return VERBINDUNGEN.get(k);
  }

  constructor(server) {
    this.url = wsAdresse(server.url);
    this.token = server.token;
    this.states = {};
    this.status = "neu"; // neu | verbinde | ok | token | fehler
    this.fehler = "";
    this.hoerer = new Set();
    this.gewuenscht = new Set();
    this._id = 1;
    this._offen = new Map();
    this._abo = null;
    this._warte = 1000;
    this._timer = null;
  }

  beobachte(ids, fn) {
    let neu = false;
    for (const id of ids) if (!this.gewuenscht.has(id)) { this.gewuenscht.add(id); neu = true; }
    if (fn) this.hoerer.add(fn);
    if (this.status === "neu") this._verbinde();
    else if (neu && this.status === "ok") this._abonniere();
    return () => fn && this.hoerer.delete(fn);
  }

  async alleZustaende() {
    if (this.status === "neu") this._verbinde();
    await this._bereit();
    return this._sende({ type: "get_states" });
  }

  _melde() { for (const fn of this.hoerer) try { fn(this); } catch (e) { /* ignorieren */ } }

  _bereit() {
    if (this.status === "ok") return Promise.resolve();
    return new Promise((ok, nein) => {
      const t = setTimeout(() => { this.hoerer.delete(f); nein(new Error(this.fehler || "Zeitüberschreitung")); }, 10000);
      const f = (s) => {
        if (s.status === "ok") { clearTimeout(t); this.hoerer.delete(f); ok(); }
        else if (s.status === "token" || s.status === "fehler") { clearTimeout(t); this.hoerer.delete(f); nein(new Error(s.fehler)); }
      };
      this.hoerer.add(f);
    });
  }

  _sende(msg) {
    const id = this._id++;
    return new Promise((ok, nein) => {
      this._offen.set(id, { ok, nein });
      try { this.ws.send(JSON.stringify({ ...msg, id })); } catch (e) { this._offen.delete(id); nein(e); }
    });
  }

  _verbinde() {
    clearTimeout(this._timer);
    this.status = "verbinde";
    this._melde();
    let ws;
    try { ws = new WebSocket(this.url); } catch (e) { return this._fehlgeschlagen(String(e.message || e)); }
    this.ws = ws;
    ws.onmessage = (m) => {
      let d;
      try { d = JSON.parse(m.data); } catch (e) { return; }
      const liste = Array.isArray(d) ? d : [d];
      for (const x of liste) this._nachricht(x);
    };
    ws.onclose = () => { if (this.ws === ws && this.status !== "token") this._fehlgeschlagen(this.fehler || "Verbindung getrennt"); };
    ws.onerror = () => { this.fehler = "Server nicht erreichbar"; };
  }

  _nachricht(d) {
    if (d.type === "auth_required") return this.ws.send(JSON.stringify({ type: "auth", access_token: this.token }));
    if (d.type === "auth_invalid") {
      this.status = "token";
      this.fehler = "Token ungültig";
      this._melde();
      return this.ws.close();
    }
    if (d.type === "auth_ok") {
      this.status = "ok";
      this.fehler = "";
      this._warte = 1000;
      this._abonniere();
      this._melde();
      return;
    }
    if (d.type === "result") {
      const o = this._offen.get(d.id);
      if (o) { this._offen.delete(d.id); d.success ? o.ok(d.result) : o.nein(new Error(d.error?.message || "Fehler")); }
      return;
    }
    if (d.type === "event" && d.id === this._abo) {
      wendeAn(this.states, d.event);
      this._melde();
    }
  }

  _abonniere() {
    if (!this.gewuenscht.size) return;
    const alt = this._abo;
    const id = this._id++;
    this._abo = id;
    this.ws.send(JSON.stringify({ id, type: "subscribe_entities", entity_ids: [...this.gewuenscht] }));
    if (alt) this.ws.send(JSON.stringify({ id: this._id++, type: "unsubscribe_events", subscription: alt }));
  }

  _fehlgeschlagen(text) {
    this.status = "fehler";
    this.fehler = text;
    this._abo = null;
    for (const o of this._offen.values()) o.nein(new Error(text));
    this._offen.clear();
    this._melde();
    this._timer = setTimeout(() => this._verbinde(), this._warte);
    this._warte = Math.min(60000, this._warte * 2);
  }
}

/* ------------------------------------------------------------------ */
/* Automatische Erkennung                                              */
/* ------------------------------------------------------------------ */

const RE_PV = /(pv|solar|photovolt|inverter|wechselrichter|sun|sonne)/i;
const RE_BATT = /(batter|speicher|akku|storage|bms)/i;
const RE_GRID = /(grid|netz|meter|zähler|zaehler|bezug|einspeis|import|export)/i;
const RE_GERAET = /(phone|handy|iphone|ipad|tablet|watch|uhr|sensor_batter|remote|fernbed|tür|tuer|door|window|fenster|motion|bewegung|thermostat|klima|button|taster)/i;
const RE_HEUTE = /(today|heute|daily|tag)/i;

function nameVon(s) {
  return `${s.entity_id} ${s.attributes?.friendly_name || ""}`;
}

/** Schlägt Anlagen, Speicher und Netz aus den vorhandenen Sensoren vor. */
export function erkenne(states) {
  const liste = Object.values(states || {}).filter((s) => s.entity_id?.startsWith("sensor."));
  const leistung = liste.filter((s) => s.attributes?.device_class === "power" || /^(m|k|M)?W$/.test(s.attributes?.unit_of_measurement || ""));
  const energie = liste.filter((s) => s.attributes?.device_class === "energy" || /Wh$/.test(s.attributes?.unit_of_measurement || ""));
  const plants = [];
  for (const s of leistung) {
    const n = nameVon(s);
    if (RE_PV.test(n) && !RE_BATT.test(n) && !RE_GRID.test(n) && !/(total|gesamt|sum)/i.test(n)) {
      const stamm = s.entity_id.replace(/^sensor\./, "").replace(/_?(power|leistung|watt|w)$/i, "");
      const e = energie.find((x) => x.entity_id.includes(stamm) && RE_HEUTE.test(nameVon(x)));
      plants.push({ name: s.attributes?.friendly_name || s.entity_id, power: s.entity_id, ...(e ? { energy_today: e.entity_id } : {}) });
    }
  }
  const batteries = [];
  const socs = liste.filter((s) => s.attributes?.device_class === "battery" && RE_BATT.test(nameVon(s)) && !RE_GERAET.test(nameVon(s)));
  for (const s of socs) {
    const stamm = s.entity_id.replace(/^sensor\./, "").replace(/_?(soc|state_of_charge|level|ladestand|battery|charge)$/i, "");
    const p = leistung.find((x) => RE_BATT.test(nameVon(x)) && x.entity_id.includes(stamm.split("_")[0]));
    batteries.push({ name: s.attributes?.friendly_name || s.entity_id, soc: s.entity_id, ...(p ? { power: p.entity_id } : {}) });
  }
  const g = leistung.find((s) => RE_GRID.test(nameVon(s)) && !RE_PV.test(nameVon(s)));
  return { plants: plants.slice(0, 6), batteries: batteries.slice(0, 4), grid: g ? { power: g.entity_id } : {} };
}

/* ------------------------------------------------------------------ */
/* Demo-Daten                                                          */
/* ------------------------------------------------------------------ */

export function demoKonfig() {
  return {
    title: "Energie",
    demo: true,
    servers: [{ id: "zweit", name: "Zweiter Server" }],
    houses: [
      {
        name: "Wohnhaus",
        plants: [
          { name: "Dach Süd", power: "demo.pv1", energy_today: "demo.pv1_heute", peak: 9.8 },
          { name: "Carport", power: "demo.pv2", energy_today: "demo.pv2_heute", peak: 4.2 },
          { name: "Balkon", power: "demo.pv3", energy_today: "demo.pv3_heute", peak: 0.8 },
        ],
        batteries: [
          { name: "Keller", soc: "demo.b1_soc", power: "demo.b1", capacity: 10.2 },
          { name: "Garage", soc: "demo.b2_soc", power: "demo.b2", capacity: 5 },
        ],
        grid: { power: "demo.netz" },
        consumers: [
          { name: "Wallbox", power: "demo.wallbox" },
          { name: "Wärmepumpe", power: "demo.wp" },
        ],
      },
      {
        name: "Werkstatt",
        server: "zweit",
        plants: [
          { name: "Hallendach", power: "demo.pv4", energy_today: "demo.pv4_heute", peak: 14.5 },
          { name: "Fassade", power: "demo.pv5", energy_today: "demo.pv5_heute", peak: 3 },
        ],
        batteries: [{ name: "Halle", soc: "demo.b3_soc", power: "demo.b3", capacity: 15 }],
        grid: { power: "demo.netz2" },
        consumers: [{ name: "Kompressor", power: "demo.kompressor" }],
      },
    ],
  };
}

export function demoZustaende(t = Date.now()) {
  const s = (v, u = "W") => ({ state: String(v), attributes: { unit_of_measurement: u } });
  const w = (basis, amp, per, ph = 0) => Math.max(0, basis + amp * Math.sin(t / per + ph));
  const pv1 = w(6200, 900, 9000), pv2 = w(2700, 500, 7000, 1), pv3 = w(560, 90, 5000, 2), pv4 = w(9100, 1400, 11000, 3);
  const pv5 = w(1400, 300, 6500, 4);
  const b1 = -w(1800, 400, 8000), b2 = w(650, 300, 6000), b3 = -w(3100, 600, 10000);
  const wb = w(3700, 50, 3000), wp = w(1300, 250, 4000), komp = w(2200, 900, 2500);
  const haus = 900 + wb + wp + 300 * Math.sin(t / 5000);
  const netz = haus - (pv1 + pv2 + pv3) - (b1 + b2);
  const haus2 = 600 + komp;
  const netz2 = haus2 - pv4 - pv5 - b3;
  return {
    "demo.pv1": s(pv1.toFixed(0)), "demo.pv1_heute": s("31.8", "kWh"),
    "demo.pv2": s(pv2.toFixed(0)), "demo.pv2_heute": s("13.4", "kWh"),
    "demo.pv3": s(pv3.toFixed(0)), "demo.pv3_heute": s("2.6", "kWh"),
    "demo.pv4": s((pv4 / 1000).toFixed(2), "kW"), "demo.pv4_heute": s("47.1", "kWh"),
    "demo.b1": s(b1.toFixed(0)), "demo.b1_soc": s("68", "%"),
    "demo.b2": s(b2.toFixed(0)), "demo.b2_soc": s("41", "%"),
    "demo.b3": s(b3.toFixed(0)), "demo.b3_soc": s("87", "%"),
    "demo.netz": s(netz.toFixed(0)), "demo.netz2": s(netz2.toFixed(0)),
    "demo.pv5": s(pv5.toFixed(0)), "demo.pv5_heute": s("6.9", "kWh"), "demo.kompressor": s(komp.toFixed(0)),
    "demo.wallbox": s(wb.toFixed(0)), "demo.wp": s(wp.toFixed(0)),
  };
}

/* ------------------------------------------------------------------ */
/* Grafik                                                              */
/* ------------------------------------------------------------------ */

const ICON = {
  sonne: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0-5 1.2 3h-2.4L12 2zm0 20-1.2-3h2.4L12 22zM2 12l3-1.2v2.4L2 12zm20 0-3 1.2v-2.4L22 12zM4.9 4.9l3 1.3-1.7 1.7-1.3-3zm14.2 14.2-3-1.3 1.7-1.7 1.3 3zM4.9 19.1l1.3-3 1.7 1.7-3 1.3zM19.1 4.9l-1.3 3-1.7-1.7 3-1.3z",
  haus: "M12 3 2 11.5h3V21h5.5v-6h3v6H19v-9.5h3L12 3z",
  netz: "M8.3 2h7.4l1.8 6H21v2h-3l3 12h-2.1l-.7-3H5.8l-.7 3H3l3-12H3V8h3.5l1.8-6zm1.5 2-1.2 4h6.8l-1.2-4H9.8zM8 10l-1.1 4.5h10.2L16 10H8zm-1.7 7h11.4l-.4-1.5H6.7L6.3 17z",
  blitz: "M13 2 4 14h6l-1 8 9-12h-6l1-8z",
};

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function verteile(n, von, bis) {
  if (n <= 0) return [];
  if (n === 1) return [(von + bis) / 2];
  return Array.from({ length: n }, (_, i) => von + ((bis - von) * i) / (n - 1));
}

/** Berechnet die Positionen aller Knoten. Breite 640, Höhe abhängig vom Inhalt. */
export function anordnung(config) {
  const c = normalisiere(config);
  const B = 640;
  const nP = c.plants.length, nB = c.batteries.length, nV = c.consumers.length;
  const hatNetz = !!(c.grid.power || c.grid.power_import || c.grid.power_export);
  const fernAkku = c.batteries.some((b) => b.server);
  const H = nB ? (fernAkku ? 500 : 482) : 380;
  const hub = { x: B / 2, y: 232 };
  const randP = nP <= 2 ? 170 : nP <= 4 ? 95 : 64;
  const plants = verteile(nP, randP, B - randP).map((x) => ({ x, y: 66 }));
  const randB = nB <= 2 ? 200 : nB <= 3 ? 150 : 100;
  const batteries = verteile(nB, randB, B - randB).map((x) => ({ x, y: 404 }));
  const grid = hatNetz ? { x: 74, y: hub.y } : null;
  const consumers = verteile(nV, nV > 2 ? 150 : 180, nV > 2 ? 320 : 290).map((y) => ({ x: B - 74, y }));
  return { B, H, hub, plants, batteries, grid, consumers };
}

function kurve(a, b, achse) {
  // Weiche Kurve von a nach b. achse "v" = erst senkrecht, "h" = erst waagerecht.
  if (achse === "v") {
    const my = (a.y + b.y) / 2;
    return `M${a.x},${a.y} C${a.x},${my} ${b.x},${my} ${b.x},${b.y}`;
  }
  const mx = (a.x + b.x) / 2;
  return `M${a.x},${a.y} C${mx},${a.y} ${mx},${b.y} ${b.x},${b.y}`;
}

const R_HUB = 62;
const R_KNOTEN = 34;

/** Liefert alle Flusslinien als {id, d, farbe}. */
export function linien(config, lay) {
  const c = normalisiere(config);
  const out = [];
  const h = lay.hub;
  c.plants.forEach((p, i) => {
    const k = lay.plants[i];
    out.push({ id: `p${i}`, d: kurve({ x: k.x, y: k.y + R_KNOTEN + 2 }, { x: h.x + (k.x - h.x) * 0.18, y: h.y - R_HUB - 4 }, "v"), farbe: p.color });
  });
  c.batteries.forEach((b, i) => {
    const k = lay.batteries[i];
    out.push({ id: `b${i}`, d: kurve({ x: h.x + (k.x - h.x) * 0.18, y: h.y + R_HUB + 4 }, { x: k.x, y: k.y - 40 }, "v"), farbe: b.color });
  });
  if (lay.grid) out.push({ id: "g", d: kurve({ x: lay.grid.x + R_KNOTEN + 2, y: lay.grid.y }, { x: h.x - R_HUB - 4, y: h.y }, "h"), farbe: FARBEN.bezug });
  c.consumers.forEach((v, i) => {
    const k = lay.consumers[i];
    out.push({ id: `v${i}`, d: kurve({ x: h.x + R_HUB + 4, y: h.y + (k.y - h.y) * 0.25 }, { x: k.x - 30, y: k.y }, "h"), farbe: v.color });
  });
  return out;
}

const STIL = `
:host { display:block; }
ha-card, .karte {
  --sz-text: #eef3ff; --sz-leise: rgba(226,234,255,.62); --sz-linie: rgba(160,180,255,.13);
  --sz-flaeche: rgba(255,255,255,.045); --sz-rand: rgba(255,255,255,.09);
  display:block; position:relative; overflow:hidden; border-radius: var(--ha-card-border-radius, 22px);
  color: var(--sz-text);
  background:
    radial-gradient(120% 70% at 50% -10%, rgba(255,190,80,calc(.10 + .32*var(--sz-sonne,0))) 0%, transparent 55%),
    radial-gradient(80% 60% at 50% 110%, rgba(46,229,157,.10) 0%, transparent 60%),
    linear-gradient(180deg, #121a33 0%, #0a0f22 55%, #070a17 100%);
  font-family: var(--paper-font-body1_-_font-family, "Inter", "Segoe UI", system-ui, sans-serif);
  border: 1px solid rgba(255,255,255,.06);
  box-shadow: 0 18px 50px rgba(0,0,0,.35);
}
.karte.hell {
  --sz-text:#14203d; --sz-leise:rgba(20,32,61,.6); --sz-linie:rgba(20,40,120,.12);
  --sz-flaeche: rgba(20,40,120,.05); --sz-rand: rgba(20,40,120,.1);
  background:
    radial-gradient(120% 70% at 50% -10%, rgba(255,190,60,calc(.18 + .35*var(--sz-sonne,0))) 0%, transparent 55%),
    linear-gradient(180deg, #f7f9ff 0%, #eaf0ff 100%);
  border-color: rgba(20,40,120,.08); box-shadow: 0 12px 36px rgba(20,40,120,.12);
}
.sterne { position:absolute; inset:0; pointer-events:none; opacity: calc(.55 - .5*var(--sz-sonne,0)); }
.hell .sterne { display:none; }
.kopf { display:flex; align-items:center; gap:12px; padding:18px 22px 0; position:relative; }
.kopf h2 { margin:0; font-size:1.25rem; font-weight:650; letter-spacing:.2px; flex:1; }
.kopf .zeit { font-size:.8rem; color:var(--sz-leise); }
.pille { font-size:.72rem; padding:3px 9px; border-radius:99px; background:var(--sz-flaeche); border:1px solid var(--sz-rand); color:var(--sz-leise); display:inline-flex; align-items:center; gap:6px; }
.pille i { width:7px; height:7px; border-radius:50%; background:#2ee59d; box-shadow:0 0 8px #2ee59d; display:inline-block; }
.pille.aus i { background:#ff5c7a; box-shadow:0 0 8px #ff5c7a; }
.pille.warte i { background:#ffb300; box-shadow:0 0 8px #ffb300; }
svg.fluss { display:block; width:100%; height:auto; position:relative; }
.knoten-name { font-size:12.5px; fill:var(--sz-leise); font-weight:500; }
.knoten-wert { font-size:15px; fill:var(--sz-text); font-weight:700; font-variant-numeric: tabular-nums; }
.knoten-klein { font-size:11px; fill:var(--sz-leise); font-variant-numeric: tabular-nums; }
.hub-wert { font-size:22px; font-weight:750; fill:var(--sz-text); font-variant-numeric: tabular-nums; }
.hub-text { font-size:11.5px; fill:var(--sz-leise); letter-spacing:.6px; text-transform:uppercase; }
.bahn { fill:none; stroke:var(--sz-linie); stroke-width:3; stroke-linecap:round; }
.strom { fill:none; stroke-width:3; stroke-linecap:round; opacity:0; transition:opacity .6s; }
.strom.an { opacity:.55; }
.punkt { filter:url(#sz-glow); }
.offline { opacity:.38; }

.zahlen { display:grid; grid-template-columns: repeat(auto-fit, minmax(118px, 1fr)); gap:10px; padding: 0 18px 14px; position:relative; }
.zahl { background:var(--sz-flaeche); border:1px solid var(--sz-rand); border-radius:16px; padding:11px 13px; backdrop-filter: blur(6px); }
.zahl b { display:block; font-size:1.18rem; font-weight:720; font-variant-numeric: tabular-nums; letter-spacing:.2px; }
.zahl span { font-size:.74rem; color:var(--sz-leise); text-transform:uppercase; letter-spacing:.7px; }
.zahl .balken { height:5px; border-radius:9px; background:var(--sz-rand); margin-top:8px; overflow:hidden; }
.zahl .balken div { height:100%; border-radius:9px; transition: width .8s cubic-bezier(.2,.8,.2,1); }
.listen { display:grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap:10px; padding:0 18px 18px; position:relative; }
.liste { background:var(--sz-flaeche); border:1px solid var(--sz-rand); border-radius:16px; padding:12px 14px; }
.liste h3 { margin:0 0 8px; font-size:.74rem; color:var(--sz-leise); text-transform:uppercase; letter-spacing:.8px; font-weight:600; }
.zeile { display:grid; grid-template-columns: 10px 1fr auto; gap:4px 10px; align-items:center; padding:6px 0; cursor:pointer; }
.zeile + .zeile { border-top:1px solid var(--sz-rand); }
.zeile .farbe { width:10px; height:10px; border-radius:50%; }
.zeile .n { font-size:.9rem; font-weight:550; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.zeile .n small { color:var(--sz-leise); font-weight:400; margin-left:6px; }
.zeile .w { font-size:.9rem; font-weight:650; font-variant-numeric: tabular-nums; text-align:right; }
.zeile .leiste { grid-column: 2 / 4; height:4px; border-radius:9px; background:var(--sz-rand); overflow:hidden; }
.zeile .leiste div { height:100%; border-radius:9px; transition: width .8s cubic-bezier(.2,.8,.2,1); }
.reiter { display:flex; gap:8px; padding:14px 18px 0; overflow-x:auto; scrollbar-width:none; position:relative; }
.reiter::-webkit-scrollbar { display:none; }
.reiter button { font:inherit; font-size:.86rem; font-weight:600; color:var(--sz-leise); background:var(--sz-flaeche); border:1px solid var(--sz-rand);
  border-radius:99px; padding:8px 15px; cursor:pointer; display:inline-flex; align-items:center; gap:8px; white-space:nowrap; transition: all .25s; }
.reiter button i { width:9px; height:9px; border-radius:50%; background:var(--f); box-shadow:0 0 8px var(--f); }
.reiter button .summe { font-weight:800; color:var(--sz-text); }
.reiter button:hover { color:var(--sz-text); }
.reiter button.aktiv { color:var(--sz-text); border-color:var(--f); background: color-mix(in srgb, var(--f) 16%, transparent); box-shadow: 0 0 18px color-mix(in srgb, var(--f) 30%, transparent); }
.haeuser { display:grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap:10px; padding:0 18px 18px; position:relative; }
.hauskarte { background:var(--sz-flaeche); border:1px solid var(--sz-rand); border-top:3px solid var(--f); border-radius:16px; padding:12px 14px; cursor:pointer; transition: transform .2s, box-shadow .2s; }
.hauskarte:hover { transform: translateY(-2px); box-shadow: 0 10px 24px rgba(0,0,0,.25); }
.hauskarte h4 { margin:0 0 8px; font-size:1rem; display:flex; align-items:center; gap:8px; }
.hauskarte h4 small { margin-left:auto; font-weight:500; font-size:.72rem; color:var(--sz-leise); }
.hauskarte .werte { display:grid; grid-template-columns: 1fr 1fr; gap:6px 12px; font-size:.86rem; font-variant-numeric: tabular-nums; }
.hauskarte .werte span { color:var(--sz-leise); }
.hauskarte .werte b { font-weight:650; color:var(--sz-text); float:right; }
.hauskarte .balken { height:5px; border-radius:9px; background:var(--sz-rand); margin-top:10px; overflow:hidden; }
.hauskarte .balken div { height:100%; border-radius:9px; background:#2EE59D; transition: width .8s; }
.leer { padding: 28px 24px 34px; color:var(--sz-leise); text-align:center; position:relative; }
@media (max-width: 460px) { .kopf { padding: 14px 16px 0; } .zahlen, .listen { padding-left:12px; padding-right:12px; } }
@media (prefers-reduced-motion: reduce) { .strom { transition:none; } }
`;

const Basis = globalThis.HTMLElement ?? class {};

class SolarZentraleKarte extends Basis {
  static getConfigElement() {
    return document.createElement("solar-zentrale-card-editor");
  }

  static getStubConfig(hass) {
    const e = erkenne(hass?.states);
    if (!e.plants.length && !e.batteries.length) return { ...demoKonfig(), title: "Energie" };
    return { title: "Energie", ...e };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._abmelden = [];
    this._fluesse = new Map();
    this._letzt = 0;
    this._lauf = this._lauf.bind(this);
  }

  setConfig(config) {
    if (!config || typeof config !== "object") throw new Error("Ungültige Konfiguration");
    this._roh = config;
    this._haeuser = haeuser(config);
    const anzahl = this._haeuser.length;
    const start = config.start_view;
    if (this._ansicht === undefined || (this._ansicht !== "alle" && this._ansicht >= anzahl) || (this._ansicht === "alle" && anzahl < 2)) {
      this._ansicht = anzahl > 1 ? (Number.isInteger(start) && start < anzahl ? start : "alle") : 0;
    }
    this._waehle();
    this._abonniere();
    this._aktualisiere();
  }

  set hass(hass) {
    const hellVorher = this._hass?.themes?.darkMode;
    this._hass = hass;
    if (!this._config) return;
    if (!this._gebaut || this._t !== texte(this._sprache()) || (this._config.theme === "auto" && hellVorher !== hass?.themes?.darkMode)) this._aufbau();
    this._aktualisiere();
  }

  get hass() { return this._hass; }

  /** Setzt this._config auf die gerade gezeigte Ansicht (ein Haus oder alle). */
  _waehle() {
    const roh = this._roh;
    const gemeinsam = { servers: normalisiere(roh).servers, title: roh.title, theme: roh.theme, demo: roh.demo, show_lists: roh.show_lists };
    this._hausServer = undefined;
    if (this._ansicht === "alle") {
      this._bilanzen = this._haeuser.map(() => null);
      this._config = { ...gesamt(this._haeuser, this._haeuser.map((h) => bilanz(h, () => undefined))).cfg, ...gemeinsam };
    } else {
      this._config = { ...this._haeuser[this._ansicht], ...gemeinsam };
      this._hausServer = this._haeuser[this._ansicht].server;
    }
    this._gebaut = false;
    this._aufbau();
  }

  _zeige(ansicht) {
    if (ansicht === this._ansicht) return;
    this._ansicht = ansicht;
    this._waehle();
    this._aktualisiere();
  }

  getCardSize() {
    return 9;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: "auto" };
  }

  connectedCallback() {
    this._sichtbar = true;
    this._abonniere();
    if (this._config?.demo) this._demoTimer = setInterval(() => this._aktualisiere(), 1500);
    cancelAnimationFrame(this._raf);
    this._raf = requestAnimationFrame(this._lauf);
  }

  disconnectedCallback() {
    this._sichtbar = false;
    cancelAnimationFrame(this._raf);
    clearInterval(this._demoTimer);
    this._abmelden.forEach((f) => f());
    this._abmelden = [];
  }

  /* ---------------- Daten ---------------- */

  _server(id) {
    return this._config.servers.find((s) => s.id === id);
  }

  _fern(id) {
    const s = this._server(id);
    if (!s || !s.url || !s.token) return null;
    return FernServer.hole(s);
  }

  _abonniere() {
    if (!this._config || !this.isConnected) return;
    this._abmelden.forEach((f) => f());
    this._abmelden = [];
    if (this._config.demo) return;
    const bedarf = benoetigteEntitaeten(this._roh);
    for (const [sid, ids] of Object.entries(bedarf)) {
      if (!sid) continue;
      const f = this._fern(sid);
      if (!f) continue;
      let geplant = false;
      this._abmelden.push(
        f.beobachte(ids, () => {
          if (geplant) return;
          geplant = true;
          requestAnimationFrame(() => { geplant = false; this._aktualisiere(); });
        })
      );
    }
  }

  _lese = (server, id) => {
    if (id.startsWith("v.")) return this._virt?.[id];
    if (this._config.demo) {
      this._demo = this._demo && Date.now() - this._demoZeit < 1000 ? this._demo : ((this._demoZeit = Date.now()), demoZustaende());
      return this._demo[id];
    }
    if (!server) return this._hass?.states?.[id];
    const f = this._fern(server);
    return f?.states[id];
  };

  _serverStatus(id) {
    if (!id) return "ok";
    if (this._config.demo) return "ok";
    const f = this._fern(id);
    if (!f) return "fehler";
    return f.status === "ok" ? "ok" : f.status === "verbinde" || f.status === "neu" ? "warte" : "fehler";
  }

  /* ---------------- Aufbau ---------------- */

  _sprache() {
    return this._hass?.locale?.language || this._hass?.language || navigator.language || "de";
  }

  _aufbau() {
    if (!this._config) return;
    const c = this._config;
    const t = texte(this._sprache());
    this._t = t;
    const lay = anordnung(c);
    this._lay = lay;
    const leer = !c.plants.length && !c.batteries.length && !c.grid.power && !c.grid.power_import && !c.consumers.length;
    const hell = c.theme === "light" || (c.theme === "auto" && this._hass?.themes?.darkMode === false);

    const sterne = Array.from({ length: 40 }, (_, i) => {
      const x = (i * 37.3 + 11) % 100, y = (i * 61.8 + 7) % 60, r = 0.6 + (i % 3) * 0.45;
      return `radial-gradient(${r}px ${r}px at ${x.toFixed(1)}% ${y.toFixed(1)}%, rgba(255,255,255,${0.35 + (i % 5) / 9}) 99%, transparent 100%)`;
    }).join(",");

    const fl = linien(c, lay);
    const defs = `
      <defs>
        <filter id="sz-glow" x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="2.6" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="sz-weich" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
        <radialGradient id="sz-hub" cx="50%" cy="38%" r="70%">
          <stop offset="0%" stop-color="rgba(255,255,255,.16)"/><stop offset="100%" stop-color="rgba(255,255,255,.02)"/>
        </radialGradient>
        <radialGradient id="sz-knoten" cx="50%" cy="30%" r="75%">
          <stop offset="0%" stop-color="rgba(255,255,255,.13)"/><stop offset="100%" stop-color="rgba(255,255,255,.015)"/>
        </radialGradient>
        ${c.batteries.map((b, i) => `<clipPath id="sz-akku${i}"><rect x="-22" y="-30" width="44" height="60" rx="9"/></clipPath>`).join("")}
      </defs>`;

    const bahnen = fl.map((l) => `<path class="bahn" d="${l.d}"/><path class="strom" id="s-${l.id}" d="${l.d}" stroke="${l.farbe}"/><g id="d-${l.id}"></g>`).join("");

    const serverPille = (sid, x, y) => {
      if (!sid || sid === this._hausServer) return "";
      const s = this._server(sid);
      const name = esc(s?.name || sid);
      const w = Math.max(44, name.length * 6.2 + 22);
      return `<g transform="translate(${x - w / 2},${y})" id="sp-${esc(sid)}-${x | 0}">
        <rect width="${w}" height="17" rx="8.5" fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.12)"/>
        <circle class="sz-status" data-server="${esc(sid)}" cx="9" cy="8.5" r="3" fill="#2ee59d"/>
        <text x="16" y="12.2" class="knoten-klein" style="font-size:9.5px">${name}</text></g>`;
    };

    const anlagen = c.plants.map((p, i) => {
      const k = lay.plants[i];
      return `<g id="n-p${i}" transform="translate(${k.x},${k.y})">
        <circle r="${R_KNOTEN + 10}" fill="${p.color}" opacity="0" id="glow-p${i}" filter="url(#sz-weich)"/>
        <circle r="${R_KNOTEN}" fill="url(#sz-knoten)" stroke="${p.color}" stroke-width="2.4"/>
        <circle r="${R_KNOTEN - 5}" fill="none" stroke="${p.color}" stroke-opacity=".25" stroke-width="5"
          stroke-dasharray="0 999" transform="rotate(-90)" id="peak-p${i}" stroke-linecap="round"/>
        <g class="strahlen" id="ray-p${i}"><path d="${ICON.sonne}" fill="${p.color}" transform="translate(-9,-27) scale(.75)"/></g>
        <text class="knoten-wert" y="15" text-anchor="middle" id="w-p${i}">–</text>
        <text class="knoten-name" y="${R_KNOTEN + 17}" text-anchor="middle">${esc(p.name || `${t.sonne} ${i + 1}`)}</text>
        <text class="knoten-klein" y="${R_KNOTEN + 31}" text-anchor="middle" id="h-p${i}"></text>
        ${serverPille(p.server, 0, -R_KNOTEN - 24)}
      </g>`;
    }).join("");

    const speicher = c.batteries.map((b, i) => {
      const k = lay.batteries[i];
      return `<g id="n-b${i}" transform="translate(${k.x},${k.y})">
        <rect x="-26" y="-34" width="52" height="68" rx="12" fill="url(#sz-knoten)" stroke="${b.color}" stroke-width="2.4"/>
        <rect x="-9" y="-40" width="18" height="6" rx="2.5" fill="${b.color}"/>
        <g clip-path="url(#sz-akku${i})">
          <g id="fuell-b${i}" transform="translate(0,30)">
            <path id="welle-b${i}" fill="${b.color}" opacity=".85"
              d="M-60,0 Q-50,-5 -40,0 T-20,0 T0,0 T20,0 T40,0 T60,0 T80,0 V80 H-60 Z"/>
          </g>
        </g>
        <text class="knoten-wert" y="6" text-anchor="middle" id="soc-b${i}" style="font-size:14px">–</text>
        <text class="knoten-name" y="52" text-anchor="middle">${esc(b.name || `${t.akku} ${i + 1}`)}</text>
        <text class="knoten-klein" y="66" text-anchor="middle" id="w-b${i}"></text>
        ${serverPille(b.server, 0, 72)}
      </g>`;
    }).join("");

    const netz = lay.grid
      ? `<g id="n-g" transform="translate(${lay.grid.x},${lay.grid.y})">
          <circle r="${R_KNOTEN}" fill="url(#sz-knoten)" stroke="${FARBEN.bezug}" stroke-width="2.4" id="rand-g"/>
          <path d="${ICON.netz}" fill="${FARBEN.bezug}" transform="translate(-10,-25) scale(.85)" id="icon-g"/>
          <text class="knoten-wert" y="15" text-anchor="middle" id="w-g">–</text>
          <text class="knoten-name" y="${R_KNOTEN + 17}" text-anchor="middle" id="t-g">${t.netz}</text>
          ${serverPille(c.grid.server, 0, R_KNOTEN + 24)}
        </g>`
      : "";

    const verbraucher = c.consumers.map((v, i) => {
      const k = lay.consumers[i];
      return `<g id="n-v${i}" transform="translate(${k.x},${k.y})">
        <circle r="30" fill="url(#sz-knoten)" stroke="${v.color}" stroke-width="2.2"/>
        <path d="${ICON.blitz}" fill="${v.color}" transform="translate(-7,-19) scale(.6)"/>
        <text class="knoten-wert" y="11" text-anchor="middle" id="w-v${i}" style="font-size:12px">–</text>
        <text class="knoten-name" y="45" text-anchor="middle" style="font-size:11.5px">${esc(v.name || `${t.verbraucher} ${i + 1}`)}</text>
        ${serverPille(v.server, 0, -46)}
      </g>`;
    }).join("");

    const U = 2 * Math.PI * (R_HUB + 8);
    this._umfang = U;
    const hub = `<g id="n-h" transform="translate(${lay.hub.x},${lay.hub.y})">
        <circle r="${R_HUB + 22}" fill="rgba(140,170,255,.10)" filter="url(#sz-weich)"/>
        <circle r="${R_HUB + 8}" fill="none" stroke="var(--sz-linie)" stroke-width="7"/>
        <circle r="${R_HUB + 8}" fill="none" stroke="${FARBEN.anlagen[0]}" stroke-width="7" stroke-dasharray="0 ${U}" transform="rotate(-90)" id="mix-s" stroke-linecap="butt"/>
        <circle r="${R_HUB + 8}" fill="none" stroke="${FARBEN.speicher[0]}" stroke-width="7" stroke-dasharray="0 ${U}" transform="rotate(-90)" id="mix-b"/>
        <circle r="${R_HUB + 8}" fill="none" stroke="${FARBEN.bezug}" stroke-width="7" stroke-dasharray="0 ${U}" transform="rotate(-90)" id="mix-g"/>
        <circle r="${R_HUB}" fill="url(#sz-hub)" stroke="rgba(255,255,255,.18)" stroke-width="1.2"/>
        <path d="${ICON.haus}" fill="${FARBEN.haus}" opacity=".9" transform="translate(-13,-44) scale(1.08)"/>
        <text class="hub-wert" y="8" text-anchor="middle" id="w-h">–</text>
        <text class="hub-text" y="28" text-anchor="middle">${t.verbrauch}</text>
        ${serverPille(c.home.server, 0, R_HUB + 18)}
      </g>`;

    const titel = c.title === undefined ? t.titel : c.title;
    const alleServer = [...new Set([...c.plants, ...c.batteries, ...c.consumers, c.grid, c.home].map((x) => x.server).filter(Boolean))];
    const hs = this._haeuser || [];
    const reiter = hs.length > 1 ? `<div class="reiter" role="tablist">
        <button role="tab" data-ansicht="alle" class="${this._ansicht === "alle" ? "aktiv" : ""}" style="--f:#E8EEFF"><span class="summe">Σ</span>${t.alleHaeuser}</button>
        ${hs.map((h, i) => `<button role="tab" data-ansicht="${i}" class="${this._ansicht === i ? "aktiv" : ""}" style="--f:${h.color}"><i></i>${esc(h.name || `${t.haus} ${i + 1}`)}</button>`).join("")}
      </div>` : "";

    this.shadowRoot.innerHTML = `
      <style>${STIL}</style>
      <ha-card class="karte ${hell ? "hell" : ""}">
        <div class="sterne" style="background:${sterne}"></div>
        ${titel || c.demo || alleServer.length ? `<div class="kopf">
          <h2>${esc(titel || "")}</h2>
          ${c.demo ? `<span class="pille">${t.demo}</span>` : ""}
          ${alleServer.map((s) => `<span class="pille" data-kopf-server="${esc(s)}"><i></i>${esc(this._server(s)?.name || s)}</span>`).join("")}
        </div>` : ""}
        ${reiter}
        ${leer ? `<div class="leer">${t.keineDaten}</div>` : `
        <svg class="fluss" viewBox="0 0 ${lay.B} ${lay.H}" role="img" aria-label="${esc(t.titel)}">
          ${defs}${bahnen}${anlagen}${speicher}${netz}${verbraucher}${hub}
        </svg>
        <div class="zahlen" id="zahlen"></div>
        <div class="listen" id="listen"></div>`}
      </ha-card>`;

    this.shadowRoot.querySelectorAll("[data-ansicht]").forEach((b) =>
      b.addEventListener("click", () => this._zeige(b.dataset.ansicht === "alle" ? "alle" : Number(b.dataset.ansicht))));
    [...c.plants.map((x, i) => [`n-p${i}`, x]), ...c.batteries.map((x, i) => [`n-b${i}`, x])].forEach(([id, x]) => {
      if (x.haus === undefined) return;
      const el = this.shadowRoot.getElementById(id);
      if (!el) return;
      el.style.cursor = "pointer";
      el.addEventListener("click", () => this._zeige(x.haus));
    });
    this._fluesse = new Map();
    for (const l of fl) {
      const pfad = this.shadowRoot.getElementById(`s-${l.id}`);
      const g = this.shadowRoot.getElementById(`d-${l.id}`);
      let laenge = 300;
      try { laenge = pfad.getTotalLength() || 300; } catch (e) { /* jsdom */ }
      this._fluesse.set(l.id, { pfad, g, laenge, farbe: l.farbe, pos: Math.random() * laenge, tempo: 0, richtung: 1, punkte: [] });
    }
    this._gebaut = true;
    this.shadowRoot.querySelectorAll(".zeile[data-entity]").forEach(() => {});
  }

  _setzePunkte(f, n) {
    if (f.punkte.length === n) return;
    f.g.innerHTML = "";
    f.punkte = Array.from({ length: n }, () => {
      const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      c.setAttribute("r", "3.6");
      c.setAttribute("fill", f.farbe);
      c.setAttribute("class", "punkt");
      f.g.appendChild(c);
      return c;
    });
  }

  _lauf(zeit) {
    if (!this._sichtbar) return;
    const dt = this._letzt ? Math.min(0.1, (zeit - this._letzt) / 1000) : 0;
    this._letzt = zeit;
    const ruhig = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    for (const f of this._fluesse.values()) {
      if (!f.punkte.length) continue;
      f.pos = (f.pos + f.tempo * dt * (ruhig ? 0.25 : 1) * f.richtung + f.laenge) % f.laenge;
      const n = f.punkte.length;
      for (let i = 0; i < n; i++) {
        const s = (f.pos + (i * f.laenge) / n) % f.laenge;
        let p;
        try { p = f.pfad.getPointAtLength(s); } catch (e) { continue; }
        f.punkte[i].setAttribute("cx", p.x.toFixed(1));
        f.punkte[i].setAttribute("cy", p.y.toFixed(1));
        // Am Anfang und Ende weich ein- und ausblenden
        const rand = Math.min(s, f.laenge - s);
        f.punkte[i].setAttribute("opacity", Math.min(1, rand / 18).toFixed(2));
      }
    }
    // Sonnenstrahlen drehen
    if (this._strahlen) {
      for (const [el, tempo] of this._strahlen) {
        el._winkel = ((el._winkel || 0) + tempo * dt * (ruhig ? 0 : 1)) % 360;
        el.setAttribute("transform", `rotate(${el._winkel.toFixed(1)} 0 -18)`);
      }
    }
    // Akku-Wellen
    if (this._wellen) {
      for (const [el, tempo] of this._wellen) {
        el._x = ((el._x || 0) + tempo * dt * (ruhig ? 0 : 1)) % 40;
        el.setAttribute("transform", `translate(${(-el._x).toFixed(1)},0)`);
      }
    }
    this._raf = requestAnimationFrame(this._lauf);
  }

  _fluss(id, w, umkehren) {
    const f = this._fluesse.get(id);
    if (!f) return;
    const x = fluss(w);
    f.tempo = x.tempo;
    f.richtung = umkehren ? -1 : 1;
    f.pfad.classList.toggle("an", x.aktiv);
    this._setzePunkte(f, x.punkte);
  }

  /* ---------------- Werte eintragen ---------------- */

  _aktualisiere() {
    if (!this._config || !this._gebaut) return;
    const c = this._config;
    if (this._ansicht === "alle") {
      this._bilanzen = this._haeuser.map((h) => bilanz(h, this._lese));
      this._virt = gesamt(this._haeuser, this._bilanzen).st;
    }
    const root = this.shadowRoot;
    if (!root.getElementById("w-h")) return;
    const t = this._t;
    const sp = this._sprache();
    const b = bilanz(c, this._lese);
    const L = (w) => formatLeistung(w, sp);
    const set = (id, txt) => { const el = root.getElementById(id); if (el && el.textContent !== txt) el.textContent = txt; };

    // Himmel
    const peak = b.plants.reduce((s, p) => s + (Number(p.peak) || 0), 0) * 1000;
    const sonne = peak > 0 ? Math.min(1, b.solar / peak) : Math.min(1, b.solar / 8000);
    root.querySelector(".karte")?.style.setProperty("--sz-sonne", sonne.toFixed(2));

    this._strahlen = [];
    b.plants.forEach((p, i) => {
      set(`w-p${i}`, p.w === null ? "–" : L(p.w));
      set(`h-p${i}`, p.heute !== null ? `${formatEnergie(p.heute, sp)} ${t.heute}` : "");
      const glow = root.getElementById(`glow-p${i}`);
      if (glow) glow.setAttribute("opacity", (p.anteilPeak ?? Math.min(1, (p.w || 0) / 5000)) * 0.55);
      const ring = root.getElementById(`peak-p${i}`);
      if (ring) {
        const u = 2 * Math.PI * (R_KNOTEN - 5);
        ring.setAttribute("stroke-dasharray", `${(p.anteilPeak || 0) * u} ${u}`);
      }
      const ray = root.getElementById(`ray-p${i}`);
      if (ray && (p.w || 0) > 10) this._strahlen.push([ray, 6 + 30 * Math.log10(1 + (p.w || 0) / 500)]);
      this._fluss(`p${i}`, p.w, false);
      root.getElementById(`n-p${i}`)?.classList.toggle("offline", this._serverStatus(p.server) !== "ok" || p.w === null);
    });

    this._wellen = [];
    b.batteries.forEach((x, i) => {
      set(`soc-b${i}`, x.soc === null ? "–" : `${Math.round(x.soc)} %`);
      const zustand = x.w === null ? "" : Math.abs(x.w) < 10 ? t.ruhe : `${x.w < 0 ? "▲" : "▼"} ${L(x.w)}`;
      const rest = formatDauer(x.restStunden);
      set(`w-b${i}`, rest ? `${zustand} · ${x.w < 0 ? t.vollIn : t.leerIn} ${rest}` : zustand);
      const fuell = root.getElementById(`fuell-b${i}`);
      if (fuell) fuell.setAttribute("transform", `translate(0,${(30 - ((x.soc ?? 0) / 100) * 60).toFixed(1)})`);
      const welle = root.getElementById(`welle-b${i}`);
      if (welle) this._wellen.push([welle, Math.abs(x.w || 0) > 10 ? 14 + Math.log10(1 + Math.abs(x.w) / 100) * 10 : 4]);
      // Linie geht vom Haus zum Akku: laden = vorwärts, entladen = rückwärts
      this._fluss(`b${i}`, x.w, (x.w || 0) > 0);
      root.getElementById(`n-b${i}`)?.classList.toggle("offline", this._serverStatus(x.server) !== "ok" || x.soc === null);
    });

    if (this._lay.grid) {
      const gw = b.grid.w;
      const raus = (gw || 0) < 0;
      set("w-g", gw === null ? "–" : L(gw));
      set("t-g", Math.abs(gw || 0) < 10 ? t.netz : raus ? t.einspeisung : t.bezug);
      const farbe = raus ? FARBEN.einspeisung : FARBEN.bezug;
      root.getElementById("rand-g")?.setAttribute("stroke", farbe);
      root.getElementById("icon-g")?.setAttribute("fill", farbe);
      const f = this._fluesse.get("g");
      if (f && f.farbe !== farbe) {
        f.farbe = farbe;
        f.pfad.setAttribute("stroke", farbe);
        f.punkte.forEach((p) => p.setAttribute("fill", farbe));
      }
      this._fluss("g", gw, raus);
      root.getElementById("n-g")?.classList.toggle("offline", this._serverStatus(c.grid.server) !== "ok" || gw === null);
    }

    b.consumers.forEach((v, i) => {
      set(`w-v${i}`, v.w === null ? "–" : L(v.w));
      this._fluss(`v${i}`, v.w, false);
      root.getElementById(`n-v${i}`)?.classList.toggle("offline", this._serverStatus(v.server) !== "ok" || v.w === null);
    });

    set("w-h", L(b.home.w));
    const U = this._umfang;
    let start = 0;
    for (const [id, anteil] of [["mix-s", b.mix.sonne], ["mix-b", b.mix.speicher], ["mix-g", b.mix.netz]]) {
      const el = root.getElementById(id);
      if (!el) continue;
      const len = anteil * U;
      el.setAttribute("stroke-dasharray", `${Math.max(0, len - (len > 6 ? 3 : 0)).toFixed(1)} ${U}`);
      el.setAttribute("stroke-dashoffset", (-start).toFixed(1));
      start += len;
    }

    // Serverstatus
    root.querySelectorAll("[data-kopf-server]").forEach((el) => {
      const s = this._serverStatus(el.dataset.kopfServer);
      el.classList.toggle("aus", s === "fehler");
      el.classList.toggle("warte", s === "warte");
      const f = this._fern(el.dataset.kopfServer);
      el.title = f?.fehler || "";
    });
    root.querySelectorAll(".sz-status").forEach((el) => {
      const s = this._serverStatus(el.dataset.server);
      el.setAttribute("fill", s === "ok" ? "#2ee59d" : s === "warte" ? "#ffb300" : "#ff5c7a");
    });

    // Kennzahlen
    const prozent = (x) => (x === null ? "–" : `${Math.round(x * 100)} %`);
    const kachel = (wert, name, anteil, farbe) => `<div class="zahl"><span>${name}</span><b>${wert}</b>${
      anteil !== undefined ? `<div class="balken"><div style="width:${Math.round((anteil || 0) * 100)}%;background:${farbe}"></div></div>` : ""}</div>`;
    const zahlen = root.getElementById("zahlen");
    if (zahlen) {
      const k = [];
      if (c.plants.length) k.push(kachel(L(b.solar), t.erzeugung, peak > 0 ? b.solar / peak : undefined, FARBEN.anlagen[0]));
      if (b.heute !== null) k.push(kachel(formatEnergie(b.heute, sp), `${t.erzeugung} ${t.heute}`));
      k.push(kachel(prozent(b.autarkie), t.autarkie, b.autarkie ?? 0, "#2EE59D"));
      if (c.plants.length && (c.grid.power || c.grid.power_export)) k.push(kachel(prozent(b.eigenverbrauch), t.eigenverbrauch, b.eigenverbrauch ?? 0, "#4FC3FF"));
      if (b.socMittel !== null) k.push(kachel(`${Math.round(b.socMittel)} %`, t.speicher, b.socMittel / 100, FARBEN.speicher[0]));
      const html = k.join("");
      if (zahlen._html !== html) { zahlen.innerHTML = html; zahlen._html = html; }
    }

    const listen = root.getElementById("listen");
    if (listen && c.show_lists !== false) {
      const zeile = (farbe, name, klein, wert, anteil, server, entity) =>
        `<div class="zeile" data-server="${esc(server || "")}" data-entity="${esc(entity || "")}"><span class="farbe" style="background:${farbe};box-shadow:0 0 10px ${farbe}"></span>
        <span class="n">${esc(name)}${klein ? `<small>${esc(klein)}</small>` : ""}</span><span class="w">${wert}</span>
        <span class="leiste"><div style="width:${Math.round(Math.max(0, Math.min(1, anteil || 0)) * 100)}%;background:${farbe}"></div></span></div>`;
      const teile = [];
      if (this._ansicht === "alle") {
        listen.className = "haeuser";
        this._haeuser.forEach((h, i) => {
          const hb = this._bilanzen[i];
          if (!hb) return;
          const srv = h.server ? this._server(h.server)?.name || h.server : "";
          const netzTxt = hb.grid.w === null ? "–" : `${hb.grid.w < -10 ? "↗ " : hb.grid.w > 10 ? "↙ " : ""}${L(hb.grid.w)}`;
          teile.push(`<div class="hauskarte" data-haus="${i}" style="--f:${h.color}">
            <h4><span class="farbe" style="width:10px;height:10px;border-radius:50%;background:${h.color};box-shadow:0 0 10px ${h.color}"></span>${esc(h.name || `${t.haus} ${i + 1}`)}${srv ? `<small>${esc(srv)}</small>` : ""}</h4>
            <div class="werte">
              <span>☀️ ${t.sonne}<b>${h.plants.length ? L(hb.solar) : "–"}</b></span>
              <span>🏠 ${t.haus}<b>${L(hb.home.w)}</b></span>
              <span>🔋 ${t.akku}<b>${hb.socMittel === null ? "–" : `${Math.round(hb.socMittel)} %`}</b></span>
              <span>⚡ ${t.netzKurz}<b>${netzTxt}</b></span>
              ${hb.heute !== null ? `<span>📅 ${t.heute}<b>${formatEnergie(hb.heute, sp)}</b></span>` : ""}
              <span>${t.autarkie}<b>${prozent(hb.autarkie)}</b></span>
            </div>
            <div class="balken"><div style="width:${Math.round((hb.autarkie || 0) * 100)}%"></div></div>
          </div>`);
        });
        const html = teile.join("");
        if (listen._html !== html) {
          listen.innerHTML = html;
          listen._html = html;
          listen.querySelectorAll("[data-haus]").forEach((z) => z.addEventListener("click", () => this._zeige(Number(z.dataset.haus))));
        }
        return;
      }
      listen.className = "listen";
      if (b.plants.length > 1) {
        teile.push(`<div class="liste"><h3>${t.anlagen}</h3>${b.plants.map((p, i) => zeile(p.color, p.name || `${t.sonne} ${i + 1}`,
          [p.heute !== null ? `${formatEnergie(p.heute, sp)} ${t.heute}` : "", p.server && p.server !== this._hausServer ? this._server(p.server)?.name || p.server : ""].filter(Boolean).join(" · "),
          p.w === null ? "–" : L(p.w), p.anteilPeak ?? (b.solar > 0 ? (p.w || 0) / b.solar : 0), p.server, p.power)).join("")}</div>`);
      }
      if (b.batteries.length > 1) {
        teile.push(`<div class="liste"><h3>${t.speicher}</h3>${b.batteries.map((x, i) => zeile(x.color, x.name || `${t.akku} ${i + 1}`,
          [x.w === null ? "" : Math.abs(x.w) < 10 ? t.ruhe : `${x.w < 0 ? t.laden : t.entladen} ${L(x.w)}`, x.server && x.server !== this._hausServer ? this._server(x.server)?.name || x.server : ""].filter(Boolean).join(" · "),
          x.soc === null ? "–" : `${Math.round(x.soc)} %`, (x.soc || 0) / 100, x.server, x.soc)).join("")}</div>`);
      }
      const html = teile.join("");
      if (listen._html !== html) {
        listen.innerHTML = html;
        listen._html = html;
        listen.querySelectorAll(".zeile").forEach((z) => z.addEventListener("click", () => this._details(z.dataset.server, z.dataset.entity)));
      }
    }
  }

  _details(server, entity) {
    if (!entity || server || this._config.demo) return;
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: entity }, bubbles: true, composed: true }));
  }
}

/* ------------------------------------------------------------------ */
/* Editor                                                              */
/* ------------------------------------------------------------------ */

const ED = {
  de: {
    allgemein: "Allgemein", titel: "Überschrift", stil: "Aussehen", dunkel: "Nachthimmel (dunkel)", hell: "Hell", auto: "Wie das HA-Design",
    anlagen: "Solaranlagen", speicher: "Speicher", netz: "Stromnetz", haus: "Hausverbrauch", verbraucher: "Große Verbraucher", server: "Andere Home-Assistant-Server",
    neu: "hinzufügen", entfernen: "Entfernen", hoch: "Nach oben", name: "Name", farbe: "Farbe",
    leistung: "Leistung (W oder kW)", ertrag: "Ertrag heute (kWh, optional)", peak: "Spitzenleistung in kWp (optional)",
    soc: "Ladestand (%)", akkuLeistung: "Leistung (W oder kW)", kapazitaet: "Kapazität in kWh (optional, für \"voll in …\")",
    vorzeichen: "Positiver Wert bedeutet", entladenPos: "Entladen", ladenPos: "Laden",
    zweiSensoren: "Zwei getrennte Sensoren", laden: "Ladeleistung", entladen: "Entladeleistung",
    netzLeistung: "Netzleistung (W oder kW)", bezugPos: "Bezug aus dem Netz", einspeisungPos: "Einspeisung ins Netz",
    bezug: "Bezugsleistung", einspeisung: "Einspeiseleistung",
    hausLeistung: "Hausverbrauch (optional, sonst wird er berechnet)",
    quelle: "Von welchem Server?", lokal: "Dieses Home Assistant",
    serverName: "Name (z. B. Ferienhaus)", url: "Adresse (z. B. https://ferienhaus.duckdns.org:8123)", token: "Langlebiger Zugriffstoken",
    tokenHilfe: "Im anderen Home Assistant: Profil → Sicherheit → Langlebige Zugriffstoken → Token erstellen. Der Token steht danach in der Dashboard-Konfiguration – lege dort am besten einen eigenen Benutzer ohne Adminrechte an.",
    testen: "Verbindung testen", verbunden: "Verbunden", entitaeten: "Entitäten", fehler: "Fehler",
    automatisch: "Automatisch suchen", gefunden: "gefunden", nichtsGefunden: "Keine passenden Sensoren gefunden.",
    demo: "Demo-Daten zeigen", listen: "Listen unter der Grafik zeigen",
    lade: "Lade Entitäten vom Server …", eingeben: "Entität eintippen oder wählen",
    leerHinweis: "Noch keine Einträge.",
    hausWort: "Haus", neuHaus: "Haus", weiteresHaus: "Weiteres Haus (mehrere Häuser zusammenführen)",
    hausName: "Name des Hauses", hausServer: "Standard-Server für dieses Haus", hausEntfernen: "Haus entfernen",
    hausHilfe: "Alles darunter gehört zu diesem Haus. Anlagen nehmen automatisch den Standard-Server des Hauses, außer du wählst bei einer Anlage etwas anderes.",
    mehrereHilfe: "Mehrere Häuser? Mit „Weiteres Haus“ legst du sie an. Die Karte zeigt dann eine Gesamtansicht und jedes Haus einzeln.",
    neuAnlage: "Anlage", neuSpeicher: "Speicher", neuVerbraucher: "Verbraucher", neuServer: "Server", nichtsNeues: "Alles Gefundene ist schon eingetragen.",
  },
  en: {
    allgemein: "General", titel: "Title", stil: "Look", dunkel: "Night sky (dark)", hell: "Light", auto: "Follow HA theme",
    anlagen: "Solar plants", speicher: "Batteries", netz: "Grid", haus: "Home consumption", verbraucher: "Large consumers", server: "Other Home Assistant servers",
    neu: "add", entfernen: "Remove", hoch: "Move up", name: "Name", farbe: "Colour",
    leistung: "Power (W or kW)", ertrag: "Energy today (kWh, optional)", peak: "Peak power in kWp (optional)",
    soc: "State of charge (%)", akkuLeistung: "Power (W or kW)", kapazitaet: "Capacity in kWh (optional, for \"full in …\")",
    vorzeichen: "A positive value means", entladenPos: "Discharging", ladenPos: "Charging",
    zweiSensoren: "Two separate sensors", laden: "Charge power", entladen: "Discharge power",
    netzLeistung: "Grid power (W or kW)", bezugPos: "Import from grid", einspeisungPos: "Export to grid",
    bezug: "Import power", einspeisung: "Export power",
    hausLeistung: "Home consumption (optional, otherwise calculated)",
    quelle: "Which server?", lokal: "This Home Assistant",
    serverName: "Name (e.g. holiday home)", url: "Address (e.g. https://holiday.duckdns.org:8123)", token: "Long-lived access token",
    tokenHilfe: "In the other Home Assistant: Profile → Security → Long-lived access tokens → Create token. The token is stored in the dashboard config – best create a dedicated non-admin user there.",
    testen: "Test connection", verbunden: "Connected", entitaeten: "entities", fehler: "Error",
    automatisch: "Find automatically", gefunden: "found", nichtsGefunden: "No matching sensors found.",
    demo: "Show demo data", listen: "Show lists below the graphic",
    lade: "Loading entities from server …", eingeben: "Type or pick an entity",
    leerHinweis: "No entries yet.",
    hausWort: "Home", neuHaus: "Home", weiteresHaus: "Another home (combine several homes)",
    hausName: "Name of the home", hausServer: "Default server for this home", hausEntfernen: "Remove home",
    hausHilfe: "Everything below belongs to this home. Entries use the home's default server unless you pick another one.",
    mehrereHilfe: "Several homes? Use “Another home” to add them. The card then shows a combined view plus each home on its own.",
    neuAnlage: "Plant", neuSpeicher: "Battery", neuVerbraucher: "Consumer", neuServer: "Server", nichtsNeues: "Everything found is already set up.",
  },
};

const EDITOR_STIL = `
:host { display:block; }
.abschnitt { border:1px solid var(--divider-color, #ddd); border-radius:14px; margin:0 0 12px; overflow:hidden; background: var(--card-background-color); }
.abschnitt > summary { list-style:none; cursor:pointer; padding:13px 16px; font-weight:600; display:flex; align-items:center; gap:10px; }
.abschnitt > summary::-webkit-details-marker { display:none; }
.abschnitt > summary::after { content:"›"; margin-left:auto; transition: transform .2s; font-size:1.3em; opacity:.6; }
.abschnitt[open] > summary::after { transform: rotate(90deg); }
.abschnitt > summary .anzahl { font-size:.78em; background: var(--secondary-background-color); border-radius:99px; padding:1px 8px; font-weight:500; }
.inhalt { padding: 0 14px 14px; }
.eintrag { border:1px solid var(--divider-color, #ddd); border-left:5px solid var(--farbe, #888); border-radius:12px; padding:10px 12px 4px; margin: 0 0 10px; }
.eintrag-kopf { display:flex; align-items:center; gap:8px; margin-bottom:6px; }
.eintrag-kopf input[type=color] { width:34px; height:34px; border:none; border-radius:10px; padding:0; background:none; cursor:pointer; }
.eintrag-kopf .titel { flex:1; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
button.knopf { font: inherit; border:none; cursor:pointer; border-radius:10px; padding:8px 14px; background: var(--primary-color, #03a9f4); color: var(--text-primary-color, #fff); font-weight:600; }
button.knopf.leise { background: var(--secondary-background-color, #eee); color: var(--primary-text-color); }
button.symbol { font: inherit; border:none; background:none; cursor:pointer; padding:6px; border-radius:8px; color: var(--secondary-text-color); font-size:1.05em; }
button.symbol:hover { background: var(--secondary-background-color); }
.knopfreihe { display:flex; gap:8px; flex-wrap:wrap; }
.hinweis { font-size:.85em; color: var(--secondary-text-color); margin: 6px 0 10px; line-height:1.4; }
.status { font-size:.88em; margin: 4px 0 8px; }
.haeuser-leiste { display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin: 4px 0 10px; }
.hauschip { font: inherit; font-weight:600; cursor:pointer; border-radius:99px; padding:7px 14px; border:2px solid var(--divider-color, #ddd); background: var(--card-background-color); color: var(--primary-text-color); display:inline-flex; align-items:center; gap:8px; }
.hauschip i { width:10px; height:10px; border-radius:50%; background: var(--farbe); }
.hauschip.aktiv { border-color: var(--farbe); background: color-mix(in srgb, var(--farbe) 14%, var(--card-background-color)); }
.status.ok { color: var(--success-color, #2e7d32); } .status.fehler { color: var(--error-color, #c62828); }
`;

class SolarZentraleEditor extends Basis {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._offen = new Set(["anlagen"]);
    this._h = 0;
    this._fernListen = {};
    this._fernStatus = {};
  }

  set hass(hass) {
    const erst = !this._hass;
    this._hass = hass;
    this.shadowRoot.querySelectorAll("ha-form").forEach((f) => (f.hass = hass));
    if (erst) this._zeichne();
  }

  setConfig(config) {
    this._config = JSON.parse(JSON.stringify(config || {}));
    const k = this._struktur();
    if (k !== this._zuletzt) this._zeichne();
    else this._formulareAuffrischen();
  }

  get _t() {
    return String(this._hass?.locale?.language || this._hass?.language || "de").startsWith("de") ? ED.de : ED.en;
  }

  _klon() {
    return JSON.parse(JSON.stringify(this._config || {}));
  }

  /** Das gerade bearbeitete Haus (oder die Karte selbst, wenn es nur ein Haus gibt). */
  _ziel(c = this._config) {
    if (Array.isArray(c.houses) && c.houses.length) {
      this._h = Math.min(this._h, c.houses.length - 1);
      return c.houses[this._h];
    }
    return c;
  }

  _hausServer() {
    const z = this._ziel();
    return z !== this._config && z.server && z.server !== "_lokal" ? z.server : "";
  }

  _effektiv(x) {
    const srv = x?.server || this._hausServer();
    return srv && srv !== "_lokal" ? srv : "";
  }

  _struktur() {
    const c = this._ziel(this._config || {});
    const n = (l) => (Array.isArray(l) ? l.map((x) => `${x.server || ""}:${x.power_charge !== undefined || x.power_import !== undefined ? 2 : 1}`).join(",") : "");
    return JSON.stringify([n(c.plants), n(c.batteries), n(c.consumers), c.grid?.server, c.grid?.power_import !== undefined, c.home?.server,
      (this._config.servers || []).map((s) => s.id).join(","), [...this._offen].join(","), this._h, (this._config.houses || []).map((h) => `${h.server || ""}`).join(","), Object.keys(this._fernListen).join(","), JSON.stringify(this._fernStatus)]);
  }

  _melde() {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true }));
  }

  async _helfer() {
    if (customElements.get("ha-form") && customElements.get("ha-entity-picker")) return;
    try {
      const h = await window.loadCardHelpers?.();
      const k = await h?.createCardElement({ type: "entities", entities: [] });
      await k?.constructor?.getConfigElement?.();
    } catch (e) { /* egal */ }
  }

  /* ---- Schemas ---- */

  _entitaet(server, filter) {
    if (!server) return { entity: { filter: { domain: "sensor", ...(filter || {}) } } };
    const liste = this._fernListen[server];
    if (!liste) {
      this._ladeFern(server);
      return { text: {} };
    }
    const opts = liste
      .filter((s) => s.entity_id.startsWith("sensor.") && (!filter?.device_class || s.attributes?.device_class === filter.device_class || !s.attributes?.device_class))
      .map((s) => ({ value: s.entity_id, label: `${s.attributes?.friendly_name || s.entity_id} (${s.state}${s.attributes?.unit_of_measurement ? " " + s.attributes.unit_of_measurement : ""})` }))
      .sort((a, b) => a.label.localeCompare(b.label));
    return { select: { options: opts, mode: "dropdown", custom_value: true } };
  }

  _quelle() {
    const t = this._t;
    const servers = this._config.servers || [];
    if (!servers.length) return [];
    return [{ name: "server", label: t.quelle, selector: { select: { mode: "dropdown", options: [{ value: "_lokal", label: t.lokal }, ...servers.map((s) => ({ value: s.id, label: s.name || s.id }))] } } }];
  }

  _schema(art, x) {
    const t = this._t;
    const s = this._effektiv(x);
    if (art === "haus") {
      const servers = this._config.servers || [];
      return [
        { name: "name", label: t.hausName, selector: { text: {} } },
        ...(servers.length ? [{ name: "server", label: t.hausServer, selector: { select: { mode: "dropdown", options: [{ value: "_lokal", label: t.lokal }, ...servers.map((v) => ({ value: v.id, label: v.name || v.id }))] } } }] : []),
      ];
    }
    if (art === "plants") {
      return [
        { name: "name", label: t.name, selector: { text: {} } },
        ...this._quelle(),
        { name: "power", label: t.leistung, selector: this._entitaet(s, { device_class: "power" }) },
        { name: "energy_today", label: t.ertrag, selector: this._entitaet(s, { device_class: "energy" }) },
        { name: "peak", label: t.peak, selector: { number: { min: 0, max: 10000, step: 0.1, mode: "box", unit_of_measurement: "kWp" } } },
      ];
    }
    if (art === "batteries") {
      const zwei = x.power_charge !== undefined || x.power_discharge !== undefined;
      return [
        { name: "name", label: t.name, selector: { text: {} } },
        ...this._quelle(),
        { name: "soc", label: t.soc, selector: this._entitaet(s, { device_class: "battery" }) },
        { name: "_zwei", label: t.zweiSensoren, selector: { boolean: {} } },
        ...(zwei
          ? [
              { name: "power_charge", label: t.laden, selector: this._entitaet(s, { device_class: "power" }) },
              { name: "power_discharge", label: t.entladen, selector: this._entitaet(s, { device_class: "power" }) },
            ]
          : [
              { name: "power", label: t.akkuLeistung, selector: this._entitaet(s, { device_class: "power" }) },
              { name: "_vz", label: t.vorzeichen, selector: { select: { mode: "list", options: [{ value: "entladen", label: t.entladenPos }, { value: "laden", label: t.ladenPos }] } } },
            ]),
        { name: "capacity", label: t.kapazitaet, selector: { number: { min: 0, max: 10000, step: 0.1, mode: "box", unit_of_measurement: "kWh" } } },
      ];
    }
    if (art === "consumers") {
      return [
        { name: "name", label: t.name, selector: { text: {} } },
        ...this._quelle(),
        { name: "power", label: t.leistung, selector: this._entitaet(s, { device_class: "power" }) },
      ];
    }
    if (art === "grid") {
      const zwei = x.power_import !== undefined || x.power_export !== undefined;
      return [
        ...this._quelle(),
        { name: "_zwei", label: t.zweiSensoren, selector: { boolean: {} } },
        ...(zwei
          ? [
              { name: "power_import", label: t.bezug, selector: this._entitaet(s, { device_class: "power" }) },
              { name: "power_export", label: t.einspeisung, selector: this._entitaet(s, { device_class: "power" }) },
            ]
          : [
              { name: "power", label: t.netzLeistung, selector: this._entitaet(s, { device_class: "power" }) },
              { name: "_vz", label: t.vorzeichen, selector: { select: { mode: "list", options: [{ value: "bezug", label: t.bezugPos }, { value: "einspeisung", label: t.einspeisungPos }] } } },
            ]),
      ];
    }
    if (art === "home") {
      return [...this._quelle(), { name: "power", label: t.hausLeistung, selector: this._entitaet(s, { device_class: "power" }) }];
    }
    if (art === "servers") {
      return [
        { name: "name", label: t.serverName, selector: { text: {} } },
        { name: "url", label: t.url, selector: { text: { type: "url" } } },
        { name: "token", label: t.token, selector: { text: { type: "password" } } },
      ];
    }
    if (art === "allgemein") {
      return [
        { name: "title", label: t.titel, selector: { text: {} } },
        { name: "theme", label: t.stil, selector: { select: { mode: "dropdown", options: [{ value: "dark", label: t.dunkel }, { value: "light", label: t.hell }, { value: "auto", label: t.auto }] } } },
        { name: "show_lists", label: t.listen, selector: { boolean: {} } },
        { name: "demo", label: t.demo, selector: { boolean: {} } },
      ];
    }
    return [];
  }

  /** Formularwerte <-> Konfiguration (Hilfsfelder _zwei und _vz). */
  _formDaten(art, x) {
    const d = { ...x };
    if (art !== "allgemein" && art !== "servers" && (this._config.servers || []).length) d.server = art === "haus" ? x.server || "_lokal" : x.server || this._hausServer() || "_lokal";
    if (art === "batteries") {
      d._zwei = x.power_charge !== undefined || x.power_discharge !== undefined;
      d._vz = x.charge_positive ? "laden" : "entladen";
    }
    if (art === "grid") {
      d._zwei = x.power_import !== undefined || x.power_export !== undefined;
      d._vz = x.export_positive ? "einspeisung" : "bezug";
    }
    if (art === "allgemein") {
      d.theme = d.theme || "dark";
      d.show_lists = d.show_lists !== false;
      d.demo = !!d.demo;
    }
    return d;
  }

  _ausForm(art, alt, v) {
    const x = { ...v };
    if (art === "batteries") {
      const zwei = !!x._zwei;
      if (zwei) {
        delete x.power; delete x.charge_positive;
        x.power_charge = x.power_charge ?? "";
        x.power_discharge = x.power_discharge ?? "";
      } else {
        delete x.power_charge; delete x.power_discharge;
        if (x._vz === "laden") x.charge_positive = true; else delete x.charge_positive;
      }
    }
    if (art === "grid") {
      const zwei = !!x._zwei;
      if (zwei) {
        delete x.power; delete x.export_positive;
        x.power_import = x.power_import ?? "";
        x.power_export = x.power_export ?? "";
      } else {
        delete x.power_import; delete x.power_export;
        if (x._vz === "einspeisung") x.export_positive = true; else delete x.export_positive;
      }
    }
    delete x._zwei; delete x._vz;
    for (const k of Object.keys(x)) if (x[k] === "" && !["power_charge", "power_discharge", "power_import", "power_export"].includes(k)) delete x[k];
    if (art === "haus") {
      if (!x.server || x.server === "_lokal") delete x.server;
    } else if (!x.server || x.server === (this._hausServer() || "_lokal") || (x.server === "_lokal" && !this._hausServer())) delete x.server;
    return x;
  }

  /* ---- Fernserver ---- */

  async _ladeFern(id, zeigen) {
    const s = (this._config.servers || []).find((x) => x.id === id);
    if (!s || !s.url || !s.token) {
      if (zeigen) { this._fernStatus[id] = { ok: false, text: "URL/Token fehlt" }; this._zeichne(); }
      return;
    }
    if (this._laedt?.[id]) return;
    this._laedt = { ...(this._laedt || {}), [id]: true };
    try {
      const f = FernServer.hole(s);
      const liste = await f.alleZustaende();
      this._fernListen[id] = liste;
      this._fernStatus[id] = { ok: true, text: `${this._t.verbunden} · ${liste.length} ${this._t.entitaeten}` };
    } catch (e) {
      this._fernStatus[id] = { ok: false, text: `${this._t.fehler}: ${e.message || e}` };
    }
    this._laedt[id] = false;
    this._zeichne();
  }

  /* ---- Zeichnen ---- */

  async _zeichne() {
    if (!this._config || !this._hass) return;
    await this._helfer();
    const t = this._t;
    const c = this._config;
    const z = this._ziel();
    const mehr = Array.isArray(c.houses) && c.houses.length > 0;
    const offen = (k) => (this._offen.has(k) ? "open" : "");
    const anzahl = (l) => `<span class="anzahl">${(l || []).length}</span>`;
    const eintraege = (art) => {
      const q = art === "servers" ? c : z;
      const l = q[art] || [];
      if (!l.length) return `<div class="hinweis">${t.leerHinweis}</div>`;
      return l.map((x, i) => `<div class="eintrag" style="--farbe:${esc(x.color || (art === "servers" ? "#888" : normalisiere(q)[art][i].color))}">
        <div class="eintrag-kopf">
          ${art !== "servers" ? `<input type="color" data-art="${art}" data-i="${i}" value="${esc(x.color || normalisiere(q)[art][i].color)}" title="${t.farbe}">` : ""}
          <span class="titel">${esc(x.name || `${i + 1}`)}</span>
          ${i > 0 ? `<button class="symbol" data-hoch="${art}" data-i="${i}" title="${t.hoch}">↑</button>` : ""}
          <button class="symbol" data-weg="${art}" data-i="${i}" title="${t.entfernen}">✕</button>
        </div>
        <div data-form="${art}" data-i="${i}"></div>
        ${art === "servers" ? `<div class="hinweis">${t.tokenHilfe}</div>
          ${this._fernStatus[x.id] ? `<div class="status ${this._fernStatus[x.id].ok ? "ok" : "fehler"}">${esc(this._fernStatus[x.id].text)}</div>` : ""}
          <div class="knopfreihe" style="margin-bottom:10px"><button class="knopf leise" data-test="${esc(x.id || "")}">${t.testen}</button></div>` : ""}
      </div>`).join("");
    };
    const abschnitt = (k, titel, inhalt, knopf) => `<details class="abschnitt" data-k="${k}" ${offen(k)}>
      <summary>${titel}</summary><div class="inhalt">${inhalt}${knopf ? `<div class="knopfreihe">${knopf}</div>` : ""}</div></details>`;

    this.shadowRoot.innerHTML = `<style>${EDITOR_STIL}</style>
      ${abschnitt("allgemein", t.allgemein, `<div data-form="allgemein"></div>`)}
      <div class="haeuser-leiste">
        ${mehr ? c.houses.map((h, i) => `<button class="hauschip ${i === this._h ? "aktiv" : ""}" data-haus="${i}" style="--farbe:${esc(h.color || FARBEN.haeuser[i % 6])}"><i></i>${esc(h.name || `${t.hausWort} ${i + 1}`)}</button>`).join("") : ""}
        <button class="knopf leise" data-neuhaus>🏘️ + ${mehr ? t.neuHaus : t.weiteresHaus}</button>
      </div>
      ${mehr ? `<div class="eintrag hausinfo" style="--farbe:${esc(z.color || FARBEN.haeuser[this._h % 6])}">
        <div class="eintrag-kopf">
          <input type="color" data-hausfarbe value="${esc(z.color || FARBEN.haeuser[this._h % 6])}" title="${t.farbe}">
          <span class="titel">${esc(z.name || `${t.hausWort} ${this._h + 1}`)}</span>
          ${this._h > 0 ? `<button class="symbol" data-haushoch title="${t.hoch}">↑</button>` : ""}
          <button class="symbol" data-hausweg title="${t.hausEntfernen}">✕</button>
        </div>
        <div data-form="haus"></div>
        <div class="hinweis">${t.hausHilfe}</div>
      </div>` : `<div class="hinweis">${t.mehrereHilfe}</div>`}
      ${abschnitt("anlagen", `☀️ ${t.anlagen} ${anzahl(z.plants)}`, eintraege("plants"),
        `<button class="knopf" data-neu="plants">+ ${t.neuAnlage}</button><button class="knopf leise" data-auto>🔎 ${t.automatisch}</button>`)}
      ${abschnitt("speicher", `🔋 ${t.speicher} ${anzahl(z.batteries)}`, eintraege("batteries"), `<button class="knopf" data-neu="batteries">+ ${t.neuSpeicher}</button>`)}
      ${abschnitt("netz", `⚡ ${t.netz}`, `<div data-form="grid"></div>`)}
      ${abschnitt("verbraucher", `🔌 ${t.verbraucher} ${anzahl(z.consumers)}`, eintraege("consumers"), `<button class="knopf" data-neu="consumers">+ ${t.neuVerbraucher}</button>`)}
      ${abschnitt("haus", `🏠 ${t.haus}`, `<div data-form="home"></div>`)}
      ${abschnitt("server", `🌐 ${t.server} ${anzahl(c.servers)}`, eintraege("servers"), `<button class="knopf" data-neu="servers">+ ${t.neuServer}</button>`)}
      <div class="hinweis" id="meldung"></div>`;

    this.shadowRoot.querySelectorAll("details.abschnitt").forEach((d) =>
      d.addEventListener("toggle", () => { d.open ? this._offen.add(d.dataset.k) : this._offen.delete(d.dataset.k); this._zuletzt = this._struktur(); }));

    this.shadowRoot.querySelectorAll("[data-form]").forEach((platz) => {
      const art = platz.dataset.form;
      const i = platz.dataset.i !== undefined ? Number(platz.dataset.i) : null;
      const f = document.createElement("ha-form");
      f.hass = this._hass;
      f.computeLabel = (s) => s.label || s.name;
      platz.appendChild(f);
      platz._form = f;
      this._fuelle(platz);
      f.addEventListener("value-changed", (e) => {
        e.stopPropagation();
        this._wertGeaendert(art, i, e.detail.value);
      });
    });

    this.shadowRoot.querySelectorAll("input[type=color]").forEach((el) =>
      el.addEventListener("input", () => {
        const l = (el.dataset.art === "servers" ? this._config : this._ziel())[el.dataset.art];
        l[Number(el.dataset.i)] = { ...l[Number(el.dataset.i)], color: el.value };
        el.closest(".eintrag").style.setProperty("--farbe", el.value);
        this._melde();
      }));
    this.shadowRoot.querySelectorAll("[data-neu]").forEach((b) => b.addEventListener("click", () => this._neu(b.dataset.neu)));
    this.shadowRoot.querySelectorAll("[data-weg]").forEach((b) => b.addEventListener("click", () => {
      const c = this._klon();
      const q = b.dataset.weg === "servers" ? c : this._ziel(c);
      q[b.dataset.weg].splice(Number(b.dataset.i), 1);
      this._config = c;
      this._melde(); this._zeichne();
    }));
    this.shadowRoot.querySelectorAll("[data-hoch]").forEach((b) => b.addEventListener("click", () => {
      const c = this._klon();
      const l = (b.dataset.hoch === "servers" ? c : this._ziel(c))[b.dataset.hoch];
      const i = Number(b.dataset.i);
      [l[i - 1], l[i]] = [l[i], l[i - 1]];
      this._config = c;
      this._melde(); this._zeichne();
    }));
    this.shadowRoot.querySelectorAll("[data-test]").forEach((b) => b.addEventListener("click", () => {
      delete this._fernListen[b.dataset.test];
      this._fernStatus[b.dataset.test] = { ok: true, text: "…" };
      this._ladeFern(b.dataset.test, true);
    }));
    this.shadowRoot.querySelector("[data-auto]")?.addEventListener("click", () => this._auto());
    this.shadowRoot.querySelectorAll("[data-haus]").forEach((b) => b.addEventListener("click", () => { this._h = Number(b.dataset.haus); this._zeichne(); }));
    this.shadowRoot.querySelector("[data-neuhaus]")?.addEventListener("click", () => this._neuesHaus());
    this.shadowRoot.querySelector("[data-hausweg]")?.addEventListener("click", () => this._hausEntfernen());
    this.shadowRoot.querySelector("[data-haushoch]")?.addEventListener("click", () => {
      const c = this._klon();
      const i = this._h;
      [c.houses[i - 1], c.houses[i]] = [c.houses[i], c.houses[i - 1]];
      this._h = i - 1;
      this._config = c; this._melde(); this._zeichne();
    });
    this.shadowRoot.querySelector("[data-hausfarbe]")?.addEventListener("input", (e) => {
      const c = this._klon();
      this._ziel(c).color = e.target.value;
      this._config = c;
      e.target.closest(".eintrag").style.setProperty("--farbe", e.target.value);
      const chip = this.shadowRoot.querySelector(`.hauschip[data-haus="${this._h}"]`);
      chip?.style.setProperty("--farbe", e.target.value);
      this._melde();
    });
    this._zuletzt = this._struktur();
  }

  _objekt(art, i) {
    if (art === "allgemein") return this._config;
    if (art === "servers") return (this._config.servers || [])[i] || {};
    const z = this._ziel();
    if (art === "haus") return z;
    if (art === "grid" || art === "home") return z[art] || {};
    return (z[art] || [])[i] || {};
  }

  _fuelle(platz) {
    const art = platz.dataset.form;
    const i = platz.dataset.i !== undefined ? Number(platz.dataset.i) : null;
    const x = this._objekt(art, i);
    const f = platz._form;
    f.schema = this._schema(art, x);
    const daten = this._formDaten(art, art === "allgemein" ? { title: x.title, theme: x.theme, show_lists: x.show_lists, demo: x.demo } : x);
    f.data = daten;
  }

  _formulareAuffrischen() {
    this.shadowRoot.querySelectorAll("[data-form]").forEach((p) => p._form && this._fuelle(p));
    this.shadowRoot.querySelectorAll(".eintrag .titel").forEach((el, n) => { /* Titel aktualisieren */ });
  }

  _wertGeaendert(art, i, v) {
    const c = this._klon();
    const z = art === "servers" ? c : this._ziel(c);
    if (art === "haus") {
      const neu = this._ausForm(art, z, v);
      z.name = neu.name;
      if (neu.server) z.server = neu.server; else delete z.server;
      if (!z.name) delete z.name;
      const chip = this.shadowRoot.querySelector(`.hauschip[data-haus="${this._h}"]`);
      if (chip) chip.lastChild.textContent = v.name || `${this._t.hausWort} ${this._h + 1}`;
      const titel = this.shadowRoot.querySelector(".hausinfo .titel");
      if (titel) titel.textContent = v.name || `${this._t.hausWort} ${this._h + 1}`;
    } else if (art === "allgemein") {
      for (const k of ["title", "theme", "show_lists", "demo"]) {
        if (v[k] === undefined || v[k] === "" || (k === "theme" && v[k] === "dark") || (k === "show_lists" && v[k] === true) || (k === "demo" && !v[k])) delete c[k];
        else c[k] = v[k];
      }
    } else if (art === "grid" || art === "home") {
      z[art] = this._ausForm(art, z[art], v);
    } else {
      const l = [...(z[art] || [])];
      const alt = l[i] || {};
      const neu = this._ausForm(art, alt, v);
      if (art === "servers" && !neu.id) neu.id = alt.id;
      if (alt.color && !neu.color) neu.color = alt.color;
      l[i] = neu;
      z[art] = l;
      if (art === "servers" && (alt.url !== neu.url || alt.token !== neu.token)) {
        delete this._fernListen[neu.id];
        delete this._fernStatus[neu.id];
      }
    }
    this._config = c;
    this._melde();
    const k = this._struktur();
    if (k !== this._zuletzt) this._zeichne();
    else {
      const titel = this.shadowRoot.querySelectorAll(`[data-form="${art}"]`);
      titel.forEach((p) => {
        const e = p.closest(".eintrag");
        if (e && Number(p.dataset.i) === i) e.querySelector(".titel").textContent = v.name || `${i + 1}`;
      });
    }
  }

  _neu(art) {
    const c = this._klon();
    const z = art === "servers" ? c : this._ziel(c);
    const l = [...(z[art] || [])];
    const t = this._t;
    if (art === "plants") l.push({ name: `${t.neuAnlage} ${l.length + 1}`, color: FARBEN.anlagen[l.length % 6] });
    if (art === "batteries") l.push({ name: `${t.neuSpeicher} ${l.length + 1}`, color: FARBEN.speicher[l.length % 6] });
    if (art === "consumers") l.push({ name: `${t.neuVerbraucher} ${l.length + 1}`, color: FARBEN.verbraucher[l.length % 6] });
    if (art === "servers") {
      let n = l.length + 1;
      while (l.some((s) => s.id === `server${n}`)) n++;
      l.push({ id: `server${n}`, name: `Server ${n}`, url: "", token: "" });
    }
    z[art] = l;
    if (c.demo) delete c.demo;
    this._config = c;
    this._offen.add({ plants: "anlagen", batteries: "speicher", consumers: "verbraucher", servers: "server" }[art]);
    this._melde();
    this._zeichne();
  }

  _neuesHaus() {
    const c = this._klon();
    const t = this._t;
    if (!Array.isArray(c.houses) || !c.houses.length) {
      const erstes = { name: `${t.hausWort} 1` };
      for (const k of ["plants", "batteries", "grid", "home", "consumers"]) {
        if (c[k] !== undefined) { erstes[k] = c[k]; delete c[k]; }
      }
      c.houses = [erstes];
    }
    c.houses.push({ name: `${t.hausWort} ${c.houses.length + 1}`, color: FARBEN.haeuser[c.houses.length % FARBEN.haeuser.length] });
    if (c.demo) delete c.demo;
    this._h = c.houses.length - 1;
    this._config = c;
    this._offen.add("anlagen");
    this._melde();
    this._zeichne();
  }

  _hausEntfernen() {
    const c = this._klon();
    c.houses.splice(this._h, 1);
    if (c.houses.length === 1) {
      // Wieder ein einzelnes Haus: Inhalte zurück auf die oberste Ebene
      const h = c.houses[0];
      for (const k of ["plants", "batteries", "grid", "home", "consumers"]) if (h[k] !== undefined) c[k] = h[k];
      if (h.server) {
        for (const k of ["plants", "batteries", "consumers"]) (c[k] || []).forEach((x) => { if (!x.server) x.server = h.server; else if (x.server === "_lokal") delete x.server; });
        for (const k of ["grid", "home"]) if (c[k] && !c[k].server) c[k].server = h.server;
      }
      delete c.houses;
    }
    this._h = Math.max(0, this._h - 1);
    this._config = c;
    this._melde();
    this._zeichne();
  }

  _auto() {
    const e = erkenne(this._hass?.states);
    const c0 = this._klon();
    const c = this._ziel(c0);
    const hat = (l, k, id) => (l || []).some((x) => x[k] === id);
    let n = 0;
    c.plants = [...(c.plants || [])];
    for (const p of e.plants) if (!hat(c.plants, "power", p.power)) { c.plants.push({ ...p, color: FARBEN.anlagen[c.plants.length % 6] }); n++; }
    c.batteries = [...(c.batteries || [])];
    for (const b of e.batteries) if (!hat(c.batteries, "soc", b.soc)) { c.batteries.push({ ...b, color: FARBEN.speicher[c.batteries.length % 6] }); n++; }
    if (e.grid.power && !c.grid?.power && !c.grid?.power_import) { c.grid = { ...(c.grid || {}), power: e.grid.power }; n++; }
    if (n) delete c0.demo;
    this._config = c0;
    this._melde();
    this._zeichne().then(() => {
      const m = this.shadowRoot.getElementById("meldung");
      const alles = e.plants.length + e.batteries.length + (e.grid.power ? 1 : 0);
      if (m) m.textContent = n ? `${n} ${this._t.gefunden}.` : alles ? this._t.nichtsNeues : this._t.nichtsGefunden;
    });
  }
}

if (globalThis.customElements && !customElements.get("solar-zentrale-card")) {
  customElements.define("solar-zentrale-card", SolarZentraleKarte);
  customElements.define("solar-zentrale-card-editor", SolarZentraleEditor);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: "solar-zentrale-card",
    name: "Solar-Zentrale",
    description: "Mehrere Solaranlagen, Speicher und Home-Assistant-Server mit animiertem Energiefluss.",
    preview: true,
    documentationURL: "https://github.com/Stocki2026/ha-solar-zentrale",
  });
  console.info(`%c SOLAR-ZENTRALE %c ${VERSION} `, "background:#FFB300;color:#111;font-weight:700;border-radius:4px 0 0 4px;padding:2px 6px", "background:#0a0f22;color:#fff;border-radius:0 4px 4px 0;padding:2px 6px");
}
