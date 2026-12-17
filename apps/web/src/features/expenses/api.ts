import { api } from "../../lib/api";
import type {
  Expense,
  ExpenseCategory,
  ExpenseInput,
  ExpensesResponse,
} from "./types";

export async function getExpenses(month: string) {
  const response = await api.get<ExpensesResponse>("/expenses", {
    params: { month },
  });
  return response.data;
}

export async function saveExpense(id: number | null, input: ExpenseInput) {
  const response = id
    ? await api.patch<Expense>(`/expenses/${id}`, input)
    : await api.post<Expense>("/expenses", input);
  return response.data;
}

export async function voidExpense(id: number) {
  await api.post(`/expenses/${id}/void`);
}

export async function getExpenseCategories(status: "active" | "all") {
  const response = await api.get<ExpenseCategory[]>("/expense-categories", {
    params: { status },
  });
  return response.data;
}

export async function saveExpenseCategory(
  id: number | null,
  input: { name?: string; isActive?: boolean },
) {
  const response = id
    ? await api.patch<ExpenseCategory>(`/expense-categories/${id}`, input)
    : await api.post<ExpenseCategory>("/expense-categories", input);
  return response.data;
}
