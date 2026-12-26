# Glossary

Domain terms used across the FWM app. Use these names in code, docs and reviews.

**Station reading**: one station's measurements at one moment, with the station and prefecture names in the visitor's language. Built from a raw `weather_data` record by `toStationReading`. _Avoid_: weather data, station data.

**Station conditions**: everything known about one station now: its latest station reading, forecast, frost level, UV and air quality. Loaded by `getStationConditions`.

**Offline station**: a station with no reading, or whose latest reading is more than 24 hours old. It has no station conditions, and its pages show the "station offline" version. _Avoid_: stalled station, inactive station.

**Active warning**: a weather warning in force right now: it has started and has not expired. The weather map shows only these.

**Upcoming warning**: a warning that has been issued but has not started. Shown on the homepage, not on the map.

**Region severity**: the highest level among a region's active warnings. It sets the region's colour on the map.
