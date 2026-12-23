export const api = "https://global-warming.org/api/";
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
export function aggregate({ result }, { co2 }) {
  const months = new Map(),
    days = new Map();
  for (const { time, land } of result) {
    const year = Math.floor(time),
      m = Math.floor((time - year) * 12);
    if (land != null && String(land).trim() && Math.abs(+land) < 10)
      months.set(year * 12 + m, +land);
  }
  for (const { year, month, day, cycle } of co2) {
    if (+cycle > 250 && +cycle < 600)
      days.set(Date.UTC(+year, month - 1, +day), +cycle);
  }
  const rows = [];
  for (let y = 2017; y < new Date().getUTCFullYear(); y++) {
    const items = [];
    for (let m = 0; m < 12; m++) {
      const samples = [];
      for (let t = Date.UTC(y, m); t < Date.UTC(y, m + 1); t += 86400000)
        samples.push(days.get(t));
      const temp = months.get(y * 12 + m);
      if (temp == null || samples.includes(undefined)) break;
      items.push({
        year: y,
        month: m + 1,
        temp,
        co: mean(samples),
        days: samples.length,
      });
    }
    if (items.length === 12) rows.push(...items);
  }
  if (!rows.length) throw Error("No complete years");
  return rows;
}
export function annual(data) {
  return [...new Set(data.map((d) => d.year))].map((year) => {
    const rows = data.filter((d) => d.year === year);
    return {
      year,
      temp: mean(rows.map((d) => d.temp)),
      co: mean(rows.map((d) => d.co * d.days)) / mean(rows.map((d) => d.days)),
    };
  });
}
