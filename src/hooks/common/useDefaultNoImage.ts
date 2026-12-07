import { useCallback, useState } from "react";
import { useTheme } from "@mui/material/styles";
import { getDefaultNoImage, isDefaultNoImage } from "@/constants/homestay";

/**
 * Returns the theme-aware fallback image URL for missing or broken images.
 */
export function useDefaultNoImage(): string {
  const theme = useTheme();
  return getDefaultNoImage(theme.palette.mode);
}

/**
 * Resolves a single image URL with theme-aware fallback on missing or failed loads,
 * ensuring the fallback image updates reactively when switching light/dark mode.
 */
export function useThemeImageSrc(src?: string | null) {
  const defaultNoImage = useDefaultNoImage();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const isFallback =
    isDefaultNoImage(src) || (Boolean(src) && failedSrc === src);

  const onError = useCallback(() => {
    if (src && !isDefaultNoImage(src)) {
      setFailedSrc(src);
    }
  }, [src]);

  return {
    src: isFallback ? defaultNoImage : (src as string),
    isFallback,
    onError,
  };
}

/**
 * Tracks failed image URLs in React state so both single images and lists
 * reactively switch between light and dark fallback images when theme mode changes.
 */
export function useThemeImageFallback() {
  const defaultNoImage = useDefaultNoImage();
  const [failedUrls, setFailedUrls] = useState<Set<string>>(() => new Set());

  const markFailed = useCallback((url?: string | null) => {
    if (!url || isDefaultNoImage(url)) return;
    setFailedUrls((prev) => {
      if (prev.has(url)) return prev;
      const next = new Set(prev);
      next.add(url);
      return next;
    });
  }, []);

  const isFallback = useCallback(
    (url?: string | null) =>
      isDefaultNoImage(url) ||
      (Boolean(url) && failedUrls.has(url as string)),
    [failedUrls],
  );

  const resolveSrc = useCallback(
    (url?: string | null) =>
      isFallback(url) ? defaultNoImage : (url as string),
    [defaultNoImage, isFallback],
  );

  return { defaultNoImage, resolveSrc, markFailed, isFallback };
}
