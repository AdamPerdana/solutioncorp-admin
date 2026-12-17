export type ExpenseCategory = {
  id: number;
  name: string;
  isActive: boolean;
};

export type Expense = {
  id: number;
  date: string;
  amount: number;
  note: string | null;
  voidedAt: string | null;
  category: { id: number; name: string };
};

export type ExpensesResponse = {
  month: string;
  summary: {
    total: number;
    count: number;
    byCategory: { categoryId: number; name: string; total: number }[];
  };
  data: Expense[];
};

export type ExpenseInput = {
  date: string;
  categoryId: number;
  amount: number;
  note: string;
};
