// Adds this week's important events from the ForexFactory feed to events.json, keeping every week before it.
// Read by the NearVoid currency widget (extension/src/currencyRates/marketEvents.js -> parseFeed).
import { readFile, writeFile } from "node:fs/promises";

const FEED = "https://nfs.faireconomy.media/ff_calendar_thisweek.json";
const FILE = new URL("./events.json", import.meta.url);

const response = await fetch(FEED, { headers: { "User-Agent": "nearvoid-data (github.com/Manjushri33/nearvoid-data)" } });
if (!response.ok) throw new Error(`feed answered ${response.status}`);
const feed = await response.json();
if (!Array.isArray(feed)) throw new Error("feed is not a list");

const text = (value, size) => (typeof value === "string" ? value.trim().slice(0, size) : "");
const week = feed.flatMap((item) => {
  const at = Date.parse(item?.date);
  const currency = text(item?.country, 3);
  if (!Number.isFinite(at) || !/^[A-Z]{3}$/.test(currency) || item.impact !== "High") return [];
  return [{
    day: new Date(at).toISOString().slice(0, 10),
    at,
    currency,
    impact: "high",
    title: text(item.title, 80),
    forecast: text(item.forecast, 16),
    previous: text(item.previous, 16)
  }];
});
if (!week.length) throw new Error("feed has no important events");

let kept = [];
try {
  kept = JSON.parse(await readFile(FILE, "utf8")).events || [];
} catch {
  // the first run
}
const key = (event) => `${event.day}|${event.currency}|${event.title}`;
const events = new Map(kept.map((event) => [key(event), event]));
// this week's feed replaces its own days: a moved or dropped event does not stay behind
const days = new Set(week.map((event) => event.day));
for (const [id, event] of events) if (days.has(event.day)) events.delete(id);
for (const event of week) events.set(key(event), event);

const sorted = [...events.values()].sort((a, b) => a.at - b.at);
await writeFile(FILE, `${JSON.stringify({ version: 1, updated: Date.now(), events: sorted }, null, 1)}\n`);
console.log(`${week.length} this week, ${sorted.length} kept`);
