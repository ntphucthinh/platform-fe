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

export const TRANSACTION_CATEGORY_VALUES: TransactionCategory[] =
  TRANSACTION_CATEGORY_OPTIONS.map((item) => item.value);

export const QUICK_AMOUNT_SUGGESTIONS: number[] = [
  1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000,
];

export const QUICK_BUDGET_PRESETS: number[] = [
  10000000, 12000000, 15000000, 18000000, 20000000, 25000000,
];
