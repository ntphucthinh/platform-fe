import { type ObjectSchema, number, object, string } from "yup";
import {
  TRANSACTION_CATEGORY_VALUES,
  TransactionType,
} from "@/constants/finance";
import type {
  IFinanceQuickFormData,
  IMonthlyBudgetFormData,
} from "@/types/pages/finance/finance";

export const financeQuickFormSchema: ObjectSchema<IFinanceQuickFormData> =
  object().shape({
    memberId: number().optional(),
    type: string<IFinanceQuickFormData["type"]>()
      .oneOf(
        [TransactionType.Expense, TransactionType.Income],
        "Vui lòng chọn loại giao dịch",
      )
      .required("Vui lòng chọn loại giao dịch"),
    amount: number()
      .transform((value, originalValue) =>
        originalValue === "" || originalValue === null ? undefined : value,
      )
      .typeError("Vui lòng nhập số tiền hợp lệ")
      .positive("Số tiền phải lớn hơn 0")
      .min(1000, "Số tiền tối thiểu là 1.000 ₫")
      .max(1000000000, "Số tiền vượt quá giới hạn cho phép")
      .required("Vui lòng nhập số tiền"),
    category: string<IFinanceQuickFormData["category"]>()
      .oneOf(TRANSACTION_CATEGORY_VALUES, "Danh mục không hợp lệ")
      .required("Vui lòng chọn danh mục"),
    note: string()
      .trim()
      .max(500, "Ghi chú tối đa 500 ký tự")
      .default(""),
    date: string()
      .matches(
        /^\d{4}-\d{2}-\d{2}$/,
        "Định dạng ngày không hợp lệ (YYYY-MM-DD)",
      )
      .required("Vui lòng chọn ngày giao dịch"),
  });

export const expenseQuickFormSchema = financeQuickFormSchema;

export const monthlyBudgetSchema: ObjectSchema<IMonthlyBudgetFormData> =
  object().shape({
    memberId: number().optional(),
    month: string()
      .matches(/^\d{4}-\d{2}$/, "Định dạng tháng không hợp lệ (YYYY-MM)")
      .required("Vui lòng chọn tháng áp dụng"),
    monthlyLimit: number()
      .typeError("Vui lòng nhập hạn mức hợp lệ")
      .min(1000, "Hạn mức tháng tối thiểu là 1.000 ₫")
      .max(1000000000, "Hạn mức tháng tối đa là 1.000.000.000 ₫")
      .required("Vui lòng nhập hạn mức ngân sách tháng"),
  });
