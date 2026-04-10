"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Globe from "react-globe.gl";

type CountryStat = {
  country: string; // ISO_A3 bekleniyor: TUR, USA, DEU...
  count: number;
  intensity: number;
};

type GeoFeatureProperties = {
  name?: string;
  NAME?: string;
  ADMIN?: string;
  ISO_A2?: string;
  iso_a2?: string;
  ISO_A3?: string;
  iso_a3?: string;
};

type GeoFeature = {
  type: "Feature";
  id?: string;
  properties: GeoFeatureProperties;
  geometry: {
    type: "Polygon" | "MultiPolygon";
    coordinates: unknown;
  };
};

type GeoJson = {
  type: "FeatureCollection";
  features: GeoFeature[];
};

type GlobeControls = {
  autoRotate?: boolean;
  autoRotateSpeed?: number;
  enablePan?: boolean;
  enableZoom?: boolean;
};

type GlobeHandle = {
  controls?: () => GlobeControls;
};

function normalizeCountryCode(code: string) {
  const map: Record<string, string> = {
    TR: "TUR",
    TUR: "TUR",

    US: "USA",
    USA: "USA",

    DE: "DEU",
    DEU: "DEU",

    FR: "FRA",
    FRA: "FRA",

    GB: "GBR",
    UK: "GBR",
    GBR: "GBR",

    JP: "JPN",
    JPN: "JPN",

    KR: "KOR",
    KOR: "KOR",

    AE: "ARE",
    ARE: "ARE",

    BR: "BRA",
    BRA: "BRA",

    MX: "MEX",
    MEX: "MEX",

    RU: "RUS",
    RUS: "RUS",

    EG: "EGY",
    EGY: "EGY",
  };

  return map[code?.toUpperCase()] || code?.toUpperCase() || "";
}

function getFeatureCode(feature: GeoFeature) {
  const raw =
    feature.id ||
    feature.properties.ISO_A3 ||
    feature.properties.iso_a3 ||
    feature.properties.ISO_A2 ||
    feature.properties.iso_a2 ||
    "";

  return normalizeCountryCode(String(raw));
}

function getFeatureName(feature: GeoFeature) {
  return (
    feature.properties.name ||
    feature.properties.NAME ||
    feature.properties.ADMIN ||
    "Unknown"
  );
}
function getHeatmapColor(intensity: number) {
  const t = Math.max(0, Math.min(1, intensity));

  let r = 0;
  let g = 0;
  let b = 0;

  if (t < 0.25) {
    // blue -> cyan
    const k = t / 0.25;
    r = 0;
    g = Math.round(255 * k);
    b = 255;
  } else if (t < 0.5) {
    // cyan -> green
    const k = (t - 0.25) / 0.25;
    r = 0;
    g = 255;
    b = Math.round(255 * (1 - k));
  } else if (t < 0.75) {
    // green -> yellow
    const k = (t - 0.5) / 0.25;
    r = Math.round(255 * k);
    g = 255;
    b = 0;
  } else {
    // yellow -> red
    const k = (t - 0.75) / 0.25;
    r = 255;
    g = Math.round(255 * (1 - k));
    b = 0;
  }

  return `rgba(${r}, ${g}, ${b}, 0.96)`;
}
function createSoftWhiteTexture() {
  if (typeof document === "undefined") return "";

  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1024;

  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bg.addColorStop(0, "#fcfcfd");
  bg.addColorStop(0.42, "#f3f5f7");
  bg.addColorStop(1, "#dfe5eb");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const glow = ctx.createRadialGradient(
    canvas.width * 0.32,
    canvas.height * 0.25,
    20,
    canvas.width * 0.32,
    canvas.height * 0.25,
    canvas.width * 0.55
  );
  glow.addColorStop(0, "rgba(255,255,255,0.24)");
  glow.addColorStop(0.35, "rgba(255,255,255,0.10)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 5000; i += 1) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const alpha = Math.random() * 0.012;
    const size = Math.random() * 1.6 + 0.2;

    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas.toDataURL("image/png");
}

export default function GlobeMap({
  countryStats,
}: {
  countryStats: CountryStat[];
}) {
  const globeRef = useRef<GlobeHandle | null>(null);
  const [geoJson, setGeoJson] = useState<GeoJson | null>(null);
  const [hovered, setHovered] = useState(false);

  const globeTexture = useMemo(() => createSoftWhiteTexture(), []);

  useEffect(() => {
    fetch("/countries.geo.json")
      .then((res) => res.json())
      .then((data: GeoJson) => {
        const filtered: GeoJson = {
          type: "FeatureCollection",
          features: (data.features || []).filter(
            (f) =>
              f?.geometry?.type === "Polygon" ||
              f?.geometry?.type === "MultiPolygon"
          ),
        };

        setGeoJson(filtered);
      })
      .catch((err) => console.error("GeoJSON load error:", err));
  }, []);

  useEffect(() => {
    const controls = globeRef.current?.controls?.();
    if (!controls) return;

    controls.autoRotate = !hovered;
    controls.autoRotateSpeed = 0.2;
    controls.enablePan = false;
    controls.enableZoom = true;
  }, [hovered]);

  const statMap = useMemo(() => {
    const map = new Map<string, CountryStat>();

    for (const item of countryStats) {
      map.set(normalizeCountryCode(item.country), item);
    }

    return map;
  }, [countryStats]);

  const features = geoJson?.features ?? [];

  return (
    <div
      className="globeStage"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="globeHalo" />

      <Globe
        ref={globeRef as never}
        width={980}
        height={980}
        backgroundColor="rgba(0,0,0,0)"
        globeImageUrl={globeTexture}
        showAtmosphere
        atmosphereColor="#d8e7ff"
        atmosphereAltitude={0.11}
        hexPolygonsData={features}
        hexPolygonGeoJsonGeometry={"geometry" as never}
        hexPolygonResolution={3}
        hexPolygonMargin={0.02}
        hexPolygonUseDots={false}
        hexPolygonColor={((feature: GeoFeature) => {
  const code = getFeatureCode(feature);
  const stat = statMap.get(code);
  const intensity = stat?.intensity ?? 0;

  if (!stat) {
    return "rgba(235,238,242,0.92)";
  }

  return getHeatmapColor(intensity);
}) as never}
        hexPolygonAltitude={((feature: GeoFeature) => {
          const code = getFeatureCode(feature);
          const stat = statMap.get(code);
          const intensity = stat?.intensity ?? 0;

          return 0.012 + intensity * 0.07;
        }) as never}
        hexPolygonCurvatureResolution={5}
        hexPolygonLabel={((feature: GeoFeature) => {
          const code = getFeatureCode(feature);
          const stat = statMap.get(code);
          const count = stat?.count ?? 0;

          return `${getFeatureName(feature)}<br/>${code}<br/>Count: ${count}`;
        }) as never}
        polygonsData={features}
        polygonGeoJsonGeometry={"geometry" as never}
        polygonCapColor={() => "rgba(0,0,0,0)"}
        polygonSideColor={() => "rgba(0,0,0,0)"}
        polygonStrokeColor={() => "rgba(0,0,0,0.12)"}
        polygonAltitude={0.0008}
        polygonsTransitionDuration={180}
      />
    </div>
  );
}