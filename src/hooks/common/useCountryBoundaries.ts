import type { CountryGeometry } from "@/types/pages/travel-map/travelMap";

let cachedBoundaries: Record<string, CountryGeometry> | null = null;
let loadPromise: Promise<Record<string, CountryGeometry>> | null = null;

/**
 * Tải danh sách ranh giới các quốc gia từ file tĩnh public/data/countryBoundaries.json
 */
async function loadCountryBoundaries(): Promise<
  Record<string, CountryGeometry>
> {
  if (cachedBoundaries) {
    return cachedBoundaries;
  }

  if (loadPromise) {
    return loadPromise;
  }

  loadPromise = (async () => {
    try {
      const response = await fetch("/data/countryBoundaries.json");
      if (!response.ok) {
        throw new Error(
          `Failed to load country boundaries: ${response.statusText}`,
        );
      }
      const data = (await response.json()) as Record<string, CountryGeometry>;
      cachedBoundaries = data;
      return data;
    } catch (err) {
      console.warn("Could not load country boundaries JSON:", err);
      return {};
    } finally {
      loadPromise = null;
    }
  })();

  return loadPromise;
}

/**
 * Lấy dữ liệu ranh giới hình học của một quốc gia theo mã ISO2
 */
async function getCountryBoundary(
  iso2?: string | null,
): Promise<CountryGeometry | null> {
  if (!iso2) return null;
  const boundaries = await loadCountryBoundaries();
  return boundaries[iso2.toUpperCase()] || null;
}

export function useCountryBoundaries() {
  return { loadCountryBoundaries, getCountryBoundary };
}
