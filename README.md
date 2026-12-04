# nearvoid-data

Data for the NearVoid new tab extension. No code of the extension lives here.

- `events.json`: important market events (rate decisions, inflation, jobs), every week kept, with forecast and previous numbers. A GitHub workflow adds the current week every 6 hours from the ForexFactory weekly feed.

The extension reads it through jsDelivr: `https://cdn.jsdelivr.net/gh/Manjushri33/nearvoid-data@main/events.json`.
