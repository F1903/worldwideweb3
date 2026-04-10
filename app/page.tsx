"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { createPublicClient, http } from "viem";
import { arcTestnet } from "@/lib/arc";
import { countryRegistryAbi } from "@/lib/abi";

const GlobeMap = dynamic(() => import("@/components/GlobeMap"), { ssr: false });
const CityForm = dynamic(() => import("@/components/CityForm"), { ssr: false });

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as `0x${string}`;

const client = createPublicClient({
  chain: arcTestnet,
  transport: http(process.env.NEXT_PUBLIC_ARC_RPC_URL || ""),
});

type CountryStat = {
  country: string;
  count: number;
  intensity: number;
};

function bytes3ToString(value: string) {
  if (!value) return "";

  try {
    const hex = value.startsWith("0x") ? value.slice(2) : value;
    const bytes = hex.match(/.{1,2}/g) ?? [];

    return bytes
      .map((b) => String.fromCharCode(parseInt(b, 16)))
      .join("")
      .replace(/\0/g, "")
      .toUpperCase();
  } catch {
    return "";
  }
}

export default function Page() {
  const [countryStats, setCountryStats] = useState<CountryStat[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);

      const result = await client.readContract({
        address: CONTRACT_ADDRESS,
        abi: countryRegistryAbi,
        functionName: "getAllCountries",
      });

      const [codes, counts] = result as readonly [readonly string[], readonly bigint[]];

      const parsed = codes.map((code, index) => ({
        country: bytes3ToString(code),
        count: Number(counts[index]),
        intensity: 0,
      }));

      const max = Math.max(1, ...parsed.map((x) => x.count));

setCountryStats(
  parsed.map((x) => {
    const intensity =
      max <= 1 ? 0.15 : Math.log(x.count + 1) / Math.log(max + 1);

    return {
      ...x,
      intensity,
    };
  })
);
    } catch (err) {
      console.error("fetchData error:", err);
      setCountryStats([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalUsers = useMemo(
    () => countryStats.reduce((sum, x) => sum + x.count, 0),
    [countryStats]
  );

  return (
    <main className="page pageCentered">
      <section className="heroCentered">
        <div className="heroTop">
          <div className="heroCopy">
            <div className="eyebrow">Arc · Onchain Country Density</div>
            <h1>Arc Community World Map</h1>
            <p>
              Witness how the Arc community has spread worldwide.
            </p>

            <div className="stats statsCentered">
              <div className="statCard">
                <span>Total active counts</span>
                <strong>{totalUsers}</strong>
              </div>
              <div className="statCard">
                <span>Active countries</span>
                <strong>{countryStats.length}</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="globeCenterPanel panel globePanel">
          {loading ? <p>Loading...</p> : <GlobeMap countryStats={countryStats} />}
        </div>

        <div className="bottomPanelRow">
          <div className="panel formPanel">
            <CityForm onSubmitted={fetchData} />
          </div>

          <div className="panel leaderboardPanel">
            <h2>Country leaderboard</h2>
            <div className="leaderboard">
              {[...countryStats]
                .sort((a, b) => b.count - a.count)
                .map((item) => (
                  <div key={item.country} className="leaderItem">
                    <div>
                      <strong>{item.country}</strong>
                      <p>Density: {(item.intensity * 100).toFixed(0)}%</p>
                    </div>
                    <span>{item.count}</span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}