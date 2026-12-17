import { env } from "@/config/env";
import { formatRoomPrice, MAX_ROOM_MEDIA_ITEMS } from "@/constants/homestay";
import {
  PriceUnit,
  type IHomestayItem,
  type IHomestayFormData,
  type IHomestayRoomFormData,
  type IRoomFormImageItem,
  type IHomestayMutationPayload,
  type HomestayRoom,
  type IHomestayApiItem,
} from "@/types/pages/homestay/homestay";

// ---------------------------------------------------------------------------
// Image URL Mapper
// ---------------------------------------------------------------------------

export function getPublicImageUrl(path: string | null | undefined): string {
  if (!path || !path.trim()) return "";
  let trimmed = path.trim();

  if (trimmed.startsWith("//")) {
    trimmed = `https:${trimmed}`;
  }

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed.replace(/\/image\/upload\/staging\//g, "/image/upload/stg/");
  }

  const cloudName = env.cloudinaryCloudName || "aapohgop";
  let assetEnv = env.cloudinaryAssetEnv || "dev";
  if (assetEnv === "staging") {
    assetEnv = "stg";
  }

  let cleanPath = trimmed.replace(/^\/+/, "");

  if (cleanPath.startsWith("image/upload/")) {
    cleanPath = cleanPath.replace(
      /^image\/upload\/staging\//,
      "image/upload/stg/",
    );
    return `https://res.cloudinary.com/${cloudName}/${cleanPath}`;
  }

  if (cleanPath.startsWith("staging/")) {
    cleanPath = cleanPath.replace(/^staging\//, "stg/");
  }

  if (cleanPath.startsWith("stg/") || cleanPath.startsWith("dev/")) {
    return `https://res.cloudinary.com/${cloudName}/image/upload/${cleanPath}`;
  }

  return `https://res.cloudinary.com/${cloudName}/image/upload/${assetEnv}/${cleanPath}`;
}

// ---------------------------------------------------------------------------
// Sorting, Search & Room Helpers
// ---------------------------------------------------------------------------

export function resolveRoomGalleryMedia(
  activeRoom: HomestayRoom | null,
  fallbackImage: string,
): { roomImages: string[]; mainImage: string } {
  const roomImages =
    activeRoom?.imageRecords.map((image) =>
      getPublicImageUrl(image.imagePath),
    ) ?? [];
  const cover = activeRoom?.imageRecords.find((image) => image.isCover);
  const mainImage = cover
    ? getPublicImageUrl(cover.imagePath)
    : roomImages[0] || fallbackImage;

  return {
    roomImages: roomImages.length > 0 ? roomImages : [fallbackImage],
    mainImage,
  };
}

export function getHomestayCoverImage(homestay: IHomestayItem): string {
  const images =
    homestay.rooms.find((room) => room.imageRecords.length > 0)?.imageRecords ??
    [];
  const cover = images.find((image) => image.isCover) ?? images[0];
  return getPublicImageUrl(cover?.imagePath);
}

export function normalizeHomestaySearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .trim();
}

export function filterHomestays(
  homestays: readonly IHomestayItem[],
  searchTerm: string,
): IHomestayItem[] {
  const term = normalizeHomestaySearchText(searchTerm);
  if (!term) return [...homestays];

  return homestays.filter((homestay) => {
    const matchesRoom = (homestay.rooms || []).some((room) => {
      const formattedPrice = normalizeHomestaySearchText(
        formatRoomPrice(room.priceAmount, room.priceUnit),
      );
      return (
        normalizeHomestaySearchText(room.name).includes(term) ||
        normalizeHomestaySearchText(room.description ?? "").includes(term) ||
        (room.priceAmount ? String(room.priceAmount).includes(term) : false) ||
        formattedPrice.includes(term)
      );
    });

    return (
      normalizeHomestaySearchText(homestay.name ?? "").includes(term) ||
      normalizeHomestaySearchText(homestay.address ?? "").includes(term) ||
      normalizeHomestaySearchText(homestay.description ?? "").includes(term) ||
      matchesRoom
    );
  });
}

// ---------------------------------------------------------------------------
// Form & Mutation Payload Helpers
// ---------------------------------------------------------------------------

export function buildInitialHomestayRooms(
  initialData?: IHomestayItem | null,
): IHomestayRoomFormData[] {
  if (initialData?.rooms && initialData.rooms.length > 0) {
    return initialData.rooms.map((room, rIdx) => {
      const hasCover = room.imageRecords.some((image) => image.isCover);
      const imageItems: IRoomFormImageItem[] = room.imageRecords.map(
        (img, imgIdx) => ({
          id: `img-${img.id || imgIdx}-${rIdx}-${imgIdx}`,
          imageId: img.id,
          url: getPublicImageUrl(img.imagePath),
          imagePath: img.imagePath,
          sortOrder: img.sortOrder,
          isCover: img.isCover || (!hasCover && imgIdx === 0),
        }),
      );

      return {
        id: room.id,
        name: room.name || `Room ${rIdx + 1}`,
        description: room.description || "",
        priceAmount:
          room.priceAmount !== undefined && room.priceAmount !== null
            ? room.priceAmount
            : null,
        priceUnit: room.priceUnit || PriceUnit.PerRoomPerNight,
        sortOrder: room.sortOrder,
        imageItems,
      };
    });
  }

  return [
    {
      name: "Room 1",
      description: "",
      priceAmount: null,
      priceUnit: PriceUnit.PerRoomPerNight,
      sortOrder: 1,
      imageItems: [],
    },
  ];
}

export function getNextHomestayRoomName(
  currentRooms: readonly IHomestayRoomFormData[],
): string {
  let maxNumber = 0;
  currentRooms.forEach((room) => {
    const match = (room.name || "").match(/^Room\s+(\d+)$/i);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNumber) maxNumber = num;
    }
  });
  return `Room ${Math.max(maxNumber + 1, currentRooms.length + 1)}`;
}

export function validateHomestayRoomsBeforeMutation(
  rooms: readonly IHomestayRoomFormData[],
): string | null {
  if (rooms.length === 0) {
    return "Homestay phải có ít nhất một loại phòng.";
  }

  for (const room of rooms) {
    const count = room.imageItems?.length || 0;
    if (count > MAX_ROOM_MEDIA_ITEMS) {
      return `Loại phòng "${room.name}" vượt quá giới hạn ${MAX_ROOM_MEDIA_ITEMS} hình ảnh. Vui lòng giảm bớt ảnh trước khi tiếp tục.`;
    }
  }

  return null;
}

export function collectHomestayFilesToUpload(
  rooms: readonly IHomestayRoomFormData[],
): { item: IRoomFormImageItem; file: File }[] {
  const files: { item: IRoomFormImageItem; file: File }[] = [];
  rooms.forEach((room) => {
    (room.imageItems || []).forEach((item) => {
      if (item.file) {
        files.push({ item, file: item.file });
      }
    });
  });
  return files;
}

export function buildHomestayMutationPayload(
  formData: IHomestayFormData,
  uploadedMap: ReadonlyMap<string, string>,
  preserveIds: boolean,
): IHomestayMutationPayload {
  const rooms = formData.rooms || [];

  return {
    name: formData.name.trim(),
    address: formData.address.trim(),
    description: formData.description?.trim() || null,
    googleMapsUrl: formData.googleMapsUrl?.trim() || null,
    rooms: rooms.map((room, roomIdx) => {
      const roomId =
        preserveIds && typeof room.id === "number" && room.id > 0
          ? room.id
          : undefined;
      const imageItems = room.imageItems || [];

      const images = imageItems.map((img, imgIdx) => {
        const imageId =
          preserveIds && typeof img.imageId === "number" && img.imageId > 0
            ? img.imageId
            : undefined;
        return {
          ...(imageId ? { id: imageId } : {}),
          imagePath: uploadedMap.get(img.id) || img.imagePath || "",
          sortOrder: img.sortOrder ?? imgIdx + 1,
          isCover: Boolean(img.isCover),
        };
      });

      return {
        ...(roomId ? { id: roomId } : {}),
        name: room.name.trim() || `Phòng ${roomIdx + 1}`,
        description: room.description?.trim() || null,
        priceAmount:
          room.priceAmount !== undefined &&
          room.priceAmount !== null &&
          !isNaN(Number(room.priceAmount))
            ? Number(room.priceAmount)
            : null,
        priceUnit: room.priceUnit || null,
        sortOrder: room.sortOrder ?? roomIdx + 1,
        images,
      };
    }),
  };
}

// ---------------------------------------------------------------------------
// Response Model Mapper
// ---------------------------------------------------------------------------

export function mapApiHomestayToItem(dbRow: IHomestayApiItem): IHomestayItem {
  const rooms: HomestayRoom[] = [...dbRow.homestayRooms]
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)
    .map((room) => ({
      id: room.id,
      homestayId: room.homestayId,
      name: room.name,
      description: room.description ?? null,
      priceAmount: room.priceAmount ?? null,
      priceUnit: room.priceUnit ?? null,
      sortOrder: room.sortOrder,
      imageRecords: [...room.homestayImages].sort(
        (a, b) => a.sortOrder - b.sortOrder || a.id - b.id,
      ),
    }));

  return {
    id: dbRow.id,
    name: dbRow.name,
    address: dbRow.address,
    description: dbRow.description ?? null,
    googleMapsUrl: dbRow.googleMapsUrl ?? null,
    rooms,
  };
}
