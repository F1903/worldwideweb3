export type CityMeta = {
  id: number;
  name: string;
  country: string;
  lat: number;
  lng: number;
};

export const cities: CityMeta[] = [
  { id: 1, name: "Turkey", country: "TR", lat: 41.0082, lng: 28.9784 },
  { id: 2, name: "British", country: "UK", lat: 51.5072, lng: -0.1276 },
  { id: 3, name: "Germany", country: "DE", lat: 52.52, lng: 13.405 },
  { id: 4, name: "France", country: "FR", lat: 48.8566, lng: 2.3522 },
  { id: 5, name: "United States", country: "US", lat: 40.7128, lng: -74.006 },
  { id: 6, name: "Japan", country: "JP", lat: 35.6762, lng: 139.6503 },
  { id: 7, name: "South Korea", country: "KR", lat: 37.5665, lng: 126.978 },
  { id: 8, name: "United Arab Emirates", country: "AE", lat: 25.2048, lng: 55.2708 },
  { id: 9, name: "Brazil", country: "BR", lat: -23.5505, lng: -46.6333 },
  { id: 10, name: "Mexico", country: "MX", lat: 19.4326, lng: -99.1332 },
  { id: 11, name: "Russia", country: "RU", lat: 55.7558, lng: 37.6173 },
  { id: 12, name: "Egypt", country: "EG", lat: 30.0444, lng: 31.2357 },
];

export const cityMap = new Map(cities.map((city) => [city.id, city]));