import { useEffect, useState, useRef, useCallback } from "react";
import { useForm, useFieldArray, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  PriceUnit,
  type IHomestayFormData,
  type IHomestayItem,
  type IHomestayRoomFormData,
  type IRoomFormImageItem,
} from "@/types/pages/homestay/homestay";
import { homestaySchema } from "@/schemas/homestay/homestaySchema";
import {
  MAX_MEDIA_FILE_SIZE_BYTES,
  MAX_MEDIA_FILE_SIZE_MB,
} from "@/constants/homestay";

export interface UseHomestayFormOptions {
  initialData?: IHomestayItem | null;
  onSubmit: (
    data: IHomestayFormData,
    onProgress?: (completed: number, total: number) => void,
  ) => Promise<void> | void;
}

const VALID_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/jpg",
];

const VALID_VIDEO_TYPES = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/ogg",
  "video/x-m4v",
  "video/x-matroska",
];

const VALID_MEDIA_TYPES = [...VALID_IMAGE_TYPES, ...VALID_VIDEO_TYPES];

function buildInitialRooms(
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
        }),
      );

      return {
        id: room.id,
        name: room.name || `Room ${rIdx + 1}`,
        description: room.description || "",
        priceText: room.priceText || "",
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
      priceText: "",
      priceAmount: null,
      priceUnit: PriceUnit.PerRoomPerNight,
      sortOrder: 1,
      images: [],
      imageItems: [],
    },
  ];
}

export function useHomestayForm({
  initialData,
  onSubmit: handleExternalSubmit,
}: UseHomestayFormOptions) {
  const isEdit = Boolean(initialData);

  const fileInputRefs = useRef<{ [fieldKey: string]: HTMLInputElement | null }>(
    {},
  );
  const createdObjectUrlsRef = useRef<Set<string>>(new Set());

  const [formError, setFormError] = useState<string | null>(null);
  const [roomToDeleteIndex, setRoomToDeleteIndex] = useState<number | null>(
    null,
  );
  const [isSubmittingAsync, setIsSubmittingAsync] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    completed: number;
    total: number;
  } | null>(null);
  const [draggingRoomKey, setDraggingRoomKey] = useState<string | null>(null);
  const [expandedRoomKeys, setExpandedRoomKeys] = useState<
    Record<string, boolean>
  >({});

  const {
    register,
    control,
    handleSubmit,
    setValue,
    getValues,
    clearErrors,
    formState: { errors },
  } = useForm<IHomestayFormData>({
    resolver: yupResolver(homestaySchema),
    defaultValues: {
      name: initialData?.name || "",
      address: initialData?.address || initialData?.location || "",
      location: initialData?.address || initialData?.location || "",
      description: initialData?.description || "",
      googleMapsUrl:
        initialData?.googleMapsUrl || initialData?.googleMapLink || "",
      googleMapLink:
        initialData?.googleMapsUrl || initialData?.googleMapLink || "",
      rooms: buildInitialRooms(initialData),
    },
  });

  const {
    fields: roomFields,
    append: appendRoom,
    remove: removeRoom,
    swap: swapRooms,
  } = useFieldArray({
    control,
    name: "rooms",
    keyName: "fieldKey",
  });

  const watchedRooms = useWatch({ control, name: "rooms" });
  const rooms = watchedRooms ?? [];

  useEffect(() => {
    const urls = createdObjectUrlsRef.current;
    return () => {
      urls.forEach((url) => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // Ignore revoke errors
        }
      });
      urls.clear();
    };
  }, []);

  const setFileInputRef = useCallback(
    (fieldKey: string, el: HTMLInputElement | null) => {
      fileInputRefs.current[fieldKey] = el;
    },
    [],
  );

  const handleTriggerFileInput = useCallback((fieldKey: string) => {
    fileInputRefs.current[fieldKey]?.click();
  }, []);

  const isRoomExpanded = (fieldKey: string, index: number) => {
    if (fieldKey in expandedRoomKeys) {
      return expandedRoomKeys[fieldKey];
    }
    return index === 0;
  };

  const getNextRoomName = () => {
    const currentRooms = getValues("rooms") ?? [];
    let maxNumber = 0;
    currentRooms.forEach((r) => {
      const match = (r.name || "").match(/^Room\s+(\d+)$/i);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNumber) maxNumber = num;
      }
    });
    return `Room ${Math.max(maxNumber + 1, currentRooms.length + 1)}`;
  };

  const handleAddRoom = () => {
    setFormError(null);
    const currentRooms = getValues("rooms") ?? [];
    appendRoom({
      name: getNextRoomName(),
      description: "",
      priceText: "",
      priceAmount: null,
      priceUnit: PriceUnit.PerRoomPerNight,
      sortOrder: currentRooms.length + 1,
      images: [],
      imageItems: [],
    });
  };

  const handleRequestDeleteRoom = (index: number) => {
    if (rooms.length <= 1) {
      setFormError(
        "Homestay phải có ít nhất 1 loại phòng. Không thể xóa loại phòng duy nhất.",
      );
      return;
    }
    setFormError(null);
    setRoomToDeleteIndex(index);
  };

  const handleConfirmDeleteRoom = () => {
    if (roomToDeleteIndex === null) return;
    const targetRoom = getValues(`rooms.${roomToDeleteIndex}`);
    (targetRoom?.imageItems ?? []).forEach((item) => {
      if (item.isObjectUrl && item.url) {
        URL.revokeObjectURL(item.url);
        createdObjectUrlsRef.current.delete(item.url);
      }
    });

    removeRoom(roomToDeleteIndex);
    const remaining = getValues("rooms") ?? [];
    remaining.forEach((_, idx) => {
      setValue(`rooms.${idx}.sortOrder`, idx + 1, { shouldDirty: true });
    });
    setRoomToDeleteIndex(null);
  };

  const handleToggleExpand = (fieldKey: string, index: number) => {
    setExpandedRoomKeys((prev) => ({
      ...prev,
      [fieldKey]: !(fieldKey in prev ? prev[fieldKey] : index === 0),
    }));
  };

  const handleMoveRoom = (index: number, direction: "up" | "down") => {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === rooms.length - 1) return;

    const targetIndex = direction === "up" ? index - 1 : index + 1;
    swapRooms(index, targetIndex);
    const updated = getValues("rooms") ?? [];
    updated.forEach((_, idx) => {
      setValue(`rooms.${idx}.sortOrder`, idx + 1, { shouldDirty: true });
    });
  };

  const handleRoomFieldChange = (
    index: number,
    field: "name" | "priceText" | "priceAmount" | "priceUnit" | "description",
    value: string | number | PriceUnit | null,
  ) => {
    setFormError(null);
    if (field === "name") {
      setValue(`rooms.${index}.name`, String(value ?? ""), {
        shouldDirty: true,
      });
      if (errors.rooms?.[index]?.name) clearErrors(`rooms.${index}.name`);
    } else if (field === "priceAmount") {
      setValue(
        `rooms.${index}.priceAmount`,
        value === "" || value === null ? null : Number(value),
        { shouldDirty: true },
      );
      if (errors.rooms?.[index]?.priceAmount) {
        clearErrors(`rooms.${index}.priceAmount`);
      }
    } else if (field === "priceUnit") {
      setValue(
        `rooms.${index}.priceUnit`,
        (value as PriceUnit | null) ?? PriceUnit.PerRoomPerNight,
        { shouldDirty: true },
      );
    } else if (field === "description") {
      setValue(`rooms.${index}.description`, String(value ?? ""), {
        shouldDirty: true,
      });
    } else if (field === "priceText") {
      setValue(`rooms.${index}.priceText`, String(value ?? ""), {
        shouldDirty: true,
      });
    }
  };

  const processRoomFiles = (index: number, files: FileList | File[]) => {
    if (!files || files.length === 0) return;
    setFormError(null);

    const room = getValues(`rooms.${index}`);
    if (!room) return;
    const currentImages = room.imageItems ?? [];

    const filesArray = Array.from(files);
    if (
      currentImages.length >= 50 ||
      currentImages.length + filesArray.length > 50
    ) {
      setFormError(
        `Loại phòng "${room.name}" chỉ được phép có tối đa 50 hình ảnh/video.`,
      );
      return;
    }

    const newItems: IRoomFormImageItem[] = [];
    let hasTypeError = false;
    let hasSizeError = false;

    filesArray.forEach((file) => {
      const fileTypeLower = file.type.toLowerCase();
      if (!VALID_MEDIA_TYPES.includes(fileTypeLower)) {
        hasTypeError = true;
        return;
      }

      if (file.size > MAX_MEDIA_FILE_SIZE_BYTES) {
        hasSizeError = true;
        return;
      }

      const isDuplicate = currentImages.some(
        (item) =>
          item.file &&
          item.file.name === file.name &&
          item.file.size === file.size,
      );
      if (isDuplicate) return;

      const objectUrl = URL.createObjectURL(file);
      createdObjectUrlsRef.current.add(objectUrl);
      const isFirst = currentImages.length === 0 && newItems.length === 0;
      const mediaType: "image" | "video" = fileTypeLower.startsWith("video/")
        ? "video"
        : "image";

      newItems.push({
        id: `file-${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
        url: objectUrl,
        file,
        isObjectUrl: true,
        sortOrder: currentImages.length + newItems.length + 1,
        isCover: isFirst,
        mediaType,
      });
    });

    if (hasTypeError) {
      setFormError(
        "Chỉ chấp nhận hình ảnh (PNG, JPG, WebP) hoặc video (MP4, WebM, MOV, OGG).",
      );
    }
    if (hasSizeError) {
      setFormError(`Mỗi file không được vượt quá ${MAX_MEDIA_FILE_SIZE_MB}MB.`);
    }

    if (newItems.length > 0) {
      const updatedImages = [...currentImages, ...newItems].map((img, idx) => ({
        ...img,
        sortOrder: idx + 1,
      }));
      setValue(`rooms.${index}.imageItems`, updatedImages, {
        shouldDirty: true,
      });
      setValue(
        `rooms.${index}.images`,
        updatedImages.map((img) => img.url),
        { shouldDirty: true },
      );
    }
  };

  const handleFileSelect = (
    index: number,
    fieldKey: string,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processRoomFiles(index, files);
    }
    if (fileInputRefs.current[fieldKey]) {
      fileInputRefs.current[fieldKey]!.value = "";
    }
  };

  const handleDragOver = (
    fieldKey: string,
    e: React.DragEvent<HTMLDivElement>,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isSubmittingAsync) {
      e.dataTransfer.dropEffect = "copy";
      setDraggingRoomKey(fieldKey);
    }
  };

  const handleDragLeave = (
    fieldKey: string,
    e: React.DragEvent<HTMLDivElement>,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    if (draggingRoomKey === fieldKey) {
      setDraggingRoomKey(null);
    }
  };

  const handleDrop = (index: number, e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDraggingRoomKey(null);
    if (isSubmittingAsync) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processRoomFiles(index, e.dataTransfer.files);
    }
  };

  const handleRemoveRoomImage = (index: number, imageId: string) => {
    setFormError(null);
    const currentImages = getValues(`rooms.${index}.imageItems`) ?? [];
    const itemToRemove = currentImages.find((img) => img.id === imageId);
    if (itemToRemove?.isObjectUrl) {
      URL.revokeObjectURL(itemToRemove.url);
      createdObjectUrlsRef.current.delete(itemToRemove.url);
    }

    const filtered = currentImages.filter((img) => img.id !== imageId);
    const wasCover = itemToRemove?.isCover;
    const updated = filtered.map((img, idx) => ({
      ...img,
      sortOrder: idx + 1,
      isCover: wasCover && idx === 0 ? true : img.isCover,
    }));

    setValue(`rooms.${index}.imageItems`, updated, { shouldDirty: true });
    setValue(
      `rooms.${index}.images`,
      updated.map((img) => img.url),
      { shouldDirty: true },
    );
  };

  const handleSetCover = (index: number, imageId: string) => {
    const currentImages = getValues(`rooms.${index}.imageItems`) ?? [];
    const updated = currentImages.map((img) => ({
      ...img,
      isCover: img.id === imageId,
    }));
    setValue(`rooms.${index}.imageItems`, updated, { shouldDirty: true });
  };

  const handleReorderImage = (
    index: number,
    imgIndex: number,
    direction: "left" | "right",
  ) => {
    const currentImages = getValues(`rooms.${index}.imageItems`) ?? [];
    if (direction === "left" && imgIndex === 0) return;
    if (direction === "right" && imgIndex === currentImages.length - 1) return;

    const copy = [...currentImages];
    const targetIndex = direction === "left" ? imgIndex - 1 : imgIndex + 1;
    const temp = copy[imgIndex];
    copy[imgIndex] = copy[targetIndex];
    copy[targetIndex] = temp;

    const updated = copy.map((item, idx) => ({
      ...item,
      sortOrder: idx + 1,
    }));
    setValue(`rooms.${index}.imageItems`, updated, { shouldDirty: true });
    setValue(
      `rooms.${index}.images`,
      updated.map((img) => img.url),
      { shouldDirty: true },
    );
  };

  const handleFormSubmit = async (data: IHomestayFormData) => {
    setFormError(null);

    const formRooms = data.rooms ?? [];
    if (formRooms.length === 0) {
      setFormError("Vui lòng thêm ít nhất một loại phòng.");
      return;
    }

    for (let i = 0; i < formRooms.length; i++) {
      const room = formRooms[i];
      if (!room.name || !room.name.trim()) {
        setFormError(`Tên loại phòng thứ ${i + 1} không được để trống.`);
        return;
      }
      if ((room.imageItems?.length ?? 0) > 50) {
        setFormError(
          `Loại phòng "${room.name}" vượt quá giới hạn 50 hình ảnh.`,
        );
        return;
      }
    }

    const formattedRooms: IHomestayRoomFormData[] = formRooms.map((r, rIdx) => {
      const items = r.imageItems ?? [];
      return {
        id: r.id,
        name: r.name.trim(),
        description: r.description?.trim() || null,
        priceText: r.priceText?.trim() || null,
        priceAmount:
          r.priceAmount === null || r.priceAmount === undefined
            ? null
            : Number(r.priceAmount),
        priceUnit: r.priceUnit || null,
        sortOrder: r.sortOrder ?? rIdx + 1,
        images: items.map((img) => img.url),
        imageItems: items,
      };
    });

    const rawMapUrl =
      typeof data.googleMapsUrl === "string"
        ? data.googleMapsUrl
        : data.googleMapLink ?? "";
    const mapUrlValue = rawMapUrl.trim() ? rawMapUrl.trim() : null;

    setIsSubmittingAsync(true);
    setUploadProgress(null);

    try {
      await handleExternalSubmit(
        {
          ...data,
          name: data.name.trim(),
          address: (data.address || data.location || "").trim(),
          location: (data.address || data.location || "").trim(),
          description: data.description?.trim() || null,
          googleMapsUrl: mapUrlValue,
          googleMapLink: mapUrlValue,
          rooms: formattedRooms,
        },
        (completed, total) => {
          setUploadProgress({ completed, total });
        },
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Đã xảy ra lỗi khi lưu thông tin.";
      setFormError(msg);
    } finally {
      setIsSubmittingAsync(false);
      setUploadProgress(null);
    }
  };

  return {
    isEdit,
    register,
    handleSubmit,
    errors,
    roomFields,
    rooms,
    setFileInputRef,
    handleTriggerFileInput,
    formError,
    setFormError,
    roomToDeleteIndex,
    setRoomToDeleteIndex,
    isSubmittingAsync,
    uploadProgress,
    draggingRoomKey,
    isRoomExpanded,
    handleAddRoom,
    handleRequestDeleteRoom,
    handleConfirmDeleteRoom,
    handleToggleExpand,
    handleMoveRoom,
    handleRoomFieldChange,
    handleFileSelect,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleRemoveRoomImage,
    handleSetCover,
    handleReorderImage,
    handleFormSubmit,
  };
}
