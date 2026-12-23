# Climate Signal

Explore changes in global temperature and atmospheric CO₂ with Next.js, Tailwind CSS and Recharts. Choose a start and end year, compare monthly or annual charts, and export the selected monthly values as CSV.

## Run locally

Install Node.js 22.12+ or 24 LTS. Open the extracted folder in VS Code and run these commands in its terminal.

    npm ci
    npm run dev

Visit http://localhost:3000. Run npm test for the data checks and npm run build for a static export in out/. Serve at the domain root.

## Data and methods

The browser requests two endpoints from the [Global Warming API](https://global-warming.org/). No key is required.

- [Temperature](https://global-warming.org/api/temperature-api) uses the monthly land field (land–ocean anomaly in °C). The reference period is 1951–1980. See [NASA GISTEMP](https://data.giss.nasa.gov/gistemp/).
- [CO₂](https://global-warming.org/api/co2-api) uses daily cycle values in ppm, including the seasonal cycle. The annual mean weights months by their number of days.
- Only complete shared years from 2017 onward are added. The rolling feed can drop older values. The bundled December 22, 2026 snapshot preserves 2017–2025 and supplies the initial view if requests fail or take over eight seconds.

The transformations live in app/data.mjs. The three routes share app/Dashboard.jsx. The overview cards use the end year and the warmest annual anomaly within the range. A short record cannot establish a long-term trend by itself.
