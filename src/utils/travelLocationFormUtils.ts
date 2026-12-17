import type { IGlobalCountry } from "@/hooks/common/useGlobalGeo";
import type {
  ILocation,
  ILocationFormData,
} from "@/types/pages/travel-map/travelMap";
import { getPublicImageUrl } from "@/utils/homestayUtils";

export function getInitialLocationFormData(
  initialData?: ILocation | null,
  initialCountry?: IGlobalCountry | null,
): ILocationFormData {
  if (initialData) {
    const locName = initialData.locationName || "";
    return {
      countryCode: initialData.countryCode || initialCountry?.iso2,
      countryName: initialData.countryName || initialCountry?.name,
      locationName: locName,
      latitude:
        initialData.latitude !== undefined && initialData.latitude !== null
          ? initialData.latitude
          : "",
      longitude:
        initialData.longitude !== undefined && initialData.longitude !== null
          ? initialData.longitude
          : "",
      coverImage: getPublicImageUrl(initialData.imagePath),
      imageFile: null,
      imagePath: initialData.imagePath || undefined,
      status: initialData.status ?? null,
      description: initialData.description || "",
      notes: initialData.notes || "",
      googleMapsUrl: initialData.googleMapsUrl || "",
    };
  }

  return {
    countryCode: undefined,
    countryName: undefined,
    locationName: "",
    latitude: "",
    longitude: "",
    coverImage: "",
    imageFile: null,
    imagePath: undefined,
    status: null,
    description: "",
    notes: "",
    googleMapsUrl: "",
  };
}
