import type { IBudgetStatusMeta } from "@/types/pages/finance/finance";

export enum FinanceViewTab {
  Overview = "overview",
  Transactions = "transactions",
  Budgets = "budgets",
}

export enum TransactionType {
  Expense = "expense",
  Income = "income",
}

export enum TransactionCategory {
  // Expense
  Food = "food",
  Shopping = "shopping",
  Utilities = "utilities",
  Healthcare = "healthcare",
  Entertainment = "entertainment",
  Transport = "transport",
  OtherExpense = "other_expense",

  // Income
  Salary = "salary",
  Bonus = "bonus",
  Investment = "investment",
  OtherIncome = "other_income",
}

export const TRANSACTION_CATEGORY_OPTIONS = [
  {
    value: TransactionCategory.Food,
    label: "Ăn uống & Cafe",
    type: TransactionType.Expense,
    color: "#DC2626",
  },
  {
    value: TransactionCategory.Shopping,
    label: "Đi chợ & Mua sắm",
    type: TransactionType.Expense,
    color: "#EA580C",
  },
  {
    value: TransactionCategory.Utilities,
    label: "Hóa đơn & Tiện ích",
    type: TransactionType.Expense,
    color: "#7C3AED",
  },
  {
    value: TransactionCategory.Healthcare,
    label: "Sức khỏe",
    type: TransactionType.Expense,
    color: "#059669",
  },
  {
    value: TransactionCategory.Entertainment,
    label: "Du lịch & Giải trí",
    type: TransactionType.Expense,
    color: "#4F46E5",
  },
  {
    value: TransactionCategory.Transport,
    label: "Xăng xe & Di chuyển",
    type: TransactionType.Expense,
    color: "#0284C7",
  },
  {
    value: TransactionCategory.OtherExpense,
    label: "Khác",
    type: TransactionType.Expense,
    color: "#64748B",
  },
  {
    value: TransactionCategory.Salary,
    label: "Lương",
    type: TransactionType.Income,
    color: "#059669",
  },
  {
    value: TransactionCategory.Bonus,
    label: "Thưởng & phụ cấp",
    type: TransactionType.Income,
    color: "#1976D2",
  },
  {
    value: TransactionCategory.Investment,
    label: "Đầu tư & Lãi tiết kiệm",
    type: TransactionType.Income,
    color: "#D97706",
  },
  {
    value: TransactionCategory.OtherIncome,
    label: "Thu nhập khác",
    type: TransactionType.Income,
    color: "#1976D2",
  },
];

export enum BudgetHealthStatus {
  Safe = "safe",
  Warning = "warning",
  Danger = "danger",
  Exceeded = "exceeded",
  None = "none",
}

export const SAFE_BUDGET_STATUS_META: IBudgetStatusMeta = {
  labelPrefix: "An toàn",
  showPercentage: true,
  shortLabel: "Trong hạn mức",
  color: "#10B981",
  bg: "#ECFDF5",
  borderColor: "#A7F3D0",
  advice:
    "Tốc độ chi tiêu hiện tại đang nằm trong vùng an toàn của ngân sách tháng.",
};

export const BUDGET_STATUS_CONFIG: Record<
  BudgetHealthStatus,
  IBudgetStatusMeta
> = {
  [BudgetHealthStatus.None]: {
    labelPrefix: "Chưa có ngân sách",
    showPercentage: false,
    shortLabel: "Chưa cài đặt",
    color: "#64748B",
    bg: "#F1F5F9",
    borderColor: "#E2E8F0",
    advice:
      "Tháng này chưa có hạn mức chi tiêu. Hãy thêm ngân sách để theo dõi tiến độ.",
  },
  [BudgetHealthStatus.Exceeded]: {
    labelPrefix: "Vượt hạn mức",
    showPercentage: true,
    shortLabel: "Vượt mức",
    color: "#DC2626",
    bg: "#FEF2F2",
    borderColor: "#FECACA",
    advice:
      "Tổng chi đã vượt hạn mức tháng. Hãy ưu tiên các khoản thiết yếu và tạm hoãn chi tiêu phát sinh.",
  },
  [BudgetHealthStatus.Warning]: {
    labelPrefix: "Cảnh báo >80%",
    showPercentage: true,
    shortLabel: "Sắp chạm trần",
    color: "#D97706",
    bg: "#FFFBEB",
    borderColor: "#FDE68A",
    advice:
      "Ngân sách tháng đã sử dụng trên 80%. Hãy kiểm soát các khoản chi không cấp thiết trong những ngày cuối tháng.",
  },
  [BudgetHealthStatus.Danger]: SAFE_BUDGET_STATUS_META,
  [BudgetHealthStatus.Safe]: SAFE_BUDGET_STATUS_META,
};

export const TRANSACTION_CATEGORY_VALUES: TransactionCategory[] =
  TRANSACTION_CATEGORY_OPTIONS.map((item) => item.value);

export const QUICK_AMOUNT_SUGGESTIONS: number[] = [
  1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000,
];

export const QUICK_BUDGET_PRESETS: number[] = [
  5000000, 8000000, 10000000, 12000000, 15000000, 20000000,
];

export const overviewCardSx = {
  p: { xs: 1.5, sm: 2.5 },
  borderRadius: "12px",
  border: "1px solid",
  borderColor: "divider",
  bgcolor: "background.paper",
  boxShadow:
    "0 1px 3px 0 rgba(23, 32, 51, 0.04), 0 1px 2px -1px rgba(23, 32, 51, 0.02)",
  height: "100%",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
};
