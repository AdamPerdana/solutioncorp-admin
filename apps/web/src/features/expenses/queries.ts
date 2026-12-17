import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  getExpenseCategories,
  getExpenses,
  saveExpense,
  saveExpenseCategory,
  voidExpense,
} from "./api";
import type { ExpenseInput } from "./types";

export function useExpenses(month: string) {
  return useQuery({
    queryKey: ["expenses", month],
    queryFn: () => getExpenses(month),
    placeholderData: keepPreviousData,
  });
}

export function useExpenseCategories(status: "active" | "all") {
  return useQuery({
    queryKey: ["expense-categories", status],
    queryFn: () => getExpenseCategories(status),
  });
}

export function useSaveExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: number | null; input: ExpenseInput }) =>
      saveExpense(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
    },
  });
}

export function useVoidExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: voidExpense,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
    },
  });
}

// nama kategori ikut tampil di daftar biaya, jadi biaya ikut di-refresh
export function useSaveExpenseCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: number | null;
      input: { name?: string; isActive?: boolean };
    }) => saveExpenseCategory(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expense-categories"] });
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
    },
  });
}
