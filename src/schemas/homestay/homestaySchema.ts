import {
  type ObjectSchema,
  object,
  string,
  number,
  array,
  boolean,
  mixed,
} from "yup";
import {
  PriceUnit,
  type IHomestayFormData,
  type IHomestayRoomFormData,
  type IRoomFormImageItem,
} from "@/types/pages/homestay/homestay";
import {
  MAX_MEDIA_FILE_SIZE_BYTES,
  MAX_MEDIA_FILE_SIZE_MB,
  MAX_ROOM_MEDIA_ITEMS,
} from "@/constants/homestay";

const roomImageItemSchema: ObjectSchema<IRoomFormImageItem> = object().shape({
  id: string().required(),
  imageId: number().optional(),
  url: string().required(),
  file: mixed<File>()
    .optional()
    .test(
      "fileSize",
      `Dung lượng tệp không được vượt quá ${MAX_MEDIA_FILE_SIZE_MB}MB`,
      (value) =>
        !value ||
        !(value instanceof File) ||
        value.size <= MAX_MEDIA_FILE_SIZE_BYTES,
    ),
  isObjectUrl: boolean().optional(),
  imagePath: string().optional(),
  sortOrder: number().required(),
  isCover: boolean().required(),
  mediaType: string<"image" | "video">().optional(),
});

const roomSchema: ObjectSchema<IHomestayRoomFormData> = object().shape({
  id: number().optional(),
  name: string().trim().required("Tên loại phòng là bắt buộc"),
  description: string().trim().nullable().optional(),
  priceAmount: number()
    .transform((_value, originalValue) =>
      originalValue === "" ||
      originalValue === null ||
      originalValue === undefined
        ? null
        : Number(originalValue),
    )
    .nullable()
    .optional()
    .test(
      "positive-if-present",
      "Giá thuê phải là số dương",
      (value) => value === null || value === undefined || value > 0,
    ),
  priceUnit: mixed<PriceUnit>()
    .oneOf(Object.values(PriceUnit), "Đơn vị tính không hợp lệ")
    .nullable()
    .optional(),
  sortOrder: number().required(),
  images: array()
    .of(string().required())
    .max(
      MAX_ROOM_MEDIA_ITEMS,
      `Mỗi loại phòng chỉ được phép có tối đa ${MAX_ROOM_MEDIA_ITEMS} hình ảnh.`,
    )
    .optional()
    .default([]),
  imageItems: array()
    .of(roomImageItemSchema)
    .max(
      MAX_ROOM_MEDIA_ITEMS,
      `Mỗi loại phòng chỉ được phép có tối đa ${MAX_ROOM_MEDIA_ITEMS} hình ảnh.`,
    )
    .optional(),
});

export const homestaySchema: ObjectSchema<IHomestayFormData> = object().shape({
  name: string()
    .trim()
    .required("Tên homestay là bắt buộc")
    .min(3, "Tên homestay phải có ít nhất 3 ký tự"),
  address: string().trim().required("Địa điểm / Địa chỉ là bắt buộc"),
  description: string().trim().nullable().optional(),
  googleMapsUrl: string()
    .trim()
    .nullable()
    .optional()
    .test(
      "valid-url-if-provided",
      "Link Google Map không hợp lệ (phải bắt đầu bằng https://)",
      (value) => {
        if (!value || value.trim() === "") return true;
        try {
          const url = new URL(value);
          return url.protocol === "http:" || url.protocol === "https:";
        } catch {
          return false;
        }
      },
    ),
  rooms: array()
    .of(roomSchema)
    .min(1, "Danh sách loại phòng phải có ít nhất 1 loại phòng.")
    .required("Vui lòng thêm ít nhất 1 loại phòng.")
    .default([]),
});
