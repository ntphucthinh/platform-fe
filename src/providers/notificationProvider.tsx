import { useMemo } from "react";
import type { NotificationProvider } from "@refinedev/core";
import {
  CircularDeterminate,
  useSnackbar,
  type SnackbarKey,
} from "@refinedev/mui";
import IconButton from "@mui/material/IconButton";
import UndoOutlined from "@mui/icons-material/UndoOutlined";
import {
  SwipeableToast,
  TOAST_AUTO_HIDE_DURATION_MS,
} from "@/components/ui/toast/swipeableToast";

export const useAppNotificationProvider = (): NotificationProvider => {
  const { closeSnackbar, enqueueSnackbar } = useSnackbar();

  return useMemo<NotificationProvider>(
    () => ({
      open: ({
        message,
        type,
        undoableTimeout,
        key,
        cancelMutation,
        description,
      }) => {
        if (type === "progress") {
          const action = (snackbarKey: SnackbarKey) => (
            <IconButton
              aria-label="Hoàn tác"
              onClick={() => {
                cancelMutation?.();
                closeSnackbar(snackbarKey);
              }}
              color="inherit"
            >
              <UndoOutlined />
            </IconButton>
          );

          enqueueSnackbar(
            <CircularDeterminate
              undoableTimeout={undoableTimeout ?? 0}
              message={message}
            />,
            {
              action,
              preventDuplicate: true,
              key,
              autoHideDuration: (undoableTimeout ?? 0) * 1000,
            },
          );
          return;
        }

        const variant = type === "success" ? "success" : "error";

        enqueueSnackbar(message, {
          key,
          variant,
          // Manage the 2s timer inside SwipeableToast so notistack's
          // mouseenter/touch pause handler cannot freeze toasts on mobile.
          persist: true,
          content: (snackbarKey: SnackbarKey) => (
            <SwipeableToast
              variant={variant}
              message={message}
              description={description}
              autoHideDuration={TOAST_AUTO_HIDE_DURATION_MS}
              onDismiss={() => closeSnackbar(snackbarKey)}
            />
          ),
        });
      },
      close: (key) => {
        closeSnackbar(key);
      },
    }),
    [closeSnackbar, enqueueSnackbar],
  );
};
