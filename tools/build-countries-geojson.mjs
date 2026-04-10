import fs from "node:fs/promises";

const SOURCE_PATH = "./data/ne_110m_admin_0_countries.geojson";
const OUTPUT_PATH = "./public/countries.geo.json";

const KEEP = new Set([
  "TR", // Turkey
  "GB", // United Kingdom
  "DE", // Germany
  "FR", // France
  "US", // United States
  "JP", // Japan
  "KR", // South Korea
  "AE", // United Arab Emirates
  "BR", // Brazil
  "MX", // Mexico
  "RU", // Russia
  "EG", // Egypt
]);

function getIso2(feature) {
  const p = feature?.properties ?? {};
  return String(p.ISO_A2 || p.iso_a2 || "").toUpperCase();
}

function isPolygonFeature(feature) {
  const type = feature?.geometry?.type;
  return type === "Polygon" || type === "MultiPolygon";
}

const raw = await fs.readFile(SOURCE_PATH, "utf8");
const geo = JSON.parse(raw);

if (geo.type !== "FeatureCollection" || !Array.isArray(geo.features)) {
  throw new Error("Source file is not a valid FeatureCollection");
}

const features = geo.features
  .filter(isPolygonFeature)
  .filter((f) => KEEP.has(getIso2(f)))
  .map((f) => ({
    type: "Feature",
    properties: {
      ISO_A2: getIso2(f),
      ADMIN:
        f.properties?.ADMIN ||
        f.properties?.NAME ||
        f.properties?.name ||
        getIso2(f),
    },
    geometry: f.geometry,
  }));

const out = {
  type: "FeatureCollection",
  features,
};

await fs.writeFile(OUTPUT_PATH, JSON.stringify(out, null, 2), "utf8");

console.log(`Wrote ${features.length} country features to ${OUTPUT_PATH}`);