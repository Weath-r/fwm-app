# FWM App

A Next.js weather forecasting and monitoring application with interactive maps, weather station data, live conditions, warnings, and multi-language support (English and Greek).

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript 5
- **Styling:** Tailwind CSS 3 with custom theme (primary: #3D5361, secondary: #F5F0ED)
- **UI Components:** Radix UI primitives; TanStack Table for data tables
- **Maps:** Leaflet + react-leaflet, MapLibre GL + react-map-gl
- **Charts:** Highcharts, D3.js (spatial interpolation), Anime.js
- **State:** Zustand stores, React Context providers
- **HTTP:** native `fetch` through `services/directus.ts` (single chokepoint); Zod validation of every row; optional Next.js Data Cache options per call
- **i18n:** i18next + react-i18next (en, el)
- **Analytics:** Umami, self-hosted and cookieless (`src/components/Analytics/UmamiScript.tsx`; script and collect endpoint served from `/u/` by nginx-proxy)
- **Package Manager:** pnpm (enforced via `only-allow` — do not use npm or yarn)

## Architecture Docs

`architecture/` (repo root, outside `src/`) holds the living architecture reference — consult it before structural decisions and keep it updated when the shape of the system changes:

- `architecture/current-architecture.md` — as-is system context, frontend layering, caching rules, `weather_data` flow
- `architecture/architecture.html` — self-contained rendered version of both (diagrams also live in its `DIAGRAMS` object; update `.md` and `.html` together)

## Domain Glossary

`docs/GLOSSARY.md` defines the domain terms. Use its names in code and docs, and add new terms there (do not create a `GLOSSARY.md` in the repo root).

## Commands

```bash
pnpm dev            # Start dev server (port 3000)
pnpm dev-secure     # Dev server with experimental HTTPS
pnpm build          # Production build
pnpm start          # Start production server
pnpm test           # Run tests once
pnpm test:watch     # Watch mode
pnpm test:coverage  # Coverage report
pnpm lint           # ESLint check
pnpm lint:fix       # Auto-fix lint issues
```

## Project Structure

```
architecture/                               # Architecture reference docs (see above)
src/
├── app/
│   ├── appConfig.ts                        # Centralized app config
│   ├── sitemap.ts
│   ├── robots.ts
│   ├── globals.css
│   ├── api/
│   │   ├── [lng]/share-card/route.tsx      # OG share-card image generation
│   │   ├── contact/route.ts                # Contact form: Turnstile check, then Directus `messages`
│   │   └── revalidate/route.ts             # Secret-gated on-demand Data Cache invalidation
│   ├── embed/[lng]/                        # Partner embed: own root layout, no site chrome (see docs/embeded.md)
│   │   ├── layout.tsx
│   │   └── fthiotida/page.tsx
│   └── [lng]/                              # Dynamic language routing
│       ├── layout.tsx
│       ├── not-found.tsx
│       ├── [...notFound]/page.tsx          # Catch-all 404
│       ├── (home)/                         # Home route group
│       │   ├── page.tsx
│       │   └── page.homepage.tsx           # RSC sections wrapped in Suspense + skeletons
│       ├── weather-map/
│       │   ├── layout.tsx                  # Mounts StationsProvider
│       │   ├── page.tsx
│       │   ├── page.weathermap.tsx
│       │   └── @modal/                     # Parallel modal slot
│       │       ├── default.tsx
│       │       ├── error.tsx
│       │       └── (..)live-weather-conditions/[id]/[name]/  # Intercepted route
│       │           ├── page.tsx
│       │           ├── page.client.tsx
│       │           └── loading.tsx
│       ├── stations/
│       │   ├── page.tsx
│       │   └── page.client.tsx
│       ├── station/[id]/[name]/
│       │   ├── page.tsx
│       │   ├── loading.tsx
│       │   └── opengraph-image.tsx
│       ├── live-weather-conditions/[id]/[name]/
│       │   ├── page.tsx
│       │   ├── page.client.tsx
│       │   └── opengraph-image.tsx
│       ├── fthiotida-forecast/
│       │   ├── page.tsx
│       │   └── page.client.tsx
│       ├── warnings/
│       │   ├── page.tsx
│       │   └── page.client.tsx
│       └── about-us/
│           └── page.tsx
├── components/
│   ├── BaseComponents/                     # Map and UI primitives
│   │   ├── BaseMap.tsx / BaseMapLibre.tsx / BaseMarker.tsx / BaseGeoJSON.tsx
│   │   └── BaseDialog.tsx / BaseToggle.tsx / BaseWeatherIcon.tsx
│   ├── Common/                             # Shared UI components
│   │   ├── CommonButton / CommonDialog / CommonPopover / CommonSelect / CommonSlider
│   │   ├── StationLink / SvgInline / LoadingSpinner / DivIconMarker
│   │   ├── DropdownMenu / DropdownListMenu / CollapsedCard
│   │   ├── Favorite/favoriteStationButton.tsx
│   │   ├── General/StationTypeLabel.tsx
│   │   ├── LibreMap/LibreMapMarker.tsx
│   │   └── Share/                          # Social share popover
│   ├── Home/                               # Homepage sections — each: Section (RSC fetch) + View (client) + Skeleton
│   │   ├── About/HomepageAboutSection.tsx
│   │   ├── Fthiotida/                      # Fthiotida-Meteogroup diorama (homepage section + embed/)
│   │   ├── MajorCities/                    # CityWeatherCard, MajorCitiesSection, MajorCitiesSkeleton
│   │   ├── Stations/                       # HomepageStationsSection, ...View, ...Skeleton
│   │   └── Warnings/                       # HomepageWarningsSection, ...View, ...Skeleton
│   ├── Seo/                                # JsonLd.tsx, StationStructuredData.tsx
│   ├── NotFound/                           # NotFoundPage, OffGridStationScene, module CSS
│   ├── Contact/                            # Footer contact modal: ContactDialog, ContactForm, TurnstileWidget
│   ├── StationUnavailable/StationUnavailable.tsx
│   ├── ShareableCards/                     # OG / share card templates
│   │   ├── CurrentWeatherShareableCard.tsx
│   │   ├── StationUnavailableShareableCard.tsx
│   │   └── createImageTemplates.ts
│   ├── WeatherMap/                         # Interactive map page components
│   │   ├── StationsMap.tsx / LayersMenu.tsx / ForecastLayer.tsx / MapWarningsGeojsonGroup.tsx
│   │   ├── Layers/                         # ClusterStationsLayer, TemperatureLayer, WindLayer
│   │   ├── Markers/                        # MapMarkerWithLabel, ClusterMarkersContent
│   │   ├── SearchForm/MapSearchForm.tsx
│   │   └── Warnings/WeatherWarningBanner.tsx
│   ├── Stations/
│   │   ├── StationsPage.tsx                # Client component, fetches on mount
│   │   └── components/                     # StationTableColumns, StationsTableData
│   ├── LiveWeatherConditions/
│   │   ├── LiveWeatherConditionsPage.tsx
│   │   ├── StationWeatherForecastDetails.tsx
│   │   ├── buttons/CloseModalButton.tsx
│   │   ├── components/                     # StationModalHeading, StationModalBody, FrostForecast, HeroBackground
│   │   └── loading/LoadingScreenModal.tsx
│   ├── StationPage/
│   │   ├── StationPage.tsx / LastDayGraph.tsx / MonthGraph.tsx
│   │   ├── helpers/fetchStationPageData.ts # Server-side data loader (React cache())
│   │   ├── loading/StationPageLoading.tsx
│   │   └── components/                     # BackButton, StationPageInformation, StationPageMainContent,
│   │                                       # StationPageMapModal, StationPageClimateSummary,
│   │                                       # StationPageHistoricalData, TemperaturePercipitationGraph, WindCombinedGraph
│   ├── FthiotidaForecasts/
│   │   ├── FthiotidaForecastsPage.tsx
│   │   └── components/
│   ├── Warnings/
│   │   ├── WarningsPage.tsx / WarningsPanel.tsx / WarningsInformationModal.tsx
│   │   ├── utils/warningsHelpers.ts
│   │   └── components/                     # WarningsTableData, HazardIcon, legends
│   ├── Header/
│   ├── Footer/                             # SiteFooter (RSC, all /[lng] pages except weather-map, and blog)
│   ├── Graphs/                             # AreaGraphDateTime, LineGraphDateTime
│   └── MapControls/MapControls.tsx
├── stores/                                 # Zustand state
│   ├── mapStore.ts
│   ├── configurationStore.ts               # Feature flags (hydrated from server config)
│   └── forecastLayerStore.ts
├── hooks/
│   ├── useAppStore.ts                      # Favourites (persisted to localStorage)
│   ├── useDialog.ts / useAnimeIcon.ts / useRedirectToHomeOnBack.ts
├── services/
│   ├── directus.ts                         # fetchItems: fields from the Zod schema, all rows by default, bad rows skipped
│   ├── readings.ts / stations.ts / warnings.ts / forecasts.ts   # Uncached requests, one file per topic; usable in client components
│   ├── getBlogData.ts                      # Cached blog posts and categories
│   ├── cacheTags.ts                        # Central registry of Next.js Data Cache tags
│   ├── getWeatherStations.ts               # Cached server getters: fetch + revalidate window + tag
│   ├── getConfiguration.ts                 # Feature flags, shared across requests
│   ├── getLatestReadings.ts                # Shared 60s snapshot of latest weather_data per station
│   ├── getStationConditions.ts             # Latest reading + forecast + frost + UV/AQI; null when offline (>24h)
│   ├── getForecastByStation.ts             # Per-station forecast, 6h TTL + forecasts tag
│   ├── getEnvironmentalData.ts             # Per-cluster AQI/UV, 15min TTL (no tag)
│   ├── getTerrainHeights.ts                # Real and GFS model heights of Central Greece (public/assets/weather-map/heights.bin)
│   ├── getClimatologyData.ts / getWeatherHazards.ts / getWarningLevels.ts
├── schemas/                                # Zod schemas: one per Directus row, holding only the fields the app uses
│   ├── directusFields.ts                   # directusFieldsFromSchema / jsonColumn: Directus fields derived from a schema
│   ├── Readings.ts / Stations.ts / Warnings.ts / Forecasts.ts / FthiotidaForecasts.ts
│   └── Blog.ts / ConfigurationSchemas.ts / ContactMessage.ts / translations.ts
├── types/                                  # TypeScript types and enums
│   ├── index.ts, general.ts, weatherData.ts, weatherForecast.ts, stations.ts, stationReading.ts, stationConditions.ts, stationForecast.ts,
│   ├── stationPage.ts, measurements.ts, gisTypes.ts, mapSettings.ts,
│   ├── climateWeatherData.ts, FthiotidaForecasts.ts, warnings.ts,
│   ├── loading_messages.ts, leaflet.velocity.d.ts
│   └── enums/                              # stationTypesEnum, graphEnums,
│                                           # environmentalCategories, shareableCards
├── helpers/                                # Domain-specific business logic
│   ├── general.tsx, internationalization.tsx, stationUrlSegment.ts, stationRoutes.ts,
│   ├── stationReading.ts                   # Raw weather_data record → localised StationReading (see docs/GLOSSARY.md)
│   ├── stationForecast.ts                  # Raw station forecast → days and hours in Greek time, homepage slots
│   ├── stationFrost.ts                     # station_frost_forecasts rows → frost nights in Greek time
│   ├── general/withFallback.ts             # Logs a failed optional request and returns its fallback
│   ├── weatherCalculations.ts, graphHelpers.tsx, assetsHandling.tsx,
│   ├── animations.tsx, fthiotidaForecastLocations.tsx
│   ├── weatherMapForecast.ts               # Weather map maths: forecast hours, temperature grid, height effect, station errors
│   ├── warnings/activeWarnings.ts          # localiseWarning, groupActiveWarningsByRegion (weather map)
│   ├── liveWeather/                        # heroBackdrop.ts, heroMood.ts
│   ├── seo/structuredData.ts
│   └── stationPage/getExtremeValues.ts
├── utils/                                  # Generic utilities (date, math, GIS, units, colors)
│   ├── mathUtils.ts, dateTimeUtils.ts, dateManipulation.ts, localStorage.ts,
│   ├── weatherConvertUnits.ts, weatherDataFormatUtils.ts,
│   └── colorManipulation.ts, gisUtils.ts, transformTranslations.ts
├── providers/                              # React context providers
│   ├── clientProvider.tsx
│   ├── StationsProvider.tsx                # Stations metadata + active warnings (client)
│   ├── ConfigStoreHydrator.tsx             # Server config → configurationStore
│   └── DayjsLocaleProvider.tsx
├── constants/
│   ├── Colors.ts
│   └── navigation.ts
├── i18n/                                   # i18next config + locales
│   └── locales/{en,el}/                    # common, forecasts, pages, station, stationModal,
│                                           # warnings, weather_conditions, weather_icons,
│                                           # homepage, aqi, uv, contact, notFound, shareableCards, stationUnavailable
├── assets/                                 # logos/, styles/spinner.css
├── __MOCKS__/                              # forecastMockResponse.json, serverOnly.ts
└── proxy.ts                                # Language-detection request proxy (Next.js proxy convention)
```

## Code Conventions

### Formatting (Prettier)

- **Indent:** 4 spaces
- **Line width:** 100 characters
- **Quotes:** Double
- **Semicolons:** Required
- **Trailing commas:** ES5 style (objects/arrays: yes, imports/exports: no)

### TypeScript

- Strict mode enabled
- Path alias: `@/*` → `src/*`
- No explicit `any` (rule disabled but avoid it anyway)
- Zod schemas validate all external data; infer types from schemas
- **Variable names:** always use full, descriptive names — avoid one or two-letter variables (e.g. `st`, `c`, `w`, `acc`). The only accepted short names are `t` (i18next translate function), `lng` (language code, established convention throughout the codebase), and `prev` (React setState callback convention)

### ESLint

- 4-space indent enforced
- Semicolons required
- `exhaustive-deps` hook rule is off
- Tailwind CSS plugin applied (class ordering not enforced)

### Architecture Rules

- Server components by default; use `"use client"` only when needed
- All Directus calls go through `services/directus.ts` — no raw fetch/HTTP calls in components
- **New Directus requests:** write the row schema with only the fields you use and infer its type from it (`z.infer`, exported from `src/types/`). Then call `fetchItems(collection, schema, { filter, sort, limit, next })` in the `services/` file for its topic (e.g. `services/readings.ts`). Never list `fields` by hand; mark JSON columns with `jsonColumn`. A bad row is skipped and logged; if every row is bad it throws. Show missing measurements as `NO_VALUE` (`constants/display.ts`)
- **Server data layer:** reads that benefit from caching go through `src/services/get*.ts` getters, which pass Next.js Data Cache options (`revalidate` + tag) to `fetchItems`. Tags are registered centrally in `services/cacheTags.ts`; `/api/revalidate?tag=…` (Bearer-secret-gated, called by Directus Flows) invalidates on demand. Calls without cache options are uncached
- **Cache invalidation rule of thumb:** tag what's written in discrete batches (forecasts, config, stations metadata), TTL what changes on a rolling cadence (`getLatestReadings` 60s, `getEnvironmentalData` 15min), never tag what's written continuously (`weather_data` inserts). Homepage sections and server page loaders consume the shared `getLatestReadings` snapshot instead of querying `weather_data` per station; `/stations` (client) still fetches directly
- **Homepage section pattern:** each section is a server component that fetches (`*Section.tsx`), renders through a presentational client component (`*SectionView.tsx`), and streams behind `Suspense` with a `*Skeleton.tsx` fallback
- Server-side page data loaders (`getStationConditions`, `fetchStationPageData`) are wrapped in React `cache()` for per-request dedupe
- Zustand stores for UI/map state; React providers for heavier shared state. `configurationStore` feature flags come from `getConfiguration` via `ConfigStoreHydrator`
- Translations live in `src/i18n/locales/{en,el}/*.json`; namespaces are loaded on-demand by filename — adding a new `*.json` file is sufficient, no config change needed
- **Station readings:** lists that show `weather_data` convert each record with `toStationReading(record, lng)` from `src/helpers/stationReading.ts`; do not look up translations, wind force or rain rounding in components. `kmhToBeaufort` is the only Beaufort conversion
- **Station forecast:** read it through `buildStationForecast` / `buildForecastSlots` from `src/helpers/stationForecast.ts`, which take the current time and always return Greek time; never format forecast hours or pick "today" in components
- **Station conditions:** station pages, the map modal and share images load through `getStationConditions` / `getStationReading`, which return `null` for an offline station (no reading within 24 hours). Only the latest reading may fail a page; wrap every optional request in `withFallback`
- **Warnings:** translate warnings with `localiseWarning` from `src/helpers/warnings/activeWarnings.ts`. The map shows only active warnings, coloured by region severity; upcoming ones appear on the homepage
- **Units:** always use the `Measurements` enum from `src/types/measurements.ts` for unit strings (`°C`, `Bft`, `mm`, `hPa`, `%`, etc.) — never hardcode them inline
- **Weather condition labels** (Wind, Rain, Temperature, etc.): use `useT("weather_conditions")` — translations already exist in both locales

## Testing

- Jest 30 + ts-jest, jsdom environment
- Tests live in `__tests__/` subdirectories alongside the code they test
- File pattern: `*.test.ts(x)` or `*.spec.ts(x)`
- Module alias `@/*` resolved in tests
- D3 sub-packages are explicitly transformed (not excluded)
- Pre-commit hook runs `pnpm lint:fix` and `pnpm test` on staged files

## Environment Variables

Copy `.env.example` to `.env.local`:

```env
NEXT_PUBLIC_APP_BASE_URL=
NEXT_PUBLIC_APP_VERSION=$npm_package_version
NEXT_PUBLIC_UMAMI_WEBSITE_ID=
NEXT_PUBLIC_FORECAST_JSON_FOLDER=
NEXT_PUBLIC_ASSETS_VERSION=
NEXT_PUBLIC_MAPBOX_TOKEN=
NEXT_PUBLIC_TURNSTILE_SITE_KEY=

CONFIG_REVALIDATE_SECRET=
TURNSTILE_SECRET_KEY=
```

`NEXT_PUBLIC_*` variables are browser-exposed — do not store secrets in them. `CONFIG_REVALIDATE_SECRET` (also read as `REVALIDATE_SECRET`) is server-only and gates `/api/revalidate`. `TURNSTILE_SECRET_KEY` is server-only, read at runtime by `/api/contact`.

## Key Patterns

- **API boundary:** `fetchItems` → native `fetch` → Zod parse per row → typed result or `DirectusError`; Directus REST is the only backend (`items/*` collections, `files`, `assets`)
- **Routing:** `src/app/[lng]/` — every page is under a language segment; `src/proxy.ts` handles language detection/redirects and 308-redirects station URLs to their canonical name segment (English translation, via `stationUrlName`; build every station link with it or `StationLink` + `canonicalStationName`). Exceptions with their own root layout, excluded from the proxy matcher: `blog/` and `embed/`
- **Map layers:** Leaflet for standard tiles + velocity (wind), MapLibre for vector tiles; temperature/wind layers render forecast JSON assets (canvas + leaflet-velocity). The temperature layer adds the height effect (`getTerrainHeights`) and kriged station errors, see `docs/GLOSSARY.md`; without readings or heights it falls back to the plain forecast, station markers show metadata from `StationsProvider`
- **SEO:** JSON-LD via `components/Seo/`, per-page `opengraph-image.tsx`, share cards via `/api/[lng]/share-card`
- **Releases:** `pnpm release:patch/minor/major` (standard-version, updates CHANGELOG.md)
- **Docker:** `prod.Dockerfile` for production container builds

## General rules

- Minimize the usage of comments only when is really necessary
- Never commit or push git changes in this repo. Leave changes in the working tree for the user to review and commit
