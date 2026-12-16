import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  TRANSACTION_CATEGORY_OPTIONS,
  TransactionCategory,
  TransactionType,
} from "@/constants/finance";
import { financeQuickFormSchema } from "@/schemas/finance/financeSchema";
import type {
  IFinanceQuickFormData,
  IFinanceTransactionFormOptions,
} from "@/types/pages/finance/finance";

export function useFinanceTransactionForm({
  defaultDate,
  initialValues,
  mode = "create",
  onSubmit,
}: IFinanceTransactionFormOptions) {
  const {
    control,
    register,
    handleSubmit,
    getValues,
    setValue,
    reset,
    formState: { errors },
  } = useForm<IFinanceQuickFormData>({
    resolver: yupResolver(financeQuickFormSchema),
    defaultValues: {
      memberId: initialValues?.memberId,
      type: initialValues?.type,
      amount: initialValues?.amount,
      category: initialValues?.category,
      note: initialValues?.note ?? "",
      date: initialValues?.date ?? defaultDate,
    },
  });

  const watchedType = useWatch({ control, name: "type" });
  const watchedCategory = useWatch({ control, name: "category" });
  const activeType = (watchedType || null) as TransactionType | null;
  const activeCategory = (watchedCategory ||
    null) as TransactionCategory | null;

  useEffect(() => {
    if (initialValues) {
      reset({
        memberId: initialValues.memberId,
        type: initialValues.type,
        amount: initialValues.amount,
        category: initialValues.category,
        note: initialValues.note ?? "",
        date: initialValues.date ?? defaultDate,
      });
    } else if (defaultDate) {
      setValue("date", defaultDate);
    }
  }, [initialValues, defaultDate, reset, setValue]);

  const availableCategories = activeType
    ? TRANSACTION_CATEGORY_OPTIONS.filter((cat) => cat.type === activeType)
    : TRANSACTION_CATEGORY_OPTIONS;

  const handleTypeChange = (nextType: TransactionType) => {
    if (activeType === nextType) {
      setValue("type", "" as unknown as TransactionType, {
        shouldValidate: true,
      });
      setValue("category", "" as unknown as TransactionCategory, {
        shouldValidate: false,
      });
      return;
    }
    setValue("type", nextType, { shouldValidate: true });
    const currentCat = TRANSACTION_CATEGORY_OPTIONS.find(
      (cat) => cat.value === activeCategory,
    );
    if (currentCat && currentCat.type !== nextType) {
      setValue("category", "" as unknown as TransactionCategory, {
        shouldValidate: false,
      });
    }
  };

  const handleSelectCategory = (catValue: TransactionCategory) => {
    if (activeCategory === catValue) {
      setValue("category", "" as unknown as TransactionCategory, {
        shouldValidate: true,
      });
      return;
    }
    const matchedCat = TRANSACTION_CATEGORY_OPTIONS.find(
      (cat) => cat.value === catValue,
    );
    if (matchedCat) {
      setValue("type", matchedCat.type, { shouldValidate: true });
    }
    setValue("category", catValue, { shouldValidate: true });
  };

  const handleQuickAddAmount = (delta: number) => {
    const base = Number(getValues("amount")) || 0;
    setValue("amount", base + delta, { shouldValidate: true });
  };

  const handleFormSubmit = (formData: IFinanceQuickFormData) => {
    onSubmit(formData);
    if (mode === "create") {
      reset({
        amount: "" as unknown as number,
        category: "" as unknown as TransactionCategory,
        type: "" as unknown as TransactionType,
        note: "",
        date: defaultDate,
      });
    }
  };

  return {
    control,
    register,
    handleSubmit,
    setValue,
    errors,
    activeType,
    activeCategory,
    availableCategories,
    handleTypeChange,
    handleSelectCategory,
    handleQuickAddAmount,
    handleFormSubmit,
  };
}
