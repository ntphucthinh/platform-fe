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
  type HomestayRoomImage,
  type DbHomestay,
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

export function sortHomestayRooms(
  rooms?: readonly HomestayRoom[] | null,
): HomestayRoom[] {
  if (!rooms || rooms.length === 0) return [];
  return [...rooms].sort((a, b) => {
    const orderA = a.sortOrder ?? 0;
    const orderB = b.sortOrder ?? 0;
    if (orderA !== orderB) return orderA - orderB;
    return a.id - b.id;
  });
}

export function resolveRoomGalleryMedia(
  activeRoom: HomestayRoom | null,
  fallbackImage: string,
): { roomImages: string[]; mainImage: string } {
  const roomCover = activeRoom?.imageRecords?.find((img) => img.isCover);
  const hasRoomImages = Boolean(
    activeRoom && activeRoom.images && activeRoom.images.length > 0,
  );
  const roomImages = hasRoomImages ? activeRoom!.images : [fallbackImage];
  const mainImage = hasRoomImages
    ? roomCover?.url || roomImages[0]
    : fallbackImage;

  return { roomImages, mainImage };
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
      const imageItems: IRoomFormImageItem[] = (room.imageRecords || []).map(
        (img, imgIdx) => ({
          id: `img-${img.id || imgIdx}-${rIdx}-${imgIdx}`,
          imageId: img.id,
          url: img.url || "",
          imagePath: img.imagePath,
          isObjectUrl: false,
          sortOrder: img.sortOrder || imgIdx + 1,
          isCover: Boolean(img.isCover || imgIdx === 0),
          mediaType: img.mediaType,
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
        sortOrder: room.sortOrder || rIdx + 1,
        images: imageItems.map((img) => img.url),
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
      images: [],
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
          imagePath:
            uploadedMap.get(img.id) || img.imagePath || img.url || "",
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

export function mapDbHomestayToItem(dbRow: DbHomestay): IHomestayItem {
  const rawRooms = dbRow.rooms ?? dbRow.homestayRooms ?? [];

  const sortedRooms = [...rawRooms].sort((a, b) => {
    const orderA = a.sortOrder ?? 0;
    const orderB = b.sortOrder ?? 0;
    if (orderA !== orderB) return orderA - orderB;
    return a.id - b.id;
  });

  const rooms: HomestayRoom[] = sortedRooms.map((room) => {
    const rawImages = room.images ?? room.homestayImages ?? [];

    const sortedImages = [...rawImages].sort((a, b) => {
      const orderA = a.sortOrder ?? 0;
      const orderB = b.sortOrder ?? 0;
      if (orderA !== orderB) return orderA - orderB;
      return a.id - b.id;
    });

    const imageRecords: HomestayRoomImage[] = sortedImages.map((img) => {
      const path = img.imagePath || img.url || "";
      return {
        id: img.id,
        roomId: img.roomId ?? room.id,
        homestayId: img.homestayId ?? room.homestayId ?? dbRow.id,
        imagePath: path,
        sortOrder: img.sortOrder ?? 1,
        isCover: Boolean(img.isCover),
        createdAt: img.createdAt,
        url: img.url || getPublicImageUrl(path),
        mediaType: img.mediaType,
      };
    });

    const images = imageRecords
      .map((img) => img.url || getPublicImageUrl(img.imagePath))
      .filter((url): url is string => Boolean(url && url.trim().length > 0));

    const priceAmount =
      room.priceAmount !== undefined &&
      room.priceAmount !== null &&
      !isNaN(Number(room.priceAmount))
        ? Number(room.priceAmount)
        : null;

    return {
      id: room.id,
      homestayId: room.homestayId ?? dbRow.id,
      name: room.name ?? "",
      description: room.description ?? null,
      priceAmount,
      priceUnit: (room.priceUnit as PriceUnit) || null,
      sortOrder: room.sortOrder ?? 1,
      createdAt: room.createdAt,
      updatedAt: room.updatedAt,
      images,
      imageRecords,
    };
  });

  const allRoomImages: string[] = [];
  const allImageRecords: HomestayRoomImage[] = [];
  let detectedCoverUrl: string | null = null;

  rooms.forEach((room) => {
    room.imageRecords.forEach((imgRec) => {
      allImageRecords.push(imgRec);
      const url = imgRec.url || getPublicImageUrl(imgRec.imagePath);
      if (url) {
        allRoomImages.push(url);
        if (imgRec.isCover && !detectedCoverUrl) {
          detectedCoverUrl = url;
        }
      }
    });
  });

  const directImages = dbRow.images ?? dbRow.homestayImages ?? [];
  if (directImages.length > 0 && allImageRecords.length === 0) {
    directImages.forEach((img) => {
      const path = img.imagePath || img.url || "";
      const isCover = Boolean(img.isCover);
      const url = img.url || getPublicImageUrl(path);
      if (url) {
        allRoomImages.push(url);
        allImageRecords.push({
          id: img.id,
          roomId: img.roomId ?? 0,
          homestayId: img.homestayId ?? dbRow.id,
          imagePath: path,
          sortOrder: img.sortOrder ?? 1,
          isCover,
          createdAt: img.createdAt,
          url,
          mediaType: img.mediaType,
        });
        if (isCover && !detectedCoverUrl) {
          detectedCoverUrl = url;
        }
      }
    });
  }

  const representativePrice =
    rooms.length > 0
      ? formatRoomPrice(rooms[0].priceAmount, rooms[0].priceUnit)
      : "Chưa cập nhật giá";

  const firstRoom = rooms[0];
  const firstRoomCover = firstRoom?.imageRecords.find((img) => img.isCover);
  const mainImage =
    firstRoomCover?.url ||
    (firstRoomCover ? getPublicImageUrl(firstRoomCover.imagePath) : null) ||
    detectedCoverUrl ||
    (firstRoom?.images && firstRoom.images.length > 0
      ? firstRoom.images[0]
      : null) ||
    (allRoomImages.length > 0 ? allRoomImages[0] : "") ||
    "";

  const images =
    firstRoom?.images && firstRoom.images.length > 0
      ? firstRoom.images
      : allRoomImages;

  return {
    id: dbRow.id,
    name: dbRow.name ?? "",
    address: dbRow.address ?? dbRow.location ?? "",
    description: dbRow.description ?? null,
    price: representativePrice,
    googleMapsUrl: dbRow.googleMapsUrl ?? null,
    rooms,
    images,
    imageRecords: allImageRecords,
    mainImage,
    createdAt: dbRow.createdAt,
    updatedAt: dbRow.updatedAt,
  };
}
