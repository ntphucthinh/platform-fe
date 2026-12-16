import type { Feature } from "geojson";
import L from "leaflet";
import { useEffect, useRef, useState } from "react";
import {
  VIETNAM_DEFAULT_CENTER,
  VIETNAM_DEFAULT_ZOOM,
} from "@/constants/travelMap";
import { useCountryBoundaries } from "@/hooks/common/useCountryBoundaries";
import type {
  CountryGeometry,
  ITravelLeafletMapOptions,
} from "@/types/pages/travel-map/travelMap";
import { createTravelLocationIcon } from "@/utils/travelMapMarkerUtils";
import { getCountryCenterAndZoom } from "@/utils/travelMapUtils";
import { createVietnamSovereigntyLayer } from "@/utils/vietnamSovereigntyLayer";

export function useTravelLeafletMap({
  locations,
  selectedLocationId,
  onSelectLocation,
  panelOpen,
  selectedCountryCode,
}: ITravelLeafletMapOptions) {
  const { getCountryBoundary } = useCountryBoundaries();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const highlightLayerRef = useRef<L.GeoJSON | null>(null);
  const prevCountryCodeRef = useRef<string | undefined>(undefined);
  const [tileError, setTileError] = useState(false);

  // 1. Initialize Leaflet map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: VIETNAM_DEFAULT_CENTER,
      zoom: VIETNAM_DEFAULT_ZOOM,
      zoomControl: false,
      attributionControl: false,
      minZoom: 2,
      maxZoom: 18,
      worldCopyJump: true,
    });

    // Clamp vertical dragging to prevent scrolling into blank polar void
    const MAX_LAT = 85.051129;
    const MIN_LAT = -85.051129;
    map.on("drag", () => {
      const center = map.getCenter();
      let clampedLat = center.lat;
      if (center.lat > MAX_LAT) {
        clampedLat = MAX_LAT;
      } else if (center.lat < MIN_LAT) {
        clampedLat = MIN_LAT;
      }
      if (center.lat !== clampedLat) {
        map.panTo([clampedLat, center.lng], { animate: false });
      }
    });

    const tileLayer = L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        subdomains: ["a", "b", "c"],
      },
    );

    tileLayer.on("tileerror", () => {
      setTileError(true);
    });

    tileLayer.addTo(map);

    const markersGroup = L.layerGroup().addTo(map);
    markersLayerRef.current = markersGroup;

    // Khởi tạo Layer Chủ quyền Biển đảo Việt Nam (Hoàng Sa & Trường Sa)
    const vnSovereignty = createVietnamSovereigntyLayer(map);
    vnSovereignty.layerGroup.addTo(map);

    // Cập nhật tỷ lệ kích thước marker động theo mức zoom bản đồ
    const updateMarkerScale = () => {
      if (!mapContainerRef.current) return;
      const zoom = map.getZoom();
      // Thu nhỏ mượt mà khi zoom out (zoom <= 5), mở rộng vừa vặn khi zoom in (zoom >= 7)
      const scale = Math.min(1.25, Math.max(0.5, 1.0 + (zoom - 6) * 0.15));
      mapContainerRef.current.style.setProperty(
        "--travel-marker-scale",
        scale.toFixed(2),
      );
      mapContainerRef.current.classList.toggle("map-zoom-low", zoom <= 3);
    };

    updateMarkerScale();
    map.on("zoom", updateMarkerScale);
    map.on("zoomend", updateMarkerScale);

    mapInstanceRef.current = map;

    const initialResizeTimer = setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      clearTimeout(initialResizeTimer);
      map.off("zoom", updateMarkerScale);
      map.off("zoomend", updateMarkerScale);
      vnSovereignty.cleanup();
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // 2. Invalidate size when panel toggles or window resizes
  useEffect(() => {
    const timer = setTimeout(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    }, 330);
    return () => clearTimeout(timer);
  }, [panelOpen]);

  // Keep map dimensions strictly updated on container resize
  useEffect(() => {
    if (!mapContainerRef.current) return;
    const observer = new ResizeObserver(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    });
    observer.observe(mapContainerRef.current);
    return () => observer.disconnect();
  }, []);

  // 3. Render markers whenever locations or selectedLocationId change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersLayerRef.current;
    if (!map || !markersGroup) return;

    markersGroup.clearLayers();

    locations.forEach((loc) => {
      const isSelected = loc.id === selectedLocationId;
      const customIcon = createTravelLocationIcon(loc, isSelected);

      if (loc.latitude === null || loc.longitude === null) {
        return;
      }

      // Replicate markers on adjacent world copies (-360, 0, +360) so data remains visible when panning horizontally
      const WORLD_OFFSETS = [-360, 0, 360];
      WORLD_OFFSETS.forEach((offset) => {
        const marker = L.marker([loc.latitude!, loc.longitude! + offset], {
          icon: customIcon,
          zIndexOffset: isSelected ? 1000 : 100,
        });

        marker.on("click", () => {
          onSelectLocation(loc.id);
        });

        marker.addTo(markersGroup);
      });
    });
  }, [locations, selectedLocationId, onSelectLocation]);

  // 4. Pan to selected location smoothly
  useEffect(() => {
    if (!selectedLocationId || !mapInstanceRef.current) return;
    const target = locations.find((l) => l.id === selectedLocationId);
    if (target && target.latitude !== null && target.longitude !== null) {
      const currentCenter = mapInstanceRef.current.getCenter();
      // Target the closest world copy longitude to the current view center
      const diff = currentCenter.lng - target.longitude;
      const roundWorlds = Math.round(diff / 360);
      const targetLng = target.longitude + roundWorlds * 360;

      mapInstanceRef.current.flyTo([target.latitude, targetLng], 10, {
        duration: 1,
      });
    }
  }, [selectedLocationId, locations]);

  // 5. Highlight quốc gia và bay camera tới quốc gia được chọn
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    let isCancelled = false;

    if (!selectedCountryCode) {
      prevCountryCodeRef.current = undefined;
      if (highlightLayerRef.current) {
        map.removeLayer(highlightLayerRef.current);
        highlightLayerRef.current = null;
      }
      return;
    }

    if (prevCountryCodeRef.current === selectedCountryCode) {
      return;
    }
    prevCountryCodeRef.current = selectedCountryCode;

    getCountryBoundary(selectedCountryCode).then(
      (geometry: CountryGeometry | null) => {
        if (isCancelled || !mapInstanceRef.current) return;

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

            const bounds = geoJsonLayer.getBounds();
            if (bounds.isValid()) {
              map.flyToBounds(bounds, {
                padding: [30, 30],
                maxZoom: selectedCountryCode.toUpperCase() === "SG" ? 11 : 8,
                duration: 1.5,
                easeLinearity: 0.25,
              });
              return;
            }
          } catch (err) {
            console.warn(
              "Lỗi khi hiển thị highlight quốc gia trên bản đồ chính:",
              err,
            );
          }
        }

        // Fallback flyTo nếu không có bounds GeoJSON
        const { center, zoom } = getCountryCenterAndZoom(selectedCountryCode);
        map.flyTo(center, zoom, {
          duration: 1.5,
          easeLinearity: 0.25,
        });
      },
    );

    return () => {
      isCancelled = true;
    };
  }, [selectedCountryCode, getCountryBoundary]);

  const handleZoomIn = () => {
    mapInstanceRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    mapInstanceRef.current?.zoomOut();
  };

  const handleResetView = () => {
    if (!mapInstanceRef.current) return;
    const currentCenter = mapInstanceRef.current.getCenter();
    const diff = currentCenter.lng - VIETNAM_DEFAULT_CENTER[1];
    const roundWorlds = Math.round(diff / 360);
    const targetLng = VIETNAM_DEFAULT_CENTER[1] + roundWorlds * 360;

    mapInstanceRef.current.flyTo(
      [VIETNAM_DEFAULT_CENTER[0], targetLng],
      VIETNAM_DEFAULT_ZOOM,
      {
        duration: 1,
      },
    );
  };

  return {
    mapContainerRef,
    tileError,
    handleZoomIn,
    handleZoomOut,
    handleResetView,
  };
}
