import test from "node:test";
import assert from "node:assert/strict";
import { aggregate, annual } from "./app/data.mjs";
import rows from "./app/snapshot.json" with { type: "json" };

test("snapshot coverage and warmest year", () => {
  assert.equal(rows.length, 108);
  const years = annual(rows);
  assert.equal(years.sort((a, b) => b.temp - a.temp)[0].year, 2024);
  assert.equal(annual(rows).at(-1).co.toFixed(2), "425.83");
});
test("a missing leap day invalidates the year", () => {
  const result = Array.from({ length: 12 }, (_, m) => ({
    time: 2020 + (m + 0.5) / 12,
    land: 1,
  }));
  const co2 = Array.from({ length: 366 }, (_, i) => {
    const date = new Date(Date.UTC(2020, 0, i + 1));
    return {
      year: 2020,
      month: date.getUTCMonth() + 1,
      day: date.getUTCDate(),
      cycle: 410,
    };
  });
  assert.equal(aggregate({ result }, { co2 }).length, 12);
  co2.splice(59, 1);
  assert.throws(() => aggregate({ result }, { co2 }), /No complete years/);
});
