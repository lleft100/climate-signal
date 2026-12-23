"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  Thermometer,
  Cloud,
  Sun,
  Download,
  CalendarDays,
  ArrowRight,
  Globe,
} from "lucide-react";
import { aggregate, annual, api } from "./data.mjs";
import snapshot from "./snapshot.json";
const names = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const fmt = (n) => (n > 0 ? "+" : "") + n.toFixed(2);
const colors = { temp: "#e36137", co: "#08857e", peak: "#996215" };
function Stat({ icon: Icon, title, value, unit, note, type, data }) {
  const a = data.map((d) => d[type === "co" ? "co" : "temp"]);
  const lo = Math.min(...a),
    hi = Math.max(...a);
  const points = a.map((v, i) => [
    (i * 116) / (a.length - 1),
    45 - ((v - lo) * 39) / (hi - lo || 1),
  ]);
  return (
    <section className="stat" style={{ "--accent": colors[type] }}>
      <h3 className="flex items-center gap-3">
        <span className="icon">
          <Icon size={19} />
        </span>
        {title}
      </h3>
      <div className="flex items-end justify-between gap-2 mt-5">
        <strong>
          {value} <small>{unit}</small>
        </strong>
        <svg width="108" height="47" viewBox="0 0 120 50" aria-hidden="true">
          <defs>
            <linearGradient id={type} x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".24" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          {type === "peak" ? (
            points.map(([x, y], i) => (
              <rect
                key={i}
                x={x * 0.94}
                y={y - 4}
                width="8"
                height={53 - y}
                rx="2"
                fill={a[i] === hi ? "#d89024" : "#f1d7a5"}
              />
            ))
          ) : (
            <>
              <polygon
                points={"0,50 " + points.join(" ") + " 116,50"}
                fill={"url(#" + type + ")"}
              />
              <polyline
                points={points.join(" ")}
                stroke="currentColor"
                fill="none"
                strokeWidth="2.3"
                strokeLinejoin="round"
              />
            </>
          )}
        </svg>
      </div>
      <p>{note}</p>
    </section>
  );
}
function Plot({ rows, field, setField }) {
  const [monthly, setMonthly] = useState(true);
  const temp = field === "temp",
    unit = temp ? "°C" : "ppm";
  const data = (monthly ? rows : annual(rows)).map((d) => ({
    ...d,
    label: monthly ? names[d.month - 1] + " " + d.year : String(d.year),
  }));
  const ticks = data
    .filter((d) => !monthly || d.month === 1)
    .map((d) => d.label);
  return (
    <section className="plot min-w-0">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <h2>{temp ? "Global temperature anomaly" : "Atmospheric CO₂"}</h2>
        {setField && (
          <div className="switch">
            {["temp", "co"].map((f) => (
              <button
                key={f}
                aria-pressed={field === f}
                onClick={() => setField(f)}
              >
                {f === "temp" ? "Temperature" : "CO₂"}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 mt-4 mb-5">
        <p>
          {temp
            ? "Difference from the 1951–1980 average (°C)"
            : "Global concentration in parts per million"}
        </p>
        <select
          aria-label="Time interval"
          value={monthly ? "Monthly" : "Annual"}
          onChange={(e) => setMonthly(e.target.value === "Monthly")}
        >
          <option>Monthly</option>
          <option>Annual</option>
        </select>
      </div>
      <div className="h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 20, bottom: 6, left: 0 }}
          >
            <defs>
              <linearGradient id={"fill" + field} x2="0" y2="1">
                <stop stopColor={colors[field]} stopOpacity=".28" />
                <stop offset="1" stopColor={colors[field]} stopOpacity=".015" />
              </linearGradient>
            </defs>
            <CartesianGrid
              vertical={false}
              stroke="#dce4e2"
              strokeDasharray="4 4"
            />
            <XAxis
              dataKey="label"
              ticks={ticks}
              tickFormatter={(v) => v.slice(-4)}
              tickMargin={12}
              minTickGap={16}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              width={46}
              tickLine={false}
              axisLine={false}
              domain={["auto", "auto"]}
              tickCount={6}
              tickFormatter={(v) =>
                temp ? v.toFixed(2) : Number(v.toFixed(1))
              }
            />
            <Tooltip
              formatter={(n) => [
                (temp ? fmt(n) : n.toFixed(2)) + " " + unit,
                temp ? "Anomaly" : "CO₂",
              ]}
              contentStyle={{ borderRadius: 10, fontSize: 13 }}
            />
            <Area
              type="monotone"
              dataKey={field}
              stroke={colors[field]}
              strokeWidth={2.35}
              fill={"url(#fill" + field + ")"}
              dot={!monthly}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
function Landscape() {
  return (
    <svg className="w-full" viewBox="0 0 360 172" aria-hidden="true">
      <circle cx="262" cy="61" r="38" fill="#ffc282" />
      <path
        fill="#bfdad0"
        d="M0 77L54 51 80 61 127 29 153 45 171 43 234 83 299 51 360 37V172H0"
      />
      <path
        fill="#f7faf3"
        d="M87 56L127 29 153 45 171 43 206 67 170 53 154 60 132 44 114 59 114 49Z"
      />
      <path
        fill="#74b3a6"
        d="M0 56L46 72 79 68 149 99 181 89 223 97 300 71 360 83V172H0"
      />
      <path fill="#389087" d="M0 78Q63 76 154 120L360 88V172H0" />
      <path fill="#156963" d="M0 133Q94 139 200 113T360 65V172H0" />
      {Array.from({ length: 50 }, (_, i) => {
        let x = i * 7.5,
          h = 12 + Math.cos(i * 7) * 8 + Math.abs(x - 165) * 0.13;
        return (
          <path
            key={i}
            fill="#0b514e"
            transform={
              "translate(" +
              x +
              " " +
              (154 - Math.abs(x - 165) * 0.21) +
              ") scale(" +
              h / 40 +
              ")"
            }
            d="M0 -40L-8 -20H-5L-12 -8H-8L-15 3H15L8 -8H12L5 -20H8Z"
          />
        );
      })}
      <path fill="#0b514e" d="M0 114L165 151 360 109V172H0" />
    </svg>
  );
}
function Sources() {
  return (
    <section className="sources space-y-5">
      <h2>How to read the numbers</h2>
      <p>
        Both series come through the{" "}
        <a href="https://global-warming.org/">Global Warming API ↗</a>. The
        dashboard shows complete calendar years shared by both series, starting
        in 2017. A saved copy from December 22, 2026 keeps the charts available
        offline after loading.
      </p>
      <h3>Temperature anomaly</h3>
      <p>
        The <a href={api + "temperature-api"}>monthly temperature feed ↗</a>{" "}
        provides the land–ocean series in the land field. An anomaly compares a
        month with the average for that month in 1951–1980. Annual values
        average the 12 monthly anomalies. See{" "}
        <a href="https://data.giss.nasa.gov/gistemp/">NASA GISTEMP ↗</a> for the
        reference period.
      </p>
      <h3>Atmospheric carbon dioxide</h3>
      <p>
        The <a href={api + "co2-api"}>daily CO₂ feed ↗</a> reports global
        concentrations in parts per million of dry air. We average the cycle
        values, including seasonal variation, over all days in each month or
        year.
      </p>
      <h3>Warmest year</h3>
      <p>
        The highest annual anomaly in your selected range determines the warmest
        year. The first year wins a tie. All calculations use unrounded values.
        The CSV contains monthly averages.
      </p>
    </section>
  );
}
export default function Dashboard() {
  const path = usePathname().replaceAll("/", "");
  const [rows, setRows] = useState(snapshot),
    [status, setStatus] = useState("Checking for updates…");
  const [start, setStart] = useState(2017),
    [end, setEnd] = useState(2025),
    [field, setField] = useState("temp");
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    let s = +params.get("from"),
      e = +params.get("to");
    if (s >= 2017 && e <= 2025 && s < e) {
      setStart(s);
      setEnd(e);
    }
    const ctrl = new AbortController(),
      timer = setTimeout(() => ctrl.abort(), 8000);
    Promise.all(
      ["temperature", "co2"].map(async (key) => {
        const res = await fetch(api + key + "-api", { signal: ctrl.signal });
        if (!res.ok) throw Error();
        return res.json();
      }),
    )
      .then((raw) => {
        const combined = new Map(
          [...snapshot, ...aggregate(...raw)].map((d) => [
            d.year * 12 + d.month,
            d,
          ]),
        );
        const all = [...combined.values()].sort(
          (a, b) => a.year - b.year || a.month - b.month,
        );
        setRows(all);
        if (s >= 2017 && e <= all.at(-1).year && s < e) {
          setStart(s);
          setEnd(e);
        } else setEnd(all.at(-1).year);
        setStatus("API connected");
      })
      .catch(() => setStatus("Saved data · Dec 22, 2026"))
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, []);
  const data = rows.filter((d) => d.year >= start && d.year <= end),
    a = annual(data),
    last = a.at(-1),
    peak = a.reduce((b, d) => (d.temp > b.temp ? d : b));
  const href = (p) =>
    "/" + (p ? p + "/" : "") + "?from=" + start + "&to=" + end;
  const csv = [
    "year,month,anomaly_c,co2_ppm",
    ...data.map((d) => [d.year, d.month, d.temp, d.co.toFixed(4)].join(",")),
  ].join("\n");
  return (
    <>
      <header>
        <div className="wrap flex items-center justify-between gap-4 flex-wrap">
          <a className="brand flex items-center gap-2" href={href("")}>
            <Globe size={33} strokeWidth={1.7} />
            Climate Signal
          </a>
          <nav className="flex gap-7">
            {["", "trends", "sources"].map((p, i) => (
              <a
                key={p}
                aria-current={path === p ? "page" : undefined}
                href={href(p)}
              >
                {["Overview", "Trends", "Sources"][i]}
              </a>
            ))}
          </nav>
          <a
            className="export flex gap-2 items-center"
            download={"climate-" + start + "-" + end + ".csv"}
            href={"data:text/csv;charset=utf-8," + encodeURIComponent(csv)}
          >
            <Download size={16} />
            Export CSV
          </a>
        </div>
      </header>
      <main className="wrap">
        <div className="heading flex flex-wrap gap-4 items-center justify-between">
          <div>
            <h1>
              {path === "sources"
                ? "Sources & methods"
                : path === "trends"
                  ? "Climate trends"
                  : "Climate overview"}
            </h1>
            <p>
              {path === "sources"
                ? "Data coverage, units and calculations."
                : "Global temperature and atmospheric carbon dioxide across complete years."}
            </p>
          </div>
          {path !== "sources" && (
            <div className="dates flex items-center gap-2">
              <CalendarDays size={17} />
              {[start, end].map((v, i) => (
                <div className="flex items-center gap-1" key={i}>
                  {i === 1 && <ArrowRight size={15} />}
                  <select
                    aria-label={i ? "End year" : "Start year"}
                    value={v}
                    onChange={(ev) => (i ? setEnd : setStart)(+ev.target.value)}
                  >
                    {annual(rows)
                      .filter((d) => (i ? d.year > start : d.year < end))
                      .map((d) => (
                        <option key={d.year}>{d.year}</option>
                      ))}
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
        {path === "sources" ? (
          <Sources />
        ) : path === "trends" ? (
          <div className="space-y-5">
            <Plot rows={data} field="temp" />
            <Plot rows={data} field="co" />
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-3 gap-5 mb-5">
              <Stat
                title="Temperature anomaly"
                icon={Thermometer}
                value={fmt(last.temp)}
                unit="°C"
                type="temp"
                note={end + " vs. 1951–1980 average"}
                data={a}
              />
              <Stat
                title="Atmospheric CO₂"
                icon={Cloud}
                value={last.co.toFixed(2)}
                unit="ppm"
                type="co"
                note={end + " annual average"}
                data={a}
              />
              <Stat
                title="Warmest year"
                icon={Sun}
                value={peak.year}
                type="peak"
                note={fmt(peak.temp) + " °C · Highest in " + start + "–" + end}
                data={a}
              />
            </div>
            <div className="grid lg:grid-cols-[2.35fr_1fr] gap-5">
              <Plot rows={data} field={field} setField={setField} />
              <aside className="flex flex-col justify-between overflow-hidden">
                <div>
                  <h2>Why it matters</h2>
                  <p>
                    Atmospheric CO₂ rose by {(last.co - a[0].co).toFixed(2)} ppm
                    from {start} to {end}. More CO₂ traps more heat, raising the
                    risk of extreme heat and accelerating ice loss.
                  </p>
                  <p>
                    Temperatures can still dip from one year to the next. Long
                    records help reveal the warming trend.
                  </p>
                  <a
                    href={href("trends")}
                    className="inline-flex items-center gap-2"
                  >
                    Compare trends <ArrowRight size={16} />
                  </a>
                </div>
                <Landscape />
              </aside>
            </div>
          </>
        )}
        <footer className="flex justify-between flex-wrap gap-2">
          <span role="status">{status}</span>
          <a href={href("sources")}>Data sources & methods ↗</a>
        </footer>
      </main>
    </>
  );
}
