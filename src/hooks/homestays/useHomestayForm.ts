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
  MAX_ROOM_MEDIA_ITEMS,
  VALID_HOMESTAY_MEDIA_TYPES,
} from "@/constants/homestay";
import {
  buildInitialHomestayRooms,
  getNextHomestayRoomName,
} from "@/utils/homestayUtils";

export type HomestayRoomEditableField =
  | "name"
  | "priceAmount"
  | "priceUnit"
  | "description";

export interface UseHomestayFormOptions {
  initialData?: IHomestayItem | null;
  onSubmit: (
    data: IHomestayFormData,
    onProgress?: (completed: number, total: number) => void,
  ) => Promise<void> | void;
}

export function useHomestayForm({
  initialData,
  onSubmit: handleExternalSubmit,
}: UseHomestayFormOptions) {
  const isEdit = Boolean(initialData);

  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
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
      address: initialData?.address || "",
      description: initialData?.description || "",
      googleMapsUrl: initialData?.googleMapsUrl || "",
      rooms: buildInitialHomestayRooms(initialData),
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

  const syncRoomImageList = useCallback(
    (index: number, items: IRoomFormImageItem[]) => {
      const normalized = items.map((img, idx) => ({
        ...img,
        sortOrder: idx + 1,
      }));
      setValue(`rooms.${index}.imageItems`, normalized, { shouldDirty: true });
      setValue(
        `rooms.${index}.images`,
        normalized.map((img) => img.url),
        { shouldDirty: true },
      );
    },
    [setValue],
  );

  const syncRoomSortOrders = useCallback(() => {
    const current = getValues("rooms") ?? [];
    current.forEach((_, idx) => {
      setValue(`rooms.${idx}.sortOrder`, idx + 1, { shouldDirty: true });
    });
  }, [getValues, setValue]);

  const isRoomExpanded = (fieldKey: string, index: number) =>
    fieldKey in expandedRoomKeys ? expandedRoomKeys[fieldKey] : index === 0;

  const handleAddRoom = () => {
    setFormError(null);
    const currentRooms = getValues("rooms") ?? [];
    appendRoom({
      name: getNextHomestayRoomName(currentRooms),
      description: "",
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
    syncRoomSortOrders();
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

    swapRooms(index, direction === "up" ? index - 1 : index + 1);
    syncRoomSortOrders();
  };

  const handleRoomFieldChange = (
    index: number,
    field: HomestayRoomEditableField,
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
      currentImages.length >= MAX_ROOM_MEDIA_ITEMS ||
      currentImages.length + filesArray.length > MAX_ROOM_MEDIA_ITEMS
    ) {
      setFormError(
        `Loại phòng "${room.name}" chỉ được phép có tối đa ${MAX_ROOM_MEDIA_ITEMS} hình ảnh/video.`,
      );
      return;
    }

    const newItems: IRoomFormImageItem[] = [];
    let hasTypeError = false;
    let hasSizeError = false;

    filesArray.forEach((file) => {
      const fileTypeLower = file.type.toLowerCase();
      if (!VALID_HOMESTAY_MEDIA_TYPES.includes(fileTypeLower)) {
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

      newItems.push({
        id: `file-${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
        url: objectUrl,
        file,
        isObjectUrl: true,
        sortOrder: currentImages.length + newItems.length + 1,
        isCover: currentImages.length === 0 && newItems.length === 0,
        mediaType: fileTypeLower.startsWith("video/") ? "video" : "image",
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
      syncRoomImageList(index, [...currentImages, ...newItems]);
    }
  };

  const handleFileSelect = (
    index: number,
    fieldKey: string,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    if (e.target.files && e.target.files.length > 0) {
      processRoomFiles(index, e.target.files);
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
    if (!isSubmittingAsync && e.dataTransfer.files?.length > 0) {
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
      isCover: wasCover && idx === 0 ? true : img.isCover,
    }));

    syncRoomImageList(index, updated);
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
    [copy[imgIndex], copy[targetIndex]] = [copy[targetIndex], copy[imgIndex]];
    syncRoomImageList(index, copy);
  };

  const handleFormSubmit = async (data: IHomestayFormData) => {
    setFormError(null);

    const formattedRooms: IHomestayRoomFormData[] = (data.rooms ?? []).map(
      (room, rIdx) => {
        const items = room.imageItems ?? [];
        return {
          id: room.id,
          name: room.name.trim(),
          description: room.description?.trim() || null,
          priceAmount:
            room.priceAmount === null || room.priceAmount === undefined
              ? null
              : Number(room.priceAmount),
          priceUnit: room.priceUnit || null,
          sortOrder: room.sortOrder ?? rIdx + 1,
          images: items.map((img) => img.url),
          imageItems: items,
        };
      },
    );

    const trimmedMapUrl = data.googleMapsUrl?.trim() || "";

    setIsSubmittingAsync(true);
    setUploadProgress(null);

    try {
      await handleExternalSubmit(
        {
          name: data.name.trim(),
          address: data.address.trim(),
          description: data.description?.trim() || null,
          googleMapsUrl: trimmedMapUrl || null,
          rooms: formattedRooms,
        },
        (completed, total) => {
          setUploadProgress({ completed, total });
        },
      );
    } catch (err: unknown) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Đã xảy ra lỗi khi lưu thông tin.",
      );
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
