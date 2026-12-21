import { object, string, type ObjectSchema } from "yup";
import type { IRichTextLinkFormData } from "@/types/ui/richTextEditor";

export const richTextLinkSchema: ObjectSchema<IRichTextLinkFormData> = object({
  url: string()
    .trim()
    .required("Vui lòng nhập đường dẫn")
    .test("http-url", "Đường dẫn phải bắt đầu bằng http:// hoặc https://", (value) => {
      if (!value) return true;
      try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
      } catch {
        return false;
      }
    }),
});
