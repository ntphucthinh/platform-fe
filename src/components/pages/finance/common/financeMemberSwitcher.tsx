import React, { useState } from "react";
import {
  Avatar,
  Box,
  ButtonBase,
  Divider,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import KeyboardArrowDownRoundedIcon from "@mui/icons-material/KeyboardArrowDownRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import type { IFinanceMemberSelectionItem } from "@/hooks/selections/useFinanceMemberSelection";

export interface FinanceMemberSwitcherProps {
  members: IFinanceMemberSelectionItem[];
  activeMember: IFinanceMemberSelectionItem;
  onSelectMember: (memberId: number) => void;
}

export const FinanceMemberSwitcher: React.FC<FinanceMemberSwitcherProps> = ({
  members,
  activeMember,
  onSelectMember,
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSelect = (memberId: number) => {
    onSelectMember(memberId);
    handleClose();
  };

  const getInitial = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return "U";
    const parts = trimmed.split(" ");
    return parts[parts.length - 1].charAt(0).toUpperCase();
  };

  return (
    <>
      <ButtonBase
        onClick={handleClick}
        aria-controls={open ? "finance-member-menu" : undefined}
        aria-haspopup="true"
        aria-expanded={open ? "true" : undefined}
        sx={{
          display: "inline-flex",
          alignItems: "center",
          gap: 1,
          height: 36,
          px: 1.25,
          py: 0.5,
          borderRadius: "8px",
          border: "1px solid",
          borderColor: open ? "primary.main" : "divider",
          bgcolor: open ? "action.selected" : "background.paper",
          transition: "all 0.15s ease-in-out",
          flexShrink: 0,
          "&:hover": {
            bgcolor: "action.hover",
            borderColor: "primary.light",
          },
          "&:focus-visible": {
            outline: "2px solid",
            outlineColor: "primary.main",
            outlineOffset: "2px",
          },
        }}
      >
        <Avatar
          sx={{
            width: 24,
            height: 24,
            fontSize: "0.75rem",
            fontWeight: 700,
            bgcolor: "primary.main",
            color: "primary.contrastText",
          }}
        >
          {getInitial(activeMember.name)}
        </Avatar>

        <Typography
          variant="body2"
          sx={{
            fontWeight: 600,
            fontSize: "0.825rem",
            color: "text.primary",
            maxWidth: { xs: 70, sm: 140, md: 180 },
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            display: { xs: "none", sm: "block" },
          }}
        >
          {activeMember.name}
        </Typography>

        <KeyboardArrowDownRoundedIcon
          sx={{
            fontSize: 18,
            color: "text.secondary",
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.2s ease-in-out",
          }}
        />
      </ButtonBase>

      <Menu
        id="finance-member-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        slotProps={{
          paper: {
            sx: {
              width: 240,
              borderRadius: "12px",
              mt: 0.75,
              p: 0.5,
              border: "1px solid",
              borderColor: "divider",
              boxShadow:
                "0 10px 25px -5px rgba(23, 32, 51, 0.1), 0 8px 10px -6px rgba(23, 32, 51, 0.06)",
            },
          },
        }}
      >
        <Box sx={{ px: 1.5, pt: 1, pb: 0.75 }}>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 700,
              fontSize: "0.8125rem",
              textTransform: "uppercase",
              letterSpacing: 0.5,
              color: "text.secondary",
              display: "block",
            }}
          >
            Sổ chi tiêu cá nhân
          </Typography>
          <Typography
            variant="caption"
            sx={{
              fontSize: "0.8125rem",
              color: "text.disabled",
              display: "block",
              lineHeight: 1.3,
              mt: 0.25,
            }}
          >
            Dữ liệu thu chi & hạn mức hoàn toàn độc lập cho từng người.
          </Typography>
        </Box>

        <Divider sx={{ my: 0.5 }} />

        {members.map((member) => {
          const isSelected = member.id === activeMember.id;
          return (
            <MenuItem
              key={member.id}
              onClick={() => handleSelect(member.id)}
              selected={isSelected}
              sx={{
                borderRadius: "8px",
                my: 0.25,
                px: 1.25,
                py: 0.75,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                bgcolor: isSelected ? "action.selected" : "transparent",
                "&:hover": {
                  bgcolor: isSelected ? "action.selected" : "action.hover",
                },
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                <Avatar
                  sx={{
                    width: 28,
                    height: 28,
                    fontSize: "0.8rem",
                    fontWeight: 700,
                    bgcolor: isSelected ? "primary.main" : "action.selected",
                    color: isSelected ? "primary.contrastText" : "text.primary",
                  }}
                >
                  {getInitial(member.name)}
                </Avatar>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: isSelected ? 700 : 500,
                    fontSize: "0.85rem",
                    color: isSelected ? "primary.main" : "text.primary",
                    lineHeight: 1.3,
                  }}
                >
                  {member.name}
                </Typography>
              </Box>

              {isSelected && (
                <CheckRoundedIcon
                  sx={{ fontSize: 18, color: "primary.main", ml: 1 }}
                />
              )}
            </MenuItem>
          );
        })}
      </Menu>
    </>
  );
};
