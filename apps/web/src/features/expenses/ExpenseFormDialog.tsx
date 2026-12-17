import {
  Alert,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
} from "@mui/material";
import { useRef, useState } from "react";
import FormDialog from "../../components/FormDialog";
import { todayInJakarta } from "../../lib/dates";
import { getErrorMessage } from "../../lib/errors";
import { formatRupiah } from "../../lib/format";
import { useSaveExpense } from "./queries";
import type { Expense, ExpenseCategory } from "./types";

type Props = {
  open: boolean;
  expense: Expense | null;
  categories: ExpenseCategory[];
  onClose: () => void;
  onSaved: (message: string) => void;
};

export default function ExpenseFormDialog({
  open,
  expense,
  categories,
  onClose,
  onSaved,
}: Props) {
  const today = todayInJakarta();
  const [date, setDate] = useState(expense?.date.slice(0, 10) ?? today);
  const [categoryId, setCategoryId] = useState(
    expense ? String(expense.category.id) : "",
  );
  const [amount, setAmount] = useState(expense ? String(expense.amount) : "");
  const [note, setNote] = useState(expense?.note ?? "");
  const [savedCount, setSavedCount] = useState(0);
  const amountRef = useRef<HTMLInputElement>(null);
  const mutation = useSaveExpense();

  // kategori yang udah nonaktif tetap muncul kalau lagi diedit
  const options =
    expense && !categories.some((c) => c.id === expense.category.id)
      ? [...categories, { ...expense.category, isActive: false }]
      : categories;

  const amountValue = Number(amount);
  const canSubmit =
    date !== "" &&
    date <= today &&
    categoryId !== "" &&
    Number.isInteger(amountValue) &&
    amountValue >= 1;

  function handleSubmit() {
    const category = options.find((c) => String(c.id) === categoryId);

    mutation.mutate(
      {
        id: expense?.id ?? null,
        input: {
          date,
          categoryId: Number(categoryId),
          amount: amountValue,
          note: note.trim(),
        },
      },
      {
        onSuccess: () => {
          onSaved(`${category?.name} ${formatRupiah(amountValue)} tersimpan`);
          if (expense) return onClose();
          // catat baru: form tetap kebuka buat input berikutnya
          setAmount("");
          setNote("");
          setSavedCount((count) => count + 1);
          mutation.reset();
          amountRef.current?.focus();
        },
      },
    );
  }

  return (
    <FormDialog
      open={open}
      title={expense ? "Edit biaya" : "Catat biaya"}
      canSubmit={canSubmit}
      saving={mutation.isPending}
      onSubmit={handleSubmit}
      onClose={onClose}
      closeLabel={savedCount > 0 ? "Selesai" : undefined}
    >
      <Stack spacing={2}>
        {mutation.isError && (
          <Alert severity="error">
            {getErrorMessage(mutation.error, "Gagal menyimpan biaya.")}
          </Alert>
        )}

        <TextField
          label="Tanggal"
          type="date"
          required
          value={date}
          onChange={(e) => setDate(e.target.value)}
          slotProps={{
            inputLabel: { shrink: true },
            htmlInput: { max: today },
          }}
        />
        <TextField
          select
          label="Kategori"
          required
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          {options.map((category) => (
            <MenuItem key={category.id} value={String(category.id)}>
              {category.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label="Jumlah"
          type="number"
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          inputRef={amountRef}
          slotProps={{
            htmlInput: { min: 1 },
            input: {
              startAdornment: (
                <InputAdornment position="start">Rp</InputAdornment>
              ),
            },
          }}
        />
        <TextField
          label="Catatan (opsional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          slotProps={{ htmlInput: { maxLength: 255 } }}
        />
      </Stack>
    </FormDialog>
  );
}
