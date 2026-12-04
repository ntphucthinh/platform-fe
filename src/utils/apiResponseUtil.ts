import type { ApiError } from "@/types/common/apiResponse";

function isApiError(error: unknown): error is ApiError {
  return typeof error === "object" && error !== null;
}

export function getErrorMessage(
  error: unknown,
  defaultMessage = "Đã xảy ra lỗi. Vui lòng thử lại.",
): string {
  if (!isApiError(error)) return defaultMessage;

  return (
    error.body?.error ??
    error.body?.message ??
    error.body?.msg ??
    error.message ??
    defaultMessage
  );
}
