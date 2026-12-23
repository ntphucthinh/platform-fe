import React, {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Box, Typography, useMediaQuery, useTheme } from "@mui/material";
import CheckCircleOutlineRounded from "@mui/icons-material/CheckCircleOutlineRounded";
import ErrorOutlineRounded from "@mui/icons-material/ErrorOutlineRounded";

export const TOAST_AUTO_HIDE_DURATION_MS = 2000;

const SWIPE_START_THRESHOLD_PX = 6;
const VERTICAL_SCROLL_CANCEL_PX = 10;
const SWIPE_DISMISS_DISTANCE_PX = 64;
const SWIPE_FLICK_DISTANCE_PX = 28;
const SWIPE_FLICK_VELOCITY_PX_PER_MS = 0.3;

export type ToastVariant = "success" | "error";

export interface SwipeableToastProps
  extends React.HTMLAttributes<HTMLDivElement> {
  variant: ToastVariant;
  message: string;
  description?: string;
  autoHideDuration?: number;
  onDismiss: () => void;
}

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  startTime: number;
  horizontalLocked: boolean;
}

export const SwipeableToast = forwardRef<HTMLDivElement, SwipeableToastProps>(
  function SwipeableToast(
    {
      variant,
      message,
      description,
      autoHideDuration = TOAST_AUTO_HIDE_DURATION_MS,
      onDismiss,
      style,
      ...rest
    },
    ref,
  ) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("md"));

    const surfaceRef = useRef<HTMLDivElement | null>(null);
    const dragRef = useRef<DragState | null>(null);
    const dismissedRef = useRef(false);
    const timerRef = useRef<number | null>(null);
    const onDismissRef = useRef(onDismiss);
    onDismissRef.current = onDismiss;

    const [offsetX, setOffsetX] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const [isSwipedOut, setIsSwipedOut] = useState(false);

    const triggerDismiss = useCallback(() => {
      if (dismissedRef.current) return;
      dismissedRef.current = true;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      onDismissRef.current();
    }, []);

    useEffect(() => {
      timerRef.current = window.setTimeout(() => {
        triggerDismiss();
      }, autoHideDuration);

      return () => {
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
          timerRef.current = null;
        }
      };
    }, [autoHideDuration, triggerDismiss]);

    const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
      if (!isMobile || dismissedRef.current) return;
      if (event.button !== 0 && event.pointerType === "mouse") return;

      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        startTime: Date.now(),
        horizontalLocked: false,
      };
    };

    const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId || dismissedRef.current) {
        return;
      }

      const deltaX = event.clientX - drag.startX;
      const deltaY = event.clientY - drag.startY;

      if (!drag.horizontalLocked) {
        if (
          Math.abs(deltaY) > VERTICAL_SCROLL_CANCEL_PX &&
          Math.abs(deltaY) > Math.abs(deltaX)
        ) {
          dragRef.current = null;
          return;
        }

        if (
          deltaX > SWIPE_START_THRESHOLD_PX &&
          deltaX > Math.abs(deltaY)
        ) {
          drag.horizontalLocked = true;
          setIsDragging(true);
          try {
            event.currentTarget.setPointerCapture(event.pointerId);
          } catch {
            // Ignore if pointer capture is unavailable
          }
        } else {
          return;
        }
      }

      setOffsetX(Math.max(0, deltaX));
    };

    const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;

      dragRef.current = null;

      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        try {
          event.currentTarget.releasePointerCapture(event.pointerId);
        } catch {
          // Ignore if already released
        }
      }

      if (!drag.horizontalLocked) {
        setIsDragging(false);
        return;
      }

      const deltaX = Math.max(0, event.clientX - drag.startX);
      const elapsedMs = Math.max(1, Date.now() - drag.startTime);
      const velocity = deltaX / elapsedMs;
      const width = surfaceRef.current?.offsetWidth ?? 300;
      const distanceThreshold = Math.min(
        SWIPE_DISMISS_DISTANCE_PX,
        width * 0.25,
      );

      const shouldDismiss =
        deltaX >= distanceThreshold ||
        (deltaX >= SWIPE_FLICK_DISTANCE_PX &&
          velocity >= SWIPE_FLICK_VELOCITY_PX_PER_MS);

      setIsDragging(false);

      if (shouldDismiss) {
        setIsSwipedOut(true);
        setOffsetX(Math.max(deltaX + 120, width));
        triggerDismiss();
      } else {
        setOffsetX(0);
      }
    };

    const isSuccess = variant === "success";
    const dragOpacity = isSwipedOut
      ? 0
      : Math.max(0.25, 1 - offsetX / 220);

    return (
      <div
        ref={ref}
        style={{ ...style, width: "100%" }}
        {...rest}
      >
        <Box
          ref={surfaceRef}
          role="alert"
          aria-live={isSuccess ? "polite" : "assertive"}
          onPointerDown={isMobile ? handlePointerDown : undefined}
          onPointerMove={isMobile ? handlePointerMove : undefined}
          onPointerUp={isMobile ? finishDrag : undefined}
          onPointerCancel={isMobile ? finishDrag : undefined}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.25,
            minWidth: { xs: "auto", sm: 300 },
            width: { xs: "100%", sm: "auto" },
            maxWidth: { xs: "100%", sm: 420 },
            px: 1.75,
            py: 1.25,
            borderRadius: "10px",
            bgcolor: isSuccess ? "success.main" : "error.main",
            color: isSuccess ? "success.contrastText" : "error.contrastText",
            boxShadow: "0 8px 20px -4px rgba(15, 23, 42, 0.28)",
            touchAction: isMobile ? "pan-y" : "auto",
            userSelect: isMobile ? "none" : "auto",
            cursor: isMobile ? (isDragging ? "grabbing" : "grab") : "default",
            transform: `translateX(${offsetX}px)`,
            opacity: dragOpacity,
            transition: isDragging
              ? "none"
              : "transform 160ms cubic-bezier(0.2, 0, 0, 1), opacity 160ms ease",
          }}
        >
          {isSuccess ? (
            <CheckCircleOutlineRounded
              fontSize="small"
              sx={{ flexShrink: 0 }}
            />
          ) : (
            <ErrorOutlineRounded
              fontSize="small"
              sx={{ flexShrink: 0 }}
            />
          )}

          <Box sx={{ flex: 1, minWidth: 0 }}>
            {description && (
              <Typography
                variant="subtitle2"
                component="div"
                sx={{
                  fontWeight: 600,
                  lineHeight: 1.3,
                  color: "inherit",
                  wordBreak: "break-word",
                }}
              >
                {description}
              </Typography>
            )}
            <Typography
              variant="body2"
              component="div"
              sx={{
                fontSize: "0.875rem",
                fontWeight: description ? 400 : 500,
                lineHeight: 1.35,
                color: "inherit",
                wordBreak: "break-word",
              }}
            >
              {message}
            </Typography>
          </Box>
        </Box>
      </div>
    );
  },
);
