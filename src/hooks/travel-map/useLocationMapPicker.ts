import type { Feature } from "geojson";
import L from "leaflet";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { LocationStatus } from "@/constants/travelMap";
import { useCountryBoundaries } from "@/hooks/common/useCountryBoundaries";
import type { IGlobalCountry } from "@/hooks/common/useGlobalGeo";
import type {
  CountryGeometry,
  ILocationMapPickerOptions,
} from "@/types/pages/travel-map/travelMap";
import { isPointInCountry } from "@/utils/travelMapGeometryUtils";
import {
  createExistingLocationIcon,
  createInitialLocationIcon,
  createMapPinIcon,
} from "@/utils/travelMapMarkerUtils";
import { getCountryCenterAndZoom } from "@/utils/travelMapUtils";
import { createVietnamSovereigntyLayer } from "@/utils/vietnamSovereigntyLayer";

export function useLocationMapPicker({
  country,
  latitude,
  longitude,
  onLocationSelect,
  onLocationWarning,
  existingLocations,
  currentLocationId,
  initialCoordinates,
}: ILocationMapPickerOptions) {
  const { getCountryBoundary } = useCountryBoundaries();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const initialGhostMarkerRef = useRef<L.Marker | null>(null);
  const existingMarkersLayerRef = useRef<L.LayerGroup | null>(null);
  const highlightLayerRef = useRef<L.GeoJSON | null>(null);
  const countryGeometryRef = useRef<CountryGeometry | null>(null);
  const countryRef = useRef<IGlobalCountry | null>(country);
  const onLocationSelectRef = useRef(onLocationSelect);
  const onLocationWarningRef = useRef(onLocationWarning);
  const coordsRef = useRef<{
    lat: number | "" | null;
    lng: number | "" | null;
  }>({
    lat: latitude,
    lng: longitude,
  });
  const prevCountryIso2Ref = useRef<string | undefined>(country?.iso2);
  const hasInitialCoordsRef = useRef<boolean>(
    latitude !== null &&
      latitude !== "" &&
      latitude !== undefined &&
      longitude !== null &&
      longitude !== "" &&
      longitude !== undefined,
  );

  useEffect(() => {
    countryRef.current = country;
  }, [country]);

  useEffect(() => {
    onLocationSelectRef.current = onLocationSelect;
  }, [onLocationSelect]);

  useEffect(() => {
    onLocationWarningRef.current = onLocationWarning;
  }, [onLocationWarning]);

  useEffect(() => {
    coordsRef.current = { lat: latitude, lng: longitude };
  }, [latitude, longitude]);

  const hasValidCoords =
    latitude !== null &&
    latitude !== "" &&
    latitude !== undefined &&
    longitude !== null &&
    longitude !== "" &&
    longitude !== undefined;

  const selectCoordinates = useCallback(
    async (lat: number, lng: number, currentCountry: IGlobalCountry | null) => {
      if (!currentCountry) {
        onLocationWarningRef.current?.(null);
        onLocationSelectRef.current(lat, lng);
        return;
      }

      let geometry = countryGeometryRef.current;
      if (!geometry && currentCountry.iso2) {
        geometry = await getCountryBoundary(currentCountry.iso2);
        countryGeometryRef.current = geometry;
      }

      const isValid = isPointInCountry(lat, lng, geometry, currentCountry.iso2);
      if (!isValid) {
        onLocationWarningRef.current?.(
          `Vị trí đã chọn không thuộc lãnh thổ ${currentCountry.name}.`,
        );
      } else {
        onLocationWarningRef.current?.(null);
      }

      // Vẫn cho phép chọn tọa độ bình thường, không chặn lại
      onLocationSelectRef.current(lat, lng);
    },
    [getCountryBoundary],
  );

  // Tạo draggable marker với cảnh báo vị trí kéo thả
  const createDraggableMarker = useCallback(
    (lat: number, lng: number): L.Marker => {
      const marker = L.marker([lat, lng], {
        draggable: true,
        icon: createMapPinIcon(),
      });

      marker.on("dragend", async () => {
        const currentCountry = countryRef.current;
        const pos = marker.getLatLng();
        const newLat = Number(pos.lat.toFixed(7));
        const newLng = Number(pos.lng.toFixed(7));

        await selectCoordinates(newLat, newLng, currentCountry);
      });

      return marker;
    },
    [selectCoordinates],
  );

  // Khởi tạo Leaflet map một lần duy nhất
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    const hasInitialCoords =
      hasValidCoords &&
      typeof latitude === "number" &&
      typeof longitude === "number";

    const initialCenter: [number, number] = hasInitialCoords
      ? [latitude, longitude]
      : getCountryCenterAndZoom(country?.iso2).center;

    const initialZoom = hasInitialCoords
      ? 10
      : getCountryCenterAndZoom(country?.iso2).zoom;

    const map = L.map(mapContainerRef.current, {
      center: initialCenter,
      zoom: initialZoom,
      zoomControl: true,
      attributionControl: false,
      minZoom: 2,
      maxZoom: 18,
      worldCopyJump: true,
      dragging: true,
      touchZoom: true,
      scrollWheelZoom: true,
      doubleClickZoom: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      subdomains: ["a", "b", "c"],
    }).addTo(map);

    // Cho phép click chọn vị trí trên bản đồ với cảnh báo lãnh thổ quốc gia
    map.on("click", async (e: L.LeafletMouseEvent) => {
      const currentCountry = countryRef.current;
      const newLat = Number(e.latlng.lat.toFixed(7));
      const newLng = Number(e.latlng.lng.toFixed(7));

      if (markerRef.current) {
        markerRef.current.setLatLng([newLat, newLng]);
      } else {
        const marker = createDraggableMarker(newLat, newLng).addTo(map);
        markerRef.current = marker;
      }

      await selectCoordinates(newLat, newLng, currentCountry);
    });

    if (hasInitialCoords) {
      const marker = createDraggableMarker(latitude, longitude).addTo(map);
      markerRef.current = marker;
    }

    // Khởi tạo Layer Chủ quyền Biển đảo Việt Nam (Hoàng Sa & Trường Sa)
    const vnSovereignty = createVietnamSovereigntyLayer(map);
    vnSovereignty.layerGroup.addTo(map);

    // Khởi tạo Layer chứa các địa điểm đã có
    const existingGroup = L.layerGroup().addTo(map);
    existingMarkersLayerRef.current = existingGroup;

    mapInstanceRef.current = map;

    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 250);

    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });
    observer.observe(mapContainerRef.current);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
      vnSovereignty.cleanup();
      existingGroup.clearLayers();
      existingMarkersLayerRef.current = null;
      if (initialGhostMarkerRef.current) {
        initialGhostMarkerRef.current.remove();
        initialGhostMarkerRef.current = null;
      }
      map.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Hiển thị highlight quốc gia và di chuyển camera tới ranh giới quốc gia
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    let isCancelled = false;

    if (!country) {
      prevCountryIso2Ref.current = undefined;
      countryGeometryRef.current = null;
      onLocationWarningRef.current?.(null);
      if (highlightLayerRef.current) {
        map.removeLayer(highlightLayerRef.current);
        highlightLayerRef.current = null;
      }
      return;
    }

    const isCountryChanged = prevCountryIso2Ref.current !== country.iso2;
    prevCountryIso2Ref.current = country.iso2;

    getCountryBoundary(country.iso2).then(
      (geometry: CountryGeometry | null) => {
        if (isCancelled) return;
        countryGeometryRef.current = geometry;

        // Xóa layer highlight cũ khi dữ liệu layer mới đã sẵn sàng
        if (highlightLayerRef.current) {
          map.removeLayer(highlightLayerRef.current);
          highlightLayerRef.current = null;
        }

        if (geometry) {
          try {
            const feature: Feature = {
              type: "Feature",
              properties: {},
              geometry,
            };
            const geoJsonLayer = L.geoJSON(feature, {
              style: {
                color: "#2563EB",
                weight: 2,
                opacity: 0.85,
                fillColor: "#60A5FA",
                fillOpacity: 0.04,
                dashArray: "6, 6",
              },
              interactive: false,
            }).addTo(map);

            highlightLayerRef.current = geoJsonLayer;

            // Di chuyển camera bay mượt mà (flyToBounds) tới ranh giới quốc gia vừa chọn
            if (isCountryChanged || !hasInitialCoordsRef.current) {
              const bounds = geoJsonLayer.getBounds();
              if (bounds.isValid()) {
                map.flyToBounds(bounds, {
                  padding: [24, 24],
                  maxZoom: country.iso2 === "SG" ? 11 : 8,
                  duration: 1.5,
                  easeLinearity: 0.25,
                });
                hasInitialCoordsRef.current = false;
                return;
              }
            }
          } catch (err) {
            console.warn("Lỗi khi hiển thị highlight quốc gia:", err);
          }
        }

        // Fallback flyTo nếu không có GeoJSON geometry hoặc bounds không hợp lệ
        if (isCountryChanged || !hasInitialCoordsRef.current) {
          const { center, zoom } = getCountryCenterAndZoom(country.iso2);
          map.flyTo(center, zoom, {
            duration: 1.5,
            easeLinearity: 0.25,
          });
          hasInitialCoordsRef.current = false;
        }

        // Cập nhật cảnh báo nếu vị trí hiện tại không thuộc quốc gia
        if (
          typeof coordsRef.current.lat === "number" &&
          typeof coordsRef.current.lng === "number"
        ) {
          const isValid = isPointInCountry(
            coordsRef.current.lat,
            coordsRef.current.lng,
            geometry,
            country.iso2,
          );
          if (!isValid) {
            onLocationWarningRef.current?.(
              `Vị trí đã chọn không thuộc lãnh thổ ${country.name}.`,
            );
          } else {
            onLocationWarningRef.current?.(null);
          }
        } else {
          onLocationWarningRef.current?.(null);
        }
      },
    );

    return () => {
      isCancelled = true;
    };
  }, [country, getCountryBoundary]);

  // Đồng bộ vị trí ghim marker khi tọa độ thay đổi
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (hasValidCoords) {
      const lat = Number(latitude);
      const lng = Number(longitude);

      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      } else {
        const marker = createDraggableMarker(lat, lng).addTo(map);
        markerRef.current = marker;
      }
    } else {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
    }
  }, [latitude, longitude, hasValidCoords, createDraggableMarker]);

  // Lọc và đếm các địa điểm đã có thuộc cùng quốc gia (loại trừ chính địa điểm đang chỉnh sửa)
  const countryExistingLocations = useMemo(() => {
    if (!existingLocations || existingLocations.length === 0) return [];
    const currentCountryCode = country?.iso2?.toUpperCase();
    return existingLocations.filter((loc) => {
      if (currentLocationId && loc.id === currentLocationId) return false;
      if (
        loc.latitude === null ||
        loc.latitude === undefined ||
        isNaN(Number(loc.latitude)) ||
        loc.longitude === null ||
        loc.longitude === undefined ||
        isNaN(Number(loc.longitude))
      ) {
        return false;
      }
      if (currentCountryCode && loc.countryCode) {
        return loc.countryCode.toUpperCase() === currentCountryCode;
      }
      return true;
    });
  }, [existingLocations, country, currentLocationId]);

  // Vẽ các địa điểm đã có lên bản đồ (dạng dot marker tinh tế)
  useEffect(() => {
    const markersGroup = existingMarkersLayerRef.current;
    if (!markersGroup) return;

    markersGroup.clearLayers();

    countryExistingLocations.forEach((loc) => {
      const locLat = Number(loc.latitude);
      const locLng = Number(loc.longitude);
      const isVisited = loc.status === LocationStatus.Visited;
      const markerColor = isVisited ? "#059669" : "#D97706";
      const locName = loc.locationName || loc.name || "Địa điểm";

      const dotIcon = createExistingLocationIcon(markerColor);

      const existingMarker = L.marker([locLat, locLng], {
        icon: dotIcon,
        zIndexOffset: -100, // Đảm bảo luôn nằm dưới ghim chính đang chọn
      });

      existingMarker.bindTooltip(
        `<div style="font-family: inherit; font-size: 11px; line-height: 1.35; padding: 1px 2px;">
          <div style="font-weight: 700; color: #0F172A;">${locName}</div>
          <div style="font-size: 10px; color: ${markerColor}; font-weight: 600;">
            ${isVisited ? "✓ Đã ghé thăm" : "★ Muốn đến"}
          </div>
          <div style="font-size: 9.5px; color: #64748B; margin-top: 2px; font-style: italic;">
            (Nhấp để chọn vị trí này)
          </div>
        </div>`,
        {
          direction: "top",
          offset: [0, -6],
          opacity: 0.95,
        },
      );

      // Nhấp vào địa điểm cũ sẽ lấy tọa độ của địa điểm đó
      existingMarker.on("click", async (e: L.LeafletMouseEvent) => {
        L.DomEvent.stopPropagation(e);
        const currentCountry = countryRef.current;
        const newLat = Number(locLat.toFixed(7));
        const newLng = Number(locLng.toFixed(7));

        if (markerRef.current) {
          markerRef.current.setLatLng([newLat, newLng]);
        } else if (mapInstanceRef.current) {
          const marker = createDraggableMarker(newLat, newLng).addTo(
            mapInstanceRef.current,
          );
          markerRef.current = marker;
        }

        await selectCoordinates(newLat, newLng, currentCountry);
      });

      existingMarker.addTo(markersGroup);
    });
  }, [countryExistingLocations, createDraggableMarker, selectCoordinates]);

  // Kiểm tra tọa độ có bị thay đổi so với vị trí ban đầu khi Edit
  const isCoordsChangedFromInitial = useMemo(() => {
    if (
      !initialCoordinates ||
      typeof latitude !== "number" ||
      typeof longitude !== "number" ||
      isNaN(latitude) ||
      isNaN(longitude)
    ) {
      return false;
    }
    const latDiff = Math.abs(latitude - initialCoordinates.lat);
    const lngDiff = Math.abs(longitude - initialCoordinates.lng);
    return latDiff > 0.00001 || lngDiff > 0.00001;
  }, [initialCoordinates, latitude, longitude]);

  // Tính khoảng cách đã di chuyển (m hoặc km)
  const movedDistanceText = useMemo(() => {
    if (!isCoordsChangedFromInitial || !initialCoordinates) return "";
    const lat = Number(latitude);
    const lng = Number(longitude);
    if (isNaN(lat) || isNaN(lng)) return "";

    const R = 6371; // km
    const dLat = ((lat - initialCoordinates.lat) * Math.PI) / 180;
    const dLng = ((lng - initialCoordinates.lng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((initialCoordinates.lat * Math.PI) / 180) *
        Math.cos((lat * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distKm = R * c;

    if (distKm < 1) {
      return `${Math.round(distKm * 1000)} m`;
    }
    return `${distKm.toFixed(1)} km`;
  }, [isCoordsChangedFromInitial, initialCoordinates, latitude, longitude]);

  // Hàm khôi phục lại vị trí gốc ban đầu
  const handleRevertToInitial = useCallback(async () => {
    if (!initialCoordinates) return;
    const map = mapInstanceRef.current;
    const currentCountry = countryRef.current;
    const origLat = initialCoordinates.lat;
    const origLng = initialCoordinates.lng;

    if (markerRef.current) {
      markerRef.current.setLatLng([origLat, origLng]);
    }

    if (map) {
      map.flyTo([origLat, origLng], Math.max(map.getZoom(), 12), {
        duration: 0.8,
      });
    }

    await selectCoordinates(origLat, origLng, currentCountry);
  }, [initialCoordinates, selectCoordinates]);

  // Hiển thị Ghost Marker tại vị trí gốc ban đầu khi người dùng di chuyển ghim
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (isCoordsChangedFromInitial && initialCoordinates) {
      const ghostIcon = createInitialLocationIcon();

      if (!initialGhostMarkerRef.current) {
        const ghost = L.marker(
          [initialCoordinates.lat, initialCoordinates.lng],
          {
            icon: ghostIcon,
            zIndexOffset: -50,
          },
        ).addTo(map);

        ghost.bindTooltip("Vị trí gốc ban đầu (Nhấp để khôi phục)", {
          direction: "top",
          offset: [0, -26],
        });

        ghost.on("click", (e) => {
          L.DomEvent.stopPropagation(e);
          handleRevertToInitial();
        });

        initialGhostMarkerRef.current = ghost;
      } else {
        initialGhostMarkerRef.current.setLatLng([
          initialCoordinates.lat,
          initialCoordinates.lng,
        ]);
      }
    } else {
      if (initialGhostMarkerRef.current) {
        initialGhostMarkerRef.current.remove();
        initialGhostMarkerRef.current = null;
      }
    }
  }, [isCoordsChangedFromInitial, initialCoordinates, handleRevertToInitial]);

  return {
    mapContainerRef,
    hasValidCoords,
    countryExistingLocations,
    isCoordsChangedFromInitial,
    movedDistanceText,
    handleRevertToInitial,
  };
}
