import type React from "react";
import { useCallback } from "react";
import { useNotification, type HttpError } from "@refinedev/core";
import {
  HTTP_ERROR_FORBIDDEN,
  HTTP_ERROR_INTERNAL,
  HTTP_ERROR_PAGE_NOT_FOUND,
  HTTP_ERROR_UNAUTHORIZED,
  HTTP_ERROR_BAD_REQUEST,
} from "@/constants/httpMessages";

/**
 * Expected shape of an error response body returned by the API
 */
export interface ErrorResponseBody {
  errors?: Record<string, string | null> | null;
  error?: string;
  message?: string;
  msg?: string;
}

const DEFAULT_ERROR_MESSAGE = "Đã xảy ra lỗi. Vui lòng thử lại.";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function pickBodyMessage(
  body: ErrorResponseBody | null | undefined,
): string | undefined {
  return body?.error || body?.message || body?.msg || undefined;
}

function extractStatus(error: unknown): number | undefined {
  if (!isRecord(error)) return undefined;

  if (typeof error.statusCode === "number") {
    return error.statusCode;
  }
  if (typeof error.status === "number") {
    return error.status;
  }
  if (isRecord(error.response) && typeof error.response.status === "number") {
    return error.response.status;
  }
  return undefined;
}

function extractSyncErrorBody(error: unknown): ErrorResponseBody | null {
  if (!isRecord(error)) return null;

  // 1. If error has body property (from normalizeFetchErrorResponse)
  if (isRecord(error.body)) {
    return error.body as ErrorResponseBody;
  }

  // 2. If error has response.data property (axios-like)
  if (isRecord(error.response) && isRecord(error.response.data)) {
    return error.response.data as ErrorResponseBody;
  }

  // 3. If error itself has error, message, or msg fields
  if ("error" in error || "message" in error || "msg" in error) {
    return error as ErrorResponseBody;
  }

  return null;
}

async function extractErrorBody(
  error: unknown,
): Promise<ErrorResponseBody | null> {
  const syncBody = extractSyncErrorBody(error);

  if (syncBody) return syncBody;

  if (!isRecord(error) || typeof error.json !== "function") {
    return null;
  }

  try {
    const parsed = await error.json();
    return isRecord(parsed) ? (parsed as ErrorResponseBody) : null;
  } catch {
    return null;
  }
}

/**
 * Extracts a human-readable error message from an unknown API or runtime error
 * without triggering a toast notification.
 */
export function getErrorMessage(
  error: unknown,
  defaultMessage = DEFAULT_ERROR_MESSAGE,
): string {
  if (typeof error === "string" && error.trim()) {
    return error;
  }

  const body = extractSyncErrorBody(error);
  const apiMessage = pickBodyMessage(body);

  if (apiMessage) return apiMessage;

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return defaultMessage;
}

export const useCustomOpenNotification = () => {
  const { open } = useNotification();

  const showSuccess = useCallback(
    (message: string) => {
      open?.({
        type: "success",
        message,
      });
    },
    [open],
  );

  const showError = useCallback(
    (message: string) => {
      open?.({
        type: "error",
        message,
      });
    },
    [open],
  );

  const handleShowError = useCallback(
    async (
      error: HttpError | unknown,
      fallbackMessage?: string,
      setErrorValidate?: React.Dispatch<
        React.SetStateAction<Record<string, string | null> | null>
      >,
    ) => {
      if (typeof error === "string") {
        showError(error);
        return;
      }

      const status = extractStatus(error);
      const body = await extractErrorBody(error);

      if (body?.errors && setErrorValidate) {
        setErrorValidate(body.errors);
        return;
      }

      const apiMessage = pickBodyMessage(body);

      // Lỗi 500 hoặc server error (>= 500): Hiển thị fallback message trên FE (ví dụ "Cập nhật lịch trình thất bại")
      if (status !== undefined && status >= 500) {
        showError(fallbackMessage || HTTP_ERROR_INTERNAL);
        return;
      }

      // Các lỗi 401, 403, 404
      if (status === 401) {
        showError(apiMessage || HTTP_ERROR_UNAUTHORIZED);
        return;
      }

      if (status === 403) {
        showError(apiMessage || HTTP_ERROR_FORBIDDEN);
        return;
      }

      if (status === 404) {
        showError(apiMessage || HTTP_ERROR_PAGE_NOT_FOUND);
        return;
      }

      // Lỗi 400 hoặc 4xx khác: Ưu tiên hiển thị message từ API trả về
      if (
        status === 400 ||
        (status !== undefined && status >= 400 && status < 500)
      ) {
        showError(apiMessage || fallbackMessage || HTTP_ERROR_BAD_REQUEST);
        return;
      }

      // Trường hợp không xác định được mã lỗi
      showError(apiMessage || fallbackMessage || HTTP_ERROR_INTERNAL);
    },
    [showError],
  );

  return { showSuccess, showError, handleShowError, getErrorMessage };
};

export default useCustomOpenNotification;
