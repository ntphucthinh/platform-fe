import React from "react";
import { Box, TextField, Typography } from "@mui/material";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { IHomestayFormData } from "@/types/pages/homestay/homestay";

export interface HomestayGeneralInfoFieldsProps {
  register: UseFormRegister<IHomestayFormData>;
  errors: FieldErrors<IHomestayFormData>;
  disabled: boolean;
}

export const HomestayGeneralInfoFields: React.FC<
  HomestayGeneralInfoFieldsProps
> = React.memo(({ register, errors, disabled }) => {
  return (
    <Box>
      <Typography
        variant="subtitle1"
        sx={{ fontWeight: 700, color: "text.primary", mb: 2 }}
      >
        Thông Tin Chung Homestay
      </Typography>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <TextField
          required
          fullWidth
          label="Tên Homestay"
          placeholder="Nhập tên homestay (ví dụ: Pine Forest Eco Villa)"
          {...register("name")}
          error={Boolean(errors.name)}
          helperText={errors.name?.message}
          size="small"
          disabled={disabled}
        />

        <TextField
          required
          fullWidth
          label="Địa Điểm / Địa Chỉ"
          placeholder="Nhập địa chỉ hoặc vị trí (ví dụ: Đà Lạt, Lâm Đồng)"
          {...register("address")}
          error={Boolean(errors.address)}
          helperText={errors.address?.message}
          size="small"
          disabled={disabled}
        />

        <TextField
          fullWidth
          multiline
          rows={3}
          label="Mô Tả Chung Về Homestay (tùy chọn)"
          placeholder="Giới thiệu tổng quan về homestay..."
          {...register("description")}
          error={Boolean(errors.description)}
          helperText={errors.description?.message}
          disabled={disabled}
          size="small"
          sx={{
            "& textarea": {
              resize: "vertical",
            },
          }}
        />

        <TextField
          fullWidth
          label="Link Google Map (tùy chọn)"
          placeholder="https://maps.google.com/?q=..."
          {...register("googleMapsUrl")}
          error={Boolean(errors.googleMapsUrl)}
          helperText={errors.googleMapsUrl?.message}
          size="small"
          disabled={disabled}
        />
      </Box>
    </Box>
  );
});

HomestayGeneralInfoFields.displayName = "HomestayGeneralInfoFields";
