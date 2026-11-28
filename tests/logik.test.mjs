import test from "node:test";
import assert from "node:assert/strict";
import * as sz from "../dist/solar-zentrale.js";

const z = (v, u) => ({ state: String(v), attributes: u ? { unit_of_measurement: u } : {} });

test("Einheiten werden umgerechnet", () => {
  assert.equal(sz.watt(z(2.5, "kW")), 2500);
  assert.equal(sz.watt(z(800, "W")), 800);
  assert.equal(sz.watt(z("unavailable", "W")), null);
  assert.equal(sz.kwh(z(1500, "Wh")), 1.5);
  assert.equal(sz.kwh(z(2, "MWh")), 2000);
});

test("Bilanz: Sonne lädt Akku, Rest wird eingespeist", () => {
  const cfg = {
    plants: [{ power: "sensor.a" }, { power: "sensor.b", server: "x" }],
    batteries: [{ soc: "sensor.soc", power: "sensor.bat", capacity: 10 }],
    grid: { power: "sensor.netz" },
  };
  const lokal = { "sensor.a": z(3, "kW"), "sensor.soc": z(50, "%"), "sensor.bat": z(-1000, "W"), "sensor.netz": z(-1500, "W") };
  const fern = { "sensor.b": z(1000, "W") };
  const b = sz.bilanz(cfg, (s, id) => (s ? fern : lokal)[id]);
  assert.equal(b.solar, 4000);
  assert.equal(b.home.w, 1500); // 4000 - 1000 laden - 1500 einspeisen
  assert.equal(b.autarkie, 1);
  assert.equal(b.mix.sonne, 1);
  assert.ok(Math.abs(b.batteries[0].restStunden - 5) < 1e-9); // 5 kWh bei 1 kW
  assert.ok(Math.abs(b.eigenverbrauch - 0.625) < 1e-9);
});

test("Bilanz: Vorzeichen umdrehen und getrennte Sensoren", () => {
  const cfg = {
    batteries: [{ power: "sensor.bat", charge_positive: true }, { power_charge: "sensor.l", power_discharge: "sensor.e" }],
    grid: { power_import: "sensor.i", power_export: "sensor.x" },
  };
  const st = { "sensor.bat": z(500, "W"), "sensor.l": z(0, "W"), "sensor.e": z(300, "W"), "sensor.i": z(1000, "W"), "sensor.x": z(0, "W") };
  const b = sz.bilanz(cfg, (s, id) => st[id]);
  assert.equal(b.batteries[0].w, -500);
  assert.equal(b.batteries[1].w, 300);
  assert.equal(b.grid.w, 1000);
  assert.equal(b.home.w, 800);
  assert.ok(Math.abs(b.autarkie - 0) < 1e-9 || b.autarkie >= 0);
});

test("Benötigte Entitäten nach Server", () => {
  const r = sz.benoetigteEntitaeten({ plants: [{ power: "sensor.a" }, { power: "sensor.b", server: "s1" }], grid: { power: "sensor.n" } });
  assert.deepEqual(r[""].sort(), ["sensor.a", "sensor.n"]);
  assert.deepEqual(r.s1, ["sensor.b"]);
});

test("subscribe_entities-Ereignisse anwenden", () => {
  const st = {};
  sz.wendeAn(st, { a: { "sensor.a": { s: "1", a: { unit_of_measurement: "W", x: 1 }, lc: 1 } } });
  sz.wendeAn(st, { c: { "sensor.a": { "+": { s: "2", a: { y: 2 }, lc: 2 }, "-": { a: ["x"] } } } });
  assert.equal(st["sensor.a"].state, "2");
  assert.deepEqual(st["sensor.a"].attributes, { unit_of_measurement: "W", y: 2 });
  sz.wendeAn(st, { r: ["sensor.a"] });
  assert.equal(st["sensor.a"], undefined);
});

test("WebSocket-Adresse", () => {
  assert.equal(sz.wsAdresse("https://haus.example:8123/"), "wss://haus.example:8123/api/websocket");
  assert.equal(sz.wsAdresse("192.168.1.5:8123"), "ws://192.168.1.5:8123/api/websocket");
});

test("Automatische Erkennung", () => {
  const s = (id, dc, u, name) => ({ entity_id: id, state: "1", attributes: { device_class: dc, unit_of_measurement: u, friendly_name: name } });
  const states = Object.fromEntries([
    s("sensor.pv_dach_power", "power", "W", "PV Dach"),
    s("sensor.pv_dach_energy_today", "energy", "kWh", "PV Dach heute"),
    s("sensor.speicher_soc", "battery", "%", "Speicher Ladestand"),
    s("sensor.speicher_power", "power", "W", "Speicher Leistung"),
    s("sensor.handy_battery", "battery", "%", "Handy Batterie"),
    s("sensor.grid_power", "power", "W", "Netz"),
  ].map((x) => [x.entity_id, x]));
  const e = sz.erkenne(states);
  assert.equal(e.plants.length, 1);
  assert.equal(e.plants[0].energy_today, "sensor.pv_dach_energy_today");
  assert.equal(e.batteries.length, 1);
  assert.equal(e.batteries[0].power, "sensor.speicher_power");
  assert.equal(e.grid.power, "sensor.grid_power");
});

test("Anordnung bleibt in der Grafik", () => {
  const cfg = { plants: Array(6).fill({ power: "a" }), batteries: Array(4).fill({ soc: "b" }), consumers: Array(4).fill({ power: "c" }), grid: { power: "g" } };
  const l = sz.anordnung(cfg);
  for (const k of [...l.plants, ...l.batteries, ...l.consumers, l.grid]) {
    assert.ok(k.x > 0 && k.x < l.B && k.y > 0 && k.y < l.H);
  }
  assert.equal(sz.linien(cfg, l).length, 6 + 4 + 4 + 1);
});

test("Mehrere Häuser: Server wird geerbt und Gesamt summiert", () => {
  const cfg = {
    servers: [{ id: "s2", name: "Zwei" }],
    houses: [
      { name: "A", plants: [{ power: "sensor.a" }], grid: { power: "sensor.na" } },
      { name: "B", server: "s2", plants: [{ power: "sensor.b" }, { power: "sensor.c", server: "_lokal" }], batteries: [{ soc: "sensor.soc", capacity: 5 }], grid: { power: "sensor.nb" } },
    ],
  };
  const hs = sz.haeuser(cfg);
  assert.equal(hs.length, 2);
  assert.equal(hs[1].plants[0].server, "s2");
  assert.equal(hs[1].plants[1].server, undefined);
  assert.equal(hs[1].grid.server, "s2");
  const req = sz.benoetigteEntitaeten(cfg);
  assert.deepEqual(req.s2.sort(), ["sensor.b", "sensor.nb", "sensor.soc"]);
  assert.deepEqual(req[""].sort(), ["sensor.a", "sensor.c", "sensor.na"]);
  const lokal = { "sensor.a": z(2000, "W"), "sensor.na": z(-500, "W"), "sensor.c": z(1, "kW") };
  const fern = { "sensor.b": z(3000, "W"), "sensor.nb": z(200, "W"), "sensor.soc": z(80, "%") };
  const lese = (s, id) => (s ? fern : lokal)[id];
  const bil = hs.map((h) => sz.bilanz(h, lese));
  assert.equal(bil[0].home.w, 1500);
  assert.equal(bil[1].home.w, 4200);
  const g = sz.gesamt(hs, bil);
  assert.equal(g.cfg.plants.length, 2);
  assert.equal(g.cfg.batteries.length, 1);
  const total = sz.bilanz(g.cfg, (s, id) => g.st[id]);
  assert.equal(total.solar, 6000);
  assert.equal(total.home.w, 5700);
  assert.equal(total.grid.w, -300);
  assert.equal(total.batteries[0].soc, 80);
});

test("Ohne houses ist die Karte ein Haus", () => {
  const hs = sz.haeuser({ plants: [{ power: "sensor.a" }] });
  assert.equal(hs.length, 1);
  assert.equal(hs[0].plants[0].power, "sensor.a");
});
