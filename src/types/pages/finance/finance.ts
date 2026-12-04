import type {
  TransactionCategory,
  TransactionType,
  TRANSACTION_CATEGORY_OPTIONS,
  BudgetHealthStatus,
} from "@/constants/finance";

export interface IFinanceTransactionFields {
  type: TransactionType;
  amount: number;
  category: TransactionCategory;
  note: string;
}

export interface IFinanceAmountSummary {
  totalExpense: number;
  totalIncome: number;
}

export interface IFinanceApiResponse<TData> {
  data: TData;
}

export interface IFinanceMember {
  id: number;
  name: string;
  createdAt?: string;
}

export interface IFinanceTransaction extends IFinanceTransactionFields {
  id: number;
  memberId?: number;
  date: string;
  createdAt: string;
}

export interface IFinanceCalendarDaySummary {
  expenseAmount: number;
  incomeAmount: number;
  transactionCount: number;
}

export interface IFinanceTransactionApiItem extends IFinanceTransactionFields {
  id: number;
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

export interface ICreateFinanceTransactionPayload
  extends IFinanceTransactionFields {
  memberId: number;
  transactionDate: string;
}

export interface IFinanceQuickFormData extends IFinanceTransactionFields {
  memberId?: number;
  date: string;
}

export interface IMonthlyBudget {
  id?: number;
  memberId?: number;
  month: string;
  monthlyLimit: number;
  hasBudget?: boolean;
}

export interface IMonthlyBudgetFormData {
  memberId?: number;
  month: string;
  monthlyLimit: number;
}

export interface ICreateFinanceBudgetPayload {
  memberId: number;
  month: string;
  monthlyLimit: number;
}

export interface IUpdateFinanceBudgetPayload {
  memberId: number;
  monthlyLimit: number;
}

export interface IFinanceBudgetApiData {
  budget: {
    id: number;
    memberId: number;
    monthlyLimit: number;
  } | null;
  month: string;
  summary: IFinanceAmountSummary;
}

export interface ICategoryBreakdownItem {
  category: (typeof TRANSACTION_CATEGORY_OPTIONS)[number];
  totalAmount: number;
  transactionCount: number;
  percentageOfTotal: number;
}

export interface IMonthlyBudgetHistoryItem {
  month: string;
  monthlyLimit: number;
  hasBudget: boolean;
  spentAmount: number;
  incomeAmount: number;
  remainingAmount: number;
  usagePercentage: number;
  status: BudgetHealthStatus;
  transactionCount: number;
}

export interface IDailyTransactionGroup {
  date: string;
  totalExpense: number;
  totalIncome: number;
  transactions: IFinanceTransaction[];
}

export interface IFinanceOverviewBudgetApiData {
  hasBudget: boolean;
  monthlyLimit: number | null;
  remainingAmount: number | null;
  spentAmount: number;
}

export interface IFinanceOverviewCategoryBreakdownApiItem {
  category: TransactionCategory;
  totalAmount: number;
  transactionCount: number;
}

export interface IFinanceOverviewRecentTransactionApiItem
  extends IFinanceTransactionFields {
  id?: number;
  createdAt: string;
  date: string;
}

export interface IFinanceOverviewSummaryApiData extends IFinanceAmountSummary {
  netBalance: number;
  transactionCount: number;
}

export interface IFinanceOverviewApiData {
  budget: IFinanceOverviewBudgetApiData;
  categoryBreakdown: IFinanceOverviewCategoryBreakdownApiItem[];
  month: string;
  recentTransactions: IFinanceOverviewRecentTransactionApiItem[];
  summary: IFinanceOverviewSummaryApiData;
}

export interface IFinanceMonthlySummary extends IFinanceAmountSummary {
  month: string;
  netBalance: number;
  hasBudget: boolean;
  monthlyBudgetLimit: number;
  remainingBudget: number;
  budgetUsagePercentage: number;
  budgetStatus: BudgetHealthStatus;
  averageDailyExpense: number;
  recommendedDailyAllowance: number;
  highestExpenseDay: {
    date: string;
    amount: number;
  } | null;
  totalDaysInMonth: number;
  daysWithExpenseCount: number;
  transactionCount: number;
}
