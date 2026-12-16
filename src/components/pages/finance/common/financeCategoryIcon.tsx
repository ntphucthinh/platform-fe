import React from "react";
import { Box } from "@mui/material";
import RestaurantOutlinedIcon from "@mui/icons-material/RestaurantOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import BoltOutlinedIcon from "@mui/icons-material/BoltOutlined";
import MedicalServicesOutlinedIcon from "@mui/icons-material/MedicalServicesOutlined";
import ExploreOutlinedIcon from "@mui/icons-material/ExploreOutlined";
import TwoWheelerOutlinedIcon from "@mui/icons-material/TwoWheelerOutlined";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import CardGiftcardOutlinedIcon from "@mui/icons-material/CardGiftcardOutlined";
import WorkOutlineOutlinedIcon from "@mui/icons-material/WorkOutlineOutlined";
import TrendingUpOutlinedIcon from "@mui/icons-material/TrendingUpOutlined";
import { getAccentColors } from "@/theme/semanticColors";
import { TransactionCategory } from "@/constants/finance";

export interface FinanceCategoryIconProps {
  category: TransactionCategory;
  color: string;
  size?: "small" | "medium" | "large";
}

export const FinanceCategoryIcon: React.FC<FinanceCategoryIconProps> = ({
  category,
  color,
  size = "medium",
}) => {
  const boxSize = size === "small" ? 28 : size === "large" ? 42 : 36;
  const iconFontSize = size === "small" ? 16 : size === "large" ? 22 : 19;

  const renderGlyph = () => {
    switch (category) {
      case TransactionCategory.Food:
        return <RestaurantOutlinedIcon sx={{ fontSize: iconFontSize }} />;
      case TransactionCategory.Shopping:
        return <ShoppingBagOutlinedIcon sx={{ fontSize: iconFontSize }} />;
      case TransactionCategory.Utilities:
        return <BoltOutlinedIcon sx={{ fontSize: iconFontSize }} />;
      case TransactionCategory.Healthcare:
        return <MedicalServicesOutlinedIcon sx={{ fontSize: iconFontSize }} />;
      case TransactionCategory.Entertainment:
        return <ExploreOutlinedIcon sx={{ fontSize: iconFontSize }} />;
      case TransactionCategory.Transport:
        return <TwoWheelerOutlinedIcon sx={{ fontSize: iconFontSize }} />;
      case TransactionCategory.OtherExpense:
        return <CategoryOutlinedIcon sx={{ fontSize: iconFontSize }} />;
      case TransactionCategory.Salary:
        return (
          <AccountBalanceWalletOutlinedIcon sx={{ fontSize: iconFontSize }} />
        );
      case TransactionCategory.Bonus:
        return <CardGiftcardOutlinedIcon sx={{ fontSize: iconFontSize }} />;
      case TransactionCategory.Investment:
        return <TrendingUpOutlinedIcon sx={{ fontSize: iconFontSize }} />;
      case TransactionCategory.OtherIncome:
        return <WorkOutlineOutlinedIcon sx={{ fontSize: iconFontSize }} />;
      default:
        return <CategoryOutlinedIcon sx={{ fontSize: iconFontSize }} />;
    }
  };

  return (
    <Box
      sx={{
        width: boxSize,
        height: boxSize,
        borderRadius: "8px",
        bgcolor: (theme) => getAccentColors(theme, color).backgroundColor,
        color: (theme) => getAccentColors(theme, color).color,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        transition: "transform 0.15s ease",
      }}
    >
      {renderGlyph()}
    </Box>
  );
};
