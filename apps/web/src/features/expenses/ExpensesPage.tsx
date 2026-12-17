import AddOutlined from "@mui/icons-material/AddOutlined";
import ChevronLeftOutlined from "@mui/icons-material/ChevronLeftOutlined";
import ChevronRightOutlined from "@mui/icons-material/ChevronRightOutlined";
import {
  Alert,
  Box,
  Button,
  IconButton,
  LinearProgress,
  Paper,
  Snackbar,
  Typography,
} from "@mui/material";
import { useState } from "react";
import ConfirmDialog from "../../components/ConfirmDialog";
import { getErrorMessage } from "../../lib/errors";
import { formatRupiah } from "../../lib/format";
import ExpenseFormDialog from "./ExpenseFormDialog";
import ExpensesList from "./ExpensesList";
import { currentMonth, monthLabel, shiftMonth } from "./months";
import { useExpenseCategories, useExpenses, useVoidExpense } from "./queries";
import type { Expense } from "./types";

const TOP_CATEGORIES = 5;

export default function ExpensesPage() {
  const [month, setMonth] = useState(currentMonth);
  // undefined = form tutup, null = catat baru
  const [editing, setEditing] = useState<Expense | null | undefined>();
  const [voiding, setVoiding] = useState<Expense | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { data, isLoading, isError } = useExpenses(month);
  const categories = useExpenseCategories("active");
  const voidMutation = useVoidExpense();

  const isThisMonth = month >= currentMonth();

  let content;
  if (isLoading) {
    content = <Typography>Memuat biaya...</Typography>;
  } else if (isError || !data) {
    content = <Typography>Gagal memuat biaya</Typography>;
  } else {
    const { summary } = data;
    const top = summary.byCategory.slice(0, TOP_CATEGORIES);
    const rest = summary.byCategory.slice(TOP_CATEGORIES);
    const biggest = top[0]?.total ?? 0;

    content = (
      <>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "260px minmax(0, 1fr)" },
            gap: 2,
          }}
        >
          <Paper sx={{ p: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Total biaya
            </Typography>
            <Typography variant="h5">{formatRupiah(summary.total)}</Typography>
            <Typography variant="body2" color="text.secondary">
              {summary.count} catatan
            </Typography>
          </Paper>

          <Paper sx={{ p: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Per kategori
            </Typography>
            {top.length === 0 && (
              <Typography variant="body2" color="text.secondary">
                Belum ada biaya
              </Typography>
            )}
            {top.map((row) => (
              <Box
                key={row.categoryId}
                sx={{
                  display: "grid",
                  gridTemplateColumns: "150px minmax(0, 1fr) 110px",
                  gap: 1.5,
                  alignItems: "center",
                  py: 0.5,
                }}
              >
                <Typography variant="body2" noWrap>
                  {row.name}
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={(row.total / biggest) * 100}
                  sx={{ height: 6, borderRadius: 3 }}
                />
                <Typography variant="body2" sx={{ textAlign: "right" }}>
                  {formatRupiah(row.total)}
                </Typography>
              </Box>
            ))}
            {rest.length > 0 && (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                +{rest.length} kategori lain ·{" "}
                {formatRupiah(rest.reduce((sum, row) => sum + row.total, 0))}
              </Typography>
            )}
          </Paper>
        </Box>

        <Box sx={{ mt: 2 }}>
          {data.data.length === 0 ? (
            <Typography color="text.secondary">
              Belum ada biaya di bulan ini.
            </Typography>
          ) : (
            <ExpensesList
              expenses={data.data}
              onEdit={setEditing}
              onVoid={setVoiding}
            />
          )}
        </Box>
      </>
    );
  }

  return (
    <Box sx={{ maxWidth: 1000 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Typography variant="h4">Biaya</Typography>
        <Button
          variant="contained"
          startIcon={<AddOutlined />}
          onClick={() => setEditing(null)}
          sx={{ width: { xs: "100%", sm: "auto" } }}
        >
          Catat biaya
        </Button>
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: 1, my: 2 }}>
        <IconButton
          aria-label="Bulan sebelumnya"
          onClick={() => setMonth(shiftMonth(month, -1))}
        >
          <ChevronLeftOutlined />
        </IconButton>
        <Typography
          sx={{ minWidth: 140, textAlign: "center", fontWeight: 600 }}
        >
          {monthLabel(month)}
        </Typography>
        <IconButton
          aria-label="Bulan berikutnya"
          onClick={() => setMonth(shiftMonth(month, 1))}
          disabled={isThisMonth}
        >
          <ChevronRightOutlined />
        </IconButton>
      </Box>

      {content}

      {editing !== undefined && (
        <ExpenseFormDialog
          key={editing?.id ?? "new"}
          open
          expense={editing}
          categories={categories.data ?? []}
          onClose={() => setEditing(undefined)}
          onSaved={setNotice}
        />
      )}

      <ConfirmDialog
        open={voiding !== null}
        title="Batalkan biaya?"
        message={`${voiding?.category.name} ${formatRupiah(voiding?.amount ?? 0)} tidak dihitung lagi, tapi tetap tampil di daftar.`}
        confirmLabel="Batalkan"
        confirmColor="error"
        loading={voidMutation.isPending}
        onCancel={() => setVoiding(null)}
        onConfirm={() => {
          if (!voiding) return;
          voidMutation.mutate(voiding.id, {
            onSuccess: () => {
              setNotice("Biaya dibatalkan");
              setVoiding(null);
            },
            onError: (err) => {
              setVoiding(null);
              setError(getErrorMessage(err, "Gagal membatalkan biaya."));
            },
          });
        }}
      />

      <Snackbar
        open={notice !== null}
        autoHideDuration={3000}
        onClose={() => setNotice(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setNotice(null)}
        >
          {notice}
        </Alert>
      </Snackbar>

      <Snackbar
        open={error !== null}
        autoHideDuration={5000}
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="error" variant="filled" onClose={() => setError(null)}>
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}
