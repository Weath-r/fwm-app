# Glossary

Domain terms used across the FWM app. Use these names in code, docs and reviews.

**Station reading**: one station's measurements at one moment, with the station and prefecture names in the visitor's language. Built from a raw `weather_data` record by `toStationReading`. _Avoid_: weather data, station data.

**Station forecast**: the coming days and hours for one station, always in Greek time. Built from the raw forecast by `buildStationForecast`.

**Station conditions**: everything known about one station now: its latest station reading, forecast, frost nights, UV and air quality. Loaded by `getStationConditions`.

**Frost night**: a night when frost is expected at a station, named after the date of its evening. Built from `station_frost_forecasts` by `buildFrostNights`. _Avoid_: frost warning.

**Ground frost**: the ground is expected to freeze while the air stays above the frost limit.

**Offline station**: a station with no reading, or whose latest reading is more than 24 hours old. It has no station conditions, and its pages show the "station offline" version. _Avoid_: stalled station, inactive station.

**Forecast timeline**: the ordered hours in one GFS forecast file, which the weather map slider moves through. Each hour is a real moment counted from the forecast run time (UTC).

**Active warning**: a weather warning in force right now: it has started and has not expired. The weather map shows only these.

**Upcoming warning**: a warning that has been issued but has not started. Shown on the homepage, not on the map.

**Region severity**: the highest level among a region's active warnings. It sets the region's colour on the map.

**Model height**: the ground height the GFS forecast model assumes for a place. It is smoother than the real terrain, so peaks are too low and valleys too high.

**Height effect**: the temperature change from the difference between the real height and the model height, 6.5°C per 1,000 m. Never apply it to the full height, because the forecast already includes the model height.

**Station error**: the forecast, with its height effect, minus a station's reading for the same hour. The map spreads it with kriging and subtracts it, up to 100 km from the stations.
