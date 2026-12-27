# FWM App — Current Architecture

> Reference document. Reflects the codebase as of 2026-07-20 (branch `development`, v1.18.x).
> Companion HTML version (rendered diagrams, offline): [`architecture.html`](./architecture.html)
> Target realtime design: [`weather-data-websocket.md`](./weather-data-websocket.md)
> Target homepage Fthiotida section: [`fthiotida-homepage-section.md`](./fthiotida-homepage-section.md)

## 1. System context

The Next.js app is a **consumer of Directus REST**. Weather data is only written upstream
(crawlers, GRIB processing). The app's one write is the footer contact form: the browser posts to
`/api/contact`, which verifies a Cloudflare Turnstile token and creates an `items/messages` record
through the Directus public role. A Directus Flow then notifies the owner.

```mermaid
flowchart LR
    subgraph upstream["Upstream services"]
        crawlers["fwm-crawlers<br/>Node/Express<br/>station scraping, AccuWeather,<br/>Meteoalarm warnings"]
        pyservice["fwm-python-service<br/>Flask<br/>GFS GRIB → forecast JSON"]
    end

    subgraph platform["Data platform"]
        directus["Directus<br/>REST API + Files/Assets"]
        pg[("PostgreSQL")]
        directus --- pg
    end

    subgraph fwmapp["fwm-app (Next.js 16)"]
        server["Next.js server<br/>RSC + Data Cache<br/>/api/revalidate, /api/share-card,<br/>/api/contact"]
        browser["Browser<br/>client components, stores,<br/>Leaflet / MapLibre maps"]
        server -->|"HTML + RSC payload"| browser
    end

    umami["Umami analytics<br/>self-hosted, stats.myweathr.com"]
    turnstile["Cloudflare Turnstile<br/>contact form spam check"]

    crawlers -->|"writes weather_data,<br/>warnings, stations"| directus
    pyservice -->|"uploads forecast JSON assets"| directus
    server -->|"REST (uncached or Data Cache)"| directus
    browser -->|"REST (direct, public role)"| directus
    server -->|"creates contact messages"| directus
    server -->|"siteverify"| turnstile
    browser -.->|"widget, when the form opens"| turnstile
    browser -.->|"/u/script.js, /u/api/send<br/>(same origin, routed by nginx)"| umami
```

Key property: **the browser talks to Directus directly** (base URL is `NEXT_PUBLIC_APP_BASE_URL`,
public/anonymous role). The Next.js server is not a proxy for client-side calls — client and
server both go straight to Directus through the same `services/directus.ts`.

## 2. Frontend layering

```mermaid
flowchart TB
    subgraph routes["Routes — src/app/[lng]/"]
        home["(home) homepage"]
        wmap["weather-map<br/>+ @modal intercepted route"]
        stationsR["stations"]
        stationR["station/[id]/[name]"]
        liveR["live-weather-conditions/[id]/[name]"]
        fthR["fthiotida-forecast"]
        warnR["warnings"]
    end

    subgraph state["Client state"]
        stationsProv["StationsProvider (Context)<br/>stations metadata + active warnings by region<br/>mounted in the weather-map layout"]
        mapStore["mapStore (zustand)"]
        confStore["configurationStore (zustand)<br/>feature flags"]
        fcStore["forecastLayerStore (zustand)<br/>forecast grid data"]
        appStore["useAppStore (zustand)<br/>favourites → localStorage"]
    end

    subgraph serverData["Server data layer"]
        getters["Cached getters — src/services/get*.ts<br/>getWeatherStations · getConfiguration<br/>getClimatologyData · getWeatherHazards · getWarningLevels<br/>fetch + revalidate + cache tags"]
        revalidate["/api/revalidate?tag=…<br/>secret-gated on-demand invalidation<br/>tags registry: services/cacheTags.ts"]
        revalidate --> getters
    end

    ds["fetchItems — src/services/directus.ts<br/>single transport chokepoint: fetch → Zod parse per row → typed rows | DirectusError"]

    directus["Directus REST<br/>items/weather_stations · items/weather_data<br/>items/weather_data_aggregated_monthly · items/historical_climatological_data<br/>items/weather_warnings · items/hazard_types · items/warning_levels<br/>items/weather_forecasts · items/fthiotida_forecasts<br/>items/station_frost_forecasts · items/environmental_data · files · assets<br/>items/messages (create only)"]

    routes --> state
    routes --> serverData
    state --> ds
    serverData --> ds
    ds --> directus
```

Caching rules today:

| Path | Cache | Invalidation |
|---|---|---|
| `get*.ts` getters (stations metadata, config/flags, climatology, hazards, warning levels) | Next.js Data Cache, `revalidate` window + tag | time-based or `/api/revalidate` |
| `getLatestReadings` (last-1h all-stations `weather_data` snapshot) | Data Cache, 60s window | time-based only — **never** wire a per-insert Flow to this tag |
| `getForecastByStation` (per-station latest forecast) | Data Cache, 6h window + `forecasts` tag | Directus Flow on `weather_forecasts` POSTs `/api/revalidate?tag=forecasts` after each generation run |
| `getEnvironmentalData` (per-cluster AQI/UV) | Data Cache, 15min window | time-based only |
| Everything else through `services/{readings,stations,warnings,forecasts}.ts` (incl. **per-station `weather_data` reads** and history) | **uncached** — hits Directus on every render/mount | n/a |

Invalidation rule of thumb: **tag** what's written in discrete batches (forecasts, config,
stations metadata), **TTL** what changes on a rolling cadence (readings snapshot, environmental),
never tag what's written continuously (`weather_data` inserts — that's the websocket's job).

## 3. `weather_data` flow — the detail that matters for the websocket decision

Six surfaces consume `items/weather_data`. None of them poll; freshness is bound to
page load / navigation.

```mermaid
flowchart TB
    wd[("Directus<br/>items/weather_data")]

    subgraph serverSide["Server-rendered (per request / navigation)"]
        homeStations["Homepage · HomepageStationsSection (RSC)<br/>getLatestReadings — shared snapshot,<br/>Data Cache 60s"]
        majorCities["Homepage · MajorCitiesSection (RSC)<br/>same snapshot filtered by stationIds<br/>+ cached forecast getter × N (6h + tag)<br/>+ cached environmental getter × N (15min)"]
        liveCond["live-weather-conditions page + map @modal<br/>getStationConditions<br/>latest reading (limit 1) + forecast + frost + environmental"]
        stationPage["station/[id] page<br/>fetchStationPageData<br/>getStationConditions + 1 month of readings (paginated)<br/>+ monthly aggregates + climatology"]
    end

    subgraph clientSide["Client-rendered (fetch on mount)"]
        stationsList["stations page · StationsPage (client)<br/>fetchWeatherStationsWithData<br/>same last-1h ALL-stations query as homepage"]
    end

    subgraph notWD["Weather map (client) — only the temperature layer reads weather_data"]
        mapMarkers["Station markers ← StationsProvider<br/>weather_stations metadata + AccuWeather condition/icon"]
        fcLayers["Wind layer ← forecast JSON assets (leaflet-velocity)<br/>Temperature layer ← forecast JSON assets + terrain heights<br/>+ last-1h station readings (kriged errors)"]
    end

    wd --> homeStations
    wd --> majorCities
    wd --> liveCond
    wd --> stationPage
    wd --> stationsList
    wd --> fcLayers
```

The homepage stations grid, major cities, `/stations` and search convert each raw record with
`toStationReading` (`src/helpers/stationReading.ts`), which owns translated names, URL segment,
Beaufort force and rain rounding.

The station page, live-conditions page and map modal load through `getStationConditions`
(`src/services/getStationConditions.ts`); the two share images use its smaller `getStationReading`.
Both return `null` for an offline station (no reading within 24 hours). Only a failed latest-reading
request fails the page: forecast, frost, UV/AQI and history degrade to empty and are logged.

### Consumer matrix

| Surface | Component | Runs | Query against `weather_data` | Refresh |
|---|---|---|---|---|
| Homepage — stations grid | `HomepageStationsSection` (RSC) | server, cached 60s | `getLatestReadings` shared snapshot | page load (≤60s stale) |
| Homepage — major cities | `MajorCitiesSection` (RSC) | server, cached | same snapshot filtered by `stationIds`; forecast/environmental via cached getters | page load (≤60s stale) |
| `/stations` list | `StationsPage` (client) | browser, on mount | last 1h, all stations — still a direct uncached client fetch | mount only |
| Live conditions page + map modal | `getStationConditions` (server) | server, per navigation | latest reading, `limit=1` | navigation |
| `/station/[id]` | `fetchStationPageData` (server) | server, per navigation | latest + 1 month history | navigation |
| Weather map temperature layer | `TemperatureLayer` (client) | browser, on mount | last 1h, all stations — direct uncached client fetch, kriged into station errors | mount only |
| Weather map markers | `StationsProvider` → `ClusterStationsLayer` | browser, on mount | **none** — AccuWeather condition from `weather_stations` | mount only |

## 4. Observed inefficiencies (the "bloat")

Addressed 2026-07-20 by the cached-getter layer (`getLatestReadings`, `getForecastByStation`,
`getEnvironmentalData`):

- ~~Homepage fan-out~~ — steady-state, most homepage renders now hit Directus **zero** times for
  these sections: one shared 60s snapshot feeds both the stations grid and major cities, and
  forecast/environmental come from cadence-matched cached getters shared with the station page
  and live-conditions loaders.
- Behavioral note: major-city cards now inherit the snapshot's last-1h window — a stalled station
  drops its card instead of showing stale data (previously the per-station query had no window).

Still open — these are the pressure points the Directus WebSocket design addresses, see
[`weather-data-websocket.md`](./weather-data-websocket.md):

1. **`/stations` still fetches the last-1h scan client-side** on every mount, uncached — the
   browser cannot read the server Data Cache; the shared client store arrives with the realtime
   work.
2. **`StationsProvider` is mounted in the weather-map layout**, so each visit to the map re-fetches
   stations metadata and warnings.
3. **Staleness:** a user sitting on the map or stations list sees data frozen at mount time, while
   crawlers write new readings continuously.
4. **No shared data layer on the client:** each client component fetches for itself, so the map page
   requests the last-hour readings twice (header search and temperature layer).
5. **`/fthiotida-forecast` reads `fthiotida_forecasts` unvalidated and uncached:** the route
   fetches client-side on mount and casts the payload. The homepage section already reads it through
   a tolerant schema and the tagged cached getter `getFthiotidaForecasts`
   ([`fthiotida-homepage-section.md`](./fthiotida-homepage-section.md)); the route moves onto that
   layer when it is revamped after the section ships.
