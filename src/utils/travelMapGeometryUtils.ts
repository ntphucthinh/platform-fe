import type { CountryGeometry } from "@/types/pages/travel-map/travelMap";

/**
 * Thuật toán Ray-Casting kiểm tra tọa độ [lng, lat] nằm trong đa giác
 */
export function isPointInPolygon(
  point: [number, number],
  polygon: [number, number][],
): boolean {
  const [lng, lat] = point;
  let inside = false;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];

    const intersect =
      yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;

    if (intersect) inside = !inside;
  }

  return inside;
}

function dist2(p1: [number, number], p2: [number, number]): number {
  return (p1[0] - p2[0]) ** 2 + (p1[1] - p2[1]) ** 2;
}

function distToSegmentSquared(
  p: [number, number],
  v: [number, number],
  w: [number, number],
): number {
  const l2 = dist2(v, w);
  if (l2 === 0) return dist2(p, v);
  let t = ((p[0] - v[0]) * (w[0] - v[0]) + (p[1] - v[1]) * (w[1] - v[1])) / l2;
  t = Math.max(0, Math.min(1, t));
  return dist2(p, [v[0] + t * (w[0] - v[0]), v[1] + t * (w[1] - v[1])]);
}

function minDistanceToPolygon(
  point: [number, number],
  polygon: [number, number][],
): number {
  let minD = Infinity;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const d = distToSegmentSquared(point, polygon[i], polygon[j]);
    if (d < minD) minD = d;
  }
  return Math.sqrt(minD);
}

function minDistanceToGeometry(
  point: [number, number],
  geometry: CountryGeometry,
): number {
  if (geometry.type === "Polygon") {
    return minDistanceToPolygon(point, geometry.coordinates[0]);
  } else if (geometry.type === "MultiPolygon") {
    let minD = Infinity;
    for (const poly of geometry.coordinates) {
      const d = minDistanceToPolygon(point, poly[0]);
      if (d < minD) minD = d;
    }
    return minD;
  }
  return Infinity;
}

/**
 * Kiểm tra xem tọa độ có thuộc vùng biển chủ quyền, hải đảo và thềm lục địa của Việt Nam:
 * - Quần đảo Hoàng Sa (Paracel Islands)
 * - Quần đảo Trường Sa (Spratly Islands) & Cụm nhà giàn DK1
 * - Vùng biển Vịnh Bắc Bộ (Bạch Long Vĩ, Cô Tô, Cát Bà, Vịnh Hạ Long ngoài khơi)
 * - Vùng biển duyên hải miền Trung (Cồn Cỏ, Cù Lao Chàm, Lý Sơn)
 * - Vùng biển duyên hải Nam Trung Bộ & Nam Bộ (Phú Quý, Côn Đảo, Vịnh Thái Lan, Thổ Chu, Nam Du)
 */
export function isPointInVietnamMaritime(lat: number, lng: number): boolean {
  // 1. Quần đảo Hoàng Sa
  if (lat >= 15.5 && lat <= 17.5 && lng >= 111.0 && lng <= 113.5) {
    return true;
  }

  // 2. Quần đảo Trường Sa & Nhà giàn DK1
  if (lat >= 6.5 && lat <= 12.5 && lng >= 111.0 && lng <= 117.8) {
    return true;
  }

  // 3. Vùng biển thềm lục địa phía Nam & DK1
  if (lat >= 6.5 && lat <= 9.0 && lng >= 108.5 && lng <= 111.5) {
    return true;
  }

  // 4. Vùng biển Vịnh Bắc Bộ (Bạch Long Vĩ, Cô Tô, Vịnh Hạ Long, vịnh biển phía Bắc)
  if (lat >= 18.0 && lat <= 21.8 && lng >= 105.8 && lng <= 108.8) {
    return true;
  }

  // 5. Vùng biển Duyên hải Miền Trung & Nam Trung Bộ (Cồn Cỏ, Cù Lao Chàm, Lý Sơn, Phú Quý, vùng biển)
  if (lat >= 9.0 && lat <= 18.0 && lng >= 107.0 && lng <= 110.5) {
    return true;
  }

  // 6. Vùng biển Vịnh Thái Lan & Tây Nam (Phú Quốc, Thổ Chu, Nam Du, Côn Đảo)
  if (lat >= 8.0 && lat <= 10.6 && lng >= 103.0 && lng <= 107.0) {
    return true;
  }

  return false;
}

/**
 * Kiểm tra tọa độ có thuộc lãnh thổ của quốc gia được chọn hay không
 */
export function isPointInCountry(
  lat: number,
  lng: number,
  geometry?: CountryGeometry | null,
  countryCode?: string | null,
  toleranceDeg: number = 0.08,
): boolean {
  if (!geometry) {
    return true;
  }

  const isVN =
    countryCode?.toUpperCase() === "VN" ||
    (geometry.type === "MultiPolygon" && geometry.coordinates.length >= 10);
  if (isVN && isPointInVietnamMaritime(lat, lng)) {
    return true;
  }

  const point: [number, number] = [lng, lat];

  if (geometry.type === "Polygon") {
    if (isPointInPolygon(point, geometry.coordinates[0])) {
      return true;
    }
  } else if (geometry.type === "MultiPolygon") {
    for (const poly of geometry.coordinates) {
      if (isPointInPolygon(point, poly[0])) {
        return true;
      }
    }
  }

  const dist = minDistanceToGeometry(point, geometry);
  return dist <= toleranceDeg;
}
