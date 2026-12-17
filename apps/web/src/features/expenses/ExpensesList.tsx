import BlockOutlined from "@mui/icons-material/BlockOutlined";
import EditOutlined from "@mui/icons-material/EditOutlined";
import {
  Box,
  Chip,
  IconButton,
  Paper,
  Tooltip,
  Typography,
} from "@mui/material";
import { formatDate, formatRupiah } from "../../lib/format";
import type { Expense } from "./types";

const ROW_GRID = {
  display: "grid",
  columnGap: 2,
  rowGap: 0.25,
  alignItems: "center",
  gridTemplateColumns: {
    xs: "minmax(0, 1fr) auto",
    md: "110px 200px minmax(0, 1fr) 140px 80px",
  },
  gridTemplateAreas: {
    xs: `"category amount" "note note" "date actions"`,
    md: `"date category note amount actions"`,
  },
};

type Props = {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
  onVoid: (expense: Expense) => void;
};

export default function ExpensesList({ expenses, onEdit, onVoid }: Props) {
  return (
    <Paper>
      <Box
        sx={{
          ...ROW_GRID,
          display: { xs: "none", md: "grid" },
          px: 2,
          py: 1.5,
          color: "text.secondary",
          typography: "body2",
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        <span>Tanggal</span>
        <span>Kategori</span>
        <span>Catatan</span>
        <Box sx={{ textAlign: "right" }}>Jumlah</Box>
        <span />
      </Box>

      {expenses.map((expense) => {
        const voided = expense.voidedAt !== null;

        return (
          <Box
            key={expense.id}
            sx={{
              ...ROW_GRID,
              px: 2,
              py: 1.25,
              borderBottom: 1,
              borderColor: "divider",
              "&:last-of-type": { borderBottom: 0 },
              color: voided ? "text.disabled" : undefined,
            }}
          >
            <Typography variant="body2" sx={{ gridArea: "date" }}>
              {formatDate(expense.date)}
            </Typography>
            <Typography sx={{ gridArea: "category" }} noWrap>
              {expense.category.name}
            </Typography>
            <Box
              sx={{
                gridArea: "note",
                display: "flex",
                alignItems: "center",
                gap: 1,
                minWidth: 0,
              }}
            >
              <Typography
                variant="body2"
                color={voided ? "inherit" : "text.secondary"}
                sx={{ textDecoration: voided ? "line-through" : undefined }}
                noWrap
              >
                {expense.note ?? "—"}
              </Typography>
              {voided && <Chip label="Batal" size="small" color="error" />}
            </Box>
            <Typography
              sx={{
                gridArea: "amount",
                textAlign: "right",
                fontWeight: 600,
                textDecoration: voided ? "line-through" : undefined,
              }}
            >
              {formatRupiah(expense.amount)}
            </Typography>
            <Box
              sx={{
                gridArea: "actions",
                display: "flex",
                justifyContent: "flex-end",
              }}
            >
              {!voided && (
                <>
                  <Tooltip title="Edit">
                    <IconButton size="small" onClick={() => onEdit(expense)}>
                      <EditOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Batalkan">
                    <IconButton size="small" onClick={() => onVoid(expense)}>
                      <BlockOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </>
              )}
            </Box>
          </Box>
        );
      })}
    </Paper>
  );
}
