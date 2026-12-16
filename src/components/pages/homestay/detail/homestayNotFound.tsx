import React from "react";
import { alpha } from "@mui/material/styles";
import { Box, Button, Paper, Typography } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ErrorOutlinedIcon from "@mui/icons-material/ErrorOutlined";

export interface HomestayNotFoundProps {
  id?: string;
  onBack: () => void;
}

export const HomestayNotFound: React.FC<HomestayNotFoundProps> = React.memo(
  ({ id, onBack }) => {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 6,
          textAlign: "center",
          borderRadius: "20px",
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor: "divider",
          maxWidth: 480,
        }}
      >
        <Box
          sx={(theme) => ({
            width: 64,
            height: 64,
            borderRadius: "50%",
            bgcolor: alpha(theme.palette.error.main, 0.1),
            color: "error.main",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mx: "auto",
            mb: 2,
          })}
        >
          <ErrorOutlinedIcon sx={{ fontSize: 36 }} />
        </Box>
        <Typography
          variant="h5"
          sx={{ fontWeight: 800, color: "text.primary", mb: 1 }}
        >
          Không Tìm Thấy Homestay
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary", mb: 3 }}>
          Không tìm thấy homestay với mã &quot;{id}&quot;. Homestay này có thể
          đã bị xóa hoặc liên kết không hợp lệ.
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<ArrowBackIcon />}
          onClick={onBack}
          sx={{
            textTransform: "none",
            borderRadius: "10px",
            fontWeight: 700,
          }}
        >
          Quay Lại Danh Sách Homestay
        </Button>
      </Paper>
    );
  },
);

HomestayNotFound.displayName = "HomestayNotFound";
