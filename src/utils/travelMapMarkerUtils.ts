import L from "leaflet";
import { LocationStatus } from "@/constants/travelMap";
import type { ILocationWithDetails } from "@/types/pages/travel-map/travelMap";

export const createMapPinIcon = () =>
  L.divIcon({
    className: "location-preview-custom-pin",
    iconSize: [34, 40],
    iconAnchor: [17, 40],
    popupAnchor: [0, -40],
    html: `
      <div style="
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        cursor: grab;
      ">
        <div style="
          width: 34px;
          height: 34px;
          background: linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%);
          border: 2.5px solid #FFFFFF;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 14px rgba(29, 78, 216, 0.45);
        ">
          <div style="
            width: 10px;
            height: 10px;
            background: #FFFFFF;
            border-radius: 50%;
          "></div>
        </div>
        <div style="
          width: 16px;
          height: 4px;
          background: rgba(0,0,0,0.25);
          border-radius: 50%;
          margin-top: 2px;
          filter: blur(1px);
        "></div>
      </div>
    `,
  });

export function createExistingLocationIcon(markerColor: string) {
  return L.divIcon({
    className: "existing-location-dot",
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -8],
    html: `
          <div style="
            width: 14px;
            height: 14px;
            border-radius: 50%;
            background-color: ${markerColor};
            border: 2px solid #FFFFFF;
            box-shadow: 0 1px 4px rgba(0,0,0,0.35);
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: transform 0.15s ease;
          ">
            <div style="
              width: 4px;
              height: 4px;
              border-radius: 50%;
              background-color: #FFFFFF;
            "></div>
          </div>
        `,
  });
}

export function createInitialLocationIcon() {
  return L.divIcon({
    className: "initial-ghost-marker",
    iconSize: [26, 30],
    iconAnchor: [13, 30],
    popupAnchor: [0, -30],
    html: `
          <div style="
            position: relative;
            display: flex;
            flex-direction: column;
            align-items: center;
            opacity: 0.75;
            cursor: pointer;
          " title="Vị trí ban đầu (Nhấp để khôi phục)">
            <div style="
              width: 22px;
              height: 22px;
              background-color: #64748B;
              border: 2px dashed #FFFFFF;
              border-radius: 50% 50% 50% 0;
              transform: rotate(-45deg);
              display: flex;
              align-items: center;
              justify-content: center;
              box-shadow: 0 2px 6px rgba(0,0,0,0.3);
            ">
              <div style="
                width: 6px;
                height: 6px;
                background-color: #FFFFFF;
                border-radius: 50%;
              "></div>
            </div>
            <div style="
              margin-top: 1px;
              background-color: rgba(30, 41, 59, 0.9);
              color: #FFFFFF;
              font-size: 8.5px;
              font-weight: 600;
              padding: 1px 4px;
              border-radius: 3px;
              white-space: nowrap;
            ">Vị trí gốc</div>
          </div>
        `,
  });
}

export function createTravelLocationIcon(
  loc: ILocationWithDetails,
  isSelected: boolean,
) {
  const isVisited = loc.status === LocationStatus.Visited;

  // SVG Icon Pin
  const pinColor = isVisited ? "#059669" : "#D97706";
  const badgeText = isVisited && loc.visitCount > 1 ? `${loc.visitCount}` : "";

  const pinSize = isSelected ? "26px" : "20px";
  const iconFontSize = isSelected ? "11px" : "9px";
  const labelFontSize = isSelected ? "9.5px" : "9px";
  const labelPadding = isSelected ? "1.5px 6px" : "1px 5px";

  const iconHtml = `
        <div class="travel-map-custom-marker ${
          isSelected ? "selected" : ""
        }" style="
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          cursor: pointer;
          transform-origin: 50% 100%;
          transform: translate(-50%, -100%) scale(var(--travel-marker-scale, 1));
          transition: transform 0.15s ease-out;
        ">
          <div class="travel-marker-pin" style="
            width: ${pinSize};
            height: ${pinSize};
            background-color: ${pinColor};
            border: ${isSelected ? "2px" : "1.8px"} solid #FFFFFF;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: ${
              isSelected
                ? `0 0 0 3px ${
                    isVisited
                      ? "rgba(5, 150, 105, 0.35)"
                      : "rgba(217, 119, 6, 0.35)"
                  }, 0 4px 10px rgba(0,0,0,0.25)`
                : `0 2px 5px rgba(0,0,0,0.2)`
            };
            transition: transform 0.15s ease, box-shadow 0.15s ease;
          ">
            <span style="
              transform: rotate(45deg);
              color: #FFFFFF;
              font-weight: 700;
              font-size: ${iconFontSize};
              line-height: 1;
            ">${badgeText || (isVisited ? "✓" : "★")}</span>
          </div>
          <div class="travel-marker-label" style="
            margin-top: 2px;
            background-color: ${
              isSelected ? "rgba(15, 23, 42, 0.95)" : "rgba(15, 23, 42, 0.85)"
            };
            color: #FFFFFF;
            font-size: ${labelFontSize};
            font-weight: ${isSelected ? "700" : "600"};
            padding: ${labelPadding};
            border-radius: 4px;
            border: ${isSelected ? "1px solid rgba(255,255,255,0.4)" : "none"};
            white-space: nowrap;
            box-shadow: 0 1.5px 4px rgba(0,0,0,0.2);
            pointer-events: none;
            backdrop-filter: blur(4px);
            display: flex;
            align-items: center;
            gap: 3.5px;
            line-height: 1.2;
          ">
            ${
              loc.countryCode
                ? `<img src="https://flagcdn.com/${loc.countryCode.toLowerCase()}.svg" width="11" height="8" style="border-radius: 1px; object-fit: cover;" onerror="this.style.display='none'" />`
                : ""
            }
            <span>${loc.locationName || loc.name}</span>
          </div>
        </div>
      `;

  return L.divIcon({
    className: "custom-div-icon",
    html: iconHtml,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}
