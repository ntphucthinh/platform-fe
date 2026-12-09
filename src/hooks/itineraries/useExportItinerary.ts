import { useCallback, useState } from "react";
import { useDataProvider } from "@refinedev/core";
import { AppResource } from "@/constants/resources";

export interface UseExportItineraryResult {
  exportItinerary: (
    id: number | string,
    title?: string,
  ) => Promise<{ success: boolean; error: string | null; rawError?: unknown }>;
  isLoading: boolean;
  error: string | null;
}

const MIME_TO_EXT: Record<string, string> = {
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "docx",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
  "application/vnd.ms-excel": "xls",
  "text/csv": "csv",
  "text/html": "html",
  "text/plain": "txt",
};

function sanitizeFileName(title?: string, id?: number): string {
  const base = (title || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return base || `lich-trinh-${id ?? "export"}`;
}

function getExtensionFromMime(mimeType: string): string | null {
  const normalized = mimeType.split(";")[0].trim().toLowerCase();

  return MIME_TO_EXT[normalized] ?? null;
}

function triggerBrowserDownload(url: string, fileName: string): void {
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

/**
 * Custom hook for exporting an itinerary by ID via Refine's dataProvider.custom
 * (GET /itineraries/:id/export).
 */
export function useExportItinerary(): UseExportItineraryResult {
  const getDataProvider = useDataProvider();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const exportItinerary = useCallback(
    async (id: number | string, title?: string) => {
      setError(null);
      const numericId = Number(id);
      if (!numericId || isNaN(numericId) || numericId <= 0) {
        const invalidMsg = "Mã lịch trình không hợp lệ.";
        setError(invalidMsg);
        return { success: false, error: invalidMsg };
      }

      setIsLoading(true);
      try {
        const endpoint = AppResource.ItineraryExport.replace(
          ":id",
          String(numericId),
        );

        const dp = getDataProvider();
        if (!dp.custom) {
          throw new Error("Data provider does not support custom requests.");
        }

        const response = await dp.custom<Blob>({
          url: endpoint,
          method: "get",
          meta: {
            action: "downloadBlob",
            headers: {
              Accept: "*/*",
            },
          },
        });

        const blob = response?.data;
        if (!(blob instanceof Blob) || blob.size === 0) {
          const emptyMsg = "Không nhận được dữ liệu tệp từ máy chủ.";
          setError(emptyMsg);
          return { success: false, error: emptyMsg };
        }

        const mimeType = blob.type.toLowerCase();
        const baseName = sanitizeFileName(title, numericId);

        if (mimeType.includes("application/json")) {
          const text = await blob.text();
          const parsed = JSON.parse(text) as {
            url?: string;
            downloadUrl?: string;
            fileUrl?: string;
            fileName?: string;
            data?: {
              url?: string;
              downloadUrl?: string;
              fileUrl?: string;
              fileName?: string;
            };
          };

          const downloadUrl =
            parsed?.data?.downloadUrl ||
            parsed?.data?.fileUrl ||
            parsed?.data?.url ||
            parsed?.downloadUrl ||
            parsed?.fileUrl ||
            parsed?.url;

          if (downloadUrl) {
            const fileName =
              parsed?.data?.fileName || parsed?.fileName || `${baseName}.pdf`;
            triggerBrowserDownload(downloadUrl, fileName);
            return { success: true, error: null };
          }

          const missingUrlMsg =
            "Máy chủ không trả về tệp hoặc đường dẫn tải xuống.";
          setError(missingUrlMsg);
          return { success: false, error: missingUrlMsg };
        }

        const ext = getExtensionFromMime(mimeType);
        const objectUrl = URL.createObjectURL(blob);
        try {
          triggerBrowserDownload(objectUrl, `${baseName}.${ext}`);
        } finally {
          setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
        }

        return { success: true, error: null };
      } catch (err: unknown) {
        const errObj = err as {
          message?: string;
          body?: { error?: string; message?: string; msg?: string };
        };
        const message =
          errObj?.body?.error ||
          errObj?.body?.message ||
          errObj?.body?.msg ||
          errObj?.message ||
          (err instanceof Error ? err.message : null) ||
          "Lỗi kết nối khi xuất lịch trình.";

        setError(message);
        return { success: false, error: message, rawError: err };
      } finally {
        setIsLoading(false);
      }
    },
    [getDataProvider],
  );

  return {
    exportItinerary,
    isLoading,
    error,
  };
}

export default useExportItinerary;
