import type {
  BudgetHealthStatus,
  TRANSACTION_CATEGORY_OPTIONS,
  TransactionCategory,
  TransactionType,
} from "@/constants/finance";
// ============================================================================
// Shared / Base Contracts
// ============================================================================

export interface IFinanceApiResponse<TData> {
  data: TData;
}

export interface IFinanceAmountSummary {
  totalExpense: number;
  totalIncome: number;
}

export interface IFinanceCategoryStats {
  totalAmount: number;
  transactionCount: number;
}

export interface IFinanceTransactionFields {
  type: TransactionType;
  amount: number;
  category: TransactionCategory;
  note: string;
}

// ============================================================================
// Members
// ============================================================================

export interface IFinanceMember {
  id: number;
  name: string;
  createdAt?: string;
}

// ============================================================================
// Transactions
// ============================================================================

export interface IFinanceTransactionApiItem extends IFinanceTransactionFields {
  id: number;
}

export interface IFinanceOverviewRecentTransactionApiItem
  extends IFinanceTransactionFields {
  date: string;
  createdAt: string;
}

export interface IFinanceTransaction
  extends IFinanceOverviewRecentTransactionApiItem {
  id: number;
  memberId?: number;
}

export interface ICreateFinanceTransactionPayload
  extends IFinanceTransactionFields {
  memberId: number;
  transactionDate: string;
}

export interface IFinanceQuickFormData extends IFinanceTransactionFields {
  memberId?: number;
  date: string;
}

export interface IFinanceCalendarDaySummary {
  expenseAmount: number;
  incomeAmount: number;
  transactionCount: number;
}

export interface IFinanceCalendarDayData {
  summary: IFinanceCalendarDaySummary;
  transactions: IFinanceTransactionApiItem[];
}

export interface IFinanceTransactionsApiData {
  calendarData: Record<string, IFinanceCalendarDayData>;
  monthlyStats: IFinanceAmountSummary;
  selectedMonth: string;
}

export type IFinanceTransactionsApiResponse =
  IFinanceApiResponse<IFinanceTransactionsApiData>;

// ============================================================================
// Budgets
// ============================================================================

export interface IUpdateFinanceBudgetPayload {
  memberId: number;
  monthlyLimit: number;
}

export interface ICreateFinanceBudgetPayload
  extends IUpdateFinanceBudgetPayload {
  month: string;
}

export interface IMonthlyBudgetFormData {
  memberId?: number;
  month: string;
  monthlyLimit: number;
}

export interface IMonthlyBudget extends IMonthlyBudgetFormData {
  id?: number;
  hasBudget?: boolean;
}

export interface IFinanceBudgetRecord extends IUpdateFinanceBudgetPayload {
  id: number;
}

export interface IFinanceBudgetApiData {
  budget: IFinanceBudgetRecord | null;
  month: string;
  summary: IFinanceAmountSummary;
}

// ============================================================================
// Overview
// ============================================================================

export interface ICategoryBreakdownItem extends IFinanceCategoryStats {
  category: (typeof TRANSACTION_CATEGORY_OPTIONS)[number];
  percentageOfTotal: number;
}

export interface IFinanceOverviewCategoryBreakdownApiItem
  extends IFinanceCategoryStats {
  category: TransactionCategory;
}

export interface IFinanceOverviewBudgetApiData {
  hasBudget: boolean;
  monthlyLimit: number | null;
  remainingAmount: number | null;
  spentAmount: number;
}

export interface IFinanceOverviewSummaryApiData extends IFinanceAmountSummary {
  netBalance: number;
  transactionCount: number;
}

export interface IFinanceOverviewApiData {
  budget: IFinanceOverviewBudgetApiData;
  categoryBreakdown: IFinanceOverviewCategoryBreakdownApiItem[];
  month: string;
  recentExpense: IFinanceOverviewRecentTransactionApiItem[];
  recentIncome: IFinanceOverviewRecentTransactionApiItem[];
  summary: IFinanceOverviewSummaryApiData;
}

export interface IFinanceMonthlySummary extends IFinanceOverviewSummaryApiData {
  month: string;
  hasBudget: boolean;
  monthlyBudgetLimit: number;
  remainingBudget: number;
  budgetUsagePercentage: number;
  budgetStatus: BudgetHealthStatus;
  averageDailyExpense: number;
  totalDaysInMonth: number;
}

export interface IFinanceWorkspaceOptions {
  selectedMonth: string;
  activeMemberId: number | null;
  onSelectMonth: (month: string) => void;
}

export interface IFinanceTransactionFormOptions {
  defaultDate?: string;
  initialValues?: Partial<IFinanceQuickFormData>;
  mode?: "create" | "edit";
  onSubmit: (formData: IFinanceQuickFormData) => void;
}

export interface IFinanceCalendarCell {
  date: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  totalExpense: number;
  totalIncome: number;
  transactions: IFinanceTransaction[];
}

export interface IBudgetStatusMeta {
  labelPrefix: string;
  showPercentage: boolean;
  shortLabel: string;
  color: string;
  bg: string;
  borderColor: string;
  advice: string;
}
