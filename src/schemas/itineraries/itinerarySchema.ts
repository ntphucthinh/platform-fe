import {
  type ObjectSchema,
  object,
  string,
  number,
  array,
  mixed,
  ValidationError,
} from "yup";
import type {
  IItineraryDay,
  IItineraryFormData,
} from "@/types/pages/itineraries/itinerary";

export const itineraryTipsSchema = string().test(
  "tips-length",
  "Lưu ý tối đa 500 ký tự, bao gồm định dạng",
  (value) => Array.from(value ?? "").length <= 500,
);

export const itinerarySchema: ObjectSchema<IItineraryFormData> = object().shape(
  {
    title: string().trim().required("Vui lòng nhập tên lịch trình"),
    destination: string().trim().nullable().optional(),
    locationId: number().nullable().optional(),
    durationDays: number()
      .min(1, "Số ngày tối thiểu là 1")
      .max(30, "Số ngày tối đa là 30")
      .required("Vui lòng nhập số ngày"),
    durationNights: number()
      .min(0, "Số đêm không hợp lệ")
      .max(30, "Số đêm tối đa là 30")
      .required("Vui lòng nhập số đêm"),
    suitableFor: string().optional(),
    description: string().optional(),
    coverImage: string().default(""),
    coverImageFile: mixed<File>().nullable().optional(),
    coverImagePath: string().nullable().optional(),
    themes: array().of(string().defined()).default([]),
    travelTipsText: itineraryTipsSchema.default(""),
    days: array()
      .of(
        mixed<IItineraryDay>()
          .defined()
          .test(
            "day-title-required",
            "Vui lòng nhập tiêu đề ngày",
            (day) => Boolean(day?.title?.trim()),
          )
          .test(
            "day-tips-length",
            "Lưu ý trong ngày tối đa 500 ký tự, bao gồm định dạng",
            (day) => itineraryTipsSchema.isValidSync(day.dayTipsText ?? day.dayTips ?? ""),
          ),
      )
      .min(1, "Lịch trình phải có ít nhất 1 ngày")
      .default([]),
  },
);

export const itineraryDaySchema = object().shape({
  title: string().trim().required("Vui lòng nhập tiêu đề ngày"),
  summary: string().optional(),
  notes: string().optional(),
});

export const itineraryActivitySchema = object().shape({
  title: string().trim().required("Vui lòng nhập tên hoạt động"),
  time: string().trim().matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: "Giờ bắt đầu không hợp lệ",
    excludeEmptyString: true,
  }).optional(),
  location: string().optional(),
  mapUrl: string()
    .trim()
    .nullable()
    .optional()
    .test(
      "valid-map-url",
      "Đường dẫn Google Maps không hợp lệ",
      (value) => {
        if (!value || value.trim() === "") return true;
        try {
          const url = new URL(value.trim());
          return url.protocol === "http:" || url.protocol === "https:";
        } catch {
          return false;
        }
      },
    ),
  description: string().optional().test(
    "activity-description-length",
    "Mô tả hoạt động tối đa 500 ký tự, bao gồm định dạng",
    (value) => Array.from(value ?? "").length <= 500,
  ),
  image: string().optional(),
});

/**
 * Returns validation error message for itinerary day title from itineraryDaySchema.
 */
export function getItineraryDayTitleError(title: string): string | undefined {
  try {
    itineraryDaySchema.validateSyncAt("title", { title });
    return undefined;
  } catch (err) {
    if (err instanceof ValidationError) {
      return err.message;
    }
    return undefined;
  }
}

export default itinerarySchema;
